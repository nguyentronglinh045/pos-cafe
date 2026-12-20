import type { AppErrorCode } from "./appError";
import type { PinAttemptDetails, PinLockoutDetails } from "@/domain/permissions";

/** Wrong PINs in a row that lock the employee (DEC-PIN-01). */
export const PIN_ATTEMPT_LIMIT = 10;
/** First wrong PIN that shows how many tries are left (DEC-PIN-04). */
export const PIN_WARNING_FROM = 6;
/** Lock length in seconds (DEC-PIN-03). */
export const PIN_LOCK_SECONDS = 600;
/** Same default as `store_settings.timezone`; used when the store time zone cannot be read. */
export const PIN_FALLBACK_TIMEZONE = "Asia/Saigon";

const PIN_MAX_TIMEZONE_LENGTH = 64;
// PostgreSQL JSON form of a timestamptz: ISO 8601 with an offset and 0 to 6 decimals of a second.
const LOCKED_UNTIL_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/;

const isPlainRecord = (value: unknown): value is Record<string, unknown> => {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
};

const hasExactKeys = (value: Record<string, unknown>, keys: readonly string[]): boolean => {
  const own = Object.keys(value);
  return own.length === keys.length && keys.every(key => Object.prototype.hasOwnProperty.call(value, key));
};

const isWholeNumberBetween = (value: unknown, min: number, max: number): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;

/** Returns a fresh object only when `value` matches the `INVALID_PIN` details contract exactly. */
export function parsePinAttemptDetails(value: unknown): PinAttemptDetails | null {
  if (!isPlainRecord(value) || !hasExactKeys(value, ["failedAttempts", "remainingAttempts"])) return null;
  const { failedAttempts, remainingAttempts } = value;
  if (!isWholeNumberBetween(failedAttempts, 1, PIN_ATTEMPT_LIMIT - 1)
    || !isWholeNumberBetween(remainingAttempts, 1, PIN_ATTEMPT_LIMIT - 1)
    || failedAttempts + remainingAttempts !== PIN_ATTEMPT_LIMIT) return null;
  return { failedAttempts, remainingAttempts };
}

/** Returns a fresh object only when `value` matches the `EMPLOYEE_PIN_LOCKED` details contract exactly. */
export function parsePinLockoutDetails(value: unknown): PinLockoutDetails | null {
  if (!isPlainRecord(value) || !hasExactKeys(value, ["lockedUntil", "retryAfterSeconds", "storeTimezone"])) return null;
  const { lockedUntil, retryAfterSeconds, storeTimezone } = value;
  if (typeof lockedUntil !== "string" || !LOCKED_UNTIL_PATTERN.test(lockedUntil)
    || !Number.isFinite(Date.parse(lockedUntil))) return null;
  if (!isWholeNumberBetween(retryAfterSeconds, 1, PIN_LOCK_SECONDS)) return null;
  if (typeof storeTimezone !== "string" || storeTimezone.length < 1 || storeTimezone.length > PIN_MAX_TIMEZONE_LENGTH)
    return null;
  return { lockedUntil, retryAfterSeconds, storeTimezone };
}

const timeFormatter = (timeZone: string): Intl.DateTimeFormat | null => {
  if (!timeZone) return null;
  try {
    return new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  } catch {
    return null;
  }
};

/** `HH:MM` (24 hours) of the server lock end in the store time zone; never the device time zone. */
export function formatLockoutTime(lockedUntil: string, timeZone: string): string {
  const formatter = timeFormatter(timeZone) ?? timeFormatter(PIN_FALLBACK_TIMEZONE)!;
  const parts = formatter.formatToParts(new Date(Date.parse(lockedUntil)));
  const part = (type: "hour" | "minute") => parts.find(item => item.type === type)?.value.padStart(2, "0") ?? "00";
  return `${part("hour")}:${part("minute")}`;
}

/** `m:ss` with an unpadded minute, for the lock countdown. */
export function formatCountdown(seconds: number): string {
  const whole = Number.isFinite(seconds) ? Math.max(0, Math.ceil(seconds)) : 0;
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

/** Keeps only ASCII digits, then the first six of them (PINL-R10). */
export const pinInputValue = (raw: string): string => raw.replace(/[^0-9]/g, "").slice(0, 6);

const warningSuffix = (details: PinAttemptDetails | null): string | null =>
  details && details.failedAttempts >= PIN_WARNING_FROM
    ? ` Bạn đã nhập sai ${details.failedAttempts} lần. Sai thêm ${details.remainingAttempts} lần, đăng nhập bằng PIN sẽ bị chặn 10 phút.`
    : null;

/** P3: the PIN screen message for a lock with valid details; the countdown line is shown apart. */
export const pinLockedMessage = (employeeName: string, lockedUntil: string, timeZone: string): string =>
  `PIN của ${employeeName} đang bị chặn tới ${formatLockoutTime(lockedUntil, timeZone)}.`;

/** Messages P1 to P4 of the PIN screen; `null` for codes this change does not word. */
export function passcodePinErrorMessage(code: AppErrorCode, details: unknown, employeeName: string): string | null {
  if (code === "INVALID_PIN") {
    const warning = warningSuffix(parsePinAttemptDetails(details));
    return warning ? `PIN không đúng.${warning}` : "PIN không đúng. Vui lòng thử lại.";
  }
  if (code === "EMPLOYEE_PIN_LOCKED") {
    const lockout = parsePinLockoutDetails(details);
    return lockout
      ? pinLockedMessage(employeeName, lockout.lockedUntil, lockout.storeTimezone)
      : `PIN của ${employeeName} đang tạm bị chặn. Vui lòng thử lại sau.`;
  }
  return null;
}

/** Messages of the owner's own PIN change (UC-PINL-03, DEC-PIN-11); `null` for other codes. */
export function selfPinErrorMessage(code: AppErrorCode, details: unknown): string | null {
  if (code === "INVALID_PIN") {
    const warning = warningSuffix(parsePinAttemptDetails(details));
    return warning ? `PIN hiện tại không đúng.${warning}` : "PIN hiện tại không đúng.";
  }
  if (code === "EMPLOYEE_PIN_LOCKED") {
    const lockout = parsePinLockoutDetails(details);
    return lockout
      ? `PIN của bạn đang bị chặn tới ${formatLockoutTime(lockout.lockedUntil, lockout.storeTimezone)}. Phiên đang mở vẫn dùng được; thử đổi PIN lại sau thời điểm này.`
      : "PIN của bạn đang tạm bị chặn. Vui lòng thử lại sau.";
  }
  return null;
}
