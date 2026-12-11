import { RANKS } from "./types";
export { default as matchSource } from "./data/match-source.json";

export const resultRanks = ["All Ranks", ...RANKS] as const;
const matchRanks = ["All Ranks", "Diamond", "Diamond+", "Grandmaster", "Grandmaster+", "Celestial", "Celestial+", "Eternity+"] as const;
export type MatchRank = (typeof matchRanks)[number];
export type ResultRank = (typeof resultRanks)[number];
export type ResultPlatform = "PC" | "Console";
export type ResultWindow = "all" | "recent";
export type ResultMode = "matches" | "community";
export type CommunityVoteTotals = Record<ResultRank, number>;
export const defaultResultMode: ResultMode = "community";
export type ScorePair = [number, number];
export type TeamUpResults = Record<string, Partial<Record<ResultRank, ScorePair>>>;
export type TeamUpResultView = { results: TeamUpResults; sampleTotals?: Partial<Record<ResultRank, number>> };

export function isResultRank(value: string | null): value is ResultRank {
  return resultRanks.some((rank) => rank === value);
}

export function isMatchRank(value: string): value is MatchRank {
  return matchRanks.some((rank) => rank === value);
}

export function resultShares(counts: ScorePair): ScorePair | undefined {
  const total = counts[0] + counts[1];
  if (!total) return;
  const first = Math.round(counts[0] / total * 100);
  return [first, 100 - first];
}

export function leaderIndex(scores: ScorePair | undefined): 0 | 1 | undefined {
  if (!scores || scores[0] === scores[1]) return;
  return scores[0] > scores[1] ? 0 : 1;
}
