import { notFound } from "next/navigation";
import { PublicShell } from "@/components/public";
import { ProjectDetail } from "@/components/project-view";
import { readPublished } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await readPublished();
  const item = data.projects.find((project) => project.id === id);
  if (!item) notFound();
  return <PublicShell data={data} current="Projects"><ProjectDetail item={item} /></PublicShell>;
}
