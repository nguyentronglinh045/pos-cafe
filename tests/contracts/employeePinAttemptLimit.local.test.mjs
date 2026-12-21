// Employee PIN attempt limit PostgreSQL contract (add-employee-pin-attempt-limit, PINL-T04c/T04d).
// Run on an isolated loopback database named pos_cafe_t06_contract_pinl<suffix>:
//   1. point POS_CAFE_T06_TEST_DSN at the empty database and run tests/contracts/ownerProvisioning.setup.local.mjs;
//   2. apply supabase/candidate/owner-store-key-rotation.sql, owner-store-key-rotation-otp.sql,
//      owner-store-key-rotation-mail.sql, owner-store-key-forgot.sql, owner-store-key-forgot-receipt.sql and
//      owner-forgot-pin.sql, in this order. Do NOT apply employee-pin-attempt-limit.sql: this test applies it,
//      checks the guard block, applies and rolls back employee-pin-lock-holds.sql (DEC-PIN-14), and finishes by
//      running the rollback file, so the database ends where it started;
//   3. set POS_CAFE_PINL_TEST_DSN to the same database and run
//      `node --test tests/contracts/employeePinAttemptLimit.local.test.mjs`.
// The test replaces private.write_clock() with a per-connection clock for its run and restores it afterwards.
// Do not run other contract files against the same database at once.
import assert from "node:assert/strict";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";
import { test } from "node:test";
import pg from "pg";

const dsn = process.env.POS_CAFE_PINL_TEST_DSN;
const target = dsn && new URL(dsn);
if (!target || target.protocol !== "postgresql:" || target.hostname !== "127.0.0.1"
  || target.search || target.hash || !/^\/pos_cafe_t06_contract_pinl[a-z0-9]*$/.test(target.pathname)) {
  throw new Error("Set POS_CAFE_PINL_TEST_DSN to an isolated loopback PIN attempt limit contract database");
}

const readRepo = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const APPLY_SQL = readRepo("supabase/candidate/employee-pin-attempt-limit.sql");
const ROLLBACK_SQL = readRepo("supabase/candidate/employee-pin-attempt-limit-rollback.sql");
// DEC-PIN-14 (PINL-T13): applied after APPLY_SQL, rolled back before ROLLBACK_SQL.
const LOCK_HOLDS_SQL = readRepo("supabase/candidate/employee-pin-lock-holds.sql");
const LOCK_HOLDS_ROLLBACK_SQL = readRepo("supabase/candidate/employee-pin-lock-holds-rollback.sql");
const RESET_FN = "private.employee_pin_attempts_reset()";
const START_FN = "public.permission_start_session(uuid,text)";
const CHANGE_FN = "private.permission_pin_change(uuid,public.employees,jsonb,text,text,text,text)";
const HELPERS = [
  "private.pin_attempt_current(uuid,uuid,timestamptz)",
  "private.pin_invalid_failure(integer,text)",
  "private.pin_locked_failure(uuid,timestamptz,timestamptz)",
  "private.pin_attempt_failed(uuid,uuid,timestamptz,text)",
  "private.pin_attempt_clear(uuid,uuid)",
  "private.employee_pin_attempts_reset()",
];
const HELPER_CALLS = [
  "select private.pin_attempt_current($1,$2,now())",
  "select private.pin_invalid_failure(1,null)",
  "select private.pin_locked_failure($1,now(),now())",
  "select private.pin_attempt_failed($1,$2,now(),null)",
  "select private.pin_attempt_clear($1,$2)",
  "select private.employee_pin_attempts_reset()",
];

const T0 = Date.parse("2026-12-21T08:10:00.000Z");
const CLOCK = "pos_cafe.pinl_test_clock";
const LOCK_MS = 600_000;
const WRONG = "000000";
const PIN = { owner: "384729", manager1: "506113", manager2: "506227", cashierA: "111111", cashierB: "222222",
  cashierD: "406118", ownerB: "718204", cashierC: "333333" };
const LOCKED_MESSAGE = "Đăng nhập bằng PIN của nhân viên này đang tạm bị chặn.";
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/;

const open = async () => {
  const client = new pg.Client({ connectionString: dsn, connectionTimeoutMillis: 5_000 });
  await client.connect();
  return client;
};
const value = async (db, sql, args = []) => (await db.query(sql, args)).rows[0]?.value;
const sha256 = (text) => createHash("sha256").update(text).digest();
const md5 = (text) => createHash("md5").update(text).digest("hex");
const at = (db, offsetMs) => db.query("select set_config($1,$2,false)", [CLOCK, new Date(T0 + offsetMs).toISOString()]);
const freshToken = () => randomBytes(32).toString("base64url");
const codeOf = (payload) => payload?.error?.code ?? payload?.code;

// Body between the two $$ of a function definition, as PostgreSQL stores it in prosrc.
function functionBody(sql, head) {
  const start = sql.indexOf(head);
  assert.notEqual(start, -1, head);
  const first = sql.indexOf("$$", start) + 2;
  return sql.slice(first, sql.indexOf("$$", first));
}
const guardFingerprint = (sql, fn) => {
  const needle = `oid='${fn}'::regprocedure)) <> '`;
  const start = sql.indexOf(needle);
  assert.notEqual(start, -1, `guard fingerprint for ${fn}`);
  const fingerprint = sql.slice(start + needle.length, start + needle.length + 32);
  assert.match(fingerprint, /^[0-9a-f]{32}$/);
  return fingerprint;
};
const BASE_START = md5(functionBody(readRepo("supabase/candidate/owner-provisioning-suspension.sql"),
  "create or replace function public.permission_start_session("));
const BASE_CHANGE = md5(functionBody(readRepo("supabase/candidate/permission-identity.sql"),
  "create function private.permission_pin_change("));
const AFTER_START = md5(functionBody(APPLY_SQL, "create or replace function public.permission_start_session("));
const AFTER_CHANGE = md5(functionBody(APPLY_SQL, "create or replace function private.permission_pin_change("));
const BASE_RESET = md5(functionBody(APPLY_SQL, "create function private.employee_pin_attempts_reset("));
const AFTER_RESET = md5(functionBody(LOCK_HOLDS_SQL, "create or replace function private.employee_pin_attempts_reset("));
const resetFingerprint = (db) =>
  value(db, "select md5(prosrc) as value from pg_proc where oid=$1::regprocedure", [RESET_FN]);
const resetFunctionState = (db) => value(db, `select jsonb_build_object('definer',p.prosecdef,'config',p.proconfig,
    'execute',(select bool_or(has_function_privilege(r,p.oid,'execute')) from unnest(array['anon','authenticated','service_role']) r),
    'trigger',(select tgenabled from pg_trigger where tgname='employees_pin_attempts_reset' and tgrelid='public.employees'::regclass))
  as value from pg_proc p where p.oid=$1::regprocedure`, [RESET_FN]);
const RESET_FUNCTION_STATE = { definer: true, config: ["search_path=pg_catalog"], execute: false, trigger: "O" };

const fingerprints = (db) => value(db, `select jsonb_build_object(
    'start',(select md5(prosrc) from pg_proc where oid=$1::regprocedure),
    'change',(select md5(prosrc) from pg_proc where oid=$2::regprocedure)) as value`, [START_FN, CHANGE_FN]);
const installed = (db) => value(db, `select jsonb_build_object(
    'table',to_regclass('private.employee_pin_attempts') is not null,
    'trigger',exists(select 1 from pg_trigger where tgname='employees_pin_attempts_reset'),
    'helpers',(select count(*)::int from unnest($1::text[]) f where to_regprocedure(f) is not null)) as value`, [HELPERS]);
const NOT_INSTALLED = { table: false, trigger: false, helpers: 0 };

async function runFile(db, sql) {
  try {
    await db.query(sql);
  } catch (error) {
    await db.query("rollback");
    throw error;
  }
}

