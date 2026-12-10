import { getTeamUpResults } from "../../results-data";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const platform = params.get("platform") === "Console" ? "Console" : "PC";
  const window = params.get("window") === "recent" ? "recent" : "all";
  const results = await getTeamUpResults(platform, window);
  return Response.json({ results }, { headers: { "Cache-Control": "no-store" } });
}
