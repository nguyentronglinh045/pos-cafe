// QR device pairing PostgreSQL contract (QRP-T03).
// Run on an isolated loopback database named pos_cafe_t06_contract_qrp<suffix>:
//   1. point POS_CAFE_T06_TEST_DSN at the empty database and run tests/contracts/ownerProvisioning.setup.local.mjs;
//   2. apply supabase/candidate/owner-store-key-rotation.sql, then supabase/candidate/store-pairing-code.sql;
//   3. set POS_CAFE_QRP_TEST_DSN to the same database and run `node --test tests/contracts/storePairingCode.local.test.mjs`.
// The test replaces private.write_clock() with a per-connection clock for its run and restores it afterwards,
// and clears private.store_pairing_attempts first. Do not run other contract files against the same database at once.
import assert from "node:assert/strict";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { test } from "node:test";
import pg from "pg";

const dsn = process.env.POS_CAFE_QRP_TEST_DSN;
const target = dsn && new URL(dsn);
if (!target || target.protocol !== "postgresql:" || target.hostname !== "127.0.0.1"
  || target.search || target.hash || !/^\/pos_cafe_t06_contract_qrp[a-z0-9]*$/.test(target.pathname)) {
  throw new Error("Set POS_CAFE_QRP_TEST_DSN to an isolated loopback QR pairing contract database");
}

const T0 = Date.parse("2026-12-14T08:00:00.000Z");
const CLOCK = "pos_cafe.qrp_test_clock";
const TOKEN = /^[A-Za-z0-9_-]{43}$/;

const open = async () => {
  const client = new pg.Client({ connectionString: dsn });
  await client.connect();
  return client;
};
const value = async (db, sql, args = []) => (await db.query(sql, args)).rows[0]?.value;
const sha256 = (text) => createHash("sha256").update(text).digest();
const at = (db, offsetMs) => db.query("select set_config($1,$2,false)", [CLOCK, new Date(T0 + offsetMs).toISOString()]);
const freshIp = () => `10.${randomBytes(1)[0]}.${randomBytes(1)[0]}.${randomBytes(1)[0] || 1}`;
const freshToken = () => randomBytes(32).toString("base64url");

const counts = (db, store) => value(db, `select jsonb_build_object(
    'codes',(select count(*)::int from private.store_pairing_codes where store_id=$1),
    'attempts',(select count(*)::int from private.store_pairing_attempts),
    'rotations',(select count(*)::int from private.store_key_rotations where store_id=$1)) as value`, [store]);
const codesOf = (db, store) => db.query(`select token_hash,key_generation,issued_by,issued_at,expires_at,redeem_count,
    extract(epoch from expires_at-issued_at)::numeric as lifetime from private.store_pairing_codes
    where store_id=$1 order by issued_at`, [store]).then((result) => result.rows);
const codeByToken = (db, token) => db.query(`select store_id,key_generation,issued_by,redeem_count,last_redeemed_at
    from private.store_pairing_codes where token_hash=$1`, [sha256(token)]).then((result) => result.rows[0]);
const generationOf = (db, store) => value(db, "select key_generation as value from public.stores where id=$1", [store])
  .then(Number);

async function fixture(db) {
  const owner = randomUUID();
  const store = randomUUID();
  const ids = { ownerEmployee: randomUUID(), manager1: randomUUID(), manager2: randomUUID(), cashier: randomUUID() };
  await db.query("begin");
  try {
    await db.query("insert into auth.users(id) values($1)", [store]);
    await db.query("insert into private.owner_accounts(id,canonical_email) values($1,$2)", [owner, `${owner}@invalid.test`]);
    await db.query(`insert into public.stores(id,store_no,owner_account_id,key_secret_encrypted,key_encryption_version)
      values($1,nextval('public.store_no_seq'),$2,'\\x01',1)`, [store, owner]);
    await db.query(`insert into private.initial_seed_workflows(workflow_id,store_id,requested,template_version,status,
      created_at,updated_at) values(gen_random_uuid(),$1,false,1,'skipped',now(),now())`, [store]);
    await db.query(`insert into public.employees(id,store_id,name,role,passcode_hash,permission_overrides) values
      ($2,$1,'Fixture Owner','owner','x',null),
      ($3,$1,'Fixture Manager A1','manager','x','{"grants":["settings.manage"],"denies":[]}'),
      ($4,$1,'Fixture Manager A2','manager','x',null),
      ($5,$1,'Fixture Cashier','cashier','x',null)`,
    [store, ids.ownerEmployee, ids.manager1, ids.manager2, ids.cashier]);
    await db.query("commit");
  } catch (error) {
    await db.query("rollback");
    throw error;
  }
  const shop = { owner, store, ...ids, storeNo: Number(await value(db, "select store_no as value from public.stores where id=$1", [store])) };
  shop.session = await addAuthSession(db, store);
  shop.tokens = {};
  for (const role of ["ownerEmployee", "manager1", "manager2", "cashier"]) {
    shop.tokens[role] = await addEmployeeSession(db, store, shop[role]);
  }
  return shop;
}

