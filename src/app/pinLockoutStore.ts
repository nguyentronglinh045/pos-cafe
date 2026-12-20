import { create } from "zustand";
import type { PinLockoutDetails } from "@/domain/permissions";

/**
 * Employee PIN locks this page has seen (PINL-R4). Kept in page memory only: no `persist`, so a reload,
 * clearing site data or another device knows nothing until the server answers `EMPLOYEE_PIN_LOCKED` again.
 * `deadline` uses the monotonic `performance.now()` clock, never the device wall clock.
 */
export type PinLockoutEntry = { deadline: number; lockedUntil: string; storeTimezone: string };

type PinLockoutState = {
  entries: ReadonlyMap<string, PinLockoutEntry>;
  lock: (key: string, details: PinLockoutDetails, now?: number) => void;
  clear: (key: string) => void;
  clearAll: () => void;
};

export const pinLockoutKey = (storeId: string, employeeId: string): string => `${storeId}:${employeeId}`;

/** Whole seconds left before `deadline`, rounded up; 0 once it has passed. */
export const pinLockoutRemainingSeconds = (entry: PinLockoutEntry, now = performance.now()): number =>
  Math.max(0, Math.ceil((entry.deadline - now) / 1000));

export const usePinLockoutStore = create<PinLockoutState>()((set) => ({
  entries: new Map(),
  lock: (key, details, now = performance.now()) => set((state) => {
    const entries = new Map(state.entries);
    entries.set(key, {
      deadline: now + details.retryAfterSeconds * 1000,
      lockedUntil: details.lockedUntil,
      storeTimezone: details.storeTimezone,
    });
    return { entries };
  }),
  clear: (key) => set((state) => {
    if (!state.entries.has(key)) return state;
    const entries = new Map(state.entries);
    entries.delete(key);
    return { entries };
  }),
  clearAll: () => set({ entries: new Map() }),
}));
