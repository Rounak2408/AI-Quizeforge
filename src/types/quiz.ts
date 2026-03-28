export type Difficulty = "easy" | "medium" | "hard";

export type QuestionType = "mcq" | "true_false" | "short_answer" | "mixed";

/** User-facing: MCQ vs descriptive / theory questions */
export type QuizFormat = "mcq" | "theoretical" | "mixed";

export type ExamMarks = 2 | 4 | 6 | 8;

export type QuizMode = "study" | "exam";

export interface QuizSettings {
  numQuestions: number;
  difficulty: Difficulty;
  questionType: QuestionType;
  topicFocus?: string;
  mode?: QuizMode;
  /** How the quiz was framed in the generator (MCQ / theory / mixed). */
  quizFormat?: QuizFormat;
  /** Which mark bands the model should use (subset of 2,4,6,8). */
  examMarkBands?: ExamMarks[];
}

export interface QuizQuestion {
  id: string;
  type: "mcq" | "true_false" | "short_answer";
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: Difficulty;
  topic?: string;
  /** Exam weighting shown in UI (2 / 4 / 6 / 8 marks). */
  marks?: ExamMarks;
}

export interface QuizPayload {
  title: string;
  questions: QuizQuestion[];
  settings: QuizSettings;
  sourceFilename?: string;
  createdAt: string;
  /** Extract session id (sessionStorage) when quiz was generated from a PDF upload — for Regenerate. */
  extractSessionId?: string;
}

export interface SavedQuiz extends QuizPayload {
  id: string;
}

export type TextExtractionSource = "pdf-parse" | "ocr-space";

export interface ExtractSession {
  id: string;
  text: string;
  filename: string;
  charCount: number;
  extractedAt: string;
  /** How text was obtained (OCR when pdf-parse yielded very little text). */
  extractionSource?: TextExtractionSource;
}

export interface QuizAttemptAnswer {
  questionId: string;
  userAnswer: string;
  isCorrect: boolean;
}

export interface QuizAttempt {
  quizId: string;
  answers: QuizAttemptAnswer[];
  score: number;
  total: number;
  accuracy: number;
  completedAt: string;
  timeSeconds?: number;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  topic?: string;
}
