import { communityWeight, matchSource, matchWeight } from "@/src/teamup-results";
import { localePath, type SiteLocale } from "@/src/i18n";

export function TeamUpScoreNote({ locale = "en" }: { locale?: SiteLocale }) {
  const date = new Date(`${matchSource.capturedAt}T00:00:00Z`).toLocaleDateString(locale, { dateStyle: "medium", timeZone: "UTC" });
  return <p className="match-source">
    {locale === "es"
      ? <>Puntuación combinada · {communityWeight}% votos y {matchWeight}% selecciones de partidas cuando hay datos de ambas fuentes.</>
      : <>Combined score · {communityWeight}% community votes and {matchWeight}% match picks when both are available.</>}{" "}
    <a href={matchSource.url} target="_blank" rel="noreferrer">Rivals Data</a>{" "}
    ({locale === "es" ? "Temporada" : "Season"} {matchSource.season}, <time dateTime={matchSource.capturedAt}>{date}</time>).{" "}
    <a href={localePath(locale, "/about")}>{locale === "es" ? "Metodología" : "Methodology"}</a>
  </p>;
}
