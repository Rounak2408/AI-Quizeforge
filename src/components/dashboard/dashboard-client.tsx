"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookMarked,
  FileStack,
  Gauge,
  Loader2,
  Sparkles,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import type { ExtractSession, SavedQuiz } from "@/types/quiz";
import { userFacingApiError } from "@/lib/client/api-error-message";
import {
  canUseAiToday,
  DAILY_AI_LIMIT,
  recordSuccessfulAiCall,
} from "@/lib/client/daily-ai-quota";
import { useDailyAiQuota } from "@/hooks/use-daily-ai-quota";
import { useQuizStorageChangeListener } from "@/hooks/use-quiz-storage-listener";
import {
  listSavedQuizzes,
  getStreak,
  type StreakState,
} from "@/lib/client/storage";
import { PdfDropzone } from "@/components/upload/pdf-dropzone";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function DashboardClient() {
  const aiQuota = useDailyAiQuota();
  const [session, setSession] = useState<ExtractSession | null>(null);
  const [quizzes, setQuizzes] = useState<SavedQuiz[]>([]);
  const [streak, setStreak] = useState<StreakState | null>(null);
  const [summaryBusy, setSummaryBusy] = useState(false);
  const [summaryText, setSummaryText] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  const refresh = useCallback(() => {
    setQuizzes(listSavedQuizzes());
    setStreak(getStreak());
  }, []);

  useEffect(() => {
    setMounted(true);
    refresh();
  }, [refresh]);

  useQuizStorageChangeListener(refresh);

  const onSessionReady = useCallback((s: ExtractSession) => {
    setSession(s);
    setSummaryText(null);
  }, []);

  async function runSummary() {
    if (!session?.text) return;
    if (!canUseAiToday().ok) {
      toast.error(
        `Aaj ke liye ${DAILY_AI_LIMIT} AI uses poori ho chuki hain (is browser par). Kal try karo.`,
      );
      return;
    }
    setSummaryBusy(true);
    try {
      const res = await fetch("/api/summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: session.text }),
      });
      const data = (await res.json()) as { summary?: string; error?: string };
      if (!res.ok) {
        throw new Error(userFacingApiError(data.error || "Summary failed"));
      }
      setSummaryText(data.summary || "");
      recordSuccessfulAiCall();
      aiQuota.refresh();
      toast.success("Summary ready");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Summary failed");
    } finally {
      setSummaryBusy(false);
    }
  }

  if (!mounted) {
    return (
      <div className="mx-auto w-full min-w-0 max-w-6xl space-y-8 px-4 py-10 sm:px-6">
        <Skeleton className="h-36 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl space-y-10 px-4 py-10 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            Dashboard
          </h1>
          <p className="mt-2 max-w-xl text-muted-foreground">
            Upload notes or a scanned-book PDF, generate exam-style quizzes (2–8
            marks, MCQ or theory), and track practice over time.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Card className="glass-panel border-border/60 shadow-none">
            <CardContent className="flex items-center gap-3 px-4 py-3">
              <FileStack className="size-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Saved quizzes</p>
                <p className="text-lg font-semibold">{quizzes.length}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="glass-panel border-border/60 shadow-none">
            <CardContent className="flex items-center gap-3 px-4 py-3">
              <Sparkles className="size-5 text-amber-500" />
              <div>
                <p className="text-xs text-muted-foreground">Day streak</p>
                <p className="text-lg font-semibold">
                  {streak?.count ?? 0}{" "}
                  <span className="text-sm font-normal text-muted-foreground">
                    days
                  </span>
                </p>
              </div>
            </CardContent>
          </Card>
          <Card className="glass-panel border-border/60 shadow-none">
            <CardContent className="flex items-center gap-3 px-4 py-3">
              <Gauge className="size-5 text-cyan-500" />
              <div>
                <p className="text-xs text-muted-foreground">AI uses today</p>
                <p className="text-lg font-semibold">
                  {aiQuota.ready ? (
                    <>
                      {aiQuota.remaining}
                      <span className="text-sm font-normal text-muted-foreground">
                        {" "}
                        / {aiQuota.limit} left
                      </span>
                    </>
                  ) : (
                    <span className="text-muted-foreground">…</span>
                  )}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </motion.div>

      <div className="grid min-w-0 gap-8 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="min-w-0"
        >
          <Card className="glass-panel min-w-0 max-w-full border-border/60">
            <CardHeader>
              <CardTitle className="font-heading flex items-center gap-2 text-xl">
                <Wand2 className="size-5 text-primary" />
                Upload PDF
              </CardTitle>
            </CardHeader>
            <CardContent className="min-w-0">
              <PdfDropzone onSessionReady={onSessionReady} />
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="min-w-0 space-y-6"
        >
          <Card className="glass-panel min-w-0 max-w-full border-border/60">
            <CardHeader>
              <CardTitle className="font-heading text-xl">
                Ready to generate
              </CardTitle>
            </CardHeader>
            <CardContent className="min-w-0 space-y-4">
              {session ? (
                <>
                  <div className="min-w-0 max-w-full rounded-2xl border border-border/60 bg-muted/20 p-4 text-sm break-words">
                    <p className="font-medium">{session.filename}</p>
                    <p className="mt-1 text-muted-foreground">
                      {session.charCount.toLocaleString()} characters extracted
                      {session.extractionSource === "ocr-space" && (
                        <span className="ml-2 rounded-md bg-cyan-500/15 px-2 py-0.5 text-xs font-medium text-cyan-700 dark:text-cyan-300">
                          OCR
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button asChild className="rounded-xl">
                      <Link
                        href={`/generate?session=${encodeURIComponent(session.id)}`}
                      >
                        Configure quiz
                        <ArrowRight className="ml-2 size-4" />
                      </Link>
                    </Button>
                    <Button asChild variant="secondary" className="rounded-xl">
                      <Link
                        href={`/flashcards?session=${encodeURIComponent(session.id)}`}
                      >
                        Flashcards
                      </Link>
                    </Button>
                    <Button
                      variant="outline"
                      className="rounded-xl"
                      disabled={
                        summaryBusy ||
                        (aiQuota.ready && !aiQuota.canUse)
                      }
                      onClick={() => void runSummary()}
                    >
                      {summaryBusy ? (
                        <Loader2 className="mr-2 size-4 animate-spin" />
                      ) : (
                        <BookMarked className="mr-2 size-4" />
                      )}
                      AI summary
                    </Button>
                  </div>
                  {summaryText && (
                    <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 text-sm leading-relaxed whitespace-pre-wrap">
                      {summaryText}
                    </div>
                  )}
                </>
              ) : (
                <div className="mx-auto w-full max-w-full min-w-0 rounded-2xl border border-dashed border-border/80 bg-muted/10 px-4 py-10 text-center text-pretty text-sm leading-relaxed text-muted-foreground sm:px-6 sm:py-12">
                  Upload a PDF to unlock quiz generation, flashcards, and an
                  instant summary of your material.
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="glass-panel min-w-0 max-w-full border-border/60">
            <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle className="font-heading text-xl">
                Recent quizzes
              </CardTitle>
              <Button variant="ghost" size="sm" asChild className="w-fit rounded-lg">
                <Link href="/history">View all</Link>
              </Button>
            </CardHeader>
            <CardContent className="min-w-0 space-y-3">
              {quizzes.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  No quizzes yet. Your generated sets will appear here.
                </p>
              ) : (
                quizzes.slice(0, 5).map((q) => (
                  <Link
                    key={q.id}
                    href={`/quiz/${q.id}`}
                    className="flex items-center justify-between rounded-xl border border-border/50 bg-card/40 px-4 py-3 transition hover:border-primary/30 hover:bg-primary/5"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{q.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(q.createdAt)} · {q.questions.length} Q
                      </p>
                    </div>
                    <Badge variant="secondary" className="shrink-0 capitalize">
                      {q.settings.difficulty}
                    </Badge>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
