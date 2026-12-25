import { notFound } from "next/navigation";
import { pages } from "@/components/graphite/routes";
import { Shell } from "@/components/shell";

// A single route entry keeps first visits in the same compiled workspace.
export default async function Section({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const path = "/" + (await params).section;
  if (!pages.some((r) => r.path === path)) notFound();
  const connected =
    !!process.env.DATABASE_URL && process.env.ORBIT_DEMO !== "1";
  return <Shell connected={connected} />;
}
