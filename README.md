# QuizForge AI

Production-style **Next.js 14 (App Router)** app: upload PDFs, extract text (**pdf-parse** + optional **OCR.Space**), generate quizzes via **Groq** or **OpenRouter** (OpenAI-compatible APIs), take quizzes, and review results. UI uses **Tailwind CSS v4**, **shadcn/ui**, and **Framer Motion**.

## Stack

| Layer | Choice |
|--------|--------|
| Framework | Next.js 14, React 18, TypeScript |
| Styling | Tailwind CSS v4, shadcn/ui (Base UI), Framer Motion, Lucide |
| PDF | `pdf-parse` (v2 / `PDFParse`) + OCR.Space fallback |
| LLM | **Groq** or **OpenRouter** (`openai` SDK + custom `baseURL`) |
| Validation | Zod |

## Modular layout

```
src/
├── app/                    # App Router routes + API
│   ├── api/extract         # PDF → text (+ OCR fallback)
│   ├── api/generate-quiz, summary, flashcards
│   ├── (marketing)/        # Landing, auth UI
│   └── (app)/              # Dashboard, quiz, results (dynamic)
├── components/             # Feature + UI components
├── hooks/
├── lib/
│   ├── ai/                 # llm.ts, prompts, quiz-schema
│   ├── ocr/ocr-space.ts    # OCR.Space client
│   ├── pdf/extract-pdf-text.ts
│   └── client/             # Browser storage, upload, quotas
├── types/
└── utils/
```

## Environment (`.env.local`)

Copy `.env.example` → `.env.local`.

**LLM — set at least one:**

| Variable | Notes |
|----------|--------|
| `GROQ_API_KEY` | [console.groq.com](https://console.groq.com/keys) — fast free tier |
| `OPENROUTER_API_KEY` | [openrouter.ai](https://openrouter.ai/keys) — many free models |

Optional: `AI_PROVIDER=groq` or `openrouter` to force. If both keys exist, **Groq is used first**.

Optional models:

- `GROQ_MODEL` — default `llama-3.3-70b-versatile` (JSON mode)
- `OPENROUTER_MODEL` — default `meta-llama/llama-3.1-8b-instruct:free`

OpenRouter headers (recommended):

- `OPENROUTER_HTTP_REFERER`
- `OPENROUTER_APP_TITLE`

**OCR (optional, scanned PDFs):**

- `OCR_SPACE_API_KEY` — [OCR.Space free key](https://ocr.space/ocrapi/freekey)  
  When pdf-parse returns fewer than **~280 characters**, the server calls OCR.Space if this key is set.

## Commands

```bash
cd quizforge-ai
npm install
npm run dev          # http://localhost:3000
npm run typecheck    # tsc --noEmit (run in CI)
npm run build
npm start
```

If `next build` runs out of memory, try:

```bash
set NODE_OPTIONS=--max-old-space-size=8192
npm run build
```

(Use `export` on macOS/Linux.)

## API overview

| Route | Role |
|-------|------|
| `POST /api/extract` | `multipart/form-data` field `file` → `{ text, filename, charCount, pages, extractionSource }` |
| `POST /api/generate-quiz` | JSON body with `text`, `numQuestions`, `difficulty`, `questionType`, optional `topicFocus` |
| `POST /api/summary` | `{ text }` |
| `POST /api/flashcards` | `{ text, count? }` |

## Features

- Drag-and-drop PDF upload with progress
- Text extraction + OCR fallback badge in UI when `extractionSource === "ocr-space"`
- Quiz generation, study/exam mode, timer, question palette
- Results: score, review, explanations, retry wrong, JSON download
- Local-first quiz history + optional daily AI use counter (see `lib/client/daily-ai-quota.ts`)

## Notes

- **Free tiers** still have rate limits; errors surface in toasts via `userFacingApiError`.
- Some OpenRouter free models may not support `response_format: json_object` — switch model or use Groq.
- OCR.Space free tier has file size limits (~1 MB); see their docs.
- Use **Next.js 14.2.18+** patched release if your security scanner flags older 14.2.x.
