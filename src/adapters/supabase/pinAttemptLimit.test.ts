// TC-PINL-16, TC-PINL-21 and TC-PINL-31 (a): the Supabase adapter keeps only contract-valid PIN details.
import { describe, expect, it, vi } from "vitest";
import { AppError } from "@/core/appError";
import { permissionErrorMessages } from "@/core/permissionErrors";
import { writeErrorMessages } from "@/core/writeErrors";
import { pairingErrorMessages } from "@/core/pairingErrors";
import { createAuthoritySnapshot } from "@/core/permissionAuthority";
import { createMockPermissionState } from "../mock/permissionState";
import { employeeCredential } from "./employeeCredential";
import { mapSupabaseError } from "./errors";
import { SupabasePermissionIdentityRepo } from "./permissionIdentityRepo";
import type { SupabaseAnyClient } from "./repoShared";

const state = createMockPermissionState();
const owner = state.employees.find(employee => employee.role === "owner")!;
const bundle = { catalog: state.catalog, snapshot: createAuthoritySnapshot(state.catalog, owner, true) };
const changeRequest = {
  requestId: "60000000-0000-4000-8000-000000000004", expectedRevision: 0, currentPin: "384729", newPin: "927416",
};
const lockout = { lockedUntil: "2026-12-21T08:20:00+00:00", retryAfterSeconds: 600, storeTimezone: "Asia/Ho_Chi_Minh" };

function clientReturning(...responses: unknown[]) {
  const rpc = vi.fn(() => {
    const promise = Promise.resolve(responses.shift());
    return Object.assign(promise, { setHeader: () => promise });
  });
  return { client: { rpc } as unknown as SupabaseAnyClient, rpc };
}
const failure = (code: string, details: unknown) =>
  ({ data: { ok: false, error: { code, message: "server text", details } }, error: null });

async function startFailure(code: string, details: unknown): Promise<AppError> {
  const { client } = clientReturning(failure(code, details));
  const error = await new SupabasePermissionIdentityRepo(client).startSession(owner.id, "000000").catch(caught => caught);
  expect(error).toBeInstanceOf(AppError);
  return error as AppError;
}

async function changeFailure(code: string, details: unknown): Promise<AppError> {
  const { client } = clientReturning(failure(code, details));
  employeeCredential(client).token = "a".repeat(43);
  const error = await new SupabasePermissionIdentityRepo(client).changeOwnPin(changeRequest).catch(caught => caught);
  expect(error).toBeInstanceOf(AppError);
  return error as AppError;
}

const expectNoLeak = (error: AppError) => {
  const serialized = JSON.stringify({ ...error, message: error.message, cause: error.cause });
  expect(serialized).not.toContain("token");
  expect(serialized).not.toContain("server text");
  expect(serialized).not.toContain("000000");
  expect(serialized).not.toContain("384729");
};

