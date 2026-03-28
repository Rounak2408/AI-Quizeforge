"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Layers, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Flashcard } from "@/types/quiz";
import { userFacingApiError } from "@/lib/client/api-error-message";
import {
  canUseAiToday,
  DAILY_AI_LIMIT,
  recordSuccessfulAiCall,
} from "@/lib/client/daily-ai-quota";
import { getExtractSession } from "@/lib/client/storage";
import { useDailyAiQuota } from "@/hooks/use-daily-ai-quota";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

function FlashInner() {
  const quota = useDailyAiQuota();
  const params = useSearchParams();
  const sessionId = params.get("session");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState("");
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [flip, setFlip] = useState(false);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (!sessionId) {
      setLoading(false);
      return;
    }
    const s = getExtractSession(sessionId);
    if (!s) {
      toast.error("Session not found.");
      setLoading(false);
      return;
    }
    setText(s.text);
    setLoading(false);
  }, [sessionId]);

  const load = useCallback(async () => {
    if (!text) return;
    if (!canUseAiToday().ok) {
      toast.error(
        `Aaj ke liye ${DAILY_AI_LIMIT} AI uses poori ho chuki hain (is browser par). Kal try karo.`,
      );
      return;
    }
    setBusy(true);
    setFlip(false);
    setIdx(0);
    try {
      const res = await fetch("/api/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, count: 14 }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(userFacingApiError(data.error || "Failed"));
      }
      setCards(data.cards || []);
      recordSuccessfulAiCall();
      quota.refresh();
      toast.success("Flashcards ready");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  }, [text, quota.refresh]);

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (!sessionId || !text) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <Layers className="mx-auto size-12 text-muted-foreground" />
        <h1 className="mt-4 font-heading text-2xl font-bold">Flashcards</h1>
        <p className="mt-2 text-muted-foreground">
          Upload a PDF on the dashboard, then open flashcards from there.
        </p>
        <Button asChild className="mt-6 rounded-xl">
          <Link href="/dashboard">Dashboard</Link>
        </Button>
      </div>
    );
  }

  const card = cards[idx];

  return (
    <div className="mx-auto max-w-2xl space-y-8 px-4 py-10 sm:px-6">
      <div>
        <h1 className="font-heading text-3xl font-bold">Flashcards</h1>
        <p className="mt-1 text-muted-foreground">
          Flip cards to reinforce recall from your PDF.
        </p>
        {quota.ready && (
          <p className="mt-2 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">
              {quota.remaining}
            </span>
            {" / "}
            {quota.limit} AI uses left today
          </p>
        )}
      </div>

      {cards.length === 0 ? (
        <Card className="glass-panel border-border/60">
          <CardContent className="flex flex-col items-center gap-4 py-16">
            <p className="text-sm text-muted-foreground">
              Generate a deck from your extracted notes.
            </p>
            <Button
              className="rounded-xl"
              disabled={busy || (quota.ready && !quota.canUse)}
              onClick={() => void load()}
            >
              {busy ? (
                <Loader2 className="mr-2 size-4 animate-spin" />
              ) : (
                <Layers className="mr-2 size-4" />
              )}
              Generate deck
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              Card {idx + 1} / {cards.length}
            </span>
            {card?.topic && <Badge variant="secondary">{card.topic}</Badge>}
          </div>

          <motion.button
            type="button"
            layout
            onClick={() => setFlip(!flip)}
            className="relative w-full text-left"
            style={{ minHeight: "min(280px, 55dvh)", perspective: "1200px" }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={`${idx}-${flip}`}
                initial={{ opacity: 0, rotateY: flip ? -90 : 90 }}
                animate={{ opacity: 1, rotateY: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="glass-panel flex min-h-[240px] w-full flex-col justify-center rounded-3xl border border-border/60 p-6 sm:min-h-[280px] sm:p-10"
              >
                <p className="text-xs font-semibold uppercase tracking-widest text-primary">
                  {flip ? "Back" : "Front"}
                </p>
                <p className="mt-4 font-heading text-xl font-semibold leading-relaxed">
                  {flip ? card?.back : card?.front}
                </p>
                <p className="mt-8 text-center text-xs text-muted-foreground">
                  Tap to flip
                </p>
              </motion.div>
            </AnimatePresence>
          </motion.button>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between sm:gap-4">
            <Button
              variant="outline"
              className="w-full rounded-xl sm:w-auto"
              disabled={idx === 0}
              onClick={() => {
                setFlip(false);
                setIdx((i) => Math.max(0, i - 1));
              }}
            >
              <ChevronLeft className="mr-1 size-4" />
              Prev
            </Button>
            <Button
              className="w-full rounded-xl sm:w-auto"
              disabled={idx >= cards.length - 1}
              onClick={() => {
                setFlip(false);
                setIdx((i) => Math.min(cards.length - 1, i + 1));
              }}
            >
              Next
              <ChevronRight className="ml-1 size-4" />
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

export function FlashcardsClient() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-12">
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      }
    >
      <FlashInner />
    </Suspense>
  );
}
