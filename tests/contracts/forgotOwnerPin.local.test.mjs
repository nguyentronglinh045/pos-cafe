import assert from "node:assert/strict";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { test } from "node:test";
import pg from "pg";
import { makeOwnerHandler } from "../../supabase/functions/owner-provisioning/handler.ts";

const dsn = process.env.POS_CAFE_T08_TEST_DSN;
const target = dsn && new URL(dsn);
if (!target || target.protocol !== "postgresql:" || target.hostname !== "127.0.0.1"
  || target.search || target.hash || !/^\/pos_cafe_t06_contract_t08pin[a-z0-9]*$/.test(target.pathname)) {
  throw new Error("Set POS_CAFE_T08_TEST_DSN to a dedicated loopback PIN recovery contract database");
}

const oldPin = "184063";
const newPin = "760841";
const differentPin = "291806";
const cashierPin = "402195";
const storeName = "Fixture PIN Recovery";

const open = async () => {
  const db = new pg.Client({ connectionString: dsn, connectionTimeoutMillis: 5_000, statement_timeout: 15_000 });
  await db.connect();
  return db;
};
const value = async (db, sql, args = []) => (await db.query(sql, args)).rows[0]?.value;
const digest = (value) => createHash("sha256").update(value).digest();

function timedId() {
  const stamp = Date.now().toString(16).padStart(12, "0");
  return `${stamp.slice(0, 8)}-${stamp.slice(8)}-7${randomUUID().slice(15)}`;
}

function otpRequest() {
  const [octetA, octetB] = randomBytes(2);
  return {
    requestId: timedId(),
    ip: `198.18.${octetA}.${octetB}`,
    challengeId: randomUUID(),
    otpDigest: digest("fixture recovery OTP"),
    encryptedOtp: randomBytes(34),
  };
}

function requestOtp(db, store, employee, request) {
  return value(db, "select public.owner_request_pin_reset_otp($1,$2,$3,$4,$5,$6,$7) as value",
    [store, employee, request.requestId, request.ip, request.challengeId, request.otpDigest, request.encryptedOtp]);
}

function verifyOtp(db, store, employee, request, { attempt = timedId(), otpDigest = request.otpDigest, pin = newPin } = {}) {
  return value(db, "select public.owner_verify_pin_reset_otp($1,$2,$3,$4,$5,$6) as value",
    [store, employee, attempt, request.challengeId, otpDigest, pin]);
}

function canResetPin(db, store, employee) {
  return value(db, "select public.owner_can_reset_pin($1,$2) as value", [store, employee]);
}

function denied(payload, code) {
  assert.equal(payload?.ok, false);
  assert.equal(payload?.code, code);
}

async function issue(db, shop, request = otpRequest()) {
  const receipt = await requestOtp(db, shop.store, shop.ownerEmployee, request);
  assert.equal(receipt.challengeRef, request.challengeId);
  assert.equal(receipt.dispatchNew, true);
  assert.ok(receipt.resendNotBefore > receipt.serverNow && receipt.resendNotBefore - receipt.serverNow <= 600_000);
  assert.ok(!JSON.stringify(receipt).includes(shop.email));
  return request;
}

async function fixture(db, forcePinChange = false) {
  const store = randomUUID();
  const ownerAccount = randomUUID();
  const ownerEmployee = randomUUID();
  const cashier = randomUUID();
  const email = `${ownerAccount}@invalid.test`;

  await db.query("begin");
  try {
    await db.query("insert into auth.users(id) values($1)", [store]);
    await db.query("insert into private.owner_accounts(id,canonical_email) values($1,$2)", [ownerAccount, email]);
    await db.query(`insert into public.stores(id,store_no,name,owner_account_id,key_secret_encrypted,key_encryption_version)
      values($1,nextval('public.store_no_seq'),$2,$3,decode('01','hex'),1)`, [store, storeName, ownerAccount]);
    await db.query(`insert into public.employees(id,store_id,name,role,passcode_hash,pin_change_required,permission_revision)
      values($1,$2,'Fixture Owner','owner',extensions.crypt($3,extensions.gen_salt('bf',4)),$4,1),
            ($5,$2,'Fixture Cashier','cashier',extensions.crypt($6,extensions.gen_salt('bf',4)),false,2)`,
    [ownerEmployee, store, oldPin, forcePinChange, cashier, cashierPin]);
    await db.query("commit");
  } catch (error) {
    await db.query("rollback");
    throw error;
  }
  return { store, ownerAccount, ownerEmployee, cashier, email };
}

