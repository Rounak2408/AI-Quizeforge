import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { buildFlashcardsPrompt, truncateForModel } from "@/lib/ai/prompts";
import { generateLlmJson } from "@/lib/ai/llm";
import { APIError } from "openai";

export const runtime = "nodejs";

const bodySchema = z.object({
  text: z.string().min(40),
  count: z.coerce.number().int().min(5).max(50).optional().default(12),
});

const cardSchema = z.object({
  cards: z.array(
    z.object({
      front: z.string(),
      back: z.string(),
      topic: z.string().optional(),
    }),
  ),
});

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
      return NextResponse.json({ error: "Invalid body" }, { status: 400 });
    }

    const prompt = buildFlashcardsPrompt(
      truncateForModel(parsed.data.text.trim()),
      parsed.data.count,
    );
    const raw = await generateLlmJson(
      "Return only JSON as specified. No markdown.",
      prompt,
      0.35,
    );

    const data = JSON.parse(stripJsonFence(raw));
    const validated = cardSchema.safeParse(data);
    if (!validated.success) {
      return NextResponse.json({ error: "Invalid card shape" }, { status: 502 });
    }

    const cards = validated.data.cards.map((c, i) => ({
      id: `fc-${i + 1}-${crypto.randomUUID().slice(0, 6)}`,
      front: c.front.trim(),
      back: c.back.trim(),
      topic: c.topic?.trim(),
    }));

    return NextResponse.json({ cards });
  } catch (e) {
    if (e instanceof APIError) {
      return NextResponse.json(
        { error: e.message || "LLM request failed." },
        { status: e.status && e.status >= 400 ? e.status : 502 },
      );
    }
    const msg = e instanceof Error ? e.message : "";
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
      { error: "Failed to generate flashcards." },
      { status: 500 },
    );
  }
}
