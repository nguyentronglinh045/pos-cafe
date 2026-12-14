import { describe, expect, it } from "vitest";
import {
  formatPairingCountdown, formatPairingExpiry, formatPairingExpiryWithDate, PAIRING_IDLE_LIMIT_MS, pairingImageFileName,
  pairingRemainingMs, resolvePairingTimeZone,
} from "./pairingPanelTime";

// 2026-12-14 08:05:00 UTC = 15:05 in Asia/Saigon (UTC+7).
const at1505 = Date.UTC(2026, 11, 14, 8, 5, 0);

describe("pairing panel time", () => {
  it("keeps a valid store time zone and falls back to Asia/Saigon otherwise (TC-QRP-16)", () => {
    expect(resolvePairingTimeZone("Asia/Ho_Chi_Minh")).toBe("Asia/Ho_Chi_Minh");
    expect(resolvePairingTimeZone("UTC")).toBe("UTC");
    for (const value of ["Mars/Base", "", "  ", undefined]) expect(resolvePairingTimeZone(value)).toBe("Asia/Saigon");
  });

  it("formats the expiry as HH:MM in the store time zone and drops the seconds", () => {
    expect(formatPairingExpiry(at1505, "Asia/Saigon")).toBe("15:05");
    expect(formatPairingExpiry(at1505 + 59_999, "Asia/Saigon")).toBe("15:05");
    expect(formatPairingExpiry(at1505 + 60_000, "Asia/Saigon")).toBe("15:06");
    expect(formatPairingExpiry(at1505, "UTC")).toBe("08:05");
    expect(formatPairingExpiry(Date.UTC(2026, 11, 14, 17, 0, 0), "Asia/Saigon")).toBe("00:00");
    expect(() => formatPairingExpiry(at1505, "Mars/Base")).not.toThrow();
    expect(formatPairingExpiry(at1505, "Mars/Base")).toBe("15:05");
  });

  it("names the PNG and dates its expiry line in the store time zone (TC-QRP-05)", () => {
    const at1505Dec6 = Date.UTC(2026, 11, 6, 8, 5, 30);
    expect(formatPairingExpiryWithDate(at1505Dec6, "Asia/Saigon")).toBe("15:05 06/12/2026");
    expect(formatPairingExpiryWithDate(Date.UTC(2026, 11, 31, 17, 1), "Asia/Saigon")).toBe("00:01 01/01/2027");
    expect(pairingImageFileName(12, at1505Dec6, "Asia/Saigon")).toBe("ghep-may-quan-0012-1505.png");
    expect(pairingImageFileName(12345, at1505Dec6, "Asia/Saigon")).toBe("ghep-may-quan-12345-1505.png");
    expect(pairingImageFileName(7, at1505Dec6, "Mars/Base")).toBe("ghep-may-quan-0007-1505.png");
  });

  it("counts down in whole seconds, rounding up, never below zero", () => {
    expect(formatPairingCountdown(300_000)).toBe("5:00");
    expect(formatPairingCountdown(299_001)).toBe("5:00");
    expect(formatPairingCountdown(299_000)).toBe("4:59");
    expect(formatPairingCountdown(61_000)).toBe("1:01");
    expect(formatPairingCountdown(9_000)).toBe("0:09");
    expect(formatPairingCountdown(1)).toBe("0:01");
    expect(formatPairingCountdown(0)).toBe("0:00");
    expect(formatPairingCountdown(-5_000)).toBe("0:00");
  });

  it("measures the remaining time on the server clock", () => {
    const code = { token: "x", expiresAt: at1505, serverNow: at1505 - 300_000 };
    // The browser clock is 600 s slow: offset = serverNow - receivedAt.
    const receivedAt = code.serverNow - 600_000;
    const offset = code.serverNow - receivedAt;
    expect(pairingRemainingMs(code.expiresAt, offset, receivedAt)).toBe(300_000);
    expect(formatPairingCountdown(pairingRemainingMs(code.expiresAt, offset, receivedAt))).toBe("5:00");
    expect(pairingRemainingMs(code.expiresAt, offset, receivedAt + 300_000)).toBe(0);
  });

  it("stops refreshing after 30 minutes without interaction", () => {
    expect(PAIRING_IDLE_LIMIT_MS).toBe(1_800_000);
  });
});
