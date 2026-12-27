import { assetResponse } from "@/lib/assets";
import { assetFiles } from "@/lib/content";
import { readPublished } from "@/lib/store";

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const published = await readPublished();
  if (!assetFiles(published).has(file) || file === published.cv?.file) return new Response(null, { status: 404 });
  return assetResponse(file);
}
