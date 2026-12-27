import { notFound } from "next/navigation";
import { PublicShell } from "@/components/public";
import { ExperienceList } from "@/components/section-views";
import { readPublished } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Experience" };

export default async function Experience() {
  const data = await readPublished();
  if (!data.experience.length) notFound();
  return <PublicShell data={data} current="Experience"><section className="listing-page">
    <h1>Experience</h1><ExperienceList entries={data.experience} />
  </section></PublicShell>;
}
