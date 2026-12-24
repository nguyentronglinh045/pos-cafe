// TC-QRP-27: contract of the redeemPairingCode branch in /api/owner-otp (QRP-T05). Values are synthetic.
import test from "node:test";
import assert from "node:assert/strict";
import { createHash, createHmac } from "node:crypto";
import { ownerOtpGateway } from "../api/owner-otp.js";

const key = Buffer.alloc(32, 41);
const project = "ineckiashpwloncxnbqx";
const edge = `https://${project}.supabase.co/functions/v1/owner-provisioning`;
const publishableKey = "sb_publishable_synthetic_pairing_key";
const demoKey = "sb_publishable_synthetic_demo_key";
const env = { VERCEL: "1", VERCEL_ENV: "preview", VERCEL_TARGET_ENV: "preview", POS_CAFE_OTP_INGRESS_KEY: key.toString("base64"),
  POS_PREVIEW_DATA_MODE: "supabase", POS_PREVIEW_SUPABASE_URL: `https://${project}.supabase.co`,
  POS_PREVIEW_SUPABASE_PUBLISHABLE_KEY: publishableKey,
  POS_CAFE_OWNER_SUPABASE_PROJECT_REF: project, POS_CAFE_OWNER_SUPABASE_PUBLISHABLE_KEY: publishableKey };
const sha = "a".repeat(40);
const demoEnv = { VERCEL: "1", VERCEL_ENV: "production", VERCEL_TARGET_ENV: "production", VERCEL_GIT_COMMIT_REF: "main",
  VERCEL_GIT_COMMIT_SHA: sha, POS_PUBLIC_DEMO_SHA: sha, POS_PUBLIC_DEMO_CLIENT_KEY: demoKey,
  POS_PUBLIC_DEMO_OTP_INGRESS_KEY: key.toString("base64") };
const clock = () => 1794376800000;
const token = "T".repeat(21) + "-_" + "k".repeat(20);
const accessToken = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJzdG9yZSJ9.c2lnbmF0dXJl";
const refreshToken = "synthetic-refresh_token";
const ip = "192.0.2.30";

const reply = () => ({
  headers: {}, statusCode: 0, data: null,
  setHeader(name, value) { this.headers[name] = value; },
  status(value) { this.statusCode = value; return this; },
  json(value) { this.data = value; return this; },
});

async function run({ body = { action: "redeemPairingCode", token }, headers = { "x-vercel-forwarded-for": ip },
  environment = env, answer = () => Response.json({ ok: true, data: { accessToken, refreshToken, storeNo: 12 } }) } = {}) {
  const calls = [];
  const handler = ownerOtpGateway({ env: environment, clock, async fetchImpl(url, init) {
    calls.push({ url, init });
    return answer();
  } });
  const res = reply();
  await handler({ method: "POST", body, headers }, res);
  return { res, calls };
}

const logs = [];
for (const level of ["log", "info", "warn", "error", "debug"]) {
  const original = console[level];
  console[level] = (...args) => { logs.push(args.map(String).join(" ")); };
  test.after(() => { console[level] = original; });
}
test.after(() => {
  const text = logs.join("\n");
  for (const secret of [token, accessToken, refreshToken]) assert.equal(text.includes(secret), false);
});

test("TC-QRP-27 (a), (d): forwards a rebuilt signed body and returns only the three session fields", async () => {
  const { res, calls } = await run({
    body: { action: "redeemPairingCode", token, extra: "x" },
    headers: { "x-vercel-forwarded-for": ip, authorization: "Bearer a.b.c", "x-pos-employee-token": "e".repeat(43) },
    answer: () => Response.json({ ok: true, data: { accessToken, refreshToken, storeNo: 12, tokenHash: "x",
      email_otp: "123456", action_link: "https://invalid.test" }, extra: 1 }),
  });
  assert.equal(res.statusCode, 200);
  assert.equal(res.headers["Cache-Control"], "no-store");
  assert.deepEqual(res.data, { ok: true, data: { accessToken, refreshToken, storeNo: 12 } });
  assert.equal(calls.length, 1);
  const [{ url, init }] = calls;
  const raw = JSON.stringify({ action: "redeemPairingCode", token });
  assert.equal(url, edge);
  assert.equal(init.body, raw);
  assert.equal(init.headers.authorization, undefined);
  assert.equal(init.headers["x-pos-employee-token"], undefined);
  assert.equal(init.headers.apikey, publishableKey);
  assert.equal(init.headers["x-pos-cafe-ip"], ip);
  const digest = createHash("sha256").update(raw).digest("hex");
  assert.equal(init.headers["x-pos-cafe-signature"], createHmac("sha256", key)
    .update(`pos-cafe-otp-v1\n${init.headers["x-pos-cafe-time"]}\n${ip}\n${digest}`).digest("hex"));
});

