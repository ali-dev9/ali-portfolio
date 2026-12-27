import { randomInt, randomUUID } from "node:crypto";
import { defineConfig } from "@playwright/test";

if (process.env.PORTFOLIO_PLAYWRIGHT !== "1") {
  process.env.PORTFOLIO_PLAYWRIGHT = "1";
  process.env.PORTFOLIO_BACKEND = "local";
  process.env.PORTFOLIO_TEST = randomUUID();
  process.env.OWNER_ENTRY = process.env.PORTFOLIO_TEST_LONG_ENTRY === "1"
    ? "studio-" + randomUUID().replaceAll("-", "")
    : "admin00" + randomInt(1000, 10000);
  process.env.OWNER_USERNAME = "test-owner";
  process.env.LOCAL_OWNER_PASSWORD = randomUUID();
  process.env.CONTACT_FROM = "portfolio@example.test";
  process.env.CONTACT_TO = "recipient@example.test";
  process.env.CONTACT_RESEND_KEY = "test-provider";
  process.env.PORTFOLIO_EMAIL_TEST_URL = "http://127.0.0.1:3211/emails";
}

export default defineConfig({
  testDir: "./tests",
  workers: 1,
  reporter: "dot",
  use: { baseURL: "http://127.0.0.1:3210", channel: "chrome" },
  webServer: [
    {
      command: "npm run start -- --port 3210",
      url: "http://127.0.0.1:3210",
      stdout: "ignore",
      stderr: "ignore",
      reuseExistingServer: false,
    },
    {
      command: "node tests/email-provider.mjs",
      url: "http://127.0.0.1:3211/last",
      stdout: "ignore",
      stderr: "ignore",
      reuseExistingServer: false,
    },
  ],
});
