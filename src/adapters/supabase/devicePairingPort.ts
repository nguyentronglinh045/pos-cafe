import type { SupabaseClient } from "@supabase/supabase-js";
import type { IssuedPairingCode } from "@/domain/devicePairing";
import type { IDevicePairingPort } from "@/ports/devicePairing";
import { AppError } from "@/core/appError";
import { isPairingIssueErrorCode, pairingError, pairingIssueError, type PairingIssueErrorCode } from "@/core/pairingErrors";
import { isPairingToken } from "@/core/pairingLink";
import { clearEmployeeCredential } from "./employeeCredential";
import { pairingAttemptStorage } from "./pairingAttemptStorage";
import type { PairingSessionTokens } from "./authRepo";

/** Both deadlines are the AI's choice that Linh accepted on 12/12/2026 (design, Ports and Adapters). */
export const PAIRING_REQUEST_TIMEOUT_MS = 20_000;

type SessionAdopter = { adoptPairingSession(tokens: PairingSessionTokens, storeNo: number): Promise<void> };
type Deps = { client: SupabaseClient; auth: SessionAdopter; fetchImpl?: typeof fetch; timeoutMs?: number };

const redeemCodes = new Set(["PAIRING_CODE_INVALID", "PAIRING_STORE_SUSPENDED", "PAIRING_RATE_LIMITED", "PAIRING_UNAVAILABLE"] as const);
type RedeemCode = typeof redeemCodes extends Set<infer T> ? T : never;
const fields = (value: unknown): Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
const isMs = (value: unknown): value is number => typeof value === "number" && Number.isSafeInteger(value) && value > 0;

/**
 * Runs `work` against a fresh controller. At the deadline, or when the caller's signal aborts, the
 * controller aborts and the call fails at once; a result that arrives later is dropped.
 */
async function withDeadline<T>(timeoutMs: number, outer: AbortSignal | undefined, onTimeout: () => Error,
  work: (signal: AbortSignal) => Promise<T>): Promise<T> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let forward = () => controller.abort();
  const deadline = new Promise<never>((_, reject) => {
    const stop = () => {
      controller.abort();
      reject(onTimeout());
    };
    forward = stop;
    timer = setTimeout(stop, timeoutMs);
  });
  if (outer?.aborted) forward();
  outer?.addEventListener("abort", forward, { once: true });
  try {
    return await Promise.race([work(controller.signal), deadline]);
  } finally {
    clearTimeout(timer);
    outer?.removeEventListener("abort", forward);
    controller.abort();
  }
}

/** PostgREST failure: a device without a store session calls as `anon` (HTTP 401 or SQLSTATE 42501). */
function transportFailure(code: unknown, status: number): AppError {
  return pairingIssueError(status === 401 || code === "42501" ? "AUTH_REQUIRED" : "PAIRING_UNAVAILABLE");
}

/** `{ ok: false, error: { code } }` of the RPC, mapped as in design section Mã lỗi mới. */
function issueFailure(code: unknown): AppError {
  if (code === "STORE_SUSPENDED") return pairingIssueError("PAIRING_STORE_SUSPENDED");
  if (code !== "PAIRING_UNAVAILABLE" && isPairingIssueErrorCode(code)) return pairingIssueError(code as PairingIssueErrorCode);
  return pairingIssueError("PAIRING_UNAVAILABLE");
}

export function createSupabaseDevicePairingPort({ client, auth, fetchImpl = (input, init) => fetch(input, init),
  timeoutMs = PAIRING_REQUEST_TIMEOUT_MS }: Deps): IDevicePairingPort {
  async function issue(signal: AbortSignal): Promise<IssuedPairingCode> {
    const { data, error, status } = await client.rpc("permission_issue_pairing_code").abortSignal(signal);
    if (error) throw transportFailure(error.code, status);
    const body = fields(data);
    if (body.ok === true) {
      const { token, expiresAt, serverNow } = fields(body.data);
      if (typeof token === "string" && isPairingToken(token) && isMs(expiresAt) && isMs(serverNow)) {
        return { token, expiresAt, serverNow };
      }
    }
    throw issueFailure(body.ok === false ? fields(body.error).code : undefined);
  }

  async function exchange(token: string, signal: AbortSignal): Promise<PairingSessionTokens & { storeNo: number }> {
    let response: Response;
    let body: Record<string, unknown>;
    try {
      response = await fetchImpl("/api/owner-otp", {
        method: "POST", credentials: "same-origin", cache: "no-store", redirect: "error",
        headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "redeemPairingCode", token }), signal,
      });
      body = fields(await response.json());
    } catch {
      throw pairingError("PAIRING_UNAVAILABLE");
    }
    if (response.status === 200 && body.ok === true) {
      const { accessToken, refreshToken, storeNo } = fields(body.data);
      if (typeof accessToken === "string" && accessToken && typeof refreshToken === "string" && refreshToken
        && typeof storeNo === "number" && Number.isSafeInteger(storeNo) && storeNo > 0) {
        return { accessToken, refreshToken, storeNo };
      }
      throw pairingError("PAIRING_UNAVAILABLE");
    }
    const code = body.ok === false && redeemCodes.has(body.code as RedeemCode) ? body.code as RedeemCode : "PAIRING_UNAVAILABLE";
    throw pairingError(code);
  }

  return {
    issueCode: options => withDeadline(timeoutMs, options?.signal, () => pairingIssueError("PAIRING_UNAVAILABLE"), issue),

    async redeemCode(token) {
      // QRP-R5: an abandoned attempt sends no redeem request. The caller may have been waiting on the
      // store session read when the user left, so check here, right before anything is sent.
      if (pairingAttemptStorage(client)?.isAbandoned()) throw pairingError("PAIRING_UNAVAILABLE");
      clearEmployeeCredential(client);
      if (!isPairingToken(token)) throw pairingError("PAIRING_CODE_INVALID");
      const issued = await withDeadline(timeoutMs, undefined, () => pairingError("PAIRING_UNAVAILABLE"),
        signal => exchange(token, signal));
      await auth.adoptPairingSession(issued, issued.storeNo);
      return { storeNo: issued.storeNo };
    },
  };
}
