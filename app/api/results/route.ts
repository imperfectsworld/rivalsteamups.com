import heroesJson from "@/src/data/heroes.json";
import type { HeroesData } from "@/src/types";
import { getHeroTeamUpResults, getTeamUpResults } from "../../results-data";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const platform = params.get("platform") === "Console" ? "Console" : "PC";
  const window = params.get("window") === "recent" ? "recent" : "all";
  const heroId = params.get("heroId");
  const headers = { "Cache-Control": "no-store" };
  if (heroId) {
    const hero = (heroesJson as HeroesData).heroes.find((item) => item.id === heroId);
    if (!hero) return Response.json({ error: "Hero not found" }, { status: 404, headers });
    return Response.json(await getHeroTeamUpResults(hero, platform, window), { headers });
  }
  const results = await getTeamUpResults(platform, window);
  return Response.json({ results }, { headers });
}