async function addSession(db, shop, employee, purpose = "normal") {
  const hash = digest(randomBytes(32));
  await db.query(`insert into private.employee_sessions(token_hash, store_id, employee_id, issued_at, expires_at,
      purpose, employee_revision)
    select $1, $2, id, now(), now() + case when $4 = 'normal' then interval '12 hours' else interval '5 minutes' end,
      $4, permission_revision from public.employees where store_id=$2 and id=$3`, [hash, shop.store, employee, purpose]);
  return hash;
}

const pinState = (db, employee, pin) => value(db, `select jsonb_build_object(
    'matches',passcode_hash=extensions.crypt($2,passcode_hash),
    'required',pin_change_required,'revision',permission_revision) as value
    from public.employees where id=$1`, [employee, pin]);
const challengeState = (db, challengeId) => value(db,
  "select jsonb_build_object('status',status,'failures',failed_attempts) as value from private.otp_challenges where id=$1",
  [challengeId]);
const auditCount = (db, store) => value(db,
  "select count(*)::int as value from private.store_admin_log where store_id=$1 and action='owner_pin_reset'", [store]);

async function startSession(db, shop, employee, pin) {
  await db.query("begin");
  try {
    await db.query("set local role authenticated");
    await db.query("select set_config('request.jwt.claims',$1,true)",
      [JSON.stringify({ sub: shop.store, role: "authenticated" })]);
    const result = await value(db, "select public.permission_start_session($1,$2) as value", [employee, pin]);
    await db.query("commit");
    return result;
  } catch (error) {
    await db.query("rollback");
    throw error;
  }
}

