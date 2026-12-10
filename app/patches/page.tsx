import type { Metadata } from "next";
import PatchDashboard from "./PatchDashboard";
import { getTeamUpResults } from "../results-data";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = { title: "Marvel Rivals Team-Up Results by Platform", description: "Compare Team-Up community vote results and Rivals Data match pick rates for PC and console.", alternates: { canonical: "/patches" } };
export default async function PatchesPage() {
  const [communityPc, communityConsole, matchPc, matchConsole] = await Promise.all([
    getTeamUpResults("PC"),
    getTeamUpResults("Console"),
    getTeamUpResults("PC", "all", "matches"),
    getTeamUpResults("Console", "all", "matches"),
  ]);
  return <PatchDashboard communityPc={communityPc} communityConsole={communityConsole} matchPc={matchPc} matchConsole={matchConsole} />;
}
