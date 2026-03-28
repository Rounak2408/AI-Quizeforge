"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { SavedQuiz } from "@/types/quiz";
import {
  deleteQuiz,
  listSavedQuizzes,
} from "@/lib/client/storage";
import { useQuizStorageChangeListener } from "@/hooks/use-quiz-storage-listener";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function HistoryClient() {
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState<string>("all");
  const [items, setItems] = useState<SavedQuiz[]>([]);

  useEffect(() => {
    setMounted(true);
    setItems(listSavedQuizzes());
  }, []);

  useQuizStorageChangeListener(() => setItems(listSavedQuizzes()));

  const filtered = useMemo(() => {
    let list = items;
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (x) =>
          x.title.toLowerCase().includes(q) ||
          x.sourceFilename?.toLowerCase().includes(q),
      );
    }
    if (difficulty !== "all") {
      list = list.filter((x) => x.settings.difficulty === difficulty);
    }
    return list;
  }, [items, query, difficulty]);

  function remove(id: string, e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    deleteQuiz(id);
    setItems(listSavedQuizzes());
    toast.success("Quiz removed");
  }

  if (!mounted) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-10 sm:px-6">
        <Skeleton className="h-12 w-full rounded-xl" />
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-10 sm:px-6">
      <div>
        <h1 className="font-heading text-3xl font-bold tracking-tight">
          History
        </h1>
        <p className="mt-2 text-muted-foreground">
          Search and reopen quizzes. Signed-in users also sync to Firebase.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by title or filename…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="rounded-xl pl-10"
          />
        </div>
        <Select
          value={difficulty}
          onValueChange={(v) => setDifficulty(v ?? "all")}
        >
          <SelectTrigger className="w-full rounded-xl sm:w-[180px]">
            <SelectValue placeholder="Difficulty" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="all">All difficulties</SelectItem>
            <SelectItem value="easy">Easy</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="hard">Hard</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <Card className="glass-panel border-dashed">
          <CardContent className="py-16 text-center text-sm text-muted-foreground">
            {items.length === 0
              ? "No quizzes saved yet. Generate one from the dashboard."
              : "No matches. Try another search."}
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-3">
          {filtered.map((q, i) => (
            <motion.li
              key={q.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.02 }}
            >
              <Link href={`/quiz/${q.id}`}>
                <Card className="glass-panel border-border/60 transition hover:border-primary/35 hover:bg-primary/5">
                  <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{q.title}</p>
                      <p className="line-clamp-2 text-xs text-muted-foreground sm:line-clamp-none">
                        {formatDate(q.createdAt)} · {q.questions.length}{" "}
                        questions
                        {q.sourceFilename && ` · ${q.sourceFilename}`}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
                    <Badge className="capitalize" variant="secondary">
                      {q.settings.difficulty}
                    </Badge>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="shrink-0 rounded-xl text-muted-foreground hover:text-destructive"
                      onClick={(e) => remove(q.id, e)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  );
}
