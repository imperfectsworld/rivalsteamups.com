import { matchSource, type ResultMode } from "@/src/teamup-results";
import { localePath, type SiteLocale } from "@/src/i18n";

export function ResultModeSwitch({ mode, onChange, matchAvailable = true, locale = "en" }: { mode: ResultMode; onChange: (mode: ResultMode) => void; matchAvailable?: boolean; locale?: SiteLocale }) {
  return <div className="result-mode-switch" role="group" aria-label={locale === "es" ? "Fuente de resultados" : "Results source"}>
    <button type="button" aria-pressed={mode === "community"} onClick={() => onChange("community")}>{locale === "es" ? "Votos de la comunidad" : "Community Votes"}</button>
    <button type="button" aria-pressed={mode === "matches"} disabled={!matchAvailable} onClick={() => onChange("matches")}>{locale === "es" ? "Partidas de Rivals Data" : "Rivals Data Match Picks"}</button>
  </div>;
}

export function TeamUpScoreNote({ mode, matchAvailable = true, locale = "en" }: { mode: ResultMode; matchAvailable?: boolean; locale?: SiteLocale }) {
  if (!matchAvailable) return <p className="match-source">{locale === "es" ? "Mostrando votos de la comunidad. Rivals Data no ofrece datos de partidas para este rango." : "Showing community votes. Rivals Data has no match stats for this rank."}</p>;
  if (mode === "community") return <p className="match-source">{locale === "es" ? "Qué Team-Ups prefieren los jugadores que votan en este sitio." : "Which Team-Ups players on this site voted for."}</p>;
  const date = new Date(`${matchSource.capturedAt}T00:00:00Z`).toLocaleDateString(locale, { dateStyle: "medium", timeZone: "UTC" });
  return <p className="match-source">
    {locale === "es"
      ? "Qué Team-Ups eligieron los jugadores en las partidas registradas por"
      : "Which Team-Ups players picked in matches tracked by"}{" "}
    <a href={matchSource.url} target="_blank" rel="noreferrer">Rivals Data</a>{" "}
    ({locale === "es" ? "Temporada" : "Season"} {matchSource.season}, <time dateTime={matchSource.capturedAt}>{date}</time>).{" "}
    <a href={localePath(locale, "/about")}>{locale === "es" ? "Metodología" : "Methodology"}</a>
  </p>;
}
