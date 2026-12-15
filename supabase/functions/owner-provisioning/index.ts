import { createClient } from "npm:@supabase/supabase-js@2.45.0";
import { classifyAuthCreateError } from "./auth-create-error.ts";
import { makeOwnerHandler } from "./handler.ts";
import { sendOwnerMail } from "./smtp.ts";

async function key(name: string, usage: "hmac" | "cipher") {
  const encoded = Deno.env.get(name);
  if (!encoded) throw new Error("Missing owner provisioning configuration");
  const raw = Uint8Array.from(atob(encoded), (char) => char.charCodeAt(0));
  if (raw.byteLength !== 32) throw new Error("Invalid owner provisioning configuration");
  return usage === "hmac"
    ? await crypto.subtle.importKey("raw", raw, { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"])
    : await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}

const url = Deno.env.get("SUPABASE_URL")!;
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const service = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const boundedFetch: typeof fetch = (input, init) =>
  fetch(input, { ...init, signal: AbortSignal.timeout(12_000), redirect: "error" });

async function identifyPairedStore(jwt: string) {
  const key = Deno.env.get("SUPABASE_ANON_KEY");
  if (!key) return null;
  const verifier = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: boundedFetch },
  });
  const result = await verifier.auth.getUser(jwt);
  return result.error ? null : result.data.user?.id ?? null;
}

function rotationConfig(): Parameters<typeof makeOwnerHandler>[0]["rotation"] {
  const configured = Deno.env.get("POS_CAFE_STORE_ROTATION_ACCESS_TOKEN_TTL_SECONDS");
  if (configured === undefined) return undefined;
  const accessTokenTtlSeconds = Number(configured);
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!anonKey || !/^[1-9]\d*$/.test(configured) || !Number.isSafeInteger(accessTokenTtlSeconds)
    || accessTokenTtlSeconds > 2147483647) throw new Error("Invalid store rotation configuration");
  const storeSessionRpc = "permission_get_store_session";
  const storeSessionRpcUrl = new URL(`${url.replace(/\/$/, "")}/rest/v1/rpc/${storeSessionRpc}`).href;
  return {
    accessTokenTtlSeconds,
    identifyStore: identifyPairedStore,
    auth: {
      async changePassword(storeId, password) {
        let sent = false;
        const writer = createClient(url, serviceKey, {
          auth: { persistSession: false, autoRefreshToken: false },
          global: { fetch: (input, init) => {
            if (sent) return Promise.reject(new Error("Duplicate Auth transport prevented"));
            sent = true;
            return boundedFetch(input, init);
          } },
        });
        const { data, error } = await writer.auth.admin.updateUserById(storeId, { password });
        return !error && data.user?.id === storeId;
      },
      async verifyPassword(storeId, storeNo, password) {
        const isolated = createClient(url, anonKey, {
          auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
          global: { fetch(input, init) {
            const requestUrl = input instanceof Request ? input.url : String(input);
            if (requestUrl !== storeSessionRpcUrl) return boundedFetch(input, init);
            const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined));
            headers.set("x-pos-permission-contract", "2");
            return boundedFetch(input, { ...init, headers });
          } },
        });
        const { data, error } = await isolated.auth.signInWithPassword({
          email: `store${storeNo}@store.pos.local`, password,
        });
        const jwt = data.session?.access_token;
        if (!jwt) return false;
        let matches = false;
        let cleaned = false;
        try {
          if (!error && data.user?.id === storeId) {
            const store = await isolated.rpc(storeSessionRpc);
            matches = !store.error && store.data?.ok === true && store.data.data?.storeId === storeId
              && store.data.data?.storeNo === storeNo;
          }
        } finally {
          const result = await isolated.auth.admin.signOut(jwt, "local");
          cleaned = !result.error;
        }
        return matches && cleaned;
      },
    },
  };
}
// QRP-T01 records which verifyOtp type the project accepts for an admin magic link; adjust here if it differs.
const pairingVerifyType = "magiclink" as const;

