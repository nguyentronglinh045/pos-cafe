import type { IOwnerEmailChangePort, OwnerEmailReceipt } from "@/ports/ownerEmailChange";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { IOwnershipTransferPort, TransferOtpReceipt, TransferRecipient, TransferResult } from "@/ports/ownershipTransfer";
import { employeeCredential } from "./employeeCredential";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const failures = new Set([
  "AUTH_REQUIRED", "EMPLOYEE_SESSION_REQUIRED", "OWNER_ROLE_REQUIRED", "PIN_CHANGE_REQUIRED", "STORE_SUSPENDED",
  "NEW_EMAIL_UNAVAILABLE", "OWNER_PROOF_REQUIRED", "TRANSFER_EMPLOYEE_INVALID", "TRANSFER_TARGET_INVALID", "RECIPIENT_STORE_LIMIT_REACHED",
  "A_EMAIL_INVALID", "A_REQUEST_INVALID", "A_REQUEST_ID_STALE", "A_REQUEST_ID_REUSED", "A_ATTEMPT_ID_REUSED",
  "A_OTP_FORMAT_INVALID", "A_OTP_INVALID", "A_OTP_EXPIRED", "A_OTP_UNAVAILABLE", "A_OTP_ATTEMPTS_EXCEEDED",
]);
const object = (value: unknown): Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};

function parseReceipt(value: Record<string, unknown>): TransferOtpReceipt | undefined {
  const { challengeRef, serverNow, resendNotBefore } = object(value.receipt);
  if (value.ok === true && typeof challengeRef === "string" && uuid.test(challengeRef)
    && typeof serverNow === "number" && Number.isSafeInteger(serverNow)
    && typeof resendNotBefore === "number" && Number.isSafeInteger(resendNotBefore)) {
    return { challengeRef, serverNow, resendNotBefore };
  }
}

type Connection = {
  client: SupabaseClient; url: string; publicKey: string; fetchImpl?: typeof fetch;
};

const issueTimeoutMs = 18_000;
const verifyTimeoutMs = 20_000;
type Deadline = { signal: AbortSignal; expiresAt: number };

function pastDeadline(deadline?: Deadline) {
  return deadline !== undefined && (deadline.signal.aborted || performance.now() >= deadline.expiresAt);
}

function ownerActionInvoker({ client, url, publicKey, fetchImpl = fetch }: Connection) {
  const endpoint = new URL("/functions/v1/owner-provisioning", url);
  async function invoke<T>(action: string, input: object, expectedStatus: number,
    parse: (data: Record<string, unknown>) => T | undefined, deadline?: Deadline): Promise<TransferResult<T>> {
    const credential = employeeCredential(client);
    const { token, generation } = credential;
    const current = () => credential.token === token && credential.generation === generation;
    if (!token) return { kind: "error", code: "EMPLOYEE_SESSION_REQUIRED" };
    try {
      const { data, error } = await client.auth.getSession();
      // A refresh can finish after the caller has already timed out and retried.
      if (pastDeadline(deadline)) return { kind: "uncertain" };
      const jwt = data.session?.access_token;
      if (!current()) return { kind: "error", code: "EMPLOYEE_SESSION_REQUIRED" };
      if (deadline && error && (error.name === "AuthRetryableFetchError" || (error.status ?? 0) >= 500)) {
        return { kind: "uncertain" };
      }
      if (error || !jwt) return { kind: "error", code: "AUTH_REQUIRED" };
      const issue = ["requestOwnershipTransferOtp", "requestCurrentOwnerEmailOtp", "requestNewOwnerEmailOtp"].includes(action);
      const response = await fetchImpl(issue ? "/api/owner-otp" : endpoint, {
        method: "POST", redirect: "error", cache: "no-store",
        headers: { "content-type": "application/json", authorization: `Bearer ${jwt}`,
          "x-pos-employee-token": token, ...(!issue ? { apikey: publicKey } : {}) },
        body: JSON.stringify({ action, ...input }),
        signal: deadline?.signal ?? AbortSignal.timeout(issue ? issueTimeoutMs : verifyTimeoutMs),
      });
      if (pastDeadline(deadline)) return { kind: "uncertain" };
      const body = object(await response.json());
      if (pastDeadline(deadline)) return { kind: "uncertain" };
      // The committed transfer revokes its own credential. Let the caller
      // handle a confirmed receipt even if permission refresh won that race.
      if (response.status === expectedStatus && (current() || action === "transferOwnership")) {
        const data = parse(body);
        if (data !== undefined) return { kind: "ok", data };
      }
      if (!current()) return { kind: "error", code: "EMPLOYEE_SESSION_REQUIRED" };
      if (response.status >= 400 && response.status < 500 && body.ok === false
        && typeof body.code === "string" && failures.has(body.code)) return { kind: "error", code: body.code };
    } catch {
      // Response loss can follow a commit. The panel retries the same request.
    }
    return { kind: "uncertain" };
  }

  return invoke;
}

