import { createMockPermissionRuntime, createMockPermissionState } from "@/adapters/mock";
import { checkMockOwnerPin, mockOwnerOtpPort, pairMockOwnerStore } from "@/adapters/mock/ownerOtpPort";
import { createSupabaseBrowserClient, createSupabasePorts } from "@/adapters/supabase";
import { createOwnerProvisioningPort } from "@/adapters/supabase/ownerProvisioningPort";
import { createForgotOwnerPinPort, createForgotStoreKeyPort, createOwnerRecoveryPort } from "@/adapters/supabase/ownerRecoveryPort";
import { ownerEmailChangeFixture } from "@/adapters/mock/ownerEmailChangeFixture";
import { createEmailChangePort, createOwnershipTransferPort } from "@/adapters/supabase/ownershipTransferPort";
import { forgotOwnerPinFixture, ownerRecoveryFixture } from "@/adapters/mock/ownerRecoveryFixture";
import { ownershipTransferFixture } from "@/adapters/mock/ownershipTransferFixture";
import { installMockPairingTestControl, type MockPairingTestControl } from "@/adapters/mock/devicePairingPort";
import type { AppPorts } from "@/ports";
import { usePermissionSession } from "@/features/shared/permissionSession";

export type AppDataMode = "mock" | "supabase";

export type RuntimePortEnv = {
  mode?: string;
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  ownerCreateMock?: boolean;
  ownerCreateFixture?: boolean;
  ownerProvisioning?: boolean;
  ownerRecovery?: boolean;
  forgotStoreKey?: boolean;
  forgotOwnerPin?: boolean;
  forgotOwnerPinMock?: boolean;
  ownerEmailChange?: boolean;
  ownerEmailChangeMock?: boolean;
  ownershipTransfer?: boolean;
  ownershipTransferMock?: boolean;
  ownerRecoveryMock?: boolean;
  /** `VITE_QR_PAIRING=1`: thêm port ghép điện thoại bằng mã QR. */
  qrPairing?: boolean;
  /** Điểm điều khiển test của port mock; chỉ có trên dev server ở chế độ mock. */
  qrPairingTestControl?: MockPairingTestControl;
};

const hasSupabaseEnv = (env: RuntimePortEnv): boolean => Boolean(env.supabaseUrl && env.supabaseAnonKey);

export class OwnerCreateMockConfigError extends Error {}

export const resolveAppDataMode = (env: RuntimePortEnv): AppDataMode => {
  if (env.mode === "mock" || env.mode === "supabase") {
    return env.mode;
  }

  return hasSupabaseEnv(env) ? "supabase" : "mock";
};

export const createAppPorts = (env: RuntimePortEnv = {}): AppPorts => {
  if (env.ownerCreateMock && env.mode !== "mock") {
    throw new OwnerCreateMockConfigError("Bản xem thử tạo quán yêu cầu cấu hình mock.");
  }
  const mode = resolveAppDataMode(env);

  if (mode === "supabase") {
    const client = createSupabaseBrowserClient({
      url: env.supabaseUrl, anonKey: env.supabaseAnonKey,
      isCompatibilityBlocked: () => usePermissionSession.getState().compatibilityBlocked,
    });
    const ports = createSupabasePorts(client, env.supabaseUrl, { qrPairing: env.qrPairing });
    if (!env.supabaseUrl || !env.supabaseAnonKey) return ports;
    const connection = { url: env.supabaseUrl, publicKey: env.supabaseAnonKey };
    return {
      ...ports,
      ...(env.ownerProvisioning ? { storeProvisioning: createOwnerProvisioningPort(connection) } : {}),
      ...(env.ownerRecovery ? { ownerRecovery: createOwnerRecoveryPort({ ...connection, client }) } : {}),
      ...(env.forgotStoreKey ? { forgotStoreKey: createForgotStoreKeyPort() } : {}),
      ...(env.forgotOwnerPin ? { forgotOwnerPin: createForgotOwnerPinPort({ ...connection, client }) } : {}),
      ...(env.ownerEmailChange ? { ownerEmailChange: createEmailChangePort({ ...connection, client }) } : {}),
      ...(env.ownershipTransfer ? { ownershipTransfer: createOwnershipTransferPort({ ...connection, client }) } : {}),
    };
  }

  const state = createMockPermissionState({ demoCredentials: true });
  state.paired = false;
  const runtime = createMockPermissionRuntime(state, env.ownerCreateMock ? {
    pair: pairMockOwnerStore, checkPin: checkMockOwnerPin,
    failSeedMenuAttempts: env.ownerCreateFixture ? 1 : 0,
  } : undefined, { pairingControl: env.qrPairing ? env.qrPairingTestControl : undefined });
  const recovery = env.mode === "mock" && env.ownerRecoveryMock ? ownerRecoveryFixture(state, runtime.auth) : undefined;
  return {
    permission: {
      authority: runtime.authority,
      employeeAdmin: runtime.employeeAdmin,
      read: runtime.read,
      session: runtime.session,
      initialSeed: runtime.initialSeed,
      changes: runtime.changes,
      signals: runtime.signals,
      menuImages: runtime.menuImages,
      print: runtime.print,
    },
    write: runtime.write,
    auth: recovery?.auth ?? runtime.auth,
    ...(recovery ? { ownerRecovery: recovery.port, forgotStoreKey: { request: async () => ({ kind: "accepted" as const }) } } : {}),
    ...(env.mode === "mock" && env.forgotOwnerPinMock ? { forgotOwnerPin: forgotOwnerPinFixture(state) } : {}),
    ...(env.mode === "mock" && env.ownerEmailChangeMock ? { ownerEmailChange: ownerEmailChangeFixture } : {}),
    ...(env.mode === "mock" && env.ownershipTransferMock ? { ownershipTransfer: ownershipTransferFixture } : {}),
    ...(env.mode === "mock" && env.ownerCreateMock ? { storeProvisioning: mockOwnerOtpPort } : {}),
    ...(env.qrPairing ? { devicePairing: runtime.devicePairing } : {}),
    seed: runtime.seed,
    print: runtime.legacyPrint,
  };
};

