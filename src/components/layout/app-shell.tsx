import { AppSidebar } from "./app-sidebar";
import { AppHeaderMobile } from "./app-header-mobile";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[100dvh] bg-background">
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeaderMobile />
        <main className="min-h-0 min-w-0 flex-1 pb-[env(safe-area-inset-bottom,0px)]">
          {children}
        </main>
      </div>
    </div>
  );
}
