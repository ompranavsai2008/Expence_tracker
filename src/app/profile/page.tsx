"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Download,
  Eye,
  Lock,
  Moon,
  ShieldCheck,
  Sun,
  Trash2,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useWallet } from "@/context/WalletContext";
import {
  calculateMonthlyTotal,
  formatRupees,
  getMonthKey,
  getMonthlyBudgetPaise,
  getTodayISO,
  rupeesToPaise,
} from "@/lib/calculations";
import { appStateToJson, transactionsToCsv } from "@/lib/csvExport";

export default function ProfilePage() {
  const {
    state,
    toggleTheme,
    updateProfile,
    upsertBudget,
    deleteAllUserData,
  } = useWallet();

  const todayISO = getTodayISO();
  const monthKey = getMonthKey(todayISO);
  const currentBudgetPaise = getMonthlyBudgetPaise(state.budgets, monthKey);
  const monthSpent = calculateMonthlyTotal(state.transactions, monthKey);
  const totalSaved = state.goals.reduce((s, g) => s + g.savedPaise, 0);

  const [budgetInput, setBudgetInput] = useState(
    String(currentBudgetPaise / 100)
  );
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const paise = rupeesToPaise(budgetInput);
    if (paise <= 0) return;
    upsertBudget(monthKey, "TOTAL", paise);
    setSavedNotice("Monthly budget updated.");
    setTimeout(() => setSavedNotice(null), 2500);
  };

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell title="Profile & Privacy">
      {/* Account Summary */}
      <section className="card-surface rounded-3xl p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-bold text-base">
              {state.profile ? state.profile.name : "Guest Mode"}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              {state.profile
                ? `Age band: ${state.profile.ageBand} • Currency: INR (₹)`
                : "Create an account or load demo data to personalize."}
            </p>
          </div>
          {!state.profile && (
            <Link
              href="/auth"
              className="rounded-xl px-3.5 py-2 text-xs font-bold bg-[var(--accent)] text-black"
            >
              Sign Up
            </Link>
          )}
        </div>

        {state.profile && (
          <div className="card-elevated rounded-2xl p-3.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              <ShieldCheck className="h-4 w-4 text-[var(--accent)]" />
              <span>
                Guardian Consent:{" "}
                <strong>
                  {state.profile.guardianConsent ? "Verified" : "Pending"}
                </strong>
                {state.profile.guardianEmail
                  ? ` (${state.profile.guardianEmail})`
                  : ""}
              </span>
            </div>
            <CheckCircle2 className="h-4 w-4 text-[var(--accent)] shrink-0" />
          </div>
        )}
      </section>

      {/* Budget & Appearance Settings */}
      <section className="grid sm:grid-cols-2 gap-4">
        <form
          onSubmit={handleSaveBudget}
          className="card-surface rounded-3xl p-5 space-y-3"
        >
          <h3 className="font-bold text-sm">Monthly Budget ({monthKey})</h3>
          <div className="flex gap-2">
            <input
              type="number"
              min="100"
              value={budgetInput}
              onChange={(e) => setBudgetInput(e.target.value)}
              className="flex-1 rounded-xl px-3 py-2 text-sm tabular-nums card-elevated"
            />
            <button
              type="submit"
              className="rounded-xl px-4 py-2 text-xs font-bold bg-[var(--accent)] text-black"
            >
              Save
            </button>
          </div>
          {savedNotice && (
            <p className="text-xs text-[var(--accent)] font-semibold">
              {savedNotice}
            </p>
          )}
        </form>

        <div className="card-surface rounded-3xl p-5 space-y-3">
          <h3 className="font-bold text-sm">Theme &amp; Display</h3>
          <button
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-semibold card-elevated"
          >
            <span>
              Current: {state.theme === "dark" ? "Dark Mode" : "Light Mode"}
            </span>
            {state.theme === "dark" ? (
              <Moon className="h-4 w-4 text-[var(--accent)]" />
            ) : (
              <Sun className="h-4 w-4 text-[var(--accent)]" />
            )}
          </button>
        </div>
      </section>

      {/* Optional Teen-Visible Parent View (Level 3) */}
      <section className="card-surface rounded-3xl p-5 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-[var(--accent)]" />
            <div>
              <h3 className="font-bold text-sm">
                Optional Parent View (Transparent)
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Shows high-level totals only—you always see exactly what your
                parent sees.
              </p>
            </div>
          </div>

          {state.profile && (
            <button
              type="button"
              onClick={() =>
                updateProfile({
                  parentViewEnabled: !state.profile?.parentViewEnabled,
                })
              }
              className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                state.profile.parentViewEnabled
                  ? "bg-[var(--accent)] text-black"
                  : "card-elevated"
              }`}
            >
              {state.profile.parentViewEnabled ? "Enabled" : "Off"}
            </button>
          )}
        </div>

        {(!state.profile || state.profile.parentViewEnabled) && (
          <div className="card-elevated rounded-2xl p-4 space-y-2 border-[var(--border)]">
            <div className="text-[11px] uppercase tracking-wider font-bold text-[var(--text-muted)]">
              Preview of Parent Summary
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div>
                <div className="text-[var(--text-muted)]">Month Spent</div>
                <div className="font-bold tabular-nums">
                  {formatRupees(monthSpent)}
                </div>
              </div>
              <div>
                <div className="text-[var(--text-muted)]">Monthly Budget</div>
                <div className="font-bold tabular-nums">
                  {formatRupees(currentBudgetPaise)}
                </div>
              </div>
              <div>
                <div className="text-[var(--text-muted)]">Saved in Goals</div>
                <div className="font-bold tabular-nums text-[var(--accent)]">
                  {formatRupees(totalSaved)}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Rule 7: Data Export & Delete */}
      <section className="card-surface rounded-3xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Lock className="h-4 w-4 text-[var(--accent)]" />
          <h3 className="font-bold text-sm">Your Data &amp; Privacy Controls</h3>
        </div>
        <p className="text-xs text-[var(--text-muted)]">
          Rule 5 &amp; 7: No bank passwords, UPI PINs, OTPs, or Aadhaar are
          ever collected. No ads or data selling. Export or delete everything
          anytime.
        </p>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              downloadFile(
                transactionsToCsv(state.transactions),
                `levelup-transactions-${todayISO}.csv`,
                "text/csv;charset=utf-8;"
              )
            }
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold card-elevated hover:border-[var(--accent)]"
          >
            <Download className="h-3.5 w-3.5 text-[var(--accent)]" />
            Export CSV
          </button>

          <button
            type="button"
            onClick={() =>
              downloadFile(
                appStateToJson(state),
                `levelup-backup-${todayISO}.json`,
                "application/json"
              )
            }
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold card-elevated hover:border-[var(--accent)]"
          >
            <Download className="h-3.5 w-3.5 text-[var(--accent)]" />
            Export Full JSON
          </button>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold card-elevated text-[var(--danger)]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete All My Data
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  deleteAllUserData();
                  setConfirmDelete(false);
                }}
                className="rounded-xl px-4 py-2 text-xs font-bold bg-[var(--danger)] text-white"
              >
                Confirm Delete Everything
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-xl px-3 py-2 text-xs font-semibold card-elevated"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </AppShell>
  );
}
