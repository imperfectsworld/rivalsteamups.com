import { matchSource, type ResultMode } from "@/src/teamup-results";
import { localePath, type SiteLocale } from "@/src/i18n";

export function ResultModeSwitch({ mode, onChange, matchAvailable = true, locale = "en" }: { mode: ResultMode; onChange: (mode: ResultMode) => void; matchAvailable?: boolean; locale?: SiteLocale }) {
  return <div className="result-mode-switch" role="group" aria-label={locale === "es" ? "Fuente de resultados" : "Results source"}>
    <button type="button" aria-pressed={mode === "matches"} disabled={!matchAvailable} onClick={() => onChange("matches")}>{locale === "es" ? "Datos de partidas" : "Match Stats"}</button>
    <button type="button" aria-pressed={mode === "community"} onClick={() => onChange("community")}>{locale === "es" ? "Votos de la comunidad" : "Community Votes"}</button>
  </div>;
}

export function TeamUpScoreNote({ mode, matchAvailable = true, locale = "en" }: { mode: ResultMode; matchAvailable?: boolean; locale?: SiteLocale }) {
  if (!matchAvailable) return <p className="match-source">{locale === "es" ? "Mostrando votos de la comunidad. Rivals Data no ofrece datos de partidas para este rango." : "Showing community votes. Rivals Data has no match stats for this rank."}</p>;
  if (mode === "community") return <p className="match-source">{locale === "es" ? "Resultados de los votos registrados en Rivals Team-Ups." : "Results from votes cast on Rivals Team-Ups."}</p>;
  const date = new Date(`${matchSource.capturedAt}T00:00:00Z`).toLocaleDateString(locale, { dateStyle: "medium", timeZone: "UTC" });
  return <p className="match-source">
    {locale === "es"
      ? "Selección en partidas ·"
      : "Match pick rates ·"}{" "}
    <a href={matchSource.url} target="_blank" rel="noreferrer">Rivals Data</a>{" "}
    ({locale === "es" ? "Temporada" : "Season"} {matchSource.season}, <time dateTime={matchSource.capturedAt}>{date}</time>).{" "}
    <a href={localePath(locale, "/about")}>{locale === "es" ? "Metodología" : "Methodology"}</a>
  </p>;
}
