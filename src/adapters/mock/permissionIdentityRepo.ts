import type {
  OwnerPinChangeRequest,
  PermissionEmployee,
  PermissionPinChangeResult,
  PermissionSession,
  RequiredPinChangeRequest,
  RequiredPinChangeResult,
  RequiredPinSessionProof,
} from "@/domain/permissions";
import type { IPermissionSessionRepo } from "@/ports/permissions";
import { AppError } from "@/core/appError";
import { permissionError, permissionErrorMessages } from "@/core/permissionErrors";
import { parseOwnerPinChange, parseRequiredPinChange } from "@/core/permissionIdentityInputs";
import { createAuthoritySnapshot } from "@/core/permissionAuthority";
import { requireCatalogRole, validatePermissionCatalog } from "@/core/permissionCatalog";
import { configuredPermissions } from "@/core/permissionOverrides";
import { permissionRevision } from "@/core/permissionInputs";
import { PIN_ATTEMPT_LIMIT, PIN_FALLBACK_TIMEZONE, PIN_LOCK_SECONDS } from "@/core/pinAttemptLimit";
import { clone } from "./mockState";
import {
  mockPermissionPinChangeRequired,
  mockPermissionSetPinChangeRequired,
  type MockPermissionState,
  type MockPermissionSession,
} from "./permissionState";
import { mockPermissionAuditRows, mockPermissionRequestReservations } from "./permissionAdminState";
import { mockPermissionRequestMac } from "./permissionRequestMac";

type NormalRequestRecord = { payloadMac: string; result?: PermissionPinChangeResult; error?: AppError };
type RequiredRequestRecord = { payloadMac: string; error?: AppError };
/** Same rule as private.employee_pin_attempts: no entry means zero failures; 10 failures always carry a lock end. */
type PinAttemptRecord = { failed: number; lockedUntil: number | null; updatedAt: number };
type IdentityPrivateState = {
  pins: Map<string, string>;
  attempts: Map<string, PinAttemptRecord>;
  sessions: MockPermissionSession[];
  normalRequests: Map<string, NormalRequestRecord>;
  requiredRequests: Map<string, RequiredRequestRecord>;
};

// Synthetic credentials and restricted-state request material never enter domain DTOs or audit projections.
const stores = new WeakMap<MockPermissionState, Map<string, IdentityPrivateState>>();

function credentials(state: MockPermissionState): IdentityPrivateState {
  let values = stores.get(state);
  if (!values) {
    values = new Map();
    stores.set(state, values);
  }
  let store = values.get(state.storeId);
  if (!store) {
    store = {
      pins: new Map(state.employees.map(employee => [employee.id, state.initialPins[employee.id] ?? "384729"])),
      attempts: new Map(),
      sessions: [],
      normalRequests: new Map(),
      requiredRequests: new Map(),
    };
    values.set(state.storeId, store);
  }
  return store;
}

const sessionMessage = "Phiên nhân viên không còn hợp lệ. Vui lòng đăng nhập lại.";

function paired(state: MockPermissionState): void {
  if (!state.paired) throw new AppError("AUTH_REQUIRED", "Phiên cửa hàng không hợp lệ.");
}

function activeSessionEmployee(state: MockPermissionState): { session: MockPermissionSession; employee: PermissionEmployee } {
  paired(state);
  validatePermissionCatalog(state.catalog);
  const session = state.session;
  const employee = session && state.employees.find(candidate =>
    candidate.id === session.employeeId && candidate.storeId === state.storeId);
  if (!session || session.storeId !== state.storeId || session.revoked || !Number.isFinite(session.expiresAt)
    || session.expiresAt <= state.now() || !employee?.isActive)
    throw new AppError("EMPLOYEE_SESSION_REQUIRED", sessionMessage);
  return { session, employee };
}

/** Shared normal-route guard: current restricted state wins over cached/session authority. */
export function requireMockNormalPermissionActor(state: MockPermissionState): PermissionEmployee {
  const { session, employee } = activeSessionEmployee(state);
  if (session.purpose === "required_pin_change" || mockPermissionPinChangeRequired(state, employee.id))
    throw permissionError("PIN_CHANGE_REQUIRED");
  if (!requireCatalogRole(state.catalog, employee.role).enabled) throw permissionError("EMPLOYEE_ROLE_UNAVAILABLE");
  permissionRevision(employee.permissionRevision);
  return employee;
}