async function addAuthSession(db, store) {
  const id = randomUUID();
  await db.query("insert into auth.sessions(id,user_id) values($1,$2)", [id, store]);
  return id;
}

async function addEmployeeSession(db, store, employee) {
  const token = freshToken();
  const issued = new Date(T0 - 3_600_000).toISOString();
  await db.query(`insert into private.employee_sessions(token_hash,store_id,employee_id,issued_at,expires_at,purpose,
      employee_revision) select $1,$2,id,$4::timestamptz,$4::timestamptz+interval '12 hours','normal',permission_revision
    from public.employees where store_id=$2 and id=$3`, [sha256(token), store, employee, issued]);
  return token;
}

async function issueAs(db, shop, { employee = "manager1", claims, headers } = {}) {
  const jwt = claims ?? { sub: shop.store, role: "authenticated", session_id: shop.session };
  const request = headers ?? { "x-pos-employee-token": shop.tokens[employee] };
  await db.query("begin");
  try {
    await db.query("set local role authenticated");
    await db.query("select set_config('request.jwt.claims',$1,true), set_config('request.headers',$2,true)",
      [JSON.stringify(jwt), JSON.stringify(request)]);
    const result = await value(db, "select public.permission_issue_pairing_code() as value");
    await db.query("commit");
    return result;
  } catch (error) {
    await db.query("rollback");
    throw error;
  }
}

const redeem = (service, token, ip = freshIp()) => value(service,
  "select public.pairing_redeem_code($1,$2::inet) as value", [token === null ? null : sha256(token), ip]);
const confirm = (service, store, generation) => value(service,
  "select public.pairing_confirm_session($1,$2) as value", [store, generation]);

async function issued(db, shop, offsetMs = 0, options) {
  await at(db, offsetMs);
  const result = await issueAs(db, shop, options);
  assert.equal(result?.ok, true, JSON.stringify(result?.error));
  assert.match(result.data.token, TOKEN);
  return result.data.token;
}

const beginRotation = (db, shop) => value(db,
  "select private.owner_begin_store_key_rotation($1,$2,$3,decode('02','hex'),1) as value",
  [shop.store, shop.owner, randomUUID()]);
async function applyRotation(db, shop, offsetMs) {
  const appliedAt = new Date(T0 + offsetMs).toISOString();
  await db.query(`with r as (update private.store_key_rotations set status='applied',candidate_encrypted=null,
      candidate_version=null,applied_at=$2::timestamptz,session_warning_until=$2::timestamptz+interval '1 hour'
      where store_id=$1 and status='pending' returning generation)
    update public.stores s set key_generation=r.generation from r where s.id=$1`, [shop.store, appliedAt]);
}
const completeRotation = (db, shop, offsetMs) => db.query(`update private.store_key_rotations set status='completed',
    completed_at=$2::timestamptz where store_id=$1 and status='applied'`, [shop.store, new Date(T0 + offsetMs).toISOString()]);

const failureCode = (payload) => payload?.error?.code ?? payload?.code;
function expectFailure(payload, code) {
  assert.equal(payload?.ok, false, JSON.stringify(payload));
  assert.equal(failureCode(payload), code);
}

