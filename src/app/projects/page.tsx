import { notFound } from "next/navigation";
import { PublicShell } from "@/components/public";
import { ProjectGrid } from "@/components/project-view";
import { readPublished } from "@/lib/store";

export const metadata = { title: "Projects" };
export const dynamic = "force-dynamic";

export default async function Projects() {
  const data = await readPublished();
  if (!data.projects.length) notFound();
  return <PublicShell data={data} current="Projects">
    <section className="listing-page"><h1>Projects</h1><ProjectGrid projects={data.projects} /></section>
  </PublicShell>;
}
