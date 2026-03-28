"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Sparkles } from "lucide-react";
import { APP_NAME } from "@/lib/constants";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from "./theme-toggle";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/history", label: "History" },
  { href: "/flashcards", label: "Flashcards" },
  { href: "/login", label: "Account" },
];

export function AppHeaderMobile() {
  const pathname = usePathname();

  return (
    <header className="flex min-h-14 items-center justify-between border-b border-border/60 bg-background/80 px-4 pt-[env(safe-area-inset-top,0px)] backdrop-blur-xl md:hidden">
      <Link href="/dashboard" className="flex items-center gap-2 font-heading font-semibold">
        <span className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
          <Sparkles className="size-3.5" />
        </span>
        <span className="truncate text-sm">{APP_NAME}</span>
      </Link>
      <div className="flex items-center gap-1">
        <ThemeToggle />
        <Sheet>
          <SheetTrigger
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon-lg" }),
              "rounded-xl",
            )}
          >
            <Menu className="size-5" />
          </SheetTrigger>
          <SheetContent
            side="right"
            className="flex w-[min(100%,280px)] flex-col pb-[env(safe-area-inset-bottom,0px)] pt-[max(0.5rem,env(safe-area-inset-top))]"
          >
            <SheetHeader>
              <SheetTitle>Navigate</SheetTitle>
            </SheetHeader>
            <nav className="mt-8 flex flex-col gap-1">
              {links.map(({ href, label }) => {
                const active =
                  pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      "rounded-xl px-3 py-3 text-sm font-medium",
                      active
                        ? "bg-primary/12 text-primary"
                        : "text-muted-foreground hover:bg-muted",
                    )}
                  >
                    {label}
                  </Link>
                );
              })}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
