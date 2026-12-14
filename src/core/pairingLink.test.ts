import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildPairingLink, formatPairingCountdown, formatPairingDateTime, formatPairingTime, isPairingToken, pairingClockOffset,
  pairingImageFileName, pairingLinkParser, pairingRemainingMs, parsePairingLink, readPairingFragment, resolvePairingTimeZone,
} from "./pairingLink";
import { isPairingErrorCode, PAIRING_ERROR_CODES, pairingError, pairingErrorMessages } from "./pairingErrors";

const token = "A".repeat(21) + "_-" + "z9".repeat(10);
const origin = "https://pos-cafe-azure.vercel.app";
const T0 = Date.parse("2026-12-06T08:00:00Z");

afterEach(() => vi.restoreAllMocks());

describe("QRP-T02 pairing token", () => {
  it("accepts exactly 43 base64url characters", () => {
    expect(token).toHaveLength(43);
    expect(isPairingToken(token)).toBe(true);
    expect(isPairingToken(token.slice(1))).toBe(false);
    expect(isPairingToken(token + "A")).toBe(false);
    expect(isPairingToken(token.slice(1) + "+")).toBe(false);
    expect(isPairingToken(token.slice(1) + "=")).toBe(false);
    expect(isPairingToken(undefined)).toBe(false);
  });

  it("builds the link on the given origin with the token after #", () => {
    expect(buildPairingLink(origin, token)).toBe(`${origin}/#pair-token=${token}`);
    expect(buildPairingLink("http://localhost:4173/", token)).toBe(`http://localhost:4173/#pair-token=${token}`);
    expect(() => buildPairingLink(origin, "abc")).toThrow();
    expect(() => buildPairingLink("javascript:alert(1)", token)).toThrow();
  });
});

describe("QRP-T02 readPairingFragment", () => {
  it("returns the token only for a single valid pair-token parameter", () => {
    expect(readPairingFragment(`#pair-token=${token}`)).toEqual({ kind: "token", token });
    expect(readPairingFragment(`pair-token=${token}`)).toEqual({ kind: "token", token });
  });

  it("marks malformed fragments: wrong length, '+', extra parameters, missing value", () => {
    expect(readPairingFragment("#pair-token=abc")).toEqual({ kind: "malformed" });
    expect(readPairingFragment(`#pair-token=${token}A`)).toEqual({ kind: "malformed" });
    expect(readPairingFragment(`#pair-token=${token.slice(1)}+`)).toEqual({ kind: "malformed" });
    expect(readPairingFragment(`#pair-token=${token}&x=1`)).toEqual({ kind: "malformed" });
    expect(readPairingFragment(`#x=1&pair-token=${token}`)).toEqual({ kind: "malformed" });
    expect(readPairingFragment("#pair-token")).toEqual({ kind: "malformed" });
    expect(readPairingFragment(`#pair-token=${token.slice(0, 40)}%2B%2B`)).toEqual({ kind: "malformed" });
  });

  it("ignores fragments that do not mention pair-token", () => {
    expect(readPairingFragment("")).toBeNull();
    expect(readPairingFragment("#")).toBeNull();
    expect(readPairingFragment("#settings")).toBeNull();
    expect(readPairingFragment("#pair-tokenx=1")).toBeNull();
  });
});

describe("QRP-T02 parsePairingLink", () => {
  const allowed = [origin, "http://localhost:4173"];

  it("accepts the canonical link from either allowed origin", () => {
    expect(parsePairingLink(`${origin}/#pair-token=${token}`, allowed)).toEqual({ ok: true, token });
    expect(parsePairingLink(`http://localhost:4173/#pair-token=${token}`, allowed)).toEqual({ ok: true, token });
    expect(parsePairingLink(`${origin}/#pair-token=${token}`, ["", origin])).toEqual({ ok: true, token });
  });

  it("rejects origins outside the list, other paths, queries, credentials and extra fragment parameters", () => {
    for (const text of [
      `https://pos-cafe-git-preview.vercel.app/#pair-token=${token}`,
      "https://example.com/khuyen-mai",
      `${origin}/pair#pair-token=${token}`,
      `${origin}/?x=1#pair-token=${token}`,
      `https://user:pass@pos-cafe-azure.vercel.app/#pair-token=${token}`,
      `${origin}/#pair-token=${token}&x=1`,
      `${origin}/#pair-token=abc`,
      `${origin}/#pair-token=${token.slice(1)}+`,
      `${origin}/`,
      "not a url",
      `javascript:alert(1)//#pair-token=${token}`,
    ]) {
      expect(parsePairingLink(text, allowed), text).toEqual({ ok: false, code: "PAIRING_IMAGE_NOT_POS" });
    }
  });

  it("TC-QRP-13 (k): 2049 characters are rejected without calling the URL parser", () => {
    const spy = vi.spyOn(pairingLinkParser, "parseUrl");
    const base = `${origin}/#pair-token=${token}`;
    const tooLong = base + "x".repeat(2049 - base.length);
    expect(tooLong).toHaveLength(2049);
    expect(parsePairingLink(tooLong, allowed)).toEqual({ ok: false, code: "PAIRING_IMAGE_NOT_POS" });
    expect(spy).not.toHaveBeenCalled();
    parsePairingLink(base, allowed);
    expect(spy).toHaveBeenCalled();
  });
});

