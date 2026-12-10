"use client";

import { useState } from "react";
import heroesJson from "@/src/data/heroes.json";
import type { HeroesData } from "@/src/types";
import { defaultResultMode, leaderIndex, type ResultMode, type ResultPlatform, type ResultWindow, type TeamUpResults } from "@/src/teamup-results";
import { ResultModeSwitch, TeamUpScoreNote } from "../TeamUpScoreNote";
import { useTeamUpResults } from "../useTeamUpResults";

const heroes = (heroesJson as HeroesData).heroes;

export default function PatchDashboard({ communityPc, communityConsole, matchPc, matchConsole }: {
  communityPc: TeamUpResults;
  communityConsole: TeamUpResults;
  matchPc: TeamUpResults;
  matchConsole: TeamUpResults;
}) {
  const [platform, setPlatform] = useState<ResultPlatform>("PC");
  const [window, setWindow] = useState<ResultWindow>("all");
  const [mode, setMode] = useState<ResultMode>(defaultResultMode);
  const showingMatches = mode === "matches";
  const { results } = useTeamUpResults({
    "community:PC:all": { results: communityPc },
    "community:Console:all": { results: communityConsole },
    "matches:PC:all": { results: matchPc },
    "matches:Console:all": { results: matchConsole },
  }, platform, showingMatches ? "all" : window, mode);

  const rows = heroes.map((hero) => {
    const scores = results?.[hero.id]?.["All Ranks"];
    const index = leaderIndex(scores);
    const leader = index === undefined ? undefined : hero.teamUpAbilities[index];
    return { hero, scores, leader, percent: scores && Math.max(...scores) };
  }).sort((a, b) => (b.percent ?? -1) - (a.percent ?? -1) || a.hero.name.localeCompare(b.hero.name));
  const scored = rows.filter(({ scores }) => scores);
  const strongest = scored.find(({ leader }) => leader);
  const closest = scored.at(-1);
  const platformSplit = heroes.map((hero) => {
    const pcScores = matchPc[hero.id]?.["All Ranks"];
    const consoleScores = matchConsole[hero.id]?.["All Ranks"];
    const gap = pcScores && consoleScores ? Math.abs(pcScores[0] - consoleScores[0]) : -1;
    return { hero, gap };
  }).sort((a, b) => b.gap - a.gap)[0];

  return <main className="legal-shell patch-shell">
    <header className="topbar detail-topbar"><a className="brand" href="/"><span className="brand-mark">R</span><span><strong>RIVALS</strong><small>TEAM-UP</small></span></a><nav className="role-nav"><a href="/roles/vanguards">Vanguards</a><a href="/roles/duelists">Duelists</a><a href="/roles/strategists">Strategists</a><a className="nav-donate" href="https://buymeacoffee.com/neckbearddt" target="_blank" rel="noreferrer">Donate</a></nav><a className="detail-back" href="/">DIRECTORY</a></header>
    <section className="patch-hero"><h1>TEAM-UP<br /><span>RESULTS</span></h1><ResultModeSwitch mode={mode} onChange={setMode} /><TeamUpScoreNote mode={mode} /></section>
    <section className="patch-controls">
      <div><span>PLATFORM</span><button type="button" className={platform === "PC" ? "is-active" : ""} aria-pressed={platform === "PC"} onClick={() => setPlatform("PC")}>PC</button><button type="button" className={platform === "Console" ? "is-active" : ""} aria-pressed={platform === "Console"} onClick={() => setPlatform("Console")}>CONSOLE</button></div>
      {!showingMatches && <div><span>VOTE WINDOW</span><button type="button" className={window === "all" ? "is-active" : ""} aria-pressed={window === "all"} onClick={() => setWindow("all")}>ALL-TIME</button><button type="button" className={window === "recent" ? "is-active" : ""} aria-pressed={window === "recent"} onClick={() => setWindow("recent")}>LAST 30 DAYS</button></div>}
    </section>
    <section className="patch-editorial" aria-labelledby="score-brief-title">
      <header><div><h2 id="score-brief-title">Team-Up score highlights</h2></div></header>
      <div className="patch-brief-grid">
        <article><span>STRONGEST LEADER · {platform.toUpperCase()}</span><h3>{strongest?.hero.name ?? "Awaiting scores"}</h3>{strongest && <strong>{strongest.leader?.name} · {strongest.percent}%</strong>}</article>
        <article><span>CLOSEST MATCHUP · {platform.toUpperCase()}</span><h3>{closest?.hero.name ?? "Awaiting scores"}</h3>{closest && <p>{closest.hero.teamUpAbilities[0].name} vs. {closest.hero.teamUpAbilities[1].name} · {closest.scores?.join("–")}</p>}</article>
        {showingMatches && <article><span>BIGGEST PLATFORM SPLIT</span><h3>{platformSplit?.gap > 0 ? platformSplit.hero.name : "Awaiting results"}</h3>{platformSplit?.gap > 0 && <strong>{platformSplit.gap} percentage points</strong>}</article>}
      </div>
    </section>
    <section className="patch-report">
      <div className="patch-report-heading"><div><h2>Team-Up leaders</h2></div><p>{!results ? "Loading scores…" : platform}</p></div>
      <div className="patch-table">{rows.map(({ hero, leader, percent, scores }) => (
        <a href={`/heroes/${hero.id}?${new URLSearchParams({ platform, mode, window: showingMatches ? "all" : window })}`} key={hero.id}>
          <img src={`/heroes/${hero.id}.webp`} alt="" />
          <div><span>{hero.role}</span><strong>{hero.name}</strong><small>{leader ? `${leader.name} · ${leader.anchorPartner}` : scores ? "Tied" : "No score yet"}</small></div>
          <div className="patch-result"><strong>{percent === undefined ? "—" : `${percent}%`}</strong><span>{showingMatches ? "PICK RATE" : "VOTE SHARE"}</span></div>
        </a>
      ))}</div>
    </section>
    <footer className="detail-legal-footer"><span>RIVALS TEAM-UPS</span><nav className="legal-links"><a href="/about">ABOUT & METHODOLOGY</a><a href="/contact">CONTACT</a><a href="/legal-notice">LEGAL NOTICE</a><a href="/privacy-policy">PRIVACY</a><a href="/terms-of-use">TERMS</a><a href="/cookie-policy">COOKIES</a></nav><a href="/">DIRECTORY ↑</a></footer>
  </main>;
}
