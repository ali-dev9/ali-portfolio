"use server";

import { redirect } from "next/navigation";
import { allowAttempt, ownerToken, signIn, signOut } from "@/lib/auth";
import { studioEntry } from "@/lib/config";
import { assetFiles, draftSchema } from "@/lib/content";
import { existingAsset } from "@/lib/assets";
import { visitorKey } from "@/lib/request";
import { readDraft, writeDraft } from "@/lib/store";

export async function login(_previous: string, form: FormData) {
  const entry = studioEntry();
  if (!entry) return "Studio sign-in is unavailable.";
  const username = form.get("username");
  const password = form.get("password");
  if (typeof username !== "string" || typeof password !== "string" || username.length > 100 || password.length > 200) return "Check your username and password.";
  try {
    if (!await allowAttempt("login", await visitorKey(), 10, 15)) return "Too many attempts. Please wait and try again.";
    if (!await signIn(username, password)) return "Check your username and password.";
  } catch {
    return "Studio sign-in is temporarily unavailable. Please try again.";
  }
  redirect("/" + entry);
}

export async function logout() {
  await signOut();
  redirect("/" + (studioEntry() ?? ""));
}

export async function savePortfolio(value: unknown, version: number, publish: boolean) {
  const token = await ownerToken();
  if (!token) return { error: "Your session expired. Sign in again in a new tab to keep these edits." };
  if (!Number.isSafeInteger(version) || version < 0 || typeof publish !== "boolean") return { error: "Invalid revision." };
  const parsed = draftSchema.safeParse(value);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { error: issue.path.join(" · ") + " — " + issue.message };
  }
  try {
    const current = await readDraft(token);
    if (current.version !== version) return { error: "This draft was updated in another tab. Reload before saving over it." };
    const priorFiles = assetFiles(current.draft);
    const newFiles = [...assetFiles(parsed.data)].filter((file) => !priorFiles.has(file));
    if (!(await Promise.all(newFiles.map((file) => existingAsset(file, token)))).every(Boolean)) {
      return { error: "One or more selected files are unavailable. Upload them again before saving." };
    }
    const nextVersion = await writeDraft(token, version, parsed.data, publish);
    if (nextVersion === null) return { error: "This draft was updated in another tab. Reload before saving over it." };
    return { version: nextVersion, data: parsed.data };
  } catch {
    return { error: "Your changes could not be saved. Please try again." };
  }
}
