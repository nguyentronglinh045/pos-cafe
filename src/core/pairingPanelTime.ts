import { PAIRING_FALLBACK_TIME_ZONE } from "./pairingLink";

/** Without interaction in Settings for this long, the panel stops fetching new codes (QRP-R2). */
export const PAIRING_IDLE_LIMIT_MS = 30 * 60_000;

/**
 * Store time zone for the panel. Invalid names fall back to `Asia/Saigon` instead of UTC, the value the
 * app already uses for an empty time zone (design section Client, accepted 12/12/2026).
 */
export function resolvePairingTimeZone(timeZone: string | undefined): string {
  const value = timeZone?.trim();
  if (!value) return PAIRING_FALLBACK_TIME_ZONE;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value });
    return value;
  } catch {
    return PAIRING_FALLBACK_TIME_ZONE;
  }
}

function expiryParts(expiresAt: number, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: resolvePairingTimeZone(timeZone), hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    day: "2-digit", month: "2-digit", year: "numeric",
  }).formatToParts(new Date(expiresAt));
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find(item => item.type === type)?.value ?? "00";
  return { hour: part("hour"), minute: part("minute"), day: part("day"), month: part("month"), year: part("year") };
}

/** "HH:MM" of the expiry in the store time zone. Seconds are dropped, so the time shown is never late. */
export function formatPairingExpiry(expiresAt: number, timeZone: string): string {
  const { hour, minute } = expiryParts(expiresAt, timeZone);
  return `${hour}:${minute}`;
}

/** "HH:MM DD/MM/YYYY" of the expiry in the store time zone, for the PNG (QRP-R3). */
export function formatPairingExpiryWithDate(expiresAt: number, timeZone: string): string {
  const { hour, minute, day, month, year } = expiryParts(expiresAt, timeZone);
  return `${hour}:${minute} ${day}/${month}/${year}`;
}

/** File name of the PNG: store number padded to at least 4 digits, expiry as HHmm in the store time zone. */
export function pairingImageFileName(storeNo: number, expiresAt: number, timeZone: string): string {
  const { hour, minute } = expiryParts(expiresAt, timeZone);
  return `ghep-may-quan-${String(storeNo).padStart(4, "0")}-${hour}${minute}.png`;
}

/** Milliseconds left on the server clock, never below zero; `offset` is `serverNow − receivedAt` of the code shown. */
export const pairingRemainingMs = (expiresAt: number, offset: number, localNow: number): number =>
  Math.max(0, expiresAt - (localNow + offset));

/** "m:ss", rounded up to whole seconds so a fresh code reads 5:00. */
export function formatPairingCountdown(remainingMs: number): string {
  const seconds = Math.max(0, Math.ceil(remainingMs / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
