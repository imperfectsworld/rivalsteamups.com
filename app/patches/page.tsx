import type { Metadata } from "next";
import PatchDashboard from "./PatchDashboard";
import { getTeamUpResults } from "../results-data";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = { title: "Marvel Rivals Team-Up Scores by Platform", description: "Compare Marvel Rivals Team-Up match pick rates based on community votes and tracked match picks.", alternates: { canonical: "/patches" } };
export default async function PatchesPage() {
  const [pc, console] = await Promise.all([
    getTeamUpResults("PC"),
    getTeamUpResults("Console"),
  ]);
  return <PatchDashboard pc={pc} console={console} />;
}
