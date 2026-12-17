export type AgeBand = "13-15" | "16-17" | "18-19";

export const EXPENSE_CATEGORIES = [
  "Food",
  "Travel",
  "Study",
  "Games",
  "Clothes",
  "Recharge",
  "Friends",
  "Other",
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export const INCOME_CATEGORIES = [
  "Pocket Money",
  "Tutoring",
  "Skills / Freelance",
  "Gift",
  "Other",
] as const;

export type IncomeCategory = (typeof INCOME_CATEGORIES)[number];

export type TransactionType = "expense" | "income";
export type NeedOrWant = "need" | "want";
export type PaymentMode = "cash" | "upi";

export interface UserProfile {
  id: string;
  name: string;
  ageBand: AgeBand;
  guardianConsent: boolean;
  guardianEmail?: string;
  guardianConsentCode?: string;
  guardianVerifiedAt?: string;
  parentViewEnabled: boolean;
  currency: "INR";
  createdAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  /** Whole paise (integer), never decimals (Rule 10) */
  amountPaise: number;
  category: string;
  needOrWant?: NeedOrWant;
  paymentMode: PaymentMode;
  note: string;
  /** YYYY-MM-DD */
  date: string;
  createdAt: string;
}

export interface Budget {
  id: string;
  userId: string;
  /** YYYY-MM */
  month: string;
  /** 'TOTAL' for overall monthly budget or an ExpenseCategory */
  category: string;
  limitPaise: number;
}

export interface Goal {
  id: string;
  userId: string;
  title: string;
  targetPaise: number;
  savedPaise: number;
  /** YYYY-MM-DD */
  deadline?: string;
  createdAt: string;
}

export interface RecurringItem {
  id: string;
  userId: string;
  title: string;
  amountPaise: number;
  category: ExpenseCategory;
  frequency: "weekly" | "monthly" | "yearly";
  /** YYYY-MM-DD */
  nextDate: string;
  active: boolean;
}

export interface DebtItem {
  id: string;
  userId: string;
  person: string;
  amountPaise: number;
  direction: "lent" | "borrowed";
  note: string;
  settled: boolean;
  createdAt: string;
}

export interface WishlistItem {
  id: string;
  userId: string;
  title: string;
  amountPaise: number;
  category: ExpenseCategory;
  /** ISO timestamp when item entered 24-hour cooling period */
  addedAt: string;
  status: "cooling" | "bought" | "skipped";
}

export interface SideIncomeProject {
  id: string;
  skill: string;
  title: string;
  earnedPaise: number;
  stage: "learning" | "samples" | "first-client" | "earning";
  parentApproved: boolean;
  updatedAt: string;
}

export interface ChallengeProgress {
  startedAt: string;
  completedDays: number[];
}

export type ThemeMode = "dark" | "light";

export interface AppState {
  profile: UserProfile | null;
  theme: ThemeMode;
  transactions: Transaction[];
  budgets: Budget[];
  goals: Goal[];
  recurring: RecurringItem[];
  debts: DebtItem[];
  wishlist: WishlistItem[];
  sideIncomeProjects: SideIncomeProject[];
  challenge: ChallengeProgress;
  streakFreezesUsed: number;
  isDemoData: boolean;
}