export function createEmailChangePort(connection: Connection): IOwnerEmailChangePort {
  const send = ownerActionInvoker(connection);
  async function invoke<T>(action: string, input: object, expectedStatus: 200 | 202,
    parse: (data: Record<string, unknown>) => T | undefined): Promise<TransferResult<T>> {
    const duration = expectedStatus === 202 ? issueTimeoutMs : verifyTimeoutMs;
    const controller = new AbortController();
    const deadline = { signal: controller.signal, expiresAt: performance.now() + duration };
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<TransferResult<T>>(resolve => {
      timer = setTimeout(() => {
        controller.abort();
        resolve({ kind: "uncertain" });
      }, duration);
    });
    try {
      return await Promise.race([send(action, input, expectedStatus, parse, deadline), timeout]);
    } finally {
      clearTimeout(timer);
      controller.abort();
    }
  }
  return {
    readReceipt: receiptRef => invoke<OwnerEmailReceipt>("readOwnerEmailReceipt", { receiptRef }, 200, body => {
      if (body.state === "unavailable") return { state: body.state };
      const refreshAfterMs = body.refreshAfterMs;
      if (typeof refreshAfterMs !== "number" || !Number.isInteger(refreshAfterMs) || refreshAfterMs < 1 || refreshAfterMs > 86_400_000) return;
      if (body.state === "pending" || body.state === "unchanged") return { state: body.state, refreshAfterMs };
      if (body.state === "changed" && typeof body.shopCount === "number" && Number.isSafeInteger(body.shopCount)
        && body.shopCount > 0 && typeof body.changedAt === "number" && Number.isFinite(new Date(body.changedAt).getTime())) {
        return { state: body.state, shopCount: body.shopCount, changedAt: body.changedAt, refreshAfterMs };
      }
    }),
    requestCurrent: input => invoke("requestCurrentOwnerEmailOtp", input, 202, parseReceipt),
    verifyCurrent: input => invoke("verifyEmailChangeProof", input, 200, body =>
      typeof body.proofRef === "string" && uuid.test(body.proofRef) ? { proofRef: body.proofRef } : undefined),
    requestNew: input => invoke("requestNewOwnerEmailOtp", input, 202, parseReceipt),
    confirm: input => invoke("changeOwnerEmail", input, 200, body => body.changed === true ? { changed: true as const } : undefined),
  };
}

export function createOwnershipTransferPort(connection: Connection): IOwnershipTransferPort {
  const invoke = ownerActionInvoker(connection);
  return {
    checkRecipients: () => invoke("checkOwnershipTransfer", {}, 200, body =>
      typeof body.eligible === "boolean" ? { eligible: body.eligible } : undefined),
    requestOwnerOtp: input => invoke("requestOwnershipTransferOtp", input, 202, parseReceipt),
    verifyOwnerProof: input => invoke("verifyOwnerProof", input, 200, body =>
      typeof body.proofRef === "string" && uuid.test(body.proofRef) ? { proofRef: body.proofRef } : undefined),
    listRecipients: proofRef => invoke("listOwnershipTransferRecipients", { proofRef }, 200, body => {
      if (!Array.isArray(body.recipients)) return;
      const recipients: TransferRecipient[] = [];
      for (const entry of body.recipients) {
        const { id, name } = object(entry);
        if (typeof id !== "string" || !uuid.test(id) || typeof name !== "string") return;
        recipients.push({ id, name });
      }
      return { recipients };
    }),
    requestRecipientOtp: input => invoke("requestOwnershipTransferOtp", input, 202, parseReceipt),
    transfer: input => invoke("transferOwnership", input, 200, body =>
      body.transferred === true ? { transferred: true as const } : undefined),
  };
}
