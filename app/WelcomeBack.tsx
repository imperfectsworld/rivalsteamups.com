"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const lastVisitKey = "rivals-last-visit";
const threeDaysMs = 3 * 24 * 60 * 60 * 1000;
const legacyVisitKeys = ["rivals-community-visit", "rivals-teamup-score-visit", "rivals-s10-visit-snapshot"];

function getLastVisit(now: number) {
  const lastVisit = Number(localStorage.getItem(lastVisitKey));
  if (Number.isSafeInteger(lastVisit) && lastVisit > 0 && lastVisit <= now) return lastVisit;
  for (const key of legacyVisitKeys) {
    try {
      const visit = JSON.parse(localStorage.getItem(key) || "null") as { at?: unknown } | null;
      if (typeof visit?.at === "number" && Number.isSafeInteger(visit.at) && visit.at > 0 && visit.at <= now) return visit.at;
    } catch {
      // A malformed older snapshot can be skipped.
    }
  }
  return 0;
}

async function fetchTotal(url: string, signal: AbortSignal) {
  try {
    const response = await fetch(url, { cache: "no-store", signal });
    if (!response.ok) return;
    const { total } = (await response.json()) as { total?: number };
    return typeof total === "number" && Number.isSafeInteger(total) && total >= 0 ? total : undefined;
  } catch {
    return undefined;
  }
}

export default function WelcomeBack() {
  const isSpanish = Boolean(usePathname()?.match(/^\/es(?:\/|$)/));
  const [summary, setSummary] = useState<{ votes: number; insights?: number }>();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    let recordedAt = 0;

    function recordVisit() {
      if (document.visibilityState !== "visible") return;
      const now = Date.now();
      if (now - recordedAt < 60_000) return;
      let lastVisit: number;
      try {
        lastVisit = getLastVisit(now);
        localStorage.setItem(lastVisitKey, String(now));
        recordedAt = now;
      } catch {
        return;
      }
      if (!lastVisit || now - lastVisit < threeDaysMs) return;

      const signal = controller.signal;
      void Promise.all([
        fetchTotal(`/api/votes?since=${lastVisit}`, signal),
        fetchTotal(`/api/insights?summary=1&since=${lastVisit}`, signal),
      ]).then(([votes, insights]) => {
        if (!signal.aborted && votes !== undefined) setSummary({ votes, insights });
      });
    }

    const initialVisit = window.setTimeout(recordVisit, 0);
    document.addEventListener("visibilitychange", recordVisit);
    document.addEventListener("pointerdown", recordVisit);
    document.addEventListener("keydown", recordVisit);
    window.addEventListener("pageshow", recordVisit);
    return () => {
      controller.abort();
      document.removeEventListener("visibilitychange", recordVisit);
      document.removeEventListener("pointerdown", recordVisit);
      document.removeEventListener("keydown", recordVisit);
      window.removeEventListener("pageshow", recordVisit);
      window.clearTimeout(initialVisit);
    };
  }, []);

  useEffect(() => {
    if (summary && dialogRef.current && !dialogRef.current.open) dialogRef.current.showModal();
  }, [summary]);

  if (!summary) return null;
  const locale = isSpanish ? "es" : "en";
  const { votes, insights } = summary;
  const voteLabel = isSpanish
    ? (votes === 1 ? "voto de la comunidad desde tu última visita" : "votos de la comunidad desde tu última visita")
    : (votes === 1 ? "community vote since your last visit" : "community votes since your last visit");

  return <dialog className="welcome-back" ref={dialogRef} aria-labelledby="welcome-back-title" aria-describedby="welcome-back-count" onClose={() => setSummary(undefined)}>
    <div className="welcome-back-content">
      <h2 id="welcome-back-title">{isSpanish ? "¡Qué gusto verte de nuevo!" : "Welcome back"}</h2>
      <p id="welcome-back-count"><strong>{votes.toLocaleString(locale)}</strong> {voteLabel}</p>
      {Boolean(insights) && <p className="welcome-back-insights">{insights?.toLocaleString(locale)} {isSpanish ? (insights === 1 ? "nuevo comentario" : "nuevos comentarios") : (insights === 1 ? "new insight" : "new insights")}</p>}
      <form method="dialog">
        <button type="submit" autoFocus>{isSpanish ? "Continuar" : "Continue"}</button>
      </form>
    </div>
  </dialog>;
}
