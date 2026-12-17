import { rupeesToPaise } from "./calculations";
import {
  ExpenseCategory,
  NeedOrWant,
  PaymentMode,
  TransactionType,
} from "./types";

export interface ParsedQuickEntry {
  amountPaise: number;
  type: TransactionType;
  category: string;
  needOrWant: NeedOrWant;
  paymentMode: PaymentMode;
  note: string;
}

const KEYWORD_CATEGORY_MAP: Array<{
  keywords: string[];
  category: ExpenseCategory;
  needOrWant: NeedOrWant;
}> = [
  {
    keywords: [
      "samosa",
      "chai",
      "tea",
      "coffee",
      "snack",
      "snacks",
      "food",
      "lunch",
      "dinner",
      "breakfast",
      "maggi",
      "burger",
      "pizza",
      "canteen",
      "roll",
      "juice",
      "biscuit",
      "chocolate",
    ],
    category: "Food",
    needOrWant: "want",
  },
  {
    keywords: [
      "bus",
      "auto",
      "metro",
      "train",
      "rickshaw",
      "petrol",
      "fuel",
      "travel",
      "cab",
      "uber",
      "ola",
      "ticket",
    ],
    category: "Travel",
    needOrWant: "need",
  },
  {
    keywords: [
      "book",
      "books",
      "pen",
      "notebook",
      "xerox",
      "print",
      "tuition",
      "exam",
      "course",
      "study",
      "stationery",
      "notes",
    ],
    category: "Study",
    needOrWant: "need",
  },
  {
    keywords: [
      "game",
      "games",
      "bgmi",
      "valorant",
      "uc",
      "topup",
      "top-up",
      "steam",
      "diamond",
      "skin",
      "ps5",
      "gaming",
    ],
    category: "Games",
    needOrWant: "want",
  },
  {
    keywords: [
      "shirt",
      "tshirt",
      "shoes",
      "jeans",
      "hoodie",
      "clothes",
      "cap",
      "jacket",
    ],
    category: "Clothes",
    needOrWant: "want",
  },
  {
    keywords: [
      "recharge",
      "jio",
      "airtel",
      "vi",
      "data",
      "wifi",
      "sim",
      "mobile",
      "plan",
      "subscription",
      "spotify",
      "youtube",
    ],
    category: "Recharge",
    needOrWant: "need",
  },
  {
    keywords: [
      "friend",
      "friends",
      "treat",
      "party",
      "birthday",
      "outing",
      "movie",
      "hangout",
    ],
    category: "Friends",
    needOrWant: "want",
  },
];

const INCOME_KEYWORDS = [
  "pocket money",
  "pocketmoney",
  "allowance",
  "earned",
  "income",
  "tutoring",
  "freelance",
  "gift",
  "received",
  "salary",
];

/**
 * Level 4 feature: Natural-language quick entry (e.g. "80 samosa", "150 jio recharge upi", "500 pocket money")
 */
export function parseQuickEntry(raw: string): ParsedQuickEntry | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const amountMatch = trimmed.match(/(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d{1,2})?)/i);
  if (!amountMatch) return null;

  const amountPaise = rupeesToPaise(amountMatch[1]);
  if (amountPaise <= 0) return null;

  const lower = trimmed.toLowerCase();
  const paymentMode: PaymentMode = /\bcash\b/.test(lower) ? "cash" : "upi";

  const isIncome = INCOME_KEYWORDS.some((kw) => lower.includes(kw));
  if (isIncome) {
    let incomeCategory = "Pocket Money";
    if (lower.includes("tutor")) incomeCategory = "Tutoring";
    else if (lower.includes("freelance") || lower.includes("earned"))
      incomeCategory = "Skills / Freelance";
    else if (lower.includes("gift")) incomeCategory = "Gift";

    const cleanNote = trimmed
      .replace(amountMatch[0], "")
      .replace(/\b(upi|cash)\b/gi, "")
      .trim();

    return {
      amountPaise,
      type: "income",
      category: incomeCategory,
      needOrWant: "need",
      paymentMode,
      note: cleanNote || incomeCategory,
    };
  }

  let matchedCategory: ExpenseCategory = "Other";
  let matchedNeedOrWant: NeedOrWant = "want";

  for (const rule of KEYWORD_CATEGORY_MAP) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      matchedCategory = rule.category;
      matchedNeedOrWant = rule.needOrWant;
      break;
    }
  }

  const cleanNote = trimmed
    .replace(amountMatch[0], "")
    .replace(/\b(upi|cash)\b/gi, "")
    .trim();

  return {
    amountPaise,
    type: "expense",
    category: matchedCategory,
    needOrWant: matchedNeedOrWant,
    paymentMode,
    note: cleanNote || matchedCategory,
  };
}
