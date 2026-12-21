// Mock side of TC-PINL-01, TC-PINL-07, TC-PINL-08 and the counter rules of PINL-R1 to PINL-R6.
import { beforeEach, describe, expect, it } from "vitest";
import type { AppError } from "@/core/appError";
import type { PermissionRole } from "@/domain/permissions";
import { createMockPermissionState, type MockPermissionState } from "./permissionState";
import {
  MockPermissionIdentityRepo,
  mockPermissionPinAttempts,
  mockPermissionReplaceCredentials,
  mockPermissionWritePin,
} from "./permissionIdentityRepo";
import { MockPermissionAdminRepo } from "./permissionAdminRepo";
import { mockPermissionAuditRows } from "./permissionAdminState";
import { forgotOwnerPinFixture } from "./ownerRecoveryFixture";

const T0 = Date.parse("2026-12-21T08:10:00.000Z");
const PIN = "384729";
const WRONG = "000000";
let state: MockPermissionState;
let repo: MockPermissionIdentityRepo;
let clock: number;
const employee = (role: PermissionRole) => state.employees.find(candidate => candidate.role === role)!;
const fail = (promise: Promise<unknown>) => promise.then(
  () => { throw new Error("expected a failure"); },
  (error: AppError) => error,
);
let requestNo = 0;
const requestId = () => `60000000-0000-4000-8000-${String(++requestNo).padStart(12, "0")}`;

async function wrongLogins(id: string, count: number): Promise<AppError[]> {
  const errors: AppError[] = [];
  for (let attempt = 0; attempt < count; attempt++) errors.push(await fail(repo.startSession(id, WRONG)));
  return errors;
}

/** Logs the owner in, then counts wrong PINs from the PIN screen while keeping the open session. */
async function ownerSessionWithFailures(count: number) {
  await repo.startSession(employee("owner").id, PIN);
  const session = state.session;
  await wrongLogins(employee("owner").id, count);
  state.session = session;
}

beforeEach(() => {
  clock = T0;
  state = createMockPermissionState();
  state.now = () => clock;
  repo = new MockPermissionIdentityRepo(state);
});

describe("login counter (TC-PINL-01 mock)", () => {
  it("(a) counts 1, 2, 3 and a correct PIN brings the counter to zero", async () => {
    const cashier = employee("cashier");
    const errors = await wrongLogins(cashier.id, 3);
    expect(errors.map(error => [error.code, error.cause])).toEqual([1, 2, 3].map(n =>
      ["INVALID_PIN", { failedAttempts: n, remainingAttempts: 10 - n }]));
    await expect(repo.startSession(cashier.id, PIN)).resolves.toMatchObject({ kind: "normal" });
    expect(mockPermissionPinAttempts(state, cashier.id)).toBeNull();
  });

  it("(b) the next wrong PIN starts again at 1", async () => {
    const cashier = employee("cashier");
    await wrongLogins(cashier.id, 3);
    await repo.startSession(cashier.id, PIN);
    const [error] = await wrongLogins(cashier.id, 1);
    expect(error.cause).toEqual({ failedAttempts: 1, remainingAttempts: 9 });
  });

  it("(c) a correct PIN for a disabled role still clears the counter", async () => {
    const cashier = employee("cashier");
    await wrongLogins(cashier.id, 4);
    state.catalog = { ...state.catalog,
      roles: state.catalog.roles.map(role => role.code === "cashier" ? { ...role, enabled: false } : role) };
    await expect(repo.startSession(cashier.id, PIN)).rejects.toMatchObject({ code: "EMPLOYEE_ROLE_UNAVAILABLE" });
    expect(state.session).toBeNull();
    expect(mockPermissionPinAttempts(state, cashier.id)).toBeNull();
  });

  it("does not count malformed PINs or inactive employees", async () => {
    const cashier = employee("cashier");
    await wrongLogins(cashier.id, 3);
    for (const pin of ["", "12345", "1234567", "12345a"]) {
      const error = await fail(repo.startSession(cashier.id, pin));
      expect(error).toMatchObject({ code: "INVALID_PIN", cause: undefined });
    }
    const waiter = employee("waiter");
    waiter.isActive = false;
    expect(await fail(repo.startSession(waiter.id, WRONG))).toMatchObject({ code: "INVALID_PIN", cause: undefined });
    expect(mockPermissionPinAttempts(state, waiter.id)).toBeNull();
    expect(mockPermissionPinAttempts(state, cashier.id)?.failed).toBe(3);
  });

  it("counts the owner PIN checked by the create-store preview", async () => {
    const preview = new MockPermissionIdentityRepo(state, async pin => pin === "111111");
    const owner = employee("owner");
    expect(await fail(preview.startSession(owner.id, WRONG))).toMatchObject({ cause: { failedAttempts: 1 } });
    await expect(preview.startSession(owner.id, "111111")).resolves.toMatchObject({ kind: "normal" });
    expect(mockPermissionPinAttempts(state, owner.id)).toBeNull();
  });
});

