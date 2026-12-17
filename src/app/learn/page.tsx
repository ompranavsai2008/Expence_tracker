"use client";

import React, { useState } from "react";
import {
  AlertOctagon,
  BookOpenCheck,
  Compass,
  MessageSquare,
  ShieldAlert,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useWallet } from "@/context/WalletContext";
import {
  calculateMonthlyTotal,
  calculateWeeklyReport,
  formatRupees,
  getMonthKey,
  getMonthlyBudgetPaise,
  getTodayISO,
} from "@/lib/calculations";

const SCAM_ALERTS = [
  {
    title: "“Double your money” or guaranteed-return groups",
    tip: "No real app or person can guarantee fast returns. Leave immediately.",
  },
  {
    title: "Pay a registration fee to get a part-time job",
    tip: "Real employers never ask you to pay first to work for them.",
  },
  {
    title: "Someone asking for your OTP, UPI PIN, or QR scan to ‘receive’ money",
    tip: "You NEVER enter a UPI PIN or share an OTP to receive money.",
  },
  {
    title: "Betting, fantasy money games, or quick crypto tips",
    tip: "Built to drain your pocket money over time. Stay 100% away.",
  },
];

const SAVING_PLAN = [
  { when: "Week 1", action: "Log everything, change nothing." },
  { when: "Week 2", action: "Find your top 2 'want' categories." },
  { when: "Week 3", action: "Set a limit for each and move savings first." },
  { when: "Week 4", action: "Review your month and set one Goal Jar." },
  { when: "Month 2", action: "Use the 24-hour Wish List on non-essentials." },
  { when: "Month 3", action: "Build a small emergency cash fund." },
];

const SAY_NO_SCRIPTS = [
  "“I'm saving for my cricket bat this month—catch you next time!”",
  "“Already spent my daily budget today, I'll grab chai at home.”",
  "“Count me out on paid orders today, I'm good hanging out though.”",
];

const LIFE_PILLARS = [
  { area: "Money", rule: "Spend with a plan, repay what you borrow." },
  { area: "Skill", rule: "30–60 minutes of daily focused practice." },
  { area: "Body", rule: "Regular sleep, sport, or daily walking." },
  { area: "Mind", rule: "Read, limit mindless scrolling, ask for help when stuck." },
  { area: "Character", rule: "Keep promises, respect people, own your mistakes." },
  { area: "Family", rule: "Understand what things cost at home and talk openly about money." },
];

