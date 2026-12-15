// Unit tests for the redeemPairingCode Edge action (QRP-T05): TC-QRP-07 (c), (d), (g)-(i), TC-QRP-11 and
// TC-QRP-12 Edge parts, TC-QRP-23 (b). Auth and RPC are fakes; every token below is synthetic.
import test from "node:test";
import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { makeOwnerHandler } from "../supabase/functions/owner-provisioning/handler.ts";

const NOW = 1_794_376_800_000;
const IP = "203.0.113.7";
const TOKEN = "Q".repeat(20) + "r-_" + "z".repeat(20);
const STORE = randomUUID();
const ACCESS = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJzdG9yZSJ9.c2lnbmF0dXJl";
const REFRESH = "synthetic-refresh-token";
const HASHED = "pkce_synthetic_hashed_token_value";

const hex = (bytes) => Buffer.from(bytes).toString("hex");
const key = (usage) => crypto.subtle.generateKey(usage === "hmac" ? { name: "HMAC", hash: "SHA-256" } : { name: "AES-GCM", length: 256 },
  false, usage === "hmac" ? ["sign", "verify"] : ["encrypt", "decrypt"]);
const ingressRaw = new Uint8Array(32).fill(7);
const ingressKey = await crypto.subtle.importKey("raw", ingressRaw, { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
const baseKeys = { hmacKey: await key("hmac"), otpEncryptionKey: await key("cipher"), storeEncryptionKey: null,
  ingressKey, workerKey: await key("hmac") };

async function signed(body, { ip = IP, time = NOW, signBody, signIp, headers = true, badSignature = false } = {}) {
  const raw = JSON.stringify(body);
  const digest = createHash("sha256").update(signBody ?? raw).digest("hex");
  const signature = hex(await crypto.subtle.sign("HMAC", ingressKey,
    new TextEncoder().encode(`pos-cafe-otp-v1\n${time}\n${signIp ?? ip}\n${digest}`)));
  return new Request("https://edge.invalid/functions/v1/owner-provisioning", {
    method: "POST", body: raw,
    headers: headers ? {
      "content-type": "application/json", "x-pos-cafe-ip": ip, "x-pos-cafe-time": String(time),
      "x-pos-cafe-signature": badSignature ? "0".repeat(64) : signature,
    } : { "content-type": "application/json" },
  });
}

function fakes({ redeem, confirm, links, verifies, revokeFails = false } = {}) {
  const calls = { rpc: [], generateLink: 0, verifyOtp: 0, revoke: [] };
  let linkIndex = 0;
  let verifyIndex = 0;
  const deps = {
    ...baseKeys,
    clock: () => NOW,
    // The pairing path must use pairing.rpc (bounded fetch in production), never the owner RPC client.
    async rpc() { throw new Error("unexpected owner rpc"); },
    async createAuth() { throw new Error("unexpected"); },
    async sendMail() { throw new Error("unexpected"); },
    pairing: {
      async rpc(name, params) {
        calls.rpc.push({ name, params });
        if (name === "pairing_redeem_code") {
          if (redeem instanceof Error) throw redeem;
          return redeem ?? { ok: true, data: { storeId: STORE, storeNo: 7, keyGeneration: 3 } };
        }
        if (name === "pairing_confirm_session") {
          if (confirm instanceof Error) throw confirm;
          return confirm ?? { ok: true };
        }
        throw new Error("unexpected rpc");
      },
      auth: {
        async generateMagicLink(email) {
          calls.generateLink++;
          assert.equal(email, "store7@store.pos.local");
          const next = links && linkIndex < links.length ? links[linkIndex++]
            : { userId: STORE, verificationType: "magiclink", hashedToken: HASHED };
          if (next instanceof Error) throw next;
          return next;
        },
        async verifyOtp(hashedToken) {
          calls.verifyOtp++;
          assert.equal(hashedToken, HASHED);
          const next = verifies && verifyIndex < verifies.length ? verifies[verifyIndex++]
            : { session: { userId: STORE, accessToken: ACCESS, refreshToken: REFRESH } };
          if (next instanceof Error) throw next;
          return next;
        },
        async revokeSession(accessToken) {
          calls.revoke.push(accessToken);
          if (revokeFails) throw new Error("revoke failed");
        },
      },
    },
  };
  return { deps, calls };
}

async function call(deps, body = { action: "redeemPairingCode", token: TOKEN }, options) {
  const response = await makeOwnerHandler(deps)(await signed(body, options));
  return { status: response.status, body: await response.json(), cache: response.headers.get("cache-control") };
}

const logs = [];
for (const level of ["log", "info", "warn", "error", "debug"]) {
  const original = console[level];
  console[level] = (...args) => { logs.push(args.map(String).join(" ")); };
  test.after(() => { console[level] = original; });
}
test.after(() => {
  const text = logs.join("\n");
  for (const secret of [TOKEN, HASHED, ACCESS, REFRESH, "store7@store.pos.local", "action_link"]) {
    assert.equal(text.includes(secret), false, "Edge log must not contain pairing secrets");
  }
});

test("TC-QRP-07 (c): one failed verify gets exactly one more link and the session is confirmed", async () => {
  const { deps, calls } = fakes({ verifies: [{ session: null, status: 400 }] });
  const result = await call(deps);
  assert.equal(result.status, 200);
  assert.equal(result.cache, "no-store");
  assert.deepEqual(result.body, { ok: true, data: { accessToken: ACCESS, refreshToken: REFRESH, storeNo: 7 } });
  assert.deepEqual(calls.rpc.map((entry) => entry.name), ["pairing_redeem_code", "pairing_confirm_session"]);
  assert.deepEqual(calls.rpc[0].params, {
    p_token_hash: "\\x" + createHash("sha256").update(TOKEN).digest("hex"), p_source_ip: IP,
  });
  assert.deepEqual(calls.rpc[1].params, { p_store: STORE, p_key_generation: 3 });
  assert.equal(calls.generateLink, 2);
  assert.equal(calls.verifyOtp, 2);
  assert.deepEqual(calls.revoke, []);
});

test("TC-QRP-07 (d), (i): two failed verifies, or a 429, give PAIRING_UNAVAILABLE without a token", async () => {
  const twice = fakes({ verifies: [{ session: null }, new Error("network")] });
  const first = await call(twice.deps);
  assert.equal(first.status, 503);
  assert.deepEqual(first.body, { ok: false, code: "PAIRING_UNAVAILABLE" });
  assert.equal(twice.calls.generateLink, 2);
  assert.equal(twice.calls.verifyOtp, 2);
  assert.equal(twice.calls.rpc.filter((entry) => entry.name === "pairing_confirm_session").length, 0);

  const limited = fakes({ verifies: [{ session: null, status: 429 }] });
  const second = await call(limited.deps);
  assert.deepEqual(second.body, { ok: false, code: "PAIRING_UNAVAILABLE" });
  assert.equal(limited.calls.generateLink, 1);
  assert.equal(limited.calls.verifyOtp, 1);
  assert.equal(limited.calls.rpc.length, 1);
});

test("TC-QRP-07 (g), (h): redeem data is validated and key generation 0 is accepted", async () => {
  for (const data of [{ storeId: STORE, storeNo: 7 }, { storeId: STORE, storeNo: 7, keyGeneration: null },
    { storeId: STORE, storeNo: 7, keyGeneration: "3" }, { storeId: "store-a", storeNo: 7, keyGeneration: 3 },
    { storeId: STORE, storeNo: 0, keyGeneration: 3 }, { storeId: STORE, storeNo: 7, keyGeneration: -1 }]) {
    const { deps, calls } = fakes({ redeem: { ok: true, data } });
    const result = await call(deps);
    assert.deepEqual(result.body, { ok: false, code: "PAIRING_UNAVAILABLE" });
    assert.equal(calls.generateLink, 0);
  }
  const zero = fakes({ redeem: { ok: true, data: { storeId: STORE, storeNo: 7, keyGeneration: 0 } } });
  const result = await call(zero.deps);
  assert.equal(result.body.ok, true);
  assert.equal(zero.calls.generateLink, 1);
  assert.equal(zero.calls.verifyOtp, 1);
  assert.deepEqual(zero.calls.rpc[1].params, { p_store: STORE, p_key_generation: 0 });
});

test("TC-QRP-11 (Edge): malformed tokens are refused before the database, unknown tokens after it", async () => {
  for (const token of ["abc", "A".repeat(44), "A".repeat(42) + "+", 43, null]) {
    const { deps, calls } = fakes();
    const result = await call(deps, { action: "redeemPairingCode", token });
    assert.equal(result.status, 400);
    assert.deepEqual(result.body, { ok: false, code: "PAIRING_CODE_INVALID" });
    assert.equal(calls.rpc.length, 0);
  }
  const unknown = fakes({ redeem: { ok: false, code: "PAIRING_CODE_INVALID" } });
  const result = await call(unknown.deps);
  assert.equal(result.status, 400);
  assert.deepEqual(result.body, { ok: false, code: "PAIRING_CODE_INVALID" });
  assert.equal(unknown.calls.rpc.length, 1);
  assert.equal(unknown.calls.generateLink, 0);

  const extra = fakes();
  const withExtra = await call(extra.deps, { action: "redeemPairingCode", token: TOKEN, extra: 1 });
  assert.equal(withExtra.status, 400);
  assert.equal(extra.calls.rpc.length, 0);
  // Ingress is verified first: an unsigned body with extra keys learns nothing beyond PAIRING_UNAVAILABLE.
  const unsignedExtra = fakes();
  const refused = await call(unsignedExtra.deps, { action: "redeemPairingCode", token: TOKEN, extra: 1 }, { badSignature: true });
  assert.equal(refused.status, 503);
  assert.deepEqual(refused.body, { ok: false, code: "PAIRING_UNAVAILABLE" });
  assert.equal(unsignedExtra.calls.rpc.length, 0);
});

test("redeem errors keep their HTTP status: suspended 403, rate limited 429, unexpected 503", async () => {
  for (const [code, status, expected] of [["PAIRING_STORE_SUSPENDED", 403, "PAIRING_STORE_SUSPENDED"],
    ["PAIRING_RATE_LIMITED", 429, "PAIRING_RATE_LIMITED"], ["PAIRING_UNAVAILABLE", 503, "PAIRING_UNAVAILABLE"],
    ["AUTH_REQUIRED", 503, "PAIRING_UNAVAILABLE"]]) {
    const { deps } = fakes({ redeem: { ok: false, code } });
    const result = await call(deps);
    assert.equal(result.status, status);
    assert.deepEqual(result.body, { ok: false, code: expected });
  }
  const thrown = fakes({ redeem: new Error("rpc down") });
  assert.deepEqual((await call(thrown.deps)).body, { ok: false, code: "PAIRING_UNAVAILABLE" });
});

test("TC-QRP-12 (c1)-(c5), (e): ingress failures and the server flag never reach the database", async () => {
  const body = { action: "redeemPairingCode", token: TOKEN };
  for (const options of [{ headers: false }, { badSignature: true }, { time: NOW - 30_001 },
    { signBody: JSON.stringify({ action: "redeemPairingCode", token: "B".repeat(43) }) }, { signIp: "198.51.100.1" }]) {
    const { deps, calls } = fakes();
    const result = await call(deps, body, options);
    assert.equal(result.status, 503);
    assert.deepEqual(result.body, { ok: false, code: "PAIRING_UNAVAILABLE" });
    assert.equal(calls.rpc.length, 0);
  }
  const { deps, calls } = fakes();
  delete deps.pairing;
  const off = await call(deps);
  assert.equal(off.status, 503);
  assert.deepEqual(off.body, { ok: false, code: "PAIRING_UNAVAILABLE" });
  assert.equal(calls.rpc.length, 0);
});

test("TC-QRP-12 (a), (b), (f), (g): link failures stop before verify and confirm", async () => {
  const timeout = Object.assign(new Error("timed out"), { name: "TimeoutError" });
  for (const link of [null, timeout, { userId: randomUUID(), verificationType: "magiclink", hashedToken: HASHED },
    { userId: STORE, verificationType: "signup", hashedToken: HASHED }]) {
    const { deps, calls } = fakes({ links: [link] });
    const result = await call(deps);
    assert.deepEqual(result.body, { ok: false, code: "PAIRING_UNAVAILABLE" });
    assert.equal(calls.rpc.filter((entry) => entry.name === "pairing_redeem_code").length, 1);
    assert.equal(calls.verifyOtp, 0);
    assert.equal(calls.rpc.filter((entry) => entry.name === "pairing_confirm_session").length, 0);
  }
});

test("TC-QRP-12 (j): a session of another user is revoked and never confirmed", async () => {
  const { deps, calls } = fakes({ verifies: [{ session: { userId: randomUUID(), accessToken: ACCESS, refreshToken: REFRESH } }] });
  const result = await call(deps);
  assert.deepEqual(result.body, { ok: false, code: "PAIRING_UNAVAILABLE" });
  assert.deepEqual(calls.revoke, [ACCESS]);
  assert.equal(calls.rpc.filter((entry) => entry.name === "pairing_confirm_session").length, 0);
});

test("TC-QRP-12 (k), (k2), (l), (m): the confirm step revokes before answering", async () => {
  for (const [confirm, status, code, revokeFails] of [
    [{ ok: false, code: "PAIRING_CODE_INVALID" }, 400, "PAIRING_CODE_INVALID", false],
    [{ ok: false, code: "PAIRING_STORE_SUSPENDED" }, 403, "PAIRING_STORE_SUSPENDED", false],
    [new Error("timeout"), 503, "PAIRING_UNAVAILABLE", false],
    [{ ok: false, code: "SOMETHING_ELSE" }, 503, "PAIRING_UNAVAILABLE", false],
    [{ ok: false, code: "PAIRING_CODE_INVALID" }, 400, "PAIRING_CODE_INVALID", true],
  ]) {
    const { deps, calls } = fakes({ confirm, revokeFails });
    const result = await call(deps);
    assert.equal(result.status, status);
    assert.deepEqual(result.body, { ok: false, code });
    assert.deepEqual(calls.revoke, [ACCESS]);
  }
});
