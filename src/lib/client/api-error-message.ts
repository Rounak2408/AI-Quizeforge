/**
 * Maps common LLM / OCR API errors to short, actionable toasts.
 */
export function userFacingApiError(message: string): string {
  const m = message.toLowerCase();
  if (
    message.includes("429") ||
    m.includes("quota") ||
    m.includes("rate limit") ||
    m.includes("too many requests")
  ) {
    return "Rate limit / quota — thodi der baad try karo; Groq ya OpenRouter dashboard par limits dekho.";
  }
  if (
    m.includes("401") ||
    m.includes("403") ||
    m.includes("invalid_api_key") ||
    m.includes("incorrect api key")
  ) {
    return "API key issue — .env.local mein GROQ_API_KEY ya OPENROUTER_API_KEY check karo, phir server restart.";
  }
  if (m.includes("json_object") || m.includes("response_format")) {
    return "Ye model JSON mode support nahi karta — GROQ_MODEL / OPENROUTER_MODEL change karo (README).";
  }
  if (m.includes("not found") && m.includes("model")) {
    return "Model ID galat — GROQ_MODEL ya OPENROUTER_MODEL README ke defaults se match karo.";
  }
  if (m.includes("ocr") && m.includes("api")) {
    return "OCR.Space key ya file limit check karo (free tier ~1 MB).";
  }
  return message;
}
