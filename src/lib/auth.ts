import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { backend, setting } from "./config";
import { localRead, localUpdate } from "./local";
import { supabase, SupabaseError } from "./supabase";

const cookieName = "portfolio_owner";
const ttl = 60 * 60;
const hash = (value: string) => createHash("sha256").update(value).digest("hex");
const equal = (left: string, right: string) => timingSafeEqual(Buffer.from(hash(left)), Buffer.from(hash(right)));

export async function ownerToken() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  if (backend() === "local") return (localRead().sessions[hash(token)] ?? 0) > Date.now() ? token : null;
  try {
    const response = await supabase("/auth/v1/user", {}, token);
    if ((await response.json()).id !== setting("SUPABASE_OWNER_ID")) return null;
    const session = await supabase("/rest/v1/rpc/portfolio_owner_active", { method: "POST", body: "{}" }, token);
    return await session.json() === true ? token : null;
  } catch (error) {
    if (error instanceof SupabaseError && [401, 403].includes(error.status)) return null;
    throw error;
  }
}

export async function allowAttempt(scope: string, subject: string, count: number, minutes: number) {
  const key = hash(scope + ":" + subject);
  if (backend() === "local") return localUpdate((state) => {
    const now = Date.now();
    for (const entry of Object.keys(state.limits)) {
      if (state.limits[entry].expires <= now) delete state.limits[entry];
    }
    const slot = state.limits[key] ??= { count: 0, expires: now + minutes * 60000 };
    return ++slot.count <= count;
  });
  const response = await supabase("/rest/v1/rpc/portfolio_take_rate", {
    method: "POST",
    body: JSON.stringify({ rate_key: key, attempt_limit: count, window_seconds: minutes * 60 }),
  }, undefined, true);
  return (await response.json()) === true;
}

export async function signIn(username: string, password: string) {
  const usernameMatches = equal(username, setting("OWNER_USERNAME"));
  let token: string;
  let maxAge = ttl;

  if (backend() === "local") {
    const passwordMatches = equal(password, setting("LOCAL_OWNER_PASSWORD"));
    if (!usernameMatches || !passwordMatches) return false;
    token = randomBytes(32).toString("hex");
    localUpdate((state) => {
      for (const key of Object.keys(state.sessions)) {
        if (state.sessions[key] <= Date.now()) delete state.sessions[key];
      }
      state.sessions[hash(token)] = Date.now() + ttl * 1000;
    });
  } else {
    if (!usernameMatches) return false;
    try {
      const response = await supabase("/auth/v1/token?grant_type=password", {
        method: "POST",
        body: JSON.stringify({ email: setting("SUPABASE_OWNER_EMAIL"), password }),
      });
      const session = await response.json();
      if (session.user?.id !== setting("SUPABASE_OWNER_ID")) return false;
      token = session.access_token;
      const active = await supabase("/rest/v1/rpc/portfolio_owner_active", { method: "POST", body: "{}" }, token);
      if (await active.json() !== true) return false;
      maxAge = Math.min(ttl, session.expires_in);
    } catch (error) {
      if (error instanceof SupabaseError && [400, 401, 403, 429].includes(error.status)) return false;
      throw error;
    }
  }
  (await cookies()).set(cookieName, token, {
    httpOnly: true, sameSite: "strict", secure: backend() === "supabase", path: "/", maxAge,
  });
  return true;
}

export async function signOut() {
  const cookieJar = await cookies();
  try {
    const token = await ownerToken();
    if (token) {
      if (backend() === "local") localUpdate((state) => { delete state.sessions[hash(token)]; });
      else await supabase("/auth/v1/logout?scope=local", { method: "POST" }, token);
    }
  } finally {
    cookieJar.delete(cookieName);
  }
}
