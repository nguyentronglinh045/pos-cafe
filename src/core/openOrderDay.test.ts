import { describe, expect, it } from "vitest";
import { describeOpenOrderDay, openOrderDayKey, sortOpenOrders } from "./openOrderDay";

const TZ = "Asia/Ho_Chi_Minh";
// 21/12/2026 09:00 in Vietnam.
const NOW = new Date("2026-12-21T02:00:00.000Z");

describe("openOrderDay", () => {
  it("derives the business day in the store time zone, not UTC", () => {
    // 20/12 18:30 UTC is already 21/12 01:30 in Vietnam.
    expect(openOrderDayKey("2026-12-20T18:30:00.000Z", TZ)).toBe("2026-12-21");
    expect(openOrderDayKey("2026-12-20T18:30:00.000Z", "America/New_York")).toBe("2026-12-20");
    expect(openOrderDayKey(null, TZ)).toBeNull();
    expect(openOrderDayKey("not a date", TZ)).toBeNull();
  });

  it("marks an order from an earlier day as carried over with its date", () => {
    expect(describeOpenOrderDay("2026-12-20T05:00:00.000Z", TZ, NOW)).toEqual({ carriedOver: true, shortLabel: "20/12", fullLabel: "20/12/2026" });
    expect(describeOpenOrderDay("2026-12-21T01:00:00.000Z", TZ, NOW)).toEqual({ carriedOver: false, shortLabel: "21/12", fullLabel: "21/12/2026" });
    expect(describeOpenOrderDay("2025-12-31T05:00:00.000Z", TZ, NOW)).toMatchObject({ carriedOver: true, shortLabel: "31/12/2025" });
    expect(describeOpenOrderDay(null, TZ, NOW)).toBeNull();
  });

  it("falls back to the default store zone for an invalid zone name", () => {
    expect(openOrderDayKey("2026-12-20T18:30:00.000Z", "Not/AZone")).toBe("2026-12-21");
  });

  it("lists the oldest day first, then bill number, and keeps unknown days with today", () => {
    const orders = [
      { id: "b02", orderNo: 1, createdAt: "2026-12-21T01:00:00.000Z" },
      { id: "b03", orderNo: 2, createdAt: "2026-12-21T01:30:00.000Z" },
      { id: "b01", orderNo: 1, createdAt: "2026-12-20T05:00:00.000Z" },
      { id: "x", orderNo: 3, createdAt: null },
    ];
    expect(sortOpenOrders(orders, TZ, NOW).map(order => order.id)).toEqual(["b01", "b02", "b03", "x"]);
    expect(orders.map(order => order.id)).toEqual(["b02", "b03", "b01", "x"]);
  });
});
