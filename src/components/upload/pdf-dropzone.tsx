"use client";

import { useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileUp, Loader2, FileText } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { MAX_PDF_BYTES, MIN_TEXT_CHARS_FOR_QUIZ } from "@/lib/constants";
import { Progress } from "@/components/ui/progress";
import { uploadPdfExtract } from "@/lib/client/upload-extract";
import type { ExtractSession } from "@/types/quiz";
import {
  saveExtractSession,
} from "@/lib/client/storage";

type Props = {
  onSessionReady: (session: ExtractSession) => void;
  className?: string;
};

export function PdfDropzone({ onSessionReady, className }: Props) {
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const resetPreview = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setFileName(null);
  };

  const handleFile = useCallback(
    async (file: File | undefined | null) => {
      if (!file) return;
      if (!file.name.toLowerCase().endsWith(".pdf")) {
        toast.error("Please upload a PDF file.");
        return;
      }
      if (file.type && file.type !== "application/pdf") {
        toast.error("Invalid file type. PDF only.");
        return;
      }
      if (file.size > MAX_PDF_BYTES) {
        toast.error(
          `File is too large (max ${Math.round(MAX_PDF_BYTES / (1024 * 1024))} MB).`,
        );
        return;
      }

      resetPreview();
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setFileName(file.name);
      setBusy(true);
      setProgress(0);

      try {
        const res = await uploadPdfExtract(file, setProgress);
        const id = crypto.randomUUID();
        const session: ExtractSession = {
          id,
          text: res.text,
          filename: res.filename,
          charCount: res.charCount,
          extractedAt: new Date().toISOString(),
          extractionSource: res.extractionSource,
        };
        saveExtractSession(session);
        sessionStorage.setItem("quizforge-last-session", id);
        toast.success("PDF ready — text extracted.");
        if (res.extractionSource === "ocr-space") {
          toast.message("Scanned PDF: text recovered with OCR.Space.");
        }
        if (res.charCount < MIN_TEXT_CHARS_FOR_QUIZ) {
          toast.warning(
            "Bahut kam text mila — PDF scanned lag raha hai. Quiz ke liye text-based PDF ya OCR wala file chahiye.",
            { duration: 8000 },
          );
        }
        onSessionReady(session);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Extraction failed");
        resetPreview();
      } finally {
        setBusy(false);
        setProgress(0);
      }
    },
    [onSessionReady],
  );

  return (
    <div className={cn("w-full min-w-0 max-w-full space-y-4", className)}>
      <motion.div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          const f = e.dataTransfer.files[0];
          void handleFile(f);
        }}
        className={cn(
          "glass-panel relative w-full min-w-0 max-w-full overflow-hidden border-2 border-dashed transition-colors",
          drag ? "border-primary/60 bg-primary/5" : "border-border/70",
          busy && "pointer-events-none opacity-90",
        )}
      >
        <label className="flex w-full min-w-0 max-w-full cursor-pointer flex-col items-center justify-center gap-3 px-3 py-10 text-center sm:gap-4 sm:px-6 sm:py-14">
          <input
            type="file"
            accept="application/pdf,.pdf"
            className="sr-only"
            disabled={busy}
            onChange={(e) => void handleFile(e.target.files?.[0])}
          />
          <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/12 text-primary ring-1 ring-primary/20">
            {busy ? (
              <Loader2 className="size-7 animate-spin" />
            ) : (
              <FileUp className="size-7" />
            )}
          </span>
          <div className="w-full min-w-0 max-w-full space-y-2 px-1">
            <p className="font-heading text-lg font-semibold tracking-tight">
              Drop your PDF here
            </p>
            <p className="text-pretty text-sm text-muted-foreground">
              or tap this area to browse · PDF only · max{" "}
              {Math.round(MAX_PDF_BYTES / (1024 * 1024))} MB
            </p>
            <p className="mx-auto max-w-full text-pretty text-xs leading-relaxed text-muted-foreground">
              Book / notes: phone scanner se pages scan karke ek PDF banao, phir
              yahan upload karo. Text-based PDF sabse best; scanned files par OCR
              try karega.
            </p>
          </div>
          <span className="rounded-xl bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground">
            Choose PDF
          </span>
        </label>

        <AnimatePresence>
          {busy && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-x-0 bottom-0 border-t border-border/50 bg-background/80 px-6 py-4 backdrop-blur-md"
            >
              <div className="mb-2 flex items-center justify-between text-xs font-medium text-muted-foreground">
                <span>Uploading & extracting…</span>
                <span>{Math.round(progress * 100)}%</span>
              </div>
              <Progress value={progress * 100} className="h-1.5" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {previewUrl && fileName && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel w-full min-w-0 max-w-full overflow-hidden"
        >
          <div className="flex min-w-0 items-center gap-2 border-b border-border/60 px-4 py-3 text-sm font-medium">
            <FileText className="size-4 shrink-0 text-primary" />
            <span className="min-w-0 truncate">
              Preview · {fileName}
            </span>
          </div>
          <iframe
            title="PDF preview"
            src={previewUrl}
            className="h-[min(20rem,50dvh)] w-full min-h-[12rem] bg-muted/20 sm:h-[20rem]"
          />
        </motion.div>
      )}
    </div>
  );
}
