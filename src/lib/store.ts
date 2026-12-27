import "server-only";
import { backend } from "./config";
import { localRead, localUpdate } from "./local";
import { supabase } from "./supabase";
import { draftSchema, publicProjection, publicSchema, type Content, type PublicContent } from "./content";

export async function readPublished(): Promise<PublicContent> {
  if (backend() === "local") return localRead().published;
  const response = await supabase("/rest/v1/portfolio_public?id=eq.true&select=content");
  const rows = await response.json();
  return publicSchema.parse(rows[0]?.content);
}

export async function readDraft(token: string) {
  if (backend() === "local") {
    const { draft, version } = localRead();
    return { draft, version };
  }
  const response = await supabase("/rest/v1/portfolio_draft?id=eq.true&select=version,content", {}, token);
  const [row] = await response.json();
  return { version: Number(row.version), draft: draftSchema.parse(row.content) };
}

export async function writeDraft(token: string, version: number, draft: Content, publish: boolean) {
  const projection = publish ? publicProjection(draft) : null;
  if (backend() === "local") {
    return localUpdate((state) => {
      if (state.version !== version) return null;
      state.draft = draft;
      if (projection) state.published = projection;
      return ++state.version;
    });
  }
  // The owner token has been verified by Supabase. SQL rechecks the session at write time.
  const claims = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8"));
  const response = await supabase("/rest/v1/rpc/portfolio_save", {
    method: "POST",
    body: JSON.stringify({ expected_version: version, actor_session: claims.session_id, next_draft: draft, next_public: projection }),
  }, undefined, true);
  return (await response.json()) as number | null;
}
