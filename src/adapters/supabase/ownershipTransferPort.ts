import type { SupabaseClient } from "@supabase/supabase-js";
import type { IOwnershipTransferPort, TransferOtpReceipt, TransferRecipient, TransferResult } from "@/ports/ownershipTransfer";
import { employeeCredential } from "./employeeCredential";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const failures = new Set([
  "AUTH_REQUIRED", "EMPLOYEE_SESSION_REQUIRED", "OWNER_ROLE_REQUIRED", "PIN_CHANGE_REQUIRED", "STORE_SUSPENDED",
  "OWNER_PROOF_REQUIRED", "TRANSFER_EMPLOYEE_INVALID", "TRANSFER_TARGET_INVALID", "RECIPIENT_STORE_LIMIT_REACHED",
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

export function createOwnershipTransferPort({ client, url, publicKey, fetchImpl = fetch }: {
  client: SupabaseClient; url: string; publicKey: string; fetchImpl?: typeof fetch;
}): IOwnershipTransferPort {
  const endpoint = new URL("/functions/v1/owner-provisioning", url);
  async function invoke<T>(action: string, input: object, expectedStatus: number,
    parse: (data: Record<string, unknown>) => T | undefined): Promise<TransferResult<T>> {
    const credential = employeeCredential(client);
    const { token, generation } = credential;
    const current = () => credential.token === token && credential.generation === generation;
    if (!token) return { kind: "error", code: "EMPLOYEE_SESSION_REQUIRED" };
    try {
      const { data, error } = await client.auth.getSession();
      const jwt = data.session?.access_token;
      if (!current()) return { kind: "error", code: "EMPLOYEE_SESSION_REQUIRED" };
      if (error || !jwt) return { kind: "error", code: "AUTH_REQUIRED" };
      const issue = action === "requestOwnershipTransferOtp";
      const response = await fetchImpl(issue ? "/api/owner-otp" : endpoint, {
        method: "POST", redirect: "error", cache: "no-store",
        headers: { "content-type": "application/json", authorization: `Bearer ${jwt}`,
          "x-pos-employee-token": token, ...(!issue ? { apikey: publicKey } : {}) },
        body: JSON.stringify({ action, ...input }),
        signal: AbortSignal.timeout(issue ? 18_000 : 20_000),
      });
      const body = object(await response.json());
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
