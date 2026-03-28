"use client";

import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "./theme-provider";
import { FirebaseAuthProvider } from "./firebase-auth-provider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <FirebaseAuthProvider>
        <TooltipProvider delay={220}>
          {children}
          <Toaster richColors position="top-center" />
        </TooltipProvider>
      </FirebaseAuthProvider>
    </ThemeProvider>
  );
}
