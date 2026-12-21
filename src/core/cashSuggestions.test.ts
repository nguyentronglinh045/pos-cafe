import { describe, expect, it } from "vitest";
import { formatCashSuggestion, MAX_CASH_SUGGESTIONS, suggestCashAmounts } from "./cashSuggestions";
import { MAX_MONEY } from "./writePayload";

const k = (thousands: number) => thousands * 1000;

describe("suggestCashAmounts", () => {
  it.each([
    [k(5), [k(10), k(50), k(100), k(500)]],
    [k(35), [k(40), k(50), k(100), k(500)]],
    [k(36), [k(40), k(50), k(100), k(500)]],
    [k(45), [k(50), k(100), k(200), k(500)]],
    [k(50), [k(100), k(200), k(500), k(1000)]],
    [k(72), [k(80), k(100), k(200), k(500)]],
    [k(99), [k(100), k(200), k(500), k(1000)]],
    [k(100), [k(150), k(200), k(500), k(1000)]],
    [k(120), [k(150), k(200), k(500), k(1000)]],
    [k(125), [k(130), k(150), k(200), k(500)]],
    [125_500, [k(130), k(150), k(200), k(500)]],
    [k(199), [k(200), k(500), k(1000), k(1500)]],
    [k(200), [k(250), k(300), k(500), k(1000)]],
    [k(480), [k(500), k(1000), k(1500), k(2000)]],
    [k(500), [k(550), k(600), k(1000), k(1500)]],
    [k(850), [k(900), k(1000), k(1500), k(2000)]],
    [1_234_000, [1_240_000, 1_250_000, 1_300_000, 1_500_000]],
  ])("suggests what a customer would hand over for %i", (due, expected) => {
    expect(suggestCashAmounts(due)).toEqual(expected);
  });

  it.each([0, -1000, 1.5, Number.NaN, MAX_MONEY + 1])("suggests nothing for an amount outside the cash range (%s)", (due) => {
    expect(suggestCashAmounts(due)).toEqual([]);
  });

  it("never suggests more than the cash limit", () => {
    expect(suggestCashAmounts(MAX_MONEY)).toEqual([]);
    expect(suggestCashAmounts(2_147_400_000)).toEqual([2_147_450_000]);
  });

  it("keeps every suggestion usable for every amount from 1.000 to 2.000.000 dong", () => {
    for (let due = 1000; due <= 2_000_000; due += 1000) {
      const suggestions = suggestCashAmounts(due);
      expect(suggestions.length, `due ${due}`).toBe(MAX_CASH_SUGGESTIONS);
      expect(new Set(suggestions).size, `due ${due}`).toBe(suggestions.length);
      expect([...suggestions].sort((a, b) => a - b), `due ${due}`).toEqual(suggestions);
      for (const value of suggestions) {
        expect(value, `due ${due}`).toBeGreaterThan(due);
        expect(value % 10_000, `due ${due}`).toBe(0);
        expect(value, `due ${due}`).toBeLessThanOrEqual(MAX_MONEY);
      }
      // An odd amount first rounds up to the next 10.000; a round one stays within 50.000.
      if (due % 10_000 !== 0) expect(suggestions[0], `due ${due}`).toBe(Math.ceil(due / 10_000) * 10_000);
      else expect(suggestions[0], `due ${due}`).toBeLessThanOrEqual(due + 50_000);
    }
  });
});

describe("formatCashSuggestion", () => {
  it.each([[k(40), "40k"], [k(150), "150k"], [k(1000), "1.000k"], [k(1500), "1.500k"], [2_147_450_000, "2.147.450k"]])("labels %i as %s", (amount, label) => {
    expect(formatCashSuggestion(amount)).toBe(label);
  });
});
