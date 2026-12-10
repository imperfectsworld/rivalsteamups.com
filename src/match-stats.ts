import snapshotJson from "./data/match-stats.json";
import type { TeamUpAbility } from "./types";

export const matchRanks = ["All Ranks", "Diamond", "Diamond+", "Grandmaster", "Grandmaster+", "Celestial", "Celestial+", "Eternity+"] as const;
export type MatchRank = (typeof matchRanks)[number];
export type ResultsMode = "community" | "matches";
type MatchPlatform = "PC" | "Console";

export const matchSnapshot = {
  source: snapshotJson.source,
  season: snapshotJson.season,
  capturedAt: snapshotJson.capturedAt,
};

const capturedAbilities: Record<string, string[] | undefined> = snapshotJson.abilities;
const matchStats: Record<MatchPlatform, Record<MatchRank, Record<string, number[] | undefined>>> = snapshotJson.stats;

export function isMatchRank(value: string | null): value is MatchRank {
  return matchRanks.some((rank) => rank === value);
}

function normalizeName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "").replace(/^hellyeahhoney$/, "helyeahhoney");
}

export function getMatchResult(ability: TeamUpAbility, platform: MatchPlatform, rank: MatchRank) {
  // Rivals Data reports a single Deadpool row across roles.
  const id = ability.id.replace(/^deadpool-(vanguard|strategist)-/, "deadpool-duelist-");
  const capturedAbility = capturedAbilities[id];
  const record = matchStats[platform][rank][id];
  if (!capturedAbility || !record || capturedAbility[1] !== ability.anchorPartner) return;
  if (normalizeName(capturedAbility[0]) !== normalizeName(ability.name)) return;

  const [games, pickRate, winRateDifference] = record;
  return { games, pickRate, winRateDifference };
}
