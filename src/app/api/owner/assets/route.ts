import { AssetError, uploadAsset } from "@/lib/assets";
import { ownerToken } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const token = await ownerToken();
    if (!token) return new Response(null, { status: 404 });
    const origin = request.headers.get("origin");
    const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
    if (!origin || new URL(origin).host !== host) return new Response(null, { status: 403 });
    if (Number(request.headers.get("content-length")) > 3.2 * 1024 * 1024) {
      return Response.json({ error: "This file is too large." }, { status: 413 });
    }
    const form = await request.formData();
    const file = form.get("file");
    const kind = form.get("kind");
    if (!(file instanceof File) || (kind !== "image" && kind !== "pdf")) {
      return Response.json({ error: "Choose a file to upload." }, { status: 400 });
    }
    return Response.json(await uploadAsset(token, file, kind));
  } catch (error) {
    if (error instanceof AssetError) return Response.json({ error: error.message }, { status: 400 });
    return Response.json({ error: "The upload failed. Please try again." }, { status: 503 });
  }
}
