import { afterEach, describe, expect, it } from "vitest";
import {
  formatCountdown,
  formatLockoutTime,
  parsePinAttemptDetails,
  parsePinLockoutDetails,
  passcodePinErrorMessage,
  pinInputValue,
  PIN_ATTEMPT_LIMIT,
  PIN_LOCK_SECONDS,
  PIN_WARNING_FROM,
  selfPinErrorMessage,
} from "./pinAttemptLimit";

const lockout = { lockedUntil: "2026-12-21T08:20:00+00:00", retryAfterSeconds: 600, storeTimezone: "Asia/Ho_Chi_Minh" };

describe("PIN attempt limit constants", () => {
  it("match DEC-PIN-01, DEC-PIN-03 and DEC-PIN-04", () => {
    expect([PIN_ATTEMPT_LIMIT, PIN_WARNING_FROM, PIN_LOCK_SECONDS]).toEqual([10, 6, 600]);
  });
});

describe("parsePinAttemptDetails (TC-PINL-16, details part)", () => {
  it("accepts every counted failure from 1 to 9 as a fresh object", () => {
    for (let n = 1; n <= 9; n++) {
      const input = { failedAttempts: n, remainingAttempts: 10 - n };
      const parsed = parsePinAttemptDetails(input);
      expect(parsed).toEqual(input);
      expect(parsed).not.toBe(input);
    }
  });

  it.each([
    ["null", null],
    ["empty object", {}],
    ["zero failures", { failedAttempts: 0, remainingAttempts: 10 }],
    ["ten failures", { failedAttempts: 10, remainingAttempts: 0 }],
    ["sum not 10", { failedAttempts: 6, remainingAttempts: 3 }],
    ["string count", { failedAttempts: "6", remainingAttempts: 4 }],
    ["fractions", { failedAttempts: 6.5, remainingAttempts: 3.5 }],
    ["extra field", { failedAttempts: 6, remainingAttempts: 4, token: "x" }],
    ["array", [6, 4]],
    ["class instance", Object.assign(new Date(), { failedAttempts: 6, remainingAttempts: 4 })],
    ["missing field", { failedAttempts: 6 }],
  ])("rejects %s", (_name, value) => {
    expect(parsePinAttemptDetails(value)).toBeNull();
  });
});

describe("parsePinLockoutDetails (TC-PINL-16, details part)", () => {
  it.each([
    ["offset +00:00", "2026-12-21T08:20:00+00:00"],
    ["six decimals", "2026-12-21T08:20:00.123456+00:00"],
    ["offset +07:00", "2026-12-21T15:20:00+07:00"],
    ["Z", "2026-12-21T08:20:00Z"],
    ["one decimal and negative offset", "2026-12-21T03:20:00.5-05:00"],
  ])("accepts lockedUntil with %s", (_name, lockedUntil) => {
    const input = { ...lockout, lockedUntil };
    const parsed = parsePinLockoutDetails(input);
    expect(parsed).toEqual(input);
    expect(parsed).not.toBe(input);
  });

  it.each([
    ["retryAfterSeconds 0", { ...lockout, retryAfterSeconds: 0 }],
    ["retryAfterSeconds 601", { ...lockout, retryAfterSeconds: 601 }],
    ["retryAfterSeconds string", { ...lockout, retryAfterSeconds: "600" }],
    ["retryAfterSeconds fraction", { ...lockout, retryAfterSeconds: 1.5 }],
    ["lockedUntil abc", { ...lockout, lockedUntil: "abc" }],
    ["lockedUntil without offset", { ...lockout, lockedUntil: "2026-12-21T08:20:00" }],
    ["lockedUntil with seven decimals", { ...lockout, lockedUntil: "2026-12-21T08:20:00.1234567Z" }],
    ["lockedUntil impossible date", { ...lockout, lockedUntil: "2026-13-41T08:20:00Z" }],
    ["missing storeTimezone", { lockedUntil: lockout.lockedUntil, retryAfterSeconds: 600 }],
    ["empty storeTimezone", { ...lockout, storeTimezone: "" }],
    ["storeTimezone of 65 characters", { ...lockout, storeTimezone: "A".repeat(65) }],
    ["extra field", { ...lockout, token: "x" }],
    ["null", null],
  ])("rejects %s", (_name, value) => {
    expect(parsePinLockoutDetails(value)).toBeNull();
  });

  it("accepts a storeTimezone of 64 characters", () => {
    expect(parsePinLockoutDetails({ ...lockout, storeTimezone: "A".repeat(64) })).not.toBeNull();
  });
});

