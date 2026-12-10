"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ResultMode, ResultPlatform, ResultWindow, TeamUpResultView } from "@/src/teamup-results";

type ResultViews = Partial<Record<`${ResultMode}:${ResultPlatform}:${ResultWindow}`, TeamUpResultView>>;

export async function fetchTeamUpResults(platform: ResultPlatform, window: ResultWindow, mode: ResultMode, signal?: AbortSignal, heroId?: string): Promise<TeamUpResultView> {
  const params = new URLSearchParams({ platform, window, mode });
  if (heroId) params.set("heroId", heroId);
  const response = await fetch(`/api/results?${params}`, { cache: "no-store", signal });
  if (!response.ok) throw new Error("Unable to load Team-Up scores");
  return response.json();
}

export function useTeamUpResults(initialViews: ResultViews, platform: ResultPlatform, window: ResultWindow, mode: ResultMode, heroId?: string) {
  const [views, setViews] = useState(initialViews);
  const pending = useRef(new Map<string, AbortController>());
  const refresh = useCallback(async (targetPlatform: ResultPlatform, targetWindow: ResultWindow, targetMode: ResultMode) => {
    const key = `${targetMode}:${targetPlatform}:${targetWindow}` as const;
    pending.current.get(key)?.abort();
    const controller = new AbortController();
    pending.current.set(key, controller);
    try {
      const view = await fetchTeamUpResults(targetPlatform, targetWindow, targetMode, controller.signal, heroId);
      if (!controller.signal.aborted) setViews((previous) => ({ ...previous, [key]: view }));
    } catch {
      // Retain the last confirmed scores for this platform and window.
    } finally {
      if (pending.current.get(key) === controller) pending.current.delete(key);
    }
  }, [heroId]);

  useEffect(() => {
    void Promise.resolve().then(() => refresh(platform, window, mode));
  }, [platform, window, mode, refresh]);

  return { ...views[`${mode}:${platform}:${window}`], refresh };
}
