"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Menu, Sparkles } from "lucide-react";
import { APP_NAME } from "@/lib/constants";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from "./theme-toggle";

const anchorLinks = [
  { href: "/#features", label: "Features" },
  { href: "/#how", label: "How it works" },
  { href: "/#demo", label: "Demo" },
] as const;

export function MarketingNav() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-50 border-b border-border/50 bg-background/70 pt-[env(safe-area-inset-top,0px)] backdrop-blur-xl"
    >
      <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-2 font-heading text-base font-semibold tracking-tight sm:text-lg"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/20 transition group-hover:bg-primary/20">
            <Sparkles className="size-4" />
          </span>
          <span className="truncate">{APP_NAME}</span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex lg:gap-8">
          {anchorLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="transition-colors hover:text-foreground"
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <ThemeToggle />
          <div className="hidden items-center gap-2 md:flex">
            <Button variant="ghost" asChild className="rounded-xl">
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild className="rounded-xl shadow-md shadow-primary/20">
              <Link href="/dashboard">Open app</Link>
            </Button>
          </div>
          <Sheet>
            <SheetTrigger
              className={cn(
                buttonVariants({ variant: "ghost", size: "icon-lg" }),
                "rounded-xl md:hidden",
              )}
              aria-label="Open menu"
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent
              side="right"
              className="flex w-[min(100%,20rem)] flex-col gap-4 pt-[max(1rem,env(safe-area-inset-top))]"
            >
              <SheetHeader className="text-left">
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1">
                {anchorLinks.map(({ href, label }) => (
                  <Link
                    key={href}
                    href={href}
                    className="rounded-xl px-3 py-3 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
                  >
                    {label}
                  </Link>
                ))}
              </nav>
              <div className="mt-auto flex flex-col gap-2 border-t border-border/60 pt-4">
                <Button variant="outline" asChild className="w-full rounded-xl">
                  <Link href="/login">Sign in</Link>
                </Button>
                <Button asChild className="w-full rounded-xl">
                  <Link href="/dashboard">Open app</Link>
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </motion.header>
  );
}
