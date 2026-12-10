import type { MetadataRoute } from "next";
import heroesJson from "@/src/data/heroes.json";
import { season115ChangesPath, season115Reviewed } from "@/src/season-11-5";
import type { HeroesData } from "@/src/types";

const heroes = (heroesJson as HeroesData).heroes;

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://rivalsteamups.com";
  const season11Updated = new Date("2026-11-11T00:00:00-05:00");
  const season115Updated = new Date(season115Reviewed);
  return [
    { url: base, lastModified: season115Updated, changeFrequency: "daily", priority: 1 },
    { url: `${base}${season115ChangesPath}`, lastModified: season115Updated, changeFrequency: "weekly", priority: 0.95 },
    { url: `${base}/season-11-team-up-changes`, lastModified: season11Updated, changeFrequency: "weekly", priority: 0.95 },
    { url: `${base}/es`, lastModified: season115Updated, changeFrequency: "daily", priority: 0.9 },
    ...heroes.map((hero) => ({ url: `${base}/heroes/${hero.id}`, lastModified: season115Updated, changeFrequency: "daily" as const, priority: 0.9 })),
    ...heroes.map((hero) => ({ url: `${base}/es/heroes/${hero.id}`, lastModified: season115Updated, changeFrequency: "daily" as const, priority: 0.8 })),
    ...["vanguards", "duelists", "strategists"].map((role) => ({ url: `${base}/roles/${role}`, lastModified: season115Updated, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...["vanguards", "duelists", "strategists"].map((role) => ({ url: `${base}/es/roles/${role}`, lastModified: season115Updated, changeFrequency: "weekly" as const, priority: 0.7 })),
    { url: `${base}/patches`, lastModified: season115Updated, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/es/about`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/contact`, changeFrequency: "yearly", priority: 0.4 },
    { url: `${base}/es/contact`, changeFrequency: "yearly", priority: 0.3 },
    ...["legal-notice", "privacy-policy", "terms-of-use", "cookie-policy"].map((page) => ({ url: `${base}/${page}`, changeFrequency: "yearly" as const, priority: 0.2 })),
  ];
}
