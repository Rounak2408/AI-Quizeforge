import { z } from "zod";

const difficultySchema = z.enum(["easy", "medium", "hard"]);

const marksSchema = z.union([
  z.literal(2),
  z.literal(4),
  z.literal(6),
  z.literal(8),
]);

const questionSchema = z.object({
  id: z.string().optional(),
  type: z.enum(["mcq", "true_false", "short_answer"]),
  question: z.string().min(3),
  options: z.array(z.string()).optional(),
  correctAnswer: z.string().min(1),
  explanation: z.string().min(3),
  difficulty: difficultySchema,
  topic: z.string().optional(),
  marks: marksSchema.optional(),
});

export const quizResponseSchema = z.object({
  title: z.string().min(1).optional(),
  questions: z.array(questionSchema).min(1),
});

export type RawQuizQuestion = z.infer<typeof questionSchema>;

export function normalizeQuestions(
  questions: RawQuizQuestion[],
  markBands?: import("@/types/quiz").ExamMarks[],
): import("@/types/quiz").QuizQuestion[] {
  const bands =
    markBands && markBands.length > 0 ? markBands : undefined;

  return questions.map((q, i) => {
    const id = q.id?.trim() || `q-${i + 1}-${crypto.randomUUID().slice(0, 8)}`;
    let options = q.options;
    if (q.type === "true_false") {
      options = ["True", "False"];
    }
    if (q.type === "mcq" && (!options || options.length < 2)) {
      throw new Error(`MCQ missing options: ${q.question.slice(0, 40)}…`);
    }

    let marks = q.marks;
    if (bands) {
      if (marks == null || !bands.includes(marks)) {
        marks = bands[i % bands.length]!;
      }
    } else if (marks != null && ![2, 4, 6, 8].includes(marks)) {
      marks = undefined;
    }

    const base = {
      id,
      type: q.type,
      question: q.question.trim(),
      options: options?.map((o) => o.trim()),
      correctAnswer: q.correctAnswer.trim(),
      explanation: q.explanation.trim(),
      difficulty: q.difficulty,
      topic: q.topic?.trim(),
    };
    return marks != null ? { ...base, marks } : base;
  });
}
