import heroesJson from "@/src/data/heroes.json";
import { getMatchResult, isMatchRank } from "@/src/match-stats";
import { combineScores, resultRanks, type HeroVoteTotals, type ResultPlatform, type ResultRank, type ResultWindow, type ScorePair, type TeamUpResultView, type TeamUpResults } from "@/src/teamup-results";
import { RANKS, type Hero, type HeroesData, type PlayerRank } from "@/src/types";
import { getVoteRows, groupVoteRows, type GroupedVotes } from "./vote-data";

const heroes = (heroesJson as HeroesData).heroes;

export async function getTeamUpResults(platform: ResultPlatform = "PC", window: ResultWindow = "all"): Promise<TeamUpResults> {
  const votes = groupVoteRows(await getVoteRows({ platform, window }));
  return Object.fromEntries(heroes.map((hero) => [hero.id, scoreHero(hero, votes, platform).scores]));
}

export async function getHeroTeamUpResults(hero: Hero, platform: ResultPlatform = "PC", window: ResultWindow = "all"): Promise<TeamUpResultView> {
  const votes = groupVoteRows(await getVoteRows({ heroId: hero.id, platform, window }));
  const { scores, voteTotals } = scoreHero(hero, votes, platform);
  return { results: { [hero.id]: scores }, voteTotals };
}

function scoreHero(hero: Hero, votes: GroupedVotes, platform: ResultPlatform) {
  const [first, second] = hero.teamUpAbilities;
  const scores: Partial<Record<ResultRank, ScorePair>> = {};
  const voteTotals = {} as HeroVoteTotals;
  for (const rank of resultRanks) {
    const includedRanks: readonly PlayerRank[] = rank === "All Ranks" ? RANKS : [rank];
    const count = (abilityId: string) => includedRanks.reduce((sum, tier) => sum + (votes[tier]?.[abilityId] ?? 0), 0);
    const counts: ScorePair = [count(first.id), count(second.id)];
    const firstMatch = isMatchRank(rank) ? getMatchResult(first, platform, rank) : undefined;
    const secondMatch = isMatchRank(rank) ? getMatchResult(second, platform, rank) : undefined;
    const score = combineScores(counts, firstMatch && secondMatch ? [firstMatch.games, secondMatch.games] : undefined);
    if (score) scores[rank] = score;
    voteTotals[rank] = counts[0] + counts[1];
  }
  return { scores, voteTotals };
}