async function makeStore(db, { timezone = "Asia/Ho_Chi_Minh", employees }) {
  const store = randomUUID();
  const ownerAccount = randomUUID();
  const ids = Object.fromEntries(employees.map(({ key }) => [key, randomUUID()]));
  await db.query("begin");
  try {
    await db.query("insert into auth.users(id) values($1)", [store]);
    await db.query("insert into private.owner_accounts(id,canonical_email) values($1,$2)",
      [ownerAccount, `${ownerAccount}@invalid.test`]);
    await db.query(`insert into public.stores(id,store_no,name,owner_account_id,key_secret_encrypted,key_encryption_version)
      values($1,nextval('public.store_no_seq'),'Fixture PIN Limit',$2,'\\x01',1)`, [store, ownerAccount]);
    await db.query(`insert into private.initial_seed_workflows(workflow_id,store_id,requested,template_version,status,
      created_at,updated_at) values(gen_random_uuid(),$1,false,1,'skipped',now(),now())`, [store]);
    if (timezone !== null) {
      await db.query("insert into public.store_settings(store_id,timezone) values($1,$2)", [store, timezone]);
    }
    for (const employee of employees) {
      await db.query(`insert into public.employees(id,store_id,name,role,passcode_hash,is_active,pin_change_required,
          permission_overrides) values($1,$2,$3,$4,extensions.crypt($5,extensions.gen_salt('bf',4)),$6,$7,$8)`,
      [ids[employee.key], store, employee.name, employee.role, employee.pin, employee.active ?? true,
        employee.pinChangeRequired ?? false, employee.overrides ? JSON.stringify(employee.overrides) : null]);
    }
    await db.query("commit");
  } catch (error) {
    await db.query("rollback");
    throw error;
  }
  return { store, ownerAccount, ...ids };
}

// Store A: Chủ A, Quản lý A1 (no report.view), Quản lý A2 (no employee.manage), Thu ngân A, Thu ngân B
// (granted report.view, which A1 lacks), Thu ngân D (inactive).
const shopA = (db, { ownerPinChangeRequired = false, timezone } = {}) => makeStore(db, { timezone, employees: [
  { key: "owner", name: "Fixture Chủ A", role: "owner", pin: PIN.owner, pinChangeRequired: ownerPinChangeRequired },
  { key: "manager1", name: "Fixture Quản lý A1", role: "manager", pin: PIN.manager1,
    overrides: { grants: [], denies: ["report.view"] } },
  { key: "manager2", name: "Fixture Quản lý A2", role: "manager", pin: PIN.manager2,
    overrides: { grants: [], denies: ["employee.manage"] } },
  { key: "cashierA", name: "Fixture Thu ngân A", role: "cashier", pin: PIN.cashierA },
  { key: "cashierB", name: "Fixture Thu ngân B", role: "cashier", pin: PIN.cashierB,
    overrides: { grants: ["report.view"], denies: [] } },
  { key: "cashierD", name: "Fixture Thu ngân D", role: "cashier", pin: PIN.cashierD, active: false },
] });
const shopB = (db) => makeStore(db, { employees: [
  { key: "owner", name: "Fixture Chủ B", role: "owner", pin: PIN.ownerB },
  { key: "cashierC", name: "Fixture Thu ngân C", role: "cashier", pin: PIN.cashierC },
] });

async function addSession(db, shop, employee, { purpose = "normal", issuedMs = -3_600_000 } = {}) {
  const token = freshToken();
  const issued = new Date(T0 + issuedMs).toISOString();
  const ttl = purpose === "normal" ? "12 hours" : "5 minutes";
  await db.query(`insert into private.employee_sessions(token_hash,store_id,employee_id,issued_at,expires_at,purpose,
      employee_revision) select $1,$2,id,$4::timestamptz,$4::timestamptz+$5::interval,$6,permission_revision
    from public.employees where store_id=$2 and id=$3`, [sha256(token), shop.store, employee, issued, ttl, purpose]);
  return token;
}

async function setContext(db, { store, token, authSession, claims, role = "authenticated" }) {
  await db.query(`set local role ${role}`);
  const jwt = claims ?? { sub: store, role: "authenticated", session_id: authSession ?? randomUUID() };
  await db.query("select set_config('request.jwt.claims',$1,true), set_config('request.headers',$2,true)",
    [JSON.stringify(jwt), JSON.stringify(token ? { "x-pos-employee-token": token } : {})]);
}
async function rpc(db, sql, args, context) {
  await db.query("begin");
  try {
    await setContext(db, context);
    const result = await value(db, sql, args);
    await db.query("commit");
    return result;
  } catch (error) {
    await db.query("rollback");
    throw error;
  }
}
// Runs the call and keeps its transaction (and every lock it took) open until commit().
async function heldRpc(db, sql, args, context) {
  await db.query("begin");
  await setContext(db, context);
  const result = await value(db, sql, args);
  return { result, commit: () => db.query("commit") };
}

const START_SQL = "select public.permission_start_session($1,$2) as value";
const startSession = (db, shop, employee, pin, context = {}) =>
  rpc(db, START_SQL, [employee, pin], { store: shop.store, ...context });
const changeOwnPin = (db, shop, token, body) =>
  rpc(db, "select public.permission_change_own_pin($1::jsonb) as value", [JSON.stringify(body)], { store: shop.store, token });
const revisionOf = (db, employee) =>
  value(db, "select permission_revision::int as value from public.employees where id=$1", [employee]);
async function resetPinRequest(db, target, newPin, expectedRevision) {
  return { requestId: randomUUID(), targetId: target, newPin,
    expectedRevision: expectedRevision ?? await revisionOf(db, target) };
}
const RESET_SQL = "select public.permission_admin_reset_pin($1::jsonb) as value";
async function adminResetPin(db, shop, token, target, newPin, expectedRevision) {
  const body = await resetPinRequest(db, target, newPin, expectedRevision);
  return rpc(db, RESET_SQL, [JSON.stringify(body)], { store: shop.store, token });
}
async function selfPinBody(db, employee, currentPin, newPin, extra = {}) {
  return { requestId: randomUUID(), currentPin, newPin, expectedRevision: await revisionOf(db, employee), ...extra };
}
async function completeRequiredPinChange(db, shop, token, employee, newPin) {
  const body = { requestId: randomUUID(), expectedRevision: await revisionOf(db, employee), newPin };
  return rpc(db, "select public.permission_complete_required_pin_change($1::jsonb) as value",
    [JSON.stringify(body)], { store: shop.store, token });
}
async function recoverOwner(db, shop, newPin) {
  await db.query("begin");
  try {
    await db.query("set local role pos_owner_recovery");
    const result = await value(db, "select private.permission_recover_owner($1::jsonb) as value", [JSON.stringify({
      requestId: randomUUID(), storeId: shop.store, targetId: shop.owner, operatorRef: "fixture-operator",
      caseRef: "fixture-case", proofRef: "fixture-proof", newPin })]);
    await db.query("commit");
    return result;
  } catch (error) {
    await db.query("rollback");
    throw error;
  }
}

function timedId() {
  const stamp = Date.now().toString(16).padStart(12, "0");
  return `${stamp.slice(0, 8)}-${stamp.slice(8)}-7${randomUUID().slice(15)}`;
}
async function requestOwnerOtp(service, shop) {
  const [a, b] = randomBytes(2);
  const request = { challengeId: randomUUID(), otpDigest: sha256("fixture PIN limit OTP") };
  const receipt = await value(service, "select public.owner_request_pin_reset_otp($1,$2,$3,$4,$5,$6,$7) as value",
    [shop.store, shop.owner, timedId(), `198.19.${a}.${b}`, request.challengeId, request.otpDigest, randomBytes(34)]);
  assert.equal(receipt?.challengeRef, request.challengeId, JSON.stringify(receipt));
  return request;
}
const verifyOwnerOtp = (service, shop, request, newPin, otpDigest = request.otpDigest) =>
  value(service, "select public.owner_verify_pin_reset_otp($1,$2,$3,$4,$5,$6) as value",
    [shop.store, shop.owner, timedId(), request.challengeId, otpDigest, newPin]);

async function seedFailures(db, shop, employee, count, updatedMs = 0) {
  await db.query(`insert into private.employee_pin_attempts(store_id,employee_id,failed_count,locked_until,updated_at)
    values($1,$2,$3,null,$4)`, [shop.store, employee, count, new Date(T0 + updatedMs).toISOString()]);
}
async function seedLock(db, shop, employee, fromMs = 0) {
  await db.query(`insert into private.employee_pin_attempts(store_id,employee_id,failed_count,locked_until,updated_at)
    values($1,$2,10,$3::timestamptz+interval '600 seconds',$3)`, [shop.store, employee, new Date(T0 + fromMs).toISOString()]);
}
const attemptRow = (db, employee) => value(db, `select jsonb_build_object('failed',failed_count,
    'lockedUntil',(extract(epoch from locked_until)*1000)::float8,'updatedAt',(extract(epoch from updated_at)*1000)::float8)
    as value from private.employee_pin_attempts where employee_id=$1`, [employee]);
