import { describe, expect, it } from "vitest";
import {
  calculateBalance,
  calculateDailyTotal,
  calculateDaysToGoal,
  calculateForgivingStreak,
  calculateMonthForecast,
  calculateMonthlyTotal,
  calculateSafeToSpendToday,
  calculateSavingsRate,
  calculateWeeklyReport,
  calculateYearlyTotal,
  formatRupees,
  rupeesToPaise,
} from "./calculations";
import { Goal, Transaction } from "./types";

const sampleTransactions: Transaction[] = [
  {
    id: "1",
    userId: "u1",
    type: "income",
    amountPaise: 200000, // ₹2000
    category: "Pocket Money",
    paymentMode: "upi",
    note: "Monthly pocket money",
    date: "2026-12-01",
    createdAt: "2026-12-01",
  },
  {
    id: "2",
    userId: "u1",
    type: "expense",
    amountPaise: 4000, // ₹40
    category: "Food",
    needOrWant: "want",
    paymentMode: "cash",
    note: "Samosa",
    date: "2026-12-10",
    createdAt: "2026-12-10",
  },
  {
    id: "3",
    userId: "u1",
    type: "expense",
    amountPaise: 19900, // ₹199
    category: "Recharge",
    needOrWant: "need",
    paymentMode: "upi",
    note: "Data pack",
    date: "2026-12-10",
    createdAt: "2026-12-10",
  },
  {
    id: "4",
    userId: "u1",
    type: "expense",
    amountPaise: 10000, // ₹100
    category: "Study",
    needOrWant: "need",
    paymentMode: "cash",
    note: "Notebook",
    date: "2026-11-20",
    createdAt: "2026-11-20",
  },
];

const sampleGoals: Goal[] = [
  {
    id: "g1",
    userId: "u1",
    title: "Cricket Bat",
    targetPaise: 250000,
    savedPaise: 60000, // ₹600 moved to goals
    createdAt: "2026-12-01",
  },
];

describe("Rule 10: Integer paise conversions and formatting", () => {
  it("converts rupee inputs cleanly to whole integer paise", () => {
    expect(rupeesToPaise(19.99)).toBe(1999);
    expect(rupeesToPaise("80")).toBe(8000);
    expect(rupeesToPaise("₹1,250.50")).toBe(125050);
    expect(rupeesToPaise("-50")).toBe(0);
    expect(rupeesToPaise("abc")).toBe(0);
  });

  it("formats paise as INR strings", () => {
    expect(formatRupees(200000)).toBe("₹2,000");
    expect(formatRupees(8050)).toBe("₹80.50");
    expect(formatRupees(-5000)).toBe("-₹50");
  });
});

describe("Section 5: Core financial calculations", () => {
  it("computes daily, monthly, and yearly totals", () => {
    expect(calculateDailyTotal(sampleTransactions, "2026-12-10")).toBe(23900);
    expect(calculateMonthlyTotal(sampleTransactions, "2026-12")).toBe(23900);
    expect(calculateYearlyTotal(sampleTransactions, "2026")).toBe(33900);
  });

  it("computes balance = income - expenses - money moved to goals", () => {
    // 200000 - (4000 + 19900 + 10000) - 60000 = 106100
    expect(calculateBalance(sampleTransactions, sampleGoals)).toBe(106100);
  });

  it("computes safe to spend today including today", () => {
    // Dec 17 has 15 days left (17..31 inclusive)
    const today = new Date(2026, 11, 17);
    const safe = calculateSafeToSpendToday({
      budgetPaise: 200000,
      spentPaise: 30000,
      reservedBillsPaise: 20000,
      today,
    });
    // (200000 - 30000 - 20000) / 15 = 150000 / 15 = 10000
    expect(safe).toBe(10000);
  });

  it("clamps safe to spend today at 0 when overspent", () => {
    const safe = calculateSafeToSpendToday({
      budgetPaise: 50000,
      spentPaise: 60000,
      reservedBillsPaise: 0,
      today: new Date(2026, 11, 17),
    });
    expect(safe).toBe(0);
  });

  it("computes savings rate, days to goal, and month-end forecast", () => {
    expect(calculateSavingsRate(60000, 200000)).toBe(30);
    expect(calculateDaysToGoal(190000, 2000)).toBe(95);
    expect(calculateDaysToGoal(0, 2000)).toBe(0);
    // Dec 15: spent 15000 -> forecast = 15000 / 15 * 31 = 31000
    expect(calculateMonthForecast(15000, new Date(2026, 11, 15))).toBe(31000);
  });
});

describe("Habit and Rule 3 checks", () => {
  it("supports forgiving streak with 1 missed day", () => {
    const today = new Date(2026, 11, 17);
    const txs: Transaction[] = [
      { ...sampleTransactions[1], date: "2026-12-17" },
      { ...sampleTransactions[1], id: "a", date: "2026-12-15" }, // missed 16th
      { ...sampleTransactions[1], id: "b", date: "2026-12-14" },
    ];
    const streak = calculateForgivingStreak(txs, today);
    expect(streak.days).toBe(3);
    expect(streak.graceUsed).toBe(true);
  });

  it("never uses shaming words in weekly report insights", () => {
    const report = calculateWeeklyReport(
      sampleTransactions,
      new Date(2026, 11, 12)
    );
    expect(report.insightMessage.toLowerCase()).not.toContain("waste");
    expect(report.insightMessage.toLowerCase()).not.toContain("bad");
    expect(report.insightMessage.toLowerCase()).not.toContain("stupid");
  });
});
