import "server-only";
import { createHash } from "node:crypto";
import { backend, setting } from "./config";

type Message = { name: string; email: string; message: string; key: string };

export async function deliverContact({ name, email, message, key }: Message) {
  let url = "https://api.resend.com/emails";
  if (backend() === "local" && /^[a-f0-9-]{36}$/.test(process.env.PORTFOLIO_TEST ?? "")) {
    const testUrl = process.env.PORTFOLIO_EMAIL_TEST_URL;
    if (testUrl && /^http:\/\/127\.0\.0\.1:\d+\/emails$/.test(testUrl)) url = testUrl;
  }
  const idempotencyKey = createHash("sha256").update(JSON.stringify([key, name, email, message])).digest("hex");
  const result = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + setting("CONTACT_RESEND_KEY"),
      "Content-Type": "application/json",
      "Idempotency-Key": "portfolio-" + idempotencyKey,
    },
    body: JSON.stringify({
      from: setting("CONTACT_FROM"),
      to: [setting("CONTACT_TO")],
      reply_to: email,
      subject: "New portfolio message",
      text: "Name: " + name + "\nEmail: " + email + "\n\n" + message,
    }),
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
    redirect: "error",
  });
  if (!result.ok) return false;
  const response = await result.json();
  return typeof response.id === "string" && response.id.length > 0;
}