function pairingConfig(): Parameters<typeof makeOwnerHandler>[0]["pairing"] {
  if (Deno.env.get("POS_CAFE_QR_PAIRING_ENABLED") !== "1") return undefined;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  // Without the publishable key only QR pairing is off (redeem answers PAIRING_UNAVAILABLE); the other
  // owner actions keep working, unlike a throw at module load (code review QRP-T14 round 1, CB-03).
  if (!anonKey) {
    console.error("QR pairing disabled: SUPABASE_ANON_KEY is missing");
    return undefined;
  }
  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: boundedFetch },
  });
  const isolated = () => createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: boundedFetch },
  });
  return {
    // Same service role as the owner RPC client, but every call is bounded, so a hung RPC cannot hold the
    // isolate past the gateway deadline and skip the session revoke.
    async rpc(name, args) {
      const result = await admin.rpc(name, args);
      if (result.error) throw new Error("Pairing RPC unavailable");
      return result.data;
    },
    auth: {
      async generateMagicLink(email) {
        const { data, error } = await admin.auth.admin.generateLink({ type: "magiclink", email });
        if (error) return null;
        return { userId: data.user?.id, verificationType: data.properties?.verification_type,
          hashedToken: data.properties?.hashed_token };
      },
      async verifyOtp(hashedToken) {
        const { data, error } = await isolated().auth.verifyOtp({ type: pairingVerifyType, token_hash: hashedToken });
        if (error || !data.session) return { session: null, status: error?.status };
        return { session: { userId: data.session.user?.id, accessToken: data.session.access_token,
          refreshToken: data.session.refresh_token } };
      },
      async revokeSession(accessToken) {
        const { error } = await isolated().auth.admin.signOut(accessToken, "local");
        if (error) throw new Error("Pairing session revoke failed");
      },
    },
  };
}
const edgeRuntime = (globalThis as typeof globalThis & { EdgeRuntime?: { waitUntil(work: Promise<unknown>): void } }).EdgeRuntime;
const handler = makeOwnerHandler({
  async rpc(name, args) {
    const result = await service.rpc(name, args);
    if (result.error) throw new Error("Owner provisioning RPC unavailable");
    return result.data;
  },
  async createAuth({ email, password, dispatchToken }) {
    const result = await service.auth.admin.createUser({
      email, password, email_confirm: true, app_metadata: { pos_cafe_create_dispatch: dispatchToken },
    });
    if (result.error) return { kind: classifyAuthCreateError(result.error) };
    return result.data.user?.id ? { kind: "created", userId: result.data.user.id } : { kind: "unknown" };
  },
  sendMail(message) {
    return sendOwnerMail(Deno.env.get("POS_CAFE_SMTP_USER")?.trim() ?? "",
      (Deno.env.get("POS_CAFE_SMTP_APP_PASSWORD") ?? "").replace(/\s+/g, ""), message);
  },
  hmacKey: await key("POS_CAFE_OWNER_PROOF_KEY", "hmac"),
  otpEncryptionKey: await key("POS_CAFE_OTP_OUTBOX_KEY", "cipher"),
  storeEncryptionKey: await key("POS_CAFE_STORE_KEY_ENCRYPTION_KEY", "cipher"),
  ingressKey: await key("POS_CAFE_OTP_INGRESS_KEY", "hmac"),
  workerKey: await key("POS_CAFE_OWNER_WORKER_KEY", "hmac"),
  clock: Date.now,
  forgotStoreKey: Deno.env.get("POS_CAFE_FORGOT_STORE_KEY_ENABLED") === "1",
  rotation: rotationConfig(),
  pinReset: Deno.env.get("POS_CAFE_FORGOT_OWNER_PIN_ENABLED") === "1" ? { identifyStore: identifyPairedStore } : undefined,
  emailChange: Deno.env.get("POS_CAFE_OWNER_EMAIL_CHANGE_ENABLED") === "1" ? { identifyStore: identifyPairedStore } : undefined,
  transfer: Deno.env.get("POS_CAFE_OWNER_TRANSFER_ENABLED") === "1" ? { identifyStore: identifyPairedStore } : undefined,
  pairing: pairingConfig(),
  schedule(work) {
    edgeRuntime?.waitUntil(work().catch(() => undefined));
  },
});

Deno.serve(handler);
