import { AppError } from "@/core/appError";
import { writeError } from "@/core/writeErrors";
import type { StoreSession } from "@/domain";
import type { PermissionSession } from "@/domain/permissions";
import type { AppPorts } from "@/ports";
import { assertCompatibilityCurrent } from "@/features/shared/permissionSession";
import { pairingError } from "@/core/pairingErrors";

export type StoreSessionBootstrap =
  | {
      status: "paired";
      session: StoreSession;
    }
  | {
      status: "unpaired";
      session: null;
    };

const requirePairedSession = (session: StoreSession | null): StoreSession => {
  if (!session) {
    throw new AppError("AUTH_REQUIRED", "Phiên cửa hàng không hợp lệ.");
  }

  return session;
};

export const loadStoreSession = async (ports: AppPorts): Promise<StoreSessionBootstrap> => {
  assertCompatibilityCurrent();
  const session = await ports.auth.getStoreSession();

  if (!session) {
    return { status: "unpaired", session: null };
  }

  return { status: "paired", session };
};

export const pairStoreForSession = async (ports: AppPorts, storeKey: string): Promise<StoreSession> => {
  assertCompatibilityCurrent();
  await ports.auth.pairStore(storeKey);
  return requirePairedSession(await ports.auth.getStoreSession());
};

/**
 * Pairs this device with the store that issued the QR code. Reads the store session right before the
 * exchange: a paired device never redeems a code and never loses its session here (design, Ranh giới).
 */
export const pairStoreByCodeForSession = async (ports: AppPorts, token: string): Promise<StoreSession> => {
  assertCompatibilityCurrent();
  if (!ports.devicePairing) throw pairingError("PAIRING_UNAVAILABLE");
  let current: StoreSession | null;
  try {
    current = await ports.auth.getStoreSession();
  } catch (error) {
    if (error instanceof AppError && error.code === "WRITE_PROTOCOL_UNSUPPORTED") throw error;
    throw pairingError("PAIRING_UNAVAILABLE", error);
  }
  if (current) throw pairingError("PAIRING_ALREADY_PAIRED");
  assertCompatibilityCurrent();
  await ports.devicePairing.redeemCode(token);
  return requirePairedSession(await ports.auth.getStoreSession());
};

export const retrySeedForSession = async (ports: AppPorts, session: StoreSession): Promise<void> => {
  assertCompatibilityCurrent();
  await ports.seed.retrySeedDemo(session.storeId);
};

export const verifyEmployeeForSession = async (
  ports: AppPorts,
  employeeId: string,
  pin: string,
): Promise<PermissionSession> => {
  assertCompatibilityCurrent();
  if (!/^[0-9]{6}$/.test(pin)) throw new AppError("INVALID_PIN", "PIN không đúng. Vui lòng thử lại.");
  if (!ports.permission) throw writeError("WRITE_PROTOCOL_UNSUPPORTED");
  return ports.permission.session.startSession(employeeId, pin);
};

export const unpairStoreSession = async (ports: AppPorts): Promise<void> => {
  assertCompatibilityCurrent();
  await ports.auth.unpairStore();
};
