import { MAX_MONEY } from "./writePayload";

/** Most suggestions shown next to the "Đúng tiền" button. */
export const MAX_CASH_SUGGESTIONS = 4;

// Rounding steps for what a customer hands over: the next 10k only when the
// amount is not already a multiple of 10k, then the next 50k, 100k and 500k.
const ROUNDING_STEPS = [10_000, 50_000, 100_000, 500_000] as const;
// Single notes used to fill up when rounding gives fewer than four amounts.
const FILL_NOTES = [200_000, 500_000] as const;
const FILL_STEP = 500_000;

const nextAbove = (amount: number, step: number) => Math.floor(amount / step) * step + step;

/**
 * Cash amounts a customer is likely to hand over for `due` (VND), excluding
 * the exact amount. Every value is a multiple of 10.000, strictly greater than
 * `due`, at most MAX_MONEY, unique and ascending; at most four values.
 */
export function suggestCashAmounts(due: number): number[] {
  if (!Number.isSafeInteger(due) || due <= 0 || due > MAX_MONEY) return [];
  const picked = new Set<number>();
  const add = (value: number) => {
    if (value > due && value <= MAX_MONEY && picked.size < MAX_CASH_SUGGESTIONS) picked.add(value);
  };

  for (const step of ROUNDING_STEPS) {
    if (step === 10_000 && due % 10_000 === 0) continue;
    add(nextAbove(due, step));
  }
  for (const note of FILL_NOTES) add(note);
  for (let value = nextAbove(due, FILL_STEP); picked.size < MAX_CASH_SUGGESTIONS && value <= MAX_MONEY; value += FILL_STEP) add(value);

  return [...picked].sort((a, b) => a - b);
}

/** Button label: thousands with a "k" suffix, e.g. 150.000 → "150k", 1.500.000 → "1.500k". */
export const formatCashSuggestion = (amount: number) =>
  `${String(Math.round(amount / 1000)).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}k`;
