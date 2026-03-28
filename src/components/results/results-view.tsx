"use client";

import { useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  Download,
  RefreshCw,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import type { SavedQuiz } from "@/types/quiz";
import {
  getAttemptsForQuiz,
  getExtractSession,
  buildWrongOnlyQuiz,
  saveQuiz,
} from "@/lib/client/storage";
import { downloadExamPaperHtml } from "@/lib/client/exam-paper-html";
import { downloadExamPaperPdf } from "@/lib/client/exam-paper-pdf";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

type Props = {
  quiz: SavedQuiz;
};

export function ResultsView({ quiz }: Props) {
  const router = useRouter();
  const attempts = getAttemptsForQuiz(quiz.id);
  const attempt = attempts[0];

  const wrongIds = useMemo(() => {
    if (!attempt) return new Set<string>();
    return new Set(
      attempt.answers.filter((a) => !a.isCorrect).map((a) => a.questionId),
    );
  }, [attempt]);

  async function downloadExamPaper() {
    const t = toast.loading("Creating PDF…");
    try {
      await downloadExamPaperPdf(quiz);
      toast.success("Exam paper downloaded as PDF");
    } catch {
      toast.error("PDF failed — try the HTML option, then Print → Save as PDF");
    } finally {
      toast.dismiss(t);
    }
  }

  function downloadExamPaperAsHtml() {
    downloadExamPaperHtml(quiz);
    toast.success("HTML saved — open and Print → PDF if needed");
  }

  async function copyQuestions() {
    const lines = quiz.questions.map((q, i) => {
      const opts =
        q.options?.length && q.type !== "short_answer"
          ? `\n${q.options.map((o) => `  - ${o}`).join("\n")}`
          : "";
      return `${i + 1}. ${q.question}${opts}\n   Answer: ${q.correctAnswer}`;
    });
    await navigator.clipboard.writeText(lines.join("\n\n"));
    toast.success("Copied to clipboard");
  }

  function retryWrong() {
    if (wrongIds.size === 0) {
      toast.message("Nothing to retry — perfect score!");
      return;
    }
    const subset = buildWrongOnlyQuiz(quiz, wrongIds);
    saveQuiz(subset);
    toast.success("Retry quiz created");
    router.push(`/quiz/${subset.id}`);
  }

  function regenerate() {
    const candidates = [
      quiz.extractSessionId,
      sessionStorage.getItem("quizforge-last-session"),
    ].filter(Boolean) as string[];

    for (const sid of candidates) {
      if (getExtractSession(sid)) {
        router.push(`/generate?session=${encodeURIComponent(sid)}`);
        return;
      }
    }

    toast.message(
      "PDF session is gone from this browser (tab closed or storage cleared). Upload the PDF again from the dashboard to make a new quiz — you will stay on this page.",
      { duration: 8000 },
    );
  }

  if (!attempt) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="font-heading text-2xl font-bold">No attempt yet</h1>
        <p className="mt-2 text-muted-foreground">
          Take this quiz first to see your analytics here.
        </p>
        <Button asChild className="mt-6 rounded-xl">
          <Link href={`/quiz/${quiz.id}`}>Start quiz</Link>
        </Button>
      </div>
    );
  }

  const acc = attempt.accuracy;

  return (
    <div className="mx-auto max-w-4xl space-y-10 px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Button variant="ghost" asChild className="w-fit rounded-xl">
          <Link href="/dashboard">
            <ArrowLeft className="mr-2 size-4" />
            Dashboard
          </Link>
        </Button>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap">
          <Button
            variant="outline"
            className="w-full rounded-xl sm:w-auto"
            onClick={copyQuestions}
          >
            <Copy className="mr-2 size-4 shrink-0" />
            Copy questions
          </Button>
          <Button
            variant="default"
            className="w-full rounded-xl sm:w-auto"
            onClick={() => void downloadExamPaper()}
          >
            <Download className="mr-2 size-4 shrink-0" />
            Download PDF
          </Button>
          <Button
            variant="outline"
            className="w-full rounded-xl text-muted-foreground sm:w-auto"
            onClick={downloadExamPaperAsHtml}
          >
            HTML (backup)
          </Button>
          <Button
            variant="secondary"
            className="w-full rounded-xl sm:w-auto"
            onClick={regenerate}
          >
            <RefreshCw className="mr-2 size-4 shrink-0" />
            Regenerate
          </Button>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="font-heading text-3xl font-bold tracking-tight">
          Results
        </h1>
        <p className="mt-1 text-muted-foreground">{quiz.title}</p>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="glass-panel border-border/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-4xl font-bold">
              {attempt.score}
              <span className="text-xl font-normal text-muted-foreground">
                /{attempt.total}
              </span>
            </p>
            <Progress value={acc} className="mt-4 h-2 rounded-full" />
          </CardContent>
        </Card>
        <Card className="glass-panel border-border/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Accuracy
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-4xl font-bold">{acc}%</p>
            <p className="mt-2 text-xs text-muted-foreground">
              Based on your latest attempt
            </p>
          </CardContent>
        </Card>
        <Card className="glass-panel border-border/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-4xl font-bold">
              {attempt.timeSeconds != null
                ? `${Math.floor(attempt.timeSeconds / 60)}:${(attempt.timeSeconds % 60).toString().padStart(2, "0")}`
                : "—"}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Optional timer from quiz screen
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <Button className="w-full rounded-xl sm:w-auto" onClick={retryWrong}>
          <RotateCcw className="mr-2 size-4 shrink-0" />
          Retry wrong only
        </Button>
        <Button variant="outline" asChild className="w-full rounded-xl sm:w-auto">
          <Link href={`/quiz/${quiz.id}`}>Retake full quiz</Link>
        </Button>
      </div>

      <div className="space-y-4">
        <h2 className="font-heading text-xl font-semibold">Answer review</h2>
        {quiz.questions.map((q, i) => {
          const a = attempt.answers.find((x) => x.questionId === q.id);
          const ok = a?.isCorrect;
          return (
            <motion.div
              key={q.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
            >
              <Card
                className={`glass-panel border-border/60 ${ok ? "" : "border-destructive/30"}`}
              >
                <CardHeader className="flex flex-col gap-3 space-y-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className="rounded-lg">
                        Q{i + 1}
                      </Badge>
                      {q.marks != null && (
                        <Badge className="rounded-lg bg-amber-500/90 font-mono text-[11px] text-amber-950 dark:text-amber-950">
                          {q.marks} marks
                        </Badge>
                      )}
                      <Badge variant="secondary" className="rounded-lg capitalize">
                        {quiz.settings.quizFormat === "theoretical" &&
                        q.type === "short_answer"
                          ? "Theoretical"
                          : q.type.replace("_", " ")}
                      </Badge>
                    </div>
                    <CardTitle className="text-balance text-base font-medium leading-snug">
                      {q.question}
                    </CardTitle>
                  </div>
                  {ok ? (
                    <CheckCircle2 className="size-6 shrink-0 self-start text-emerald-500 sm:self-auto" />
                  ) : (
                    <XCircle className="size-6 shrink-0 self-start text-destructive sm:self-auto" />
                  )}
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div>
                    <span className="text-muted-foreground">Your answer: </span>
                    <span className="font-medium">
                      {a?.userAnswer?.trim() || "—"}
                    </span>
                  </div>
                  <Separator />
                  <div>
                    <span className="text-muted-foreground">Correct: </span>
                    <span className="font-medium">{q.correctAnswer}</span>
                  </div>
                  <div className="rounded-xl bg-muted/40 p-3 text-muted-foreground">
                    <span className="font-medium text-foreground">
                      Explanation:{" "}
                    </span>
                    {q.explanation}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
