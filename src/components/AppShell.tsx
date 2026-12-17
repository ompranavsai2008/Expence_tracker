"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpenCheck,
  Briefcase,
  History,
  Home,
  Moon,
  Plus,
  ShieldCheck,
  Sun,
  Target,
  Trophy,
  User,
} from "lucide-react";
import { useWallet } from "@/context/WalletContext";
import {
  calculateForgivingStreak,
  calculateUserLevel,
} from "@/lib/calculations";

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  isCenter?: boolean;
};

const PRIMARY_NAV: NavItem[] = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/history", label: "History", icon: History },
  { href: "/add", label: "Add", icon: Plus, isCenter: true },
  { href: "/goals", label: "Goals", icon: Target },
  { href: "/reports", label: "Reports", icon: BarChart3 },
];

const SECONDARY_NAV: NavItem[] = [
  { href: "/earn", label: "Earn", icon: Briefcase },
  { href: "/learn", label: "Learn", icon: BookOpenCheck },
  { href: "/profile", label: "Profile", icon: User },
];

export function AppShell({
  title,
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { state, hydrated, toggleTheme, loadDemoProfile } = useWallet();

  useEffect(() => {
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
  }, []);

  const streak = calculateForgivingStreak(state.transactions);
  const goalsCompleted = state.goals.filter(
    (g) => g.savedPaise >= g.targetPaise
  ).length;
  const totalSavedPaise = state.goals.reduce((s, g) => s + g.savedPaise, 0);
  const levelInfo = calculateUserLevel({
    transactionsCount: state.transactions.length,
    goalsCompleted,
    streakDays: streak.days,
    totalSavedPaise,
  });

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 card-surface border-r border-[var(--border)] p-4 justify-between">
        <div>
          <Link href="/" className="flex items-center gap-2.5 px-2 py-2 mb-6">
            <div className="h-9 w-9 rounded-xl bg-[var(--accent)] text-black flex items-center justify-center font-black text-lg">
              L
            </div>
            <div>
              <div className="font-bold leading-tight">LevelUp Wallet</div>
              <div className="text-xs text-[var(--text-muted)]">
                10-sec money tracker
              </div>
            </div>
          </Link>

          <nav className="space-y-1">
            {[...PRIMARY_NAV, ...SECONDARY_NAV].map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    item.isCenter
                      ? "bg-[var(--accent)] text-black font-bold hover:opacity-90 my-2"
                      : active
                      ? "bg-[var(--accent-soft)] text-[var(--accent)] font-semibold"
                      : "hover:bg-[var(--surface-elevated)] text-[var(--text)]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.isCenter ? "Add Expense" : item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 pt-4 border-t border-[var(--border)]">
          <div className="card-elevated rounded-xl p-3 text-xs space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent)]">
                <Trophy className="h-3.5 w-3.5" />
                {levelInfo.level}
              </span>
              <span className="tabular-nums text-[var(--text-muted)]">
                {levelInfo.xp} XP
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-black/20 overflow-hidden">
              <div
                className="h-full bg-[var(--accent)] transition-all"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">
              Streak: {streak.days} day{streak.days === 1 ? "" : "s"}
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-sm card-elevated hover:opacity-90"
          >
            <span>{state.theme === "dark" ? "Dark mode" : "Light mode"}</span>
            {state.theme === "dark" ? (
              <Moon className="h-4 w-4 text-[var(--accent)]" />
            ) : (
              <Sun className="h-4 w-4 text-[var(--accent)]" />
            )}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen pb-24 md:pb-8">
        {/* Top Mobile + Compact Header */}
        <header className="sticky top-0 z-20 card-surface border-b border-[var(--border)] px-4 py-3 flex items-center justify-between backdrop-blur">
          <div className="flex items-center gap-2.5">
            <Link
              href="/home"
              className="md:hidden h-8 w-8 rounded-lg bg-[var(--accent)] text-black flex items-center justify-center font-black"
            >
              L
            </Link>
            <div>
              <h1 className="text-base md:text-lg font-bold leading-tight">
                {title ?? "LevelUp Wallet"}
              </h1>
              {state.profile ? (
                <p className="text-xs text-[var(--text-muted)]">
                  {state.profile.name} • {levelInfo.level}
                  {state.isDemoData ? " (Demo)" : ""}
                </p>
              ) : (
                <p className="text-xs text-[var(--text-muted)]">
                  Not signed in yet
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              href="/earn"
              className={`md:hidden inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium ${
                pathname === "/earn"
                  ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "card-elevated"
              }`}
            >
              <Briefcase className="h-3.5 w-3.5" />
              <span>Earn</span>
            </Link>
            <Link
              href="/learn"
              className={`md:hidden inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium ${
                pathname === "/learn"
                  ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "card-elevated"
              }`}
            >
              <BookOpenCheck className="h-3.5 w-3.5" />
              <span>Learn</span>
            </Link>
            <Link
              href="/profile"
              className={`md:hidden inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium ${
                pathname === "/profile"
                  ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "card-elevated"
              }`}
            >
              <User className="h-3.5 w-3.5" />
              <span>Me</span>
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle dark or light mode"
              className="md:hidden rounded-lg p-1.5 card-elevated"
            >
              {state.theme === "dark" ? (
                <Sun className="h-4 w-4 text-[var(--accent)]" />
              ) : (
                <Moon className="h-4 w-4 text-[var(--accent)]" />
              )}
            </button>
          </div>
        </header>

        {/* Account setup prompt if not signed in */}
        {hydrated && !state.profile && pathname !== "/auth" && (
          <div className="mx-4 mt-4 rounded-2xl card-elevated p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-[var(--accent)]">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="h-5 w-5 text-[var(--accent)] shrink-0 mt-0.5" />
              <div className="text-sm">
                <div className="font-semibold">
                  Ready to track your own money?
                </div>
                <p className="text-xs text-[var(--text-muted)]">
                  Create your free account (with guardian consent for under 18)
                  or load instant demo data to explore.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => loadDemoProfile()}
                className="rounded-xl px-3 py-2 text-xs font-semibold card-surface hover:opacity-90"
              >
                Load Demo
              </button>
              <Link
                href="/auth"
                className="rounded-xl px-3 py-2 text-xs font-bold bg-[var(--accent)] text-black hover:opacity-90"
              >
                Sign Up
              </Link>
            </div>
          </div>
        )}

        <main className="flex-1 w-full max-w-4xl mx-auto p-4 space-y-5">
          {children}
        </main>
      </div>

      {/* Mobile Thumb-Friendly Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 card-surface border-t border-[var(--border)] px-2 py-1.5 flex items-center justify-around">
        {PRIMARY_NAV.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          if (item.isCenter) {
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center -mt-5"
              >
                <span className="h-12 w-12 rounded-2xl bg-[var(--accent)] text-black shadow-lg flex items-center justify-center">
                  <Icon className="h-6 w-6 stroke-[2.5]" />
                </span>
                <span className="text-[10px] font-bold mt-0.5 text-[var(--accent)]">
                  Add
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl min-w-[56px] ${
                active
                  ? "text-[var(--accent)] font-bold"
                  : "text-[var(--text-muted)]"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px] mt-0.5">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