const sessionCount = (db, employee) =>
  value(db, "select count(*)::int as value from private.employee_sessions where employee_id=$1", [employee]);
const auditCount = (db, shop) =>
  value(db, "select count(*)::int as value from public.employee_admin_audit where store_id=$1", [shop.store]);
const requestCount = (db, shop) =>
  value(db, "select count(*)::int as value from private.employee_admin_requests where store_id=$1", [shop.store]);
const signals = (db, shop) => value(db,
  "select coalesce(jsonb_agg(to_jsonb(s) order by topic),'[]') as value from public.store_change_signals s where store_id=$1",
  [shop.store]);

let invalidPinBase;
let selfPinBase;
function expectInvalid(payload, failedAttempts, base = invalidPinBase) {
  assert.deepEqual(payload, { ...base, error: { ...base.error,
    details: { failedAttempts, remainingAttempts: 10 - failedAttempts } } });
}
function expectPlainInvalid(payload, base = invalidPinBase) {
  assert.deepEqual(payload, base);
}
function expectLocked(payload, lockedUntilMs, retryAfterSeconds, storeTimezone = "Asia/Ho_Chi_Minh") {
  assert.equal(payload?.ok, false, JSON.stringify(payload));
  assert.deepEqual(Object.keys(payload).sort(), ["error", "ok"]);
  assert.deepEqual(Object.keys(payload.error).sort(), ["code", "details", "message"]);
  assert.equal(payload.error.code, "EMPLOYEE_PIN_LOCKED");
  assert.equal(payload.error.message, LOCKED_MESSAGE);
  assert.deepEqual(Object.keys(payload.error.details).sort(), ["lockedUntil", "retryAfterSeconds", "storeTimezone"]);
  assert.match(payload.error.details.lockedUntil, ISO);
  assert.equal(Date.parse(payload.error.details.lockedUntil), lockedUntilMs);
  assert.equal(payload.error.details.retryAfterSeconds, retryAfterSeconds);
  assert.equal(payload.error.details.storeTimezone, storeTimezone);
}
function expectCode(payload, code) {
  assert.equal(payload?.ok, false, JSON.stringify(payload));
  assert.equal(codeOf(payload), code, JSON.stringify(payload));
}
async function waitBlocked(observer, client) {
  for (let i = 0; i < 250; i += 1) {
    const wait = await value(observer, "select wait_event_type as value from pg_stat_activity where pid=$1", [client.processID]);
    if (wait === "Lock") return;
    await delay(20);
  }
  throw new Error("second connection never waited for the first one's lock");
}

