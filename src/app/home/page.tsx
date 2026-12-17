"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bell,
  Clock,
  Flame,
  Plus,
  ShieldCheck,
  Target,
  Trophy,
  Wallet,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CategoryBadge } from "@/components/CategoryBadge";
import { useWallet } from "@/context/WalletContext";
import {
  calculateBalance,
  calculateDailyTotal,
  calculateForgivingStreak,
  calculateMonthlyIncome,
  calculateMonthlyTotal,
  calculateReservedBillsForMonth,
  calculateSafeToSpendToday,
  calculateSavingsRate,
  calculateUserLevel,
  formatRupees,
  getMonthKey,
  getMonthlyBudgetPaise,
  getTodayISO,
} from "@/lib/calculations";

export default function HomePage() {
  const { state } = useWallet();
  const today = new Date();
  const todayISO = getTodayISO(today);
  const monthKey = getMonthKey(todayISO);

  const todaySpent = calculateDailyTotal(state.transactions, todayISO);
  const monthSpent = calculateMonthlyTotal(state.transactions, monthKey);
  const monthIncome = calculateMonthlyIncome(state.transactions, monthKey);
  const budgetPaise = getMonthlyBudgetPaise(state.budgets, monthKey);
  const reservedBillsPaise = calculateReservedBillsForMonth(
    state.recurring,
    todayISO
  );

  const safeToday = calculateSafeToSpendToday({
    budgetPaise,
    spentPaise: monthSpent,
    reservedBillsPaise,
    today,
  });

  const balance = calculateBalance(state.transactions, state.goals);
  const totalSaved = state.goals.reduce((s, g) => s + g.savedPaise, 0);
  const savingsRate = calculateSavingsRate(totalSaved, Math.max(monthIncome, 1));
  const streak = calculateForgivingStreak(state.transactions, today);
  const level = calculateUserLevel({
    transactionsCount: state.transactions.length,
    goalsCompleted: state.goals.filter((g) => g.savedPaise >= g.targetPaise)
      .length,
    streakDays: streak.days,
    totalSavedPaise: totalSaved,
  });

  const budgetPercent =
    budgetPaise > 0
      ? Math.min(100, Math.round((monthSpent / budgetPaise) * 100))
      : 0;

  const todayEntries = state.transactions.filter((t) => t.date === todayISO);
  const coolingWishlist = state.wishlist.filter((w) => w.status === "cooling");
  const activeRecurring = state.recurring.filter((r) => r.active);

  return (
    <AppShell title="Today">
      {/* Safe to spend Hero Card */}
      <section className="card-surface rounded-3xl p-5 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Safe to spend today
            </div>
            <div className="text-4xl md:text-5xl font-black tabular-nums text-[var(--accent)] mt-1">
              {formatRupees(safeToday)}
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Budget {formatRupees(budgetPaise)} − Spent{" "}
              {formatRupees(monthSpent)} − Bills{" "}
              {formatRupees(reservedBillsPaise)}
            </p>
          </div>

          <Link
            href="/add"
            className="shrink-0 inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-extrabold bg-[var(--accent)] text-black hover:opacity-90 shadow"
          >
            <Plus className="h-5 w-5 stroke-[2.5]" />
            <span>Add</span>
          </Link>
        </div>

        {/* Budget Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-[var(--text-muted)]">
              Monthly budget used ({budgetPercent}%)
            </span>
            <span className="font-semibold tabular-nums">
              {formatRupees(monthSpent)} / {formatRupees(budgetPaise)}
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-black/20 overflow-hidden">
            <div
              className={`h-full transition-all ${
                budgetPercent >= 95
                  ? "bg-[var(--warn)]"
                  : "bg-[var(--accent)]"
              }`}
              style={{ width: `${budgetPercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Quick Stats Grid */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="card-surface rounded-2xl p-3.5 space-y-1">
          <div className="text-xs text-[var(--text-muted)] flex items-center gap-1">
            <Wallet className="h-3.5 w-3.5 text-[var(--accent)]" />
            Today Spent
          </div>
          <div className="text-xl font-black tabular-nums">
            {formatRupees(todaySpent)}
          </div>
        </div>

        <div className="card-surface rounded-2xl p-3.5 space-y-1">
          <div className="text-xs text-[var(--text-muted)] flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent)]" />
            Net Balance
          </div>
          <div className="text-xl font-black tabular-nums">
            {formatRupees(balance)}
          </div>
        </div>

        <div className="card-surface rounded-2xl p-3.5 space-y-1">
          <div className="text-xs text-[var(--text-muted)] flex items-center gap-1">
            <Flame className="h-3.5 w-3.5 text-[var(--accent)]" />
            Streak
          </div>
          <div className="text-xl font-black tabular-nums">
            {streak.days} day{streak.days === 1 ? "" : "s"}
          </div>
          <div className="text-[10px] text-[var(--text-muted)]">
            {streak.loggedToday ? "Logged today" : "1 grace day allowed"}
          </div>
        </div>

        <div className="card-surface rounded-2xl p-3.5 space-y-1">
          <div className="text-xs text-[var(--text-muted)] flex items-center gap-1">
            <Trophy className="h-3.5 w-3.5 text-[var(--accent)]" />
            {level.level}
          </div>
          <div className="text-xl font-black tabular-nums">
            {savingsRate}% saved
          </div>
          <div className="text-[10px] text-[var(--text-muted)]">
            {level.nextLevel
              ? `${level.progressPercent}% to ${level.nextLevel}`
              : "Max level!"}
          </div>
        </div>
      </section>

      {/* Alerts: 24-hour Wish List & Recurring Bills */}
      {(coolingWishlist.length > 0 || activeRecurring.length > 0) && (
        <section className="grid sm:grid-cols-2 gap-3">
          {coolingWishlist.length > 0 && (
            <Link
              href="/goals"
              className="card-surface rounded-2xl p-4 flex items-center justify-between hover:bg-[var(--surface-elevated)] transition"
            >
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-[var(--accent)]" />
                <div>
                  <div className="text-sm font-bold">
                    {coolingWishlist.length} Wish List item
                    {coolingWishlist.length > 1 ? "s" : ""} cooling
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    24-hour impulse shield active
                  </div>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)]" />
            </Link>
          )}

          {activeRecurring.length > 0 && (
            <Link
              href="/history"
              className="card-surface rounded-2xl p-4 flex items-center justify-between hover:bg-[var(--surface-elevated)] transition"
            >
              <div className="flex items-center gap-3">
                <Bell className="h-5 w-5 text-[var(--accent)]" />
                <div>
                  <div className="text-sm font-bold">
                    {activeRecurring[0].title}
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    Reserved: {formatRupees(activeRecurring[0].amountPaise)} •
                    Due {activeRecurring[0].nextDate}
                  </div>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)]" />
            </Link>
          )}
        </section>
      )}

      {/* Today's Transactions */}
      <section className="card-surface rounded-3xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-base">Today&apos;s Activity</h2>
          <Link
            href="/history"
            className="text-xs font-semibold text-[var(--accent)] hover:underline"
          >
            View all history
          </Link>
        </div>

        {todayEntries.length === 0 ? (
          <div className="card-elevated rounded-2xl p-5 text-center space-y-2">
            <p className="text-sm font-medium">Nothing logged yet today.</p>
            <p className="text-xs text-[var(--text-muted)]">
              Takes under 10 seconds to log cash or UPI spending.
            </p>
            <Link
              href="/add"
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold bg-[var(--accent)] text-black"
            >
              <Plus className="h-4 w-4" />
              Log First Entry
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {todayEntries.map((tx) => (
              <div
                key={tx.id}
                className="card-elevated rounded-2xl px-3.5 py-3 flex items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <CategoryBadge category={tx.category} />
                    {tx.needOrWant && tx.type === "expense" && (
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full card-surface text-[var(--text-muted)]">
                        {tx.needOrWant}
                      </span>
                    )}
                    <span className="text-[10px] uppercase font-semibold text-[var(--text-muted)]">
                      {tx.paymentMode}
                    </span>
                  </div>
                  <div className="text-sm font-medium truncate">{tx.note}</div>
                </div>
                <div
                  className={`text-base font-black tabular-nums shrink-0 ${
                    tx.type === "income"
                      ? "text-[var(--accent)]"
                      : "text-[var(--text)]"
                  }`}
                >
                  {tx.type === "income" ? "+" : "−"}
                  {formatRupees(tx.amountPaise)}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Top Goal Preview */}
      {state.goals.length > 0 && (
        <section className="card-surface rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base flex items-center gap-2">
              <Target className="h-4 w-4 text-[var(--accent)]" />
              Top Goal Jar
            </h2>
            <Link
              href="/goals"
              className="text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              Manage goals
            </Link>
          </div>
          {(() => {
            const g = state.goals[0];
            const pct = Math.min(
              100,
              Math.round((g.savedPaise / Math.max(g.targetPaise, 1)) * 100)
            );
            return (
              <div className="card-elevated rounded-2xl p-4 space-y-2">
                <div className="flex justify-between text-sm font-bold">
                  <span>{g.title}</span>
                  <span className="tabular-nums text-[var(--accent)]">
                    {pct}%
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-black/20 overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent)]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="text-xs text-[var(--text-muted)] tabular-nums">
                  {formatRupees(g.savedPaise)} saved of{" "}
                  {formatRupees(g.targetPaise)}
                </div>
              </div>
            );
          })()}
        </section>
      )}
    </AppShell>
  );
}
