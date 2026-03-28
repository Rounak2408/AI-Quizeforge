import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { buildSummaryPrompt, truncateForModel } from "@/lib/ai/prompts";
import { generateLlmText } from "@/lib/ai/llm";
import { APIError } from "openai";

export const runtime = "nodejs";

const bodySchema = z.object({
  text: z.string().min(40),
});

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid body" }, { status: 400 });
    }

    const prompt = buildSummaryPrompt(truncateForModel(parsed.data.text.trim()));
    const summary = await generateLlmText(
      "You write clear study summaries. Output plain text only, no markdown fences.",
      prompt,
      0.4,
    );

    return NextResponse.json({ summary });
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
      { error: "Could not generate summary." },
      { status: 500 },
    );
  }
}
