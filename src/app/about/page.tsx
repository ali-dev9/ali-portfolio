import { randomUUID } from "node:crypto";
import { notFound } from "next/navigation";
import { AboutContact } from "@/components/about-contact";
import { PublicShell, sectionHasContent } from "@/components/public";
import { AboutPageView } from "@/components/section-views";
import { readPublished } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "About" };

export default async function About() {
  const data = await readPublished();
  if (!sectionHasContent("About", data)) notFound();
  return <PublicShell data={data} current="About">
    <AboutPageView data={data.about}><AboutContact contact={data.contact} submissionKey={randomUUID()} /></AboutPageView>
  </PublicShell>;
}
