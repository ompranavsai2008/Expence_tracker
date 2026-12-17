import { describe, expect, it } from "vitest";
import { parseQuickEntry } from "./nlpParser";

describe("Level 4: Natural-language quick entry parser", () => {
  it("parses simple expense like '80 samosa'", () => {
    const parsed = parseQuickEntry("80 samosa");
    expect(parsed).not.toBeNull();
    expect(parsed?.amountPaise).toBe(8000);
    expect(parsed?.type).toBe("expense");
    expect(parsed?.category).toBe("Food");
    expect(parsed?.note).toBe("samosa");
  });

  it("parses cash payment and travel category", () => {
    const parsed = parseQuickEntry("45 bus ticket cash");
    expect(parsed?.amountPaise).toBe(4500);
    expect(parsed?.category).toBe("Travel");
    expect(parsed?.paymentMode).toBe("cash");
    expect(parsed?.needOrWant).toBe("need");
  });

  it("parses recharge and income entries", () => {
    const recharge = parseQuickEntry("199 jio recharge");
    expect(recharge?.category).toBe("Recharge");
    expect(recharge?.amountPaise).toBe(19900);

    const income = parseQuickEntry("500 pocket money");
    expect(income?.type).toBe("income");
    expect(income?.category).toBe("Pocket Money");
    expect(income?.amountPaise).toBe(50000);
  });

  it("returns null when no valid amount is provided", () => {
    expect(parseQuickEntry("chai with friends")).toBeNull();
    expect(parseQuickEntry("")).toBeNull();
  });
});
