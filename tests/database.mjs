import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite();
const owner = "00000000-0000-4000-8000-000000000001";
const ownerSession = "00000000-0000-4000-8000-000000000002";
const outsider = "00000000-0000-4000-8000-000000000003";
const outsiderSession = "00000000-0000-4000-8000-000000000004";
const file = "00000000-0000-4000-8000-000000000005.png";

async function role(name, actor, session, verify) {
  await db.exec("set role " + name);
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: actor, session_id: session })]);
  try {
    await verify();
  } finally {
    await db.exec("reset role");
  }
}

try {
  // This harness supplies the Supabase roles and Auth/Storage tables used by the migration.
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role bypassrls;
    create schema auth;
    create table auth.users (id uuid primary key);
    create table auth.sessions (id uuid primary key, user_id uuid references auth.users, not_after timestamptz);
    create function auth.jwt() returns jsonb language sql stable as
      $$ select current_setting('request.jwt.claims', true)::jsonb $$;
    create function auth.uid() returns uuid language sql stable as
      $$ select (auth.jwt()->>'sub')::uuid $$;
    create schema storage;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (bucket_id text references storage.buckets, name text);
    alter table storage.objects enable row level security;
    grant usage on schema storage to anon, authenticated, service_role;
    grant select, insert on storage.objects to anon, authenticated, service_role;
  `);

  await db.exec(await readFile("supabase/migrations/20261227000100_portfolio.sql", "utf8"));
  await db.query("insert into auth.users (id) values ($1), ($2)", [owner, outsider]);
  await db.query("insert into auth.sessions (id, user_id) values ($1, $2), ($3, $4)", [ownerSession, owner, outsiderSession, outsider]);
  await db.query("insert into portfolio_internal.owner (user_id) values ($1)", [owner]);

  const storageInsert = () => db.query("insert into storage.objects values ('portfolio-assets', $1)", [file]);
  const storageRead = () => db.query("select name from storage.objects");
  const publish = (version, session, draft, projected) =>
    db.query("select public.portfolio_save($1, $2, $3, $4) as revision", [version, session, draft, projected]);

  await role("anon", null, null, async () => {
    const { rows } = await db.query("select content from public.portfolio_public");
    assert.equal(rows[0].content.home.name, "Muhammad Ali");
    assert.equal(rows[0].content.projects.length, 0);
    await assert.rejects(db.query("select * from public.portfolio_draft"), { code: "42501" });
    await assert.rejects(storageInsert(), { code: "42501" });
    assert.equal((await storageRead()).rows.length, 0);
  });
  await role("authenticated", outsider, outsiderSession, async () => {
    assert.equal((await db.query("select * from public.portfolio_draft")).rows.length, 0);
    assert.equal((await db.query("select public.portfolio_owner_active() as active")).rows[0].active, false);
    await assert.rejects(storageInsert(), { code: "42501" });
    await assert.rejects(publish(0, outsiderSession, {}, {}), { code: "42501" });
  });
  const draft = { projects: [{ title: "Draft title", category: "Private example" }] };
  const projection = { projects: [{ title: "Public title" }] };
  await role("authenticated", owner, ownerSession, async () => {
    assert.equal((await db.query("select public.portfolio_owner_active() as active")).rows[0].active, true);
    assert.equal((await db.query("select version from public.portfolio_draft")).rows[0].version, 0);
    await storageInsert();
    assert.equal((await storageRead()).rows[0].name, file);
    await assert.rejects(publish(0, ownerSession, draft, draft), { code: "42501" });
  });
  await role("service_role", null, null, async () => {
    await assert.rejects(publish(0, outsiderSession, draft, projection), { code: "42501" });
    assert.equal((await publish(0, ownerSession, draft, null)).rows[0].revision, 1);
    assert.equal((await publish(0, ownerSession, draft, projection)).rows[0].revision, null);
    assert.equal((await db.query("select content from public.portfolio_public")).rows[0].content.home.name, "Muhammad Ali");
    assert.equal((await publish(1, ownerSession, draft, projection)).rows[0].revision, 2);
    const attempt = () => db.query("select public.portfolio_take_rate($1, 2, 900) as allowed", ["a".repeat(64)]);
    assert.equal((await attempt()).rows[0].allowed, true);
    assert.equal((await attempt()).rows[0].allowed, true);
    assert.equal((await attempt()).rows[0].allowed, false);
  });
  await role("anon", null, null, async () => {
    assert.deepEqual((await db.query("select content from public.portfolio_public")).rows[0].content, projection);
    assert.equal((await storageRead()).rows.length, 0);
  });

  await db.query("delete from auth.sessions where id = $1", [ownerSession]);
  await role("authenticated", owner, ownerSession, async () => {
    assert.equal((await db.query("select public.portfolio_owner_active() as active")).rows[0].active, false);
    assert.equal((await db.query("select * from public.portfolio_draft")).rows.length, 0);
    assert.equal((await storageRead()).rows.length, 0);
  });
  await role("service_role", null, null, async () => {
    await assert.rejects(publish(2, ownerSession, draft, projection), { code: "42501" });
  });
  console.log("PostgreSQL migration checks passed: owner and anonymous roles, storage, atomic publishing, stale revision rejection, rate limiting and revocation.");
} finally {
  await db.close();
}
