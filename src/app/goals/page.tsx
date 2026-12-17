"use client";

import React, { useEffect, useState } from "react";
import { Check, Clock, Plus, Sparkles, Target, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useWallet } from "@/context/WalletContext";
import {
  calculateDaysToGoal,
  formatRupees,
  rupeesToPaise,
} from "@/lib/calculations";
import { EXPENSE_CATEGORIES, ExpenseCategory } from "@/lib/types";

const COOLING_MS = 24 * 60 * 60 * 1000;

export default function GoalsPage() {
  const {
    state,
    addGoal,
    addFundsToGoal,
    deleteGoal,
    addWishlistItem,
    resolveWishlistItem,
    deleteWishlistItem,
  } = useWallet();

  const [goalTitle, setGoalTitle] = useState("");
  const [goalTarget, setGoalTarget] = useState("");
  const [goalDeadline, setGoalDeadline] = useState("");
  const [customFund, setCustomFund] = useState<Record<string, string>>({});

  const [wishTitle, setWishTitle] = useState("");
  const [wishAmount, setWishAmount] = useState("");
  const [wishCat, setWishCat] = useState<ExpenseCategory>("Games");
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Average daily saving estimate (₹20/day default if no savings history yet, or total saved / 30)
  const totalSaved = state.goals.reduce((s, g) => s + g.savedPaise, 0);
  const avgDailySavingPaise = Math.max(2000, Math.round(totalSaved / 30));

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const targetPaise = rupeesToPaise(goalTarget);
    if (!goalTitle.trim() || targetPaise <= 0) return;
    addGoal({
      title: goalTitle.trim(),
      targetPaise,
      deadline: goalDeadline || undefined,
    });
    setGoalTitle("");
    setGoalTarget("");
    setGoalDeadline("");
  };

  const handleAddWish = (e: React.FormEvent) => {
    e.preventDefault();
    const amountPaise = rupeesToPaise(wishAmount);
    if (!wishTitle.trim() || amountPaise <= 0) return;
    addWishlistItem({
      title: wishTitle.trim(),
      amountPaise,
      category: wishCat,
    });
    setWishTitle("");
    setWishAmount("");
  };

  const skippedSavings = state.wishlist
    .filter((w) => w.status === "skipped")
    .reduce((s, w) => s + w.amountPaise, 0);

  return (
    <AppShell title="Goals & 24h Wish List">
      {/* Savings Goals Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold flex items-center gap-2">
            <Target className="h-4 w-4 text-[var(--accent)]" />
            Goal Jars
          </h2>
          <span className="text-xs font-semibold tabular-nums text-[var(--accent)]">
            Total Saved: {formatRupees(totalSaved)}
          </span>
        </div>

        <form
          onSubmit={handleCreateGoal}
          className="card-surface rounded-3xl p-4 space-y-3"
        >
          <div className="text-xs font-bold">Start a New Goal Jar</div>
          <div className="grid sm:grid-cols-3 gap-2">
            <input
              type="text"
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
              placeholder="What are you saving for?"
              className="rounded-xl px-3 py-2 text-sm card-elevated"
            />
            <input
              type="number"
              step="1"
              value={goalTarget}
              onChange={(e) => setGoalTarget(e.target.value)}
              placeholder="Target (₹)"
              className="rounded-xl px-3 py-2 text-sm card-elevated"
            />
            <input
              type="date"
              value={goalDeadline}
              onChange={(e) => setGoalDeadline(e.target.value)}
              className="rounded-xl px-3 py-2 text-sm card-elevated"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold bg-[var(--accent)] text-black"
          >
            <Plus className="h-4 w-4" />
            Create Goal
          </button>
        </form>

        <div className="grid sm:grid-cols-2 gap-3">
          {state.goals.map((g) => {
            const pct = Math.min(
              100,
              Math.round((g.savedPaise / Math.max(g.targetPaise, 1)) * 100)
            );
            const remaining = Math.max(0, g.targetPaise - g.savedPaise);
            const daysEst = calculateDaysToGoal(remaining, avgDailySavingPaise);
            const completed = g.savedPaise >= g.targetPaise;

            return (
              <div
                key={g.id}
                className="card-surface rounded-3xl p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-sm">{g.title}</div>
                    <div className="text-xs text-[var(--text-muted)] tabular-nums">
                      {formatRupees(g.savedPaise)} /{" "}
                      {formatRupees(g.targetPaise)} ({pct}%)
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteGoal(g.id)}
                    aria-label="Delete goal"
                    className="p-1.5 rounded-lg card-elevated hover:text-[var(--danger)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="h-3 w-full rounded-full bg-black/20 overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent)] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="text-xs text-[var(--text-muted)]">
                  {completed ? (
                    <span className="text-[var(--accent)] font-bold inline-flex items-center gap-1">
                      <Check className="h-3.5 w-3.5" /> Goal Reached!
                    </span>
                  ) : daysEst !== null ? (
                    <span>
                      Est. {daysEst} day{daysEst === 1 ? "" : "s"} to goal at{" "}
                      {formatRupees(avgDailySavingPaise)}/day
                      {g.deadline ? ` • Target ${g.deadline}` : ""}
                    </span>
                  ) : (
                    <span>Keep adding to estimate days to goal</span>
                  )}
                </div>

                {!completed && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {[5000, 10000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => addFundsToGoal(g.id, amt)}
                        className="rounded-lg px-2.5 py-1.5 text-xs font-bold bg-[var(--accent-soft)] text-[var(--accent)] hover:opacity-90"
                      >
                        +{formatRupees(amt)}
                      </button>
                    ))}
                    <input
                      type="number"
                      placeholder="₹"
                      value={customFund[g.id] ?? ""}
                      onChange={(e) =>
                        setCustomFund((prev) => ({
                          ...prev,
                          [g.id]: e.target.value,
                        }))
                      }
                      className="w-16 rounded-lg px-2 py-1 text-xs card-elevated"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const p = rupeesToPaise(customFund[g.id] ?? "");
                        if (p > 0) {
                          addFundsToGoal(g.id, p);
                          setCustomFund((prev) => ({ ...prev, [g.id]: "" }));
                        }
                      }}
                      className="rounded-lg px-2.5 py-1.5 text-xs font-bold card-elevated"
                    >
                      Add
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 24-Hour Wish List (Impulse Protection) */}
      <section className="space-y-4 pt-2">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="text-base font-bold flex items-center gap-2">
              <Clock className="h-4 w-4 text-[var(--accent)]" />
              24-Hour Wish List
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Wait 24 hours before buying non-essentials. Beat impulse spending!
            </p>
          </div>
          {skippedSavings > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold bg-[var(--accent-soft)] text-[var(--accent)]">
              <Sparkles className="h-3.5 w-3.5" />
              Saved {formatRupees(skippedSavings)} by skipping!
            </span>
          )}
        </div>

        <form
          onSubmit={handleAddWish}
          className="card-surface rounded-3xl p-4 space-y-3"
        >
          <div className="grid sm:grid-cols-3 gap-2">
            <input
              type="text"
              value={wishTitle}
              onChange={(e) => setWishTitle(e.target.value)}
              placeholder="Item you want to buy..."
              className="rounded-xl px-3 py-2 text-sm card-elevated"
            />
            <input
              type="number"
              step="1"
              value={wishAmount}
              onChange={(e) => setWishAmount(e.target.value)}
              placeholder="Price (₹)"
              className="rounded-xl px-3 py-2 text-sm card-elevated"
            />
            <select
              value={wishCat}
              onChange={(e) => setWishCat(e.target.value as ExpenseCategory)}
              className="rounded-xl px-3 py-2 text-sm card-elevated"
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold bg-[var(--accent)] text-black"
          >
            <Clock className="h-4 w-4" />
            Start 24-Hour Cooling Timer
          </button>
        </form>

        <div className="space-y-2">
          {state.wishlist.length === 0 ? (
            <div className="card-surface rounded-2xl p-5 text-center text-xs text-[var(--text-muted)]">
              No items in your 24-hour Wish List yet.
            </div>
          ) : (
            state.wishlist.map((item) => {
              const elapsed = nowMs - new Date(item.addedAt).getTime();
              const remainingMs = Math.max(0, COOLING_MS - elapsed);
              const ready = remainingMs === 0;
              const hoursLeft = Math.ceil(remainingMs / (3600 * 1000));

              return (
                <div
                  key={item.id}
                  className="card-surface rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm">{item.title}</span>
                      <span className="text-xs font-black tabular-nums text-[var(--accent)]">
                        {formatRupees(item.amountPaise)}
                      </span>
                    </div>
                    <div className="text-xs text-[var(--text-muted)] mt-0.5">
                      {item.category} •{" "}
                      {item.status === "skipped"
                        ? "Skipped — money saved!"
                        : item.status === "bought"
                        ? "Purchased after waiting"
                        : ready
                        ? "24h complete — still want it?"
                        : `Cooling down (${hoursLeft}h left)`}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {item.status === "cooling" && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            resolveWishlistItem(item.id, "skipped")
                          }
                          className="rounded-xl px-3 py-1.5 text-xs font-bold bg-[var(--accent-soft)] text-[var(--accent)]"
                        >
                          Skip &amp; Save
                        </button>
                        <button
                          type="button"
                          disabled={!ready}
                          onClick={() => resolveWishlistItem(item.id, "bought")}
                          className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                            ready
                              ? "bg-[var(--accent)] text-black"
                              : "card-elevated opacity-50 cursor-not-allowed"
                          }`}
                        >
                          {ready ? "Buy & Log" : "Locked"}
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteWishlistItem(item.id)}
                      aria-label="Delete wish item"
                      className="p-1.5 rounded-lg card-elevated hover:text-[var(--danger)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </AppShell>
  );
}
