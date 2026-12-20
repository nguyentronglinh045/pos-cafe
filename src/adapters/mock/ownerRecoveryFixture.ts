import { AppError } from "@/core/appError";
import type { IAuthRepo } from "@/ports";
import type { IForgotOwnerPinPort, IOwnerRecoveryPort, PinResetError, RotationConfirmation, RotationOtpResult } from "@/ports/ownerRecovery";
import { mockPermissionRevokeSessions, mockPermissionWritePin } from "./permissionIdentityRepo";
import { mockPermissionSetPinChangeRequired, type MockPermissionState } from "./permissionState";

/** Development fixture used by the rendered UI checks. It does not send mail. */
export function ownerRecoveryFixture(state: MockPermissionState, auth: IAuthRepo) {
  const otp = "540218";
  let receipt: Extract<RotationOtpResult, { kind: "receipt" }> | undefined;
  let latestKey: string | undefined;
  let accepted: RotationConfirmation | undefined;
  const pair = auth.pairStore.bind(auth);
  const guardedAuth: IAuthRepo = {
    async pairStore(key) {
      if (latestKey && key.trim().toUpperCase() !== latestKey) throw new AppError("AUTH_REQUIRED", "Store Key không đúng.");
      await pair(key);
    },
    getStoreSession: () => auth.getStoreSession(),
    unpairStore: () => auth.unpairStore(),
    beginPairingAttempt: () => auth.beginPairingAttempt(),
    abandonPairingAttempt: () => auth.abandonPairingAttempt(),
  };
  const port: IOwnerRecoveryPort = {
    async requestRotationOtp(input) {
      if (input.storeName !== state.business.settings.displayName) return { kind: "error", code: "STORE_NAME_MISMATCH" };
      const now = Date.now();
      if (!receipt || receipt.resendNotBefore <= now) {
        receipt = { kind: "receipt", challengeRef: crypto.randomUUID(), serverNow: now, resendNotBefore: now + 600_000 };
      }
      return receipt;
    },
    async confirmRotation(input) {
      if (input.attemptId === accepted?.attemptId) {
        return input.code === accepted.code && input.challengeRef === accepted.challengeRef
          ? { kind: "status", status: "completed" } : { kind: "error", code: "A_ATTEMPT_ID_REUSED" };
      }
      if (input.storeName !== state.business.settings.displayName) return { kind: "error", code: "STORE_NAME_MISMATCH" };
      if (input.challengeRef !== receipt?.challengeRef) return { kind: "error", code: "A_OTP_UNAVAILABLE" };
      if (Date.now() >= receipt.resendNotBefore) return { kind: "error", code: "A_OTP_EXPIRED" };
      if (input.code !== otp) return { kind: "error", code: "A_OTP_INVALID" };
      if (!state.business.session) return { kind: "error", code: "AUTH_REQUIRED" };
      latestKey = `${String(state.business.session.storeNo).padStart(4, "0")}-${crypto.randomUUID().replace(/-/g, "").toUpperCase()}`;
      accepted = input;
      receipt = undefined;
      return { kind: "key", storeKey: latestKey };
    },
  };
  return { port, auth: guardedAuth };
}

/** Development-only recovery fixture used by smoke and rendered UI checks. */
export function forgotOwnerPinFixture(state: MockPermissionState): IForgotOwnerPinPort {
  const otp = "540219";
  const digits = /^[0-9]{6}$/;
  let challenge: { ref: string; storeId: string; employeeId: string; expiresAt: number; attempts: number } | null = null;
  let completed: { ref: string; storeId: string; employeeId: string; attemptId: string } | null = null;

  const owner = (id: string) => state.employees.find(employee => employee.id === id && employee.storeId === state.storeId
    && employee.isActive && employee.role === "owner" && state.catalog.roles.some(role => role.code === "owner" && role.enabled));
  function denial(employeeId: string): PinResetError | null {
    if (!state.paired || state.business.session?.storeId !== state.storeId) return { kind: "error", code: "AUTH_REQUIRED" };
    if (state.business.session.status === "suspended") return { kind: "error", code: "STORE_SUSPENDED" };
    return owner(employeeId) ? null : { kind: "error", code: "OWNER_ROLE_REQUIRED" };
  }

  return {
    async canResetPin(employeeId) {
      return denial(employeeId) === null;
    },
    async requestOtp(employeeId) {
      const error = denial(employeeId);
      if (error) return error;
      const now = state.now();
      if (!challenge || challenge.storeId !== state.storeId || challenge.employeeId !== employeeId || now >= challenge.expiresAt) {
        challenge = { ref: crypto.randomUUID(), storeId: state.storeId, employeeId, expiresAt: now + 600_000, attempts: 0 };
      }
      return { kind: "receipt", challengeRef: challenge.ref, serverNow: now, resendNotBefore: challenge.expiresAt };
    },
    async resetPin(employeeId, input) {
      const error = denial(employeeId);
      if (error) return error;
      if (!digits.test(input.newPin)) return { kind: "error", code: "A_REQUEST_INVALID" };
      if (!digits.test(input.code)) return { kind: "error", code: "A_OTP_FORMAT_INVALID" };
      if (completed?.attemptId === input.attemptId) {
        return input.challengeRef === completed.ref && completed.storeId === state.storeId
          && completed.employeeId === employeeId && input.code === otp
          ? { kind: "reset" } : { kind: "error", code: "A_ATTEMPT_ID_REUSED" };
      }
      if (challenge?.ref !== input.challengeRef || challenge.storeId !== state.storeId || challenge.employeeId !== employeeId) {
        return { kind: "error", code: "A_OTP_UNAVAILABLE" };
      }
      if (state.now() >= challenge.expiresAt) return { kind: "error", code: "A_OTP_EXPIRED" };
      if (challenge.attempts >= 5) return { kind: "error", code: "A_OTP_ATTEMPTS_EXCEEDED" };
      if (input.code !== otp) {
        challenge.attempts++;
        return { kind: "error", code: "A_OTP_INVALID" };
      }

      const employee = owner(employeeId);
      if (!employee) return { kind: "error", code: "OWNER_ROLE_REQUIRED" };
      mockPermissionWritePin(state, employee.id, input.newPin);
      mockPermissionSetPinChangeRequired(state, employee.id, false);
      mockPermissionRevokeSessions(state, employee.id);
      employee.permissionRevision++;
      completed = { ref: challenge.ref, storeId: state.storeId, employeeId, attemptId: input.attemptId };
      challenge = null;
      return { kind: "reset" };
    },
  };
}
