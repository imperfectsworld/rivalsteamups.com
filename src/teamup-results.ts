import { RANKS, type PlayerRank } from "./types";
export { default as matchSource } from "./data/match-source.json";

export const resultRanks = ["All Ranks", "Bronze", "Silver", "Gold", "Platinum", "Diamond", "Diamond+", "Grandmaster", "Grandmaster+", "Celestial", "Celestial+", "Eternity", "Eternity+", "One Above All"] as const;
export type ResultRank = (typeof resultRanks)[number];
export type ResultPlatform = "PC" | "Console";
export type ResultWindow = "all" | "recent";
export type ScorePair = [number, number];
export type TeamUpResults = Record<string, Partial<Record<ResultRank, ScorePair>>>;

export const communityWeight = 70;
export const matchWeight = 100 - communityWeight;

export function isResultRank(value: string | null): value is ResultRank {
  return resultRanks.some((rank) => rank === value);
}

export function baseRank(rank: ResultRank): PlayerRank | "All Ranks" {
  return rank.replace(/\+$/, "") as PlayerRank | "All Ranks";
}

export function ranksInFilter(rank: ResultRank): readonly PlayerRank[] {
  if (rank === "All Ranks") return RANKS;
  const base = baseRank(rank) as PlayerRank;
  return rank.endsWith("+") ? RANKS.slice(RANKS.indexOf(base)) : [base];
}

export function combineScores(votes: ScorePair, games?: ScorePair): ScorePair | undefined {
  const voteTotal = votes[0] + votes[1];
  const gameTotal = games ? games[0] + games[1] : 0;
  const voteShare = voteTotal ? votes[0] / voteTotal : undefined;
  const matchShare = games && gameTotal ? games[0] / gameTotal : undefined;
  const combined = voteShare !== undefined && matchShare !== undefined
    ? (voteShare * communityWeight + matchShare * matchWeight) / 100
    : (voteShare ?? matchShare);
  if (combined === undefined) return;

  const first = Math.round(combined * 100);
  return [first, 100 - first];
}

export function leaderIndex(scores: ScorePair | undefined): 0 | 1 | undefined {
  if (!scores || scores[0] === scores[1]) return;
  return scores[0] > scores[1] ? 0 : 1;
}
