import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { openFixture, pinA, pinB, fixturePin, replacementPin, hash, uuid7, one, waitForVerificationLock, createFixture, authenticated, start, edgeFixture, otp } from "./ownerActionFixture.local.mjs";

const open = () => openFixture(process.env.POS_CAFE_T09_TEST_DSN, /^\/pos_cafe_t06_contract_t09transfer[a-z0-9]*$/);

test("T09 transfer Edge and SQL on isolated PostgreSQL", async t => {
  const db = await open();
  const service = await open();
  t.after(async () => { await Promise.all([db.end(),service.end()]); });
  await service.query("set role service_role");
  const edge = await edgeFixture(service);
  const exposed = await one(db,`select jsonb_build_object(
      'service',count(*) filter(where has_function_privilege('service_role',p.oid,'execute')),
      'anon',count(*) filter(where has_function_privilege('anon',p.oid,'execute')),
      'authenticated',count(*) filter(where has_function_privilege('authenticated',p.oid,'execute'))) as value
    from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='public' and p.proname in (
      'owner_list_transfer_recipients','owner_request_transfer_otp','owner_verify_transfer_otp',
      'owner_claim_transfer_mail','owner_authorize_transfer_submit','owner_finish_transfer_mail','owner_sweep_transfer_mail')`);
  assert.deepEqual(exposed,{ service:7,anon:0,authenticated:0 });
  const denied = (result, status, code) => {
    assert.equal(result.status, status);
    assert.deepEqual(result.body, { ok: false, code });
  };
  const issue = (f, token, email, more = {}) => edge.post(f, token, "requestOwnershipTransferOtp", { email, requestId: uuid7(), ...more });
  const confirm = (email, receipt, code, more = {}) => ({ email, challengeRef: receipt.challengeRef, code,
    attemptId: uuid7(), ...more });
  async function prove(f, token) {
    const sent = await issue(f, token, f.email);
    assert.equal(sent.status, 202);
    await edge.flush();
    const reply = await edge.post(f, token, "verifyOwnerProof", confirm(f.email, sent.body.receipt, otp(edge.mail,f.email)));
    assert.equal(reply.status, 200);
    return reply.body.proofRef;
  }

  await t.test("sample-only and ordinary employee are ineligible, and unsigned sends cannot queue mail", async () => {
    const f = await createFixture(db, { demoOnly: true });
    const a = (await start(db,f.store,f.owner,pinA)).token;
    const cashier = (await start(db,f.store,f.seed,fixturePin)).token;
    assert.deepEqual(await edge.post(f,a,"checkOwnershipTransfer"), { status: 200, body: { eligible: false } });
    denied(await edge.post(f,cashier,"checkOwnershipTransfer"),403,"OWNER_ROLE_REQUIRED");
    denied(await edge.post(f,a,"requestOwnershipTransferOtp",{ email:f.email,requestId:uuid7() }, { signIngress:false }),503,"A_SEND_UNAVAILABLE");
    denied(await issue(f,a,f.email),400,"TRANSFER_EMPLOYEE_INVALID");
    await edge.flush();
    assert.equal(edge.mail.some(item => item.to === f.email),false);
  });

  await t.test("proof is session-bound, receipts hide mismatch, and verification rechecks the recipient", async () => {
    const f = await createFixture(db);
    const a = (await start(db,f.store,f.owner,pinA)).token;
    const secondSession = (await start(db,f.store,f.owner,pinA)).token;
    const requestId = uuid7();
    const unknown = await issue(f,a,f.emailB,{ requestId });
    assert.equal(unknown.status,202);
    assert.deepEqual(Object.keys(unknown.body.receipt).sort(),["challengeRef","resendNotBefore","serverNow"]);
    assert.notEqual(unknown.body.receipt.challengeRef,requestId);
    assert.equal((await issue(f,a,f.emailB,{ requestId })).body.receipt.challengeRef,unknown.body.receipt.challengeRef);
    await edge.flush();
    assert.equal(edge.mail.some(item => item.to === f.emailB),false);
    const proofRef = await prove(f,a);
    denied(await issue(f,secondSession,f.emailB,{ proofRef,employeeId:f.recipient }),400,"OWNER_PROOF_REQUIRED");
    denied(await issue(f,a,f.emailB,{ proofRef,employeeId:f.seed }),400,"TRANSFER_EMPLOYEE_INVALID");
    denied(await issue(f,a,f.email,{ proofRef,employeeId:f.recipient }),400,"TRANSFER_TARGET_INVALID");
    const next = await issue(f,a,f.emailB,{ proofRef,employeeId:f.recipient });
    assert.equal(next.status,202);
    await edge.flush();
    await db.query("update public.employees set is_active=false where id=$1",[f.recipient]);
    const final = confirm(f.emailB,next.body.receipt,otp(edge.mail,f.emailB),{ proofRef,employeeId:f.recipient });
    denied(await edge.post(f,a,"transferOwnership",final),400,"TRANSFER_EMPLOYEE_INVALID");
    assert.deepEqual(await one(db,"select jsonb_build_array(status,failed_attempts) as value from private.otp_challenges where id=$1",
      [next.body.receipt.challengeRef]),["active",0]);
  });

  await t.test("an employee session that expires while waiting for the OTP row cannot create an owner proof", async () => {
    const f = await createFixture(db);
    const actor = (await start(db,f.store,f.owner,pinA)).token;
    const sent = await issue(f,actor,f.email);
    assert.equal(sent.status,202);
    await edge.flush();
    const input = confirm(f.email,sent.body.receipt,otp(edge.mail,f.email));
    await db.query("begin");
    let inFlight;
    try {
      await db.query("select 1 from private.otp_challenges where id=$1 for update",[input.challengeRef]);
      inFlight = edge.post(f,actor,"verifyOwnerProof",input);
      await waitForVerificationLock(db,service);
      await db.query(`with cutoff as materialized (select clock_timestamp() as expires)
        update private.employee_sessions set expires_at=cutoff.expires,issued_at=cutoff.expires-interval '12 hours'
        from cutoff where token_hash=$1`,[hash(actor)]);
      await db.query("commit");
    } catch (error) {
      await db.query("rollback");
      throw error;
    }
    denied(await inFlight,401,"EMPLOYEE_SESSION_REQUIRED");
    assert.equal(await one(db,"select count(*)::int as value from private.owner_action_proofs where store_id=$1",[f.store]),0);
    assert.deepEqual(await one(db,"select jsonb_build_array(status,failed_attempts) as value from private.otp_challenges where id=$1",
      [input.challengeRef]),["active",0]);
  });

  await t.test("real role transfer, replay denial, new-email recovery and restricted-session revocation", async () => {
    const f = await createFixture(db);
    const a = (await start(db,f.store,f.owner,pinA)).token;
    const oldB = (await start(db,f.store,f.recipient,pinB)).token;
    const proofRef = await prove(f,a);
    const beforeList = await edge.post(f,a,"listOwnershipTransferRecipients",{ proofRef });
    assert.deepEqual(beforeList,{ status:200,body:{ recipients:[{ id:f.recipient,name:"Người nhận B" }] } });
    const requestId = uuid7();
    const sent = await issue(f,a,f.emailB,{ proofRef,employeeId:f.recipient,requestId });
    assert.equal(sent.status,202);
    await edge.flush();
    const final = confirm(f.emailB,sent.body.receipt,otp(edge.mail,f.emailB),{ proofRef,employeeId:f.recipient });
    // Once issued, the recipient OTP has an independent lifetime.
    await db.query("update private.owner_action_proofs set expires_at=clock_timestamp()-interval '1 second' where id=$1",[proofRef]);
    const retryIssue = await issue(f,a,f.emailB,{ proofRef,employeeId:f.recipient,requestId });
    assert.equal(retryIssue.body.receipt.challengeRef,sent.body.receipt.challengeRef);
    denied(await issue(f,a,f.emailB,{ proofRef,employeeId:f.recipient }),400,"OWNER_PROOF_REQUIRED");
    assert.deepEqual(await edge.post(f,a,"transferOwnership",final),{ status:200,body:{ transferred:true } });
    denied(await edge.post(f,a,"transferOwnership",final),401,"EMPLOYEE_SESSION_REQUIRED");
    await edge.flush();
    assert.deepEqual(edge.mail.filter(item => item.subject === "POS Cafe - Chuyen quyen so huu"
      && [f.email,f.emailB].includes(item.to)).map(item => item.to).sort(),[f.email,f.emailB].sort());
    assert.equal(await one(db,"select count(*)::int as value from private.store_admin_log where store_id=$1 and action='ownership_transferred'",[f.store]),1);
    assert.equal(await one(db,`select canonical_email as value from private.owner_accounts a join public.stores s
      on s.owner_account_id=a.id where s.id=$1`,[f.store]),f.emailB);
    assert.equal(await one(db,`select count(*)::int as value from private.employee_sessions
      where token_hash in ($1,$2) and revoked_at is not null`,[hash(a),hash(oldB)]),2);
    const authA = await start(db,f.store,f.owner,pinA);
    assert.equal(authA.authority.snapshot.role,"cashier");
    const restricted = await start(db,f.store,f.recipient,pinB);
    assert.equal(restricted.kind,"required_pin_change");
    denied(await edge.post(f,restricted.token,"checkOwnershipTransfer"),403,"PIN_CHANGE_REQUIRED");
    const pinReceipt = await edge.post(f,null,"requestOwnerPinResetOtp",{ employeeId:f.recipient,requestId:uuid7() });
    assert.equal(pinReceipt.status,202);
    await edge.flush();
    assert.equal(edge.mail.filter(item => item.to === f.email && item.body.includes("đặt lại PIN")).length,0);
    const recovery = await edge.post(f,null,"verifyOwnerPinReset",{ employeeId:f.recipient,attemptId:uuid7(),
      challengeRef:pinReceipt.body.receipt.challengeRef,code:otp(edge.mail,f.emailB),newPin:replacementPin });
    assert.deepEqual(recovery,{ status:200,body:{ ok:true } });
    const old = await authenticated(db,f.store,restricted.token,
      "select public.permission_check_required_pin_session() as value");
    assert.equal(old.error.code,"EMPLOYEE_SESSION_REQUIRED");
    const login = await start(db,f.store,f.recipient,replacementPin);
    assert.equal(login.kind,"normal");
    assert.equal(login.authority.snapshot.role,"owner");
    assert.equal((await start(db,f.store,f.recipient,pinB)).error.code,"INVALID_PIN");
  });

  await t.test("occupied recipient capacity does not consume the verified OTP or modify the shop", async () => {
    const f = await createFixture(db);
    const target = await createFixture(db);
    f.emailB = target.email;
    for (let remaining = 4; remaining > 0; remaining--) {
      const extra = await createFixture(db, { demoOnly: true });
      await db.query("update public.stores set owner_account_id=$1 where id=$2",[target.oldAccount,extra.store]);
    }
    const a = (await start(db,f.store,f.owner,pinA)).token;
    const proofRef = await prove(f,a);
    const sent = await issue(f,a,f.emailB,{ proofRef,employeeId:f.recipient });
    assert.equal(sent.status,202);
    await edge.flush();
    const final = confirm(f.emailB,sent.body.receipt,otp(edge.mail,f.emailB),{ proofRef,employeeId:f.recipient });
    denied(await edge.post(f,a,"transferOwnership",final),409,"RECIPIENT_STORE_LIMIT_REACHED");
    assert.equal(await one(db,"select owner_account_id as value from public.stores where id=$1",[f.store]),f.oldAccount);
    assert.deepEqual(await one(db,"select jsonb_build_array(status,failed_attempts) as value from private.otp_challenges where id=$1",
      [sent.body.receipt.challengeRef]),["active",0]);
  });

  await t.test("key mail fence blocks a transfer, then drops only the shop's queued binding", async () => {
    const f = await createFixture(db);
    const other = await createFixture(db,{ demoOnly: true });
    await db.query("update public.stores set owner_account_id=$1 where id=$2",[f.oldAccount,other.store]);
    const keyMail = randomUUID();
    const queuedMail = randomUUID();
    await db.query(`insert into private.mail_dispatches(id,kind,canonical_email,status,queued_at,claim_token,claim_expires_at)
      values($1,'forgot_store_key',$2,'sending',clock_timestamp(),gen_random_uuid(),clock_timestamp()+interval '60 seconds'),
            ($3,'forgot_store_key',$2,'queued',clock_timestamp(),null,null)`,[keyMail,f.email,queuedMail]);
    await db.query(`insert into private.key_mail_bindings(mail_id,store_id,generation,owner_account_id,purpose)
      values($1,$2,0,$3,'forgot_key'),($4,$2,0,$3,'forgot_key'),($4,$5,0,$3,'forgot_key')`,
    [keyMail,f.store,f.oldAccount,queuedMail,other.store]);
    const a = (await start(db,f.store,f.owner,pinA)).token;
    const proofRef = await prove(f,a);
    const sent = await issue(f,a,f.emailB,{ proofRef,employeeId:f.recipient });
    assert.equal(sent.status,202);
    await edge.flush();
    const final = confirm(f.emailB,sent.body.receipt,otp(edge.mail,f.emailB),{ proofRef,employeeId:f.recipient });
    denied(await edge.post(f,a,"transferOwnership",final),503,"CREATE_VERIFY_UNAVAILABLE");
    assert.equal(await one(db,"select owner_account_id as value from public.stores where id=$1",[f.store]),f.oldAccount);
    await db.query("update private.mail_dispatches set status='failed_before_submit',resolved_at=clock_timestamp() where id=$1",[keyMail]);
    assert.deepEqual(await edge.post(f,a,"transferOwnership",final),{ status:200,body:{ transferred:true } });
    assert.equal(await one(db,"select store_id as value from private.key_mail_bindings where mail_id=$1",[queuedMail]),other.store);
    assert.equal(await one(db,"select status as value from private.mail_dispatches where id=$1",[queuedMail]),"queued");
    await edge.flush();
  });

  await t.test("final verification past session expiry leaves the shop and attempt ledger unchanged", async () => {
    const f = await createFixture(db);
    const actor = (await start(db,f.store,f.owner,pinA)).token;
    const proofRef = await prove(f,actor);
    const sent = await issue(f,actor,f.emailB,{ proofRef,employeeId:f.recipient });
    assert.equal(sent.status,202);
    await edge.flush();
    const final = confirm(f.emailB,sent.body.receipt,otp(edge.mail,f.emailB),{ proofRef,employeeId:f.recipient });
    const keyMail = randomUUID();
    await db.query(`insert into private.mail_dispatches(id,kind,canonical_email,queued_at)
      values($1,'forgot_store_key',$2,clock_timestamp())`,[keyMail,f.email]);
    await db.query(`insert into private.key_mail_bindings(mail_id,store_id,generation,owner_account_id,purpose)
      values($1,$2,0,$3,'forgot_key')`,[keyMail,f.store,f.oldAccount]);
    await db.query(`with cutoff as materialized (select clock_timestamp()+interval '2 seconds' as expires)
      update private.employee_sessions set expires_at=cutoff.expires,issued_at=cutoff.expires-interval '12 hours'
      from cutoff where token_hash=$1`,[hash(actor)]);
    await db.query("begin");
    let inFlight;
    try {
      await db.query("select 1 from private.mail_dispatches where id=$1 for update",[keyMail]);
      inFlight = edge.post(f,actor,"transferOwnership",final);
      await waitForVerificationLock(db,service);
      await db.query(`select pg_sleep(greatest(0,extract(epoch from expires_at-clock_timestamp()))+0.02)
        from private.employee_sessions where token_hash=$1`,[hash(actor)]);
      await db.query("commit");
    } catch (error) {
      await db.query("rollback");
      throw error;
    }
    denied(await inFlight,401,"EMPLOYEE_SESSION_REQUIRED");
    assert.equal(await one(db,"select owner_account_id as value from public.stores where id=$1",[f.store]),f.oldAccount);
    assert.equal(await one(db,"select count(*)::int as value from private.owner_transfer_attempts where attempt_id=$1",[final.attemptId]),0);
    assert.deepEqual(await one(db,"select jsonb_build_array(status,failed_attempts) as value from private.otp_challenges where id=$1",
      [final.challengeRef]),["active",0]);
    assert.equal(await one(db,"select status as value from private.mail_dispatches where id=$1",[keyMail]),"queued");
  });
});