describe("formatCountdown and formatLockoutTime (TC-PINL-20, function part)", () => {
  it.each([[600, "10:00"], [599, "9:59"], [60, "1:00"], [59, "0:59"], [1, "0:01"], [0, "0:00"]])(
    "formats %i seconds as %s", (seconds, text) => {
      expect(formatCountdown(seconds)).toBe(text);
    });

  it.each([
    ["2026-12-21T08:20:00+00:00", "Asia/Ho_Chi_Minh", "15:20"],
    ["2026-12-21T16:55:00Z", "Asia/Ho_Chi_Minh", "23:55"],
    ["2026-12-21T17:05:00Z", "Asia/Ho_Chi_Minh", "00:05"],
    ["2026-12-21T08:20:00Z", "Mars/Base", "15:20"],
    ["2026-12-21T08:20:00Z", "", "15:20"],
    ["2026-12-21T15:20:00.999999+07:00", "UTC", "08:20"],
  ])("shows %s in %s as %s", (lockedUntil, timeZone, text) => {
    expect(formatLockoutTime(lockedUntil, timeZone)).toBe(text);
  });

  describe("does not follow the device time zone (DEC-PIN-13)", () => {
    const original = process.env.TZ;
    afterEach(() => {
      if (original === undefined) delete process.env.TZ;
      else process.env.TZ = original;
    });
    it.each(["UTC", "America/New_York"])("with TZ=%s", (tz) => {
      process.env.TZ = tz;
      expect(new Date("2026-12-21T08:20:00Z").getHours()).not.toBe(15);
      expect(formatLockoutTime("2026-12-21T08:20:00+00:00", "Asia/Ho_Chi_Minh")).toBe("15:20");
      expect(passcodePinErrorMessage("EMPLOYEE_PIN_LOCKED", lockout, "Thu ngân A"))
        .toBe("PIN của Thu ngân A đang bị chặn tới 15:20.");
    });
  });
});

describe("pinInputValue (TC-PINL-22)", () => {
  it.each([
    ["", ""], ["abc", ""], ["0", "0"], ["123456", "123456"], ["1234567", "123456"],
    ["12 34 56", "123456"], ["١٢٣", ""], ["１２３", ""], ["12\n34", "1234"], ["12-34-56-78", "123456"],
  ])("turns %j into %j", (raw, value) => {
    expect(pinInputValue(raw)).toBe(value);
  });
});

describe("passcodePinErrorMessage (P1 to P4)", () => {
  it("keeps P1 for failures 1 to 5 and for missing details", () => {
    for (let n = 1; n <= 5; n++) {
      expect(passcodePinErrorMessage("INVALID_PIN", { failedAttempts: n, remainingAttempts: 10 - n }, "A"))
        .toBe("PIN không đúng. Vui lòng thử lại.");
    }
    expect(passcodePinErrorMessage("INVALID_PIN", undefined, "A")).toBe("PIN không đúng. Vui lòng thử lại.");
    expect(passcodePinErrorMessage("INVALID_PIN", { failedAttempts: 6, remainingAttempts: 3 }, "A"))
      .toBe("PIN không đúng. Vui lòng thử lại.");
  });

  it("shows P2 for failures 6 to 9", () => {
    expect(passcodePinErrorMessage("INVALID_PIN", { failedAttempts: 6, remainingAttempts: 4 }, "A"))
      .toBe("PIN không đúng. Bạn đã nhập sai 6 lần. Sai thêm 4 lần, đăng nhập bằng PIN sẽ bị chặn 10 phút.");
    expect(passcodePinErrorMessage("INVALID_PIN", { failedAttempts: 9, remainingAttempts: 1 }, "A"))
      .toBe("PIN không đúng. Bạn đã nhập sai 9 lần. Sai thêm 1 lần, đăng nhập bằng PIN sẽ bị chặn 10 phút.");
  });

  it("shows P3 with valid lock details and P4 without", () => {
    expect(passcodePinErrorMessage("EMPLOYEE_PIN_LOCKED", lockout, "Thu ngân A"))
      .toBe("PIN của Thu ngân A đang bị chặn tới 15:20.");
    expect(passcodePinErrorMessage("EMPLOYEE_PIN_LOCKED", undefined, "Thu ngân A"))
      .toBe("PIN của Thu ngân A đang tạm bị chặn. Vui lòng thử lại sau.");
  });

  it("leaves other codes to the caller", () => {
    expect(passcodePinErrorMessage("AUTH_REQUIRED", lockout, "A")).toBeNull();
  });
});

describe("selfPinErrorMessage (UC-PINL-03, DEC-PIN-11)", () => {
  it("words every case of the owner's own PIN change", () => {
    expect(selfPinErrorMessage("INVALID_PIN", { failedAttempts: 3, remainingAttempts: 7 })).toBe("PIN hiện tại không đúng.");
    expect(selfPinErrorMessage("INVALID_PIN", undefined)).toBe("PIN hiện tại không đúng.");
    expect(selfPinErrorMessage("INVALID_PIN", { failedAttempts: 7, remainingAttempts: 3 }))
      .toBe("PIN hiện tại không đúng. Bạn đã nhập sai 7 lần. Sai thêm 3 lần, đăng nhập bằng PIN sẽ bị chặn 10 phút.");
    expect(selfPinErrorMessage("EMPLOYEE_PIN_LOCKED", lockout))
      .toBe("PIN của bạn đang bị chặn tới 15:20. Phiên đang mở vẫn dùng được; thử đổi PIN lại sau thời điểm này.");
    expect(selfPinErrorMessage("EMPLOYEE_PIN_LOCKED", { ...lockout, retryAfterSeconds: 0 }))
      .toBe("PIN của bạn đang tạm bị chặn. Vui lòng thử lại sau.");
    expect(selfPinErrorMessage("EMPLOYEE_VERSION_CONFLICT", undefined)).toBeNull();
  });
});
