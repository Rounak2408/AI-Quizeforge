"use client";

import type {
  ExtractSession,
  QuizAttempt,
  SavedQuiz,
} from "@/types/quiz";
import {
  QUIZ_STORAGE_CHANGE_EVENT,
  SESSION_PREFIX,
  STORAGE_ATTEMPTS,
  STORAGE_QUIZZES,
  STORAGE_STREAK,
} from "@/lib/constants";
import {
  deleteQuizIfSignedIn,
  pushAttemptIfSignedIn,
  pushQuizIfSignedIn,
} from "@/lib/firebase/cloud";

function notifyQuizStorageChanged(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(QUIZ_STORAGE_CHANGE_EVENT));
}

export function mergeQuizzesFromRemote(remote: SavedQuiz[]): void {
  if (typeof window === "undefined") return;
  const local = safeParse<SavedQuiz[]>(
    localStorage.getItem(STORAGE_QUIZZES),
    [],
  );
  const byId = new Map<string, SavedQuiz>();
  for (const q of local) byId.set(q.id, q);
  for (const q of remote) byId.set(q.id, q);
  const merged = Array.from(byId.values()).sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  localStorage.setItem(STORAGE_QUIZZES, JSON.stringify(merged.slice(0, 100)));
  notifyQuizStorageChanged();
}

export function mergeAttemptsFromRemote(remote: QuizAttempt[]): void {
  if (typeof window === "undefined") return;
  const local = safeParse<QuizAttempt[]>(
    localStorage.getItem(STORAGE_ATTEMPTS),
    [],
  );
  const key = (a: QuizAttempt) => `${a.quizId}\0${a.completedAt}`;
  const byKey = new Map<string, QuizAttempt>();
  for (const a of local) byKey.set(key(a), a);
  for (const a of remote) byKey.set(key(a), a);
  const merged = Array.from(byKey.values()).sort(
    (a, b) =>
      new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime(),
  );
  localStorage.setItem(STORAGE_ATTEMPTS, JSON.stringify(merged.slice(0, 200)));
  notifyQuizStorageChanged();
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveExtractSession(session: ExtractSession): void {
  sessionStorage.setItem(
    `${SESSION_PREFIX}${session.id}`,
    JSON.stringify(session),
  );
}

export function getExtractSession(id: string): ExtractSession | null {
  const raw = sessionStorage.getItem(`${SESSION_PREFIX}${id}`);
  return safeParse<ExtractSession | null>(raw, null);
}

export function removeExtractSession(id: string): void {
  sessionStorage.removeItem(`${SESSION_PREFIX}${id}`);
}

export function listSavedQuizzes(): SavedQuiz[] {
  if (typeof window === "undefined") return [];
  return safeParse<SavedQuiz[]>(
    localStorage.getItem(STORAGE_QUIZZES),
    [],
  ).sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function saveQuiz(quiz: SavedQuiz): void {
  const raw = localStorage.getItem(STORAGE_QUIZZES);
  const all = safeParse<SavedQuiz[]>(raw, []).filter((q) => q.id !== quiz.id);
  all.unshift(quiz);
  localStorage.setItem(STORAGE_QUIZZES, JSON.stringify(all.slice(0, 100)));
  notifyQuizStorageChanged();
  void pushQuizIfSignedIn(quiz).catch(() => {});
}

export function getQuizById(id: string): SavedQuiz | null {
  return listSavedQuizzes().find((q) => q.id === id) ?? null;
}

export function deleteQuiz(id: string): void {
  const all = listSavedQuizzes().filter((q) => q.id !== id);
  localStorage.setItem(STORAGE_QUIZZES, JSON.stringify(all));
  notifyQuizStorageChanged();
  void deleteQuizIfSignedIn(id).catch(() => {});
}

export function saveAttempt(attempt: QuizAttempt): void {
  const raw = localStorage.getItem(STORAGE_ATTEMPTS);
  const all = safeParse<QuizAttempt[]>(raw, []);
  all.unshift(attempt);
  localStorage.setItem(STORAGE_ATTEMPTS, JSON.stringify(all.slice(0, 200)));
  notifyQuizStorageChanged();
  void pushAttemptIfSignedIn(attempt).catch(() => {});
}

export function getAttemptsForQuiz(quizId: string): QuizAttempt[] {
  const raw = localStorage.getItem(STORAGE_ATTEMPTS);
  const all = safeParse<QuizAttempt[]>(raw, []);
  return all.filter((a) => a.quizId === quizId);
}

export interface StreakState {
  count: number;
  lastYmd: string;
}

export function getStreak(): StreakState {
  return safeParse<StreakState>(localStorage.getItem(STORAGE_STREAK), {
    count: 0,
    lastYmd: "",
  });
}

export function bumpStreak(): StreakState {
  const today = new Date().toISOString().slice(0, 10);
  const cur = getStreak();
  if (cur.lastYmd === today) return cur;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const y = yesterday.toISOString().slice(0, 10);
  const next: StreakState =
    cur.lastYmd === y
      ? { count: cur.count + 1, lastYmd: today }
      : { count: 1, lastYmd: today };
  localStorage.setItem(STORAGE_STREAK, JSON.stringify(next));
  notifyQuizStorageChanged();
  return next;
}

export function buildWrongOnlyQuiz(
  base: SavedQuiz,
  wrongIds: Set<string>,
): SavedQuiz {
  const questions = base.questions.filter((q) => wrongIds.has(q.id));
  return {
    ...base,
    id: crypto.randomUUID(),
    title: `${base.title} — Retry`,
    questions,
    createdAt: new Date().toISOString(),
    settings: { ...base.settings, numQuestions: questions.length },
  };
}
