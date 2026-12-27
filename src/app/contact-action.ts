"use server";

import { z } from "zod";
import { allowAttempt } from "@/lib/auth";
import { deliverContact } from "@/lib/contact-delivery";
import { visitorKey } from "@/lib/request";

const submission = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().max(254),
  message: z.string().trim().min(10).max(3000),
  key: z.uuid(),
});
export type ContactState = { kind: "idle" | "accepted" | "error"; message: string };

export async function sendMessage(_state: ContactState, form: FormData): Promise<ContactState> {
  const error = { kind: "error", message: "Your message could not be sent. Please try again." } as const;
  if (form.get("website") !== "") return error;

  const input = submission.safeParse({
    name: form.get("name"),
    email: form.get("email"),
    message: form.get("message"),
    key: form.get("key"),
  });
  if (!input.success) return { kind: "error", message: "Check your name and email, and enter at least 10 characters for your message." };
  try {
    if (!await allowAttempt("contact", await visitorKey(), 5, 15)) {
      return { kind: "error", message: "Too many messages in a short time. Please try again in 15 minutes." };
    }
    if (!await deliverContact(input.data)) return error;
    return { kind: "accepted", message: "Your message was accepted for delivery. Inbox receipt has not been verified." };
  } catch {
    return error;
  }
}