async function assertBlocked(observer, pid) {
  for (let i = 0; i < 200; i++) {
    if (await value(observer, "select cardinality(pg_blocking_pids($1))>0 as value", [pid])) return;
    await delay(10);
  }
  assert.fail("Expected PostgreSQL to report a blocked connection");
}

test("QR device pairing PostgreSQL contracts", async (t) => {
  const db = await open();
  const service = await open();
  const services = [await open(), await open(), await open()];
  const all = [db, service, ...services];
  assert.equal(await value(db, "select current_database() as value"), target.pathname.slice(1));
  assert.ok(await value(db, "select to_regclass('auth.sessions') is not null as value"),
    "Initialize the fixture with tests/contracts/ownerProvisioning.setup.local.mjs");
  assert.ok(await value(db, "select to_regclass('private.store_pairing_codes') is not null as value"),
    "Apply owner-store-key-rotation.sql and store-pairing-code.sql first");

  const originalClock = await value(db,
    "select pg_get_functiondef('private.write_clock()'::regprocedure) as value");
  await db.query(`create or replace function private.write_clock() returns timestamptz language sql volatile
    set search_path=pg_catalog as $$
    select coalesce(nullif(current_setting('${CLOCK}',true),'')::timestamptz, clock_timestamp()) $$`);
  t.after(async () => {
    await db.query(originalClock);
    await Promise.all(all.map((client) => client.end()));
  });
  await db.query("delete from private.store_pairing_attempts");
  await Promise.all([service, ...services].map((client) => client.query("set role service_role")));
  await Promise.all(all.map((client) => at(client, 0)));

  await t.test("catalog: RLS, private tables and execute grants", async () => {
    const rls = await db.query(`select relname, relrowsecurity from pg_class
      where oid in ('private.store_pairing_codes'::regclass,'private.store_pairing_attempts'::regclass)`);
    assert.deepEqual(rls.rows.map((row) => row.relrowsecurity), [true, true]);
    const grants = await value(db, `select jsonb_object_agg(r||':'||f, has_function_privilege(r,f,'execute')) as value
      from unnest(array['anon','authenticated','service_role']) r,
        unnest(array['public.permission_issue_pairing_code()','public.pairing_redeem_code(bytea,inet)',
          'public.pairing_confirm_session(uuid,bigint)']) f`);
    assert.deepEqual(grants, {
      "anon:public.permission_issue_pairing_code()": false,
      "anon:public.pairing_redeem_code(bytea,inet)": false,
      "anon:public.pairing_confirm_session(uuid,bigint)": false,
      "authenticated:public.permission_issue_pairing_code()": true,
      "authenticated:public.pairing_redeem_code(bytea,inet)": false,
      "authenticated:public.pairing_confirm_session(uuid,bigint)": false,
      "service_role:public.permission_issue_pairing_code()": false,
      "service_role:public.pairing_redeem_code(bytea,inet)": true,
      "service_role:public.pairing_confirm_session(uuid,bigint)": true,
    });
    const tables = await value(db, `select bool_or(has_table_privilege(r,t,p)) as value
      from unnest(array['anon','authenticated','service_role']) r,
        unnest(array['private.store_pairing_codes','private.store_pairing_attempts']) t,
        unnest(array['select','insert','update','delete']) p`);
    assert.equal(tables, false);
  });

  await t.test("TC-QRP-01, 21: one code row per issue, hash only, Store Key untouched", async () => {
    const shop = await fixture(db);
    const keyBefore = await value(db,
      "select encode(key_secret_encrypted,'hex')||':'||key_generation as value from public.stores where id=$1", [shop.store]);
    await at(db, 0);
    const result = await issueAs(db, shop);
    assert.equal(result.ok, true);
    assert.match(result.data.token, TOKEN);
    assert.equal(result.data.serverNow, T0);
    assert.equal(result.data.expiresAt, T0 + 300_000);
    const rows = await codesOf(db, shop.store);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].issued_by, shop.manager1);
    assert.equal(Number(rows[0].lifetime), 300);
    assert.equal(Number(rows[0].key_generation), await generationOf(db, shop.store));
    assert.deepEqual(rows[0].token_hash, sha256(result.data.token));
    assert.equal(rows[0].token_hash.length, 32);
    assert.notDeepEqual(rows[0].token_hash, sha256("fixture-store-key"));
    const redeemed = await redeem(service, result.data.token);
    assert.equal(redeemed.ok, true);
    assert.equal(await value(db,
      "select encode(key_secret_encrypted,'hex')||':'||key_generation as value from public.stores where id=$1", [shop.store]),
    keyBefore);
  });

  await t.test("TC-QRP-03 (c): issuing deletes only this store's expired codes", async () => {
    const a = await fixture(db);
    const b = await fixture(db);
    const live = await issued(db, a, 0);
    const insertExpired = (shop, employee) => db.query(`insert into private.store_pairing_codes(store_id,token_hash,
        key_generation,issued_by,issued_at,expires_at) values($1,$2,0,$3,$4::timestamptz,$4::timestamptz+interval '300 seconds')`,
    [shop.store, sha256(freshToken()), employee, new Date(T0 - 301_000).toISOString()]);
    await insertExpired(a, a.manager1);
    await insertExpired(b, b.manager1);
    await issued(db, a, 100_000);
    const now = new Date(T0 + 100_000);
    const rowsA = await codesOf(db, a.store);
    assert.equal(rowsA.filter((row) => row.expires_at <= now).length, 0);
    assert.ok(rowsA.some((row) => row.token_hash.equals(sha256(live))));
    assert.equal(rowsA.length, 2);
    const rowsB = await codesOf(db, b.store);
    assert.equal(rowsB.length, 1);
    assert.ok(rowsB[0].expires_at <= now);
  });

  await t.test("TC-QRP-07 (b): three parallel redeems of one code all succeed", async () => {
    const shop = await fixture(db);
    const token = await issued(db, shop, 0);
    await Promise.all(services.map((client) => at(client, 10_000)));
    const results = await Promise.all(services.map((client) => redeem(client, token)));
    for (const result of results) {
      assert.equal(result.ok, true);
      assert.equal(result.data.storeId, shop.store);
    }
    assert.equal((await codeByToken(db, token)).redeem_count, 3);
  });

  await t.test("TC-QRP-08, 16: 300-second boundary on the server clock", async () => {
    const shop = await fixture(db);
    const token = await issued(db, shop, 0);
    await at(service, 299_999);
    const early = await redeem(service, token);
    assert.equal(early.ok, true);
    assert.equal((await codeByToken(db, token)).redeem_count, 1);
    await at(service, 300_000);
    expectFailure(await redeem(service, token), "PAIRING_CODE_INVALID");
    await at(service, 301_000);
    expectFailure(await redeem(service, token), "PAIRING_CODE_INVALID");
    assert.equal((await codeByToken(db, token)).redeem_count, 1);
  });

  await t.test("TC-QRP-09 (a): a code issued before an applied rotation is invalid", async () => {
    const shop = await fixture(db);
    const token = await issued(db, shop, 0);
    await at(db, 30_000);
    assert.equal((await beginRotation(db, shop))?.status, "pending");
    await applyRotation(db, shop, 30_000);
    await at(service, 60_000);
    expectFailure(await redeem(service, token), "PAIRING_CODE_INVALID");
    assert.equal((await codeByToken(db, token)).redeem_count, 0);
  });

  await t.test("TC-QRP-09 (b): a pending rotation blocks redeem and issue before the session check", async () => {
    const shop = await fixture(db);
    const token = await issued(db, shop, 0);
    await at(db, 10_000);
    assert.equal((await beginRotation(db, shop))?.status, "pending");
    await at(service, 20_000);
    expectFailure(await redeem(service, token), "PAIRING_CODE_INVALID");
    await at(db, 30_000);
    expectFailure(await issueAs(db, shop), "PAIRING_ROTATION_PENDING");
    await db.query("delete from auth.sessions where id=$1", [shop.session]);
    const pending = await issueAs(db, shop);
    expectFailure(pending, "PAIRING_ROTATION_PENDING");
    assert.equal(pending.error.message, "Lượt đổi Store Key đang được xử lý. Tạm thời chưa tạo được mã QR.");
    const rows = await codesOf(db, shop.store);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].redeem_count, 0);
  });

  await t.test("TC-QRP-09 (c): only a live Auth session of this store issues a code", async () => {
    const a = await fixture(db);
    const b = await fixture(db);
    const p1 = a.session;
    await at(db, 10_000);
    assert.equal((await beginRotation(db, a))?.status, "pending");
    await db.query("delete from auth.sessions where id=$1", [p1]);
    await applyRotation(db, a, 30_700);
    const p2 = await addAuthSession(db, a.store);
    const iat = (offset) => Math.floor((T0 + offset) / 1000);
    const claims = (extra) => ({ sub: a.store, role: "authenticated", ...extra });
    await at(db, 40_000);
    for (const jwt of [
      claims({ session_id: p1, iat: iat(29_000) }),
      claims({ session_id: p1, iat: iat(30_000) }),
      claims({ iat: iat(30_000) }),
      claims({ session_id: b.session, iat: iat(30_000) }),
      claims({ session_id: "khong-phai-uuid", iat: iat(30_000) }),
    ]) {
      expectFailure(await issueAs(db, a, { claims: jwt }), "AUTH_REQUIRED");
    }
    assert.equal((await codesOf(db, a.store)).length, 0);
    const result = await issueAs(db, a, { claims: claims({ session_id: p2, iat: iat(30_000) }) });
    assert.equal(result.ok, true);
    const rows = await codesOf(db, a.store);
    assert.equal(rows.length, 1);
    assert.equal(Number(rows[0].key_generation), await generationOf(db, a.store));
    assert.ok(Number(rows[0].key_generation) > 0);
  });

  await t.test("TC-QRP-09 (e): confirm re-checks rotation, generation and status without writing", async () => {
    const shop = await fixture(db);
    const generation = await generationOf(db, shop.store);
    const before = await counts(db, shop.store);
    assert.deepEqual(await confirm(service, shop.store, generation), { ok: true });
    expectFailure(await confirm(service, shop.store, null), "PAIRING_CODE_INVALID");
    expectFailure(await confirm(service, randomUUID(), generation), "PAIRING_CODE_INVALID");
    expectFailure(await confirm(service, null, generation), "PAIRING_CODE_INVALID");
    for (const role of ["anon", "authenticated"]) {
      await db.query(`set role ${role}`);
      try {
        await assert.rejects(confirm(db, shop.store, generation), { code: "42501" });
      } finally {
        await db.query("reset role");
      }
    }
    assert.deepEqual(await counts(db, shop.store), before);

    const suspended = await fixture(db);
    await db.query("update public.stores set status='suspended' where id=$1", [suspended.store]);
    expectFailure(await confirm(service, suspended.store, 0), "PAIRING_STORE_SUSPENDED");

    await at(db, 0);
    assert.equal((await beginRotation(db, shop))?.status, "pending");
    const pendingCounts = await counts(db, shop.store);
    expectFailure(await confirm(service, shop.store, generation), "PAIRING_CODE_INVALID");
    await applyRotation(db, shop, 1_000);
    const applied = await generationOf(db, shop.store);
    expectFailure(await confirm(service, shop.store, generation), "PAIRING_CODE_INVALID");
    assert.deepEqual(await confirm(service, shop.store, applied), { ok: true });
    await completeRotation(db, shop, 2_000);
    assert.deepEqual(await confirm(service, shop.store, applied), { ok: true });
    assert.deepEqual(await counts(db, shop.store), pendingCounts);
  });

  await t.test("TC-QRP-09 (f1): confirm waits for an uncommitted rotation begin and then refuses", async () => {
    const shop = await fixture(db);
    const generation = await generationOf(db, shop.store);
    const rotator = await open();
    try {
      await at(rotator, 0);
      await rotator.query("begin");
      assert.equal((await beginRotation(rotator, shop))?.status, "pending");
      const waiter = services[0];
      const pid = await value(waiter, "select pg_backend_pid() as value");
      const pending = confirm(waiter, shop.store, generation);
      await assertBlocked(db, pid);
      await rotator.query("commit");
      expectFailure(await pending, "PAIRING_CODE_INVALID");
    } finally {
      await rotator.end();
    }
  });

  await t.test("TC-QRP-09 (f2): a rotation begin waits for an uncommitted confirm", async () => {
    const shop = await fixture(db);
    const generation = await generationOf(db, shop.store);
    const rotator = await open();
    const confirmer = services[1];
    try {
      await at(rotator, 0);
      await confirmer.query("begin");
      const confirmed = await confirm(confirmer, shop.store, generation);
      const pid = await value(rotator, "select pg_backend_pid() as value");
      const begun = beginRotation(rotator, shop);
      await assertBlocked(db, pid);
      await confirmer.query("commit");
      assert.deepEqual(confirmed, { ok: true });
      assert.equal((await begun)?.status, "pending");
    } finally {
      await rotator.end();
    }
  });

  await t.test("TC-QRP-09 (g): applied but not completed rotation still pairs with the new generation", async () => {
    const shop = await fixture(db);
    await at(db, 0);
    assert.equal((await beginRotation(db, shop))?.status, "pending");
    await applyRotation(db, shop, 1_000);
    const token = await issued(db, shop, 2_000);
    await at(service, 3_000);
    const result = await redeem(service, token);
    assert.equal(result.ok, true);
    assert.equal(result.data.keyGeneration, await generationOf(db, shop.store));
  });

  await t.test("TC-QRP-10: suspended store", async () => {
    const shop = await fixture(db);
    const token = await issued(db, shop, 0);
    const expiring = await issued(db, shop, 0);
    await db.query("update public.stores set status='suspended' where id=$1", [shop.store]);
    await at(service, 60_000);
    expectFailure(await redeem(service, token), "PAIRING_STORE_SUSPENDED");
    await at(db, 60_000);
    expectFailure(await issueAs(db, shop), "STORE_SUSPENDED");
    assert.equal((await codesOf(db, shop.store)).length, 2);
    await at(service, 301_000);
    expectFailure(await redeem(service, expiring), "PAIRING_CODE_INVALID");
    assert.equal((await codeByToken(db, token)).redeem_count, 0);
  });

  await t.test("TC-QRP-11 (SQL): an unknown token costs exactly one attempt row", async () => {
    const ip = freshIp();
    const before = Number(await value(db, "select count(*) as value from private.store_pairing_attempts where source_net=$1::inet", [ip]));
    await at(service, 0);
    expectFailure(await redeem(service, freshToken(), ip), "PAIRING_CODE_INVALID");
    const after = Number(await value(db, "select count(*) as value from private.store_pairing_attempts where source_net=$1::inet", [ip]));
    assert.equal(after - before, 1);
  });

  await t.test("TC-QRP-17: 30 requests per 10 minutes per network", async () => {
    await db.query("delete from private.store_pairing_attempts");
    const shop = await fixture(db);
    const token = await issued(db, shop, 0);
    const ip = "203.0.113.7";
    const attemptsOf = (net) => value(db,
      "select count(*)::int as value from private.store_pairing_attempts where source_net=$1::inet", [net]);
    for (let i = 0; i < 29; i++) {
      await at(service, i * 1000);
      expectFailure(await redeem(service, freshToken(), ip), "PAIRING_CODE_INVALID");
    }
    await at(service, 29_000);
    assert.equal((await redeem(service, token, ip)).ok, true);
    assert.equal((await codeByToken(db, token)).redeem_count, 1);
    assert.equal(await attemptsOf("203.0.113.7/32"), 30);
    await at(service, 30_000);
    expectFailure(await redeem(service, token, ip), "PAIRING_RATE_LIMITED");
    assert.equal((await codeByToken(db, token)).redeem_count, 1);
    assert.equal(await attemptsOf("203.0.113.7/32"), 30);
    await at(service, 599_999);
    expectFailure(await redeem(service, token, ip), "PAIRING_RATE_LIMITED");
    await at(service, 600_000);
    expectFailure(await redeem(service, freshToken(), ip), "PAIRING_CODE_INVALID");

    await at(service, 30_000);
    expectFailure(await redeem(service, freshToken(), "198.51.100.9"), "PAIRING_CODE_INVALID");
    assert.equal(await attemptsOf("198.51.100.9/32"), 1);

    for (const address of ["2001:db8::1", "2001:db8::2", "2001:db8:0:1::1"]) {
      expectFailure(await redeem(service, freshToken(), address), "PAIRING_CODE_INVALID");
    }
    assert.equal(await attemptsOf("2001:db8::/64"), 2);
    assert.equal(await attemptsOf("2001:db8:0:1::/64"), 1);

    for (const address of ["::ffff:192.0.2.10", "192.0.2.10", "::ffff:192.0.2.11"]) {
      expectFailure(await redeem(service, freshToken(), address), "PAIRING_CODE_INVALID");
    }
    assert.equal(await attemptsOf("192.0.2.10/32"), 2);
    assert.equal(await attemptsOf("192.0.2.11/32"), 1);
    assert.equal(await attemptsOf("::/64"), 0);

    const old = await db.query(`insert into private.store_pairing_attempts(source_net,attempted_at)
      values('198.51.100.77/32',$1::timestamptz),('198.51.100.78/32',$2::timestamptz) returning id`,
    [new Date(T0 - 3_601_000).toISOString(), new Date(T0 - 3_599_000).toISOString()]);
    await at(service, 0);
    expectFailure(await redeem(service, freshToken(), freshIp()), "PAIRING_CODE_INVALID");
    const left = await db.query("select id from private.store_pairing_attempts where id = any($1::bigint[])",
      [old.rows.map((row) => row.id)]);
    assert.deepEqual(left.rows.map((row) => row.id), [old.rows[1].id]);
  });

  await t.test("TC-QRP-20: direct calls to the data layer", async () => {
    const a = await fixture(db);
    const b = await fixture(db);
    const before = await value(db, "select count(*)::int as value from private.store_pairing_attempts");
    await at(db, 0);
    for (const role of ["anon"]) {
      await db.query(`set role ${role}`);
      try {
        await assert.rejects(value(db, "select public.permission_issue_pairing_code() as value"), { code: "42501" });
      } finally {
        await db.query("reset role");
      }
    }
    expectFailure(await issueAs(db, a, { headers: {} }), "EMPLOYEE_SESSION_REQUIRED");
    expectFailure(await issueAs(db, a, { employee: "cashier" }), "FORBIDDEN");
    expectFailure(await issueAs(db, a, { employee: "manager2" }), "FORBIDDEN");
    expectFailure(await issueAs(db, a, { headers: { "x-pos-employee-token": b.tokens.manager1 } }),
      "EMPLOYEE_SESSION_REQUIRED");
    assert.equal((await codesOf(db, a.store)).length, 0);
    for (const role of ["anon", "authenticated"]) {
      await db.query(`set role ${role}`);
      try {
        await assert.rejects(redeem(db, freshToken()), { code: "42501" });
        await assert.rejects(db.query("select 1 from private.store_pairing_codes"), { code: "42501" });
        await assert.rejects(db.query("select 1 from private.store_pairing_attempts"), { code: "42501" });
      } finally {
        await db.query("reset role");
      }
    }
    const owner = await issueAs(db, a, { employee: "ownerEmployee" });
    assert.equal(owner.ok, true);
    await db.query("delete from private.store_pairing_codes where store_id=$1", [a.store]);
    const result = await issueAs(db, a);
    assert.equal(result.ok, true);
    const rows = await codesOf(db, a.store);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].issued_by, a.manager1);
    assert.equal(await value(db, "select count(*)::int as value from private.store_pairing_attempts"), before);
  });

  await t.test("TC-QRP-22: codes stay inside their store", async () => {
    const a = await fixture(db);
    const b = await fixture(db);
    const tokenA = await issued(db, a, 0);
    const tokenB = await issued(db, b, 0);
    assert.equal((await codeByToken(db, tokenA)).store_id, a.store);
    assert.equal((await codeByToken(db, tokenB)).store_id, b.store);
    await at(service, 1_000);
    const resultA = await redeem(service, tokenA);
    const resultB = await redeem(service, tokenB);
    assert.deepEqual(resultA.data, { storeId: a.store, storeNo: a.storeNo, keyGeneration: 0 });
    assert.deepEqual(resultB.data, { storeId: b.store, storeNo: b.storeNo, keyGeneration: 0 });
  });
});
