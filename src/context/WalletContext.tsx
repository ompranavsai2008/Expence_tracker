"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { createDemoState, createEmptyState } from "@/lib/demoData";
import { clearAppState, loadAppState, saveAppState } from "@/lib/storage";
import {
  AppState,
  Budget,
  DebtItem,
  Goal,
  RecurringItem,
  SideIncomeProject,
  ThemeMode,
  Transaction,
  UserProfile,
  WishlistItem,
} from "@/lib/types";
import { getMonthKey, getTodayISO } from "@/lib/calculations";

function makeId(prefix: string): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

interface WalletContextValue {
  state: AppState;
  hydrated: boolean;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  loadDemoProfile: (name?: string) => void;
  signUpProfile: (
    profile: Omit<UserProfile, "id" | "createdAt" | "currency"> & {
      monthlyBudgetPaise?: number;
    }
  ) => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  addTransaction: (
    tx: Omit<Transaction, "id" | "userId" | "createdAt">
  ) => void;
  updateTransaction: (
    id: string,
    patch: Partial<Omit<Transaction, "id" | "userId" | "createdAt">>
  ) => void;
  deleteTransaction: (id: string) => void;
  upsertBudget: (month: string, category: string, limitPaise: number) => void;
  addGoal: (
    goal: Omit<Goal, "id" | "userId" | "createdAt" | "savedPaise"> & {
      savedPaise?: number;
    }
  ) => void;
  addFundsToGoal: (goalId: string, amountPaise: number) => void;
  deleteGoal: (goalId: string) => void;
  addRecurring: (item: Omit<RecurringItem, "id" | "userId">) => void;
  toggleRecurringActive: (id: string) => void;
  deleteRecurring: (id: string) => void;
  addDebt: (
    debt: Omit<DebtItem, "id" | "userId" | "createdAt" | "settled">
  ) => void;
  toggleDebtSettled: (id: string) => void;
  deleteDebt: (id: string) => void;
  addWishlistItem: (
    item: Omit<WishlistItem, "id" | "userId" | "addedAt" | "status">
  ) => void;
  resolveWishlistItem: (
    id: string,
    decision: "bought" | "skipped"
  ) => void;
  deleteWishlistItem: (id: string) => void;
  addSideIncomeProject: (
    project: Omit<SideIncomeProject, "id" | "updatedAt">
  ) => void;
  updateSideIncomeProject: (
    id: string,
    patch: Partial<Omit<SideIncomeProject, "id">>
  ) => void;
  toggleChallengeDay: (dayNumber: number) => void;
  deleteAllUserData: () => void;
}

