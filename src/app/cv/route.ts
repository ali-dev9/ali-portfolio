import { assetResponse } from "@/lib/assets";
import { readPublished } from "@/lib/store";

export async function GET() {
  const { cv } = await readPublished();
  return cv ? assetResponse(cv.file) : new Response(null, { status: 404 });
}
