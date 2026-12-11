"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import heroesJson from "@/src/data/heroes.json";
import heroesEsJson from "@/src/data/heroes-es.json";
import { RANKS, type Hero, type HeroRole, type HeroesData, type PlayerRank, type TeamUpAbility } from "@/src/types";
import { localePath, translate, type SiteLocale } from "@/src/i18n";
import { season115Changes, season115ChangesPath } from "@/src/season-11-5";
import { defaultResultMode, isMatchRank, isResultRank, leaderIndex, matchSource, resultRanks, type CommunityVoteTotals, type ResultPlatform as Platform, type ResultRank, type ResultMode, type ResultWindow, type TeamUpResults } from "@/src/teamup-results";
import { fetchTeamUpResults, useTeamUpResults } from "./useTeamUpResults";
import { ResultModeSwitch, TeamUpScoreNote } from "./TeamUpScoreNote";

const heroData = heroesJson as HeroesData;
type SpanishAbility = TeamUpAbility & { nameEs: string; anchorPartnerEs: string; baseDescriptionEs: string; enhancedDescriptionEs: string };
type SpanishHero = { id: string; nameEs: string; teamUpAbilities: SpanishAbility[] };
const spanishHeroes = (heroesEsJson as unknown as { heroes: SpanishHero[] }).heroes;
const spanishHeroNames = new Map(spanishHeroes.map((hero) => [hero.id, hero.nameEs]));
const spanishAbilities = new Map(spanishHeroes.flatMap((hero) => hero.teamUpAbilities).map((ability) => [ability.id, ability]));
const roles: HeroRole[] = ["Vanguard", "Duelist", "Strategist"];
const enhancedPreferenceKey = "rivals-enhanced-heroes";
const votedHeroesStorageKey = "rivals-voted-heroes-s10-launch";
const quickVoteStorageKey = "rivals-quick-vote";
const visitSnapshotStorageKey = "rivals-community-visit";
const visitToastLastShownStorageKey = "rivals-visit-toast-last-shown";
const visitToastCooldownMs = 72 * 60 * 60 * 1000;
type VisitChanges = { leaderChanges: number; newInsights: number; firstVisit: boolean };
const season115UpdatedHeroIds = new Set(season115Changes.map(({ heroId }) => heroId));
// Update this ID whenever a new hero releases. The newest hero remains featured
// until the next release replaces it.
const newestHeroId = "dracula";

const rankImages: Record<PlayerRank, string> = {
  Bronze: "/ranks/bronze.webp",
  Silver: "/ranks/silver.webp",
  Gold: "/ranks/gold.webp",
  Platinum: "/ranks/platinum.webp",
  Diamond: "/ranks/diamond.webp",
  Grandmaster: "/ranks/grandmaster.webp",
  Celestial: "/ranks/celestial.webp",
  Eternity: "/ranks/eternity.webp",
  "One Above All": "/ranks/one-above-all.webp",
};

const rankColors: Record<PlayerRank | "All Ranks", string> = {
  "All Ranks": "#43ddff",
  Bronze: "#c98b61",
  Silver: "#b8d5df",
  Gold: "#f2b431",
  Platinum: "#43e7df",
  Diamond: "#77adf3",
  Grandmaster: "#7b42ff",
  Celestial: "#ff7a1f",
  Eternity: "#f022ff",
  "One Above All": "#ff3023",
};

const roleMeta: Record<HeroRole, { code: string; label: string; anchor: string }> = {
  Vanguard: { code: "V", label: "Front line", anchor: "vanguards" },
  Duelist: { code: "D", label: "Damage", anchor: "duelists" },
  Strategist: { code: "S", label: "Support", anchor: "strategists" },
};

const roleEditorial: Record<HeroRole, { en: { title: string; paragraphs: string[] }; es: { title: string; paragraphs: string[] } }> = {
  Vanguard: {
    en: { title: "How to evaluate Vanguard Team-Ups", paragraphs: ["Vanguard Team-Ups should earn their place by helping the front line take or retain space. Defensive effects are most valuable when they protect an initiation window, deny predictable enemy damage, or let the Vanguard remain threatening without exhausting team resources.", "Compare each option against the way your composition starts fights. Mobility and control can create cleaner engagements, while barriers and sustain offer more value in slower objective battles. The community result is useful context, but map geometry and the anchor hero's fit still determine which choice works in a specific match."] },
    es: { title: "Cómo evaluar los Team-Ups de Vanguardia", paragraphs: ["Los Team-Ups de Vanguardia deben ayudar a la primera línea a tomar o conservar espacio. Los efectos defensivos tienen más valor cuando protegen una iniciación, bloquean daño predecible o permiten mantener la presión sin agotar los recursos del equipo.", "Compara cada opción con la forma en que tu composición inicia los combates. La movilidad y el control pueden crear entradas más limpias; las barreras y la supervivencia destacan en peleas prolongadas por el objetivo. El resultado comunitario aporta contexto, pero el mapa y la utilidad del héroe ancla siguen siendo decisivos."] },
  },
  Duelist: {
    en: { title: "How to evaluate Duelist Team-Ups", paragraphs: ["Duelist Team-Ups are strongest when they improve reliable pressure rather than only raising theoretical burst damage. Look for effects that help the hero reach a target, maintain uptime, finish an elimination, or escape after committing to a play.", "A damage-focused option can dominate when your team creates clear openings, while mobility or control may be more dependable in uncoordinated fights. Consider how often the effect can be activated and whether its anchor naturally belongs in the composition before treating the community leader as the automatic choice."] },
    es: { title: "Cómo evaluar los Team-Ups de Duelista", paragraphs: ["Los Team-Ups de Duelista son más fuertes cuando mejoran la presión constante y no solo el daño explosivo teórico. Busca efectos que ayuden al héroe a alcanzar un objetivo, mantener actividad, asegurar una eliminación o escapar después de comprometerse.", "Una opción de daño puede dominar cuando el equipo crea oportunidades claras, mientras que la movilidad o el control suelen ser más fiables en peleas sin coordinación. Considera la frecuencia de activación y si el héroe ancla encaja naturalmente antes de tratar al líder comunitario como una elección automática."] },
  },
  Strategist: {
    en: { title: "How to evaluate Strategist Team-Ups", paragraphs: ["Strategist Team-Ups need to be judged by more than personal damage. The best option may extend healing access, protect an ally through burst, improve survival under pressure, or provide control that prevents damage before it happens.", "Think about which weakness your composition still needs to solve. Extra sustain is effective in long fights, but mobility or disruption can be more important against dive pressure. A popular vote identifies what players find dependable; it does not replace the decision between protecting your team and adding offensive tempo."] },
    es: { title: "Cómo evaluar los Team-Ups de Estratega", paragraphs: ["Los Team-Ups de Estratega deben evaluarse por más que el daño personal. La mejor opción puede ampliar el acceso a curación, proteger a un aliado del daño explosivo, mejorar la supervivencia bajo presión o aportar control que evite daño antes de recibirlo.", "Piensa qué debilidad necesita resolver tu composición. La supervivencia adicional funciona en combates largos, pero la movilidad o la interrupción pueden ser más importantes contra ataques directos. Un voto popular señala lo que los jugadores consideran fiable; no sustituye la decisión entre protección y ritmo ofensivo."] },
  },
};