function requiredSessionActor(state: MockPermissionState): { session: MockPermissionSession; employee: PermissionEmployee } {
  const { session, employee } = activeSessionEmployee(state);
  if (session.purpose !== "required_pin_change" || employee.role !== "owner"
    || !mockPermissionPinChangeRequired(state, employee.id)
    || session.employeeRevision !== employee.permissionRevision)
    throw new AppError("EMPLOYEE_SESSION_REQUIRED", sessionMessage);
  return { session, employee };
}

export const mockPermissionPinMatches = (state: MockPermissionState, id: string, pin: string): boolean =>
  credentials(state).pins.get(id) === pin;

/**
 * Every mock PIN write goes through here. Like the server trigger on passcode_hash, a changed PIN clears the
 * failure count, but a lock stays unless the employee is the owner (DEC-PIN-14). `forceClear` clears it in every
 * case, also when the PIN stays the same (owner recovery, DEC-PIN-05).
 */
export function mockPermissionWritePin(state: MockPermissionState, id: string, pin: string, options: { forceClear?: boolean } = {}): void {
  const store = credentials(state);
  const changed = store.pins.get(id) !== pin;
  store.pins.set(id, pin);
  const locked = (store.attempts.get(id)?.lockedUntil ?? null) !== null;
  const owner = state.employees.find(employee => employee.id === id)?.role === "owner";
  if (options.forceClear || (changed && (!locked || owner))) store.attempts.delete(id);
}

export const mockPermissionSetPin = (state: MockPermissionState, id: string, pin: string): void => {
  mockPermissionWritePin(state, id, pin);
};

/** Test-only view of the private counter; returns a copy. */
export function mockPermissionPinAttempts(state: MockPermissionState, id: string): PinAttemptRecord | null {
  const record = credentials(state).attempts.get(id);
  return record ? { ...record } : null;
}

function storeTimezone(state: MockPermissionState): string {
  const timezone = state.business?.settings?.timezone;
  return typeof timezone === "string" && timezone ? timezone : PIN_FALLBACK_TIMEZONE;
}

/** Reads the counter like private.pin_attempt_current: an expired lock is removed and reads as zero. */
function currentAttempts(state: MockPermissionState, id: string, now: number): PinAttemptRecord | undefined {
  const attempts = credentials(state).attempts;
  const record = attempts.get(id);
  if (record?.lockedUntil !== null && record?.lockedUntil !== undefined && record.lockedUntil <= now) {
    attempts.delete(id);
    return undefined;
  }
  return record;
}

function lockedError(state: MockPermissionState, lockedUntil: number, now: number): AppError {
  return new AppError("EMPLOYEE_PIN_LOCKED", permissionErrorMessages.EMPLOYEE_PIN_LOCKED, {
    lockedUntil: new Date(lockedUntil).toISOString(),
    retryAfterSeconds: Math.ceil((lockedUntil - now) / 1000),
    storeTimezone: storeTimezone(state),
  });
}

/** Counts one wrong PIN like private.pin_attempt_failed and returns the error to report. */
function failedAttempt(state: MockPermissionState, id: string, now: number, invalidMessage: string): AppError {
  const attempts = credentials(state).attempts;
  const failed = (attempts.get(id)?.failed ?? 0) + 1;
  const lockedUntil = failed >= PIN_ATTEMPT_LIMIT ? now + PIN_LOCK_SECONDS * 1000 : null;
  attempts.set(id, { failed, lockedUntil, updatedAt: now });
  if (lockedUntil !== null) return lockedError(state, lockedUntil, now);
  return new AppError("INVALID_PIN", invalidMessage, { failedAttempts: failed, remainingAttempts: PIN_ATTEMPT_LIMIT - failed });
}

export function mockPermissionReplaceCredentials(
  state: MockPermissionState,
  values: readonly { employeeId: string; pin: string }[],
): void {
  const store = credentials(state);
  for (const session of store.sessions) session.revoked = true;
  store.pins = new Map(values.map(value => [value.employeeId, value.pin]));
  store.attempts.clear();
  store.normalRequests.clear();
  store.requiredRequests.clear();
  state.session = null;
}