export default function LearnPage() {
  const { state } = useWallet();
  const [coachQuestion, setCoachQuestion] = useState("");
  const [coachReply, setCoachReply] = useState<string | null>(null);

  const todayISO = getTodayISO();
  const monthKey = getMonthKey(todayISO);
  const monthSpent = calculateMonthlyTotal(state.transactions, monthKey);
  const budgetPaise = getMonthlyBudgetPaise(state.budgets, monthKey);
  const weekly = calculateWeeklyReport(state.transactions);

  const handleAskCoach = (questionText: string) => {
    const q = questionText.trim().toLowerCase();
    if (!q) return;

    if (q.includes("invest") || q.includes("stock") || q.includes("crypto")) {
      setCoachReply(
        "Safety limit: I'm an education coach, not an investment advisor. Under 18, focus on saving into Goal Jars, learning a skill, and avoiding crypto/betting/trading hype."
      );
      return;
    }
    if (q.includes("friend") || q.includes("say no") || q.includes("peer")) {
      setCoachReply(
        `Try a calm script: ${SAY_NO_SCRIPTS[0]} Keeping your goal visible makes saying no easy.`
      );
      return;
    }
    if (q.includes("save") || q.includes("budget") || q.includes("week")) {
      setCoachReply(
        `You have spent ${formatRupees(monthSpent)} out of ${formatRupees(
          budgetPaise
        )} this month. ${weekly.insightMessage}`
      );
      return;
    }
    setCoachReply(
      "Start with the 50% Needs / 20% Wants / 30% Savings split. Move savings into your Goal Jar first, log expenses in 10 seconds, and put impulse buys in the 24-hour Wish List."
    );
  };

  return (
    <AppShell title="Learn & Discipline">
      {/* Safe AI-style Rule-Based Money Coach (Level 4, education only) */}
      <section className="card-surface rounded-3xl p-5 space-y-3 border-[var(--accent)]">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-[var(--accent)]" />
          <h2 className="font-bold text-base">
            Money Coach (Education Only)
          </h2>
        </div>
        <p className="text-xs text-[var(--text-muted)]">
          Ask about saving habits, peer pressure, or your weekly budget. Never
          gives trading tips or shames you.
        </p>

        <div className="flex flex-wrap gap-2">
          {[
            "How is my budget this week?",
            "How do I say no to friends?",
            "How should I start saving?",
          ].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setCoachQuestion(preset);
                handleAskCoach(preset);
              }}
              className="rounded-xl px-3 py-1.5 text-xs font-semibold card-elevated hover:border-[var(--accent)]"
            >
              {preset}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAskCoach(coachQuestion);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={coachQuestion}
            onChange={(e) => setCoachQuestion(e.target.value)}
            placeholder="Ask a money habit question..."
            className="flex-1 rounded-xl px-3 py-2 text-sm card-elevated focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-xl px-4 py-2 text-xs font-bold bg-[var(--accent)] text-black"
          >
            Ask
          </button>
        </form>

        {coachReply && (
          <div className="card-elevated rounded-2xl p-3.5 text-xs leading-relaxed">
            {coachReply}
          </div>
        )}
      </section>

      {/* Scam Alerts */}
      <section className="card-surface rounded-3xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-[var(--danger)]" />
          <h2 className="font-bold text-base">Online Scam Alerts</h2>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          {SCAM_ALERTS.map((alert) => (
            <div
              key={alert.title}
              className="card-elevated rounded-2xl p-3.5 space-y-1"
            >
              <div className="text-xs font-bold flex items-start gap-1.5">
                <AlertOctagon className="h-3.5 w-3.5 text-[var(--danger)] shrink-0 mt-0.5" />
                {alert.title}
              </div>
              <p className="text-xs text-[var(--text-muted)]">{alert.tip}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 6-Step Money Saving Plan (Section 9) */}
      <section className="card-surface rounded-3xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <BookOpenCheck className="h-4 w-4 text-[var(--accent)]" />
          <h2 className="font-bold text-base">
            Money-Saving Plan (50% Needs / 20% Wants / 30% Savings)
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 gap-2.5">
          {SAVING_PLAN.map((step) => (
            <div
              key={step.when}
              className="card-elevated rounded-2xl p-3 flex items-center gap-3"
            >
              <span className="rounded-lg px-2.5 py-1 text-xs font-bold bg-[var(--accent-soft)] text-[var(--accent)] shrink-0">
                {step.when}
              </span>
              <span className="text-xs">{step.action}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-[var(--text-muted)]">
          Example: Saving ₹600/month out of ₹2,000 pocket money builds ₹7,200 in
          a year.
        </p>
      </section>

      {/* Polite Ways to Say No (Section 2) */}
      <section className="card-surface rounded-3xl p-5 space-y-3">
        <h2 className="font-bold text-base">
          Polite Ways to Say No to Peer Pressure
        </h2>
        <div className="space-y-2">
          {SAY_NO_SCRIPTS.map((script) => (
            <div
              key={script}
              className="card-elevated rounded-xl p-3 text-xs font-medium"
            >
              {script}
            </div>
          ))}
        </div>
      </section>

      {/* Becoming the Man of His Own Life (Section 11) */}
      <section className="card-surface rounded-3xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Compass className="h-4 w-4 text-[var(--accent)]" />
          <h2 className="font-bold text-base">
            Becoming the Man of Your Own Life
          </h2>
        </div>
        <p className="text-xs text-[var(--text-muted)]">
          Responsibility first—not about acting tough or chasing hype.
        </p>
        <div className="grid sm:grid-cols-2 gap-2.5">
          {LIFE_PILLARS.map((p) => (
            <div key={p.area} className="card-elevated rounded-2xl p-3">
              <div className="text-xs font-bold text-[var(--accent)]">
                {p.area}
              </div>
              <div className="text-xs mt-0.5">{p.rule}</div>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
