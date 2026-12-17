"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Edit3,
  Plus,
  Repeat,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CategoryBadge } from "@/components/CategoryBadge";
import { useWallet } from "@/context/WalletContext";
import {
  calculateDailyTotal,
  calculateMonthlyTotal,
  calculateYearlyTotal,
  formatRupees,
  getMonthKey,
  getTodayISO,
  getYearKey,
  rupeesToPaise,
} from "@/lib/calculations";
import { EXPENSE_CATEGORIES, ExpenseCategory, Transaction } from "@/lib/types";

type TabType = "transactions" | "debts" | "recurring";

export default function HistoryPage() {
  const {
    state,
    updateTransaction,
    deleteTransaction,
    addDebt,
    toggleDebtSettled,
    deleteDebt,
    addRecurring,
    toggleRecurringActive,
    deleteRecurring,
  } = useWallet();

  const [tab, setTab] = useState<TabType>("transactions");
  const [period, setPeriod] = useState<"day" | "month" | "year" | "all">(
    "month"
  );
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  // Edit transaction state
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [editAmount, setEditAmount] = useState("");
  const [editNote, setEditNote] = useState("");
  const [editCategory, setEditCategory] = useState("");

  // New Debt state
  const [person, setPerson] = useState("");
  const [debtAmount, setDebtAmount] = useState("");
  const [debtDirection, setDebtDirection] = useState<"lent" | "borrowed">(
    "lent"
  );
  const [debtNote, setDebtNote] = useState("");

  // New Recurring state
  const [recTitle, setRecTitle] = useState("");
  const [recAmount, setRecAmount] = useState("");
  const [recCat, setRecCat] = useState<ExpenseCategory>("Recharge");
  const [recFreq, setRecFreq] = useState<"weekly" | "monthly" | "yearly">(
    "monthly"
  );
  const [recDate, setRecDate] = useState(() => getTodayISO());

  const todayISO = getTodayISO();
  const monthKey = getMonthKey(todayISO);
  const yearKey = getYearKey(todayISO);

  const dayTotal = calculateDailyTotal(state.transactions, todayISO);
  const monthTotal = calculateMonthlyTotal(state.transactions, monthKey);
  const yearTotal = calculateYearlyTotal(state.transactions, yearKey);

  const filteredTx = useMemo(() => {
    return [...state.transactions]
      .filter((t) => {
        if (period === "day" && t.date !== todayISO) return false;
        if (period === "month" && !t.date.startsWith(monthKey)) return false;
        if (period === "year" && !t.date.startsWith(yearKey)) return false;
        if (categoryFilter !== "ALL" && t.category !== categoryFilter)
          return false;
        if (
          search.trim() &&
          !`${t.note} ${t.category}`
            .toLowerCase()
            .includes(search.trim().toLowerCase())
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [state.transactions, period, todayISO, monthKey, yearKey, categoryFilter, search]);

  const startEdit = (tx: Transaction) => {
    setEditingTx(tx);
    setEditAmount(String(tx.amountPaise / 100));
    setEditNote(tx.note);
    setEditCategory(tx.category);
  };

  const saveEdit = () => {
    if (!editingTx) return;
    const paise = rupeesToPaise(editAmount);
    if (paise <= 0) return;
    updateTransaction(editingTx.id, {
      amountPaise: paise,
      note: editNote.trim() || editCategory,
      category: editCategory,
    });
    setEditingTx(null);
  };

  const handleAddDebt = (e: React.FormEvent) => {
    e.preventDefault();
    const paise = rupeesToPaise(debtAmount);
    if (!person.trim() || paise <= 0) return;
    addDebt({
      person: person.trim(),
      amountPaise: paise,
      direction: debtDirection,
      note: debtNote.trim(),
    });
    setPerson("");
    setDebtAmount("");
    setDebtNote("");
  };

  const handleAddRecurring = (e: React.FormEvent) => {
    e.preventDefault();
    const paise = rupeesToPaise(recAmount);
    if (!recTitle.trim() || paise <= 0) return;
    addRecurring({
      title: recTitle.trim(),
      amountPaise: paise,
      category: recCat,
      frequency: recFreq,
      nextDate: recDate,
      active: true,
    });
    setRecTitle("");
    setRecAmount("");
  };

  return (
    <AppShell title="History, Friends & Bills">
      {/* Top Day / Month / Year Totals */}
      <section className="grid grid-cols-3 gap-3">
        <div className="card-surface rounded-2xl p-3.5">
          <div className="text-[11px] text-[var(--text-muted)]">Today</div>
          <div className="text-lg font-black tabular-nums">
            {formatRupees(dayTotal)}
          </div>
        </div>
        <div className="card-surface rounded-2xl p-3.5">
          <div className="text-[11px] text-[var(--text-muted)]">This Month</div>
          <div className="text-lg font-black tabular-nums">
            {formatRupees(monthTotal)}
          </div>
        </div>
        <div className="card-surface rounded-2xl p-3.5">
          <div className="text-[11px] text-[var(--text-muted)]">This Year</div>
          <div className="text-lg font-black tabular-nums">
            {formatRupees(yearTotal)}
          </div>
        </div>
      </section>

      {/* Section Tabs */}
      <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl card-surface">
        <button
          type="button"
          onClick={() => setTab("transactions")}
          className={`rounded-xl py-2.5 text-xs font-bold ${
            tab === "transactions"
              ? "bg-[var(--accent)] text-black"
              : "text-[var(--text-muted)]"
          }`}
        >
          Entries ({state.transactions.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("debts")}
          className={`rounded-xl py-2.5 text-xs font-bold inline-flex items-center justify-center gap-1 ${
            tab === "debts"
              ? "bg-[var(--accent)] text-black"
              : "text-[var(--text-muted)]"
          }`}
        >
          <Users className="h-3.5 w-3.5" />
          Lent/Borrowed
        </button>
        <button
          type="button"
          onClick={() => setTab("recurring")}
          className={`rounded-xl py-2.5 text-xs font-bold inline-flex items-center justify-center gap-1 ${
            tab === "recurring"
              ? "bg-[var(--accent)] text-black"
              : "text-[var(--text-muted)]"
          }`}
        >
          <Repeat className="h-3.5 w-3.5" />
          Bills ({state.recurring.length})
        </button>
      </div>

      {/* Transactions Tab */}
      {tab === "transactions" && (
        <section className="card-surface rounded-3xl p-4 space-y-4">
          <div className="flex flex-wrap gap-2 items-center justify-between">
            <div className="flex gap-1.5">
              {(["day", "month", "year", "all"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold capitalize ${
                    period === p
                      ? "bg-[var(--accent)] text-black"
                      : "card-elevated"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl px-3 py-1.5 text-xs font-semibold card-elevated"
            >
              <option value="ALL">All Categories</option>
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search note or category..."
              className="w-full rounded-xl pl-9 pr-3 py-2 text-sm card-elevated focus:outline-none"
            />
          </div>

          {editingTx && (
            <div className="card-elevated rounded-2xl p-4 space-y-3 border-[var(--accent)]">
              <div className="text-xs font-bold text-[var(--accent)]">
                Edit Entry ({editingTx.date})
              </div>
              <div className="grid sm:grid-cols-3 gap-2">
                <input
                  type="number"
                  step="0.01"
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                  className="rounded-xl px-3 py-2 text-sm card-surface"
                  placeholder="Amount (₹)"
                />
                <input
                  type="text"
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="rounded-xl px-3 py-2 text-sm card-surface"
                  placeholder="Category"
                />
                <input
                  type="text"
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  className="rounded-xl px-3 py-2 text-sm card-surface"
                  placeholder="Note"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={saveEdit}
                  className="rounded-xl px-4 py-2 text-xs font-bold bg-[var(--accent)] text-black"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setEditingTx(null)}
                  className="rounded-xl px-4 py-2 text-xs font-semibold card-surface"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {filteredTx.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)] text-center py-6">
              No entries match this filter.
            </p>
          ) : (
            <div className="space-y-2">
              {filteredTx.map((tx) => (
                <div
                  key={tx.id}
                  className="card-elevated rounded-2xl p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <CategoryBadge category={tx.category} />
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {tx.date} • {tx.paymentMode.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-sm font-medium truncate">{tx.note}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-sm font-black tabular-nums ${
                        tx.type === "income"
                          ? "text-[var(--accent)]"
                          : "text-[var(--text)]"
                      }`}
                    >
                      {tx.type === "income" ? "+" : "−"}
                      {formatRupees(tx.amountPaise)}
                    </span>
                    <button
                      type="button"
                      onClick={() => startEdit(tx)}
                      aria-label="Edit entry"
                      className="p-1.5 rounded-lg card-surface hover:text-[var(--accent)]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTransaction(tx.id)}
                      aria-label="Delete entry"
                      className="p-1.5 rounded-lg card-surface hover:text-[var(--danger)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Lent / Borrowed Tab */}
      {tab === "debts" && (
        <section className="space-y-4">
          <form
            onSubmit={handleAddDebt}
            className="card-surface rounded-3xl p-4 space-y-3"
          >
            <h2 className="font-bold text-sm">
              Track Small Debts Between Friends
            </h2>
            <div className="grid sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={person}
                onChange={(e) => setPerson(e.target.value)}
                placeholder="Friend's name"
                className="rounded-xl px-3 py-2 text-sm card-elevated"
              />
              <input
                type="number"
                step="0.01"
                value={debtAmount}
                onChange={(e) => setDebtAmount(e.target.value)}
                placeholder="Amount (₹)"
                className="rounded-xl px-3 py-2 text-sm card-elevated"
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDebtDirection("lent")}
                  className={`rounded-xl py-2 text-xs font-bold ${
                    debtDirection === "lent"
                      ? "bg-[var(--accent)] text-black"
                      : "card-elevated"
                  }`}
                >
                  I Lent
                </button>
                <button
                  type="button"
                  onClick={() => setDebtDirection("borrowed")}
                  className={`rounded-xl py-2 text-xs font-bold ${
                    debtDirection === "borrowed"
                      ? "bg-[var(--accent)] text-black"
                      : "card-elevated"
                  }`}
                >
                  I Borrowed
                </button>
              </div>
              <input
                type="text"
                value={debtNote}
                onChange={(e) => setDebtNote(e.target.value)}
                placeholder="Reason (e.g. Canteen roll)"
                className="rounded-xl px-3 py-2 text-sm card-elevated"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold bg-[var(--accent)] text-black"
            >
              <Plus className="h-4 w-4" />
              Add Friend Entry
            </button>
          </form>

          <div className="card-surface rounded-3xl p-4 space-y-2">
            {state.debts.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)] text-center py-4">
                No pending lent or borrowed entries.
              </p>
            ) : (
              state.debts.map((d) => (
                <div
                  key={d.id}
                  className={`card-elevated rounded-2xl p-3.5 flex items-center justify-between gap-3 ${
                    d.settled ? "opacity-60" : ""
                  }`}
                >
                  <div>
                    <div className="text-sm font-bold">
                      {d.person}{" "}
                      <span className="text-xs font-normal text-[var(--text-muted)]">
                        •{" "}
                        {d.direction === "lent"
                          ? "Owes you"
                          : "You owe them"}
                      </span>
                    </div>
                    {d.note && (
                      <div className="text-xs text-[var(--text-muted)]">
                        {d.note}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-black tabular-nums text-sm">
                      {formatRupees(d.amountPaise)}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleDebtSettled(d.id)}
                      className={`rounded-xl px-2.5 py-1.5 text-xs font-bold inline-flex items-center gap-1 ${
                        d.settled
                          ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                          : "card-surface"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {d.settled ? "Settled" : "Settle"}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteDebt(d.id)}
                      aria-label="Delete debt"
                      className="p-1.5 rounded-lg card-surface hover:text-[var(--danger)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* Recurring Bills Tab */}
      {tab === "recurring" && (
        <section className="space-y-4">
          <form
            onSubmit={handleAddRecurring}
            className="card-surface rounded-3xl p-4 space-y-3"
          >
            <h2 className="font-bold text-sm">
              Recurring Bills &amp; Recharge Reminders
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Active bills in the current month are automatically reserved from
              your &ldquo;Safe to spend today&rdquo;.
            </p>
            <div className="grid sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={recTitle}
                onChange={(e) => setRecTitle(e.target.value)}
                placeholder="Bill name (e.g. Jio Recharge)"
                className="rounded-xl px-3 py-2 text-sm card-elevated"
              />
              <input
                type="number"
                step="0.01"
                value={recAmount}
                onChange={(e) => setRecAmount(e.target.value)}
                placeholder="Amount (₹)"
                className="rounded-xl px-3 py-2 text-sm card-elevated"
              />
            </div>
            <div className="grid sm:grid-cols-3 gap-2">
              <select
                value={recCat}
                onChange={(e) => setRecCat(e.target.value as ExpenseCategory)}
                className="rounded-xl px-3 py-2 text-sm card-elevated"
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={recFreq}
                onChange={(e) =>
                  setRecFreq(e.target.value as "weekly" | "monthly" | "yearly")
                }
                className="rounded-xl px-3 py-2 text-sm card-elevated"
              >
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
              <input
                type="date"
                value={recDate}
                onChange={(e) => setRecDate(e.target.value)}
                className="rounded-xl px-3 py-2 text-sm card-elevated"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold bg-[var(--accent)] text-black"
            >
              <Plus className="h-4 w-4" />
              Add Reminder
            </button>
          </form>

          <div className="card-surface rounded-3xl p-4 space-y-2">
            {state.recurring.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)] text-center py-4">
                No recurring reminders yet.
              </p>
            ) : (
              state.recurring.map((r) => (
                <div
                  key={r.id}
                  className="card-elevated rounded-2xl p-3.5 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-bold">{r.title}</div>
                    <div className="text-xs text-[var(--text-muted)]">
                      {r.category} • {r.frequency} • Next: {r.nextDate}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-black tabular-nums text-sm">
                      {formatRupees(r.amountPaise)}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleRecurringActive(r.id)}
                      className={`rounded-xl px-2.5 py-1.5 text-xs font-bold ${
                        r.active
                          ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                          : "card-surface text-[var(--text-muted)]"
                      }`}
                    >
                      {r.active ? "Active" : "Paused"}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteRecurring(r.id)}
                      aria-label="Delete recurring"
                      className="p-1.5 rounded-lg card-surface hover:text-[var(--danger)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}
    </AppShell>
  );
}
