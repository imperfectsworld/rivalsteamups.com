"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ResultPlatform, ResultWindow, TeamUpResults } from "@/src/teamup-results";

type ResultViews = Partial<Record<`${ResultPlatform}:${ResultWindow}`, TeamUpResults>>;

export async function fetchTeamUpResults(platform: ResultPlatform, window: ResultWindow, signal?: AbortSignal) {
  const response = await fetch(`/api/results?${new URLSearchParams({ platform, window })}`, { cache: "no-store", signal });
  if (!response.ok) throw new Error("Unable to load Team-Up scores");
  const data = await response.json() as { results: TeamUpResults };
  return data.results;
}

export function useTeamUpResults(initialViews: ResultViews, platform: ResultPlatform, window: ResultWindow = "all") {
  const [views, setViews] = useState(initialViews);
  const pending = useRef(new Map<string, AbortController>());
  const refresh = useCallback(async (targetPlatform: ResultPlatform, targetWindow: ResultWindow = "all") => {
    const key = `${targetPlatform}:${targetWindow}` as const;
    pending.current.get(key)?.abort();
    const controller = new AbortController();
    pending.current.set(key, controller);
    try {
      const results = await fetchTeamUpResults(targetPlatform, targetWindow, controller.signal);
      if (!controller.signal.aborted) setViews((previous) => ({ ...previous, [key]: results }));
    } catch {
      // Retain the last confirmed scores for this platform and window.
    } finally {
      if (pending.current.get(key) === controller) pending.current.delete(key);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => refresh(platform, window));
  }, [platform, window, refresh]);

  return { results: views[`${platform}:${window}`], refresh };
}
