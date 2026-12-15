import type { StoreSession } from "@/domain";
import type { IssuedPairingCode, PairingErrorCode } from "@/domain/devicePairing";
import { AppError, type AppErrorCode } from "@/core/appError";
import { isPairingErrorCode, pairingError, pairingIssueError } from "@/core/pairingErrors";
import { PAIRING_CODE_LIFETIME_MS } from "@/core/pairingLink";
import type { IDevicePairingPort } from "@/ports";

/** Tên biến toàn cục của điểm điều khiển test. Chỉ đọc khi chạy dev server ở chế độ mock. */
export const MOCK_PAIRING_PLAN_GLOBAL = "__posQrPairingPlan";
export const MOCK_PAIRING_LOG_GLOBAL = "__posQrPairingLog";

const RATE_LIMIT_WINDOW_MS = 600_000;
const RATE_LIMIT_MAX = 30;

export type MockPairingCallName =
  | "issueCode" | "redeemCode" | "pairStore" | "unpairStore" | "getStoreSession"
  | "beginPairingAttempt" | "abandonPairingAttempt";

/** Một dòng nhật ký: tên hàm và số thứ tự token trong kế hoạch test. Không ghi token thô. */
export type MockPairingLogEntry = { name: MockPairingCallName; tokenIndex?: number };

export type MockPairingResult =
  | { kind: "paired"; storeNo: number; storeId?: string }
  | { kind: "error"; code: AppErrorCode; message?: string };

/** Kết quả theo giờ giả: trả sau `delayMs`, hoặc giữ không trả về khi `hold`. */
export type MockPairingStep = { result?: MockPairingResult; delayMs?: number; hold?: boolean };
export type MockIssueStep = { result?: { kind: "issued" } | { kind: "error"; code: AppErrorCode; message?: string }; delayMs?: number; hold?: boolean };

export type MockPairingTestPlan = {
  /** Kết quả `redeemCode` theo token; token không có trong danh sách đi theo mã trong bộ nhớ. */
  tokens?: Array<{ token: string } & MockPairingStep>;
  /** Kết quả lần lượt cho các lời gọi `pairStore`; hết danh sách thì chạy như mock thường. */
  pairStore?: MockPairingStep[];
  /** Kết quả lần lượt cho các lời gọi `issueCode`; hết danh sách thì tạo mã như mock thường. */
  issueCode?: MockIssueStep[];
};

export type MockPairingTestControl = {
  plan: MockPairingTestPlan;
  log: MockPairingLogEntry[];
  record(name: MockPairingCallName, tokenIndex?: number): void;
  nextPairStoreStep(): MockPairingStep | undefined;
  nextIssueStep(): MockIssueStep | undefined;
};

export function createMockPairingTestControl(plan: MockPairingTestPlan = {}, log: MockPairingLogEntry[] = []): MockPairingTestControl {
  let pairStoreCalls = 0;
  let issueCalls = 0;
  return {
    plan,
    log,
    record(name, tokenIndex) { log.push(tokenIndex === undefined ? { name } : { name, tokenIndex }); },
    nextPairStoreStep: () => plan.pairStore?.[pairStoreCalls++],
    nextIssueStep: () => plan.issueCode?.[issueCalls++],
  };
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Đọc kế hoạch do test nạp qua `page.addInitScript` và gắn nhật ký mới vào biến toàn cục.
 * Kế hoạch sai dạng thì bỏ qua, nhật ký vẫn bắt đầu từ 0 trên mỗi trang.
 */
export function installMockPairingTestControl(target: Record<string, unknown>): MockPairingTestControl {
  const raw = target[MOCK_PAIRING_PLAN_GLOBAL];
  const plan: MockPairingTestPlan = isRecord(raw) ? {
    tokens: Array.isArray(raw.tokens) ? raw.tokens.filter((entry): entry is { token: string } & MockPairingStep =>
      isRecord(entry) && typeof entry.token === "string") : undefined,
    pairStore: Array.isArray(raw.pairStore) ? raw.pairStore.filter(isRecord) as MockPairingStep[] : undefined,
    issueCode: Array.isArray(raw.issueCode) ? raw.issueCode.filter(isRecord) as MockIssueStep[] : undefined,
  } : {};
  const log: MockPairingLogEntry[] = [];
  target[MOCK_PAIRING_LOG_GLOBAL] = log;
  return createMockPairingTestControl(plan, log);
}

const abortError = () => new DOMException("Đã hủy lời gọi.", "AbortError");

/** Chờ theo bước của kế hoạch. `setTimeout` đi theo đồng hồ giả của test. */
export function waitForMockStep(step: { delayMs?: number; hold?: boolean }, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) return Promise.reject(abortError());
  if (!step.hold && !step.delayMs) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const timer = step.hold ? undefined : setTimeout(resolve, step.delayMs);
    signal?.addEventListener("abort", () => {
      if (timer !== undefined) clearTimeout(timer);
      reject(abortError());
    }, { once: true });
  });
}

export function mockStepError(result: { code: AppErrorCode; message?: string }): AppError {
  if (isPairingErrorCode(result.code) && result.message === undefined) return pairingError(result.code);
  return new AppError(result.code, result.message ?? result.code);
}

