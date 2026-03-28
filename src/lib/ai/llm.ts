import OpenAI from "openai";

export type LlmProvider = "groq" | "openrouter";

/**
 * Developer-friendly free tiers:
 * - Groq: https://console.groq.com (OpenAI-compatible base URL)
 * - OpenRouter: https://openrouter.ai (many free models)
 *
 * Precedence:
 * 1. AI_PROVIDER=groq|openrouter (requires matching key)
 * 2. GROQ_API_KEY
 * 3. OPENROUTER_API_KEY
 */
export function resolveLlmProvider(): LlmProvider {
  const want = process.env.AI_PROVIDER?.trim().toLowerCase();
  const hasGroq = Boolean(process.env.GROQ_API_KEY?.trim());
  const hasOpenRouter = Boolean(process.env.OPENROUTER_API_KEY?.trim());

  if (want === "openrouter") {
    if (!hasOpenRouter) {
      throw new Error("AI_PROVIDER=openrouter but OPENROUTER_API_KEY is missing.");
    }
    return "openrouter";
  }
  if (want === "groq") {
    if (!hasGroq) {
      throw new Error("AI_PROVIDER=groq but GROQ_API_KEY is missing.");
    }
    return "groq";
  }
  if (hasGroq) return "groq";
  if (hasOpenRouter) return "openrouter";
  throw new Error(
    "Set GROQ_API_KEY or OPENROUTER_API_KEY in .env.local (see README).",
  );
}

function createChatClient(): OpenAI {
  const provider = resolveLlmProvider();
  if (provider === "groq") {
    return new OpenAI({
      apiKey: process.env.GROQ_API_KEY!,
      baseURL: "https://api.groq.com/openai/v1",
    });
  }
  return new OpenAI({
    apiKey: process.env.OPENROUTER_API_KEY!,
    baseURL: "https://openrouter.ai/api/v1",
    defaultHeaders: {
      "HTTP-Referer":
        process.env.OPENROUTER_HTTP_REFERER?.trim() || "http://localhost:3000",
      "X-Title": process.env.OPENROUTER_APP_TITLE?.trim() || "QuizForge AI",
    },
  });
}

function chatModelId(): string {
  const provider = resolveLlmProvider();
  if (provider === "groq") {
    return process.env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile";
  }
  return (
    process.env.OPENROUTER_MODEL?.trim() ||
    "meta-llama/llama-3.1-8b-instruct:free"
  );
}

/** JSON object response (quiz, flashcards). */
export async function generateLlmJson(
  systemPrompt: string,
  userPrompt: string,
  temperature: number,
): Promise<string> {
  const client = createChatClient();
  const completion = await client.chat.completions.create({
    model: chatModelId(),
    temperature,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  });
  const raw = completion.choices[0]?.message?.content;
  if (!raw?.trim()) throw new Error("Empty response from AI model.");
  return raw;
}

/** Plain text (summary). */
export async function generateLlmText(
  systemPrompt: string,
  userPrompt: string,
  temperature: number,
): Promise<string> {
  const client = createChatClient();
  const completion = await client.chat.completions.create({
    model: chatModelId(),
    temperature,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  });
  const raw = completion.choices[0]?.message?.content?.trim();
  if (!raw) throw new Error("Empty summary from model.");
  return raw;
}
