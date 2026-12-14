// QR device pairing (add-qr-device-pairing, QRP-T05). Pure module: Auth and RPC calls are injected so
// Node tests can drive every branch. Never log the pairing token, hashed_token, session tokens or email.

export type PairingCode = "PAIRING_CODE_INVALID" | "PAIRING_STORE_SUSPENDED" | "PAIRING_RATE_LIMITED" | "PAIRING_UNAVAILABLE";
export const PAIRING_ERROR_STATUS: Record<PairingCode, number> = {
  PAIRING_CODE_INVALID: 400,
  PAIRING_STORE_SUSPENDED: 403,
  PAIRING_RATE_LIMITED: 429,
  PAIRING_UNAVAILABLE: 503,
};
export const PAIRING_TOKEN = /^[A-Za-z0-9_-]{43}$/;

export type PairingLink = { userId: unknown; verificationType: unknown; hashedToken: unknown };
export type PairingSession = { userId: unknown; accessToken: unknown; refreshToken: unknown };
export type PairingAuth = {
  /** `auth.admin.generateLink({ type: "magiclink" })` with the bounded service client. `null` on an Auth error. */
  generateMagicLink(email: string): Promise<PairingLink | null>;
  /** `verifyOtp({ type, token_hash })` on a client that keeps no session. */
  verifyOtp(hashedToken: string): Promise<{ session: PairingSession | null; status?: number }>;
  /** `auth.admin.signOut(accessToken, "local")`; throws when the revoke fails. */
  revokeSession(accessToken: string): Promise<void>;
};
export type PairingDependencies = {
  rpc(name: string, params?: Record<string, unknown>): Promise<unknown>;
  auth: PairingAuth;
};
export type PairingOutcome =
  | { ok: true; data: { accessToken: string; refreshToken: string; storeNo: number } }
  | { ok: false; code: PairingCode };

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const fail = (code: PairingCode): PairingOutcome => ({ ok: false, code });
const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};

async function tokenHash(token: string): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token)));
  return "\\x" + Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function revoke(auth: PairingAuth, accessToken: unknown): Promise<void> {
  if (typeof accessToken !== "string" || !accessToken) return;
  try {
    await auth.revokeSession(accessToken);
  } catch {
    // The session stays in Auth, but nobody holds its tokens (design, Risks).
  }
}

/** Steps 4-11 of the Edge action. `token` matches PAIRING_TOKEN and `ip` passed the signed ingress. */
export async function redeemPairing(deps: PairingDependencies, token: string, ip: string): Promise<PairingOutcome> {
  let session: PairingSession | null = null;
  try {
    const redeemed = record(await deps.rpc("pairing_redeem_code", { p_token_hash: await tokenHash(token), p_source_ip: ip }));
    if (redeemed.ok !== true) {
      return redeemed.ok === false && (redeemed.code === "PAIRING_CODE_INVALID" || redeemed.code === "PAIRING_STORE_SUSPENDED"
        || redeemed.code === "PAIRING_RATE_LIMITED") ? fail(redeemed.code) : fail("PAIRING_UNAVAILABLE");
    }
    const data = record(redeemed.data);
    const { storeId, storeNo, keyGeneration } = data;
    if (typeof storeId !== "string" || !uuid.test(storeId)
      || typeof storeNo !== "number" || !Number.isSafeInteger(storeNo) || storeNo < 1
      || typeof keyGeneration !== "number" || !Number.isSafeInteger(keyGeneration) || keyGeneration < 0) {
      return fail("PAIRING_UNAVAILABLE");
    }

    // A later verify can replace an unused token of an earlier link, so a failed verify gets exactly one more link.
    for (let attempt = 0; attempt < 2 && !session; attempt++) {
      const link = await deps.auth.generateMagicLink(`store${storeNo}@store.pos.local`);
      if (!link || link.userId !== storeId || link.verificationType !== "magiclink"
        || typeof link.hashedToken !== "string" || !link.hashedToken) return fail("PAIRING_UNAVAILABLE");
      let verified: { session: PairingSession | null; status?: number };
      try {
        verified = await deps.auth.verifyOtp(link.hashedToken);
      } catch {
        verified = { session: null };
      }
      if (verified.session) session = verified.session;
      else if (verified.status === 429) return fail("PAIRING_UNAVAILABLE");
    }
    if (!session) return fail("PAIRING_UNAVAILABLE");
    const { userId, accessToken, refreshToken } = session;
    if (userId !== storeId || typeof accessToken !== "string" || !accessToken
      || typeof refreshToken !== "string" || !refreshToken) {
      await revoke(deps.auth, accessToken);
      return fail("PAIRING_UNAVAILABLE");
    }

    let confirmed: Record<string, unknown>;
    try {
      confirmed = record(await deps.rpc("pairing_confirm_session", { p_store: storeId, p_key_generation: keyGeneration }));
    } catch {
      confirmed = {};
    }
    if (confirmed.ok === true) return { ok: true, data: { accessToken, refreshToken, storeNo } };
    await revoke(deps.auth, accessToken);
    return confirmed.ok === false && (confirmed.code === "PAIRING_CODE_INVALID" || confirmed.code === "PAIRING_STORE_SUSPENDED")
      ? fail(confirmed.code) : fail("PAIRING_UNAVAILABLE");
  } catch {
    if (session) await revoke(deps.auth, session.accessToken);
    return fail("PAIRING_UNAVAILABLE");
  }
}
