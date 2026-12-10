import { and, count, eq, gte } from "drizzle-orm";
import { getDb } from "@/db";
import { teamUpVotes } from "@/db/schema";

export type VoteRow = { abilityId: string; rank: string; total: number };
export type GroupedVotes = Record<string, Record<string, number>>;

export async function getTotalCommunityVotes(): Promise<number | undefined> {
  try {
    const [row] = await getDb().select({ total: count() }).from(teamUpVotes);
    return row.total;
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
      filters.push(gte(teamUpVotes.updatedAt, new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)));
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
