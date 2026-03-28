export const APP_NAME = "QuizForge AI";

export const MAX_PDF_BYTES = 15 * 1024 * 1024; // 15 MB

export const MAX_TEXT_CHARS_FOR_MODEL = 120_000;

/** Scanned/image PDFs often yield almost no text; quiz AI needs real content. */
export const MIN_TEXT_CHARS_FOR_QUIZ = 400;

export function minSourceCharsForQuiz(numQuestions: number): number {
  return Math.max(MIN_TEXT_CHARS_FOR_QUIZ, numQuestions * 80);
}

export const SESSION_PREFIX = "quizforge-session-";

export const STORAGE_QUIZZES = "quizforge-quizzes";

export const STORAGE_ATTEMPTS = "quizforge-attempts";

export const STORAGE_STREAK = "quizforge-streak";

/** Dispatched on window after local quiz/attempt storage changes (incl. cloud merge). */
export const QUIZ_STORAGE_CHANGE_EVENT = "quizforge-quiz-storage-changed";

export const PRESET_QUESTION_COUNTS = [5, 10, 20] as const;

/** Board / university style mark bands for exam-oriented quizzes */
export const EXAM_MARK_BANDS = [2, 4, 6, 8] as const;
