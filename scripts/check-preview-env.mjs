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
if (!/^[a-z0-9][a-z0-9-]{15,79}$/.test(process.env.OWNER_ENTRY)) {
  console.error("OWNER_ENTRY must be a private slug of 16–80 lowercase letters, numbers and hyphens.");
  process.exit(1);
}
