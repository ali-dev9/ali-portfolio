import { isStudioEntry } from "../src/lib/studio-entry.mjs";

const required = [
  "OWNER_ENTRY",
  "OWNER_USERNAME",
  "SUPABASE_URL",
  "SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "SUPABASE_OWNER_EMAIL",
  "SUPABASE_OWNER_ID",
];

const missing = required.filter((name) => !process.env[name]);
if (process.env.PORTFOLIO_BACKEND !== "supabase" || missing.length) {
  console.error("Preview requires Supabase configuration. Missing setting names:", missing.join(", ") || "none");
  process.exit(1);
}
if (!isStudioEntry(process.env.OWNER_ENTRY)) {
  console.error("OWNER_ENTRY must be admin followed by digits, or a slug of 16–80 lowercase letters, digits and hyphens.");
  process.exit(1);
}
