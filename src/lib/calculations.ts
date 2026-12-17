import {
  Budget,
  Goal,
  RecurringItem,
  Transaction,
  EXPENSE_CATEGORIES,
} from "./types";

/**
 * Rule 10: Convert rupee input at the UI boundary into whole paise (integers).
 */
export function rupeesToPaise(input: number | string): number {
  const cleaned =
    typeof input === "string" ? input.replace(/[₹,\s]/g, "") : String(input);
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return 0;
  }
  return Math.round(parsed * 100);
}

/**
 * Format whole paise as INR currency (e.g. ₹1,250 or ₹80.50).
 */
export function formatRupees(paise: number, showDecimalsIfWhole = false): string {
  const safe = Number.isFinite(paise) ? Math.trunc(paise) : 0;
  const isNegative = safe < 0;
  const absPaise = Math.abs(safe);
  const rupees = absPaise / 100;
  const hasPaise = absPaise % 100 !== 0;

  const formatted = rupees.toLocaleString("en-IN", {
    minimumFractionDigits: hasPaise || showDecimalsIfWhole ? 2 : 0,
    maximumFractionDigits: 2,
  });

  return `${isNegative ? "-" : ""}₹${formatted}`;
}

export function getTodayISO(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getMonthKey(dateISO: string): string {
  return dateISO.slice(0, 7);
}

export function getYearKey(dateISO: string): string {
  return dateISO.slice(0, 4);
}

export function getDaysInMonth(year: number, monthIndexZeroBased: number): number {
  return new Date(year, monthIndexZeroBased + 1, 0).getDate();
}

/**
 * Section 5: Daily total = sum of that day's expenses (paise)
 */
export function calculateDailyTotal(
  transactions: Transaction[],
  dateISO: string
): number {
  return transactions
    .filter((t) => t.type === "expense" && t.date === dateISO)
    .reduce((sum, t) => sum + t.amountPaise, 0);
}

/**
 * Section 5: Monthly total = sum of that month's expenses (paise)
 */
export function calculateMonthlyTotal(
  transactions: Transaction[],
  monthYYYYMM: string
): number {
  return transactions
    .filter((t) => t.type === "expense" && t.date.startsWith(monthYYYYMM))
    .reduce((sum, t) => sum + t.amountPaise, 0);
}

/**
 * Section 5: Yearly total = sum of that year's expenses (paise)
 */
export function calculateYearlyTotal(
  transactions: Transaction[],
  yearYYYY: string
): number {
  return transactions
    .filter((t) => t.type === "expense" && t.date.startsWith(yearYYYY))
    .reduce((sum, t) => sum + t.amountPaise, 0);
}

export function calculateMonthlyIncome(
  transactions: Transaction[],
  monthYYYYMM: string
): number {
  return transactions
    .filter((t) => t.type === "income" && t.date.startsWith(monthYYYYMM))
    .reduce((sum, t) => sum + t.amountPaise, 0);
}

/**
 * Section 5: Balance = income - expenses - money moved to goals (paise)
 */
export function calculateBalance(
  transactions: Transaction[],
  goals: Goal[]
): number {
  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amountPaise, 0);

  const totalExpenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amountPaise, 0);

  const movedToGoals = goals.reduce((sum, g) => sum + g.savedPaise, 0);

  return totalIncome - totalExpenses - movedToGoals;
}

/**
 * Reserved bills remaining for the current month from active recurring items.
 */
export function calculateReservedBillsForMonth(
  recurring: RecurringItem[],
  todayISO: string
): number {
  const monthKey = getMonthKey(todayISO);
  return recurring
    .filter(
      (r) =>
        r.active &&
        r.nextDate.startsWith(monthKey) &&
        r.nextDate >= todayISO
    )
    .reduce((sum, r) => sum + r.amountPaise, 0);
}

/**
 * Section 5: Safe to spend today = (budget - spent - reserved bills) / days left, including today
 */