describe("lock (PINL-R3)", () => {
  it("locks on the tenth failure for exactly 600 seconds and never extends it", async () => {
    const cashier = employee("cashier");
    await wrongLogins(cashier.id, 9);
    const [tenth] = await wrongLogins(cashier.id, 1);
    const lockedUntil = new Date(T0 + 600_000).toISOString();
    expect(tenth).toMatchObject({ code: "EMPLOYEE_PIN_LOCKED" });
    expect(tenth.cause).toEqual({ lockedUntil, retryAfterSeconds: 600, storeTimezone: "Asia/Saigon" });
    clock = T0 + 300_000;
    expect((await fail(repo.startSession(cashier.id, PIN))).cause).toEqual({ lockedUntil, retryAfterSeconds: 300, storeTimezone: "Asia/Saigon" });
    clock = T0 + 599_001;
    expect((await fail(repo.startSession(cashier.id, WRONG))).cause).toMatchObject({ lockedUntil, retryAfterSeconds: 1 });
    expect(mockPermissionPinAttempts(state, cashier.id)).toEqual({ failed: 10, lockedUntil: T0 + 600_000, updatedAt: T0 });
    expect(state.session).toBeNull();
    clock = T0 + 600_000;
    expect((await fail(repo.startSession(cashier.id, WRONG))).cause).toEqual({ failedAttempts: 1, remainingAttempts: 9 });
  });

  it("only locks that employee", async () => {
    await wrongLogins(employee("cashier").id, 10);
    await expect(repo.startSession(employee("waiter").id, PIN)).resolves.toMatchObject({ kind: "normal" });
  });

  it("uses the store time zone of the mock settings", async () => {
    state.business.settings.timezone = "Asia/Ho_Chi_Minh";
    const [tenth] = (await wrongLogins(employee("cashier").id, 10)).slice(-1);
    expect(tenth.cause).toMatchObject({ storeTimezone: "Asia/Ho_Chi_Minh" });
  });
});

