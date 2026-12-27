import "server-only";
import { headers } from "next/headers";

export async function visitorKey() {
  if (!process.env.VERCEL) return "local";
  const request = await headers();
  return request.get("x-vercel-forwarded-for")?.split(",").at(0)?.trim()
    || request.get("x-forwarded-for")?.split(",").at(0)?.trim()
    || "unknown";
}
