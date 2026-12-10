import { matchRanks, matchSnapshot, type MatchRank, type ResultsMode } from "@/src/match-stats";
import { translate, type SiteLocale } from "@/src/i18n";

export function ResultsModeSwitch({ mode, onChange, locale }: { mode: ResultsMode; onChange: (mode: ResultsMode) => void; locale: SiteLocale }) {
  return <div className="results-mode" role="group" aria-label={locale === "es" ? "Fuente de resultados" : "Results source"}>
    <button type="button" aria-pressed={mode === "community"} onClick={() => onChange("community")}>{locale === "es" ? "Votos de la comunidad" : "Community Votes"}</button>
    <button type="button" aria-pressed={mode === "matches"} onClick={() => onChange("matches")}>{locale === "es" ? "Datos de partidas" : "Match Stats"}</button>
  </div>;
}

export function MatchRankSelect({ rank, onChange, locale }: { rank: MatchRank; onChange: (rank: MatchRank) => void; locale: SiteLocale }) {
  return <label className="match-rank-select">
    <span>{locale === "es" ? "Rango de partidas" : "Match rank"}</span>
    <select value={rank} onChange={(event) => onChange(event.target.value as MatchRank)}>
      {matchRanks.map((option) => <option value={option} key={option}>{translate(locale, option)}</option>)}
    </select>
  </label>;
}

export function MatchSource({ locale }: { locale: SiteLocale }) {
  const date = new Date(`${matchSnapshot.capturedAt}T00:00:00Z`).toLocaleDateString(locale, { dateStyle: "medium", timeZone: "UTC" });
  return <p className="match-source">
    <strong>{locale === "es" ? "Temporada" : "Season"} {matchSnapshot.season}</strong> · <a href={matchSnapshot.source} target="_blank" rel="noreferrer">Rivals Data</a> ·{" "}
    {locale === "es" ? "Captura del" : "Snapshot from"} <time dateTime={matchSnapshot.capturedAt}>{date}</time>
  </p>;
}

export function MatchResult({ result, locale }: {
  result: { games: number; winRateDifference: number } | undefined;
  locale: SiteLocale;
}) {
  if (!result) return <p className="match-card-stats match-card-empty">{locale === "es" ? "Sin datos de partidas" : "No match data available"}</p>;
  const difference = result.winRateDifference;
  return <p className="match-card-stats">
    <span>{result.games.toLocaleString(locale)} {locale === "es" ? (result.games === 1 ? "partida" : "partidas") : (result.games === 1 ? "match" : "matches")}</span>
    <span>{difference > 0 ? "+" : ""}{difference.toLocaleString(locale, { minimumFractionDigits: 1 })} {locale === "es" ? "pp en tasa de victorias" : "pp win rate difference"}</span>
  </p>;
}
