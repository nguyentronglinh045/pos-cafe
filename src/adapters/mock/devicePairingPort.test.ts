import { afterEach, describe, expect, it, vi } from "vitest";
import type { StoreSession } from "@/domain";
import { AppError } from "@/core/appError";
import { createAppPorts } from "@/app/runtimePorts";
import {
  createMockPairingTestControl, installMockPairingTestControl, MOCK_PAIRING_LOG_GLOBAL, MOCK_PAIRING_PLAN_GLOBAL,
  MockDevicePairingPort,
} from "./devicePairingPort";

const T0 = Date.parse("2026-12-14T08:00:00.000Z");
const TOKEN = /^[A-Za-z0-9_-]{43}$/;

function harness(initial: StoreSession | null = { storeId: "store-a", storeNo: 12 }) {
  let now = T0;
  let session = initial;
  const paired: Array<{ storeId?: string; storeNo: number }> = [];
  const authorize = vi.fn();
  const port = new MockDevicePairingPort({
    session: () => session,
    authorize,
    pair: value => { paired.push(value); },
    now: () => now,
  });
  return {
    port, paired, authorize,
    at: (offset: number) => { now = T0 + offset; },
    useSession: (value: StoreSession | null) => { session = value; },
  };
}

const rejectsWith = (promise: Promise<unknown>, code: string) =>
  expect(promise).rejects.toMatchObject({ code });

afterEach(() => { vi.useRealTimers(); });

describe("mock device pairing port", () => {
  it("issues a 43-character code that lives 300 seconds on the injected clock", async () => {
    const h = harness();
    const issued = await h.port.issueCode();
    expect(issued.token).toMatch(TOKEN);
    expect(issued).toMatchObject({ serverNow: T0, expiresAt: T0 + 300_000 });
    expect(h.authorize).toHaveBeenCalledTimes(1);
    h.at(299_999);
    await expect(h.port.redeemCode(issued.token)).resolves.toEqual({ storeNo: 12 });
    h.at(300_000);
    await rejectsWith(h.port.redeemCode(issued.token), "PAIRING_CODE_INVALID");
    expect(h.port.redeemCountOf(issued.token)).toBe(1);
    expect(h.paired).toEqual([{ storeId: "store-a", storeNo: 12 }]);
  });

  it("lets several devices use one code and rejects unknown tokens", async () => {
    const h = harness();
    const { token } = await h.port.issueCode();
    for (let i = 0; i < 3; i++) await h.port.redeemCode(token);
    expect(h.port.redeemCountOf(token)).toBe(3);
    await rejectsWith(h.port.redeemCode("A".repeat(43)), "PAIRING_CODE_INVALID");
  });

  it("refuses codes after a Store Key rotation and while a rotation is pending", async () => {
    const h = harness();
    const before = await h.port.issueCode();
    h.port.setRotationPending("store-a", true);
    await rejectsWith(h.port.redeemCode(before.token), "PAIRING_CODE_INVALID");
    await rejectsWith(h.port.issueCode(), "PAIRING_ROTATION_PENDING");
    h.port.markStoreKeyRotated("store-a");
    await rejectsWith(h.port.redeemCode(before.token), "PAIRING_CODE_INVALID");
    const after = await h.port.issueCode();
    await expect(h.port.redeemCode(after.token)).resolves.toEqual({ storeNo: 12 });
  });

  it("checks expiry before suspension and refuses issuing for a suspended store", async () => {
    const h = harness();
    const { token } = await h.port.issueCode();
    h.port.setStoreSuspended("store-a", true);
    h.at(60_000);
    await rejectsWith(h.port.redeemCode(token), "PAIRING_STORE_SUSPENDED");
    await rejectsWith(h.port.issueCode(), "PAIRING_STORE_SUSPENDED");
    h.at(301_000);
    await rejectsWith(h.port.redeemCode(token), "PAIRING_CODE_INVALID");
  });

  it("limits 30 redeem requests per 10 minutes without looking up the code", async () => {
    const h = harness();
    const { token } = await h.port.issueCode();
    for (let i = 0; i < 29; i++) {
      h.at(i * 1000);
      await rejectsWith(h.port.redeemCode("B".repeat(43)), "PAIRING_CODE_INVALID");
    }
    h.at(29_000);
    await expect(h.port.redeemCode(token)).resolves.toEqual({ storeNo: 12 });
    h.at(30_000);
    await rejectsWith(h.port.redeemCode(token), "PAIRING_RATE_LIMITED");
    expect(h.port.redeemCountOf(token)).toBe(1);
    h.at(599_999);
    await rejectsWith(h.port.redeemCode(token), "PAIRING_RATE_LIMITED");
    h.at(600_000);
    await rejectsWith(h.port.redeemCode("B".repeat(43)), "PAIRING_CODE_INVALID");
  });

  it("TC-QRP-22 (mock): codes stay inside the store that issued them", async () => {
    const h = harness({ storeId: "store-a", storeNo: 12 });
    const a = await h.port.issueCode();
    h.useSession({ storeId: "store-b", storeNo: 13 });
    const b = await h.port.issueCode();
    await expect(h.port.redeemCode(a.token)).resolves.toEqual({ storeNo: 12 });
    await expect(h.port.redeemCode(b.token)).resolves.toEqual({ storeNo: 13 });
    expect(h.paired).toEqual([{ storeId: "store-a", storeNo: 12 }, { storeId: "store-b", storeNo: 13 }]);
  });

  it("deletes only expired codes of the issuing store", async () => {
    const h = harness({ storeId: "store-a", storeNo: 12 });
    const oldA = await h.port.issueCode();
    h.useSession({ storeId: "store-b", storeNo: 13 });
    const oldB = await h.port.issueCode();
    h.at(400_000);
    h.useSession({ storeId: "store-a", storeNo: 12 });
    await h.port.issueCode();
    expect(h.port.redeemCountOf(oldA.token)).toBeUndefined();
    expect(h.port.redeemCountOf(oldB.token)).toBe(0);
  });

  it("propagates the permission check and needs a paired store", async () => {
    const forbidden = () => { throw new AppError("FORBIDDEN", "Bạn không có quyền thực hiện thao tác này."); };
    const unpaired = harness(null);
    unpaired.authorize.mockImplementation(forbidden);
    await rejectsWith(unpaired.port.issueCode(), "AUTH_REQUIRED");
    const h = harness();
    h.authorize.mockImplementation(forbidden);
    await rejectsWith(h.port.issueCode(), "FORBIDDEN");
    // Same order as the SQL: a suspended store is refused before the settings.manage check.
    h.port.setStoreSuspended("store-a", true);
    await rejectsWith(h.port.issueCode(), "PAIRING_STORE_SUSPENDED");
  });

  it("aborts an issue call whose signal is cancelled", async () => {
    const h = harness();
    const controller = new AbortController();
    controller.abort();
    await expect(h.port.issueCode({ signal: controller.signal })).rejects.toMatchObject({ name: "AbortError" });
  });
});

