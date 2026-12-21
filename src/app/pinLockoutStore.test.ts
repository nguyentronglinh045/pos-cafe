// PINL-T06a: TC-PINL-20 (skewed wall clock) and TC-PINL-26 (c) for the page-memory lock store.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { pinLockoutKey, pinLockoutRemainingSeconds, usePinLockoutStore } from "./pinLockoutStore";

const details = { lockedUntil: "2026-12-21T08:20:00+00:00", retryAfterSeconds: 600, storeTimezone: "Asia/Ho_Chi_Minh" };
const key = pinLockoutKey("store-a", "cashier-a");

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date", "performance"] });
  vi.setSystemTime(Date.parse("2026-12-21T08:10:00Z"));
  usePinLockoutStore.getState().clearAll();
});
afterEach(() => {
  usePinLockoutStore.getState().clearAll();
  vi.useRealTimers();
});

describe("pin lockout store", () => {
  it("keys entries by store and employee", () => {
    expect(key).toBe("store-a:cashier-a");
    usePinLockoutStore.getState().lock(key, details);
    expect(usePinLockoutStore.getState().entries.get(pinLockoutKey("store-b", "cashier-a"))).toBeUndefined();
    expect(usePinLockoutStore.getState().entries.get(key)).toMatchObject({
      lockedUntil: details.lockedUntil, storeTimezone: details.storeTimezone });
  });

  it.each([30, -30])("counts down exactly 600 s when the wall clock is off by %i minutes", (minutes) => {
    vi.setSystemTime(Date.now() + minutes * 60_000);
    usePinLockoutStore.getState().lock(key, details);
    const entry = usePinLockoutStore.getState().entries.get(key)!;
    expect(pinLockoutRemainingSeconds(entry)).toBe(600);
    vi.advanceTimersByTime(1);
    expect(pinLockoutRemainingSeconds(entry)).toBe(600);
    vi.advanceTimersByTime(999);
    expect(pinLockoutRemainingSeconds(entry)).toBe(599);
    // Moving the wall clock again does not move the monotonic deadline.
    vi.setSystemTime(Date.now() + 3_600_000);
    vi.advanceTimersByTime(598_999);
    expect(pinLockoutRemainingSeconds(entry)).toBe(1);
    vi.advanceTimersByTime(1);
    expect(pinLockoutRemainingSeconds(entry)).toBe(0);
  });

  it("clears one entry or all of them", () => {
    const other = pinLockoutKey("store-a", "owner");
    usePinLockoutStore.getState().lock(key, details);
    usePinLockoutStore.getState().lock(other, details);
    usePinLockoutStore.getState().clear(key);
    expect([...usePinLockoutStore.getState().entries.keys()]).toEqual([other]);
    usePinLockoutStore.getState().clearAll();
    expect(usePinLockoutStore.getState().entries.size).toBe(0);
  });

  it("never writes to browser storage (TC-PINL-26 (c))", () => {
    const setItem = vi.spyOn(Storage.prototype, "setItem");
    const open = typeof indexedDB === "undefined" ? undefined : vi.spyOn(indexedDB, "open");
    const cookieBefore = document.cookie;
    usePinLockoutStore.getState().lock(key, details);
    usePinLockoutStore.getState().clear(key);
    expect(setItem).not.toHaveBeenCalled();
    if (open) expect(open).not.toHaveBeenCalled();
    expect(document.cookie).toBe(cookieBefore);
  });
});
