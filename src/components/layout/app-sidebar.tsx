"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  History,
  LayoutDashboard,
  Layers,
  LogIn,
  LogOut,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import { ThemeToggle } from "./theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useFirebaseUser } from "@/components/providers/firebase-auth-provider";
import { logoutFirebase } from "@/lib/firebase/auth-actions";
import { toast } from "sonner";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/history", label: "History", icon: History },
  { href: "/flashcards", label: "Flashcards", icon: Layers },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { user } = useFirebaseUser();

  async function onSignOut() {
    try {
      await logoutFirebase();
      toast.success("Signed out");
    } catch {
      toast.error("Could not sign out");
    }
  }

  return (
    <aside className="hidden w-64 shrink-0 border-r border-border/60 bg-sidebar/80 backdrop-blur-xl md:flex md:flex-col">
      <div className="flex h-16 items-center gap-2 px-5">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 font-heading text-lg font-semibold tracking-tight"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/20">
            <Sparkles className="size-4" />
          </span>
          <span className="truncate">{APP_NAME}</span>
        </Link>
      </div>
      <Separator />
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="flex flex-col gap-1">
          {links.map(({ href, label, icon: Icon }) => {
            const active =
              pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary/12 text-primary"
                    : "text-muted-foreground hover:bg-muted/80 hover:text-foreground",
                )}
              >
                <Icon className="size-4 shrink-0 opacity-80" />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-6 rounded-2xl border border-border/60 bg-card/50 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <BookOpen className="size-4 text-primary" />
            Study kit
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Upload a PDF, tune difficulty, then practice in Study or Exam mode.
          </p>
          <Badge variant="secondary" className="mt-3 rounded-lg text-[10px]">
            Local-first · Firebase sync when signed in
          </Badge>
        </div>
      </ScrollArea>
      <Separator />
      <div className="flex flex-col gap-2 p-3">
        <div className="flex items-center justify-between gap-2">
          <ThemeToggle />
          {user ? (
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted-foreground transition hover:bg-muted/80 hover:text-foreground"
            >
              <LogOut className="size-4" />
              Sign out
            </button>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted-foreground transition hover:bg-muted/80 hover:text-foreground"
            >
              <LogIn className="size-4" />
              Account
            </Link>
          )}
        </div>
        {user?.email ? (
          <p className="truncate px-1 text-xs text-muted-foreground" title={user.email}>
            {user.email}
          </p>
        ) : null}
      </div>
    </aside>
  );
}