export function mockPermissionRevokeSessions(state: MockPermissionState, id: string): void {
  for (const session of credentials(state).sessions) {
    if (session.employeeId === id && session.storeId === state.storeId) session.revoked = true;
  }
  if (state.session?.employeeId === id && state.session.storeId === state.storeId) state.session.revoked = true;
}

function auditSnapshot(state: MockPermissionState, employee: PermissionEmployee) {
  const rights = configuredPermissions(state.catalog, employee.role, employee.overrides);
  return {
    id: employee.id,
    name: employee.name,
    role: employee.role,
    isActive: employee.isActive,
    permissionRevision: employee.permissionRevision,
    overrides: clone(employee.overrides),
    effective: rights.permissions,
  };
}

function auditKey(state: MockPermissionState, employee: PermissionEmployee, requestId: string): string {
  return btoa(JSON.stringify([state.storeId, "employee", employee.id, requestId, employee.id]))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export class MockPermissionIdentityRepo implements IPermissionSessionRepo {
  constructor(private readonly state: MockPermissionState, private readonly checkOwnerPin?: (pin: string) => Promise<boolean | undefined>) {
    credentials(state);
  }

  async startSession(employeeId: string, pin: string): Promise<PermissionSession> {
    this.state.session = null;
    paired(this.state);
    const store = credentials(this.state);
    const employee = this.state.employees.find(candidate => candidate.id === employeeId && candidate.storeId === this.state.storeId);
    if (!employee?.isActive || !/^[0-9]{6}$/.test(pin))
      throw new AppError("INVALID_PIN", "PIN không đúng.");
    const lock = currentAttempts(this.state, employee.id, this.state.now());
    if (lock?.lockedUntil) throw lockedError(this.state, lock.lockedUntil, this.state.now());
    const previewPin = employee.role === "owner" ? this.checkOwnerPin?.(pin) : undefined;
    const accepted = previewPin ? (await previewPin) ?? (store.pins.get(employeeId) === pin) : store.pins.get(employeeId) === pin;
    if (!this.state.paired || employee.storeId !== this.state.storeId)
      throw new AppError("INVALID_PIN", "PIN không đúng.");
    const now = this.state.now();
    // The lock may have been set while the preview check awaited; it is never extended or cleared here.
    const current = currentAttempts(this.state, employee.id, now);
    if (current?.lockedUntil) throw lockedError(this.state, current.lockedUntil, now);
    if (!accepted) throw failedAttempt(this.state, employee.id, now, "PIN không đúng.");
    store.attempts.delete(employee.id);
    if (!this.state.catalog.roles.some(role => role.code === employee.role && role.enabled))
      throw permissionError("EMPLOYEE_ROLE_UNAVAILABLE");

    const issued = this.state.now();
    const restricted = mockPermissionPinChangeRequired(this.state, employee.id);
    const ttl = restricted ? 300_000 : 43_200_000;
    const session: MockPermissionSession = {
      storeId: this.state.storeId,
      employeeId,
      revoked: false,
      expiresAt: issued + ttl,
      purpose: restricted ? "required_pin_change" : "normal",
      employeeRevision: employee.permissionRevision,
    };
    this.state.session = session;
    store.sessions.push(session);
    const issuedAt = new Date(issued).toISOString();
    const expiresAt = new Date(issued + ttl).toISOString();
    if (restricted) {
      return {
        kind: "required_pin_change",
        storeId: this.state.storeId,
        employeeId: employee.id,
        name: employee.name,
        employeeRevision: employee.permissionRevision,
        issuedAt,
        expiresAt,
      };
    }
    return {
      kind: "normal",
      pinChangeRequired: false,
      issuedAt,
      expiresAt,
      authority: {
        catalog: clone(this.state.catalog),
        snapshot: createAuthoritySnapshot(this.state.catalog, employee, true),
      },
    };
  }

  async revokeSession(): Promise<void> {
    const session = this.state.session;
    this.state.session = null;
    if (session) {
      paired(this.state);
      session.revoked = true;
    }
  }

  async checkRequiredPinSession(): Promise<RequiredPinSessionProof> {
    const { session, employee } = requiredSessionActor(this.state);
    return {
      valid: true,
      purpose: "required_pin_change",
      employeeRevision: employee.permissionRevision,
      expiresAt: new Date(session.expiresAt).toISOString(),
    };
  }

  async completeRequiredPinChange(request: RequiredPinChangeRequest): Promise<RequiredPinChangeResult> {
    const initial = requiredSessionActor(this.state);
    const parsed = parseRequiredPinChange(request);
    let payloadMac: string;
    try {
      payloadMac = await mockPermissionRequestMac(this.state,
        JSON.stringify(["required_pin_change", parsed.requestId, parsed.expectedRevision, parsed.newPin]));
    } catch {
      throw permissionError("PERMISSION_UPDATE_UNAVAILABLE");
    }
    const current = requiredSessionActor(this.state);
    if (current.session !== initial.session || current.employee.id !== initial.employee.id)
      throw new AppError("EMPLOYEE_SESSION_REQUIRED", sessionMessage);
    const employee = current.employee;
    const store = credentials(this.state);
    const key = `${employee.id}:${parsed.requestId}`;
    const sharedKey = `${employee.storeId}:${employee.id}:${parsed.requestId}`;
    const reservations = mockPermissionRequestReservations(this.state);
    const reservation = reservations.get(sharedKey);
    if (reservation && reservation.kind !== "required_pin_change") throw permissionError("ADMIN_REQUEST_REUSED");
    const previous = store.requiredRequests.get(key);
    if (previous) {
      if (previous.payloadMac !== payloadMac) throw permissionError("ADMIN_REQUEST_REUSED");
      if (previous.error) throw previous.error;
      throw new AppError("EMPLOYEE_SESSION_REQUIRED", sessionMessage);
    }

    let error: AppError | undefined;
    if (parsed.expectedRevision !== employee.permissionRevision) error = permissionError("EMPLOYEE_VERSION_CONFLICT");
    else if (store.pins.get(employee.id) === parsed.newPin) error = permissionError("PIN_REUSE_NOT_ALLOWED");

    const before = auditSnapshot(this.state, employee);
    const rights = configuredPermissions(this.state.catalog, employee.role, employee.overrides);
    const writeAudit = (outcome: "applied" | "denied", reason: AppError | undefined) => {
      try {
        mockPermissionAuditRows(this.state).push({
          auditKey: auditKey(this.state, employee, parsed.requestId),
          storeId: employee.storeId,
          actorType: "employee",
          actorKey: employee.id,
          requestId: parsed.requestId,
          targetId: employee.id,
          occurredAt: new Date(this.state.now()).toISOString(),
          kind: "required_pin_change",
          outcome,
          reason: reason?.code ?? null,
          details: null,
          actorEffective: rights.permissions,
          catalogRevision: this.state.catalog.revision,
          before,
          proposedAfter: outcome === "applied" ? { ...clone(before), permissionRevision: before.permissionRevision + 1 } : before,
          actualAfter: outcome === "applied" ? { ...clone(before), permissionRevision: before.permissionRevision + 1 } : before,
          credentialChanged: outcome === "applied",
        });
        reservations.set(sharedKey, { kind: "required_pin_change", canonicalPayload: payloadMac });
      } catch {
        throw permissionError("PERMISSION_UPDATE_UNAVAILABLE");
      }
    };

    if (error) {
      writeAudit("denied", error);
      store.requiredRequests.set(key, { payloadMac, error });
      throw error;
    }

    writeAudit("applied", undefined);
    mockPermissionWritePin(this.state, employee.id, parsed.newPin);
    mockPermissionSetPinChangeRequired(this.state, employee.id, false);
    employee.permissionRevision += 1;
    store.requiredRequests.set(key, { payloadMac });
    mockPermissionRevokeSessions(this.state, employee.id);
    this.state.session = null;
    return {
      outcome: "applied",
      credentialChanged: true,
      pinChangeRequired: false,
      employeeRevision: employee.permissionRevision,
    };
  }

  async changeOwnPin(request: OwnerPinChangeRequest): Promise<PermissionPinChangeResult> {
    const initialSession = this.state.session;
    const initialEmployee = requireMockNormalPermissionActor(this.state);
    if (initialEmployee.role !== "owner") throw new AppError("FORBIDDEN", "Bạn không có quyền thực hiện thao tác này.");
    if (this.checkOwnerPin) throw new AppError("FORBIDDEN", "Đổi PIN nằm ngoài bản xem thử tạo quán.");
    const parsed = parseOwnerPinChange(request);
    let payloadMac: string;
    try {
      payloadMac = await mockPermissionRequestMac(this.state,
        JSON.stringify(["self_pin", parsed.requestId, parsed.expectedRevision, parsed.currentPin, parsed.newPin]));
    } catch {
      throw permissionError("PERMISSION_UPDATE_UNAVAILABLE");
    }
    const employee = requireMockNormalPermissionActor(this.state);
    if (this.state.session !== initialSession || employee.id !== initialEmployee.id)
      throw new AppError("EMPLOYEE_SESSION_REQUIRED", sessionMessage);
    const store = credentials(this.state);
    const key = `${employee.id}:${parsed.requestId}`;
    const sharedKey = `${employee.storeId}:${employee.id}:${parsed.requestId}`;
    const reservations = mockPermissionRequestReservations(this.state);
    if (reservations.has(sharedKey) && reservations.get(sharedKey)!.kind !== "self_pin")
      throw permissionError("ADMIN_REQUEST_REUSED");
    const previous = store.normalRequests.get(key);
    if (previous) {
      if (previous.payloadMac !== payloadMac) throw permissionError("ADMIN_REQUEST_REUSED");
      if (previous.error) throw previous.error;
      return { ...previous.result!, outcome: "replayed" };
    }

    const rights = configuredPermissions(this.state.catalog, employee.role, employee.overrides);
    const before = auditSnapshot(this.state, employee);
    const writeAudit = (outcome: "applied" | "noop" | "denied", changed: boolean, error?: AppError) => {
      try {
        mockPermissionAuditRows(this.state).push({
          auditKey: auditKey(this.state, employee, parsed.requestId),
          storeId: employee.storeId,
          actorType: "employee",
          actorKey: employee.id,
          requestId: parsed.requestId,
          targetId: employee.id,
          occurredAt: new Date(this.state.now()).toISOString(),
          kind: "self_pin",
          outcome,
          reason: error?.code ?? null,
          details: null,
          actorEffective: rights.permissions,
          catalogRevision: this.state.catalog.revision,
          before,
          proposedAfter: before,
          actualAfter: { ...before, permissionRevision: before.permissionRevision + (changed ? 1 : 0) },
          credentialChanged: changed,
        });
        reservations.set(sharedKey, { kind: "self_pin", canonicalPayload: payloadMac });
      } catch {
        throw permissionError("PERMISSION_UPDATE_UNAVAILABLE");
      }
    };

    let error: AppError | undefined;
    let reason: AppError | undefined;
    if (parsed.expectedRevision !== employee.permissionRevision) error = reason = permissionError("EMPLOYEE_VERSION_CONFLICT");
    else {
      // A locked owner is answered before the PIN comparison, with no audit and no stored request.
      const lock = currentAttempts(this.state, employee.id, this.state.now());
      if (lock?.lockedUntil) throw lockedError(this.state, lock.lockedUntil, this.state.now());
      if (store.pins.get(employee.id) !== parsed.currentPin) {
        reason = new AppError("INVALID_PIN", "PIN hiện tại không đúng.");
        error = failedAttempt(this.state, employee.id, this.state.now(), "PIN hiện tại không đúng.");
      }
    }
    if (error) {
      writeAudit("denied", false, reason);
      store.normalRequests.set(key, { payloadMac, error });
      throw error;
    }
    store.attempts.delete(employee.id);

    const credentialChanged = parsed.newPin !== store.pins.get(employee.id);
    writeAudit(credentialChanged ? "applied" : "noop", credentialChanged);
    if (credentialChanged) {
      mockPermissionWritePin(this.state, employee.id, parsed.newPin);
      employee.permissionRevision += 1;
      mockPermissionRevokeSessions(this.state, employee.id);
      this.state.session = null;
    }
    const result: PermissionPinChangeResult = {
      outcome: credentialChanged ? "applied" : "noop",
      credentialChanged,
      employeeRevision: employee.permissionRevision,
    };
    store.normalRequests.set(key, { payloadMac, result });
    return { ...result };
  }
}