test("owner PIN recovery PostgreSQL contract", async (t) => {
  const observer = await open();
  t.after(() => observer.end());
  const service = await open();
  t.after(() => service.end());
  const parallelService = await open();
  t.after(() => parallelService.end());
  assert.equal(await value(observer, "select current_database() as value"), target.pathname.slice(1));
  await Promise.all([service.query("set role service_role"), parallelService.query("set role service_role")]);

  await t.test("only the trusted service can call eligibility, request and verification RPCs", async () => {
    const shop = await fixture(observer);
    const request = otpRequest();
    for (const role of ["anon", "authenticated"]) {
      await observer.query(`set role ${role}`);
      try {
        await assert.rejects(canResetPin(observer, shop.store, shop.ownerEmployee), { code: "42501" });
        await assert.rejects(requestOtp(observer, shop.store, shop.ownerEmployee, request), { code: "42501" });
        await assert.rejects(verifyOtp(observer, shop.store, shop.ownerEmployee, request), { code: "42501" });
      } finally {
        await observer.query("reset role");
      }
    }
    assert.equal(await challengeState(observer, request.challengeId), undefined);
  });

  await t.test("eligibility is a boolean scoped to the selected owner of an active store", async () => {
    const shop = await fixture(observer);
    const other = await fixture(observer);
    assert.equal(await canResetPin(service, shop.store, shop.ownerEmployee), true);
    assert.equal(await canResetPin(service, shop.store, shop.cashier), false);
    assert.equal(await canResetPin(service, shop.store, other.ownerEmployee), false);
    await observer.query("update public.stores set status='suspended' where id=$1", [shop.store]);
    assert.equal(await canResetPin(service, shop.store, shop.ownerEmployee), false);
  });

  await t.test("signed Edge issuance sends one OTP to the registered address and verifies it at the same store", async () => {
    const shop = await fixture(observer);
    const jwt = "fixture.paired.store";
    const hmacKey = await crypto.subtle.generateKey({ name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
    const otpEncryptionKey = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    const sign = async (input) => Buffer.from(await crypto.subtle.sign("HMAC", hmacKey, Buffer.from(input))).toString("hex");
    const mail = [];
    const handler = makeOwnerHandler({
      hmacKey, otpEncryptionKey, ingressKey: hmacKey, workerKey: hmacKey, clock: Date.now,
      pinReset: { identifyStore: async (token) => token === jwt ? shop.store : null },
      async createAuth() { assert.fail("PIN recovery must not create an Auth user"); },
      async sendMail(message) { mail.push(message); return "submitted"; },
      rpc(name, args = {}) {
        assert.match(name, /^owner_[a-z_]+$/);
        const fields = Object.keys(args).map((key, index) => {
          assert.match(key, /^p_[a-z_]+$/);
          return `${key} => $${index + 1}`;
        });
        return value(service, `select public.${name}(${fields.join(",")}) as value`, Object.values(args));
      },
    });
    const call = async (payload, headers = {}) => {
      const response = await handler(new Request("http://127.0.0.1/owner", {
        method: "POST", headers, body: JSON.stringify(payload),
      }));
      assert.equal(response.headers.get("cache-control"), "no-store");
      return { status: response.status, body: await response.json() };
    };
    const auth = { authorization: `Bearer ${jwt}` };
    const eligible = { action: "canResetOwnerPin", employeeId: shop.ownerEmployee };
    assert.deepEqual(await call(eligible, auth), { status: 200, body: { eligible: true } });
    assert.deepEqual(await call({ ...eligible, employeeId: shop.cashier }, auth), { status: 200, body: { eligible: false } });
    assert.equal((await call(eligible)).body.code, "AUTH_REQUIRED");
    assert.equal((await call({ ...eligible, email: shop.email }, auth)).body.code, "A_REQUEST_INVALID");

    const issuePayload = { action: "requestOwnerPinResetOtp", employeeId: shop.ownerEmployee, requestId: timedId() };
    assert.equal((await call(issuePayload, auth)).body.code, "A_SEND_UNAVAILABLE");
    const time = String(Date.now());
    const ip = "192.0.2.39";
    const signature = await sign(`pos-cafe-otp-v1\n${time}\n${ip}\n${digest(JSON.stringify(issuePayload)).toString("hex")}`);
    const ingress = { ...auth, "x-pos-cafe-ip": ip, "x-pos-cafe-time": time, "x-pos-cafe-signature": signature };
    const receipt = await call(issuePayload, ingress);
    assert.equal(receipt.status, 202);
    assert.deepEqual(Object.keys(receipt.body.receipt).sort(), ["challengeRef", "resendNotBefore", "serverNow"]);
    const challenge = receipt.body.receipt.challengeRef;
    const replay = await call(issuePayload, ingress);
    assert.equal(replay.body.receipt.challengeRef, challenge);
    assert.equal(replay.body.receipt.resendNotBefore, receipt.body.receipt.resendNotBefore);
    assert.ok(replay.body.receipt.serverNow >= receipt.body.receipt.serverNow);

    const work = async () => {
      const time = String(Date.now());
      return call({ action: "processOwnerWork" }, { "x-pos-cafe-time": time,
        "x-pos-cafe-worker-signature": await sign(`owner-work-v1\n${time}`) });
    };
    assert.equal((await work()).status, 200);
    assert.equal((await work()).status, 200);
    assert.equal(mail.length, 1);
    assert.equal(mail[0].to, shop.email);
    const code = mail[0].body.match(/\blà (\d{6})\./u)?.[1];
    assert.ok(code);
    assert.equal(await value(observer, "select status as value from private.mail_dispatches where challenge_id=$1", [challenge]), "submitted");
    assert.deepEqual(await call({ action: "verifyOwnerPinReset", employeeId: shop.ownerEmployee,
      challengeRef: challenge, code, newPin, attemptId: timedId() }, auth), { status: 200, body: { ok: true } });
    assert.deepEqual(await pinState(observer, shop.ownerEmployee, newPin), { matches: true, required: false, revision: 2 });
  });

  await t.test("a cashier, another store's owner and a suspended store cannot request or use the OTP", async () => {
    const shop = await fixture(observer);
    const other = await fixture(observer);
    const request = otpRequest();
    for (const employee of [shop.cashier, other.ownerEmployee]) {
      denied(await requestOtp(service, shop.store, employee, request), "OWNER_ROLE_REQUIRED");
    }
    assert.equal(await challengeState(observer, request.challengeId), undefined);
    assert.equal(await value(observer, "select count(*)::int as value from private.mail_dispatches where canonical_email=$1",
      [shop.email]), 0);

    await issue(service, shop, request);
    denied(await verifyOtp(service, shop.store, shop.cashier, request), "OWNER_ROLE_REQUIRED");
    denied(await verifyOtp(service, shop.store, other.ownerEmployee, request), "OWNER_ROLE_REQUIRED");
    denied(await verifyOtp(service, other.store, other.ownerEmployee, request), "A_OTP_UNAVAILABLE");
    await observer.query("update public.stores set status='suspended' where id=$1", [shop.store]);
    denied(await requestOtp(service, shop.store, shop.ownerEmployee, otpRequest()), "STORE_SUSPENDED");
    denied(await verifyOtp(service, shop.store, shop.ownerEmployee, request), "STORE_SUSPENDED");
    assert.deepEqual(await challengeState(observer, request.challengeId), { status: "active", failures: 0 });
    assert.equal(await auditCount(observer, shop.store), 0);
  });

  await t.test("PIN reset is atomic, clears the flag and revokes only owner sessions even if the response is retried", async () => {
    const shop = await fixture(observer, true);
    await addSession(observer, shop, shop.ownerEmployee);
    await addSession(observer, shop, shop.ownerEmployee, "required_pin_change");
    await addSession(observer, shop, shop.cashier);
    const request = await issue(service, shop);
    const replayedRequest = await requestOtp(service, shop.store, shop.ownerEmployee, request);
    assert.equal(replayedRequest.challengeRef, request.challengeId);
    assert.equal(replayedRequest.dispatchNew, false);
    assert.equal(await value(observer, "select count(*)::int as value from private.mail_dispatches where challenge_id=$1",
      [request.challengeId]), 1);

    const attempt = timedId();
    await service.query("begin");
    try {
      assert.deepEqual(await verifyOtp(service, shop.store, shop.ownerEmployee, request, { attempt }), { ok: true });
    } finally {
      await service.query("rollback");
    }
    assert.deepEqual(await pinState(observer, shop.ownerEmployee, oldPin), { matches: true, required: true, revision: 1 });
    assert.deepEqual(await challengeState(observer, request.challengeId), { status: "active", failures: 0 });
    assert.equal(await auditCount(observer, shop.store), 0);

    assert.deepEqual(await Promise.all([
      verifyOtp(service, shop.store, shop.ownerEmployee, request, { attempt }),
      verifyOtp(parallelService, shop.store, shop.ownerEmployee, request, { attempt }),
    ]), [{ ok: true }, { ok: true }]);
    assert.deepEqual(await verifyOtp(service, shop.store, shop.ownerEmployee, request, { attempt, pin: differentPin }), { ok: true });
    assert.deepEqual(await pinState(observer, shop.ownerEmployee, newPin), { matches: true, required: false, revision: 2 });
    assert.deepEqual(await pinState(observer, shop.cashier, cashierPin), { matches: true, required: false, revision: 2 });
    assert.deepEqual(await challengeState(observer, request.challengeId), { status: "used", failures: 0 });

    const sessions = (await observer.query(`select employee_id as employee, count(*)::int as total,
        count(*) filter (where revoked_at is not null)::int as revoked
      from private.employee_sessions where store_id=$1 group by employee_id`, [shop.store])).rows;
    assert.deepEqual(sessions.find((row) => row.employee === shop.ownerEmployee),
      { employee: shop.ownerEmployee, total: 2, revoked: 2 });
    assert.deepEqual(sessions.find((row) => row.employee === shop.cashier),
      { employee: shop.cashier, total: 1, revoked: 0 });

    assert.equal(await auditCount(observer, shop.store), 1);
    const audit = (await observer.query(`select actor_kind, actor_owner_account_id, detail
      from private.store_admin_log where store_id=$1 and action='owner_pin_reset'`, [shop.store])).rows[0];
    assert.equal(audit.actor_kind, "owner");
    assert.equal(audit.actor_owner_account_id, shop.ownerAccount);
    assert.doesNotMatch(JSON.stringify(audit.detail),
      /"(?:otp|code|oldPin|pin|newPin|passcode_hash|otpDigest|employeeToken|token)"\s*:/i);
    for (const forbidden of [oldPin, newPin, differentPin, request.otpDigest.toString("hex"), shop.email]) {
      assert.ok(!JSON.stringify(audit.detail).includes(JSON.stringify(forbidden)));
    }
    assert.equal((await startSession(observer, shop, shop.ownerEmployee, oldPin)).error?.code, "INVALID_PIN");
    assert.equal((await startSession(observer, shop, shop.ownerEmployee, newPin)).kind, "normal");
  });

  await t.test("bad PIN shape and rejected PIN reuse leave the code usable, while five wrong codes lock it", async () => {
    const shop = await fixture(observer);
    const request = await issue(service, shop);
    denied(await verifyOtp(service, shop.store, shop.ownerEmployee, request, { pin: "48291a" }), "A_REQUEST_INVALID");
    denied(await verifyOtp(service, shop.store, shop.ownerEmployee, request, { pin: oldPin }), "PIN_REUSE_NOT_ALLOWED");
    assert.deepEqual(await challengeState(observer, request.challengeId), { status: "active", failures: 0 });

    const wrong = digest("a wrong fixture OTP");
    const firstAttempt = timedId();
    denied(await verifyOtp(service, shop.store, shop.ownerEmployee, request,
      { attempt: firstAttempt, otpDigest: wrong, pin: oldPin }), "A_OTP_INVALID");
    denied(await verifyOtp(service, shop.store, shop.ownerEmployee, request,
      { attempt: firstAttempt, otpDigest: wrong }), "A_OTP_INVALID");
    assert.deepEqual(await challengeState(observer, request.challengeId), { status: "active", failures: 1 });
    for (let failure = 2; failure <= 5; failure += 1) {
      denied(await verifyOtp(service, shop.store, shop.ownerEmployee, request, { otpDigest: wrong }), "A_OTP_INVALID");
    }
    assert.deepEqual(await challengeState(observer, request.challengeId), { status: "locked", failures: 5 });
    denied(await verifyOtp(service, shop.store, shop.ownerEmployee, request), "A_OTP_ATTEMPTS_EXCEEDED");
    assert.deepEqual(await pinState(observer, shop.ownerEmployee, oldPin), { matches: true, required: false, revision: 1 });
    assert.equal(await auditCount(observer, shop.store), 0);
  });

  await t.test("rotation and recovery have independent issuance and reject each other's OTPs", async () => {
    const shop = await fixture(observer);
    const ownerSession = await addSession(observer, shop, shop.ownerEmployee);
    const rotation = otpRequest();
    const rotationReceipt = await value(service,
      "select public.owner_request_rotation_otp($1,$2,$3,$4,$5,$6,$7,$8) as value",
      [shop.store, ownerSession, storeName, rotation.requestId, rotation.ip, rotation.challengeId,
        rotation.otpDigest, rotation.encryptedOtp]);
    assert.equal(rotationReceipt.challengeRef, rotation.challengeId);
    assert.equal(rotationReceipt.dispatchNew, true);
    const recovery = await issue(service, shop, { ...otpRequest(), ip: rotation.ip });
    denied(await verifyOtp(service, shop.store, shop.ownerEmployee, rotation), "A_OTP_UNAVAILABLE");
    denied(await value(service, "select public.owner_verify_rotation_otp($1,$2,$3,$4,$5,$6,$7,1) as value",
      [shop.store, ownerSession, storeName, timedId(), recovery.challengeId, recovery.otpDigest, randomBytes(60)]),
    "A_OTP_UNAVAILABLE");
    assert.deepEqual(await challengeState(observer, rotation.challengeId), { status: "active", failures: 0 });
    assert.deepEqual(await challengeState(observer, recovery.challengeId), { status: "active", failures: 0 });
    assert.equal(await auditCount(observer, shop.store), 0);
  });
});