test("TC-QRP-27 (a): refresh tokens of 8 to 512 base64url characters pass, including the 12-character format measured by QRP-T01", async () => {
  for (const value of ["AbCd-_12xYz9", "a".repeat(8), "b".repeat(512)]) {
    const { res } = await run({ answer: () => Response.json({ ok: true, data: { accessToken, refreshToken: value, storeNo: 12 } }) });
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.data, { ok: true, data: { accessToken, refreshToken: value, storeNo: 12 } });
  }
});

test("TC-QRP-27 (b): each Edge code keeps its HTTP status", async () => {
  for (const [code, status] of [["PAIRING_CODE_INVALID", 400], ["PAIRING_STORE_SUSPENDED", 403],
    ["PAIRING_RATE_LIMITED", 429], ["PAIRING_UNAVAILABLE", 503]]) {
    const { res } = await run({ answer: () => Response.json({ ok: false, code }, { status }) });
    assert.equal(res.statusCode, status);
    assert.deepEqual(res.data, { ok: false, code });
  }
});

test("TC-QRP-27 (c): every other Edge answer becomes 503 PAIRING_UNAVAILABLE", async () => {
  const success = (data) => () => Response.json({ ok: true, data });
  const answers = [
    () => Response.json({ ok: false, code: "PAIRING_CODE_INVALID" }, { status: 409 }),
    () => Response.json({ ok: false, code: "A_REQUEST_INVALID" }, { status: 400 }),
    success({ refreshToken, storeNo: 12 }), success({ accessToken, storeNo: 12 }),
    ...[0, "12", 1.5].map((storeNo) => success({ accessToken, refreshToken, storeNo })),
    success({ accessToken: "a.b", refreshToken, storeNo: 12 }),
    success({ accessToken: "a..c", refreshToken, storeNo: 12 }),
    success({ accessToken: "a+b.cc.dd", refreshToken, storeNo: 12 }),
    success({ accessToken: `${"a".repeat(2047)}.${"b".repeat(2047)}.c`, refreshToken, storeNo: 12 }),
    success({ accessToken, refreshToken: "bad token!", storeNo: 12 }),
    success({ accessToken, refreshToken: "a".repeat(7), storeNo: 12 }),
    success({ accessToken, refreshToken: "a".repeat(513), storeNo: 12 }),
    () => new Response("{not json", { status: 200, headers: { "content-type": "application/json" } }),
    () => { throw new Error("network"); },
  ];
  assert.equal(`${"a".repeat(2047)}.${"b".repeat(2047)}.c`.length, 4097);
  for (const answer of answers) {
    const { res, calls } = await run({ answer });
    assert.equal(calls.length, 1);
    assert.equal(res.statusCode, 503);
    assert.deepEqual(res.data, { ok: false, code: "PAIRING_UNAVAILABLE" });
  }
});

test("TC-QRP-27 (e1): the public demo forwards with its own ingress key, and refuses without an IP or with a bad key", async () => {
  // The demo key differs from the Preview key also present in the environment, so the signature proves which one signed.
  const demoIngress = Buffer.alloc(32, 77);
  const environment = { ...demoEnv, POS_PUBLIC_DEMO_OTP_INGRESS_KEY: demoIngress.toString("base64"),
    POS_CAFE_OTP_INGRESS_KEY: key.toString("base64"), POS_CAFE_OWNER_SUPABASE_PUBLISHABLE_KEY: publishableKey };
  const { res, calls } = await run({
    environment, body: { action: "redeemPairingCode", token, extra: "x" },
    headers: { "x-vercel-forwarded-for": ip, authorization: "Bearer a.b.c", "x-pos-employee-token": "e".repeat(43) },
    answer: () => Response.json({ ok: true, data: { accessToken, refreshToken, storeNo: 12, tokenHash: "x" }, extra: 1 }),
  });
  assert.equal(res.statusCode, 200);
  assert.equal(res.headers["Cache-Control"], "no-store");
  assert.deepEqual(res.data, { ok: true, data: { accessToken, refreshToken, storeNo: 12 } });
  assert.equal(calls.length, 1);
  const [{ url, init }] = calls;
  const raw = JSON.stringify({ action: "redeemPairingCode", token });
  assert.equal(url, edge);
  assert.equal(init.body, raw);
  assert.equal(init.headers.apikey, demoKey);
  assert.equal(init.headers.authorization, undefined);
  assert.equal(init.headers["x-pos-employee-token"], undefined);
  const digest = createHash("sha256").update(raw).digest("hex");
  assert.equal(init.headers["x-pos-cafe-signature"], createHmac("sha256", demoIngress)
    .update(`pos-cafe-otp-v1\n${init.headers["x-pos-cafe-time"]}\n${ip}\n${digest}`).digest("hex"));
  for (const [refusedEnvironment, headers] of [[environment, {}],
    [{ ...environment, POS_PUBLIC_DEMO_OTP_INGRESS_KEY: Buffer.alloc(16).toString("base64") }, { "x-vercel-forwarded-for": ip }]]) {
    const refused = await run({ environment: refusedEnvironment, headers });
    assert.equal(refused.res.statusCode, 503);
    assert.deepEqual(refused.res.data, { ok: false, code: "PAIRING_UNAVAILABLE" });
    assert.equal(refused.calls.length, 0);
  }
});

