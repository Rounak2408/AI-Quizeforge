import { NextRequest, NextResponse } from "next/server";
import { MAX_PDF_BYTES } from "@/lib/constants";
import { extractPdfTextWithFallback } from "@/lib/pdf/extract-pdf-text";

export const runtime = "nodejs";

function isPdf(file: File): boolean {
  const name = file.name?.toLowerCase() ?? "";
  const type = file.type?.toLowerCase() ?? "";
  return type === "application/pdf" || name.endsWith(".pdf");
}

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const entry = form.get("file");
    if (!entry || !(entry instanceof File)) {
      return NextResponse.json(
        { error: "Missing PDF file under field \"file\"." },
        { status: 400 },
      );
    }
    if (!isPdf(entry)) {
      return NextResponse.json(
        { error: "Only PDF files are supported." },
        { status: 400 },
      );
    }
    if (entry.size > MAX_PDF_BYTES) {
      return NextResponse.json(
        {
          error: `File too large. Maximum size is ${Math.round(MAX_PDF_BYTES / (1024 * 1024))} MB.`,
        },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await entry.arrayBuffer());
    const filename = entry.name || "document.pdf";

    const { text, pages, source } = await extractPdfTextWithFallback(
      buffer,
      filename,
    );

    if (!text || text.length < 40) {
      return NextResponse.json(
        {
          error:
            "Could not extract enough text. Try a text-based PDF, add OCR_SPACE_API_KEY for scanned files, or use OCR elsewhere first.",
        },
        { status: 422 },
      );
    }

    return NextResponse.json({
      text,
      filename,
      charCount: text.length,
      pages,
      extractionSource: source,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to parse PDF. The file may be corrupted or protected." },
      { status: 500 },
    );
  }
}
