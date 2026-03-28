import type { QuizQuestion, SavedQuiz } from "@/types/quiz";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function optionLetter(i: number): string {
  return String.fromCharCode(65 + i);
}

function answerSpaceLines(marks: number | undefined): string {
  const lines =
    marks != null && marks >= 8
      ? 14
      : marks != null && marks >= 6
        ? 10
        : marks != null && marks >= 4
          ? 7
          : 5;
  return Array.from(
    { length: lines },
    () => '<div class="ruled-line"></div>',
  ).join("");
}

function renderQuestion(q: QuizQuestion, n: number, quiz: SavedQuiz): string {
  const typeNote =
    quiz.settings.quizFormat === "theoretical" && q.type === "short_answer"
      ? '<span class="q-type">(Theoretical — write your answer)</span>'
      : "";

  let body = "";

  if (q.type === "mcq" && q.options && q.options.length > 0) {
    body = `<ol class="options" type="A">${q.options
      .map(
        (opt) =>
          `<li><span class="opt-text">${escapeHtml(opt)}</span></li>`,
      )
      .join("")}</ol>`;
  } else if (q.type === "true_false") {
    body = `<ol class="options" type="A">
      <li><span class="opt-text">True</span></li>
      <li><span class="opt-text">False</span></li>
    </ol>`;
  } else {
    body = `<p class="theory-note">Write a clear, structured answer in the space below.</p>
      <div class="answer-box">${answerSpaceLines(q.marks)}</div>`;
  }

  return `<div class="question">
    <div class="q-head">
      <span class="q-no">Q${n}.</span>
      ${typeNote}
    </div>
    <p class="q-text">${escapeHtml(q.question)}</p>
    ${body}
  </div>`;
}

function renderAnswerKey(q: QuizQuestion, n: number): string {
  const marks = q.marks != null ? ` [${q.marks}m]` : "";
  let ans = escapeHtml(q.correctAnswer);
  if (q.type === "mcq" && q.options?.length) {
    const idx = q.options.findIndex(
      (o) => o.trim() === q.correctAnswer.trim(),
    );
    if (idx >= 0) {
      ans = `${optionLetter(idx)}) ${escapeHtml(q.correctAnswer)}`;
    }
  }
  return `<div class="key-row">
    <strong>Q${n}${marks}:</strong>
    <span class="key-ans">${ans}</span>
    <div class="key-exp">${escapeHtml(q.explanation)}</div>
  </div>`;
}

