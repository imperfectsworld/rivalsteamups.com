import type { Metadata } from "next";
import { LegalPage } from "@/app/legal-page";
import { matchSource } from "@/src/teamup-results";

export const metadata: Metadata = {
  title: "About Rivals Team-Ups & Voting Methodology",
  description: "Learn who runs Rivals Team-Ups, how community votes are collected, and how Team-Up results and editorial analysis should be interpreted.",
  alternates: { canonical: "/about", languages: { en: "/about", es: "/es/about" } },
};

export default function AboutPage() {
  return <LegalPage eyebrow="ABOUT THE PROJECT" title="About & Methodology" updatedLabel="Last reviewed December 9, 2026">
    <p>Rivals Team-Ups is an independent Marvel Rivals community project created and maintained by DeAngelo Robinson. It was built to help players compare competing Team-Up abilities, see how preferences change across ranks and platforms, and add their own experience to the discussion. The project is not affiliated with Marvel or NetEase Games.</p>
    <h2>What this project adds</h2>
    <p>Each hero page compares two Team-Ups, shows scores by rank and platform, and pairs a creator guide with player-written insights.</p>
    <h2>How community voting works</h2>
    <p>Each hero presents two Team-Up options. A visitor chooses one option and identifies their competitive rank and platform. Results can then be filtered by PC or console, competitive rank, and the available result window. A random device identifier is used to enforce one vote per hero within a 24-hour period. The site does not require an account or collect a voter&apos;s real name.</p>
    <h2>How to interpret the results</h2>
    <p>Match Stats shows the share of tracked matches for each Team-Up in the <a href={matchSource.url}>Rivals Data</a> Season {matchSource.season} snapshot. Community Votes shows the share of votes cast on this site. A dash indicates missing results for the selected view.</p>
    <p>PC and console are calculated independently. Match data is used when the bracket is available and both Team-Ups match the current directory. Rivals Data combines Deadpool’s roles. The 30-day filter limits the community votes used in the score. The match snapshot keeps its original season and date.</p>
    <h2>Ability information and watch pages</h2>
    <p>Ability names and effect descriptions summarize in-game Team-Up information. Each hero page is designed as a dedicated watch page: its featured video is the primary content, followed by the Team-Up score comparison, rank breakdown, and player-written insights for that same hero.</p>
    <h2>Editorial standards</h2>
    <p>The two result views show match picks and community votes. Ability descriptions summarize current game mechanics, and community insights come from players.</p>
    <p>Embedded creator videos are selected because they discuss the same hero and Team-Up decision shown on the page. They supplement the site&apos;s own voting and rank breakdowns; they do not replace them. No creator pays for placement or a favorable result.</p>
    <h2>Updates, corrections, and transparency</h2>
    <p>Hero and Team-Up information is reviewed when seasons and balance patches change. Community results update as votes are recorded, and mechanics are revised when the game changes. The latest full review was completed for Season 11.5 on December 9, 2026. Read the <a href="/season-11.5-team-up-changes">Season 11.5 Team-Up change log</a>, or email <a href="mailto:neckbearddev@gmail.com">neckbearddev@gmail.com</a> to report an inaccuracy or request a feature.</p>
    <h2>Publisher</h2>
    <p>DeAngelo Robinson is the developer and editor of Rivals Team-Ups. You can learn more about his work on <a href="https://www.linkedin.com/in/deangelo-robinson/" target="_blank" rel="noreferrer">LinkedIn</a> or follow site updates on <a href="https://x.com/NeckBeardDev" target="_blank" rel="noreferrer">X</a>.</p>
  </LegalPage>;
}