test("TC-QRP-27 (e2), (e3): demo actions forward and owner actions still need an employee session", async () => {
  const bearer = { authorization: "Bearer test.claim.signature" };
  const employee = { ...bearer, "x-pos-employee-token": "e".repeat(43) };
  // Ownership transfer and owner email change were released to the public demo on 24/12/2026.
  const ownerActions = [
    [{ action: "requestOwnershipTransferOtp" }, employee],
    [{ action: "requestCurrentOwnerEmailOtp" }, employee],
    [{ action: "requestNewOwnerEmailOtp", email: "fixture@invalid.test" }, employee],
  ];
  const refused = () => Response.json({ ok: false, code: "A_REQUEST_INVALID" }, { status: 400 });
  for (const [body] of ownerActions) {
    for (const [extra, code] of [[{}, "AUTH_REQUIRED"], [bearer, "EMPLOYEE_SESSION_REQUIRED"]]) {
      const demo = await run({ environment: demoEnv, body, headers: { "x-vercel-forwarded-for": ip, ...extra }, answer: refused });
      assert.equal(demo.res.statusCode, 401);
      assert.equal(demo.res.data.code, code);
      assert.equal(demo.calls.length, 0, body.action);
    }
  }
  // The forgotten-Store-Key pair was released to the public demo on 16/12/2026.
  for (const [body, extra] of [[{ action: "requestCreateStoreOtp", requestId: "example" }, {}],
    [{ action: "requestRotateStoreKeyOtp" }, employee],
    [{ action: "forgotStoreKey", email: "fixture@invalid.test", receiptProtocol: 1 }, {}],
    [{ action: "confirmForgotStoreKeyReceipt", receipt: "6f1c2d3e-4b5a-4c6d-8e7f-0123456789ab" }, {}],
    // Owner PIN recovery was released to the public demo on 20/12/2026 (DEC-PIN-08).
    [{ action: "requestOwnerPinResetOtp" }, bearer], ...ownerActions]) {
    const demo = await run({ environment: demoEnv, body, headers: { "x-vercel-forwarded-for": ip, ...extra }, answer: refused });
    assert.equal(demo.calls.length, 1, body.action);
    assert.equal(demo.calls[0].init.headers.apikey, demoKey);
  }
});

test("TC-QRP-27 (f), (g): bad tokens and an invalid Preview never reach the Edge", async () => {
  for (const bad of ["x".repeat(65), 43, null]) {
    const { res, calls } = await run({ body: { action: "redeemPairingCode", token: bad } });
    assert.equal(res.statusCode, 400);
    assert.deepEqual(res.data, { ok: false, code: "PAIRING_CODE_INVALID" });
    assert.equal(calls.length, 0);
  }
  for (const [environment, headers] of [[env, {}],
    [{ ...env, POS_CAFE_OTP_INGRESS_KEY: Buffer.alloc(16).toString("base64") }, { "x-vercel-forwarded-for": ip }],
    [{ ...env, POS_PREVIEW_SUPABASE_URL: "https://abcdefghijklmnopqrst.supabase.co" }, { "x-vercel-forwarded-for": ip }]]) {
    const { res, calls } = await run({ environment, headers });
    assert.equal(res.statusCode, 503);
    assert.deepEqual(res.data, { ok: false, code: "PAIRING_UNAVAILABLE" });
    assert.equal(calls.length, 0);
  }
});
