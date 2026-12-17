import { getMonthKey, getTodayISO } from "./calculations";
import { AppState } from "./types";

function daysAgoISO(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return getTodayISO(d);
}

function daysAheadISO(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return getTodayISO(d);
}

function hoursAgoISO(hoursAgo: number): string {
  const d = new Date(Date.now() - hoursAgo * 3600 * 1000);
  return d.toISOString();
}

export function createDemoState(name = "Aarav"): AppState {
  const todayISO = getTodayISO();
  const monthKey = getMonthKey(todayISO);
  const userId = "demo-user-001";

  return {
    profile: {
      id: userId,
      name,
      ageBand: "16-17",
      guardianConsent: true,
      guardianEmail: "parent@example.com",
      guardianConsentCode: "482910",
      guardianVerifiedAt: daysAgoISO(14),
      parentViewEnabled: true,
      currency: "INR",
      createdAt: daysAgoISO(14),
    },
    theme: "dark",
    isDemoData: true,
    streakFreezesUsed: 0,
    transactions: [
      {
        id: "tx-1",
        userId,
        type: "income",
        amountPaise: 200000, // ₹2,000 pocket money
        category: "Pocket Money",
        paymentMode: "upi",
        note: "Monthly pocket money",
        date: daysAgoISO(10),
        createdAt: daysAgoISO(10),
      },
      {
        id: "tx-2",
        userId,
        type: "income",
        amountPaise: 50000, // ₹500 tutoring side-income
        category: "Tutoring",
        paymentMode: "cash",
        note: "Class 7 maths trial tuition",
        date: daysAgoISO(4),
        createdAt: daysAgoISO(4),
      },
      {
        id: "tx-3",
        userId,
        type: "expense",
        amountPaise: 4000, // ₹40
        category: "Food",
        needOrWant: "want",
        paymentMode: "cash",
        note: "Samosa and chai after tuition",
        date: todayISO,
        createdAt: todayISO,
      },
      {
        id: "tx-4",
        userId,
        type: "expense",
        amountPaise: 3000, // ₹30
        category: "Travel",
        needOrWant: "need",
        paymentMode: "upi",
        note: "Metro & bus fare",
        date: todayISO,
        createdAt: todayISO,
      },
      {
        id: "tx-5",
        userId,
        type: "expense",
        amountPaise: 19900, // ₹199
        category: "Recharge",
        needOrWant: "need",
        paymentMode: "upi",
        note: "Monthly mobile data pack",
        date: daysAgoISO(2),
        createdAt: daysAgoISO(2),
      },
      {
        id: "tx-6",
        userId,
        type: "expense",
        amountPaise: 15000, // ₹150
        category: "Study",
        needOrWant: "need",
        paymentMode: "cash",
        note: "Physics practical notebook & prints",
        date: daysAgoISO(3),
        createdAt: daysAgoISO(3),
      },
      {
        id: "tx-7",
        userId,
        type: "expense",
        amountPaise: 12000, // ₹120
        category: "Friends",
        needOrWant: "want",
        paymentMode: "upi",
        note: "Friend birthday contribution",
        date: daysAgoISO(1),
        createdAt: daysAgoISO(1),
      },
      {
        id: "tx-8",
        userId,
        type: "expense",
        amountPaise: 9900, // ₹99
        category: "Games",
        needOrWant: "want",
        paymentMode: "upi",
        note: "Game pass discount",
        date: daysAgoISO(8),
        createdAt: daysAgoISO(8),
      },
    ],
    budgets: [
      {
        id: "b-total",
        userId,
        month: monthKey,
        category: "TOTAL",
        limitPaise: 200000, // ₹2,000
      },
      {
        id: "b-food",
        userId,
        month: monthKey,
        category: "Food",
        limitPaise: 40000,
      },
      {
        id: "b-friends",
        userId,
        month: monthKey,
        category: "Friends",
        limitPaise: 30000,
      },
    ],
    goals: [
      {
        id: "g-1",
        userId,
        title: "Cricket Bat (English Willow)",
        targetPaise: 250000, // ₹2,500
        savedPaise: 60000, // ₹600
        deadline: daysAheadISO(45),
        createdAt: daysAgoISO(12),
      },
      {
        id: "g-2",
        userId,
        title: "Emergency Cash Jar",
        targetPaise: 100000, // ₹1,000
        savedPaise: 30000, // ₹300
        deadline: daysAheadISO(60),
        createdAt: daysAgoISO(10),
      },
    ],
    recurring: [
      {
        id: "r-1",
        userId,
        title: "Phone Recharge Reminder",
        amountPaise: 19900,
        category: "Recharge",
        frequency: "monthly",
        nextDate: daysAheadISO(5),
        active: true,
      },
    ],
    debts: [
      {
        id: "d-1",
        userId,
        person: "Rohan",
        amountPaise: 5000, // ₹50
        direction: "lent",
        note: "Bus ticket split",
        settled: false,
        createdAt: daysAgoISO(2),
      },
      {
        id: "d-2",
        userId,
        person: "Kabir",
        amountPaise: 4000, // ₹40
        direction: "borrowed",
        note: "Canteen roll",
        settled: false,
        createdAt: daysAgoISO(1),
      },
    ],
    wishlist: [
      {
        id: "w-1",
        userId,
        title: "Wireless Gaming Earbuds",
        amountPaise: 99900,
        category: "Games",
        addedAt: hoursAgoISO(10), // 14 hours left in 24h cooling period
        status: "cooling",
      },
      {
        id: "w-2",
        userId,
        title: "Graphic Hoodie",
        amountPaise: 79900,
        category: "Clothes",
        addedAt: hoursAgoISO(30), // Ready to decide!
        status: "cooling",
      },
    ],
    sideIncomeProjects: [
      {
        id: "si-1",
        skill: "Tutoring juniors",
        title: "Class 7 Maths (2 sessions/week)",
        earnedPaise: 50000,
        stage: "first-client",
        parentApproved: true,
        updatedAt: daysAgoISO(4),
      },
    ],
    challenge: {
      startedAt: daysAgoISO(10),
      completedDays: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    },
  };
}

export function createEmptyState(): AppState {
  return {
    profile: null,
    theme: "dark",
    isDemoData: false,
    streakFreezesUsed: 0,
    transactions: [],
    budgets: [],
    goals: [],
    recurring: [],
    debts: [],
    wishlist: [],
    sideIncomeProjects: [],
    challenge: {
      startedAt: getTodayISO(),
      completedDays: [],
    },
  };
}