let viteEnvPorts: AppPorts | null = null;

/**
 * Origin chính ghi vào mã QR (`VITE_PUBLIC_APP_ORIGIN`). Chưa đặt hoặc sai dạng thì panel dùng origin đang mở.
 * Chỉ nhận đúng một origin http hoặc https, không đường dẫn.
 */
export const qrPairingPublicOrigin = (value: unknown = import.meta.env.VITE_PUBLIC_APP_ORIGIN): string | undefined => {
  if (typeof value !== "string" || !value) return undefined;
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && url.origin === value ? value : undefined;
  } catch {
    return undefined;
  }
};

export const createAppPortsFromViteEnv = (): AppPorts => {
  const params = new URLSearchParams(window.location.search);
  const ownerCreateMock = params.get("owner-create-mock") === "1";
  if (ownerCreateMock && !import.meta.env.DEV) {
    throw new OwnerCreateMockConfigError("Bản xem thử tạo quán chỉ chạy trên máy phát triển.");
  }
  const qrPairing = import.meta.env.VITE_QR_PAIRING === "1";
  const mockData = resolveAppDataMode({
    mode: import.meta.env.VITE_DATA_MODE,
    supabaseUrl: import.meta.env.VITE_SUPABASE_URL,
    supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY,
  }) === "mock";
  return (viteEnvPorts ??= createAppPorts({
    mode: import.meta.env.VITE_DATA_MODE,
    supabaseUrl: import.meta.env.VITE_SUPABASE_URL,
    supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY,
    ownerCreateMock,
    ownerCreateFixture: import.meta.env.DEV && import.meta.env.VITE_OWNER_CREATE_FIXTURE === "1",
    ownerProvisioning: import.meta.env.VITE_OWNER_PROVISIONING === "1",
    ownerRecovery: import.meta.env.VITE_OWNER_RECOVERY === "1",
    forgotStoreKey: import.meta.env.VITE_FORGOT_STORE_KEY === "1",
    forgotOwnerPin: import.meta.env.VITE_FORGOT_OWNER_PIN === "1",
    ownerEmailChange: import.meta.env.VITE_OWNER_EMAIL_CHANGE === "1",
    ownerEmailChangeMock: import.meta.env.DEV && params.get("owner-email-change-mock") === "1",
    ownershipTransfer: import.meta.env.VITE_OWNER_TRANSFER === "1",
    ownershipTransferMock: import.meta.env.DEV && params.get("ownership-transfer-mock") === "1",
    forgotOwnerPinMock: import.meta.env.DEV && params.get("forgot-owner-pin-mock") === "1",
    ownerRecoveryMock: import.meta.env.DEV && params.get("owner-recovery-mock") === "1",
    qrPairing,
    qrPairingTestControl: import.meta.env.DEV && qrPairing && mockData
      ? installMockPairingTestControl(window as unknown as Record<string, unknown>) : undefined,
  }));
};
