"use client";

import { useCallback, useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { AlertTriangle, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import type {
  Difficulty,
  ExamMarks,
  QuizFormat,
  QuizMode,
  SavedQuiz,
} from "@/types/quiz";
import {
  EXAM_MARK_BANDS,
  PRESET_QUESTION_COUNTS,
  minSourceCharsForQuiz,
} from "@/lib/constants";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { userFacingApiError } from "@/lib/client/api-error-message";
import {
  canUseAiToday,
  DAILY_AI_LIMIT,
  recordSuccessfulAiCall,
} from "@/lib/client/daily-ai-quota";
import { getExtractSession, saveQuiz } from "@/lib/client/storage";
import { useDailyAiQuota } from "@/hooks/use-daily-ai-quota";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";

function GenerateInner() {
  const router = useRouter();
  const params = useSearchParams();
  const sessionId = params.get("session");
  const quota = useDailyAiQuota();

  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [filename, setFilename] = useState<string | null>(null);
  const [numQuestions, setNumQuestions] = useState(10);
  const [customN, setCustomN] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [quizFormat, setQuizFormat] = useState<QuizFormat>("mcq");
  const [examMarkBands, setExamMarkBands] = useState<ExamMarks[]>([
    ...EXAM_MARK_BANDS,
  ]);
  const [topicFocus, setTopicFocus] = useState("");
  const [mode, setMode] = useState<QuizMode>("exam");
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (!sessionId) {
      setLoading(false);
      return;
    }
    const s = getExtractSession(sessionId);
    if (!s) {
      toast.error("Session expired. Upload your PDF again from the dashboard.");
      setLoading(false);
      return;
    }
    setText(s.text);
    setFilename(s.filename);
    setLoading(false);
  }, [sessionId]);

  const effectiveCount =
    customN.trim() !== ""
      ? Math.min(40, Math.max(1, parseInt(customN, 10) || 10))
      : numQuestions;

  const minCharsNeeded = minSourceCharsForQuiz(effectiveCount);

  function toggleExamMark(m: ExamMarks) {
    setExamMarkBands((prev) => {
      const has = prev.includes(m);
      if (has && prev.length <= 1) return prev;
      if (has) return prev.filter((x) => x !== m);
      return [...prev, m].sort((a, b) => a - b);
    });
  }

  const generate = useCallback(async () => {
    if (!text || text.length < 40) {
      toast.error("No PDF text loaded. Start from the dashboard.");
      return;
    }
    if (text.length < minSourceCharsForQuiz(effectiveCount)) {
      toast.error(
        "PDF se bahut kam text mila — aksar scanned / image PDF hota hai. Text-based PDF use karo ya pehle OCR karke dubara upload karo.",
      );
      return;
    }
    if (!canUseAiToday().ok) {
      toast.error(
        `Aaj ke liye ${DAILY_AI_LIMIT} AI uses poori ho chuki hain (is browser par). Kal dubara try karo.`,
      );
      return;
    }
    setGenerating(true);
    try {
      const res = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          numQuestions: effectiveCount,
          difficulty,
          quizFormat,
          examMarkBands,
          topicFocus: topicFocus.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          userFacingApiError(data.error || "Generation failed"),
        );
      }
      const id = crypto.randomUUID();
      const saved: SavedQuiz = {
        id,
        title: data.title,
        questions: data.questions,
        settings: {
          ...data.settings,
          mode,
          numQuestions: effectiveCount,
        },
        sourceFilename: filename ?? undefined,
        createdAt: new Date().toISOString(),
        extractSessionId: sessionId ?? undefined,
      };
      saveQuiz(saved);
      recordSuccessfulAiCall();
      quota.refresh();
      toast.success("Quiz generated!");
      router.push(`/quiz/${id}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Generation failed");
    } finally {
      setGenerating(false);
    }
  }, [
    text,
    effectiveCount,
    difficulty,
    quizFormat,
    examMarkBands,
    topicFocus,
    mode,
    filename,
    sessionId,
    router,
    quota.refresh,
  ]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6">
        <Skeleton className="h-10 w-2/3 rounded-xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (!sessionId || !text) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center sm:px-6">
        <h1 className="font-heading text-2xl font-bold">No document loaded</h1>
        <p className="mt-2 text-muted-foreground">
          Upload a PDF on the dashboard first. We will bring you back here with
          a session link.
        </p>
        <Button asChild className="mt-6 rounded-xl">
          <Link href="/dashboard">Go to dashboard</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-10 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="font-heading text-3xl font-bold tracking-tight">
          Generate quiz
        </h1>
        <p className="mt-2 text-muted-foreground">
          Exam-style marks (2 / 4 / 6 / 8), MCQ or theory, grounded in your PDF
          text. Scanned books: save pages as PDF, then upload here.
        </p>
        {quota.ready && (
          <p className="mt-2 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">
              {quota.remaining}
            </span>
            {" / "}
            {quota.limit} AI uses left today (this device)
          </p>
        )}
      </motion.div>

      <Card className="glass-panel border-border/60">
        <CardHeader>
          <CardTitle className="font-heading text-lg">Source document</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-2xl border border-border/60 bg-muted/20 px-4 py-3 text-sm">
            <p className="font-medium">{filename}</p>
            <p className="text-muted-foreground">
              {text.length.toLocaleString()} characters in context
              {text.length < minCharsNeeded && (
                <span className="mt-1 block text-amber-600 dark:text-amber-400">
                  (need at least {minCharsNeeded} for reliable quizzes)
                </span>
              )}
            </p>
          </div>
          {text.length < minCharsNeeded && (
            <Alert variant="destructive" className="rounded-xl border-amber-500/40 bg-amber-500/10 text-foreground [&>svg]:text-amber-600 dark:[&>svg]:text-amber-400">
              <AlertTriangle />
              <AlertTitle>Almost no text was extracted</AlertTitle>
              <AlertDescription className="text-muted-foreground">
                PYQ / scanned PDFs are often pictures of pages, not real text. Use
                a PDF exported from Word/Docs, or run OCR (Adobe, Google Drive
                “Open with Docs”) and upload again.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <Card className="glass-panel border-border/60">
        <CardHeader>
          <CardTitle className="font-heading flex items-center gap-2 text-lg">
            <Sparkles className="size-5 text-primary" />
            Quiz settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="space-y-3">
            <Label>Number of questions</Label>
            <div className="flex flex-wrap gap-2">
              {PRESET_QUESTION_COUNTS.map((n) => (
                <Button
                  key={n}
                  type="button"
                  variant={numQuestions === n && !customN ? "default" : "outline"}
                  className="rounded-xl"
                  onClick={() => {
                    setNumQuestions(n);
                    setCustomN("");
                  }}
                >
                  {n}
                </Button>
              ))}
            </div>
            <div className="flex max-w-xs items-center gap-2">
              <Label htmlFor="custom" className="sr-only">
                Custom count
              </Label>
              <Input
                id="custom"
                inputMode="numeric"
                placeholder="Custom (max 40)"
                value={customN}
                onChange={(e) => setCustomN(e.target.value.replace(/\D/g, ""))}
                className="rounded-xl"
              />
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Difficulty</Label>
              <Select
                value={difficulty}
                onValueChange={(v) => setDifficulty(v as Difficulty)}
              >
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Question style</Label>
              <Select
                value={quizFormat}
                onValueChange={(v) => setQuizFormat(v as QuizFormat)}
              >
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="mcq">MCQ (multiple choice)</SelectItem>
                  <SelectItem value="theoretical">
                    Theoretical (written / descriptive)
                  </SelectItem>
                  <SelectItem value="mixed">Mixed (MCQ + theory)</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                MCQ = 4 options each. Theory = you type answers; good for 4–8
                mark board questions.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <Label>Exam mark levels to include</Label>
            <p className="text-xs text-muted-foreground">
              AI tags each question (2 / 4 / 6 / 8 marks) like university papers.
              Pick which bands you want; at least one.
            </p>
            <div className="flex flex-wrap gap-2">
              {EXAM_MARK_BANDS.map((m) => {
                const on = examMarkBands.includes(m);
                return (
                  <Button
                    key={m}
                    type="button"
                    variant={on ? "default" : "outline"}
                    className="rounded-xl"
                    onClick={() => toggleExamMark(m)}
                  >
                    {m} marks
                  </Button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="topic">Topic focus (optional)</Label>
            <Textarea
              id="topic"
              placeholder="e.g. Chapter 3 — thermodynamics, only definitions…"
              value={topicFocus}
              onChange={(e) => setTopicFocus(e.target.value)}
              className="min-h-[88px] rounded-xl"
            />
          </div>

          <div className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-muted/15 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-sm font-medium">Default practice mode</p>
              <p className="text-xs text-muted-foreground">
                Exam hides feedback until submit. Study reveals after each
                answer.
              </p>
            </div>
            <div className="flex shrink-0 items-center justify-end gap-2 sm:justify-start">
              <span className="text-xs text-muted-foreground">Study</span>
              <Switch
                checked={mode === "exam"}
                onCheckedChange={(v) => setMode(v ? "exam" : "study")}
              />
              <span className="text-xs text-muted-foreground">Exam</span>
            </div>
          </div>

          <Button
            size="lg"
            className="w-full rounded-2xl text-base shadow-lg shadow-primary/25"
            disabled={
              generating ||
              text.length < minCharsNeeded ||
              (quota.ready && !quota.canUse)
            }
            onClick={() => void generate()}
          >
            {generating ? (
              <Loader2 className="mr-2 size-5 animate-spin" />
            ) : (
              <Sparkles className="mr-2 size-5" />
            )}
            Generate quiz
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export function GenerateQuizClient() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      }
    >
      <GenerateInner />
    </Suspense>
  );
}
