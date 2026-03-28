"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Brain,
  Check,
  Layers,
  LineChart,
  Sparkles,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function LandingPage() {
  return (
    <>
      <section className="relative overflow-hidden px-4 pb-20 pt-12 sm:px-6 sm:pt-16 md:pb-28">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-1/2 top-0 h-[520px] w-[min(100%,720px)] -translate-x-1/2 rounded-full bg-primary/12 blur-3xl" />
        </div>
        <div className="mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto max-w-3xl text-center"
          >
            <Badge
              variant="secondary"
              className="mb-6 rounded-full border border-primary/20 bg-primary/10 px-4 py-1 text-xs font-medium text-primary"
            >
              AI study infrastructure
            </Badge>
            <h1 className="font-heading text-balance text-3xl font-bold leading-[1.1] tracking-tight sm:text-4xl sm:leading-[1.08] md:text-5xl lg:text-6xl">
              Turn PDFs into{" "}
              <span className="bg-gradient-to-r from-primary via-fuchsia-500 to-cyan-500 bg-clip-text text-transparent">
                exam-ready quizzes
              </span>{" "}
              in minutes.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-pretty text-base text-muted-foreground sm:text-lg md:text-xl">
              QuizForge AI extracts your notes, understands concepts, and builds
              adaptive assessments with explanations—so you learn faster, not
              harder.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button
                size="lg"
                asChild
                className="h-12 rounded-2xl px-8 text-base shadow-xl shadow-primary/25"
              >
                <Link href="/dashboard">
                  Start for free
                  <ArrowRight className="ml-2 size-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="h-12 rounded-2xl px-8 text-base">
                <Link href="/#demo">View product tour</Link>
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto mt-16 max-w-5xl"
          >
            <div className="glass-panel overflow-hidden rounded-3xl border border-border/60 shadow-2xl shadow-primary/10">
              <div className="flex items-center gap-2 border-b border-border/60 bg-muted/30 px-4 py-3">
                <span className="size-3 rounded-full bg-red-400/80" />
                <span className="size-3 rounded-full bg-amber-400/80" />
                <span className="size-3 rounded-full bg-emerald-400/80" />
                <span className="ml-2 min-w-0 truncate text-xs text-muted-foreground sm:ml-4">
                  dashboard · quizforge.ai
                </span>
              </div>
              <div className="grid gap-0 md:grid-cols-[1.1fr_0.9fr]">
                <div className="space-y-4 border-b border-border/50 p-6 md:border-b-0 md:border-r">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Upload
                  </p>
                  <div className="rounded-2xl border-2 border-dashed border-primary/30 bg-primary/5 px-6 py-12 text-center">
                    <Sparkles className="mx-auto size-8 text-primary" />
                    <p className="mt-3 text-sm font-medium">Drop your PDF</p>
                    <p className="text-xs text-muted-foreground">
                      Notes, slides, textbooks — we handle the rest
                    </p>
                  </div>
                </div>
                <div className="space-y-4 p-6">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Generated quiz preview
                  </p>
                  <div className="space-y-3 rounded-2xl bg-muted/25 p-4">
                    <div className="h-2 w-2/3 rounded-full bg-muted-foreground/20" />
                    <div className="h-2 w-full rounded-full bg-muted-foreground/15" />
                    <div className="mt-4 grid gap-2">
                      {[1, 2, 3, 4].map((i) => (
                        <div
                          key={i}
                          className="rounded-xl border border-border/50 bg-card/60 px-3 py-2 text-xs"
                        >
                          Option {i}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="features" className="border-t border-border/50 bg-muted/15 px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mx-auto max-w-2xl text-center"
          >
            <h2 className="font-heading text-3xl font-bold sm:text-4xl">
              Everything you need to master the material
            </h2>
            <p className="mt-3 text-muted-foreground">
              A cohesive workflow from ingestion to analytics—without the
              spreadsheet chaos.
            </p>
          </motion.div>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Brain,
                title: "Concept-aware generation",
                body: "Questions target ideas, not random phrases, with explanations that actually teach.",
              },
              {
                icon: Layers,
                title: "Mixed formats",
                body: "MCQ, true/false, short answer—or blend them for realistic exam practice.",
              },
              {
                icon: LineChart,
                title: "Results you can trust",
                body: "Accuracy, timing, and per-question review with model answers and reasoning.",
              },
              {
                icon: Zap,
                title: "Fast PDF ingest",
                body: "Drag-and-drop with progress, validation, and optional inline preview.",
              },
              {
                icon: BookOpen,
                title: "Study & exam modes",
                body: "Immediate feedback while learning, or timed exam-style runs when you are ready.",
              },
              {
                icon: Sparkles,
                title: "Bonus study tools",
                body: "AI summaries and flashcards from the same source text—no extra uploads.",
              },
            ].map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="glass-panel h-full border-border/60 transition hover:border-primary/25">
                  <CardContent className="p-6">
                    <f.icon className="size-9 text-primary" />
                    <h3 className="mt-4 font-heading text-lg font-semibold">
                      {f.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {f.body}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="font-heading text-3xl font-bold sm:text-4xl">
                How it works
              </h2>
              <p className="mt-3 text-muted-foreground">
                Four calm steps from file to finished review session.
              </p>
              <ul className="mt-10 space-y-6">
                {[
                  "Upload a PDF—we extract clean text and validate size & type.",
                  "Choose length, difficulty, question style, and optional topic focus.",
                  "Practice with palette navigation, timer, and study or exam mode.",
                  "Review analytics, explanations, and export or regenerate anytime.",
                ].map((step, i) => (
                  <li key={i} className="flex gap-4">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/12 font-heading text-sm font-bold text-primary">
                      {i + 1}
                    </span>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {step}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="glass-panel rounded-3xl border border-border/60 p-8"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Live quality checks</span>
                <Badge variant="outline" className="rounded-lg">
                  JSON-safe
                </Badge>
              </div>
              <ul className="mt-6 space-y-3 text-sm">
                {[
                  "Deduplicated prompts",
                  "Schema validation on every response",
                  "Grounded in your PDF text only",
                ].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <Check className="size-4 text-emerald-500" />
                    {t}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      <section id="demo" className="border-t border-border/50 bg-muted/15 px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="font-heading text-3xl font-bold sm:text-4xl">
            Built for launch-ready polish
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
            Glass surfaces, motion, dark mode, responsive layouts, skeletons, and
            thoughtful empty states—so the product feels like a real SaaS, not a
            weekend demo.
          </p>
          <Button asChild size="lg" className="mt-8 h-12 rounded-2xl px-8">
            <Link href="/dashboard">Open the app</Link>
          </Button>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto max-w-4xl rounded-3xl border border-primary/25 bg-gradient-to-br from-primary/15 via-background to-cyan-500/10 p-6 text-center shadow-xl sm:p-10"
        >
          <h2 className="font-heading text-3xl font-bold sm:text-4xl">
            Ready to forge your next quiz?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            Local-first storage today, clean service boundaries for Supabase or
            your auth provider tomorrow.
          </p>
          <Button
            asChild
            size="lg"
            className="mt-8 h-12 rounded-2xl px-10 shadow-lg shadow-primary/30"
          >
            <Link href="/dashboard">
              Get started
              <ArrowRight className="ml-2 size-5" />
            </Link>
          </Button>
        </motion.div>
      </section>
    </>
  );
}
