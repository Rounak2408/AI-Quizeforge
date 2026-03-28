import type { QuizQuestion } from "@/types/quiz";

function normalize(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, " ");
}

export function gradeAnswer(
  question: QuizQuestion,
  userAnswer: string,
): boolean {
  const u = normalize(userAnswer);
  if (!u) return false;
  const correct = normalize(question.correctAnswer);
  if (question.type === "short_answer") {
    const words = new Set(
      correct.split(/\s+/).filter((w) => w.length > 3),
    );
    const userWords = u.split(/\s+/);
    let hits = 0;
    for (const w of userWords) {
      if (words.has(w)) hits++;
    }
    const deep =
      question.marks != null && question.marks >= 6 && words.size > 6;
    const need = deep
      ? Math.min(4, Math.ceil(words.size * 0.28))
      : Math.min(2, Math.ceil(words.size * 0.35));
    return hits >= need || u === correct;
  }
  if (question.type === "mcq" && question.options?.length) {
    const matchOpt = question.options.find((o) => normalize(o) === u);
    if (matchOpt) return normalize(matchOpt) === correct;
  }
  return u === correct;
}
