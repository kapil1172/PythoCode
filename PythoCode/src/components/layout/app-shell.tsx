import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import {
  BookOpenCheck,
  Braces,
  Code2,
  FolderCode,
  Home,
  LineChart,
  Moon,
  Settings,
  Sun,
  Target,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SettingsDialog } from "./settings-dialog";
import { totalXp } from "@/lib/progress/rules";
import { isDarkTheme, pairedTheme } from "@/lib/progress/types";
import { useProgress } from "@/components/learning/progress-provider";
import { pythonExecutionService } from "@/lib/python/execution-service";

const NAV_ITEMS = [
  { to: "/", label: "Home", icon: Home, mobile: true },
  { to: "/learn", label: "Learn", icon: Braces, mobile: true },
  { to: "/code", label: "Code", icon: Code2, mobile: true },
  { to: "/practice", label: "Practice", icon: Target, mobile: true },
  { to: "/review", label: "Review", icon: BookOpenCheck, mobile: false },
  { to: "/projects", label: "Projects", icon: FolderCode, mobile: true },
  { to: "/progress", label: "Progress", icon: LineChart, mobile: true },
  { to: "/profile", label: "Profile", icon: User, mobile: false },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const { state, loaded, setTheme } = useProgress();
  const location = useLocation();
  const [settingsOpen, setSettingsOpen] = useState(false);
  useEffect(() => {
    pythonExecutionService.prepare();
    if (import.meta.env.PROD) void navigator.serviceWorker?.register("/sw.js");
  }, []);
  useEffect(() => {
    const openSettings = () => setSettingsOpen(true);
    window.addEventListener("pypath:open-settings", openSettings);
    return () => window.removeEventListener("pypath:open-settings", openSettings);
  }, []);
  const nextTheme = pairedTheme(state.theme);
  const xp = totalXp(state);

  const nav = (mobile = false) => (
    <nav aria-label="Main navigation" className={mobile ? "grid grid-cols-6" : "space-y-1"}>
      {NAV_ITEMS.filter((item) => !mobile || item.mobile).map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          preload="intent"
          activeOptions={{ exact: to === "/" }}
          className={
            mobile
              ? "flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[0.65rem] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              : "flex items-center gap-3 rounded-xl px-3 py-3 text-base font-extrabold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          }
          activeProps={{ className: "bg-accent text-accent-foreground" }}
        >
          <Icon className="size-4" aria-hidden="true" />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );

  // The first-run welcome owns the whole viewport until onboarding finishes.
  if (location.pathname === "/" && !(loaded && state.welcome?.completed)) return <>{children}</>;

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col overflow-y-auto border-r bg-card px-4 py-5 lg:flex">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-xl px-2 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary font-mono text-sm font-bold text-primary-foreground">
            &gt;_
          </span>
          <span className="text-lg font-semibold tracking-tight">PythoCode</span>
        </Link>
        <div className="mt-8">{nav()}</div>
        <Link to="/profile" className="game-card lift mt-6 flex items-center gap-3 p-3">
          <span className="avatar size-11 text-lg">
            {(state.name || "P").charAt(0).toUpperCase()}
          </span>
          <span className="min-w-0">
            <span className="display block truncate">{state.name || "Your profile"}</span>
            <span className="block text-xs font-bold text-muted-foreground">
              Level {Math.floor(xp / 100) + 1} · <span className="flame">🔥</span>{" "}
              {state.streak.current}
            </span>
          </span>
        </Link>
        <div className="mt-auto space-y-2 border-t pt-4">
          <Button
            variant="ghost"
            className="w-full justify-start"
            onClick={() => setTheme(nextTheme)}
            aria-label={isDarkTheme(state.theme) ? "Switch to light mode" : "Switch to dark mode"}
          >
            {isDarkTheme(state.theme) ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
            <span>{isDarkTheme(state.theme) ? "Light mode" : "Dark mode"}</span>
          </Button>
          <Button
            variant="ghost"
            className="w-full justify-start"
            onClick={() => setSettingsOpen(true)}
          >
            <Settings aria-hidden="true" />
            Settings
          </Button>
        </div>
      </aside>
      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b bg-background/95 px-4 py-3 backdrop-blur lg:hidden">
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <span className="flex size-8 items-center justify-center rounded-xl bg-primary font-mono text-xs text-primary-foreground">
              &gt;_
            </span>
            PythoCode
          </Link>
          <div className="flex items-center gap-1">
            <Button asChild variant="ghost" size="icon-sm"><Link to="/review" aria-label="Review"><BookOpenCheck aria-hidden="true" /></Link></Button>
            <Button asChild variant="ghost" size="icon-sm"><Link to="/profile" aria-label="Profile and course"><User aria-hidden="true" /></Link></Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setTheme(nextTheme)}
              aria-label={isDarkTheme(state.theme) ? "Switch to light mode" : "Switch to dark mode"}
            >
              {isDarkTheme(state.theme) ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setSettingsOpen(true)}
              aria-label="Open settings"
            >
              <Settings aria-hidden="true" />
            </Button>
          </div>
        </header>
        <main className="page-enter">{children}</main>
        <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
          {nav(true)}
        </div>
      </div>
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </div>
  );
}