describe("own PIN change shares the counter (TC-PINL-07, PINL-R5)", () => {
  it("(a) applied and (b) noop both clear the counter", async () => {
    await ownerSessionWithFailures(4);
    const owner = employee("owner");
    expect(mockPermissionPinAttempts(state, owner.id)?.failed).toBe(4);
    const noop = await repo.changeOwnPin({ requestId: requestId(), expectedRevision: 0, currentPin: PIN, newPin: PIN });
    expect(noop.outcome).toBe("noop");
    expect(mockPermissionPinAttempts(state, owner.id)).toBeNull();
    await ownerSessionWithFailures(4);
    const applied = await repo.changeOwnPin({ requestId: requestId(), expectedRevision: 0, currentPin: PIN, newPin: "927416" });
    expect(applied).toMatchObject({ outcome: "applied", credentialChanged: true });
    expect(mockPermissionPinAttempts(state, owner.id)).toBeNull();
  });

  it("adds up with login failures, locks on the tenth and skips the PIN check while locked", async () => {
    await ownerSessionWithFailures(8);
    const owner = employee("owner");
    const auditBefore = mockPermissionAuditRows(state).length;
    const first = { requestId: requestId(), expectedRevision: 0, currentPin: WRONG, newPin: "927416" };
    expect(await fail(repo.changeOwnPin(first))).toMatchObject({
      code: "INVALID_PIN", message: "PIN hiện tại không đúng.", cause: { failedAttempts: 9, remainingAttempts: 1 } });
    const second = await fail(repo.changeOwnPin({ ...first, requestId: requestId() }));
    expect(second).toMatchObject({ code: "EMPLOYEE_PIN_LOCKED", cause: { retryAfterSeconds: 600 } });
    const rows = mockPermissionAuditRows(state).slice(auditBefore);
    expect(rows.map(row => [row.outcome, row.reason])).toEqual([["denied", "INVALID_PIN"], ["denied", "INVALID_PIN"]]);
    clock = T0 + 300_000;
    const locked = await fail(repo.changeOwnPin({ requestId: requestId(), expectedRevision: 0, currentPin: PIN, newPin: "927416" }));
    expect(locked).toMatchObject({ code: "EMPLOYEE_PIN_LOCKED", cause: { retryAfterSeconds: 300 } });
    expect(mockPermissionAuditRows(state).length).toBe(auditBefore + 2);
    expect(owner.permissionRevision).toBe(0);
    expect(state.session?.revoked).toBe(false);
    expect(await fail(repo.startSession(owner.id, PIN))).toMatchObject({ code: "EMPLOYEE_PIN_LOCKED" });
  });

  it("a replay returns the stored answer without counting again", async () => {
    await ownerSessionWithFailures(3);
    const request = { requestId: requestId(), expectedRevision: 0, currentPin: WRONG, newPin: "927416" };
    expect((await fail(repo.changeOwnPin(request))).cause).toEqual({ failedAttempts: 4, remainingAttempts: 6 });
    expect((await fail(repo.changeOwnPin(request))).cause).toEqual({ failedAttempts: 4, remainingAttempts: 6 });
    expect(mockPermissionPinAttempts(state, employee("owner").id)?.failed).toBe(4);
    expect(await fail(repo.changeOwnPin({ ...request, expectedRevision: 1, requestId: requestId() })))
      .toMatchObject({ code: "EMPLOYEE_VERSION_CONFLICT" });
    expect(mockPermissionPinAttempts(state, employee("owner").id)?.failed).toBe(4);
  });
});

