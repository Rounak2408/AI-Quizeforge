import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  buildQuizUserPrompt,
  QUIZ_SYSTEM_PROMPT,
  truncateForModel,
} from "@/lib/ai/prompts";
import { generateLlmJson } from "@/lib/ai/llm";
import { quizResponseSchema, normalizeQuestions } from "@/lib/ai/quiz-schema";
import { minSourceCharsForQuiz } from "@/lib/constants";
import type { ExamMarks, QuestionType, QuizFormat, QuizSettings } from "@/types/quiz";
import { APIError } from "openai";

export const runtime = "nodejs";

const examMarkBandSchema = z.union([
  z.literal(2),
  z.literal(4),
  z.literal(6),
  z.literal(8),
]);

const bodySchema = z.object({
  text: z.string().min(40),
  numQuestions: z.coerce.number().int().min(1).max(40),
  difficulty: z.enum(["easy", "medium", "hard"]),
  quizFormat: z.enum(["mcq", "theoretical", "mixed"]).default("mcq"),
  examMarkBands: z.array(examMarkBandSchema).min(1).max(4).optional(),
  topicFocus: z.string().max(500).optional(),
});

function quizFormatToQuestionType(format: QuizFormat): QuestionType {
  switch (format) {
    case "mcq":
      return "mcq";
    case "theoretical":
      return "short_answer";
    case "mixed":
      return "mixed";
  }
}

function stripJsonFence(raw: string): string {
  let t = raw.trim();
  if (t.startsWith("```")) {
    t = t.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/m, "");
  }
  return t.trim();
}

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request body", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const examMarkBands: ExamMarks[] = parsed.data.examMarkBands?.length
      ? [...parsed.data.examMarkBands].sort((a, b) => a - b)
      : [2, 4, 6, 8];

    const quizFormat = parsed.data.quizFormat;
    const settings: QuizSettings = {
      numQuestions: parsed.data.numQuestions,
      difficulty: parsed.data.difficulty,
      questionType: quizFormatToQuestionType(quizFormat),
      topicFocus: parsed.data.topicFocus,
      quizFormat,
      examMarkBands,
    };

    const rawText = parsed.data.text.trim();
    const minChars = minSourceCharsForQuiz(settings.numQuestions);
    if (rawText.length < minChars) {
      return NextResponse.json(
        {
          error:
            `Not enough text from your PDF (${rawText.length} characters; need at least ${minChars}). This usually means the file is scanned or image-only. Try a text-based PDF, export from Word/Google Docs, or run OCR first.`,
        },
        { status: 400 },
      );
    }

    const trimmed = truncateForModel(rawText);
    const userPrompt = buildQuizUserPrompt(trimmed, settings);

    const raw = await generateLlmJson(
      QUIZ_SYSTEM_PROMPT,
      userPrompt,
      0.35,
    );

    let data: unknown;
    try {
      data = JSON.parse(stripJsonFence(raw));
    } catch {
      return NextResponse.json(
        { error: "Model returned invalid JSON." },
        { status: 502 },
      );
    }

    const validated = quizResponseSchema.safeParse(data);
    if (!validated.success) {
      return NextResponse.json(
        { error: "Quiz failed validation.", details: validated.error.flatten() },
        { status: 502 },
      );
    }

    if (validated.data.questions.length !== settings.numQuestions) {
      return NextResponse.json(
        {
          error: `Expected ${settings.numQuestions} questions, got ${validated.data.questions.length}. Try again.`,
        },
        { status: 502 },
      );
    }

    let questions;
    try {
      questions = normalizeQuestions(validated.data.questions, examMarkBands);
    } catch (normErr) {
      const msg =
        normErr instanceof Error ? normErr.message : "Question normalization failed";
      return NextResponse.json({ error: msg }, { status: 502 });
    }
    const title =
      validated.data.title?.trim() ||
      `Quiz · ${settings.difficulty} · ${settings.numQuestions} Q`;

    return NextResponse.json({
      title,
      questions,
      settings,
    });
  } catch (e) {
    if (e instanceof APIError) {
      return NextResponse.json(
        { error: e.message || "LLM request failed." },
        { status: e.status && e.status >= 400 ? e.status : 502 },
      );
    }
    const msg = e instanceof Error ? e.message : "Unknown error";
    if (
      msg.includes("GROQ_API_KEY") ||
      msg.includes("OPENROUTER_API_KEY") ||
      msg.includes("No AI key") ||
      msg.includes("AI_PROVIDER")
    ) {
      return NextResponse.json({ error: msg }, { status: 500 });
    }
    console.error(e);
    return NextResponse.json(
      { error: "Failed to generate quiz. Please try again." },
      { status: 500 },
    );
  }
}