describe("TC-PINL-16 adapter keeps only contract details", () => {
  it.each([
    ["null", null],
    ["empty", {}],
    ["zero", { failedAttempts: 0, remainingAttempts: 10 }],
    ["ten", { failedAttempts: 10, remainingAttempts: 0 }],
    ["sum", { failedAttempts: 6, remainingAttempts: 3 }],
    ["string", { failedAttempts: "6", remainingAttempts: 4 }],
    ["fraction", { failedAttempts: 6.5, remainingAttempts: 3.5 }],
    ["extra field", { failedAttempts: 6, remainingAttempts: 4, token: "x" }],
  ])("INVALID_PIN with %s details has no cause", async (_name, details) => {
    const error = await startFailure("INVALID_PIN", details);
    expect(error.code).toBe("INVALID_PIN");
    expect(error.cause).toBeUndefined();
    expectNoLeak(error);
  });

  it("INVALID_PIN with valid details carries a fresh copy", async () => {
    const details = { failedAttempts: 6, remainingAttempts: 4 };
    const error = await startFailure("INVALID_PIN", details);
    expect(error).toMatchObject({ code: "INVALID_PIN", message: "PIN không đúng." });
    expect(error.cause).toEqual(details);
    expect(error.cause).not.toBe(details);
    expectNoLeak(error);
  });

  it.each([
    ["+00:00", lockout],
    ["six decimals", { ...lockout, lockedUntil: "2026-12-21T08:20:00.123456+00:00" }],
    ["+07:00", { ...lockout, lockedUntil: "2026-12-21T15:20:00+07:00" }],
    ["Z", { ...lockout, lockedUntil: "2026-12-21T08:20:00Z" }],
  ])("EMPLOYEE_PIN_LOCKED with valid details (%s) carries them", async (_name, details) => {
    const error = await startFailure("EMPLOYEE_PIN_LOCKED", details);
    expect(error).toMatchObject({ code: "EMPLOYEE_PIN_LOCKED", message: permissionErrorMessages.EMPLOYEE_PIN_LOCKED });
    expect(error.cause).toEqual(details);
    expectNoLeak(error);
  });

  it.each([
    ["retry 0", { ...lockout, retryAfterSeconds: 0 }],
    ["retry 601", { ...lockout, retryAfterSeconds: 601 }],
    ["retry string", { ...lockout, retryAfterSeconds: "600" }],
    ["lockedUntil abc", { ...lockout, lockedUntil: "abc" }],
    ["no time zone", { lockedUntil: lockout.lockedUntil, retryAfterSeconds: 600 }],
    ["time zone of 65 characters", { ...lockout, storeTimezone: "A".repeat(65) }],
    ["extra field", { ...lockout, token: "x" }],
  ])("EMPLOYEE_PIN_LOCKED with %s keeps the code without cause", async (_name, details) => {
    const error = await startFailure("EMPLOYEE_PIN_LOCKED", details);
    expect(error.code).toBe("EMPLOYEE_PIN_LOCKED");
    expect(error.cause).toBeUndefined();
    expectNoLeak(error);
  });

  it("changeOwnPin keeps lock details and rewords INVALID_PIN without dropping its details", async () => {
    const locked = await changeFailure("EMPLOYEE_PIN_LOCKED", lockout);
    expect(locked.code).toBe("EMPLOYEE_PIN_LOCKED");
    expect(locked.cause).toEqual(lockout);
    const invalid = await changeFailure("INVALID_PIN", { failedAttempts: 7, remainingAttempts: 3 });
    expect(invalid).toMatchObject({ code: "INVALID_PIN", message: "PIN hiện tại không đúng." });
    expect(invalid.cause).toEqual({ failedAttempts: 7, remainingAttempts: 3 });
    expectNoLeak(invalid);
  });

  it("does not take details from codes outside the PIN contract", async () => {
    const error = await startFailure("STORE_SUSPENDED", { failedAttempts: 6, remainingAttempts: 4 });
    expect(error.code).toBe("STORE_SUSPENDED");
    expect(error.cause).toBeUndefined();
  });
});

describe("TC-PINL-21 the new code is matched only by itself", () => {
  const literalCodes = [
    "AUTH_REQUIRED", "FORBIDDEN", "INVALID_PIN", "ORDER_VERSION_CONFLICT", "MENU_ITEM_UNAVAILABLE",
    "OPTION_VALUE_UNAVAILABLE", "PAYMENT_AMOUNT_TOO_LOW", "OPEN_ORDERS_BLOCK_CLEAR_DEMO", "INVALID_ORDER_ITEMS",
    "INVALID_ORDER_ID", "INVALID_PAYMENT_ID", "VOID_REASON_REQUIRED", "TABLE_NOT_FOUND", "NOT_FOUND", "UNKNOWN",
  ];
  const codes = [...new Set([
    ...Object.keys(pairingErrorMessages), ...Object.keys(writeErrorMessages), ...Object.keys(permissionErrorMessages),
    ...literalCodes,
  ])];

  it("has no substring overlap with any other AppErrorCode", () => {
    expect(codes).toContain("EMPLOYEE_PIN_LOCKED");
    const overlapping = codes.filter(code =>
      "EMPLOYEE_PIN_LOCKED".includes(code) || code.includes("EMPLOYEE_PIN_LOCKED"));
    expect(overlapping).toEqual(["EMPLOYEE_PIN_LOCKED"]);
  });

  it("mapSupabaseError maps it to its default message", () => {
    expect(mapSupabaseError({ message: "EMPLOYEE_PIN_LOCKED" })).toMatchObject({
      code: "EMPLOYEE_PIN_LOCKED", message: "Đăng nhập bằng PIN của nhân viên này đang tạm bị chặn.",
    });
  });
});

describe("TC-PINL-31 (a) new adapter on the old server", () => {
  it("returns INVALID_PIN without details twelve times, then signs in", async () => {
    const responses = [
      ...Array.from({ length: 12 }, () => failure("INVALID_PIN", null)),
      { data: { ok: true, kind: "normal", pinChangeRequired: false, token: "b".repeat(43),
        issuedAt: "2026-12-21T08:10:00.000Z", expiresAt: "2026-12-21T20:10:00.000Z", authority: bundle }, error: null },
    ];
    const { client } = clientReturning(...responses);
    const repo = new SupabasePermissionIdentityRepo(client);
    for (let attempt = 0; attempt < 12; attempt++) {
      const error = await repo.startSession(owner.id, "000000").then(() => null, (caught: unknown) => caught);
      expect(error).toBeInstanceOf(AppError);
      expect(error).toMatchObject({ code: "INVALID_PIN" });
      expect((error as AppError).cause).toBeUndefined();
    }
    await expect(repo.startSession(owner.id, "384729")).resolves.toMatchObject({ kind: "normal" });
  });
});
