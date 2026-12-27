import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import { isStudioEntry } from "../src/lib/studio-entry.mjs";

const entry = process.env.OWNER_ENTRY ?? "studio-" + randomBytes(18).toString("hex");
if (!isStudioEntry(entry)) {
  console.error("OWNER_ENTRY must be admin followed by digits, or a slug of 16–80 lowercase letters, digits and hyphens.");
  process.exit(1);
}

const env = [
  "PORTFOLIO_BACKEND=local",
  "OWNER_ENTRY=" + entry,
  "OWNER_USERNAME=owner",
  "LOCAL_OWNER_PASSWORD=" + randomBytes(24).toString("base64url"),
  "",
].join("\n");

try {
  writeFileSync(".env.local", env, { flag: "wx", mode: 0o600 });
  console.log("Created .env.local. Open it privately to read the local Studio path and credentials.");
} catch (error) {
  if (error.code !== "EEXIST") throw error;
  console.log("An existing .env.local was preserved.");
}