export function calculateSafeToSpendToday(params: {
  budgetPaise: number;
  spentPaise: number;
  reservedBillsPaise: number;
  today?: Date;
}): number {
  const now = params.today ?? new Date();
  const daysInMonth = getDaysInMonth(now.getFullYear(), now.getMonth());
  const dayOfMonth = now.getDate();
  const daysLeftIncludingToday = Math.max(1, daysInMonth - dayOfMonth + 1);

  const remaining =
    params.budgetPaise - params.spentPaise - params.reservedBillsPaise;
  if (remaining <= 0) {
    return 0;
  }
  return Math.floor(remaining / daysLeftIncludingToday);
}

/**
 * Section 5: Savings rate = saved / income * 100
 */
export function calculateSavingsRate(
  savedPaise: number,
  incomePaise: number
): number {
  if (incomePaise <= 0 || savedPaise <= 0) {
    return 0;
  }
  return Math.round((savedPaise / incomePaise) * 1000) / 10;
}

/**
 * Section 5: Days to goal = remaining amount / average daily saving
 */
export function calculateDaysToGoal(
  remainingPaise: number,
  averageDailySavingPaise: number
): number | null {
  if (remainingPaise <= 0) return 0;
  if (averageDailySavingPaise <= 0) return null;
  return Math.ceil(remainingPaise / averageDailySavingPaise);
}

/**
 * Section 5: Month forecast = spent so far / days passed * days in month
 */
export function calculateMonthForecast(
  spentSoFarPaise: number,
  today = new Date()
): number {
  const daysPassed = Math.max(1, today.getDate());
  const daysInMonth = getDaysInMonth(today.getFullYear(), today.getMonth());
  return Math.round((spentSoFarPaise / daysPassed) * daysInMonth);
}

/**
 * Forgiving streak: counts consecutive days with at least one logged entry,
 * allowing 1 missed grace day so teens don't quit after missing a day (Section 2).
 */
export function calculateForgivingStreak(
  transactions: Transaction[],
  today = new Date()
): { days: number; loggedToday: boolean; graceUsed: boolean } {
  const datesSet = new Set(transactions.map((t) => t.date));
  const todayISO = getTodayISO(today);
  const loggedToday = datesSet.has(todayISO);

  let days = 0;
  let graceUsed = false;
  const cursor = new Date(today);
  if (!loggedToday) {
    cursor.setDate(cursor.getDate() - 1);
  }

  for (let i = 0; i < 365; i++) {
    const iso = getTodayISO(cursor);
    if (datesSet.has(iso)) {
      days += 1;
    } else if (!graceUsed && days > 0) {
      graceUsed = true;
    } else {
      break;
    }
    cursor.setDate(cursor.getDate() - 1);
  }

  return { days, loggedToday, graceUsed };
}

export interface UserLevelInfo {
  level: "Rookie" | "Saver" | "Builder" | "Boss";
  xp: number;
  nextLevel: string | null;
  progressPercent: number;
}

/**
 * Section 7: Game-like progress (Rookie -> Saver -> Builder -> Boss)
 */
export function calculateUserLevel(params: {
  transactionsCount: number;
  goalsCompleted: number;
  streakDays: number;
  totalSavedPaise: number;
}): UserLevelInfo {
  const xp =
    params.transactionsCount * 10 +
    params.streakDays * 25 +
    params.goalsCompleted * 100 +
    Math.floor(params.totalSavedPaise / 10000) * 15;

  if (xp >= 1000) {
    return { level: "Boss", xp, nextLevel: null, progressPercent: 100 };
  }
  if (xp >= 500) {
    return {
      level: "Builder",
      xp,
      nextLevel: "Boss",
      progressPercent: Math.round(((xp - 500) / 500) * 100),
    };
  }
  if (xp >= 150) {
    return {
      level: "Saver",
      xp,
      nextLevel: "Builder",
      progressPercent: Math.round(((xp - 150) / 350) * 100),
    };
  }
  return {
    level: "Rookie",
    xp,
    nextLevel: "Saver",
    progressPercent: Math.min(100, Math.round((xp / 150) * 100)),
  };
}

export interface CategoryBreakdownItem {
  category: string;
  amountPaise: number;
  percent: number;
}

