"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ResultsView } from "./results-view";
import { getQuizById } from "@/lib/client/storage";
import { useQuizStorageChangeListener } from "@/hooks/use-quiz-storage-listener";
import type { SavedQuiz } from "@/types/quiz";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function ResultsPageClient({ quizId }: { quizId: string }) {
  const [quiz, setQuiz] = useState<SavedQuiz | null | undefined>(undefined);

  const reload = useCallback(() => {
    setQuiz(getQuizById(quizId) ?? null);
  }, [quizId]);

  useEffect(() => {
    reload();
  }, [reload]);

  useQuizStorageChangeListener(reload);

  if (quiz === undefined) {
    return (
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6">
        <Skeleton className="h-48 w-full rounded-2xl" />
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="font-heading text-2xl font-bold">Results unavailable</h1>
        <p className="mt-2 text-muted-foreground">
          We could not find this quiz in local storage.
        </p>
        <Button asChild className="mt-6 rounded-xl">
          <Link href="/dashboard">Dashboard</Link>
        </Button>
      </div>
    );
  }

  return <ResultsView quiz={quiz} />;
}
