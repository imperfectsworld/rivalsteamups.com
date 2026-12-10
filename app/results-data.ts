import heroesJson from "@/src/data/heroes.json";
import { getMatchResult, isMatchRank } from "@/src/match-stats";
import { combineScores, ranksInFilter, resultRanks, type ResultPlatform, type ResultWindow, type TeamUpResults } from "@/src/teamup-results";
import type { HeroesData } from "@/src/types";
import { getVoteRows, groupVoteRows } from "./vote-data";

const heroes = (heroesJson as HeroesData).heroes;

export async function getTeamUpResults(platform: ResultPlatform = "PC", window: ResultWindow = "all"): Promise<TeamUpResults> {
  const votes = groupVoteRows(await getVoteRows({ platform, window }));
  const results: TeamUpResults = {};

  for (const hero of heroes) {
    const [first, second] = hero.teamUpAbilities;
    results[hero.id] = {};
    for (const rank of resultRanks) {
      const includedRanks = ranksInFilter(rank);
      const count = (abilityId: string) => includedRanks.reduce((sum, tier) => sum + (votes[tier]?.[abilityId] ?? 0), 0);
      const firstMatch = isMatchRank(rank) ? getMatchResult(first, platform, rank) : undefined;
      const secondMatch = isMatchRank(rank) ? getMatchResult(second, platform, rank) : undefined;
      const scores = combineScores(
        [count(first.id), count(second.id)],
        firstMatch && secondMatch ? [firstMatch.games, secondMatch.games] : undefined,
      );
      if (scores) results[hero.id][rank] = scores;
    }
  }
  return results;
}
