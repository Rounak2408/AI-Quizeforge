/**
 * OCR.Space free API — fallback for scanned PDFs / low text from pdf-parse.
 * @see https://ocr.space/ocrapi
 */
const OCR_ENDPOINT = "https://api.ocr.space/parse/image";

export type OcrSpaceResponse = {
  OCRExitCode: number;
  IsErroredOnProcessing?: boolean;
  ErrorMessage?: string | string[];
  ParsedResults?: Array<{ ParsedText?: string }>;
};

export function isOcrSpaceConfigured(): boolean {
  return Boolean(process.env.OCR_SPACE_API_KEY?.trim());
}

export async function extractTextWithOcrSpace(
  buffer: Buffer,
  filename: string,
): Promise<string> {
  const apiKey = process.env.OCR_SPACE_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("OCR_SPACE_API_KEY is not configured");
  }

  const form = new FormData();
  const uint8 = new Uint8Array(buffer);
  const blob = new Blob([uint8], { type: "application/pdf" });
  form.append("file", blob, filename || "document.pdf");
  form.append("apikey", apiKey);
  form.append("language", "eng");
  form.append("isOverlayRequired", "false");
  form.append("detectOrientation", "true");
  form.append("scale", "true");
  form.append("OCREngine", "2");

  const res = await fetch(OCR_ENDPOINT, {
    method: "POST",
    body: form,
  });

  const data = (await res.json()) as OcrSpaceResponse;

  if (!res.ok) {
    throw new Error(`OCR.Space HTTP ${res.status}`);
  }

  if (data.IsErroredOnProcessing || data.OCRExitCode !== 1) {
    const msg = Array.isArray(data.ErrorMessage)
      ? data.ErrorMessage.join(", ")
      : data.ErrorMessage || `OCR exit code ${data.OCRExitCode}`;
    throw new Error(msg);
  }

  const parts =
    data.ParsedResults?.map((r) => r.ParsedText?.trim()).filter(Boolean) ?? [];
  return parts.join("\n\n").replace(/\u0000/g, "").trim();
}
