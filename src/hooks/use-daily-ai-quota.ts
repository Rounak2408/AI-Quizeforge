"use client";

import { useCallback, useEffect, useState } from "react";
import {
  canUseAiToday,
  DAILY_AI_LIMIT,
  getDailyAiRemaining,
  getDailyAiUsed,
} from "@/lib/client/daily-ai-quota";

/**
 * Re-reads quota from localStorage whenever `refresh` is called or tab becomes visible.
 * `ready` flips true after mount to avoid SSR/client hydration mismatches on counts.
 */
export function useDailyAiQuota() {
  const [tick, setTick] = useState(0);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(() => {
    setTick((t) => t + 1);
  }, []);

  useEffect(() => {
    setReady(true);
    refresh();
  }, [refresh]);

  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === "visible") refresh();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [refresh]);

  const used = ready ? getDailyAiUsed() : 0;
  const remaining = ready ? getDailyAiRemaining() : DAILY_AI_LIMIT;
  const { ok: canUse } = canUseAiToday();

  void tick;

  return {
    used,
    remaining,
    limit: DAILY_AI_LIMIT,
    canUse,
    /** Use `(ready && !canUse)` for disabling actions to avoid SSR hydration mismatch. */
    ready,
    refresh,
  };
}
