"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Clock, Sparkles, Zap } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { getCategoryIcon } from "@/components/CategoryBadge";
import { useWallet } from "@/context/WalletContext";
import { getTodayISO, rupeesToPaise } from "@/lib/calculations";
import { parseQuickEntry } from "@/lib/nlpParser";
import {
  EXPENSE_CATEGORIES,
  ExpenseCategory,
  INCOME_CATEGORIES,
  NeedOrWant,
  PaymentMode,
  TransactionType,
} from "@/lib/types";

const QUICK_AMOUNTS = [10, 20, 50, 100, 200, 500];

export default function AddTransactionPage() {
  const router = useRouter();
  const { addTransaction, addWishlistItem } = useWallet();

  const [quickText, setQuickText] = useState("");
  const [type, setType] = useState<TransactionType>("expense");
  const [amountInput, setAmountInput] = useState("");
  const [category, setCategory] = useState<string>("Food");
  const [needOrWant, setNeedOrWant] = useState<NeedOrWant>("want");
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("upi");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(() => getTodayISO());
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSmartParse = (val: string) => {
    setQuickText(val);
    const parsed = parseQuickEntry(val);
    if (parsed) {
      setType(parsed.type);
      setAmountInput(String(parsed.amountPaise / 100));
      setCategory(parsed.category);
      setNeedOrWant(parsed.needOrWant);
      setPaymentMode(parsed.paymentMode);
      setNote(parsed.note);
    }
  };

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    setCategory(nextType === "expense" ? "Food" : "Pocket Money");
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const amountPaise = rupeesToPaise(amountInput);
    if (amountPaise <= 0) {
      setFeedback("Enter an amount greater than ₹0.");
      return;
    }

    addTransaction({
      type,
      amountPaise,
      category,
      needOrWant: type === "expense" ? needOrWant : undefined,
      paymentMode,
      note: note.trim() || category,
      date,
    });

    router.push("/home");
  };

  const handleSendToWishlist = () => {
    const amountPaise = rupeesToPaise(amountInput);
    if (amountPaise <= 0) {
      setFeedback("Enter an amount first to save to your 24h Wish List.");
      return;
    }
    const validCat = EXPENSE_CATEGORIES.includes(category as ExpenseCategory)
      ? (category as ExpenseCategory)
      : "Other";

    addWishlistItem({
      title: note.trim() || `${validCat} item`,
      amountPaise,
      category: validCat,
    });
    router.push("/goals");
  };

  const categoriesList =
    type === "expense" ? [...EXPENSE_CATEGORIES] : [...INCOME_CATEGORIES];

  return (
    <AppShell title="10-Second Entry">
      {/* Level 4 Natural Language Quick Bar */}
      <section className="card-surface rounded-3xl p-4 space-y-2 border-[var(--accent)]">
        <label className="flex items-center gap-1.5 text-xs font-bold text-[var(--accent)]">
          <Sparkles className="h-4 w-4" />
          Smart Quick Input (Optional)
        </label>
        <input
          type="text"
          value={quickText}
          onChange={(e) => handleSmartParse(e.target.value)}
          placeholder='Try: "80 samosa", "199 jio recharge", "500 pocket money"'
          className="w-full rounded-2xl px-4 py-3 text-sm card-elevated focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
        />
        <p className="text-[11px] text-[var(--text-muted)]">
          Automatically fills amount, category, and cash/UPI below.
        </p>
      </section>

      <form
        onSubmit={handleSave}
        className="card-surface rounded-3xl p-5 space-y-5"
      >
        {/* Expense / Income Toggle */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl card-elevated">
          <button
            type="button"
            onClick={() => handleTypeChange("expense")}
            className={`rounded-xl py-2.5 text-sm font-bold transition ${
              type === "expense"
                ? "bg-[var(--accent)] text-black"
                : "text-[var(--text-muted)]"
            }`}
          >
            Expense
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange("income")}
            className={`rounded-xl py-2.5 text-sm font-bold transition ${
              type === "income"
                ? "bg-[var(--accent)] text-black"
                : "text-[var(--text-muted)]"
            }`}
          >
            Income
          </button>
        </div>

        {/* Amount Input + Quick Chips */}
        <div className="space-y-2.5">
          <label className="block text-xs font-semibold text-[var(--text-muted)]">
            Amount (₹)
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-black text-[var(--accent)]">
              ₹
            </span>
            <input
              type="number"
              inputMode="decimal"
              step="0.01"
              min="1"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              placeholder="0"
              className="w-full rounded-2xl pl-10 pr-4 py-3.5 text-3xl font-black tabular-nums card-elevated focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {QUICK_AMOUNTS.map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setAmountInput(String(amt))}
                className="rounded-xl px-3 py-1.5 text-xs font-bold tabular-nums card-elevated hover:border-[var(--accent)]"
              >
                ₹{amt}
              </button>
            ))}
          </div>
        </div>

        {/* Category Grid (Thumb friendly with icons + text labels) */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-[var(--text-muted)]">
            Category
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {categoriesList.map((cat) => {
              const selected = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`flex items-center gap-2 rounded-xl px-3 py-3 text-xs font-bold transition ${
                    selected
                      ? "bg-[var(--accent)] text-black"
                      : "card-elevated hover:opacity-90"
                  }`}
                >
                  {getCategoryIcon(cat, "h-4 w-4 shrink-0")}
                  <span className="truncate">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Need vs Want + Payment Mode */}
        <div className="grid sm:grid-cols-2 gap-4">
          {type === "expense" && (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[var(--text-muted)]">
                Need or Want?
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(["need", "want"] as NeedOrWant[]).map((nw) => (
                  <button
                    key={nw}
                    type="button"
                    onClick={() => setNeedOrWant(nw)}
                    className={`rounded-xl py-2.5 text-xs font-bold capitalize ${
                      needOrWant === nw
                        ? "bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]"
                        : "card-elevated"
                    }`}
                  >
                    {nw}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[var(--text-muted)]">
              Paid via (tag only — never asks PIN)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(["upi", "cash"] as PaymentMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setPaymentMode(mode)}
                  className={`rounded-xl py-2.5 text-xs font-bold uppercase ${
                    paymentMode === mode
                      ? "bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]"
                      : "card-elevated"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Note & Date */}
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
              Short Note
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Samosa after school"
              className="w-full rounded-xl px-3.5 py-2.5 text-sm card-elevated focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl px-3.5 py-2.5 text-sm card-elevated focus:outline-none"
            />
          </div>
        </div>

        {feedback && (
          <div className="text-xs font-semibold text-[var(--danger)]">
            {feedback}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <button
            type="submit"
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-extrabold bg-[var(--accent)] text-black hover:opacity-90 cursor-pointer"
          >
            <Check className="h-4 w-4 stroke-[2.5]" />
            Save {type === "expense" ? "Expense" : "Income"}
          </button>

          {type === "expense" && (
            <button
              type="button"
              onClick={handleSendToWishlist}
              className="inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-xs font-bold card-elevated hover:border-[var(--accent)] cursor-pointer"
            >
              <Clock className="h-4 w-4 text-[var(--accent)]" />
              Wait 24h (Wish List)
            </button>
          )}
        </div>

        <div className="flex items-center justify-center gap-1.5 text-[11px] text-[var(--text-muted)]">
          <Zap className="h-3.5 w-3.5 text-[var(--accent)]" />
          Stored as whole paise integers — accurate to the last paisa.
        </div>
      </form>
    </AppShell>
  );
}
