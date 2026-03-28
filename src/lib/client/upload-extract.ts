"use client";

import type { TextExtractionSource } from "@/types/quiz";

export interface ExtractResponse {
  text: string;
  filename: string;
  charCount: number;
  pages: number;
  extractionSource?: TextExtractionSource;
}

export function uploadPdfExtract(
  file: File,
  onProgress: (ratio: number) => void,
): Promise<ExtractResponse> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/extract");
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && e.total > 0) {
        onProgress(e.loaded / e.total);
      }
    };
    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText) as ExtractResponse & {
          error?: string;
        };
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve({
            text: json.text,
            filename: json.filename,
            charCount: json.charCount,
            pages: json.pages,
            extractionSource: json.extractionSource,
          });
        } else {
          reject(new Error(json.error || "Upload failed"));
        }
      } catch {
        reject(new Error("Could not read server response"));
      }
    };
    xhr.onerror = () => reject(new Error("Network error"));
    const fd = new FormData();
    fd.append("file", file);
    xhr.send(fd);
  });
}
