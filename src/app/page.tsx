import { HomeView, PublicShell } from "@/components/public";
import { readPublished } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function Home() {
  const data = await readPublished();
  return <PublicShell data={data}><HomeView data={data} /></PublicShell>;
}