export function calculateCategoryBreakdown(
  transactions: Transaction[],
  monthYYYYMM: string
): CategoryBreakdownItem[] {
  const monthlyExpenses = transactions.filter(
    (t) => t.type === "expense" && t.date.startsWith(monthYYYYMM)
  );
  const total = monthlyExpenses.reduce((s, t) => s + t.amountPaise, 0);
  const map = new Map<string, number>();

  for (const cat of EXPENSE_CATEGORIES) {
    map.set(cat, 0);
  }
  for (const tx of monthlyExpenses) {
    map.set(tx.category, (map.get(tx.category) ?? 0) + tx.amountPaise);
  }

  return Array.from(map.entries())
    .map(([category, amountPaise]) => ({
      category,
      amountPaise,
      percent: total > 0 ? Math.round((amountPaise / total) * 100) : 0,
    }))
    .filter((item) => item.amountPaise > 0)
    .sort((a, b) => b.amountPaise - a.amountPaise);
}

export interface WeeklyReportCard {
  thisWeekPaise: number;
  lastWeekPaise: number;
  needsPaise: number;
  wantsPaise: number;
  topWantCategory: string | null;
  insightMessage: string;
}

/**
 * Rule 3: Never shame the user. Neutral, supportive insights only.
 */
export function calculateWeeklyReport(
  transactions: Transaction[],
  today = new Date()
): WeeklyReportCard {
  const endThis = new Date(today);
  const startThis = new Date(today);
  startThis.setDate(startThis.getDate() - 6);

  const endLast = new Date(startThis);
  endLast.setDate(endLast.getDate() - 1);
  const startLast = new Date(endLast);
  startLast.setDate(startLast.getDate() - 6);

  const startThisISO = getTodayISO(startThis);
  const endThisISO = getTodayISO(endThis);
  const startLastISO = getTodayISO(startLast);
  const endLastISO = getTodayISO(endLast);

  const thisWeek = transactions.filter(
    (t) =>
      t.type === "expense" && t.date >= startThisISO && t.date <= endThisISO
  );
  const lastWeek = transactions.filter(
    (t) =>
      t.type === "expense" && t.date >= startLastISO && t.date <= endLastISO
  );

  const thisWeekPaise = thisWeek.reduce((s, t) => s + t.amountPaise, 0);
  const lastWeekPaise = lastWeek.reduce((s, t) => s + t.amountPaise, 0);
  const needsPaise = thisWeek
    .filter((t) => t.needOrWant === "need")
    .reduce((s, t) => s + t.amountPaise, 0);
  const wantsPaise = thisWeek
    .filter((t) => t.needOrWant === "want")
    .reduce((s, t) => s + t.amountPaise, 0);

  const wantByCategory = new Map<string, number>();
  for (const t of thisWeek) {
    if (t.needOrWant === "want") {
      wantByCategory.set(
        t.category,
        (wantByCategory.get(t.category) ?? 0) + t.amountPaise
      );
    }
  }
  const topWantEntry = Array.from(wantByCategory.entries()).sort(
    (a, b) => b[1] - a[1]
  )[0];
  const topWantCategory = topWantEntry ? topWantEntry[0] : null;

  let insightMessage =
    "Keep logging daily — 10 seconds a day keeps your budget clear.";
  if (thisWeekPaise === 0) {
    insightMessage =
      "No expenses logged in the last 7 days. Tap + whenever you spend.";
  } else if (lastWeekPaise > 0 && thisWeekPaise > lastWeekPaise) {
    const focusCat = topWantCategory ?? "spending";
    insightMessage = `${focusCat} is higher this week compared to last week. Small tweaks help hit your goal faster.`;
  } else if (lastWeekPaise > 0 && thisWeekPaise <= lastWeekPaise) {
    insightMessage =
      "Nice steady week — your spending stayed within or below last week's pace.";
  }

  return {
    thisWeekPaise,
    lastWeekPaise,
    needsPaise,
    wantsPaise,
    topWantCategory,
    insightMessage,
  };
}

export function getMonthlyBudgetPaise(
  budgets: Budget[],
  monthYYYYMM: string
): number {
  const totalBudget = budgets.find(
    (b) => b.month === monthYYYYMM && b.category === "TOTAL"
  );
  if (totalBudget) return totalBudget.limitPaise;
  const fallback = budgets.find((b) => b.category === "TOTAL");
  return fallback?.limitPaise ?? 200000; // Default ₹2,000 from Section 9 example
}
