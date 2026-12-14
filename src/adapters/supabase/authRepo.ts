
import type { IAuthRepo } from "@/ports";
import type { StoreSession } from "@/domain";
import { AppError } from "@/core/appError";
import { throwIfError } from "./errors";
import { parseStoreKey, storeEmailForNo } from "./storeKey";
import type { SupabaseAnyClient } from "./repoShared";
import { clearEmployeeCredential } from "./employeeCredential";
import { writeError } from "@/core/writeErrors";
import { pairingError } from "@/core/pairingErrors";
import { pairingAttemptStorage } from "./pairingAttemptStorage";

export type PairingSessionTokens = { accessToken: string; refreshToken: string };

export class SupabaseAuthRepo implements IAuthRepo {
  private readonly localSignOuts = new Set<{ sessionRemoved: boolean }>();

  constructor(private readonly client: SupabaseAnyClient) {}

  private async requirePermissionContract(): Promise<void> {
    const { data, error } = await this.client.rpc("permission_get_contract");
    if (error || data?.permissionContractVersion !== 2 || data?.writeProtocolVersion !== 1) throw writeError("WRITE_PROTOCOL_UNSUPPORTED");
  }

  async pairStore(storeKey: string): Promise<void> {
    clearEmployeeCredential(this.client);
    const parsed = parseStoreKey(storeKey);
    const { error } = await this.client.auth.signInWithPassword({
      email: storeEmailForNo(parsed.storeNo),
      password: parsed.secret,
    });
    throwIfError(error, "AUTH_REQUIRED");

    const session = await this.getStoreSession();

    if (!session || session.storeNo !== parsed.storeNo) {
      await this.signOutLocally();
      throw new AppError("AUTH_REQUIRED", "Store Key không đúng.");
    }
  }

  beginPairingAttempt(): void {
    pairingAttemptStorage(this.client)?.markAttemptStart();
  }

  /** Synchronous on purpose: the page reloads right after (design section Client, step 3). */
  abandonPairingAttempt(): void {
    pairingAttemptStorage(this.client)?.abandonAttempt();
    void this.client.auth.dispose?.();
  }

  /**
   * Installs the session that the pairing gateway issued and checks it against `storeNo`. The abandoned
   * check runs after `initialize()` and right before `setSession`, so an abandon between them is impossible.
   * Any failure after `setSession` signs out locally; `WRITE_PROTOCOL_UNSUPPORTED` keeps its code.
   */
  async adoptPairingSession(tokens: PairingSessionTokens, storeNo: number): Promise<void> {
    await this.client.auth.initialize();
    const abandoned = () => pairingAttemptStorage(this.client)?.isAbandoned() === true;
    if (abandoned()) throw pairingError("PAIRING_UNAVAILABLE");
    let installed: boolean;
    try {
      const { data, error } = await this.client.auth.setSession({ access_token: tokens.accessToken, refresh_token: tokens.refreshToken });
      installed = !error && Boolean(data.session);
    } catch {
      installed = false;
    }
    if (abandoned()) throw pairingError("PAIRING_UNAVAILABLE");
    if (!installed) {
      await this.signOutQuietly();
      throw pairingError("PAIRING_UNAVAILABLE");
    }
    let session: StoreSession | null;
    try {
      session = await this.getStoreSession();
    } catch (error) {
      await this.signOutQuietly();
      if (error instanceof AppError && error.code === "WRITE_PROTOCOL_UNSUPPORTED") throw error;
      throw pairingError("PAIRING_UNAVAILABLE", error);
    }
    if (!session || session.storeNo !== storeNo) {
      await this.signOutQuietly();
      throw pairingError("PAIRING_UNAVAILABLE");
    }
  }

  private async signOutQuietly(): Promise<void> {
    try {
      await this.signOutLocally();
    } catch {
      // The caller reports its own error; a session left behind belongs to the store that issued the code.
    }
  }

  async unpairStore(): Promise<void> {
    clearEmployeeCredential(this.client);
    const { error } = await this.signOutLocally();
    throwIfError(error, "AUTH_REQUIRED");
  }

  onStoreSessionLost(listener: () => void): () => void {
    const { data: { subscription } } = this.client.auth.onAuthStateChange(event => {
      if (event !== "SIGNED_OUT") return;
      if (this.localSignOuts.size === 0) listener();
      for (const attempt of this.localSignOuts) attempt.sessionRemoved = true;
    });
    return () => subscription.unsubscribe();
  }

  private async signOutLocally() {
    const attempt = { sessionRemoved: false };
    this.localSignOuts.add(attempt);
    try {
      const result = await this.client.auth.signOut({ scope: "local" });
      // Loading the SDK session during sign-out can fail to refresh and already
      // remove it. An observed SIGNED_OUT confirms the local unpair in that case.
      return attempt.sessionRemoved ? { error: null } : result;
    } catch (error) {
      if (!attempt.sessionRemoved) throw error;
      return { error: null };
    } finally {
      this.localSignOuts.delete(attempt);
    }
  }

  async getStoreSession(): Promise<StoreSession | null> {
    const { data: sessionData, error: sessionError } = await this.client.auth.getSession();
    throwIfError(sessionError, "AUTH_REQUIRED");

    const storeId = sessionData.session?.user.id;

    if (!storeId) {
      return null;
    }

    await this.requirePermissionContract();
    const { data, error } = await this.client.rpc("permission_get_store_session");
    throwIfError(error, "AUTH_REQUIRED");
    if (!data || data.ok !== true || data.data?.storeId !== storeId || !Number.isInteger(data.data?.storeNo)) {
      return null;
    }
    return {
      storeId: data.data.storeId,
      storeNo: data.data.storeNo,
      ...(data.data.status === "active" || data.data.status === "suspended" ? { status: data.data.status } : {}),
    };
  }
}
