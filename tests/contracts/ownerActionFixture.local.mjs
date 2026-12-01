import assert from "node:assert/strict";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { setTimeout as pause } from "node:timers/promises";
import pg from "pg";
import { makeOwnerHandler } from "../../supabase/functions/owner-provisioning/handler.ts";

const pinA = "684013";
const pinB = "394162";
const replacementPin = "418639";
const fixturePin = "111111";
const hash = input => createHash("sha256").update(input).digest();
const uuid7 = () => {
  const timestamp = Date.now().toString(16).padStart(12, "0");
  return `${timestamp.slice(0, 8)}-${timestamp.slice(8)}-7${randomUUID().slice(15)}`;
};
async function openFixture(dsn, databasePattern) {
  const target = dsn && new URL(dsn);
  if (!target || target.protocol !== "postgresql:" || target.hostname !== "127.0.0.1" || target.search || target.hash || !databasePattern.test(target.pathname)) {
    throw new Error("A dedicated loopback owner action fixture is required");
  }
  const db = new pg.Client({ connectionString: dsn, statement_timeout: 15_000 });
  await db.connect();
  return db;
}
async function one(db, sql, args = []) {
  return (await db.query(sql, args)).rows[0]?.value;
}

async function waitForVerificationLock(observer, service) {
  const deadline = Date.now()+2_000;
  while (Date.now()<deadline) {
    if (await one(observer,"select cardinality(pg_blocking_pids($1))>0 as value",[service.processID])) return;
    await pause(10);
  }
  assert.fail("Verification did not reach its lock wait");
}

async function createFixture(db, { demoOnly = false } = {}) {
  const fixture = { store: randomUUID(), oldAccount: randomUUID(), owner: randomUUID(),
    recipient: randomUUID(), seed: randomUUID() };
  fixture.email = `${fixture.oldAccount}@example.invalid`;
  fixture.emailB = `${randomUUID()}@example.invalid`;
  await db.query("begin");
  try {
    await db.query("insert into auth.users(id) values($1)", [fixture.store]);
    await db.query("insert into private.owner_accounts(id,canonical_email) values($1,$2)", [fixture.oldAccount, fixture.email]);
    await db.query(`insert into public.stores(id,store_no,name,owner_account_id,key_secret_encrypted,key_encryption_version)
      values($1,nextval('public.store_no_seq'),'Transfer contract',$2,decode('01','hex'),1)`, [fixture.store, fixture.oldAccount]);
    await db.query(`insert into public.employees(id,store_id,name,role,passcode_hash,permission_revision,seed_key)
      values($1,$2,'Chủ A','owner',extensions.crypt($3,extensions.gen_salt('bf',4)),1,null),
            ($4,$2,'Thu ngân mẫu','cashier',extensions.crypt($5,extensions.gen_salt('bf',4)),1,'demo.employee.demo-emp-cashier')`,
    [fixture.owner, fixture.store, pinA, fixture.seed, fixturePin]);
    if (!demoOnly) {
      await db.query(`insert into public.employees(id,store_id,name,role,passcode_hash,permission_revision)
        values($1,$2,'Người nhận B','cashier',extensions.crypt($3,extensions.gen_salt('bf',4)),1)`,
      [fixture.recipient, fixture.store, pinB]);
    }
    await db.query("commit");
    return fixture;
  } catch (error) {
    await db.query("rollback");
    throw error;
  }
}

async function authenticated(db, store, token, sql, args = []) {
  await db.query("begin");
  try {
    await db.query("set local role authenticated");
    await db.query("select set_config('request.jwt.claims',$1,true), set_config('request.headers',$2,true)",
      [JSON.stringify({ sub: store, role: "authenticated" }), JSON.stringify(token ? { "x-pos-employee-token": token } : {})]);
    const result = await one(db, sql, args);
    await db.query("commit");
    return result;
  } catch (error) {
    await db.query("rollback");
    throw error;
  }
}
const start = (db, store, employee, pin) =>
  authenticated(db, store, null, "select public.permission_start_session($1,$2) as value", [employee, pin]);

async function edgeFixture(service) {
  const hmac = () => crypto.subtle.generateKey({ name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
  const ingressKey = await hmac();
  const hmacKey = await hmac();
  const workerKey = await hmac();
  const otpEncryptionKey = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  const auth = new Map();
  const mail = [];
  const backlog = [];
  const sign = async (key, payload) => Buffer.from(await crypto.subtle.sign("HMAC", key, Buffer.from(payload))).toString("hex");
  const authConfig = { identifyStore: async token => auth.get(token) ?? null };
  const handler = makeOwnerHandler({
    async rpc(name, args = {}) {
      assert.match(name, /^owner_[a-z_]+$/);
      return one(service, `select public.${name}(${Object.keys(args).map((key, i) => `${key} => $${i+1}`).join(",")}) as value`,
        Object.values(args));
    },
    sendMail: async message => { mail.push(message); return "submitted"; },
    createAuth: async () => { throw new Error("Owner action must not create Auth users"); },
    transfer: authConfig, emailChange: authConfig, pinReset: authConfig, ingressKey, hmacKey, workerKey, otpEncryptionKey, storeEncryptionKey: null,
    clock: Date.now, schedule: work => backlog.push(work),
  });
  const ipForStore = new Map();
  async function post(fixture, token, action, fields = {}, { signIngress = true } = {}) {
    const jwt = `aud.${fixture.store}.sig`;
    auth.set(jwt, fixture.store);
    if (!ipForStore.has(fixture.store)) {
      const [a, b] = randomBytes(2);
      ipForStore.set(fixture.store, `198.19.${a}.${b}`);
    }
    const raw = JSON.stringify({ action, ...fields });
    const headers = { authorization: `Bearer ${jwt}`, ...(token ? { "x-pos-employee-token": token } : {}) };
    if (signIngress) {
      const time = String(Date.now());
      const ip = ipForStore.get(fixture.store);
      headers["x-pos-cafe-ip"] = ip;
      headers["x-pos-cafe-time"] = time;
      headers["x-pos-cafe-signature"] = await sign(ingressKey, `pos-cafe-otp-v1\n${time}\n${ip}\n${hash(raw).toString("hex")}`);
    }
    const result = await handler(new Request("https://fixture.invalid", { method: "POST", headers, body: raw }));
    return { status: result.status, body: await result.json() };
  }
  async function flush() {
    while (backlog.length) await backlog.shift()();
  }
  return { mail, post, flush };
}

function otp(mail, email) {
  const code = mail.findLast(item => item.to === email && item.subject === "POS Cafe - Ma xac nhan")
    ?.body.match(/\b[0-9]{6}\b/)?.[0];
  assert.match(code ?? "", /^[0-9]{6}$/);
  return code;
}


export { pinA, pinB, fixturePin, replacementPin, hash, uuid7, one, waitForVerificationLock, createFixture, authenticated, start, edgeFixture, otp, openFixture };
