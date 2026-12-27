import { assetResponse } from "@/lib/assets";
import { ownerToken } from "@/lib/auth";

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const token = await ownerToken();
  if (!token) return new Response(null, { status: 404 });
  return assetResponse((await params).file, token);
}