type PendingVote = { hero: Hero; ability: TeamUpAbility };
const heroImage = (heroId: string) => `/heroes/${heroId}.webp`;
const lordImage = (heroId: string) => heroId === "dracula" ? heroImage(heroId) : `/lord-icons/${heroId}.webp`;
const roleImage = (role: HeroRole) => `/roles/${role.toLowerCase()}.webp`;
const heroByName = new Map(heroData.heroes.map((hero) => [hero.name.toLowerCase(), hero]));
heroByName.set("deadpool", heroData.heroes.find((hero) => hero.id === "deadpool-duelist")!);
const anchorImage = (anchorPartner: string, enhanced = false) => {
  if (anchorPartner.toLowerCase() === "the hood") return enhanced ? lordImage("the-hood") : heroImage("the-hood");
  const anchor = heroByName.get(anchorPartner.toLowerCase());
  return anchor ? (enhanced ? lordImage(anchor.id) : heroImage(anchor.id)) : "/heroes/hulk.webp";
};

export default function Home({ roleFilter, locale = "en", initialResults, initialVoteTotals }: { roleFilter?: HeroRole; locale?: SiteLocale; initialResults: TeamUpResults; initialVoteTotals?: CommunityVoteTotals }) {
  const tx = (value: string) => translate(locale, value);
  const path = (value: string) => localePath(locale, value);
  const localizedHeroName = (hero: Hero) => locale === "es" ? (spanishHeroNames.get(hero.id) ?? hero.name) : hero.name;
  const localizedAbility = (ability: TeamUpAbility) => { const spanish = spanishAbilities.get(ability.id); return locale === "es" && spanish ? { ...ability, name: spanish.nameEs, anchorPartner: spanish.anchorPartnerEs, baseDescription: spanish.baseDescriptionEs, enhancedDescription: spanish.enhancedDescriptionEs } : ability; };
  const [enhancedHeroes, setEnhancedHeroes] = useState<Record<string, boolean>>({});
  const [selectedRank, setSelectedRank] = useState<ResultRank>("All Ranks");
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [focusedHeroId, setFocusedHeroId] = useState<string | null>(null);
  const [pendingVote, setPendingVote] = useState<PendingVote | null>(null);
  const [voteRank, setVoteRank] = useState<PlayerRank | "">("");
  const [votePlatform, setVotePlatform] = useState<Platform | "">("");
  const [voteStatus, setVoteStatus] = useState("");
  const [voteCelebrating, setVoteCelebrating] = useState(false);
  const [shareStatus, setShareStatus] = useState("");
  const [votedHeroIds, setVotedHeroIds] = useState<string[]>([]);
  const [preferredMode, setMode] = useState<ResultMode>(defaultResultMode);
  const [voteTotals, setVoteTotals] = useState<Partial<Record<`${Platform}:${ResultWindow}`, CommunityVoteTotals>>>({ "PC:all": initialVoteTotals });
  const [voteTotalsRevision, setVoteTotalsRevision] = useState(0);
  const [resultWindow, setResultWindow] = useState<ResultWindow>("all");
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [collapsedRoles, setCollapsedRoles] = useState<Record<HeroRole, boolean>>({ Vanguard: false, Duelist: false, Strategist: false });
  const [platform, setPlatform] = useState<Platform>("PC");
  const [showEnhancedDiscovery, setShowEnhancedDiscovery] = useState(false);
  const [quickVoteEnabled, setQuickVoteEnabled] = useState(false);
  const [quickVoteMessage, setQuickVoteMessage] = useState("");
  const [visitChanges, setVisitChanges] = useState<VisitChanges | null>(null);
  const [visitToastVisible, setVisitToastVisible] = useState(false);
  const [headerRankMenuOpen, setHeaderRankMenuOpen] = useState(false);
  const matchAvailable = isMatchRank(selectedRank);
  const mode = matchAvailable ? preferredMode : "community";
  const showingMatches = mode === "matches";
  const activeWindow = showingMatches ? "all" : resultWindow;
  const totalCommunityVotes = voteTotals[`${platform}:${activeWindow}`]?.[selectedRank];
  const { results, refresh } = useTeamUpResults({ "community:PC:all": { results: initialResults } }, platform, activeWindow, mode);
  const visitCaptured = useRef(false);
  const visitToastShown = useRef(false);
  const headerRankMenuRef = useRef<HTMLDivElement>(null);

  function heroDetailsPath(heroId: string) {
    const href = path("/heroes/" + heroId);
    if (selectedRank === "All Ranks" && platform === "PC" && preferredMode === defaultResultMode && resultWindow === "all") return href;
    return href + "?" + new URLSearchParams({ rank: selectedRank, platform, mode: preferredMode, window: resultWindow });
  }

  useEffect(() => {
    try {
      const lastShown = Number(localStorage.getItem(visitToastLastShownStorageKey));
      if (!Number.isFinite(lastShown) || Date.now() - lastShown >= visitToastCooldownMs) setVisitToastVisible(true);
    } catch {
      setVisitToastVisible(true);
    }
  }, []);
  useEffect(() => {
    if (!visitChanges || !visitToastVisible) return;
    if (!visitToastShown.current) {
      visitToastShown.current = true;
      try {
        localStorage.setItem(visitToastLastShownStorageKey, String(Date.now()));
      } catch {
        // The cooldown is best-effort when browser storage is unavailable.
      }
    }
  }, [visitChanges, visitToastVisible]);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const linkedRank = params.get("rank");
    const linkedPlatform = params.get("platform");
    if (params.get("mode") === "matches") setMode("matches");
    if (isResultRank(linkedRank)) setSelectedRank(linkedRank);
    if (params.get("window") === "recent") setResultWindow("recent");
    if (linkedPlatform === "PC" || linkedPlatform === "Console") setPlatform(linkedPlatform);
    else if (localStorage.getItem("rivals-platform") === "Console") setPlatform("Console");
  }, []);
  useEffect(() => {
    if (roleFilter) return;
    const controller = new AbortController();
    const params = new URLSearchParams({ platform, window: activeWindow });
    void fetch(`/api/votes?${params}`, { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return;
        const { totals } = (await response.json()) as { totals?: CommunityVoteTotals };
        if (totals && !controller.signal.aborted) {
          setVoteTotals((previous) => ({ ...previous, [`${platform}:${activeWindow}`]: totals }));
        }
      }).catch(() => undefined);
    return () => controller.abort();
  }, [platform, activeWindow, voteTotalsRevision, roleFilter]);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(enhancedPreferenceKey) || "{}");
      if (saved && typeof saved === "object") setEnhancedHeroes(saved as Record<string, boolean>);
    } catch {
      localStorage.removeItem(enhancedPreferenceKey);
    }
    setShowEnhancedDiscovery(true);
  }, []);
  useEffect(() => {
    if (roleFilter || visitCaptured.current) return;
    visitCaptured.current = true;
    type Snapshot = { at: number; leaders: Record<string, string> };
    let previous: Snapshot | null = null;
    try {
      previous = JSON.parse(localStorage.getItem(visitSnapshotStorageKey) || "null") as Snapshot | null;
      if (!previous) {
        const legacy = JSON.parse(localStorage.getItem("rivals-teamup-score-visit") || localStorage.getItem("rivals-s10-visit-snapshot") || "null") as { at?: number } | null;
        if (legacy?.at) previous = { at: legacy.at, leaders: {} };
      }
    } catch { /* Storage may be unavailable. */ }
    const insightCount = previous?.at
      ? fetch("/api/insights?summary=1&since=" + previous.at, { cache: "no-store" })
        .then(async (response) => response.ok ? (await response.json() as { total: number }).total : 0).catch(() => 0)
      : Promise.resolve(0);
    void Promise.all([fetchTeamUpResults("PC", "all", "community"), insightCount]).then(([view, newInsights]) => {
      const leaders: Record<string, string> = {};
      for (const hero of heroData.heroes) {
        const index = leaderIndex(view.results[hero.id]?.["All Ranks"]);
        if (index !== undefined) leaders[hero.id] = hero.teamUpAbilities[index].id;
      }
      const leaderChanges = Object.entries(leaders).filter(([id, ability]) => previous?.leaders[id] && previous.leaders[id] !== ability).length;
      setVisitChanges({ leaderChanges, newInsights, firstVisit: !previous });
      try { localStorage.setItem(visitSnapshotStorageKey, JSON.stringify({ at: Date.now(), leaders })); } catch { /* Storage is optional. */ }
    }).catch(() => undefined);
  }, [roleFilter]);
  useEffect(() => {
    localStorage.removeItem("rivals-favorite-heroes");
    setQuickVoteEnabled(localStorage.getItem(quickVoteStorageKey) === "true");
  }, []);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(votedHeroesStorageKey) || "[]");
      if (Array.isArray(saved)) setVotedHeroIds(saved.filter((id): id is string => typeof id === "string"));
    } catch {
      localStorage.removeItem(votedHeroesStorageKey);
    }
  }, []);

  function choosePlatform(next: Platform) {
    setPlatform(next);
    localStorage.setItem("rivals-platform", next);
  }

  function toggleEnhanced(heroId: string) {
    setEnhancedHeroes((current) => {
      const next = { ...current, [heroId]: !current[heroId] };
      localStorage.setItem(enhancedPreferenceKey, JSON.stringify(next));
      return next;
    });
    setShowEnhancedDiscovery(false);
  }

  useEffect(() => {
    const onScroll = () => {
      const directorySearch = document.getElementById("hero-search");
      setShowMobileSearch(Boolean(directorySearch && directorySearch.getBoundingClientRect().bottom < 76));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!headerRankMenuOpen) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!headerRankMenuRef.current?.contains(event.target as Node)) setHeaderRankMenuOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setHeaderRankMenuOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [headerRankMenuOpen]);

  const visibleRoles = roleFilter ? [roleFilter] : roles;
  const directoryHeroes = useMemo(() => (roleFilter ? heroData.heroes.filter((hero) => hero.role === roleFilter) : heroData.heroes).slice().sort((a, b) => a.name.localeCompare(b.name)), [roleFilter]);
  const roleDiscoveryHeroIds = new Set(visibleRoles.map((role) => heroData.heroes
    .filter((hero) => hero.role === role)
    .sort((a, b) => a.name.localeCompare(b.name))[0]?.id));

  const suggestions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return directoryHeroes.filter((hero) => !normalized || hero.name.toLowerCase().includes(normalized) || localizedHeroName(hero).toLowerCase().includes(normalized));
  }, [query, directoryHeroes]);

  function chooseSuggestion(hero: Hero) {
    setQuery(localizedHeroName(hero));
    setSearchOpen(false);
    setMobileSearchOpen(false);
    setFocusedHeroId(hero.id);
    setCollapsedRoles((current) => ({ ...current, [hero.role]: false }));
    window.setTimeout(() => document.getElementById(`hero-${hero.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
  }

  function focusHero(hero: Hero) {
    setCollapsedRoles((current) => ({ ...current, [hero.role]: false }));
    window.setTimeout(() => document.getElementById(`hero-${hero.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
  }

  function toggleQuickVote() {
    const savedRank = localStorage.getItem("rivals-vote-rank");
    const savedPlatform = localStorage.getItem("rivals-platform");
    if (!RANKS.includes(savedRank as PlayerRank) || (savedPlatform !== "PC" && savedPlatform !== "Console")) {
      setQuickVoteMessage(locale === "es" ? "Vota una vez para guardar tu rango y plataforma." : "Cast one standard vote first to save your rank and platform.");
      return;
    }
    const next = !quickVoteEnabled;
    setQuickVoteEnabled(next);
    localStorage.setItem(quickVoteStorageKey, String(next));
    setQuickVoteMessage(next ? (locale === "es" ? `Activo · ${savedRank} · ${savedPlatform}` : `On · ${savedRank} · ${savedPlatform}`) : "");
  }

  function openVote(hero: Hero, ability: TeamUpAbility) {
    setPendingVote({ hero, ability });
    setVoteStatus("");
    setVoteCelebrating(false);
    setShareStatus("");
    const savedRank = localStorage.getItem("rivals-vote-rank");
    const savedPlatform = localStorage.getItem("rivals-platform");
    setVoteRank(selectedRank === "All Ranks" ? (RANKS.includes(savedRank as PlayerRank) ? savedRank as PlayerRank : "") : selectedRank);
    setVotePlatform(savedPlatform === "PC" || savedPlatform === "Console" ? savedPlatform : platform);
    if (quickVoteEnabled && RANKS.includes(savedRank as PlayerRank) && (savedPlatform === "PC" || savedPlatform === "Console")) {
      void submitVote({ hero, ability }, savedRank as PlayerRank, savedPlatform);
    }
  }

  async function submitVote(vote = pendingVote, rank = voteRank, targetPlatform = votePlatform) {
    if (!vote || !rank || !targetPlatform) {
      setVoteStatus("Choose your competitive rank and platform to continue.");
      return;
    }

    let voterId = localStorage.getItem("rivals-voter-id");
    if (!voterId) {
      voterId = crypto.randomUUID();
      localStorage.setItem("rivals-voter-id", voterId);
    }

    setVoteStatus("Saving vote…");
    try {
      const response = await fetch("/api/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          voterId,
          heroId: vote.hero.id,
          abilityId: vote.ability.id,
          rank,
          platform: targetPlatform,
        }),
      });
      if (!response.ok) {
        const result = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(result?.error || "Vote could not be saved");
      }
      choosePlatform(targetPlatform);
      setVoteTotalsRevision((revision) => revision + 1);
      localStorage.setItem("rivals-vote-rank", rank);
      setVoteRank(rank);
      setVotePlatform(targetPlatform);
      setVotedHeroIds((current) => {
        const next = current.includes(vote.hero.id) ? current : [...current, vote.hero.id];
        localStorage.setItem(votedHeroesStorageKey, JSON.stringify(next));
        return next;
      });
      setVoteStatus("Vote counted!");
      setVoteCelebrating(true);
      window.setTimeout(() => {
        setVoteCelebrating(false);
        setVoteStatus("Vote recorded. Thank you!");
      }, 950);
      await refresh(targetPlatform, resultWindow, "community");
    } catch (error) {
      setVoteStatus(error instanceof Error ? error.message : "Vote could not be saved. Please try again.");
    }
  }

  async function shareVoteResult() {
    if (!pendingVote || !voteRank || !votePlatform) return;
    setShareStatus("CREATING CARD...");
    const hero = pendingVote.hero;
    const selectedAbility = pendingVote.ability;
    const currentResults = await fetchTeamUpResults(votePlatform, "all", "community").catch(() => undefined);
    const score = currentResults?.results[hero.id]?.[voteRank]?.[hero.teamUpAbilities[0].id === selectedAbility.id ? 0 : 1];
    const url = window.location.origin + path("/heroes/" + hero.id) + "?" + new URLSearchParams({ rank: voteRank, platform: votePlatform });
    const scoreText = score === undefined ? "" : " Its community vote share is " + score + "% in " + voteRank + " on " + votePlatform + ".";
    const caption = "I voted for " + selectedAbility.name + " as " + hero.name + "'s better Team-Up." + scoreText + " Cast yours: " + url;
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    const context = canvas.getContext("2d");
    if (!context) return;
    const gradient = context.createLinearGradient(0, 0, 1200, 630);
    gradient.addColorStop(0, "#071019");
    gradient.addColorStop(.65, "#101a29");
    gradient.addColorStop(1, "#132f39");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 1200, 630);
    context.fillStyle = "#43ddff";
    context.fillRect(0, 0, 12, 630);
    context.fillStyle = "rgba(67,221,255,.09)";
    context.beginPath();
    context.arc(1040, 90, 330, 0, Math.PI * 2);
    context.fill();
    const loadImage = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = src;
    });
    try {
      const image = await loadImage(heroImage(hero.id));
      context.save();
      context.beginPath();
      context.arc(180, 183, 116, 0, Math.PI * 2);
      context.clip();
      context.drawImage(image, 64, 67, 232, 232);
      context.restore();
      context.strokeStyle = "#43ddff";
      context.lineWidth = 5;
      context.beginPath();
      context.arc(180, 183, 116, 0, Math.PI * 2);
      context.stroke();
    } catch { /* The text-only card remains shareable. */ }
    context.fillStyle = "#43ddff";
    context.font = "700 24px monospace";
    context.fillText("RIVALS TEAM-UPS // COMMUNITY VOTE", 340, 92);
    context.fillStyle = "#ffffff";
    context.font = "900 64px Arial, sans-serif";
    context.fillText(hero.name.toUpperCase(), 340, 175);
    context.fillStyle = "#a7b5c7";
    context.font = "700 25px monospace";
    context.fillText(`${voteRank.toUpperCase()} · ${votePlatform.toUpperCase()}`, 342, 218);
    context.fillStyle = "#ffffff";
    context.font = "800 43px Arial, sans-serif";
    context.fillText(selectedAbility.name.toUpperCase(), 70, 388);
    context.fillStyle = "#b8f34a";
    context.font = "900 104px Arial, sans-serif";
    context.textAlign = "right";
    if (score !== undefined) context.fillText(score + "%", 1125, 413);
    context.textAlign = "left";
    context.fillStyle = "#a7b5c7";
    context.font = "700 23px monospace";
    context.fillText(`${selectedAbility.anchorPartner.toUpperCase()} TEAM-UP`, 72, 438);
    context.strokeStyle = "#314154";
    context.beginPath();
    context.moveTo(70, 485);
    context.lineTo(1130, 485);
    context.stroke();
    context.fillStyle = "#43ddff";
    context.font = "800 27px monospace";
    context.fillText("CAST YOUR VOTE", 70, 550);
    context.fillStyle = "#ffffff";
    context.textAlign = "right";
    context.fillText("RIVALSTEAMUPS.COM", 1130, 550);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) return;
    const file = new File([blob], `${hero.id}-team-up-result.png`, { type: "image/png" });
    try {
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ title: `${hero.name} Team-Up vote`, text: caption, url, files: [file] });
        setShareStatus("SHARED");
      } else {
        await navigator.clipboard.writeText(caption);
        const download = document.createElement("a");
        download.href = URL.createObjectURL(blob);
        download.download = file.name;
        download.click();
        URL.revokeObjectURL(download.href);
        setShareStatus("CARD SAVED · CAPTION COPIED");
      }
    } catch (error) {
      setShareStatus(error instanceof Error && error.name === "AbortError" ? "" : "SHARING WAS NOT AVAILABLE");
    }
  }

  const completedHeroes = directoryHeroes.filter((hero) => votedHeroIds.includes(hero.id)).length;
  const progressPercent = Math.round((completedHeroes / Math.max(1, directoryHeroes.length)) * 100);
  const featuredHero = useMemo(
    () => heroData.heroes.find((hero) => hero.id === newestHeroId) ?? heroData.heroes[0],
    [],
  );
  const [featuredAbilityA, featuredAbilityB] = featuredHero.teamUpAbilities;
  const featuredDisplayA = localizedAbility(featuredAbilityA);
  const featuredDisplayB = localizedAbility(featuredAbilityB);
  const featuredScores = results?.[featuredHero.id]?.[selectedRank];
  const [featuredPercentA, featuredPercentB] = featuredScores ?? [0, 0];
  const nextUnfinishedHero = directoryHeroes.find((hero) => !votedHeroIds.includes(hero.id));
  const milestone = completedHeroes === directoryHeroes.length
    ? (locale === "es" ? "DIRECTORIO COMPLETADO" : "DIRECTORY COMPLETE")
    : completedHeroes >= 50 ? (locale === "es" ? "50 HÉROES VALORADOS" : "50 HEROES RATED")
    : completedHeroes >= 25 ? (locale === "es" ? "MITAD DEL META CREADO" : "HALFWAY THROUGH THE META")
    : completedHeroes >= 10 ? (locale === "es" ? "10 HÉROES VALORADOS" : "10 HEROES RATED") : "";

  function focusFeaturedHero() {
    setFocusedHeroId(featuredHero.id);
    window.history.replaceState(null, "", `#hero-${featuredHero.id}`);
    focusHero(featuredHero);
  }

  const voteCounter = !roleFilter && <div className="home-vote-counter" aria-live="polite" aria-atomic="true">
    <strong>{totalCommunityVotes?.toLocaleString(locale) ?? "—"}</strong>
    <span>{locale === "es" ? "VOTOS DE LA COMUNIDAD" : "COMMUNITY VOTES"}</span>
  </div>;

  return (
    <main className="app-shell" id="top">
      <aside className={`season-announcement${!roleFilter ? " season-announcement--home" : ""}`} aria-label={locale === "es" ? "Anuncio de la Temporada 11.5" : "Season 11.5 announcement"}>
        <strong>{locale === "es" ? "TEMPORADA 11.5 · DRÁCULA LLEGA EL 11 DE DICIEMBRE" : "SEASON 11.5 · DRACULA ARRIVES DECEMBER 11"}</strong>
        <a href={season115ChangesPath}>{locale === "es" ? "VER CAMBIOS S11.5 →" : "VIEW S11.5 CHANGES →"}</a>
        {voteCounter}
      </aside>
      <header className="topbar" style={{ "--rank-accent": rankColors[selectedRank] } as CSSProperties}>
        <a className="brand" href={roleFilter ? path("/") : "#top"} aria-label="Rivals Team-Ups home">
          <span className="brand-mark">R</span>
          <span><strong>RIVALS</strong><small>TEAM-UPS</small></span>
        </a>
        <nav className="role-nav" aria-label="Hero roles">
          <a href={roleFilter ? path("/roles/vanguards") : "#vanguards"}>{tx("Vanguards")}</a><a href={roleFilter ? path("/roles/duelists") : "#duelists"}>{tx("Duelists")}</a><a href={roleFilter ? path("/roles/strategists") : "#strategists"}>{tx("Strategists")}</a><a className="nav-donate" href="https://buymeacoffee.com/neckbearddt" target="_blank" rel="noreferrer">{locale === "es" ? "DONAR" : "DONATE"}</a>
        </nav>
        <div className="mobile-nav-actions">
          <a className="mobile-nav-donate" href="https://buymeacoffee.com/neckbearddt" target="_blank" rel="noreferrer">{locale === "es" ? "DONAR" : "DONATE"}</a>
          <a className="mobile-nav-request" href="mailto:neckbearddev@gmail.com?subject=Rivals%20Team-Ups%20Feature%20Request">{locale === "es" ? "FUNCIÓN" : "REQUEST"}</a>
          <a className="language-switch" href={locale === "es" ? "/" : "/es"} hrefLang={locale === "es" ? "en" : "es"}>{locale === "es" ? "EN" : "ES"}</a>
        </div>
        <div className="header-rank-menu" ref={headerRankMenuRef}>
          <button
            className="header-stats header-rank-only"
            style={{ "--rank-accent": rankColors[selectedRank] } as CSSProperties}
            type="button"
            aria-label={`${locale === "es" ? "Cambiar rango" : "Change rank"}. ${tx(selectedRank)} ${locale === "es" ? "seleccionado" : "selected"}.`}
            aria-expanded={headerRankMenuOpen}
            aria-controls="header-rank-picker"
            onClick={() => setHeaderRankMenuOpen((open) => !open)}
          >
            <img src={selectedRank === "All Ranks" ? "/rivals-icon.ico" : rankImages[selectedRank]} alt="" />
            <div><small>{locale === "es" ? "CAMBIAR RANGO" : "CHANGE RANK"}</small><span>{tx(selectedRank).toUpperCase()}</span></div>
            <b aria-hidden="true">⌄</b>
          </button>
          {headerRankMenuOpen && <div className="header-rank-picker" id="header-rank-picker" role="menu" aria-label={locale === "es" ? "Seleccionar rango" : "Select rank"}>
            <div><span>{locale === "es" ? "CAMBIAR RANGO" : "CHANGE RANK"}</span><strong>{tx(selectedRank)}</strong></div>
            <nav>
              {resultRanks.map((rank) => <button
                className={selectedRank === rank ? "is-active" : ""}
                style={{ "--rank-option-accent": rankColors[rank] } as CSSProperties}
                type="button"
                role="menuitemradio"
                aria-checked={selectedRank === rank}
                onClick={() => { setSelectedRank(rank); setHeaderRankMenuOpen(false); }}
                key={rank}
              >
                <img src={rank === "All Ranks" ? "/rivals-icon.ico" : rankImages[rank]} alt="" />
                <span>{tx(rank)}</span>
                {selectedRank === rank && <b aria-hidden="true">✓</b>}
              </button>)}
            </nav>
          </div>}
        </div>
        {voteCounter}
      </header>

      <a className={`mobile-top-arrow ${showMobileSearch ? "is-visible" : ""}`} href="#top" aria-label="Back to top">↑</a>

      <div className={`mobile-search-dock ${showMobileSearch ? "is-visible" : ""}`} role="search">
        <div className="mobile-search-input-wrap">
          <span aria-hidden="true">⌕</span>
          <input
            id="mobile-hero-search"
            type="search"
            aria-label={tx("SEARCH HERO")}
            value={query}
            placeholder={tx("Search for a hero…")}
            autoComplete="off"
            onChange={(event) => { setQuery(event.target.value); setFocusedHeroId(null); setMobileSearchOpen(true); }}
            onFocus={() => setMobileSearchOpen(true)}
            onBlur={() => setTimeout(() => setMobileSearchOpen(false), 150)}
          />
          {query && <button type="button" onClick={() => { setQuery(""); setFocusedHeroId(null); }} aria-label="Clear hero search">×</button>}
        </div>
        {mobileSearchOpen && (
          <div className="mobile-search-suggestions">
            {suggestions.length ? suggestions.map((hero) => (
              <button type="button" onMouseDown={() => chooseSuggestion(hero)} key={hero.id}>
                <span className="suggestion-avatar"><img src={heroImage(hero.id)} alt="" /></span>
                <strong>{localizedHeroName(hero)}</strong><small><img src={roleImage(hero.role)} alt="" />{tx(hero.role)}</small>
              </button>
            )) : <p>No heroes match “{query}”</p>}
          </div>
        )}
      </div>

      <section className={`hero-intro hero-intro-simple ${!roleFilter ? "hero-intro-directory-first" : ""}`}>
        <div>
          <p className="eyebrow">{tx("A MARVEL RIVALS COMMUNITY TOOL")}</p>
          <h1>{roleFilter ? <>{tx(roleFilter).toUpperCase()}<br /><span>{tx("META")}</span></> : <>{locale === "es" ? "¿QUÉ TEAM-UP " : "WHICH TEAM-UP "}<span>{locale === "es" ? "GANA?" : "WINS?"}</span></>}</h1>
          <p className="intro-copy">{locale === "es" ? (roleFilter ? `Compara todos los Team-Ups de ${tx(roleFilter).toLowerCase()}, filtra los resultados por rango y plataforma, consulta los efectos mejorados y vota por tus habilidades favoritas.` : "Compara todos los Team-Ups de Marvel Rivals, filtra los resultados por rango y plataforma, y descubre qué combinaciones de héroe ancla prefieren los jugadores.") : (roleFilter ? `Compare every ${roleFilter} Team-Up, filter results by competitive rank and platform, preview Enhanced effects, and vote for the abilities you trust.` : "Compare every Marvel Rivals teamup, filter results by rank and platform, and discover which anchor combinations players prefer.")}</p>
          {!roleFilter && <div className="intro-actions"><button type="button" onClick={() => { document.getElementById("directory-controls")?.scrollIntoView({ behavior: "smooth" }); window.setTimeout(() => document.getElementById("hero-search")?.focus(), 450); }}>{locale === "es" ? "BUSCAR MI HÉROE" : "FIND MY HERO"} <b>⌕</b></button><a href="mailto:neckbearddev@gmail.com?subject=Rivals%20Team-Ups%20Feature%20Request">{locale === "es" ? "SOLICITAR UNA FUNCIÓN" : "REQUEST A FEATURE"}</a></div>}
        </div>
        {roleFilter && <div className="how-to-vote rank-insight" style={{ "--rank-accent": rankColors[selectedRank] } as CSSProperties}>
          <div className="rank-insight-topline">
            <div className="rank-insight-kicker"><span>{showingMatches ? "RIVALS DATA" : tx("LIVE RANK INSIGHT")}</span>{showingMatches && <b>S{matchSource.season}</b>}</div>
            <div className="rank-insight-platforms" role="group" aria-label="Gaming platform"><button className={platform === "PC" ? "is-active" : ""} type="button" onClick={() => choosePlatform("PC")}>PC</button><button className={platform === "Console" ? "is-active" : ""} type="button" onClick={() => choosePlatform("Console")}>{locale === "es" ? "CONSOLA" : "CONSOLE"}</button></div>
          </div>
          <div className="rank-insight-main">
            <img className="rank-insight-icon" src={selectedRank === "All Ranks" ? "/rivals-icon.ico" : rankImages[selectedRank]} alt="" />
            <div className="rank-insight-title"><strong>{tx(selectedRank)}</strong><p>{showingMatches ? platform : `${resultWindow === "recent" ? tx("LAST 30 DAYS") : tx("ALL-TIME")} · ${platform}`}</p></div>
          </div>
          {!showingMatches && <div className="rank-insight-footer"><span>{locale === "es" ? "PERÍODO DE VOTACIÓN" : "VOTE WINDOW"}</span><div role="group" aria-label={locale === "es" ? "Ventana de resultados" : "Result window"}><button className={resultWindow === "all" ? "is-active" : ""} type="button" onClick={() => setResultWindow("all")}>{tx("ALL-TIME")}</button><button className={resultWindow === "recent" ? "is-active" : ""} type="button" onClick={() => setResultWindow("recent")}>{tx("LAST 30 DAYS")}</button></div></div>}
        </div>}
      </section>

      {!roleFilter && <a className="newest-hero-feature" href={`#hero-${featuredHero.id}`} onClick={(event) => { event.preventDefault(); focusFeaturedHero(); }}>
        <img src={heroImage(featuredHero.id)} alt="" />
        <span className="newest-hero-feature-name"><small>{locale === "es" ? "HÉROE MÁS RECIENTE" : "NEWEST HERO"} · {tx(featuredHero.role).toUpperCase()}</small><strong>{localizedHeroName(featuredHero)}</strong></span>
        <span className="newest-hero-feature-matchup"><small>{locale === "es" ? "NUEVO EN TEMPORADA 11.5" : "NEW IN SEASON 11.5"}</small><strong>{featuredDisplayA.name} <i>{locale === "es" ? "O" : "OR"}</i> {featuredDisplayB.name}?</strong></span>
        <b>{locale === "es" ? "VER Y VOTAR" : "VIEW & VOTE"} ↓</b>
      </a>}

      {!roleFilter && visitChanges && visitToastVisible && <aside className="visit-toast" aria-live="polite">
        <details>
          <summary>
            <span className="visit-toast-icon" aria-hidden="true">↻</span>
            <span className="visit-toast-copy">
              <small>{locale === "es" ? "DESDE TU ÚLTIMA VISITA" : "SINCE YOUR LAST VISIT"}</small>
              <strong>{visitChanges.firstVisit ? (locale === "es" ? "SEGUIMIENTO ACTIVADO" : "CHANGE TRACKING IS ON") : visitChanges.leaderChanges || visitChanges.newInsights ? (locale === "es" ? "HAY NOVEDADES" : "NEW SINCE YOUR LAST VISIT") : (locale === "es" ? "ESTÁS AL DÍA" : "YOU’RE CAUGHT UP")}</strong>
            </span>
            <b aria-hidden="true">+</b>
          </summary>
          <div className="visit-toast-details">
            {visitChanges.firstVisit ? <p>{locale === "es" ? "Guardamos una referencia en este dispositivo. La próxima vez verás los cambios de líder y los insights nuevos." : "A baseline is saved on this device. Next time you’ll see leader changes and new insights."}</p> : <>
              <div><span>{locale === "es" ? "CAMBIOS DE LÍDER" : "LEADER CHANGES"}</span><strong>{visitChanges.leaderChanges}</strong></div>
              <div><span>{locale === "es" ? "INSIGHTS NUEVOS" : "NEW INSIGHTS"}</span><strong>{visitChanges.newInsights}</strong></div>
            </>}
            <a href={season115ChangesPath}>{locale === "es" ? "VER QUÉ CAMBIÓ EN LA TEMPORADA 11.5" : "SEE WHAT CHANGED IN SEASON 11.5"} <b>→</b></a>
          </div>
        </details>
        <button className="visit-toast-dismiss" type="button" onClick={() => setVisitToastVisible(false)} aria-label={locale === "es" ? "Cerrar resumen de visita" : "Dismiss visit summary"}>×</button>
      </aside>}

      <section className="control-deck" id="directory-controls" style={{ "--rank-accent": rankColors[selectedRank] } as CSSProperties} aria-label="Directory controls">
        <ResultModeSwitch mode={mode} onChange={setMode} matchAvailable={matchAvailable} locale={locale} />
        <TeamUpScoreNote mode={mode} matchAvailable={matchAvailable} locale={locale} />
        <div className={`directory-toolbar${showingMatches ? " directory-toolbar--matches" : ""}`} aria-label={locale === "es" ? "Controles de resultados" : "Result controls"}>
          <div className="directory-context">
            <img src={selectedRank === "All Ranks" ? "/rivals-icon.ico" : rankImages[selectedRank]} alt="" />
            <span><small>{locale === "es" ? "VIENDO" : "VIEWING"}</small><strong>{tx(selectedRank)}</strong></span>
          </div>
          <div className="directory-toolbar-group"><span>{locale === "es" ? "PLATAFORMA" : "PLATFORM"}</span><div className="rank-insight-platforms" role="group" aria-label="Gaming platform"><button className={platform === "PC" ? "is-active" : ""} type="button" onClick={() => choosePlatform("PC")}>PC</button><button className={platform === "Console" ? "is-active" : ""} type="button" onClick={() => choosePlatform("Console")}>{locale === "es" ? "CONSOLA" : "CONSOLE"}</button></div></div>
          {!showingMatches && <div className="directory-toolbar-group"><span>{locale === "es" ? "VOTOS" : "VOTE WINDOW"}</span><div className="rank-insight-footer" role="group" aria-label={locale === "es" ? "Ventana de resultados" : "Result window"}><button className={resultWindow === "all" ? "is-active" : ""} type="button" onClick={() => setResultWindow("all")}>{tx("ALL-TIME")}</button><button className={resultWindow === "recent" ? "is-active" : ""} type="button" onClick={() => setResultWindow("recent")}>{tx("LAST 30 DAYS")}</button></div></div>}
          <div className="directory-progress-inline" aria-label={locale === "es" ? "Tu progreso de votación" : "Your voting progress"}><span>{locale === "es" ? "PROGRESO" : "PROGRESS"}</span><strong>{completedHeroes} / {directoryHeroes.length}</strong><div className="progress-track" aria-hidden="true"><i style={{ width: `${progressPercent}%` }} /></div>{milestone && <small className="progress-milestone">✓ {milestone}</small>}</div>
          {nextUnfinishedHero && <button className="directory-next-vote" type="button" onClick={() => focusHero(nextUnfinishedHero)}>{locale === "es" ? "VOTAR SIGUIENTE" : "VOTE NEXT"} <b>→</b></button>}
        </div>
        <div className="hero-search">
          <div className="search-input-wrap">
            <span aria-hidden="true">⌕</span>
            <input
              id="hero-search"
              type="search"
              aria-label={tx("SEARCH HERO")}
              value={query}
              placeholder={tx("Search for a hero…")}
              autoComplete="off"
              onChange={(event) => { setQuery(event.target.value); setFocusedHeroId(null); setSearchOpen(true); }}
              onFocus={() => setSearchOpen(true)}
              onBlur={() => setTimeout(() => setSearchOpen(false), 150)}
            />
            {query && <button type="button" onClick={() => { setQuery(""); setFocusedHeroId(null); }} aria-label="Clear hero search">×</button>}
          </div>
          {searchOpen && (
            <div className="search-suggestions">
              {suggestions.length ? suggestions.map((hero) => (
                <button type="button" onMouseDown={() => chooseSuggestion(hero)} key={hero.id}>
                  <span className="suggestion-avatar"><img src={heroImage(hero.id)} alt="" /></span>
                  <strong>{localizedHeroName(hero)}</strong><small><img src={roleImage(hero.role)} alt="" />{tx(hero.role)}</small>
                </button>
              )) : <p>No heroes match “{query}”</p>}
            </div>
          )}
        </div>

        <div className="rank-filter">
          <div className="rank-filter-heading"><span>{locale === "es" ? "FILTRAR POR RANGO" : "FILTER BY RANK"}</span><strong>{tx(selectedRank)}</strong></div>
          <div className="rank-scale" role="group" aria-label={locale === "es" ? "Filtro por rango" : "Rank filter"}>
            {resultRanks.map((rank, index) => (
              <button className={selectedRank === rank ? "is-active" : ""} type="button" onClick={() => setSelectedRank(rank)} key={rank}>
                {rank === "All Ranks" ? <img className="all-ranks-icon" src="/rivals-icon.ico" alt="Marvel Rivals" /> : <img src={rankImages[rank]} alt="" />}
                <i>{index === 0 ? "00" : String(index).padStart(2, "0")}</i><span>{tx(rank)}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="directory" aria-label="Hero Team-Up directory">
        {visibleRoles.map((role) => {
          const heroes = heroData.heroes.filter((hero) => hero.role === role).sort((a, b) => a.name.localeCompare(b.name));
          const meta = roleMeta[role];
          return (
            <section className={`role-section role-${role.toLowerCase()}`} id={meta.anchor} key={role}>
              <button className="role-banner role-collapse-button" type="button" aria-expanded={!collapsedRoles[role]} aria-label={`${collapsedRoles[role] ? tx("EXPAND") : tx("COLLAPSE")} ${tx(role)} ${tx("HEROES").toLowerCase()}`} onClick={() => setCollapsedRoles((current) => ({ ...current, [role]: !current[role] }))}>
                <span className="role-symbol"><img src={roleImage(role)} alt="" /></span>
                <div><h2>{tx(role)}<span className={!roleFilter ? "mobile-home-role-suffix" : ""}> {tx("HEROES").toLowerCase()}</span></h2><p>{meta.label} · {heroes.length} {locale === "es" ? "operativos" : "operatives"}</p></div>
                <span className="role-toggle-indicator" aria-hidden="true">
                  <span className="role-toggle-copy"><small>{locale === "es" ? "TOCA PARA" : "TAP TO"}</small><strong>{collapsedRoles[role] ? tx("EXPAND") : tx("COLLAPSE")}</strong></span>
                  <b>{collapsedRoles[role] ? "+" : "−"}</b>
                </span>
              </button>
              {!collapsedRoles[role] && <div className="hero-panels">
                {heroes.map((hero) => {
                  const enhanced = Boolean(enhancedHeroes[hero.id]);
                  const scores = results?.[hero.id]?.[selectedRank];
                  const leader = leaderIndex(scores);
                  return (
                    <article className={`hero-panel ${enhanced ? "hero-enhanced" : ""} ${focusedHeroId === hero.id ? "is-focused" : ""}`} id={`hero-${hero.id}`} key={hero.id}>
                      <div className="hero-panel-header">
                        <a className="hero-avatar-link" href={heroDetailsPath(hero.id)} aria-label={`View ${hero.name} details`}><span className={`hero-avatar ${enhanced ? "is-lord" : ""}`} aria-hidden="true"><img src={enhanced ? lordImage(hero.id) : heroImage(hero.id)} alt="" /></span></a>
                        <div className="hero-identity">
                          <a className="hero-name-link" href={heroDetailsPath(hero.id)}><strong>{localizedHeroName(hero)}</strong></a>{season115UpdatedHeroIds.has(hero.id) && <span className="season-update-badge" title={locale === "es" ? "Team-Up actualizado en la Temporada 11.5" : "Team-Up updated for Season 11.5"}>{locale === "es" ? "✦ S11.5 ACTUALIZADO" : "✦ S11.5 UPDATED"}</span>}
                        </div>
                        <button className={`hero-toggle ${enhanced ? "is-on" : ""} ${showEnhancedDiscovery && (roleDiscoveryHeroIds.has(hero.id) || hero.id === featuredHero.id) ? "is-discoverable" : ""}`} type="button" role="switch" aria-checked={enhanced} aria-label={`Enhanced descriptions for ${localizedHeroName(hero)}`} onClick={() => toggleEnhanced(hero.id)}>
                          <span className="hero-toggle-track"><span /></span><b>{enhanced ? `⚡ ${tx("ENHANCED ON")}` : tx("ENHANCED OFF")}</b>
                        </button>
                        <div className="hero-identity-actions"><a className="hero-details-link" href={heroDetailsPath(hero.id)}><span className="hero-action-icon" aria-hidden="true">+</span><span className="hero-action-label">{tx("DETAILS")}</span></a></div>
                        {showEnhancedDiscovery && (roleDiscoveryHeroIds.has(hero.id) || hero.id === featuredHero.id) && <span className="enhanced-tap-cue">{locale === "es" ? "TOCA PARA VER EL BONUS" : "TAP TO PREVIEW"} <b>⚡</b></span>}
                      </div>
                      <div className="ability-divider"><span>{tx("CHOOSE THE BETTER TEAM-UP")}</span></div>
                      <div className="panel-abilities">
                        {hero.teamUpAbilities.map((ability, abilityIndex) => {
                          const displayAbility = localizedAbility(ability);
                          const score = scores?.[abilityIndex];
                          const leads = leader === abilityIndex;
                          return (
                            <article
                              className={`compact-ability ${leads ? "is-community-choice" : ""} ${enhanced ? "is-enhanced" : ""}`}
                              key={ability.id}
                              role="button"
                              tabIndex={0}
                              aria-label={`Vote for ${ability.anchorPartner} Team-Up for ${hero.name}`}
                              onClick={() => openVote(hero, ability)}
                              onKeyDown={(event) => {
                                if (event.key === "Enter" || event.key === " ") {
                                  event.preventDefault();
                                  openVote(hero, ability);
                                }
                              }}
                            >
                              {leads && <span className="community-choice">◎ {showingMatches ? (locale === "es" ? "MÁS POPULAR" : "MOST POPULAR") : tx("COMMUNITY CHOICE")}</span>}
                              <div className="compact-topline"><span className={`ability-glyph ${enhanced ? "is-lord" : ""}`}><img src={anchorImage(ability.anchorPartner, enhanced)} alt={`${ability.anchorPartner} portrait`} /></span><span className="ability-name">{displayAbility.name}</span><strong className="vote-percent">{score === undefined ? "—" : score + "%"}</strong></div>
                              <span className="anchor-chip">{locale === "es" ? "ANCLA" : "ANCHOR"} · {displayAbility.anchorPartner}</span>
                              <p className="compact-description">{displayAbility.baseDescription}</p>
                              {enhanced && <p className="enhanced-addon"><strong>⚡ {locale === "es" ? "MEJORADO:" : "ENHANCED:"}</strong> {displayAbility.enhancedDescription}</p>}
                              <span className="card-vote-label"><span>{tx("VOTE FOR")} {displayAbility.anchorPartner.toUpperCase()} TEAM-UP</span><b>+</b></span>
                            </article>
                          );
                        })}
                      </div>
                    </article>
                  );
                })}
              </div>}
            </section>
          );
        })}
      </section>

      {!roleFilter && <details className="community-updates">
        <summary>
          <span><small>{locale === "es" ? "ACTIVIDAD Y DESTACADOS" : "ACTIVITY & SPOTLIGHTS"}</small><strong>{locale === "es" ? "ACTUALIZACIONES DE LA COMUNIDAD" : "COMMUNITY UPDATES"}</strong></span>
          <p>{locale === "es" ? "El enfrentamiento del héroe más reciente" : "The newest hero’s featured matchup"}</p>
          <b><i>{locale === "es" ? "ABRIR" : "OPEN"}</i><em>{locale === "es" ? "CERRAR" : "CLOSE"}</em><span aria-hidden="true">+</span></b>
        </summary>
        <div className="community-updates-content">
          <section className="daily-debate" aria-labelledby="daily-debate-title">
            <div className="daily-debate-hero"><img src={heroImage(featuredHero.id)} alt=""/><span><small>{locale === "es" ? "HÉROE MÁS RECIENTE" : "NEWEST HERO RELEASE"}</small><strong>{localizedHeroName(featuredHero)}</strong></span></div>
            <div className="daily-debate-copy"><p className="eyebrow">{locale === "es" ? "DESTACADO DEL META" : "META SPOTLIGHT"}</p><h2 id="daily-debate-title">{featuredDisplayA.name} <i>{locale === "es" ? "O" : "OR"}</i> {featuredDisplayB.name}?</h2><p>{locale === "es" ? `Ayuda a definir el meta del héroe más reciente. Resultados de ${selectedRank === "All Ranks" ? "todos los rangos" : selectedRank} en ${platform}.` : <>Help define the newest hero&apos;s meta. Results reflect {selectedRank === "All Ranks" ? "all competitive ranks" : selectedRank} on {platform}.</>}</p></div>
            {featuredScores && <div className="daily-debate-score" aria-label={`Current result: ${featuredDisplayA.name} ${featuredPercentA} percent, ${featuredDisplayB.name} ${featuredPercentB} percent`}><div className={featuredPercentA > featuredPercentB ? "is-leading" : ""}><span><i className="debate-key debate-key-a"/>{featuredDisplayA.name}</span><strong>{featuredPercentA}%</strong></div><div className="daily-debate-track"><i className="debate-segment-a" style={{ width: `${featuredPercentA}%` }}/><i className="debate-segment-b" style={{ width: `${featuredPercentB}%` }}/></div><div className={featuredPercentB > featuredPercentA ? "is-leading" : ""}><span><i className="debate-key debate-key-b"/>{featuredDisplayB.name}</span><strong>{featuredPercentB}%</strong></div></div>}
            <button className="is-featured-pulse" type="button" onClick={focusFeaturedHero}>{locale === "es" ? "VOTAR POR EL HÉROE MÁS RECIENTE" : "VOTE FOR THE NEWEST HERO"} <b>→</b></button>
          </section>
        </div>
      </details>}

      {roleFilter && <section className={`role-editorial role-editorial-${roleFilter.toLowerCase()}`} aria-labelledby="role-editorial-title">
        <p className="eyebrow">{locale === "es" ? "GUÍA EDITORIAL DEL ROL" : "ROLE EDITORIAL GUIDE"}</p>
        <h2 id="role-editorial-title">{roleEditorial[roleFilter][locale].title}</h2>
        <div>{roleEditorial[roleFilter][locale].paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
      </section>}


      <aside className="clarity-disclosure">
        <p>{locale === "es" ? "Usamos Microsoft Clarity para comprender cómo utilizas el sitio mediante métricas de comportamiento, mapas de calor y repeticiones de sesión, con el fin de mejorar la experiencia, el rendimiento y la promoción del sitio. Al utilizar este sitio, aceptas que nosotros y Microsoft podamos recopilar y utilizar estos datos." : "We use Microsoft Clarity to understand how you use the site through behavioral metrics, heatmaps, and session replay so we can improve the experience, performance, and promotion of the site. By using this site, you agree that we and Microsoft may collect and use this data."} <a href="/privacy-policy">{locale === "es" ? "Consulta nuestra Política de Privacidad." : "See our Privacy Policy for details."}</a></p>
      </aside>
      <footer><span>RIVALS TEAM-UPS // SEASON 11.5 // {platform.toUpperCase()}</span><nav className="legal-links"><a href={path("/roles/vanguards")}>{tx("Vanguards").toUpperCase()}</a><a href={path("/roles/duelists")}>{tx("Duelists").toUpperCase()}</a><a href={path("/roles/strategists")}>{tx("Strategists").toUpperCase()}</a><a href={season115ChangesPath}>S11.5 CHANGES</a><a href="https://buymeacoffee.com/neckbearddt" target="_blank" rel="noreferrer">{locale === "es" ? "DONAR" : "DONATE"}</a><a href="mailto:neckbearddev@gmail.com?subject=Rivals%20Team-Ups%20Feature%20Request">{locale === "es" ? "SOLICITAR FUNCIÓN" : "REQUEST FEATURE"}</a><a href={path("/about")}>{locale === "es" ? "ACERCA DE" : "ABOUT"}</a><a href="/contact">{tx("CONTACT")}</a><a href="/privacy-policy">{tx("PRIVACY")}</a></nav><a href="#top">{tx("BACK TO TOP")}</a></footer>

      {pendingVote && (
        <div className="vote-modal-backdrop" role="presentation" onMouseDown={() => setPendingVote(null)}>
          <section className="vote-modal" role="dialog" aria-modal="true" aria-labelledby="vote-modal-title" onMouseDown={(event) => event.stopPropagation()}>
            <button className="modal-close" type="button" onClick={() => setPendingVote(null)} aria-label="Close vote dialog">×</button>
            {voteCelebrating ? <div className="vote-counted-animation" role="status" aria-live="polite">
              <span className="vote-counted-ring"><b>✓</b></span>
              <p className="eyebrow">{tx("VOTE LOCKED IN")}</p>
              <h2 id="vote-modal-title">{tx("Vote counted")}</h2>
              <p>{locale === "es" ? "Actualizando el meta de la comunidad..." : "Updating the community meta..."}</p>
            </div> : voteStatus === "Vote recorded. Thank you!" ? <>
              <p className="eyebrow">{tx("VOTE RECORDED")}</p>
              <h2 id="vote-modal-title">{locale === "es" ? "¿Quieres añadir contexto?" : "Give more context?"}</h2>
              <p>{locale === "es" ? `¿Quieres explicar por qué elegiste ${localizedAbility(pendingVote.ability).name}? Tu opinión ayuda a otros jugadores a comprender el voto de la comunidad.` : <>Would you like to explain why you chose {pendingVote.ability.name}? Your Insight helps other players understand the community vote.</>}</p>
              <div className="vote-summary"><span>{localizedHeroName(pendingVote.hero)}</span><strong>{localizedAbility(pendingVote.ability).name}</strong><small>{localizedAbility(pendingVote.ability).anchorPartner} TEAM-UP</small></div>
              <div className="post-vote-actions">
                <a className="post-vote-insight" href={`${path(`/heroes/${pendingVote.hero.id}`)}?rank=${encodeURIComponent(voteRank)}&platform=${encodeURIComponent(votePlatform)}#hero-insights`}><strong>{locale === "es" ? "EXPLICAR MI VOTO" : "GIVE CONTEXT TO MY VOTE"}</strong><span>{locale === "es" ? `Abre las opiniones de ${localizedHeroName(pendingVote.hero)}.` : `Open ${pendingVote.hero.name}’s Insights section.`}</span><b>→</b></a>
                <button className="share-result-button" type="button" onClick={() => void shareVoteResult()}><strong>{locale === "es" ? "COMPARTIR RESULTADO" : "SHARE RESULT CARD"}</strong><span>{shareStatus || (locale === "es" ? "Crea una imagen e invita a otros a votar." : "Create an image and invite more votes.")}</span><b>↗</b></button>
                <button className="vote-more-button" type="button" onClick={() => setPendingVote(null)}>{locale === "es" ? "SEGUIR VOTANDO" : "VOTE MORE"}</button>
              </div>
            </> : <>
              <p className="eyebrow">{tx("ONE LAST STEP")}</p>
              <h2 id="vote-modal-title">{tx("What rank are you?")}</h2>
              <p>{locale === "es" ? "Tu rango permite comparar qué Team-Ups prefieren los jugadores de cada nivel competitivo." : "Your rank lets the community compare which Team-Ups different skill tiers prefer."}</p>
              <div className="vote-summary"><span>{localizedHeroName(pendingVote.hero)}</span><strong>{localizedAbility(pendingVote.ability).name}</strong><small>{localizedAbility(pendingVote.ability).anchorPartner} TEAM-UP</small></div>
              <div className="modal-ranks">
                {RANKS.map((rank, index) => <button className={voteRank === rank ? "is-active" : ""} type="button" onClick={() => { setVoteRank(rank); setVoteStatus(""); }} key={rank}><img src={rankImages[rank]} alt="" /><i>{String(index + 1).padStart(2, "0")}</i><span>{tx(rank)}</span></button>)}
              </div>
              <div className="modal-platforms" role="group" aria-label={locale === "es" ? "Selecciona tu plataforma" : "Select voting platform"}><span>{tx("YOUR PLATFORM")}</span><button className={votePlatform === "PC" ? "is-active" : ""} type="button" onClick={() => { setVotePlatform("PC"); setVoteStatus(""); }}>PC</button><button className={votePlatform === "Console" ? "is-active" : ""} type="button" onClick={() => { setVotePlatform("Console"); setVoteStatus(""); }}>{locale === "es" ? "CONSOLA" : "CONSOLE"}</button></div>
              {voteStatus && <p className="vote-status" aria-live="polite">{voteStatus}</p>}
              <button className="submit-vote" type="button" onClick={() => void submitVote()} disabled={!voteRank || !votePlatform}>{tx("RECORD MY VOTE")} <b>→</b></button>
            </>}
            <small className="privacy-note">{locale === "es" ? "Tu voto utiliza un identificador aleatorio del dispositivo. No se recopila ningún nombre ni cuenta." : "Your vote uses a random device ID. No name or account is collected."}</small>
          </section>
        </div>
      )}
    </main>
  );
}
