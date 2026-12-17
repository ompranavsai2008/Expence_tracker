import { formatRupees } from "./calculations";
import { AppState, Transaction } from "./types";

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

/**
 * Rule 7: Export user transactions as CSV (clean, readable in Excel/Sheets).
 */
export function transactionsToCsv(transactions: Transaction[]): string {
  const headers = [
    "Date",
    "Type",
    "Category",
    "Need or Want",
    "Payment Mode",
    "Amount (INR)",
    "Amount (Paise)",
    "Note",
  ];

  const rows = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((tx) =>
      [
        tx.date,
        tx.type,
        tx.category,
        tx.needOrWant ?? "",
        tx.paymentMode.toUpperCase(),
        formatRupees(tx.amountPaise, true).replace("₹", ""),
        String(tx.amountPaise),
        tx.note,
      ]
        .map(escapeCsvCell)
        .join(",")
    );

  return [headers.join(","), ...rows].join("\n");
}

/**
 * Rule 7: Full JSON backup export of all user data.
 */
export function appStateToJson(state: AppState): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      app: "LevelUp Wallet",
      ...state,
    },
    null,
    2
  );
}
