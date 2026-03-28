import type { QuizSettings } from "@/types/quiz";
import { MAX_TEXT_CHARS_FOR_MODEL } from "@/lib/constants";

function typeInstruction(settings: QuizSettings): string {
  switch (settings.questionType) {
    case "mcq":
      return "Every question MUST be type \"mcq\" with exactly 4 options as an array of strings. correctAnswer must exactly match one of the four option strings (verbatim).";
    case "true_false":
      return "Every question MUST be type \"true_false\". options must be [\"True\", \"False\"]. correctAnswer must be exactly \"True\" or \"False\".";
    case "short_answer":
      return settings.quizFormat === "theoretical"
        ? "Every question MUST be type \"short_answer\" (theoretical / descriptive). Omit options or use []. correctAnswer must be a strong model answer: for 2–4 marks keep it compact (1–3 sentences); for 6–8 marks write a fuller paragraph-style answer with multiple points users can match against. Users type free text."
        : "Every question MUST be type \"short_answer\". Omit options or use empty array. correctAnswer should be a concise ideal answer (1–3 sentences). Users will type free text; keep correctAnswer specific enough to grade.";
    case "mixed":
      return "Use a mix of mcq and short_answer only (no true_false). Include both types where the question count allows — roughly half MCQ and half theoretical-style short_answer unless the count is very small. For each mcq: exactly 4 options, correctAnswer matches one option verbatim. For each short_answer: omit options; theoretical-style answers scaled to the question's marks.";
    default:
      return "";
  }
}

function examMarksInstruction(settings: QuizSettings): string {
  const bands = settings.examMarkBands?.length
    ? [...settings.examMarkBands].sort((a, b) => a - b)
    : [2, 4, 6, 8];
  const list = bands.join(", ");
  return `## Exam marks (required)
- EVERY question MUST include integer field "marks" equal to exactly one of: ${list}.
- Spread these mark levels across the quiz as evenly as possible (round-robin if needed).
- Calibrate difficulty of the question and length of "correctAnswer" to the marks:
  - 2 marks: quick recall, one fact or definition.
  - 4 marks: short explanation, compare/contrast, or small problem.
  - 6 marks: structured answer with several distinct points or steps.
  - 8 marks: board-exam depth — longer reasoning, multiple concepts, or essay-style (especially for theoretical short_answer).`;
}

export function buildQuizUserPrompt(
  trimmedText: string,
  settings: QuizSettings,
): string {
  const topic = settings.topicFocus?.trim()
    ? `Prioritize concepts related to: "${settings.topicFocus.trim()}".`
    : "Cover the most important concepts evenly across the document.";

  return `You are an expert educator. Generate a high-quality quiz from these study notes.

## Document text
"""
${trimmedText}
"""

## Requirements
- Number of questions: ${settings.numQuestions}
- Difficulty level for each question: ${settings.difficulty} (you may vary slightly within ±1 conceptual notch if mixed types need it, but stay centered on ${settings.difficulty}).
- ${typeInstruction(settings)}
- ${examMarksInstruction(settings)}
- ${topic}
- Prioritize ideas that often appear in exams: definitions, derivations, “why/how”, comparisons, and applications from the text.
- Questions must test understanding, not trivial word matching.
- Avoid duplicate or near-duplicate questions.
- Each explanation should teach why the correct answer is right (2–4 sentences).
- If the text is thin on detail, still derive fair questions from what is present; do not invent facts not supported by the text.

Return ONLY valid JSON with this exact shape (no markdown fences):
{
  "title": "Short descriptive quiz title",
  "questions": [
    {
      "type": "mcq" | "true_false" | "short_answer",
      "question": "…",
      "options": ["…"] ,
      "correctAnswer": "…",
      "explanation": "…",
      "difficulty": "easy" | "medium" | "hard",
      "marks": 2 | 4 | 6 | 8,
      "topic": "optional short topic label"
    }
  ]
}

Rules:
- For short_answer, set "options" to [] or omit it.
- "marks" must be present on every question and must be one of the allowed values above.
- The number of questions in the array must be exactly ${settings.numQuestions}.`;
}

export function truncateForModel(text: string): string {
  if (text.length <= MAX_TEXT_CHARS_FOR_MODEL) return text;
  return (
    text.slice(0, MAX_TEXT_CHARS_FOR_MODEL) +
    "\n\n[…truncated for length; focus on the above content.]"
  );
}

export const QUIZ_SYSTEM_PROMPT = `You output only compact JSON matching the user's schema. No prose, no markdown code fences.`;

export function buildSummaryPrompt(text: string): string {
  const t = truncateForModel(text);
  return `Summarize the following document for a student in 5–8 bullet points. Be specific. Use clear language.

"""
${t}
"""

Return plain text bullets starting with "- ".`;
}

export function buildFlashcardsPrompt(text: string, count: number): string {
  const t = truncateForModel(text);
  return `Create ${count} study flashcards from the content below. Front = term or question; back = concise definition or answer.

"""
${t}
"""

Return ONLY valid JSON:
{ "cards": [ { "front": "…", "back": "…", "topic": "optional" } ] }`;
}