describe("mock pairing test control", () => {
  it("logs calls with token indexes, holds planned steps on fake time and never logs raw tokens", async () => {
    vi.useFakeTimers();
    const tokenA = "a".repeat(43);
    const tokenB = "b".repeat(43);
    const control = createMockPairingTestControl({
      tokens: [
        { token: tokenA, delayMs: 5000, result: { kind: "paired", storeNo: 7 } },
        { token: tokenB, result: { kind: "error", code: "PAIRING_STORE_SUSPENDED" } },
      ],
      issueCode: [{ hold: true }],
    });
    const paired: unknown[] = [];
    const port = new MockDevicePairingPort({
      session: () => ({ storeId: "store-a", storeNo: 12 }), authorize: () => {}, pair: value => { paired.push(value); },
      control,
    });
    let settled = false;
    const redeemA = port.redeemCode(tokenA).then(result => { settled = true; return result; });
    await vi.advanceTimersByTimeAsync(4999);
    expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await expect(redeemA).resolves.toEqual({ storeNo: 7 });
    await rejectsWith(port.redeemCode(tokenB), "PAIRING_STORE_SUSPENDED");
    const controller = new AbortController();
    const held = port.issueCode({ signal: controller.signal });
    await vi.advanceTimersByTimeAsync(60_000);
    controller.abort();
    await expect(held).rejects.toMatchObject({ name: "AbortError" });
    expect(control.log).toEqual([
      { name: "redeemCode", tokenIndex: 0 }, { name: "redeemCode", tokenIndex: 1 }, { name: "issueCode" },
    ]);
    expect(JSON.stringify(control.log)).not.toContain(tokenA);
    expect(paired).toEqual([{ storeId: undefined, storeNo: 7 }]);
  });

  it("installs a fresh log on every page and ignores a malformed plan", () => {
    const target: Record<string, unknown> = { [MOCK_PAIRING_PLAN_GLOBAL]: "not a plan" };
    const control = installMockPairingTestControl(target);
    expect(control.plan).toEqual({});
    expect(target[MOCK_PAIRING_LOG_GLOBAL]).toBe(control.log);
    control.record("beginPairingAttempt");
    const next = installMockPairingTestControl({ [MOCK_PAIRING_PLAN_GLOBAL]: { tokens: [{ token: "x" }, 3] } });
    expect(next.log).toEqual([]);
    expect(next.plan.tokens).toEqual([{ token: "x" }]);
  });

  it("wires the auth repo log, the pairStore plan and the paired state through createAppPorts", async () => {
    const control = createMockPairingTestControl({
      pairStore: [{ result: { kind: "error", code: "AUTH_REQUIRED", message: "Phiên cửa hàng không hợp lệ." } }],
      tokens: [{ token: "c".repeat(43), result: { kind: "paired", storeNo: 42 } }],
    });
    const ports = createAppPorts({ mode: "mock", qrPairing: true, qrPairingTestControl: control });
    await expect(ports.auth.pairStore("0001-X8F3QA")).rejects.toMatchObject({
      code: "AUTH_REQUIRED", message: "Phiên cửa hàng không hợp lệ.",
    });
    ports.auth.beginPairingAttempt();
    await expect(ports.devicePairing!.redeemCode("c".repeat(43))).resolves.toEqual({ storeNo: 42 });
    await expect(ports.auth.getStoreSession()).resolves.toMatchObject({ storeNo: 42 });
    ports.auth.abandonPairingAttempt();
    await ports.auth.unpairStore();
    expect(control.log.map(entry => entry.name)).toEqual([
      "pairStore", "beginPairingAttempt", "redeemCode", "getStoreSession", "abandonPairingAttempt", "unpairStore",
    ]);
  });
});
