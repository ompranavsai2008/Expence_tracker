"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Clock,
  Lock,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import { useWallet } from "@/context/WalletContext";

export default function LandingPage() {
  const router = useRouter();
  const { state, loadDemoProfile, toggleTheme } = useWallet();

  const handleTryDemo = () => {
    loadDemoProfile("Aarav");
    router.push("/home");
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Nav */}
      <header className="max-w-5xl w-full mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-[var(--accent)] text-black flex items-center justify-center font-black text-lg">
            L
          </div>
          <span className="font-bold text-lg">LevelUp Wallet</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-xl p-2 card-surface hover:opacity-90"
          >
            {state.theme === "dark" ? (
              <Sun className="h-4 w-4 text-[var(--accent)]" />
            ) : (
              <Moon className="h-4 w-4 text-[var(--accent)]" />
            )}
          </button>
          <Link
            href={state.profile ? "/home" : "/auth"}
            className="rounded-xl px-4 py-2 text-sm font-bold bg-[var(--accent)] text-black hover:opacity-90"
          >
            {state.profile ? "Open App" : "Get Started"}
          </Link>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8 md:py-14 space-y-12">
        <section className="grid md:grid-cols-2 gap-8 items-center">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold bg-[var(--accent-soft)] text-[var(--accent)]">
              <Zap className="h-3.5 w-3.5" />
              Built for cash & UPI • Free core tracking
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-tight">
              Know where your money went in{" "}
              <span className="text-[var(--accent)]">10 seconds.</span>
            </h1>
            <p className="text-base text-[var(--text-muted)] leading-relaxed">
              LevelUp Wallet helps teens track daily spending, see what is safe
              to spend today, cool down impulse buys for 24 hours, save for real
              goals, and build steady money habits—without shame or risky hype.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                onClick={handleTryDemo}
                className="inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-extrabold bg-[var(--accent)] text-black hover:opacity-90 cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                Try Instant Demo
                <ArrowRight className="h-4 w-4" />
              </button>
              <Link
                href="/auth"
                className="inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold card-surface hover:bg-[var(--surface-elevated)]"
              >
                Create Free Account
              </Link>
            </div>
          </div>

          {/* Interactive Preview Card */}
          <div className="card-surface rounded-3xl p-6 space-y-5 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Daily Snapshot
              </span>
              <span className="rounded-full px-2.5 py-0.5 text-xs font-bold bg-[var(--accent-soft)] text-[var(--accent)]">
                Level: Saver
              </span>
            </div>

            <div className="card-elevated rounded-2xl p-4 space-y-1">
              <div className="text-xs text-[var(--text-muted)]">
                Safe to spend today
              </div>
              <div className="text-4xl font-black tabular-nums text-[var(--accent)]">
                ₹82
              </div>
              <div className="text-xs text-[var(--text-muted)]">
                After ₹199 recharge reserved • 14 days left
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="card-elevated rounded-xl p-3">
                <div className="text-xs text-[var(--text-muted)]">
                  Saved for Cricket Bat
                </div>
                <div className="text-lg font-bold tabular-nums mt-0.5">
                  ₹600 / ₹2,500
                </div>
                <div className="h-1.5 rounded-full bg-black/20 mt-2 overflow-hidden">
                  <div className="h-full w-1/4 bg-[var(--accent)]" />
                </div>
              </div>
              <div className="card-elevated rounded-xl p-3">
                <div className="text-xs text-[var(--text-muted)]">
                  2-Tap Quick Entry
                </div>
                <div className="text-sm font-semibold mt-1">
                  &ldquo;80 samosa&rdquo;
                </div>
                <div className="text-xs text-[var(--accent)] mt-1">
                  → Food • ₹80 • 3s
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core Pillars */}
        <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card-surface rounded-2xl p-4 space-y-2">
            <Clock className="h-5 w-5 text-[var(--accent)]" />
            <h2 className="font-bold">Under 10 Seconds</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Type &ldquo;40 chai&rdquo; or tap a preset chip. Logging stays so
              easy you never quit after 3 days.
            </p>
          </div>
          <div className="card-surface rounded-2xl p-4 space-y-2">
            <Target className="h-5 w-5 text-[var(--accent)]" />
            <h2 className="font-bold">24-Hour Wish List</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Cool down impulse buys for 24 hours before deciding—keep your
              money for goals that actually matter.
            </p>
          </div>
          <div className="card-surface rounded-2xl p-4 space-y-2">
            <TrendingUp className="h-5 w-5 text-[var(--accent)]" />
            <h2 className="font-bold">Zero Shaming</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Calm insights like &ldquo;Food is higher this week&rdquo;—never
              guilt trips, plus forgiving streaks.
            </p>
          </div>
          <div className="card-surface rounded-2xl p-4 space-y-2">
            <Lock className="h-5 w-5 text-[var(--accent)]" />
            <h2 className="font-bold">Teen-Safe Privacy</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Never asks for bank passwords, UPI PIN, OTP, or Aadhaar. No
              betting, crypto, or loan ads.
            </p>
          </div>
        </section>

        {/* Safety Commitment Banner */}
        <section className="card-surface rounded-3xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-6 w-6 text-[var(--accent)] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-base">
                Guardian Consent &amp; Full Data Ownership
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                Under-18 accounts include verifiable parent/guardian consent, an
                optional teen-visible parent view, and 1-click CSV/JSON export
                or complete deletion at any time.
              </p>
            </div>
          </div>
          <Link
            href="/learn"
            className="shrink-0 rounded-xl px-4 py-2 text-xs font-semibold card-elevated hover:opacity-90"
          >
            Read Safety &amp; Money Guide
          </Link>
        </section>
      </main>
    </div>
  );
}
