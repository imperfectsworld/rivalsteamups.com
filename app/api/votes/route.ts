import { and, count, eq, gt, gte } from "drizzle-orm";
import { getDb } from "@/db";
import { teamUpVoteActivity, teamUpVotes } from "@/db/schema";
import heroesJson from "@/src/data/heroes.json";
import { RANKS, type HeroesData, type PlayerRank } from "@/src/types";
import { getActiveEra, isDeviceBlocked } from "@/db/community-admin";
import { getCommunityVoteTotals } from "../../vote-data";

type VotePayload = {
  voterId?: string;
  heroId?: string;
  abilityId?: string;
  rank?: PlayerRank;
  platform?: "PC" | "Console";
};

const heroData = heroesJson as HeroesData;

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const headers = { "Cache-Control": "no-store" };
  if (params.has("since")) {
    const since = Number(params.get("since"));
    if (!Number.isSafeInteger(since) || since <= 0 || since > Date.now()) {
      return Response.json({ error: "Valid visit timestamp required." }, { status: 400, headers });
    }
    try {
      const [row] = await getDb().select({ total: count() }).from(teamUpVoteActivity)
        .where(gt(teamUpVoteActivity.createdAt, new Date(since)));
      return Response.json({ total: row.total }, { headers });
    } catch {
      return Response.json({ error: "Unable to load vote activity." }, { status: 503, headers });
    }
  }
  const platform = params.get("platform") === "Console" ? "Console" : "PC";
  const window = params.get("window") === "recent" ? "recent" : "all";
  const totals = await getCommunityVoteTotals(platform, window);
  return Response.json({ totals }, { headers });
}

async function requestFingerprint(request: Request) {
  const ip = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const agent = request.headers.get("user-agent") || "unknown";
  const bytes = new TextEncoder().encode(`${ip}|${agent}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).slice(0, 16).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as VotePayload;
    const voterId = payload.voterId?.trim();
    const heroId = payload.heroId?.trim();
    const abilityId = payload.abilityId?.trim();
    const rank = payload.rank;
    const platform = payload.platform === "Console" ? "Console" : "PC";

    if (!voterId || !heroId || !abilityId || !rank || !RANKS.includes(rank)) {
      return Response.json({ error: "A valid hero, Team-Up, voter, and rank are required." }, { status: 400 });
    }
    if (await isDeviceBlocked(voterId)) return Response.json({ error: "This device is not permitted to vote." }, { status: 403 });

    const hero = heroData.heroes.find((candidate) => candidate.id === heroId);
    if (!hero?.teamUpAbilities.some((ability) => ability.id === abilityId)) {
      return Response.json({ error: "That Team-Up does not belong to the selected hero." }, { status: 400 });
    }

    const db = getDb();
    const now = new Date();
    const minuteAgo = new Date(now.getTime() - 60_000);
    const twoSecondsAgo = new Date(now.getTime() - 2_000);
    const cooldownStartedAt = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const ipHash = await requestFingerprint(request);
    const [[voterRate], [ipRate], [rapidRepeat], [recentHeroVote]] = await Promise.all([
      db.select({ total: count() }).from(teamUpVoteActivity).where(and(eq(teamUpVoteActivity.voterId, voterId), gte(teamUpVoteActivity.createdAt, minuteAgo))),
      db.select({ total: count() }).from(teamUpVoteActivity).where(and(eq(teamUpVoteActivity.ipHash, ipHash), gte(teamUpVoteActivity.createdAt, minuteAgo))),
      db.select({ total: count() }).from(teamUpVoteActivity).where(and(eq(teamUpVoteActivity.voterId, voterId), eq(teamUpVoteActivity.heroId, heroId), gte(teamUpVoteActivity.createdAt, twoSecondsAgo))),
      db.select({ total: count() }).from(teamUpVoteActivity).where(and(eq(teamUpVoteActivity.voterId, voterId), eq(teamUpVoteActivity.heroId, heroId), gte(teamUpVoteActivity.createdAt, cooldownStartedAt))),
    ]);

    if (recentHeroVote.total > 0) {
      return Response.json(
        { error: "You already voted for this hero in the last 24 hours. Both Team-Ups will unlock when the cooldown ends." },
        { status: 429, headers: { "Retry-After": "86400" } },
      );
    }

    if (voterRate.total >= 12 || ipRate.total >= 40 || rapidRepeat.total > 0) {
      return Response.json(
        { error: "Voting is temporarily limited. Please wait a moment and try again." },
        { status: 429, headers: { "Retry-After": rapidRepeat.total > 0 ? "2" : "60" } },
      );
    }

    const activeEra = await getActiveEra();
    await db
      .insert(teamUpVotes)
      .values({ voterId, heroId, abilityId, rank, season: activeEra.season, patch: activeEra.patch, platform })
      .onConflictDoUpdate({
        target: [teamUpVotes.voterId, teamUpVotes.heroId, teamUpVotes.rank, teamUpVotes.season, teamUpVotes.patch, teamUpVotes.platform],
        set: { abilityId, updatedAt: new Date() },
      });

    await db.insert(teamUpVoteActivity).values({ voterId, ipHash, heroId, abilityId });

    return Response.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to save vote";
    return Response.json({ error: message }, { status: 500 });
  }
}