const EXAM_STYLES = `
    * { box-sizing: border-box; }
    html {
      height: auto;
      min-height: 0;
      overflow-x: hidden;
    }
    body {
      font-family: "Times New Roman", Times, Georgia, serif;
      font-size: 12pt;
      line-height: 1.5;
      color: #111;
      max-width: 210mm;
      margin: 0 auto;
      padding: 14mm 16mm 20mm;
      background: #fff;
      height: auto;
      min-height: 0;
      overflow-x: hidden;
    }
    @media print {
      body { padding: 12mm; }
      .page-break { break-before: page; page-break-before: always; }
      .no-print { display: none !important; }
    }
    .exam-header {
      text-align: center;
      border: 2px solid #000;
      padding: 14px 18px;
      margin-bottom: 18px;
    }
    .exam-header h1 {
      margin: 0 0 6px;
      font-size: 15pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .exam-header .sub {
      font-size: 10.5pt;
      color: #333;
      margin: 4px 0;
    }
    .meta-row {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 8px;
      margin: 14px 0 18px;
      font-size: 11pt;
      border-bottom: 1px solid #000;
      padding-bottom: 8px;
    }
    .instructions {
      background: #f7f7f7;
      border: 1px solid #ccc;
      padding: 10px 12px;
      margin-bottom: 20px;
      font-size: 10.5pt;
    }
    .instructions strong { display: block; margin-bottom: 6px; }
    .instructions ul { margin: 0; padding-left: 18px; }
    .question {
      margin-bottom: 22px;
      break-inside: avoid;
    }
    .q-head {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 8px 12px;
      margin-bottom: 6px;
    }
    .q-no { font-weight: 700; font-size: 12pt; }
    .q-type { font-size: 9.5pt; font-style: italic; color: #444; }
    .q-text { margin: 0 0 10px; text-align: justify; }
    ol.options {
      margin: 0 0 0 0;
      padding-left: 22px;
      list-style-type: upper-alpha;
    }
    ol.options li { margin: 6px 0; padding-left: 6px; }
    .theory-note { font-size: 10pt; font-style: italic; margin: 0 0 8px; color: #333; }
    .answer-box {
      border: 1px solid #333;
      min-height: 120px;
      padding: 8px 10px;
      background: #fafafa;
    }
    .ruled-line {
      border-bottom: 1px solid #bbb;
      height: 1.35em;
      margin: 0;
    }
    .footer-note {
      margin-top: 28px;
      font-size: 9pt;
      color: #666;
      text-align: center;
      border-top: 1px solid #ccc;
      padding-top: 10px;
    }
    .key-cover {
      text-align: center;
      border: 2px solid #000;
      padding: 16px 18px;
      margin-bottom: 24px;
    }
    .key-cover h1 {
      margin: 0 0 8px;
      font-size: 14pt;
      font-weight: 700;
    }
    .key-cover .key-sub {
      margin: 0;
      font-size: 10.5pt;
      color: #333;
    }
    .key-section { margin-top: 8px; }
    .key-section h2 {
      font-size: 13pt;
      border-bottom: 2px solid #000;
      padding-bottom: 6px;
      margin-bottom: 14px;
    }
    .key-row {
      margin-bottom: 16px;
      break-inside: avoid;
    }
    .key-ans { display: block; margin: 4px 0 6px 12px; font-weight: 600; }
    .key-exp {
      margin-left: 12px;
      font-size: 10.5pt;
      color: #222;
      border-left: 3px solid #ccc;
      padding-left: 10px;
    }
    .print-hint {
      font-size: 9pt;
      color: #555;
      margin-bottom: 16px;
      padding: 8px;
      background: #fffbeb;
      border: 1px solid #e5d28a;
    }
`;

function wrapHtmlDocument(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <style>${EXAM_STYLES}</style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
}

/** Student question paper only (no answer key) — for PDF part 1. */
export function buildExamPaperStudentHtml(quiz: SavedQuiz): string {
  const source = quiz.sourceFilename
    ? escapeHtml(quiz.sourceFilename)
    : "—";
  const date = new Date().toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const questionsHtml = quiz.questions
    .map((q, i) => renderQuestion(q, i + 1, quiz))
    .join("");

  const body = `
  <p class="print-hint no-print"><strong>Tip:</strong> Open in Chrome/Edge → Print → Save as PDF if needed.</p>

  <header class="exam-header">
    <h1>Question paper</h1>
    <p class="sub"><strong>Subject / Paper:</strong> ${escapeHtml(quiz.title)}</p>
    <p class="sub"><strong>Time:</strong> _______</p>
  </header>

  <div class="meta-row">
    <span><strong>Name:</strong> ___________________________</span>
    <span><strong>Roll No.:</strong> _______________</span>
    <span><strong>Date:</strong> ${escapeHtml(date)}</span>
  </div>

  <div class="instructions">
    <strong>General instructions</strong>
    <ul>
      <li>Read all questions carefully before answering.</li>
      <li>All questions are compulsory unless stated otherwise.</li>
      ${
        quiz.settings.quizFormat === "mcq"
          ? "<li>Each MCQ has one correct option; write the letter (A/B/C/D) in the margin or on the answer sheet as directed by the invigilator.</li>"
          : quiz.settings.quizFormat === "theoretical"
            ? "<li>Answer theoretical questions in complete sentences; use bullet points only where appropriate.</li>"
            : "<li>For multiple-choice items, indicate the correct option clearly. For descriptive questions, write in the space provided.</li>"
      }
    </ul>
  </div>

  <section class="student-paper">
    ${questionsHtml}
  </section>

  <p class="footer-note">— End of question paper —<br /><small>Source material: ${source} · Generated with QuizForge AI</small></p>
`;

  return wrapHtmlDocument(`${quiz.title} — Question paper`, body);
}

