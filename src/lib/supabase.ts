import "server-only";
import { setting } from "./config";

export class SupabaseError extends Error {
  constructor(public status: number) {
    super("Supabase returned HTTP " + status);
  }
}

export async function supabase(path: string, init: RequestInit = {}, token?: string, service = false) {
  const key = setting(service ? "SUPABASE_SERVICE_ROLE_KEY" : "SUPABASE_PUBLISHABLE_KEY");
  const headers = new Headers(init.headers);
  headers.set("apikey", key);
  if (token || key.startsWith("eyJ")) headers.set("Authorization", "Bearer " + (token ?? key));
  if (typeof init.body === "string") headers.set("Content-Type", "application/json");
  const response = await fetch(new URL(path, setting("SUPABASE_URL")), { ...init, headers, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new SupabaseError(response.status);
  return response;
}
