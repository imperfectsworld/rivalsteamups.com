import Home from "./HomeClient";
import { getTeamUpResults } from "./results-data";
import { getCommunityVoteTotals } from "./vote-data";
import heroesJson from "@/src/data/heroes.json";
import { type HeroesData } from "@/src/types";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export default async function Page() {
  const [initialResults, initialVoteTotals] = await Promise.all([getTeamUpResults(), getCommunityVoteTotals()]);
  const heroes = (heroesJson as HeroesData).heroes;
  const resultsData = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "Marvel Rivals Team-Up community vote results",
    description: "Community votes cast on Rivals Team-Ups for PC across all ranks.",
    url: "https://rivalsteamups.com/",
    dateModified: "2026-12-10",
    creator: { "@type": "Person", name: "DeAngelo Robinson" },
    measurementTechnique: "Share of community votes cast for each Team-Up on Rivals Team-Ups.",
    variableMeasured: heroes.flatMap((hero) => hero.teamUpAbilities.flatMap((ability, index) => initialResults[hero.id]?.["All Ranks"] ? [{
      "@type": "PropertyValue",
      name: `${hero.name} — ${ability.name}`,
      value: initialResults[hero.id]["All Ranks"]?.[index],
      unitText: "percent",
      url: `https://rivalsteamups.com/heroes/${hero.id}`,
    }] : [])),
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(resultsData).replace(/</g, "\\u003c") }} />
    <Home initialResults={initialResults} initialVoteTotals={initialVoteTotals} />
  </>;
}
