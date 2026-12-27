import "server-only";
import { isStudioEntry } from "./studio-entry.mjs";

export function backend() {
  if (process.env.PORTFOLIO_BACKEND === "supabase") return "supabase";
  if (process.env.PORTFOLIO_BACKEND === "local" && !process.env.VERCEL && !process.env.VERCEL_ENV && !process.env.VERCEL_URL) return "local";
  throw new Error("Set PORTFOLIO_BACKEND to an allowed adapter.");
}

export function setting(name: string) {
  const value = process.env[name];
  if (!value) throw new Error("Required server configuration is missing: " + name);
  return value;
}

export function studioEntry() {
  const value = process.env.OWNER_ENTRY;
  return value && isStudioEntry(value) ? value : null;
}
