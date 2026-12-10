import type { Metadata } from "next";
import Home from "../HomeClient";
import { getTeamUpResults } from "../results-data";
import { getTotalCommunityVotes } from "../vote-data";
export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata: Metadata = {
  title: "Team-Ups de Marvel Rivals | Votación de la Temporada 11.5",
  description: "Descubre a Drácula, mira guías, compara resultados en vivo y vota por los Team-Ups de la Temporada 11.5 por héroe, rango y plataforma.",
  alternates: { canonical: "/es", languages: { "en": "/", "es": "/es", "x-default": "/" } },
};
export default async function SpanishHome() {
  const [initialResults, initialTotalVotes] = await Promise.all([getTeamUpResults(), getTotalCommunityVotes()]);
  return <Home locale="es" initialResults={initialResults} initialTotalVotes={initialTotalVotes} />;
}