describe("a new PIN and the lock (TC-PINL-08 mock, DEC-PIN-14)", () => {
  const adminLogin = (actorRole: PermissionRole) => {
    state.session = { storeId: state.storeId, employeeId: employee(actorRole).id, expiresAt: clock + 3_600_000,
      revoked: false, purpose: "normal", employeeRevision: employee(actorRole).permissionRevision };
  };

  it("(a) an admin reset keeps an active lock until it ends; the new PIN works afterwards", async () => {
    const cashier = employee("cashier");
    await wrongLogins(cashier.id, 10);
    const locked = mockPermissionPinAttempts(state, cashier.id);
    expect(locked).toEqual({ failed: 10, lockedUntil: T0 + 600_000, updatedAt: T0 });
    clock = T0 + 120_000;
    adminLogin("owner");
    const admin = new MockPermissionAdminRepo(state);
    const same = await admin.resetPin({ requestId: requestId(), targetId: cashier.id, expectedRevision: 0, newPin: PIN });
    expect(same).toMatchObject({ ok: true, outcome: "noop" });
    expect(mockPermissionPinAttempts(state, cashier.id)).toEqual(locked);
    const applied = await admin.resetPin({ requestId: requestId(), targetId: cashier.id, expectedRevision: 0, newPin: "444444" });
    expect(applied).toMatchObject({ ok: true, outcome: "applied" });
    expect(mockPermissionPinAttempts(state, cashier.id)).toEqual(locked);
    clock = T0 + 130_000;
    const refused = await fail(repo.startSession(cashier.id, "444444"));
    expect([refused.code, refused.cause]).toEqual(["EMPLOYEE_PIN_LOCKED",
      { lockedUntil: new Date(T0 + 600_000).toISOString(), retryAfterSeconds: 470, storeTimezone: expect.any(String) }]);
    expect(mockPermissionPinAttempts(state, cashier.id)).toEqual(locked);
    clock = T0 + 601_000;
    await expect(repo.startSession(cashier.id, "444444")).resolves.toMatchObject({ kind: "normal" });
    expect(mockPermissionPinAttempts(state, cashier.id)).toBeNull();
  });

  it("(e) an admin reset after the lock has ended keeps the row; the next login with the new PIN removes it", async () => {
    const cashier = employee("cashier");
    await wrongLogins(cashier.id, 10);
    const ended = mockPermissionPinAttempts(state, cashier.id);
    clock = T0 + 700_000;
    adminLogin("owner");
    const admin = new MockPermissionAdminRepo(state);
    const applied = await admin.resetPin({ requestId: requestId(), targetId: cashier.id, expectedRevision: 0, newPin: "444444" });
    expect(applied).toMatchObject({ ok: true, outcome: "applied" });
    expect(mockPermissionPinAttempts(state, cashier.id)).toEqual(ended);
    clock = T0 + 710_000;
    await expect(repo.startSession(cashier.id, "444444")).resolves.toMatchObject({ kind: "normal" });
    expect(mockPermissionPinAttempts(state, cashier.id)).toBeNull();
  });

  it("(f) an admin reset of an employee who is not locked brings the count to zero", async () => {
    const cashier = employee("cashier");
    await wrongLogins(cashier.id, 4);
    adminLogin("owner");
    const admin = new MockPermissionAdminRepo(state);
    const applied = await admin.resetPin({ requestId: requestId(), targetId: cashier.id, expectedRevision: 0, newPin: "444444" });
    expect(applied).toMatchObject({ ok: true, outcome: "applied" });
    expect(mockPermissionPinAttempts(state, cashier.id)).toBeNull();
    await expect(repo.startSession(cashier.id, "444444")).resolves.toMatchObject({ kind: "normal" });
  });

  it("(b) forgot owner PIN clears it", async () => {
    const owner = employee("owner");
    state.business.session = { storeId: state.storeId, storeNo: 1, status: "active" } as typeof state.business.session;
    await wrongLogins(owner.id, 10);
    const forgot = forgotOwnerPinFixture(state);
    const receipt = await forgot.requestOtp(owner.id, requestId());
    if (receipt.kind !== "receipt") throw new Error("expected an OTP receipt");
    const reset = await forgot.resetPin(owner.id, { attemptId: requestId(), challengeRef: receipt.challengeRef, code: "540219", newPin: "555555" });
    expect(reset).toEqual({ kind: "reset" });
    expect(mockPermissionPinAttempts(state, owner.id)).toBeNull();
    await expect(repo.startSession(owner.id, "555555")).resolves.toMatchObject({ kind: "normal" });
  });

  it("(c) (d) owner recovery clears it with a new PIN and with the same PIN", async () => {
    const owner = employee("owner");
    await wrongLogins(owner.id, 10);
    mockPermissionWritePin(state, owner.id, "666666", { forceClear: true });
    expect(mockPermissionPinAttempts(state, owner.id)).toBeNull();
    await wrongLogins(owner.id, 10);
    mockPermissionWritePin(state, owner.id, "666666", { forceClear: true });
    expect(mockPermissionPinAttempts(state, owner.id)).toBeNull();
    // Without forceClear, writing the same PIN is not a PIN change and keeps the lock.
    await wrongLogins(owner.id, 10);
    mockPermissionWritePin(state, owner.id, "666666");
    expect(mockPermissionPinAttempts(state, owner.id)?.failed).toBe(10);
  });

  it("rebuilding the demo credentials clears every counter", async () => {
    await wrongLogins(employee("cashier").id, 10);
    mockPermissionReplaceCredentials(state, [{ employeeId: employee("cashier").id, pin: PIN }]);
    expect(mockPermissionPinAttempts(state, employee("cashier").id)).toBeNull();
  });
});