const WalletContext = createContext<WalletContextValue | null>(null);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => createEmptyState());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const loaded = loadAppState();
    setState(loaded);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveAppState(state);
    const root = document.documentElement;
    root.classList.remove("dark", "light");
    root.classList.add(state.theme);
  }, [state, hydrated]);

  const setTheme = useCallback((theme: ThemeMode) => {
    setState((prev) => ({ ...prev, theme }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === "dark" ? "light" : "dark",
    }));
  }, []);

  const loadDemoProfile = useCallback((name?: string) => {
    setState((prev) => ({
      ...createDemoState(name),
      theme: prev.theme,
    }));
  }, []);

  const signUpProfile = useCallback(
    (
      input: Omit<UserProfile, "id" | "createdAt" | "currency"> & {
        monthlyBudgetPaise?: number;
      }
    ) => {
      const userId = makeId("usr");
      const now = new Date().toISOString();
      const monthKey = getMonthKey(getTodayISO());
      const { monthlyBudgetPaise, ...profileFields } = input;
      const budgetLimit =
        monthlyBudgetPaise && monthlyBudgetPaise > 0
          ? monthlyBudgetPaise
          : 200000;

      const newProfile: UserProfile = {
        ...profileFields,
        id: userId,
        currency: "INR",
        createdAt: now,
      };

      const initialBudget: Budget = {
        id: makeId("bgt"),
        userId,
        month: monthKey,
        category: "TOTAL",
        limitPaise: budgetLimit,
      };

      setState((prev) => ({
        ...createEmptyState(),
        theme: prev.theme,
        profile: newProfile,
        budgets: [initialBudget],
        isDemoData: false,
      }));
    },
    []
  );

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setState((prev) => {
      if (!prev.profile) return prev;
      return { ...prev, profile: { ...prev.profile, ...patch } };
    });
  }, []);

  const addTransaction = useCallback(
    (tx: Omit<Transaction, "id" | "userId" | "createdAt">) => {
      setState((prev) => {
        const userId = prev.profile?.id ?? "local-user";
        const nextTx: Transaction = {
          ...tx,
          id: makeId("tx"),
          userId,
          createdAt: new Date().toISOString(),
        };
        return {
          ...prev,
          transactions: [nextTx, ...prev.transactions],
        };
      });
    },
    []
  );

  const updateTransaction = useCallback(
    (
      id: string,
      patch: Partial<Omit<Transaction, "id" | "userId" | "createdAt">>
    ) => {
      setState((prev) => ({
        ...prev,
        transactions: prev.transactions.map((t) =>
          t.id === id ? { ...t, ...patch } : t
        ),
      }));
    },
    []
  );

  const deleteTransaction = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== id),
    }));
  }, []);

  const upsertBudget = useCallback(
    (month: string, category: string, limitPaise: number) => {
      setState((prev) => {
        const userId = prev.profile?.id ?? "local-user";
        const existingIndex = prev.budgets.findIndex(
          (b) => b.month === month && b.category === category
        );
        if (existingIndex >= 0) {
          const updated = [...prev.budgets];
          updated[existingIndex] = {
            ...updated[existingIndex],
            limitPaise,
          };
          return { ...prev, budgets: updated };
        }
        return {
          ...prev,
          budgets: [
            ...prev.budgets,
            { id: makeId("bgt"), userId, month, category, limitPaise },
          ],
        };
      });
    },
    []
  );

  const addGoal = useCallback(
    (
      goal: Omit<Goal, "id" | "userId" | "createdAt" | "savedPaise"> & {
        savedPaise?: number;
      }
    ) => {
      setState((prev) => ({
        ...prev,
        goals: [
          ...prev.goals,
          {
            ...goal,
            id: makeId("goal"),
            userId: prev.profile?.id ?? "local-user",
            savedPaise: goal.savedPaise ?? 0,
            createdAt: new Date().toISOString(),
          },
        ],
      }));
    },
    []
  );

  const addFundsToGoal = useCallback((goalId: string, amountPaise: number) => {
    if (amountPaise <= 0) return;
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) =>
        g.id === goalId
          ? { ...g, savedPaise: g.savedPaise + amountPaise }
          : g
      ),
    }));
  }, []);

  const deleteGoal = useCallback((goalId: string) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.filter((g) => g.id !== goalId),
    }));
  }, []);

  const addRecurring = useCallback(
    (item: Omit<RecurringItem, "id" | "userId">) => {
      setState((prev) => ({
        ...prev,
        recurring: [
          ...prev.recurring,
          {
            ...item,
            id: makeId("rec"),
            userId: prev.profile?.id ?? "local-user",
          },
        ],
      }));
    },
    []
  );

  const toggleRecurringActive = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      recurring: prev.recurring.map((r) =>
        r.id === id ? { ...r, active: !r.active } : r
      ),
    }));
  }, []);

  const deleteRecurring = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      recurring: prev.recurring.filter((r) => r.id !== id),
    }));
  }, []);

  const addDebt = useCallback(
    (debt: Omit<DebtItem, "id" | "userId" | "createdAt" | "settled">) => {
      setState((prev) => ({
        ...prev,
        debts: [
          {
            ...debt,
            id: makeId("dbt"),
            userId: prev.profile?.id ?? "local-user",
            settled: false,
            createdAt: new Date().toISOString(),
          },
          ...prev.debts,
        ],
      }));
    },
    []
  );

  const toggleDebtSettled = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      debts: prev.debts.map((d) =>
        d.id === id ? { ...d, settled: !d.settled } : d
      ),
    }));
  }, []);

  const deleteDebt = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      debts: prev.debts.filter((d) => d.id !== id),
    }));
  }, []);

  const addWishlistItem = useCallback(
    (item: Omit<WishlistItem, "id" | "userId" | "addedAt" | "status">) => {
      setState((prev) => ({
        ...prev,
        wishlist: [
          {
            ...item,
            id: makeId("wsh"),
            userId: prev.profile?.id ?? "local-user",
            addedAt: new Date().toISOString(),
            status: "cooling",
          },
          ...prev.wishlist,
        ],
      }));
    },
    []
  );

  const resolveWishlistItem = useCallback(
    (id: string, decision: "bought" | "skipped") => {
      setState((prev) => {
        const target = prev.wishlist.find((w) => w.id === id);
        if (!target) return prev;
        const updatedWishlist = prev.wishlist.map((w) =>
          w.id === id ? { ...w, status: decision } : w
        );

        if (decision === "bought") {
          const newTx: Transaction = {
            id: makeId("tx"),
            userId: prev.profile?.id ?? "local-user",
            type: "expense",
            amountPaise: target.amountPaise,
            category: target.category,
            needOrWant: "want",
            paymentMode: "upi",
            note: `${target.title} (after 24h wait)`,
            date: getTodayISO(),
            createdAt: new Date().toISOString(),
          };
          return {
            ...prev,
            wishlist: updatedWishlist,
            transactions: [newTx, ...prev.transactions],
          };
        }

        return { ...prev, wishlist: updatedWishlist };
      });
    },
    []
  );

  const deleteWishlistItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      wishlist: prev.wishlist.filter((w) => w.id !== id),
    }));
  }, []);

  const addSideIncomeProject = useCallback(
    (project: Omit<SideIncomeProject, "id" | "updatedAt">) => {
      setState((prev) => ({
        ...prev,
        sideIncomeProjects: [
          {
            ...project,
            id: makeId("si"),
            updatedAt: getTodayISO(),
          },
          ...prev.sideIncomeProjects,
        ],
      }));
    },
    []
  );

  const updateSideIncomeProject = useCallback(
    (id: string, patch: Partial<Omit<SideIncomeProject, "id">>) => {
      setState((prev) => ({
        ...prev,
        sideIncomeProjects: prev.sideIncomeProjects.map((p) =>
          p.id === id ? { ...p, ...patch, updatedAt: getTodayISO() } : p
        ),
      }));
    },
    []
  );

  const toggleChallengeDay = useCallback((dayNumber: number) => {
    setState((prev) => {
      const exists = prev.challenge.completedDays.includes(dayNumber);
      const completedDays = exists
        ? prev.challenge.completedDays.filter((d) => d !== dayNumber)
        : [...prev.challenge.completedDays, dayNumber].sort((a, b) => a - b);
      return {
        ...prev,
        challenge: { ...prev.challenge, completedDays },
      };
    });
  }, []);

  const deleteAllUserData = useCallback(() => {
    clearAppState();
    setState((prev) => ({
      ...createEmptyState(),
      theme: prev.theme,
    }));
  }, []);

  const value = useMemo<WalletContextValue>(
    () => ({
      state,
      hydrated,
      setTheme,
      toggleTheme,
      loadDemoProfile,
      signUpProfile,
      updateProfile,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      upsertBudget,
      addGoal,
      addFundsToGoal,
      deleteGoal,
      addRecurring,
      toggleRecurringActive,
      deleteRecurring,
      addDebt,
      toggleDebtSettled,
      deleteDebt,
      addWishlistItem,
      resolveWishlistItem,
      deleteWishlistItem,
      addSideIncomeProject,
      updateSideIncomeProject,
      toggleChallengeDay,
      deleteAllUserData,
    }),
    [
      state,
      hydrated,
      setTheme,
      toggleTheme,
      loadDemoProfile,
      signUpProfile,
      updateProfile,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      upsertBudget,
      addGoal,
      addFundsToGoal,
      deleteGoal,
      addRecurring,
      toggleRecurringActive,
      deleteRecurring,
      addDebt,
      toggleDebtSettled,
      deleteDebt,
      addWishlistItem,
      resolveWishlistItem,
      deleteWishlistItem,
      addSideIncomeProject,
      updateSideIncomeProject,
      toggleChallengeDay,
      deleteAllUserData,
    ]
  );

  return (
    <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
  );
}

export function useWallet(): WalletContextValue {
  const ctx = useContext(WalletContext);
  if (!ctx) {
    throw new Error("useWallet must be used inside WalletProvider");
  }
  return ctx;
}
