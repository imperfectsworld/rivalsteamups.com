import type { Metadata } from "next";
import Link from "next/link";
import heroesJson from "@/src/data/heroes.json";
import { season115Changes, season115ChangesPath, season115Reviewed } from "@/src/season-11-5";

const title = "Marvel Rivals Season 11.5 Team-Up Changes";
const description = "See what changed in the December 11 balance update, including Team-Up buffs, nerfs, bug fixes, and Dracula’s two new pairings.";
const heroesById = new Map(heroesJson.heroes.map((hero) => [hero.id, hero]));
const impactLabels = { buff: "Positive", nerf: "Nerf", neutral: "Neutral" };
const impactSymbols = { buff: "+", nerf: "−", neutral: "✱" };
const impactOrder = { nerf: 0, buff: 1, neutral: 2 };
const sortedChanges = [...season115Changes].sort((a, b) => impactOrder[a.impact] - impactOrder[b.impact]);

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: season115ChangesPath },
  openGraph: { title, description, url: season115ChangesPath, type: "article" },
};

export default function Season115TeamUpChangesPage() {
  const articleData = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    datePublished: season115Reviewed,
    author: { "@type": "Person", name: "DeAngelo Robinson" },
    mainEntityOfPage: `https://rivalsteamups.com${season115ChangesPath}`,
  };

  return (
    <main className="season-changes-page" id="top">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleData) }} />
      <header className="topbar detail-topbar">
        <Link className="brand" href="/"><span className="brand-mark">R</span><span><strong>RIVALS</strong><small>TEAM-UPS</small></span></Link>
        <Link className="detail-back" href="/">Back to directory</Link>
      </header>

      <article className="season-changes-document">
        <section className="season-changes-hero">
          <p className="eyebrow">December 11, 2026 balance update</p>
          <h1>Season 11.5<br /><span>Team-Up changes</span></h1>
          <p>Season 11.5 maintenance begins December 11 at 09:00 UTC. Dracula joins as a Vanguard with Vampiric Verses (Doctor Strange) and Feast of Fangs (Wolverine). He starts with a fresh vote count, and previous votes still count for returning heroes.</p>
          <div><Link href="/#hero-dracula">Compare Dracula’s Team-Ups</Link><Link href="/season-11-team-up-changes">Season 11 archive</Link></div>
        </section>

        <section className="season-change-list" aria-labelledby="changed-heroes-title">
          <div className="season-change-heading">
            <div><h2 id="changed-heroes-title">{season115Changes.length} updated heroes</h2></div>
            <p>Look for <strong>✦ S11.5 UPDATED</strong> in the directory. Changes to how an ability works are reflected on hero cards, with balance numbers listed here.</p>
          </div>
          <div className="season-change-grid">
            {sortedChanges.map(({ heroId, impact, summary }) => {
              const hero = heroesById.get(heroId);
              if (!hero) return null;
              return (
                <article className={`season-change-card is-${impact}`} key={heroId}>
                  <span className="change-impact"><b aria-hidden="true">{impactSymbols[impact]}</b>{impactLabels[impact]}</span>
                  <Link className="season-change-hero-link" href={`/heroes/${heroId}`}>
                    <img src={`/heroes/${heroId}.webp`} alt="" />
                    <span><small>{hero.role}</small><h3>{hero.name}</h3></span>
                  </Link>
                  <p>{summary}</p>
                  <Link className="change-details-link" href={`/heroes/${heroId}`}>View hero details</Link>
                </article>
              );
            })}
          </div>
        </section>

        <section className="season-change-sources">
          <h2>Official patch sources</h2>
          <p>This log covers changes that affect the Team-Up options shown in the directory. The full patch notes also cover base-kit balance and other game updates.</p>
          <div>
            <a href="https://www.marvelrivals.com/20261208/41525_1322307.html">Marvel Rivals balance post</a>
            <a href="https://www.marvelrivals.com/gameupdate/20261209/41548_1322474.html">Season 11.5 patch notes</a>
          </div>
        </section>
      </article>

      <footer className="detail-legal-footer">
        <span>Rivals Team-Ups · Season 11.5</span>
        <nav className="legal-links"><Link href="/">Directory</Link><Link href="/patches">Live results</Link><Link href="/about">Methodology</Link></nav>
        <a href="#top">Back to top</a>
      </footer>
    </main>
  );
}
