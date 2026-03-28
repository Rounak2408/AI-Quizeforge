import { extractTextWithOcrSpace, isOcrSpaceConfigured } from "@/lib/ocr/ocr-space";

/** If pdf-parse yields fewer characters than this, try OCR.Space when configured. */
export const OCR_FALLBACK_CHAR_THRESHOLD = 280;

export type PdfTextSource = "pdf-parse" | "ocr-space";

export type PdfExtractResult = {
  text: string;
  pages: number;
  source: PdfTextSource;
};

/**
 * Primary: pdf-parse (PDFParse). Fallback: OCR.Space for scanned / low-text PDFs.
 */
export async function extractPdfTextWithFallback(
  buffer: Buffer,
  filename: string,
): Promise<PdfExtractResult> {
  const { PDFParse } = await import("pdf-parse");
  const parser = new PDFParse({ data: buffer });
  const data = await parser.getText();
  await parser.destroy();

  let text = (data.text || "").replace(/\u0000/g, "").trim();
  const pages = data.total;
  let source: PdfTextSource = "pdf-parse";

  const shouldTryOcr =
    text.length < OCR_FALLBACK_CHAR_THRESHOLD && isOcrSpaceConfigured();

  if (shouldTryOcr) {
    try {
      const ocrText = await extractTextWithOcrSpace(buffer, filename);
      if (ocrText.length > text.length) {
        text = ocrText;
        source = "ocr-space";
      }
    } catch (e) {
      console.error("[extract] OCR.Space fallback failed:", e);
    }
  }

  return { text, pages, source };
}
