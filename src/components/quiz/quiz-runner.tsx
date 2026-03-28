"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Send,
  Timer,
} from "lucide-react";
import { toast } from "sonner";
import type { QuizQuestion, QuizAttempt, SavedQuiz, QuizMode } from "@/types/quiz";
import { gradeAnswer } from "@/utils/scoring";
import { saveAttempt, bumpStreak } from "@/lib/client/storage";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ScrollArea } from "@/components/ui/scroll-area";

type Props = {
  quiz: SavedQuiz;
};

export function QuizRunner({ quiz }: Props) {
  const router = useRouter();
  const questions = quiz.questions;
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [mode, setMode] = useState<QuizMode>(quiz.settings.mode ?? "exam");
  const [timerOn, setTimerOn] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (!timerOn) return;
    const t = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [timerOn]);

  const q = questions[idx];
  const progress = ((idx + 1) / questions.length) * 100;
  const totalExamMarks = useMemo(
    () => questions.reduce((s, qq) => s + (qq.marks ?? 0), 0),
    [questions],
  );

  const answeredCount = useMemo(
    () =>
      questions.filter((qq) => (answers[qq.id] || "").trim().length > 0)
        .length,
    [answers, questions],
  );

  const allAnswered = answeredCount === questions.length;

  function setAnswer(id: string, value: string) {
    setAnswers((a) => ({ ...a, [id]: value }));
    if (mode === "study") {
      setRevealed((r) => ({ ...r, [id]: true }));
    }
  }

  function finish() {
    const ans = questions.map((qq) => {
      const userAnswer = (answers[qq.id] || "").trim();
      const isCorrect = gradeAnswer(qq, userAnswer);
      return { questionId: qq.id, userAnswer, isCorrect };
    });
    const score = ans.filter((a) => a.isCorrect).length;
    const attempt: QuizAttempt = {
      quizId: quiz.id,
      answers: ans,
      score,
      total: questions.length,
      accuracy: Math.round((score / questions.length) * 1000) / 10,
      completedAt: new Date().toISOString(),
      timeSeconds: timerOn ? elapsed : undefined,
    };
    saveAttempt(attempt);
    bumpStreak();
    toast.success("Quiz submitted!");
    router.push(`/results/${quiz.id}`);
  }

  function renderQuestionBody(qq: QuizQuestion) {
    const user = answers[qq.id] || "";
    const show =
      mode === "study" && revealed[qq.id] && user.trim().length > 0;
    const correct = show ? gradeAnswer(qq, user) : null;

    if (qq.type === "short_answer") {
      return (
        <div className="space-y-3">
          <Textarea
            value={user}
            onChange={(e) => setAnswer(qq.id, e.target.value)}
            placeholder="Type your answer…"
            className="min-h-[120px] rounded-xl border-border/70 bg-background/50"
          />
          {show && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "rounded-xl border p-4 text-sm",
                correct
                  ? "border-emerald-500/40 bg-emerald-500/10"
                  : "border-amber-500/40 bg-amber-500/10",
              )}
            >
              <p className="font-medium">
                {correct ? "Nice work" : "Compare with the model answer"}
              </p>
              <p className="mt-2 text-muted-foreground">
                <span className="font-medium text-foreground">Ideal: </span>
                {qq.correctAnswer}
              </p>
              <p className="mt-2 text-muted-foreground">{qq.explanation}</p>
            </motion.div>
          )}
        </div>
      );
    }

    const opts =
      qq.type === "true_false"
        ? ["True", "False"]
        : qq.options || [];

    return (
      <div className="grid gap-2 sm:grid-cols-2">
        {opts.map((opt) => {
          const selected = user === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => setAnswer(qq.id, opt)}
              className={cn(
                "break-words rounded-2xl border px-4 py-4 text-left text-sm font-medium transition-all",
                selected
                  ? "border-primary bg-primary/12 text-primary shadow-sm"
                  : "border-border/70 bg-card/40 hover:border-primary/35 hover:bg-primary/5",
              )}
            >
              {opt}
            </button>
          );
        })}
        {show && correct !== null && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="col-span-full rounded-xl border border-border/60 bg-muted/30 p-4 text-sm"
          >
            <p className="font-medium">
              {correct ? "Correct" : "Not quite — here is the reasoning"}
            </p>
            <p className="mt-2 text-muted-foreground">{qq.explanation}</p>
          </motion.div>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-3 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h1 className="font-heading text-balance text-xl font-bold tracking-tight sm:text-2xl md:text-3xl">
            {quiz.title}
          </h1>
          <p className="mt-1 text-pretty text-xs text-muted-foreground sm:text-sm">
            {questions.length} questions
            {totalExamMarks > 0
              ? ` · ${totalExamMarks} marks total`
              : ""}{" "}
            · {quiz.settings.difficulty} difficulty
          </p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border/60 bg-card/50 px-3 py-2">
            <Timer className="size-4 text-muted-foreground" />
            <Label htmlFor="timer" className="text-xs">
              Timer
            </Label>
            <Switch
              id="timer"
              checked={timerOn}
              onCheckedChange={setTimerOn}
            />
            {timerOn && (
              <span className="ml-1 font-mono text-sm tabular-nums">
                {Math.floor(elapsed / 60)
                  .toString()
                  .padStart(2, "0")}
                :{(elapsed % 60).toString().padStart(2, "0")}
              </span>
            )}
          </div>
          <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-xl border border-border/60 bg-card/50 px-3 py-2">
            <Label htmlFor="mode" className="text-xs whitespace-nowrap">
              Exam mode
            </Label>
            <Switch
              id="mode"
              checked={mode === "exam"}
              onCheckedChange={(v) => setMode(v ? "exam" : "study")}
            />
            <Tooltip>
              <TooltipTrigger className="cursor-help border-none bg-transparent p-0 text-xs text-muted-foreground underline decoration-dotted">
                What is this?
              </TooltipTrigger>
              <TooltipContent className="max-w-xs rounded-xl text-xs">
                Study shows explanations after each answer. Exam hides feedback
                until you submit.
              </TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_minmax(0,17.5rem)] lg:gap-8">
        <div className="min-w-0 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>
                Question {idx + 1} of {questions.length}
              </span>
              <span>{Math.round(progress)}% through</span>
            </div>
            <Progress value={progress} className="h-2 rounded-full" />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={q.id}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="glass-panel p-4 sm:p-6 md:p-8"
            >
              <div className="mb-6 flex flex-wrap items-center gap-2">
                <Badge variant="secondary" className="rounded-lg capitalize">
                  {quiz.settings.quizFormat === "theoretical" &&
                  q.type === "short_answer"
                    ? "Theoretical"
                    : q.type.replace("_", " ")}
                </Badge>
                {q.marks != null && (
                  <Badge
                    variant="default"
                    className="rounded-lg bg-amber-500/90 font-mono text-[11px] text-amber-950 hover:bg-amber-500/90 dark:text-amber-950"
                  >
                    {q.marks} marks
                  </Badge>
                )}
                <Badge variant="outline" className="rounded-lg capitalize">
                  {q.difficulty}
                </Badge>
                {q.topic && (
                  <Badge className="rounded-lg bg-primary/15 text-primary">
                    {q.topic}
                  </Badge>
                )}
              </div>
              <p className="font-heading text-base font-semibold leading-snug sm:text-lg md:text-xl">
                {q.question}
              </p>
              <div className="mt-8">{renderQuestionBody(q)}</div>
            </motion.div>
          </AnimatePresence>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <Button
              variant="outline"
              className="w-full rounded-xl sm:w-auto"
              disabled={idx === 0}
              onClick={() => setIdx((i) => Math.max(0, i - 1))}
            >
              <ArrowLeft className="mr-2 size-4" />
              Previous
            </Button>
            <div className="flex w-full gap-2 sm:w-auto">
              {idx < questions.length - 1 ? (
                <Button
                  className="flex-1 rounded-xl sm:flex-none"
                  onClick={() =>
                    setIdx((i) => Math.min(questions.length - 1, i + 1))
                  }
                >
                  Next
                  <ArrowRight className="ml-2 size-4" />
                </Button>
              ) : (
                <Button
                  className="flex-1 rounded-xl shadow-lg shadow-primary/25 sm:flex-none"
                  onClick={() => setConfirmOpen(true)}
                >
                  <Send className="mr-2 size-4" />
                  Submit quiz
                </Button>
              )}
            </div>
          </div>
        </div>

        <aside className="glass-panel h-fit p-3 sm:p-4 lg:sticky lg:top-24">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Question palette
          </p>
          <ScrollArea className="max-h-[min(420px,45dvh)] pr-2 sm:pr-3">
            <div className="grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-2 sm:grid-cols-6 lg:grid-cols-5">
              {questions.map((qq, i) => {
                const filled = (answers[qq.id] || "").trim().length > 0;
                const active = i === idx;
                return (
                  <button
                    key={qq.id}
                    type="button"
                    onClick={() => setIdx(i)}
                    className={cn(
                      "flex size-11 min-h-11 min-w-11 items-center justify-center rounded-xl text-xs font-semibold transition-all sm:size-10 sm:min-h-10 sm:min-w-10",
                      active &&
                        "bg-primary text-primary-foreground shadow-md ring-2 ring-primary/30",
                      !active &&
                        filled &&
                        "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
                      !active &&
                        !filled &&
                        "bg-muted/60 text-muted-foreground hover:bg-muted",
                    )}
                  >
                    {filled ? <Check className="size-4" /> : i + 1}
                  </button>
                );
              })}
            </div>
          </ScrollArea>
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
            <Clock className="size-3.5" />
            {answeredCount}/{questions.length} answered
          </div>
        </aside>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="rounded-2xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">Submit your quiz?</DialogTitle>
            <DialogDescription>
              You have answered {answeredCount} of {questions.length} questions.
              {!allAnswered &&
                " Unanswered questions will be marked incorrect."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() => setConfirmOpen(false)}
            >
              Keep reviewing
            </Button>
            <Button
              className="rounded-xl"
              onClick={() => {
                setConfirmOpen(false);
                finish();
              }}
            >
              Submit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