const randomToken = (): string => {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

type MockCode = { storeId: string; storeNo: number; generation: number; expiresAt: number; redeemCount: number };

export type MockDevicePairingDeps = {
  /** Phiên quán của máy đang tạo mã. */
  session(): StoreSession | null;
  /** Kiểm phiên nhân viên và quyền `settings.manage`, ném lỗi như RPC thật. */
  authorize(): void;
  /** Ghép máy này vào quán, như `pairStore` mock. Thiếu `storeId` thì dùng quán của mock. */
  pair(session: { storeId?: string; storeNo: number }): void;
  now?: () => number;
  control?: MockPairingTestControl;
};

/** Port mock: mã trong bộ nhớ theo quán, đồng hồ tiêm được, giới hạn 30 lần trong 10 phút. */
export class MockDevicePairingPort implements IDevicePairingPort {
  private readonly codes = new Map<string, MockCode>();
  private attempts: number[] = [];
  private readonly generations = new Map<string, number>();
  private readonly pendingRotations = new Set<string>();
  private readonly suspendedStores = new Set<string>();

  constructor(private readonly deps: MockDevicePairingDeps) {}

  private now(): number { return (this.deps.now ?? Date.now)(); }
  private generation(storeId: string): number { return this.generations.get(storeId) ?? 0; }

  /** Lượt đổi key đã áp: mã cũ hết hiệu lực. */
  markStoreKeyRotated(storeId: string): void {
    this.pendingRotations.delete(storeId);
    this.generations.set(storeId, this.generation(storeId) + 1);
  }
  setRotationPending(storeId: string, pending: boolean): void {
    if (pending) this.pendingRotations.add(storeId); else this.pendingRotations.delete(storeId);
  }
  setStoreSuspended(storeId: string, suspended: boolean): void {
    if (suspended) this.suspendedStores.add(storeId); else this.suspendedStores.delete(storeId);
  }
  redeemCountOf(token: string): number | undefined { return this.codes.get(token)?.redeemCount; }

  async issueCode(options?: { signal?: AbortSignal }): Promise<IssuedPairingCode> {
    this.deps.control?.record("issueCode");
    const step = this.deps.control?.nextIssueStep();
    if (step) {
      await waitForMockStep(step, options?.signal);
      if (step.result?.kind === "error") throw mockStepError(step.result);
    } else if (options?.signal?.aborted) {
      throw abortError();
    }
    // Same order as the SQL: the suspended store is refused before the settings.manage check.
    const session = this.deps.session();
    if (!session) throw new AppError("AUTH_REQUIRED", "Thiết bị chưa ghép với cửa hàng.");
    if (this.suspendedStores.has(session.storeId)) {
      // Same code the Supabase adapter maps STORE_SUSPENDED to.
      throw pairingIssueError("PAIRING_STORE_SUSPENDED");
    }
    this.deps.authorize();
    if (this.pendingRotations.has(session.storeId)) throw pairingIssueError("PAIRING_ROTATION_PENDING");
    const now = this.now();
    for (const [token, code] of this.codes) {
      if (code.storeId === session.storeId && code.expiresAt <= now) this.codes.delete(token);
    }
    const token = randomToken();
    const expiresAt = now + PAIRING_CODE_LIFETIME_MS;
    this.codes.set(token, {
      storeId: session.storeId, storeNo: session.storeNo, generation: this.generation(session.storeId),
      expiresAt, redeemCount: 0,
    });
    return { token, expiresAt, serverNow: now };
  }

  async redeemCode(token: string): Promise<{ storeNo: number }> {
    const planned = this.deps.control?.plan.tokens;
    const index = planned ? planned.findIndex(entry => entry.token === token) : -1;
    this.deps.control?.record("redeemCode", index >= 0 ? index : undefined);
    if (planned && index >= 0) {
      const step = planned[index];
      await waitForMockStep(step);
      const result = step.result ?? { kind: "paired", storeNo: 1 };
      if (result.kind === "error") throw mockStepError(result);
      this.deps.pair({ storeId: result.storeId, storeNo: result.storeNo });
      return { storeNo: result.storeNo };
    }

    const now = this.now();
    this.attempts = this.attempts.filter(at => at > now - RATE_LIMIT_WINDOW_MS);
    if (this.attempts.length >= RATE_LIMIT_MAX) throw pairingError("PAIRING_RATE_LIMITED");
    this.attempts.push(now);
    const code = this.codes.get(token);
    const invalid: PairingErrorCode | null = !code || code.expiresAt <= now
      || code.generation !== this.generation(code.storeId) || this.pendingRotations.has(code.storeId)
      ? "PAIRING_CODE_INVALID" : this.suspendedStores.has(code.storeId) ? "PAIRING_STORE_SUSPENDED" : null;
    if (invalid || !code) throw pairingError(invalid ?? "PAIRING_CODE_INVALID");
    code.redeemCount += 1;
    this.deps.pair({ storeId: code.storeId, storeNo: code.storeNo });
    return { storeNo: code.storeNo };
  }
}
