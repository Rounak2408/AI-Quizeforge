"use client";

/**
 * Per-browser daily cap on AI-backed actions (quiz gen, summary, flashcards).
 * Resets at local midnight (new calendar day). Not a security boundary — for UX / fair use.
 */
export const DAILY_AI_LIMIT = 100;

const STORAGE_KEY = "quizforge-ai-daily-ai";

type DailyState = { ymd: string; count: number };

function todayYmd(): string {
  return new Date().toLocaleDateString("en-CA");
}

export function readDailyState(): DailyState {
  if (typeof window === "undefined") {
    return { ymd: "", count: 0 };
  }
  const today = todayYmd();
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return { ymd: today, count: 0 };
  try {
    const p = JSON.parse(raw) as DailyState;
    if (p.ymd !== today) return { ymd: today, count: 0 };
    return { ymd: p.ymd, count: Math.max(0, p.count) };
  } catch {
    return { ymd: today, count: 0 };
  }
}

export function getDailyAiRemaining(): number {
  const { count } = readDailyState();
  return Math.max(0, DAILY_AI_LIMIT - count);
}

export function getDailyAiUsed(): number {
  return readDailyState().count;
}

/** Call only after a successful AI API response. */
export function recordSuccessfulAiCall(): void {
  if (typeof window === "undefined") return;
  const today = todayYmd();
  const d = readDailyState();
  const base = d.ymd === today ? d.count : 0;
  const next: DailyState = { ymd: today, count: base + 1 };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

export function canUseAiToday(): { ok: boolean; remaining: number; used: number } {
  const { count } = readDailyState();
  const remaining = Math.max(0, DAILY_AI_LIMIT - count);
  return { ok: remaining > 0, remaining, used: count };
}
