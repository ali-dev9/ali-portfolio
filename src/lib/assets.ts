import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { backend } from "./config";
import { asset, type Asset } from "./content";
import { localDir } from "./local";
import { supabase, SupabaseError } from "./supabase";

const formats = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  pdf: "application/pdf",
};
const bucket = "/storage/v1/object/portfolio-assets/";

function getExtension(bytes: Buffer) {
  if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return "png";
  if (bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255]))) return "jpg";
  if (bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "webp";
  if (bytes.toString("ascii", 0, 5) === "%PDF-" && bytes.subarray(-2048).includes("%%EOF")) return "pdf";
  return null;
}

export class AssetError extends Error {}

export async function uploadAsset(token: string, file: File, kind: "image" | "pdf"): Promise<Asset> {
  if (file.size < 12 || file.size > (kind === "image" ? 2 : 3) * 1024 * 1024) {
    throw new AssetError(kind === "image" ? "Choose an image under 2 MB." : "Choose a PDF under 3 MB.");
  }
  const body = Buffer.from(await file.arrayBuffer());
  const extension = getExtension(body);
  if (!extension || (kind === "pdf") !== (extension === "pdf") || formats[extension] !== file.type) {
    throw new AssetError(kind === "image" ? "Choose a valid JPEG, PNG or WebP image." : "Choose a valid PDF document.");
  }
  const key = randomUUID() + "." + extension;
  if (backend() === "local") {
    const dir = join(localDir, "assets");
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, key), body, { flag: "wx", mode: 0o600 });
  } else {
    await supabase(bucket + key, { method: "POST", headers: { "Content-Type": formats[extension] }, body: new Uint8Array(body) }, token);
  }
  return { file: key };
}

export async function existingAsset(file: string, token: string) {
  if (!asset.safeParse({ file }).success) return false;
  try {
    if (backend() === "local") return (await stat(join(localDir, "assets", file))).isFile();
    const response = await supabase("/storage/v1/object/authenticated/portfolio-assets/" + file, {}, token);
    await response.body?.cancel();
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return false;
    if (error instanceof SupabaseError && [400, 404].includes(error.status)) return false;
    throw error;
  }
}

export async function assetResponse(file: string, token?: string) {
  if (!asset.safeParse({ file }).success) return new Response(null, { status: 404 });
  const ext = file.split(".").at(-1) as keyof typeof formats;
  try {
    const result = backend() === "local"
      ? new Uint8Array(await readFile(join(localDir, "assets", file)))
      : (await supabase("/storage/v1/object/authenticated/portfolio-assets/" + file, {}, token, !token)).body;
    return new Response(result, {
      headers: {
        "Content-Type": formats[ext],
        "Content-Disposition": ext === "pdf" ? 'inline; filename="document.pdf"' : "inline",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
        "X-Robots-Tag": "noindex",
      },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return new Response(null, { status: 404 });
    if (error instanceof SupabaseError && [400, 404].includes(error.status)) return new Response(null, { status: 404 });
    throw error;
  }
}