test("employee PIN attempt limit PostgreSQL contracts", async (t) => {
  const db = await open();
  const service = await open();
  const c1 = await open();
  const c2 = await open();
  const all = [db, service, c1, c2];
  assert.equal(await value(db, "select current_database() as value"), target.pathname.slice(1));
  assert.ok(await value(db, "select to_regclass('auth.sessions') is not null as value"),
    "Initialize the fixture with tests/contracts/ownerProvisioning.setup.local.mjs");
  assert.ok(await value(db, "select to_regclass('private.owner_pin_reset_challenges') is not null as value"),
    "Apply the Store Key candidates and owner-forgot-pin.sql first");
  assert.equal(await value(db, "select to_regclass('private.employee_pin_attempts') as value"), null,
    "Start from a database without employee-pin-attempt-limit.sql; this test applies and rolls it back");

  const originalClock = await value(db, "select pg_get_functiondef('private.write_clock()'::regprocedure) as value");
  await db.query(`create or replace function private.write_clock() returns timestamptz language sql volatile
    set search_path=pg_catalog as $$
    select coalesce(nullif(current_setting('${CLOCK}',true),'')::timestamptz, clock_timestamp()) $$`);
  t.after(async () => {
    await db.query(originalClock);
    await Promise.all(all.map((client) => client.end()));
  });
  await service.query("set role service_role");
  await Promise.all(all.map((client) => at(client, 0)));
  invalidPinBase = await value(db, "select private.permission_failure('INVALID_PIN') as value");
  selfPinBase = await value(db, "select private.permission_failure('INVALID_PIN','self_pin') as value");
  // Every case starts with no open transaction on the worker connections and every clock at T0.
  const step = (name, fn) => t.test(name, async () => {
    for (const client of [c1, c2]) await client.query("rollback");
    await Promise.all(all.map((client) => at(client, 0)));
    await fn();
  });
  assert.equal(invalidPinBase.error.details, null);
  assert.equal(selfPinBase.error.message, "PIN hiện tại không đúng.");

  await step("TC-PINL-28 (1): guard fingerprints match the candidate files", async () => {
    assert.equal(guardFingerprint(APPLY_SQL, START_FN), BASE_START);
    assert.equal(guardFingerprint(APPLY_SQL, CHANGE_FN), BASE_CHANGE);
    assert.equal(guardFingerprint(ROLLBACK_SQL, START_FN), AFTER_START);
    assert.equal(guardFingerprint(ROLLBACK_SQL, CHANGE_FN), AFTER_CHANGE);
    assert.deepEqual(await fingerprints(db), { start: BASE_START, change: BASE_CHANGE });
    // The rollback restores the bodies byte for byte from the base files.
    assert.equal(md5(functionBody(ROLLBACK_SQL, "create or replace function public.permission_start_session(")), BASE_START);
    assert.equal(md5(functionBody(ROLLBACK_SQL, "create or replace function private.permission_pin_change(")), BASE_CHANGE);
  });

  await step("TC-PINL-27 (1-3): an open legacy PIN path refuses the apply", async () => {
    const hadVerify = await value(db, "select to_regprocedure('public.verify_employee_pin(uuid,text)') is not null as value");
    const hadSeed = await value(db, "select exists(select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='seed_employee') as value");
    assert.equal(hadVerify, false);
    assert.equal(hadSeed, false);
    const scenarios = [
      { open: "grant execute on function public.start_employee_session(uuid,text) to authenticated",
        close: "revoke execute on function public.start_employee_session(uuid,text) from authenticated" },
      { open: `create function public.verify_employee_pin(p_employee_id uuid,p_pin text) returns boolean
          language sql stable as $$ select false $$;
          grant execute on function public.verify_employee_pin(uuid,text) to public`,
        close: "drop function public.verify_employee_pin(uuid,text)" },
      { open: "grant execute on function public.reset_employee_pin(uuid,text) to authenticated",
        close: "revoke execute on function public.reset_employee_pin(uuid,text) from authenticated" },
      // The harness has no public.employee_role type; the guard matches seed_employee by name only.
      { open: `create function public.seed_employee(p_employee_id uuid,p_name text,p_role text,p_pin text,p_seed_key text)
          returns jsonb language sql volatile as $$ select null::jsonb $$;
          grant execute on function public.seed_employee(uuid,text,text,text,text) to authenticated`,
        close: "drop function public.seed_employee(uuid,text,text,text,text)" },
    ];
    for (const scenario of scenarios) {
      await db.query(scenario.open);
      try {
        await assert.rejects(runFile(db, APPLY_SQL), /PINL_LEGACY_PIN_PATH_OPEN/);
        assert.deepEqual(await installed(db), NOT_INSTALLED);
        assert.deepEqual(await fingerprints(db), { start: BASE_START, change: BASE_CHANGE });
      } finally {
        await db.query(scenario.close);
      }
    }
  });

  await step("TC-PINL-28 (2): a drifted base function refuses the apply", async () => {
    for (const [fn, label] of [[START_FN, "public\\.permission_start_session"], [CHANGE_FN, "private\\.permission_pin_change"]]) {
      const original = await value(db, "select pg_get_functiondef($1::regprocedure) as value", [fn]);
      const drifted = original.replace(/\$function\$\s*$/, "-- drift\n$function$");
      assert.notEqual(drifted, original);
      await db.query(drifted);
      try {
        await assert.rejects(runFile(db, APPLY_SQL), new RegExp(`PINL_BASE_FUNCTION_DRIFT: ${label}`));
        assert.deepEqual(await installed(db), NOT_INSTALLED);
      } finally {
        await db.query(original);
      }
      assert.deepEqual(await fingerprints(db), { start: BASE_START, change: BASE_CHANGE });
    }
  });

  await step("TC-PINL-36 (1): the lock-holds file refuses before the base apply; its fingerprints match", async () => {
    assert.equal(guardFingerprint(LOCK_HOLDS_SQL, RESET_FN), BASE_RESET);
    assert.equal(guardFingerprint(LOCK_HOLDS_ROLLBACK_SQL, RESET_FN), AFTER_RESET);
    assert.equal(md5(functionBody(LOCK_HOLDS_ROLLBACK_SQL, "create or replace function private.employee_pin_attempts_reset(")),
      BASE_RESET);
    assert.notEqual(AFTER_RESET, BASE_RESET);
    await assert.rejects(runFile(db, LOCK_HOLDS_SQL), /PINL_NOT_APPLIED/);
    await assert.rejects(runFile(db, LOCK_HOLDS_ROLLBACK_SQL), /PINL_NOT_APPLIED/);
    assert.deepEqual(await installed(db), NOT_INSTALLED);
  });

  await step("TC-PINL-28 (3), TC-PINL-27 (4): apply succeeds once, then reports PINL_ALREADY_APPLIED", async () => {
    await runFile(db, APPLY_SQL);
    assert.deepEqual(await installed(db), { table: true, trigger: true, helpers: HELPERS.length });
    assert.deepEqual(await fingerprints(db), { start: AFTER_START, change: AFTER_CHANGE });
    assert.equal(await value(db, "select count(*)::int as value from private.employee_pin_attempts"), 0);
    await assert.rejects(runFile(db, APPLY_SQL), /PINL_ALREADY_APPLIED/);
    assert.deepEqual(await fingerprints(db), { start: AFTER_START, change: AFTER_CHANGE });
  });

  await step("catalog: RLS, columns, trigger and grants after the apply", async () => {
    const table = await value(db, `select jsonb_build_object('rls',relrowsecurity,
        'policies',(select count(*)::int from pg_policy where polrelid=c.oid),
        'columns',(select jsonb_agg(attname order by attnum) from pg_attribute where attrelid=c.oid and attnum>0 and not attisdropped),
        'publications',(select count(*)::int from pg_publication_rel where prrelid=c.oid)) as value
      from pg_class c where oid='private.employee_pin_attempts'::regclass`);
    assert.deepEqual(table, { rls: true, policies: 0, publications: 0,
      columns: ["store_id", "employee_id", "failed_count", "locked_until", "updated_at"] });
    assert.equal(await value(db, `select bool_or(has_table_privilege(r,'private.employee_pin_attempts',p)) as value
      from unnest(array['anon','authenticated','service_role']) r, unnest(array['select','insert','update','delete']) p`), false);
    assert.equal(await value(db, `select bool_or(has_function_privilege(r,f,'execute')) as value
      from unnest(array['anon','authenticated','service_role']) r, unnest($1::text[]) f`, [HELPERS]), false);
    assert.deepEqual(await value(db, `select jsonb_object_agg(r, has_function_privilege(r,$1,'execute')) as value
      from unnest(array['anon','authenticated','service_role']) r`, [START_FN]),
    { anon: false, authenticated: true, service_role: false });
    assert.deepEqual(await value(db, `select jsonb_object_agg(f, jsonb_build_object('definer',p.prosecdef,
        'config',p.proconfig)) as value from unnest($1::text[]) f join pg_proc p on p.oid=to_regprocedure(f)`, [HELPERS]),
    Object.fromEntries(HELPERS.map((fn) => [fn, { definer: fn === "private.employee_pin_attempts_reset()",
      config: ["search_path=pg_catalog"] }])));
    assert.equal(await value(db, `select tgenabled as value from pg_trigger
      where tgname='employees_pin_attempts_reset' and tgrelid='public.employees'::regclass`), "O");
  });

  await step("TC-PINL-01: the right PIN clears the count", async () => {
    const a = await shopA(db);
    for (let n = 1; n <= 3; n += 1) expectInvalid(await startSession(c1, a, a.cashierA, WRONG), n);
    const ok = await startSession(c1, a, a.cashierA, PIN.cashierA);
    assert.equal(ok.ok, true);
    assert.equal(ok.kind, "normal");
    assert.equal(await sessionCount(db, a.cashierA), 1);
    assert.equal(await attemptRow(db, a.cashierA), undefined);
    expectInvalid(await startSession(c1, a, a.cashierA, WRONG), 1);

    // The catalog check constraints keep cashier enabled, so (c) uses the one disabled role, kitchen.
    const c = await shopA(db);
    await db.query("update public.employees set role='kitchen' where id=$1", [c.cashierA]);
    await seedFailures(db, c, c.cashierA, 4);
    expectCode(await startSession(c1, c, c.cashierA, PIN.cashierA), "EMPLOYEE_ROLE_UNAVAILABLE");
    assert.equal(await sessionCount(db, c.cashierA), 0);
    assert.equal(await attemptRow(db, c.cashierA), undefined);
  });

  await step("TC-PINL-02, TC-PINL-19 (a): wrong PINs 1 to 9 return the exact count", async () => {
    const a = await shopA(db);
    const before = { audit: await auditCount(db, a), requests: await requestCount(db, a), signals: await signals(db, a) };
    for (let n = 1; n <= 9; n += 1) {
      await at(c1, n * 1000);
      const result = await startSession(c1, a, a.cashierA, WRONG);
      expectInvalid(result, n);
      assert.deepEqual(await attemptRow(db, a.cashierA), { failed: n, lockedUntil: null, updatedAt: T0 + n * 1000 });
      if (n === 5) assert.equal(result.error.details.remainingAttempts, 5);
      if (n === 6) assert.equal(result.error.details.remainingAttempts, 4);
    }
    assert.equal(await sessionCount(db, a.cashierA), 0);
    assert.deepEqual({ audit: await auditCount(db, a), requests: await requestCount(db, a), signals: await signals(db, a) },
      before);
    await at(c1, 0);
  });

  await step("TC-PINL-04, TC-PINL-19 (b): wrong PIN 10 locks for 600 seconds", async () => {
    const a = await shopA(db);
    await seedFailures(db, a, a.cashierA, 8);
    expectInvalid(await startSession(c1, a, a.cashierA, WRONG), 9);
    const locked = await startSession(c1, a, a.cashierA, WRONG);
    expectLocked(locked, T0 + LOCK_MS, 600);
    assert.deepEqual(await attemptRow(db, a.cashierA), { failed: 10, lockedUntil: T0 + LOCK_MS, updatedAt: T0 });
  });

  await step("TC-PINL-06: an expired lock allows ten more attempts", async () => {
    const a = await shopA(db);
    await seedLock(db, a, a.cashierA);
    await at(c1, LOCK_MS);
    expectInvalid(await startSession(c1, a, a.cashierA, WRONG), 1);
    assert.deepEqual(await attemptRow(db, a.cashierA), { failed: 1, lockedUntil: null, updatedAt: T0 + LOCK_MS });
    for (let n = 2; n <= 9; n += 1) expectInvalid(await startSession(c1, a, a.cashierA, WRONG), n);
    expectLocked(await startSession(c1, a, a.cashierA, WRONG), T0 + 2 * LOCK_MS, 600);
    await at(c1, 0);
  });

  await step("TC-PINL-11: a locked employee is refused even with the right PIN, without counting or extending", async () => {
    const a = await shopA(db);
    await seedLock(db, a, a.cashierA);
    const row = await attemptRow(db, a.cashierA);
    for (const [offset, pin, retry] of [[300_000, PIN.cashierA, 300], [400_000, WRONG, 200], [599_000, WRONG, 1]]) {
      await at(c1, offset);
      expectLocked(await startSession(c1, a, a.cashierA, pin), T0 + LOCK_MS, retry);
    }
    assert.deepEqual(await attemptRow(db, a.cashierA), row);
    assert.equal(await sessionCount(db, a.cashierA), 0);
    await at(c1, 0);
  });

  await step("TC-PINL-19 (c): lock boundary on the server clock", async () => {
    const a = await shopA(db);
    await seedLock(db, a, a.cashierA);
    for (const [offset, retry] of [[1, 600], [599_001, 1], [599_999, 1]]) {
      await at(c1, offset);
      expectLocked(await startSession(c1, a, a.cashierA, WRONG), T0 + LOCK_MS, retry);
    }
    await at(c1, LOCK_MS);
    expectInvalid(await startSession(c1, a, a.cashierA, WRONG), 1);
    const b = await shopA(db);
    await seedLock(db, b, b.cashierA);
    await at(c1, LOCK_MS + 1);
    expectInvalid(await startSession(c1, b, b.cashierA, WRONG), 1);
    await at(c1, 0);
  });

  await step("TC-PINL-12: branches that never compare the PIN do not count", async () => {
    const a = await shopA(db);
    const b = await shopB(db);
    await seedFailures(db, a, a.cashierA, 3);
    const row = await attemptRow(db, a.cashierA);
    for (const pin of [null, "", "12345", "1234567", "12345a", "１２３４５６"]) {
      expectPlainInvalid(await startSession(c1, a, a.cashierA, pin));
    }
    expectPlainInvalid(await startSession(c1, a, randomUUID(), WRONG));
    expectPlainInvalid(await startSession(c1, a, a.cashierD, WRONG));
    expectPlainInvalid(await startSession(c1, b, a.cashierA, WRONG));
    await db.query("update public.stores set status='suspended' where id=$1", [a.store]);
    try {
      expectCode(await startSession(c1, a, a.cashierA, WRONG), "STORE_SUSPENDED");
    } finally {
      await db.query("update public.stores set status='active' where id=$1", [a.store]);
    }
    expectCode(await startSession(c1, a, a.cashierA, WRONG, { claims: { role: "authenticated" } }), "AUTH_REQUIRED");
    assert.deepEqual(await attemptRow(db, a.cashierA), row);
    assert.equal(await value(db, `select count(*)::int as value from private.employee_pin_attempts
      where employee_id=$1 or store_id=$2`, [a.cashierD, b.store]), 0);

    const manager = await addSession(db, a, a.manager1);
    for (const isActive of [false, true]) {
      const body = { requestId: randomUUID(), targetId: a.cashierA, expectedRevision: await revisionOf(db, a.cashierA),
        patch: { isActive } };
      const result = await rpc(c1, "select public.permission_admin_update($1::jsonb) as value", [JSON.stringify(body)],
        { store: a.store, token: manager });
      assert.equal(result.ok, true, JSON.stringify(result));
      assert.deepEqual(await attemptRow(db, a.cashierA), row);
    }
    expectInvalid(await startSession(c1, a, a.cashierA, WRONG), 4);

    const h = await shopA(db);
    await seedLock(db, h, h.cashierA);
    const locked = await attemptRow(db, h.cashierA);
    expectPlainInvalid(await startSession(c1, h, h.cashierA, "12345"));
    assert.deepEqual(await attemptRow(db, h.cashierA), locked);
  });

  await step("TC-PINL-13: own PIN change shares the count, locks at 10 and refuses while locked", async () => {
    const a = await shopA(db);
    await seedFailures(db, a, a.owner, 8);
    const token = await addSession(db, a, a.owner);
    const audit = await auditCount(db, a);
    const r1 = await selfPinBody(db, a.owner, WRONG, "927416");
    const requests = await requestCount(db, a);
    const first = await changeOwnPin(c1, a, token, r1);
    expectInvalid(first, 9, selfPinBase);
    assert.equal(await auditCount(db, a), audit + 1);
    assert.equal(await requestCount(db, a), requests + 1);
    assert.deepEqual(await value(db, `select terminal_outcome as value from private.employee_admin_requests
      where store_id=$1 and request_id=$2`, [a.store, r1.requestId]), first);
    const r2 = await selfPinBody(db, a.owner, WRONG, "927416");
    const locked = await changeOwnPin(c1, a, token, r2);
    expectLocked(locked, T0 + LOCK_MS, 600);
    assert.equal(await auditCount(db, a), audit + 2);
    assert.deepEqual(await value(db, `select jsonb_agg(jsonb_build_object('outcome',outcome,'reason',reason) order by occurred_at)
      as value from public.employee_admin_audit where store_id=$1 and kind='self_pin'`, [a.store]),
    [{ outcome: "denied", reason: "INVALID_PIN" }, { outcome: "denied", reason: "INVALID_PIN" }]);
    assert.deepEqual(await value(db, `select terminal_outcome as value from private.employee_admin_requests
      where store_id=$1 and request_id=$2`, [a.store, r2.requestId]), locked);

    await at(c1, 300_000);
    const r3 = await selfPinBody(db, a.owner, PIN.owner, "927416");
    expectLocked(await changeOwnPin(c1, a, token, r3), T0 + LOCK_MS, 300);
    assert.equal(await auditCount(db, a), audit + 2);
    assert.equal(await value(db, `select count(*)::int as value from private.employee_admin_requests
      where store_id=$1 and request_id=$2`, [a.store, r3.requestId]), 0);
    assert.equal(await value(db, "select passcode_hash=extensions.crypt($2,passcode_hash) as value from public.employees where id=$1",
      [a.owner, PIN.owner]), true);
    expectLocked(await startSession(c1, a, a.owner, PIN.owner), T0 + LOCK_MS, 300);
    const authority = await rpc(c1, "select public.permission_get_authority() as value", [], { store: a.store, token });
    assert.equal(authority.ok, true, JSON.stringify(authority));
    await at(c1, 0);
  });

  await step("TC-PINL-14: own PIN change branches before the PIN compare do not count", async () => {
    const a = await shopA(db);
    await seedFailures(db, a, a.owner, 3);
    const token = await addSession(db, a, a.owner);
    const cashier = await addSession(db, a, a.cashierA);
    expectCode(await changeOwnPin(c1, a, token, await selfPinBody(db, a.owner, "12a456", "927416")), "INVALID_EMPLOYEE_REQUEST");
    const stale = await selfPinBody(db, a.owner, WRONG, "927416");
    stale.expectedRevision += 1;
    expectCode(await changeOwnPin(c1, a, token, stale), "EMPLOYEE_VERSION_CONFLICT");
    expectCode(await changeOwnPin(c1, a, cashier, await selfPinBody(db, a.cashierA, WRONG, "927416")), "FORBIDDEN");
    const r1 = await selfPinBody(db, a.owner, WRONG, "927416");
    const first = await changeOwnPin(c1, a, token, r1);
    expectInvalid(first, 4, selfPinBase);
    assert.deepEqual(await changeOwnPin(c1, a, token, r1), first);
    expectCode(await changeOwnPin(c1, a, token, { ...r1, newPin: "927417" }), "ADMIN_REQUEST_REUSED");
    expectCode(await changeOwnPin(c1, a, null, await selfPinBody(db, a.owner, WRONG, "927416")), "EMPLOYEE_SESSION_REQUIRED");
    assert.equal((await attemptRow(db, a.owner)).failed, 4);
  });

  await step("own PIN change after an expired lock counts from 1 again", async () => {
    const a = await shopA(db);
    await seedLock(db, a, a.owner);
    const token = await addSession(db, a, a.owner);
    await at(c1, LOCK_MS);
    expectInvalid(await changeOwnPin(c1, a, token, await selfPinBody(db, a.owner, WRONG, "927416")), 1, selfPinBase);
    assert.deepEqual(await attemptRow(db, a.owner), { failed: 1, lockedUntil: null, updatedAt: T0 + LOCK_MS });
  });

  await step("TC-PINL-07: own PIN change with the right current PIN clears the count", async () => {
    for (const [newPin, outcome, credentialChanged] of [["927416", "applied", true], [PIN.owner, "noop", false]]) {
      const a = await shopA(db);
      await seedFailures(db, a, a.owner, 4);
      const token = await addSession(db, a, a.owner);
      const result = await changeOwnPin(c1, a, token, await selfPinBody(db, a.owner, PIN.owner, newPin));
      assert.equal(result.ok, true, JSON.stringify(result));
      assert.equal(result.outcome, outcome);
      assert.equal(result.data.credentialChanged, credentialChanged);
      assert.equal(await attemptRow(db, a.owner), undefined);
    }
  });

  // (b) to (e): every owner path lifts the lock, under the base file and after employee-pin-lock-holds.sql.
  const ownerPathsLiftLock = async () => {
    const forgot = await shopA(db);
    await seedLock(db, forgot, forgot.owner);
    const otp = await requestOwnerOtp(service, forgot);
    assert.deepEqual(await verifyOwnerOtp(service, forgot, otp, "555555"), { ok: true });
    assert.equal(await attemptRow(db, forgot.owner), undefined);
    assert.equal((await startSession(c1, forgot, forgot.owner, "555555")).kind, "normal");

    for (const newPin of ["666666", PIN.owner]) {
      const recover = await shopA(db);
      await seedLock(db, recover, recover.owner);
      const result = await recoverOwner(db, recover, newPin);
      assert.equal(result.outcome, "applied", JSON.stringify(result));
      assert.equal(result.data.credentialChanged, newPin !== PIN.owner);
      assert.equal(await attemptRow(db, recover.owner), undefined);
      assert.equal((await startSession(c1, recover, recover.owner, newPin)).kind, "required_pin_change");
    }

    const required = await shopA(db, { ownerPinChangeRequired: true });
    await at(c1, 60_000);
    const requiredToken = await addSession(db, required, required.owner, { purpose: "required_pin_change", issuedMs: 60_000 });
    await seedLock(db, required, required.owner, 60_000);
    await at(c1, 120_000);
    const completed = await completeRequiredPinChange(c1, required, requiredToken, required.owner, "777777");
    assert.equal(completed.ok, true, JSON.stringify(completed));
    assert.equal(await attemptRow(db, required.owner), undefined);
    await at(c1, 130_000);
    assert.equal((await startSession(c1, required, required.owner, "777777")).kind, "normal");
    await at(c1, 0);
  };

  await step("TC-PINL-08 under the base file: setting a new PIN clears the lock", async () => {
    const reset = await shopA(db);
    await seedLock(db, reset, reset.cashierA);
    await at(c1, 120_000);
    const manager = await addSession(db, reset, reset.manager1);
    const applied = await adminResetPin(c1, reset, manager, reset.cashierA, "444444");
    assert.equal(applied.outcome, "applied", JSON.stringify(applied));
    assert.equal(await attemptRow(db, reset.cashierA), undefined);
    await at(c1, 130_000);
    assert.equal((await startSession(c1, reset, reset.cashierA, "444444")).kind, "normal");
    await at(c1, 0);
    await ownerPathsLiftLock();
  });

  await step("TC-PINL-36 (2, 3): a drifted trigger body refuses the lock-holds file; the apply succeeds once", async () => {
    assert.equal(await resetFingerprint(db), BASE_RESET);
    const original = await value(db, "select pg_get_functiondef($1::regprocedure) as value", [RESET_FN]);
    await db.query(`create or replace function private.employee_pin_attempts_reset() returns trigger
      language plpgsql volatile security definer set search_path=pg_catalog as $$
      begin -- drifted fixture body
       delete from private.employee_pin_attempts where store_id=new.store_id and employee_id=new.id;
       return null;
      end $$`);
    const drifted = await resetFingerprint(db);
    await assert.rejects(runFile(db, LOCK_HOLDS_SQL), /PINL_LOCK_HOLDS_DRIFT/);
    assert.equal(await resetFingerprint(db), drifted);
    await db.query(original);
    assert.equal(await resetFingerprint(db), BASE_RESET);

    await runFile(db, LOCK_HOLDS_SQL);
    assert.equal(await resetFingerprint(db), AFTER_RESET);
    assert.deepEqual(await resetFunctionState(db), RESET_FUNCTION_STATE);
    assert.deepEqual(await fingerprints(db), { start: AFTER_START, change: AFTER_CHANGE });
    await assert.rejects(runFile(db, LOCK_HOLDS_SQL), /PINL_LOCK_HOLDS_DRIFT/);
    assert.equal(await resetFingerprint(db), AFTER_RESET);
  });

  await step("TC-PINL-08 (DEC-PIN-14): an admin reset keeps an active lock; owner paths still lift it", async () => {
    const a = await shopA(db);
    await seedLock(db, a, a.cashierA);
    const locked = await attemptRow(db, a.cashierA);
    await at(c1, 120_000);
    const manager = await addSession(db, a, a.manager1);
    const applied = await adminResetPin(c1, a, manager, a.cashierA, "444444");
    assert.equal(applied.outcome, "applied", JSON.stringify(applied));
    assert.deepEqual(await attemptRow(db, a.cashierA), locked);
    await at(c1, 130_000);
    expectLocked(await startSession(c1, a, a.cashierA, "444444"), T0 + LOCK_MS, 470);
    assert.deepEqual(await attemptRow(db, a.cashierA), locked);
    await at(c1, 601_000);
    assert.equal((await startSession(c1, a, a.cashierA, "444444")).kind, "normal");
    assert.equal(await attemptRow(db, a.cashierA), undefined);

    const f = await shopA(db);
    await seedFailures(db, f, f.cashierA, 4);
    await at(c1, 120_000);
    const managerF = await addSession(db, f, f.manager1);
    const appliedF = await adminResetPin(c1, f, managerF, f.cashierA, "444444");
    assert.equal(appliedF.outcome, "applied", JSON.stringify(appliedF));
    assert.equal(await attemptRow(db, f.cashierA), undefined);
    await at(c1, 130_000);
    assert.equal((await startSession(c1, f, f.cashierA, "444444")).kind, "normal");

    // A lock that has ended but whose row is still there: the reset keeps the row, the next login removes it.
    const e = await shopA(db);
    await seedLock(db, e, e.cashierA);
    const ended = await attemptRow(db, e.cashierA);
    await at(c1, 700_000);
    const managerE = await addSession(db, e, e.manager1);
    const appliedE = await adminResetPin(c1, e, managerE, e.cashierA, "444444");
    assert.equal(appliedE.outcome, "applied", JSON.stringify(appliedE));
    assert.deepEqual(await attemptRow(db, e.cashierA), ended);
    await at(c1, 710_000);
    assert.equal((await startSession(c1, e, e.cashierA, "444444")).kind, "normal");
    assert.equal(await attemptRow(db, e.cashierA), undefined);
    await at(c1, 0);
    await ownerPathsLiftLock();
  });

  await step("TC-PINL-15: refused or noop reset paths keep the lock", async () => {
    const a = await shopA(db);
    await seedLock(db, a, a.cashierA);
    await seedLock(db, a, a.owner);
    await seedLock(db, a, a.cashierB);
    await at(c1, 60_000);
    const manager1 = await addSession(db, a, a.manager1);
    const manager2 = await addSession(db, a, a.manager2);
    const rows = async () => ({ a: await attemptRow(db, a.cashierA), owner: await attemptRow(db, a.owner),
      b: await attemptRow(db, a.cashierB) });
    const before = await rows();
    const stillLocked = async (employee, pin) => {
      assert.deepEqual(await rows(), before);
      expectLocked(await startSession(c1, a, employee, pin), T0 + LOCK_MS, 540);
    };

    assert.equal((await adminResetPin(c1, a, manager1, a.cashierA, PIN.cashierA)).outcome, "noop");
    await stillLocked(a.cashierA, PIN.cashierA);
    expectCode(await adminResetPin(c1, a, manager2, a.cashierA, "444444"), "FORBIDDEN");
    await stillLocked(a.cashierA, PIN.cashierA);
    expectCode(await adminResetPin(c1, a, manager1, a.cashierA, "444444", (await revisionOf(db, a.cashierA)) + 1),
      "EMPLOYEE_VERSION_CONFLICT");
    await stillLocked(a.cashierA, PIN.cashierA);

    const otp = await requestOwnerOtp(service, a);
    expectCode(await verifyOwnerOtp(service, a, otp, "555555", sha256("wrong fixture OTP")), "A_OTP_INVALID");
    await stillLocked(a.owner, PIN.owner);
    expectCode(await verifyOwnerOtp(service, a, otp, PIN.owner), "PIN_REUSE_NOT_ALLOWED");
    await stillLocked(a.owner, PIN.owner);
    await db.query(`with c as (select clock_timestamp()-interval '601 seconds' as issued)
      update private.otp_challenges set issued_at=c.issued,expires_at=c.issued+interval '10 minutes' from c where id=$1`,
    [otp.challengeId]);
    expectCode(await verifyOwnerOtp(service, a, otp, "555555"), "A_OTP_EXPIRED");
    await stillLocked(a.owner, PIN.owner);
    await db.query(`with c as (select clock_timestamp() as issued)
      update private.otp_challenges set issued_at=c.issued,expires_at=c.issued+interval '10 minutes',status='locked',
      failed_attempts=5 from c where id=$1`, [otp.challengeId]);
    expectCode(await verifyOwnerOtp(service, a, otp, "555555"), "A_OTP_ATTEMPTS_EXCEEDED");
    await stillLocked(a.owner, PIN.owner);

    expectCode(await adminResetPin(c1, a, manager1, a.owner, "444444"), "OWNER_PROTECTED");
    await stillLocked(a.owner, PIN.owner);
    expectCode(await adminResetPin(c1, a, manager1, a.cashierB, "444444"), "PERMISSION_CEILING_EXCEEDED");
    await stillLocked(a.cashierB, PIN.cashierB);

    const f = await shopA(db, { ownerPinChangeRequired: true });
    await at(c1, 30_000);
    const requiredToken = await addSession(db, f, f.owner, { purpose: "required_pin_change", issuedMs: 30_000 });
    await seedLock(db, f, f.owner, 0);
    await at(c1, 60_000);
    const locked = await attemptRow(db, f.owner);
    expectCode(await completeRequiredPinChange(c1, f, requiredToken, f.owner, PIN.owner), "PIN_REUSE_NOT_ALLOWED");
    assert.deepEqual(await attemptRow(db, f.owner), locked);
    expectLocked(await startSession(c1, f, f.owner, PIN.owner), T0 + LOCK_MS, 540);
    await at(c1, 0);
  });

  await step("TC-PINL-23 (a): two parallel wrong PINs count 5 and 6", async () => {
    const a = await shopA(db);
    await seedFailures(db, a, a.cashierA, 4);
    const first = await heldRpc(c1, START_SQL, [a.cashierA, WRONG], { store: a.store });
    const second = rpc(c2, START_SQL, [a.cashierA, WRONG], { store: a.store });
    await waitBlocked(db, c2);
    await first.commit();
    expectInvalid(first.result, 5);
    expectInvalid(await second, 6);
    assert.equal((await attemptRow(db, a.cashierA)).failed, 6);
  });

  await step("TC-PINL-23 (b): two parallel tenth attempts share one lock", async () => {
    const a = await shopA(db);
    await seedFailures(db, a, a.cashierA, 9);
    const first = await heldRpc(c1, START_SQL, [a.cashierA, WRONG], { store: a.store });
    const second = rpc(c2, START_SQL, [a.cashierA, WRONG], { store: a.store });
    await waitBlocked(db, c2);
    await first.commit();
    expectLocked(first.result, T0 + LOCK_MS, 600);
    const late = await second;
    expectLocked(late, T0 + LOCK_MS, 600);
    assert.equal(late.error.details.lockedUntil, first.result.error.details.lockedUntil);
    assert.equal((await attemptRow(db, a.cashierA)).lockedUntil, T0 + LOCK_MS);
  });

  await step("TC-PINL-23 (c): the right PIN right after the locking attempt is refused", async () => {
    const a = await shopA(db);
    await seedFailures(db, a, a.cashierA, 9);
    const first = await heldRpc(c1, START_SQL, [a.cashierA, WRONG], { store: a.store });
    const second = rpc(c2, START_SQL, [a.cashierA, PIN.cashierA], { store: a.store });
    await waitBlocked(db, c2);
    await first.commit();
    expectLocked(await second, T0 + LOCK_MS, 600);
    assert.equal(await sessionCount(db, a.cashierA), 0);
  });

  await step("TC-PINL-23 (d): a wrong PIN racing an admin reset never leaves a stale count", async () => {
    const wrongFirst = await shopA(db);
    await seedFailures(db, wrongFirst, wrongFirst.cashierA, 4);
    const manager = await addSession(db, wrongFirst, wrongFirst.manager1);
    const reset = JSON.stringify(await resetPinRequest(db, wrongFirst.cashierA, "444444"));
    const held = await heldRpc(c1, START_SQL, [wrongFirst.cashierA, WRONG], { store: wrongFirst.store });
    const pendingReset = rpc(c2, RESET_SQL, [reset], { store: wrongFirst.store, token: manager });
    await waitBlocked(db, c2);
    await held.commit();
    expectInvalid(held.result, 5);
    assert.equal((await pendingReset).outcome, "applied");
    assert.equal(await attemptRow(db, wrongFirst.cashierA), undefined);

    const resetFirst = await shopA(db);
    await seedFailures(db, resetFirst, resetFirst.cashierA, 4);
    const manager2 = await addSession(db, resetFirst, resetFirst.manager1);
    const reset2 = JSON.stringify(await resetPinRequest(db, resetFirst.cashierA, "444444"));
    const heldReset = await heldRpc(c1, RESET_SQL, [reset2], { store: resetFirst.store, token: manager2 });
    const pendingWrong = rpc(c2, START_SQL, [resetFirst.cashierA, WRONG], { store: resetFirst.store });
    await waitBlocked(db, c2);
    await heldReset.commit();
    assert.equal(heldReset.result.outcome, "applied");
    expectInvalid(await pendingWrong, 1);
    assert.equal((await attemptRow(db, resetFirst.cashierA)).failed, 1);
  });

  await step("TC-PINL-23 (e): the locking tenth wrong PIN racing an admin reset (DEC-PIN-14)", async () => {
    const wrongFirst = await shopA(db);
    await seedFailures(db, wrongFirst, wrongFirst.cashierA, 9);
    const manager = await addSession(db, wrongFirst, wrongFirst.manager1);
    const reset = JSON.stringify(await resetPinRequest(db, wrongFirst.cashierA, "444444"));
    const held = await heldRpc(c1, START_SQL, [wrongFirst.cashierA, WRONG], { store: wrongFirst.store });
    const pendingReset = rpc(c2, RESET_SQL, [reset], { store: wrongFirst.store, token: manager });
    await waitBlocked(db, c2);
    await held.commit();
    expectLocked(held.result, T0 + LOCK_MS, 600);
    const locked = await attemptRow(db, wrongFirst.cashierA);
    assert.equal((await pendingReset).outcome, "applied");
    assert.deepEqual(await attemptRow(db, wrongFirst.cashierA), locked);
    assert.equal(locked.failed, 10);
    assert.equal(locked.lockedUntil, T0 + LOCK_MS);

    const resetFirst = await shopA(db);
    await seedFailures(db, resetFirst, resetFirst.cashierA, 9);
    const manager2 = await addSession(db, resetFirst, resetFirst.manager1);
    const reset2 = JSON.stringify(await resetPinRequest(db, resetFirst.cashierA, "444444"));
    const heldReset = await heldRpc(c1, RESET_SQL, [reset2], { store: resetFirst.store, token: manager2 });
    const pendingWrong = rpc(c2, START_SQL, [resetFirst.cashierA, WRONG], { store: resetFirst.store });
    await waitBlocked(db, c2);
    await heldReset.commit();
    assert.equal(heldReset.result.outcome, "applied");
    expectInvalid(await pendingWrong, 1);
    assert.equal((await attemptRow(db, resetFirst.cashierA)).failed, 1);
  });

  await step("TC-PINL-24: client roles cannot reach the table or the helpers", async () => {
    const a = await shopA(db);
    await seedFailures(db, a, a.cashierA, 2);
    const before = await value(db, "select count(*)::int as value from private.employee_pin_attempts");
    const statements = [
      ["select * from private.employee_pin_attempts", []],
      ["insert into private.employee_pin_attempts values($1,$2,1,null,now())", [a.store, a.cashierB]],
      ["update private.employee_pin_attempts set failed_count=1", []],
      ["delete from private.employee_pin_attempts", []],
      ...HELPER_CALLS.map((sql) => [sql, sql.includes("$2") ? [a.store, a.cashierA] : sql.includes("$1") ? [a.store] : []]),
    ];
    for (const role of ["anon", "authenticated", "service_role"]) {
      await c1.query("begin");
      try {
        await c1.query(`set local role ${role}`);
        for (const [sql, args] of statements) {
          await c1.query("savepoint s");
          await assert.rejects(c1.query(sql, args), { code: "42501" }, `${role}: ${sql}`);
          await c1.query("rollback to savepoint s");
        }
      } finally {
        await c1.query("rollback");
      }
    }
    assert.equal(await value(db, "select count(*)::int as value from private.employee_pin_attempts"), before);
  });

  await step("TC-PINL-25: read paths never expose the count", async () => {
    const a = await shopA(db);
    await seedLock(db, a, a.cashierA);
    await seedFailures(db, a, a.owner, 7);
    const manager = await addSession(db, a, a.manager1);
    const owner = await addSession(db, a, a.owner);
    const roster = await rpc(c1, "select public.permission_list_roster() as value", [], { store: a.store });
    assert.equal(roster.ok, true);
    assert.ok(roster.data.every((entry) => JSON.stringify(Object.keys(entry).sort()) === '["id","name"]'));
    const reads = [
      await rpc(c1, "select public.permission_admin_list() as value", [], { store: a.store, token: manager }),
      await rpc(c1, "select public.permission_admin_get($1) as value", [a.cashierA], { store: a.store, token: manager }),
      await rpc(c1, "select public.permission_admin_audit('{}'::jsonb) as value", [], { store: a.store, token: owner }),
    ];
    const lockedIso = new Date(T0 + LOCK_MS).toISOString().slice(0, 16);
    for (const read of [roster, ...reads]) {
      assert.equal(read.ok, true, JSON.stringify(read));
      const text = JSON.stringify(read);
      assert.doesNotMatch(text, /failed|attempt|locked/i);
      assert.ok(!text.includes(lockedIso));
    }
    const beforeSignals = await signals(db, a);
    const beforeAudit = await auditCount(db, a);
    for (let n = 1; n <= 9; n += 1) expectInvalid(await startSession(c1, a, a.cashierB, WRONG), n);
    expectLocked(await startSession(c1, a, a.cashierB, WRONG), T0 + LOCK_MS, 600);
    assert.deepEqual(await signals(db, a), beforeSignals);
    assert.equal(await auditCount(db, a), beforeAudit);
  });

  await step("TC-PINL-26 (a, b): a new Auth session of the same store keeps the count", async () => {
    const a = await shopA(db);
    const s1 = randomUUID();
    const s2 = randomUUID();
    for (let n = 1; n <= 9; n += 1) expectInvalid(await startSession(c1, a, a.cashierA, WRONG, { authSession: s1 }), n);
    expectLocked(await startSession(c1, a, a.cashierA, WRONG, { authSession: s1 }), T0 + LOCK_MS, 600);
    expectLocked(await startSession(c1, a, a.cashierA, PIN.cashierA, { authSession: s2 }), T0 + LOCK_MS, 600);
    for (let n = 1; n <= 7; n += 1) expectInvalid(await startSession(c1, a, a.cashierB, WRONG, { authSession: s1 }), n);
    expectInvalid(await startSession(c1, a, a.cashierB, WRONG, { authSession: s2 }), 8);
  });

  await step("TC-PINL-29: counts stay inside their store and employee", async () => {
    const a = await shopA(db);
    const b = await shopB(db);
    await seedLock(db, a, a.cashierA);
    const row = await attemptRow(db, a.cashierA);
    assert.equal((await startSession(c1, a, a.cashierB, PIN.cashierB)).ok, true);
    expectInvalid(await startSession(c1, b, b.cashierC, WRONG), 1);
    assert.equal((await startSession(c1, b, b.cashierC, PIN.cashierC)).ok, true);
    expectPlainInvalid(await startSession(c1, b, a.cashierA, PIN.cashierA));
    assert.deepEqual(await attemptRow(db, a.cashierA), row);
  });

  await step("TC-PINL-30: an open session stays usable while the employee is locked", async () => {
    const a = await shopA(db);
    const token = await addSession(db, a, a.cashierA, { issuedMs: -60_000 });
    const session = () => value(db, `select jsonb_build_object('revoked',revoked_at,'expires',expires_at) as value
      from private.employee_sessions where token_hash=$1`, [sha256(token)]);
    const before = await session();
    for (let n = 1; n <= 9; n += 1) expectInvalid(await startSession(c1, a, a.cashierA, WRONG, { authSession: randomUUID() }), n);
    expectLocked(await startSession(c1, a, a.cashierA, WRONG), T0 + LOCK_MS, 600);
    for (const fn of ["permission_get_authority", "permission_get_revision"]) {
      const result = await rpc(c1, `select public.${fn}() as value`, [], { store: a.store, token });
      assert.equal(result.ok, true, `${fn}: ${JSON.stringify(result)}`);
    }
    assert.deepEqual(await session(), before);
    assert.equal(before.revoked, null);
  });

  await step("retryAfterSeconds stays within 1-600 when the server clock steps back", async () => {
    const a = await shopA(db);
    await seedLock(db, a, a.cashierA);
    await at(c1, -5_000);
    expectLocked(await startSession(c1, a, a.cashierA, WRONG), T0 + LOCK_MS, 600);
  });

  await step("storeTimezone falls back to Asia/Saigon", async () => {
    for (const timezone of [null, "", "   ", "x".repeat(65)]) {
      const a = await shopA(db, { timezone });
      await seedFailures(db, a, a.cashierA, 9);
      expectLocked(await startSession(c1, a, a.cashierA, WRONG), T0 + LOCK_MS, 600, "Asia/Saigon");
    }
  });

  await step("TC-PINL-27 (5): legacy PIN functions stay closed after the apply", async () => {
    const a = await shopA(db);
    await seedLock(db, a, a.cashierA);
    const row = await attemptRow(db, a.cashierA);
    for (const sql of ["select public.start_employee_session($1,'111111')", "select public.reset_employee_pin($1,'111111')"]) {
      await assert.rejects(rpc(c1, sql, [a.cashierA], { store: a.store }), { code: "42501" });
    }
    assert.equal(await value(db, "select to_regprocedure('public.verify_employee_pin(uuid,text)') as value"), null);
    assert.equal(await sessionCount(db, a.cashierA), 0);
    assert.deepEqual(await attemptRow(db, a.cashierA), row);
  });

  await step("TC-PINL-36 (5): the lock-holds rollback restores the base trigger body", async () => {
    const a = await shopA(db);
    await seedLock(db, a, a.cashierA);
    await runFile(db, LOCK_HOLDS_ROLLBACK_SQL);
    assert.equal(await resetFingerprint(db), BASE_RESET);
    assert.deepEqual(await resetFunctionState(db), RESET_FUNCTION_STATE);
    assert.deepEqual(await fingerprints(db), { start: AFTER_START, change: AFTER_CHANGE });
    await assert.rejects(runFile(db, LOCK_HOLDS_ROLLBACK_SQL), /PINL_LOCK_HOLDS_NOT_APPLIED/);
    await at(c1, 120_000);
    const manager = await addSession(db, a, a.manager1);
    const applied = await adminResetPin(c1, a, manager, a.cashierA, "444444");
    assert.equal(applied.outcome, "applied", JSON.stringify(applied));
    assert.equal(await attemptRow(db, a.cashierA), undefined);
    await at(c1, 0);
  });

  await step("TC-PINL-28 (4, 5): rollback restores the base functions and stops counting", async () => {
    const a = await shopA(db);
    await seedFailures(db, a, a.cashierB, 3);
    await seedLock(db, a, a.owner);
    await runFile(db, ROLLBACK_SQL);
    assert.deepEqual(await installed(db), NOT_INSTALLED);
    assert.deepEqual(await fingerprints(db), { start: guardFingerprint(APPLY_SQL, START_FN),
      change: guardFingerprint(APPLY_SQL, CHANGE_FN) });
    assert.deepEqual(await value(db, `select jsonb_object_agg(r, has_function_privilege(r,$1,'execute')) as value
      from unnest(array['anon','authenticated','service_role']) r`, [START_FN]),
    { anon: false, authenticated: true, service_role: false });
    await assert.rejects(runFile(db, ROLLBACK_SQL), /PINL_NOT_APPLIED/);
    for (let n = 1; n <= 12; n += 1) expectPlainInvalid(await startSession(c1, a, a.cashierA, WRONG));
    assert.equal((await startSession(c1, a, a.cashierA, PIN.cashierA)).ok, true);
  });
});