describe("QRP-T02 expiry with clock skew", () => {
  it.each([[-600_000], [0], [600_000]])("device clock off by %i ms still shows 5:00 at issue time", (skew) => {
    const receivedAt = T0 + skew;
    const offset = pairingClockOffset(T0, receivedAt);
    expect(pairingRemainingMs(T0 + 300_000, offset, receivedAt)).toBe(300_000);
    expect(formatPairingCountdown(pairingRemainingMs(T0 + 300_000, offset, receivedAt))).toBe("5:00");
    expect(pairingRemainingMs(T0 + 300_000, offset, receivedAt + 299_999)).toBe(1);
    expect(pairingRemainingMs(T0 + 300_000, offset, receivedAt + 400_000)).toBe(0);
  });

  it("formats the countdown rounding seconds up", () => {
    expect(formatPairingCountdown(299_001)).toBe("5:00");
    expect(formatPairingCountdown(299_000)).toBe("4:59");
    expect(formatPairingCountdown(61_000)).toBe("1:01");
    expect(formatPairingCountdown(1)).toBe("0:01");
    expect(formatPairingCountdown(0)).toBe("0:00");
  });
});

describe("QRP-T02 store time formatting", () => {
  it("shows HH:MM in the store time zone and drops seconds", () => {
    expect(formatPairingTime(T0 + 300_000, "Asia/Ho_Chi_Minh")).toBe("15:05");
    expect(formatPairingTime(T0 + 359_999, "Asia/Ho_Chi_Minh")).toBe("15:05");
    expect(formatPairingDateTime(T0 + 300_000, "Asia/Ho_Chi_Minh")).toBe("15:05 06/12/2026");
  });

  it("TC-QRP-16: an invalid store time zone falls back to Asia/Saigon without throwing", () => {
    expect(resolvePairingTimeZone("Mars/Base")).toBe("Asia/Saigon");
    expect(resolvePairingTimeZone("")).toBe("Asia/Saigon");
    expect(resolvePairingTimeZone(null)).toBe("Asia/Saigon");
    expect(resolvePairingTimeZone("UTC")).toBe("UTC");
    expect(() => formatPairingTime(T0, "Mars/Base")).not.toThrow();
    expect(formatPairingTime(T0 + 300_000, "Mars/Base")).toBe("15:05");
  });

  it("names the image file by padded store number and local expiry time", () => {
    expect(pairingImageFileName(12, T0 + 300_000, "Asia/Ho_Chi_Minh")).toBe("ghep-may-quan-0012-1505.png");
    expect(pairingImageFileName(12345, T0 + 300_000, "Asia/Ho_Chi_Minh")).toBe("ghep-may-quan-12345-1505.png");
  });
});

describe("QRP-T02 pairing error codes", () => {
  it("defines the ten PAIRING_* codes with their messages", () => {
    expect(PAIRING_ERROR_CODES).toHaveLength(10);
    expect(PAIRING_ERROR_CODES.every(code => code.startsWith("PAIRING_"))).toBe(true);
    expect(pairingErrorMessages.PAIRING_CODE_INVALID).toBe("Mã QR đã hết hạn hoặc không còn hiệu lực. Nhờ quản lý mở mã mới trong Cài đặt.");
    expect(pairingErrorMessages.PAIRING_ALREADY_PAIRED).toBe("Máy này đã ghép với một quán. Muốn dùng mã QR, hãy bấm “Gỡ ghép thiết bị này” ở màn nhập PIN rồi quét lại.");
    expect(isPairingErrorCode("PAIRING_RATE_LIMITED")).toBe(true);
    expect(isPairingErrorCode("AUTH_REQUIRED")).toBe(false);
    const error = pairingError("PAIRING_STORE_SUSPENDED");
    expect(error.code).toBe("PAIRING_STORE_SUSPENDED");
    expect(error.message).toBe("Quán đang tạm ngưng nên chưa ghép được máy.");
  });
});
