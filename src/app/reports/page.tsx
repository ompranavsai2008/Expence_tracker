"use client";

import React from "react";
import { Download, TrendingUp } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useWallet } from "@/context/WalletContext";
import {
  calculateCategoryBreakdown,
  calculateMonthForecast,
  calculateMonthlyIncome,
  calculateMonthlyTotal,
  calculateSavingsRate,
  calculateWeeklyReport,
  formatRupees,
  getMonthKey,
  getMonthlyBudgetPaise,
  getTodayISO,
} from "@/lib/calculations";
import { transactionsToCsv } from "@/lib/csvExport";

export default function ReportsPage() {
  const { state } = useWallet();
  const today = new Date();
  const todayISO = getTodayISO(today);
  const monthKey = getMonthKey(todayISO);

  const monthSpent = calculateMonthlyTotal(state.transactions, monthKey);
  const monthIncome = calculateMonthlyIncome(state.transactions, monthKey);
  const budgetPaise = getMonthlyBudgetPaise(state.budgets, monthKey);
  const forecastPaise = calculateMonthForecast(monthSpent, today);
  const totalSaved = state.goals.reduce((s, g) => s + g.savedPaise, 0);
  const savingsRate = calculateSavingsRate(totalSaved, Math.max(monthIncome, 1));

  const categoryBreakdown = calculateCategoryBreakdown(
    state.transactions,
    monthKey
  );
  const weekly = calculateWeeklyReport(state.transactions, today);

  // Last 6 months trend
  const monthlySeries = Array.from({ length: 6 }, (_, idx) => {
    const d = new Date(today.getFullYear(), today.getMonth() - (5 - idx), 1);
    const mKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
      2,
      "0"
    )}`;
    const label = d.toLocaleDateString("en-IN", { month: "short" });
    const spent = calculateMonthlyTotal(state.transactions, mKey);
    return { mKey, label, spent };
  });

  const maxMonthlySpent = Math.max(
    1,
    ...monthlySeries.map((m) => m.spent),
    budgetPaise
  );

  // 50/20/30 Need / Want / Saved split for this month
  const monthExpenses = state.transactions.filter(
    (t) => t.type === "expense" && t.date.startsWith(monthKey)
  );
  const monthNeeds = monthExpenses
    .filter((t) => t.needOrWant === "need")
    .reduce((s, t) => s + t.amountPaise, 0);
  const monthWants = monthExpenses
    .filter((t) => t.needOrWant === "want")
    .reduce((s, t) => s + t.amountPaise, 0);
  const splitBase = Math.max(1, monthNeeds + monthWants + totalSaved);

  const handleDownloadCsv = () => {
    const csv = transactionsToCsv(state.transactions);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `levelup-wallet-${todayISO}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell title="Reports & Forecast">
      {/* Header Action */}
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-[var(--text-muted)]">
          Calm, non-judgmental insights for {monthKey}.
        </p>
        <button
          type="button"
          onClick={handleDownloadCsv}
          className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold bg-[var(--accent)] text-black hover:opacity-90 cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </button>
      </div>

      {/* Month Forecast & Savings Rate */}
      <section className="grid sm:grid-cols-3 gap-3">
        <div className="card-surface rounded-2xl p-4 space-y-1">
          <div className="text-xs text-[var(--text-muted)]">
            Month-End Forecast
          </div>
          <div className="text-2xl font-black tabular-nums text-[var(--accent)]">
            {formatRupees(forecastPaise)}
          </div>
          <div className="text-[11px] text-[var(--text-muted)]">
            Budget: {formatRupees(budgetPaise)}
          </div>
        </div>

        <div className="card-surface rounded-2xl p-4 space-y-1">
          <div className="text-xs text-[var(--text-muted)]">
            This Month Spent
          </div>
          <div className="text-2xl font-black tabular-nums">
            {formatRupees(monthSpent)}
          </div>
          <div className="text-[11px] text-[var(--text-muted)]">
            Income logged: {formatRupees(monthIncome)}
          </div>
        </div>

        <div className="card-surface rounded-2xl p-4 space-y-1">
          <div className="text-xs text-[var(--text-muted)]">Savings Rate</div>
          <div className="text-2xl font-black tabular-nums">
            {savingsRate}%
          </div>
          <div className="text-[11px] text-[var(--text-muted)]">
            Target starter: 30% (50/20/30)
          </div>
        </div>
      </section>

      {/* Weekly Report Card (Rule 3: Never shame) */}
      <section className="card-surface rounded-3xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-[var(--accent)]" />
          <h2 className="font-bold text-base">Weekly Report Card</h2>
        </div>

        <div className="card-elevated rounded-2xl p-4 text-sm font-medium">
          {weekly.insightMessage}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="card-elevated rounded-xl p-3">
            <div className="text-[var(--text-muted)]">Last 7 days</div>
            <div className="text-base font-black tabular-nums mt-0.5">
              {formatRupees(weekly.thisWeekPaise)}
            </div>
          </div>
          <div className="card-elevated rounded-xl p-3">
            <div className="text-[var(--text-muted)]">Previous 7 days</div>
            <div className="text-base font-black tabular-nums mt-0.5">
              {formatRupees(weekly.lastWeekPaise)}
            </div>
          </div>
          <div className="card-elevated rounded-xl p-3">
            <div className="text-[var(--text-muted)]">Needs (7d)</div>
            <div className="text-base font-black tabular-nums mt-0.5">
              {formatRupees(weekly.needsPaise)}
            </div>
          </div>
          <div className="card-elevated rounded-xl p-3">
            <div className="text-[var(--text-muted)]">Wants (7d)</div>
            <div className="text-base font-black tabular-nums mt-0.5">
              {formatRupees(weekly.wantsPaise)}
            </div>
          </div>
        </div>
      </section>

      {/* 50 / 20 / 30 Split */}
      <section className="card-surface rounded-3xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-base">Your 50 / 20 / 30 Split</h2>
          <span className="text-xs text-[var(--text-muted)]">
            Needs / Wants / Goals
          </span>
        </div>
        <div className="h-4 w-full rounded-full overflow-hidden flex bg-black/20">
          <div
            className="bg-emerald-400"
            style={{ width: `${Math.round((monthNeeds / splitBase) * 100)}%` }}
            title="Needs"
          />
          <div
            className="bg-amber-400"
            style={{ width: `${Math.round((monthWants / splitBase) * 100)}%` }}
            title="Wants"
          />
          <div
            className="bg-[var(--accent)]"
            style={{ width: `${Math.round((totalSaved / splitBase) * 100)}%` }}
            title="Saved in Goals"
          />
        </div>
        <div className="flex flex-wrap gap-4 text-xs">
          <span>
            <strong className="text-emerald-400">Needs:</strong>{" "}
            {Math.round((monthNeeds / splitBase) * 100)}% (
            {formatRupees(monthNeeds)})
          </span>
          <span>
            <strong className="text-amber-400">Wants:</strong>{" "}
            {Math.round((monthWants / splitBase) * 100)}% (
            {formatRupees(monthWants)})
          </span>
          <span>
            <strong className="text-[var(--accent)]">Saved:</strong>{" "}
            {Math.round((totalSaved / splitBase) * 100)}% (
            {formatRupees(totalSaved)})
          </span>
        </div>
      </section>

      {/* Category Breakdown Chart */}
      <section className="card-surface rounded-3xl p-5 space-y-4">
        <h2 className="font-bold text-base">Spending by Category (This Month)</h2>
        {categoryBreakdown.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">
            No expenses logged this month yet.
          </p>
        ) : (
          <div className="space-y-3">
            {categoryBreakdown.map((item) => (
              <div key={item.category} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>{item.category}</span>
                  <span className="tabular-nums">
                    {formatRupees(item.amountPaise)} ({item.percent}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-black/20 overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent)] rounded-full"
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Monthly Trend Bar Chart */}
      <section className="card-surface rounded-3xl p-5 space-y-4">
        <h2 className="font-bold text-base">6-Month Spending Trend</h2>
        <div className="grid grid-cols-6 gap-2 items-end h-40 pt-4">
          {monthlySeries.map((m) => {
            const heightPct = Math.max(
              6,
              Math.round((m.spent / maxMonthlySpent) * 100)
            );
            return (
              <div
                key={m.mKey}
                className="flex flex-col items-center justify-end h-full gap-1.5"
              >
                <div className="text-[10px] tabular-nums text-[var(--text-muted)]">
                  {m.spent > 0 ? formatRupees(m.spent) : "₹0"}
                </div>
                <div className="w-full max-w-[40px] flex-1 flex items-end">
                  <div
                    className="w-full rounded-t-xl bg-[var(--accent)] transition-all"
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <div className="text-xs font-semibold">{m.label}</div>
              </div>
            );
          })}
        </div>
      </section>
    </AppShell>
  );
}
