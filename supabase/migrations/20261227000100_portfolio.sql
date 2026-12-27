begin;

create schema portfolio_internal;
revoke all on schema portfolio_internal from public, anon, authenticated;
grant usage on schema portfolio_internal to authenticated;

create table portfolio_internal.owner (
  singleton boolean primary key default true check (singleton),
  user_id uuid not null unique references auth.users (id) on delete cascade
);
alter table portfolio_internal.owner enable row level security;
revoke all on portfolio_internal.owner from public, anon, authenticated;

create function portfolio_internal.owner_session(actor_session uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1
    from portfolio_internal.owner as o
    join auth.sessions as s on s.user_id = o.user_id
    where s.id = actor_session and (s.not_after is null or s.not_after > now())
  );
$$;
revoke all on function portfolio_internal.owner_session(uuid) from public, anon, authenticated;

create function portfolio_internal.is_owner()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from portfolio_internal.owner where user_id = auth.uid()
  ) and portfolio_internal.owner_session((auth.jwt()->>'session_id')::uuid);
$$;
revoke all on function portfolio_internal.is_owner() from public, anon, authenticated;
grant execute on function portfolio_internal.is_owner() to authenticated;

create function public.portfolio_owner_active()
returns boolean
language sql stable security invoker
set search_path = ''
as $$ select portfolio_internal.is_owner(); $$;
revoke all on function public.portfolio_owner_active() from public, anon, authenticated;
grant execute on function public.portfolio_owner_active() to authenticated;

create table public.portfolio_draft (
  id boolean primary key default true check (id),
  version integer not null default 0 check (version >= 0),
  content jsonb not null check (jsonb_typeof(content) = 'object')
);

create table public.portfolio_public (
  id boolean primary key default true check (id),
  content jsonb not null check (jsonb_typeof(content) = 'object')
);

alter table public.portfolio_draft enable row level security;
alter table public.portfolio_public enable row level security;
revoke all on public.portfolio_draft, public.portfolio_public from public, anon, authenticated, service_role;
grant select on public.portfolio_draft to authenticated;
grant select on public.portfolio_public to anon, authenticated, service_role;
create policy portfolio_owner_read on public.portfolio_draft
  for select to authenticated using ((select portfolio_internal.is_owner()));
create policy portfolio_published_read on public.portfolio_public
  for select to anon, authenticated using (true);

insert into public.portfolio_draft (content) values (
  '{
    "home": {
      "name": "Muhammad Ali",
      "intro": "Final-year software engineering student at Sukkur IBA University.",
      "location": "", "workLabel": "Explore my work", "cvLabel": "View CV",
      "sections": [
        {"key":"Projects","visible":true},
        {"key":"Research","visible":true},
        {"key":"Experience","visible":true},
        {"key":"About","visible":true}
      ],
      "featured": []
    },
    "projects": [], "research": [], "experience": [],
    "about": {"bio":"","education":"","interests":[],"photo":null,"photoAlt":""},
    "contact": {"whatsapp":"","email":"","linkedin":""},
    "cv": null
  }'::jsonb
);
insert into public.portfolio_public (content) select content from public.portfolio_draft where id;

create function public.portfolio_save(
  expected_version integer, actor_session uuid, next_draft jsonb, next_public jsonb
)
returns integer
language plpgsql security definer
set search_path = ''
as $$
declare
  new_version integer;
begin
  if not portfolio_internal.owner_session(actor_session) then
    raise exception 'Owner session required' using errcode = '42501';
  end if;
  update public.portfolio_draft
     set content = next_draft, version = version + 1
   where id and version = expected_version
   returning version into new_version;
  if not found then return null; end if;
  if next_public is not null then
    update public.portfolio_public set content = next_public where id;
  end if;
  return new_version;
end;
$$;
revoke all on function public.portfolio_save(integer, uuid, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.portfolio_save(integer, uuid, jsonb, jsonb) to service_role;

create table portfolio_internal.rate_window (
  key text primary key,
  expires_at timestamptz not null,
  attempts integer not null
);
alter table portfolio_internal.rate_window enable row level security;
revoke all on portfolio_internal.rate_window from public, anon, authenticated;
create index portfolio_rate_expiry on portfolio_internal.rate_window (expires_at);

create function public.portfolio_take_rate(rate_key text, attempt_limit integer, window_seconds integer)
returns boolean
language plpgsql security definer
set search_path = ''
as $$
declare
  current_timepoint timestamptz := clock_timestamp();
  hits integer;
begin
  if rate_key !~ '^[0-9a-f]{64}$' or attempt_limit not between 1 and 100 or window_seconds not between 1 and 86400 then
    raise exception 'Invalid rate limit configuration';
  end if;
  delete from portfolio_internal.rate_window where expires_at <= current_timepoint;
  insert into portfolio_internal.rate_window as slots (key, expires_at, attempts)
  values (rate_key, current_timepoint + make_interval(secs => window_seconds), 1)
  on conflict (key) do update set
    expires_at = case when slots.expires_at <= current_timepoint then excluded.expires_at else slots.expires_at end,
    attempts = case when slots.expires_at <= current_timepoint then 1 else least(slots.attempts + 1, attempt_limit + 1) end
  returning attempts into hits;
  return hits <= attempt_limit;
end;
$$;
revoke all on function public.portfolio_take_rate(text, integer, integer) from public, anon, authenticated;
grant execute on function public.portfolio_take_rate(text, integer, integer) to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-assets', 'portfolio-assets', false, 3145728,
  array['image/jpeg','image/png','image/webp','application/pdf']
);

create policy portfolio_assets_owner_read on storage.objects
  for select to authenticated
  using (bucket_id = 'portfolio-assets' and (select portfolio_internal.is_owner()));
create policy portfolio_assets_owner_upload on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'portfolio-assets'
    and (select portfolio_internal.is_owner())
    and name ~ '^[a-f0-9-]{36}\.(jpg|png|webp|pdf)$'
  );

commit;
