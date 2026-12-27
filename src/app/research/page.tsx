import { notFound } from "next/navigation";
import { PublicShell } from "@/components/public";
import { ResearchList } from "@/components/section-views";
import { readPublished } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Research" };

export default async function Research() {
  const data = await readPublished();
  if (!data.research.length) notFound();
  return <PublicShell data={data} current="Research"><section className="listing-page">
    <h1>Research</h1><ResearchList entries={data.research} />
  </section></PublicShell>;
}
