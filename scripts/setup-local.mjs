import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";

const env = [
  "PORTFOLIO_BACKEND=local",
  "OWNER_ENTRY=studio-" + randomBytes(18).toString("hex"),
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
