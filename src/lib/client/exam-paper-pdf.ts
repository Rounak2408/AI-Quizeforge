"use client";

import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import type { SavedQuiz } from "@/types/quiz";
import {
  buildExamPaperAnswerKeyHtml,
  buildExamPaperStudentHtml,
} from "./exam-paper-html";

function safeFilename(title: string): string {
  return (
    title
      .replace(/[^\w\s-]/g, "")
      .trim()
      .slice(0, 40)
      .replace(/\s+/g, "-") || "exam"
  );
}

async function captureHtmlToCanvas(html: string): Promise<HTMLCanvasElement> {
  const iframe = document.createElement("iframe");
  /** ~A4 width at 96dpi; short height first so scrollHeight = real content (not iframe stretch). */
  iframe.setAttribute(
    "style",
    "position:fixed;left:-15000px;top:0;width:816px;height:320px;border:0;overflow:hidden",
  );
  iframe.setAttribute("aria-hidden", "true");
  document.body.appendChild(iframe);
  const idoc = iframe.contentDocument;
  if (!idoc) {
    document.body.removeChild(iframe);
    throw new Error("iframe document unavailable");
  }
  idoc.open();
  idoc.write(html);
  idoc.close();

  if (!idoc.body) {
    document.body.removeChild(iframe);
    throw new Error("Exam document not ready");
  }

  idoc.querySelectorAll(".no-print").forEach((el) => el.remove());

  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  await new Promise((r) => setTimeout(r, 80));

  const measureH = () =>
    Math.ceil(
      Math.max(
        idoc.body.scrollHeight,
        idoc.documentElement.scrollHeight,
        idoc.body.offsetHeight,
      ),
    );
  const measureW = () =>
    Math.ceil(
      Math.max(idoc.body.scrollWidth, idoc.documentElement.scrollWidth, 800),
    );

  let contentH = measureH();
  let contentW = measureW();
  iframe.style.height = `${contentH + 32}px`;
  iframe.style.overflow = "visible";

  await new Promise((r) => requestAnimationFrame(r));
  await new Promise((r) => setTimeout(r, 120));
  contentH = measureH();
  contentW = measureW();
  iframe.style.height = `${contentH + 32}px`;

  let canvas: HTMLCanvasElement | undefined;
  try {
    canvas = await html2canvas(idoc.body, {
      scale: 1.45,
      useCORS: true,
      logging: false,
      backgroundColor: "#ffffff",
      windowWidth: contentW,
      windowHeight: contentH + 32,
    });
  } finally {
    document.body.removeChild(iframe);
  }

  if (!canvas) {
    throw new Error("Could not capture exam layout");
  }
  return canvas;
}

/** Draw one tall canvas onto the PDF across as many A4 pages as needed. */
function addCanvasToPdf(pdf: jsPDF, canvas: HTMLCanvasElement): void {
  const imgData = canvas.toDataURL("image/jpeg", 0.88);
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const imgW = pageW;
  const imgH = (canvas.height * imgW) / canvas.width;

  let heightLeft = imgH;
  let y = 0;

  pdf.addImage(imgData, "JPEG", 0, y, imgW, imgH);
  heightLeft -= pageH;

  while (heightLeft > 1) {
    y = -(imgH - heightLeft);
    pdf.addPage();
    pdf.addImage(imgData, "JPEG", 0, y, imgW, imgH);
    heightLeft -= pageH;
  }
}

/**
 * Student paper first, then answer key always begins on a fresh PDF page.
 */
export async function downloadExamPaperPdf(quiz: SavedQuiz): Promise<void> {
  const pdf = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();

  const studentCanvas = await captureHtmlToCanvas(
    buildExamPaperStudentHtml(quiz),
  );
  addCanvasToPdf(pdf, studentCanvas);

  pdf.addPage();
  const keyCanvas = await captureHtmlToCanvas(
    buildExamPaperAnswerKeyHtml(quiz),
  );
  addCanvasToPdf(pdf, keyCanvas);

  const totalPages = pdf.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    pdf.setPage(i);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(85, 85, 85);
    pdf.text(`Page ${i} of ${totalPages}`, pageW / 2, pageH - 5, {
      align: "center",
    });
  }

  pdf.save(`${safeFilename(quiz.title)}-question-paper.pdf`);
}
