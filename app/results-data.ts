import heroesJson from "@/src/data/heroes.json";
import { getMatchResult } from "@/src/match-stats";
import { defaultResultMode, isMatchRank, resultShares, resultRanks, type ResultMode, type ResultPlatform, type ResultRank, type ResultWindow, type ScorePair, type TeamUpResultView, type TeamUpResults } from "@/src/teamup-results";
import { RANKS, type Hero, type HeroesData, type PlayerRank } from "@/src/types";
import { getVoteRows, groupVoteRows, type GroupedVotes } from "./vote-data";

const heroes = (heroesJson as HeroesData).heroes;

export async function getTeamUpResults(platform: ResultPlatform = "PC", window: ResultWindow = "all", mode: ResultMode = defaultResultMode): Promise<TeamUpResults> {
  const votes = mode === "community" ? groupVoteRows(await getVoteRows({ platform, window })) : undefined;
  return Object.fromEntries(heroes.map((hero) => [hero.id, scoreHero(hero, platform, votes).scores]));
}

export async function getHeroTeamUpResults(hero: Hero, platform: ResultPlatform = "PC", window: ResultWindow = "all", mode: ResultMode = defaultResultMode): Promise<TeamUpResultView> {
  const votes = mode === "community" ? groupVoteRows(await getVoteRows({ heroId: hero.id, platform, window })) : undefined;
  const { scores, sampleTotals } = scoreHero(hero, platform, votes);
  return { results: { [hero.id]: scores }, sampleTotals };
}

function scoreHero(hero: Hero, platform: ResultPlatform, votes?: GroupedVotes) {
  const [first, second] = hero.teamUpAbilities;
  const scores: Partial<Record<ResultRank, ScorePair>> = {};
  const sampleTotals: Partial<Record<ResultRank, number>> = {};
  for (const rank of resultRanks) {
    let counts: ScorePair;
    if (votes) {
      const includedRanks: readonly PlayerRank[] = rank === "All Ranks" ? RANKS : [rank];
      const count = (abilityId: string) => includedRanks.reduce((sum, tier) => sum + (votes[tier]?.[abilityId] ?? 0), 0);
      counts = [count(first.id), count(second.id)];
    } else {
      if (!isMatchRank(rank)) continue;
      const firstMatch = getMatchResult(first, platform, rank);
      const secondMatch = getMatchResult(second, platform, rank);
      if (!firstMatch || !secondMatch) continue;
      counts = [firstMatch.games, secondMatch.games];
    }
    const score = resultShares(counts);
    if (score) scores[rank] = score;
    sampleTotals[rank] = counts[0] + counts[1];
  }
  return { scores, sampleTotals };
}
