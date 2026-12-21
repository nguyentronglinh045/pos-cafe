import { resolvePairingTimeZone } from "./pairingPanelTime";

/**
 * Bill numbers (`order_no`) restart at 1 on every business day of the store, so two open orders can
 * both be "#1" when one was opened on an earlier day and is still unpaid. The floor panel uses these
 * helpers to show the day of such carried-over orders and to list them by day, then by bill number.
 *
 * The open-order summary carries `createdAt`, not `business_date`. An order's business date is the
 * date of its creation in the store time zone, so the day is derived from `createdAt` in that zone.
 */

type DayParts = { year: string; month: string; day: string };

function dayParts(instant: Date, timeZone: string): DayParts | null {
  if (Number.isNaN(instant.getTime())) return null;
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: resolvePairingTimeZone(timeZone), year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(instant);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find(item => item.type === type)?.value;
  const year = part("year"), month = part("month"), day = part("day");
  return year && month && day ? { year, month, day } : null;
}

const dayKey = ({ year, month, day }: DayParts) => `${year}-${month}-${day}`;

/** "YYYY-MM-DD" of `createdAt` in the store time zone, or null when it is missing or not a date. */
export function openOrderDayKey(createdAt: string | null | undefined, timeZone: string | undefined): string | null {
  if (!createdAt) return null;
  const parts = dayParts(new Date(createdAt), timeZone ?? "");
  return parts ? dayKey(parts) : null;
}

export type OpenOrderDay = {
  /** True when the order was opened on an earlier day than today in the store time zone. */
  carriedOver: boolean;
  /** "DD/MM", or "DD/MM/YYYY" when the year differs from today's. */
  shortLabel: string;
  /** "DD/MM/YYYY". */
  fullLabel: string;
};

/** Day of an open order relative to `now`, or null when `createdAt` is unknown. */
export function describeOpenOrderDay(createdAt: string | null | undefined, timeZone: string | undefined, now: Date = new Date()): OpenOrderDay | null {
  if (!createdAt) return null;
  const order = dayParts(new Date(createdAt), timeZone ?? "");
  const today = dayParts(now, timeZone ?? "");
  if (!order || !today) return null;
  const fullLabel = `${order.day}/${order.month}/${order.year}`;
  return {
    carriedOver: dayKey(order) < dayKey(today),
    shortLabel: order.year === today.year ? `${order.day}/${order.month}` : fullLabel,
    fullLabel,
  };
}

type SortableOpenOrder = { id: string; orderNo: number; createdAt: string | null };

/**
 * Oldest business day first, then bill number, then id. An order whose day is unknown sorts with
 * today's orders, so a missing `createdAt` never pushes it above a carried-over order.
 */
export function sortOpenOrders<T extends SortableOpenOrder>(orders: readonly T[], timeZone: string | undefined, now: Date = new Date()): T[] {
  const todayParts = dayParts(now, timeZone ?? "");
  const today = todayParts ? dayKey(todayParts) : "";
  const keyed = orders.map(order => ({ order, day: openOrderDayKey(order.createdAt, timeZone) ?? today }));
  keyed.sort((left, right) =>
    left.day.localeCompare(right.day) || left.order.orderNo - right.order.orderNo || left.order.id.localeCompare(right.order.id));
  return keyed.map(item => item.order);
}
