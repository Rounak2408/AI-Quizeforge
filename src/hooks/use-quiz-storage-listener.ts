"use client";

import { useEffect } from "react";
import { QUIZ_STORAGE_CHANGE_EVENT } from "@/lib/constants";

export function useQuizStorageChangeListener(onChange: () => void) {
  useEffect(() => {
    const fn = () => onChange();
    window.addEventListener(QUIZ_STORAGE_CHANGE_EVENT, fn);
    return () => window.removeEventListener(QUIZ_STORAGE_CHANGE_EVENT, fn);
  }, [onChange]);
}
