import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Login, Studio } from "@/components/studio";
import { ownerToken } from "@/lib/auth";
import { studioEntry } from "@/lib/config";
import { readDraft } from "@/lib/store";

export const metadata: Metadata = {
  title: "Portfolio studio",
  robots: { index: false, follow: false, nocache: true },
};
export const dynamic = "force-dynamic";

export default async function OwnerEntry({ params }: { params: Promise<{ entry: string }> }) {
  const { entry } = await params;
  if (entry !== studioEntry()) notFound();
  const token = await ownerToken();
  if (!token) return <Login />;
  const data = await readDraft(token);
  return <Studio initial={data} />;
}
