import { notFound } from "next/navigation";
import type { Metadata } from "next";
import heroesJson from "@/src/data/heroes.json";
import heroesEsJson from "@/src/data/heroes-es.json";
import type { HeroesData } from "@/src/types";
import HeroDetailClient from "../../../heroes/[heroId]/HeroDetailClient";
import { getHeroTeamUpResults } from "../../../results-data";
export const dynamic = "force-dynamic";
export const revalidate = 0;
const heroes = (heroesJson as HeroesData).heroes;
const spanishNames = new Map((heroesEsJson as unknown as { heroes: Array<{ id: string; nameEs: string }> }).heroes.map((hero) => [hero.id, hero.nameEs]));
export function generateStaticParams() { return heroes.map((hero) => ({ heroId: hero.id })); }
export async function generateMetadata({ params }: { params: Promise<{ heroId: string }> }): Promise<Metadata> { const { heroId } = await params; const hero = heroes.find((item) => item.id === heroId); if (!hero) return {}; const name = spanishNames.get(hero.id) ?? hero.name; const title = `Team-Ups y votación de ${name} | Temporada 11.5`; const description = `Compara los dos Team-Ups de ${name} de la Temporada 11.5 y consulta los selecciones en partidas y votos de la comunidad por rango competitivo y plataforma.`; return { title, description, alternates: { canonical: `/es/heroes/${hero.id}`, languages: { en: `/heroes/${hero.id}`, es: `/es/heroes/${hero.id}` } } }; }
export default async function Page({ params }: { params: Promise<{ heroId: string }> }) { const { heroId } = await params; const hero = heroes.find((item) => item.id === heroId); if (!hero) notFound(); const initialView = await getHeroTeamUpResults(hero); return <HeroDetailClient key={hero.id} hero={hero} locale="es" initialView={initialView} />; }
