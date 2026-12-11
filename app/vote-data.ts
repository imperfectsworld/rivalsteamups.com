import { and, count, eq, gte } from "drizzle-orm";
import { getDb } from "@/db";
import { teamUpVotes } from "@/db/schema";
import { RANKS } from "@/src/types";
import type { CommunityVoteTotals, ResultPlatform, ResultWindow } from "@/src/teamup-results";

export type VoteRow = { abilityId: string; rank: string; total: number };
export type GroupedVotes = Record<string, Record<string, number>>;

function recentVoteFilter() {
  return gte(teamUpVotes.updatedAt, new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
}

export async function getCommunityVoteTotals(platform: ResultPlatform = "PC", window: ResultWindow = "all"): Promise<CommunityVoteTotals | undefined> {
  try {
    const rows = await getDb()
      .select({ rank: teamUpVotes.rank, total: count() })
      .from(teamUpVotes)
      .where(and(eq(teamUpVotes.platform, platform), window === "recent" ? recentVoteFilter() : undefined))
      .groupBy(teamUpVotes.rank);
    const byRank = new Map(rows.map(({ rank, total }) => [rank, total]));
    return {
      ...Object.fromEntries(RANKS.map((rank) => [rank, byRank.get(rank) ?? 0])),
      "All Ranks": rows.reduce((total, row) => total + row.total, 0),
    } as CommunityVoteTotals;
  } catch {
    // Local previews can run without the voting database.
    return undefined;
  }
}

export async function getVoteRows({
  season = "Season 10",
  patch = "S10 Launch",
  window = "all",
  platform = "PC",
  heroId,
}: {
  season?: string;
  patch?: string;
  window?: "all" | "recent";
  platform?: "PC" | "Console";
  heroId?: string;
} = {}): Promise<VoteRow[]> {
  try {
    const filters = [
      eq(teamUpVotes.season, season),
      eq(teamUpVotes.patch, patch),
      eq(teamUpVotes.platform, platform),
    ];
    if (heroId) filters.push(eq(teamUpVotes.heroId, heroId));
    if (window === "recent") {
      filters.push(recentVoteFilter());
    }
    return await getDb()
      .select({ abilityId: teamUpVotes.abilityId, rank: teamUpVotes.rank, total: count() })
      .from(teamUpVotes)
      .where(and(...filters))
      .groupBy(teamUpVotes.abilityId, teamUpVotes.rank);
  } catch {
    // Local builds and previews may not have the production D1 binding.
    return [];
  }
}

export function groupVoteRows(rows: VoteRow[]): GroupedVotes {
  const grouped: GroupedVotes = {};
  for (const vote of rows) {
    grouped[vote.rank] ??= {};
    grouped[vote.rank][vote.abilityId] = vote.total;
  }
  return grouped;
}
