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

/** "HH:MM" of the expiry in the store time zone. Seconds are dropped, so the time shown is never late. */
export function formatPairingExpiry(expiresAt: number, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: resolvePairingTimeZone(timeZone), hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date(expiresAt));
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find(item => item.type === type)?.value ?? "00";
  return `${part("hour")}:${part("minute")}`;
}

/** Milliseconds left on the server clock; `offset` is `serverNow − receivedAt` of the code shown. */
export const pairingRemainingMs = (expiresAt: number, offset: number, localNow: number): number =>
  expiresAt - (localNow + offset);

/** "m:ss", rounded up to whole seconds so a fresh code reads 5:00. */
export function formatPairingCountdown(remainingMs: number): string {
  const seconds = Math.max(0, Math.ceil(remainingMs / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