/** Answer key only — for PDF part 2 (starts on a new page). */
export function buildExamPaperAnswerKeyHtml(quiz: SavedQuiz): string {
  const keyHtml = quiz.questions
    .map((q, i) => renderAnswerKey(q, i + 1))
    .join("");

  const body = `
  <div class="key-cover">
    <h1>Answer key &amp; marking notes</h1>
    <p class="key-sub"><strong>For examiner only</strong> — do not distribute with the question paper<br />
    ${escapeHtml(quiz.title)}</p>
  </div>
  <div class="key-section">
    ${keyHtml}
  </div>
`;

  return wrapHtmlDocument(`${quiz.title} — Answer key`, body);
}

/** Full HTML file: student paper + answer key (print uses page break before key). */
export function buildExamPaperHtml(quiz: SavedQuiz): string {
  const keyHtml = quiz.questions
    .map((q, i) => renderAnswerKey(q, i + 1))
    .join("");

  const source = quiz.sourceFilename
    ? escapeHtml(quiz.sourceFilename)
    : "—";
  const date = new Date().toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const questionsHtml = quiz.questions
    .map((q, i) => renderQuestion(q, i + 1, quiz))
    .join("");

  const body = `
  <p class="print-hint no-print"><strong>Tip:</strong> Open this file in Chrome/Edge → Print → Save as PDF. Answer key starts on a new page when printing.</p>

  <header class="exam-header">
    <h1>Question paper</h1>
    <p class="sub"><strong>Subject / Paper:</strong> ${escapeHtml(quiz.title)}</p>
    <p class="sub"><strong>Time:</strong> _______</p>
  </header>

  <div class="meta-row">
    <span><strong>Name:</strong> ___________________________</span>
    <span><strong>Roll No.:</strong> _______________</span>
    <span><strong>Date:</strong> ${escapeHtml(date)}</span>
  </div>

  <div class="instructions">
    <strong>General instructions</strong>
    <ul>
      <li>Read all questions carefully before answering.</li>
      <li>All questions are compulsory unless stated otherwise.</li>
      ${
        quiz.settings.quizFormat === "mcq"
          ? "<li>Each MCQ has one correct option; write the letter (A/B/C/D) in the margin or on the answer sheet as directed by the invigilator.</li>"
          : quiz.settings.quizFormat === "theoretical"
            ? "<li>Answer theoretical questions in complete sentences; use bullet points only where appropriate.</li>"
            : "<li>For multiple-choice items, indicate the correct option clearly. For descriptive questions, write in the space provided.</li>"
      }
    </ul>
  </div>

  <section class="student-paper">
    ${questionsHtml}
  </section>

  <p class="footer-note">— End of question paper —<br /><small>Source material: ${source} · Generated with QuizForge AI</small></p>

  <div class="page-break key-section">
    <h2>Answer key &amp; marking notes <span style="font-size:10pt;font-weight:400">(for examiner — do not distribute with student paper)</span></h2>
    ${keyHtml}
  </div>
`;

  return wrapHtmlDocument(`${quiz.title} — Question paper`, body);
}

export function downloadExamPaperHtml(quiz: SavedQuiz): void {
  const html = buildExamPaperHtml(quiz);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const safe =
    quiz.title
      .replace(/[^\w\s-]/g, "")
      .trim()
      .slice(0, 40)
      .replace(/\s+/g, "-") || "exam";
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${safe}-question-paper.html`;
  a.click();
  URL.revokeObjectURL(a.href);
}
