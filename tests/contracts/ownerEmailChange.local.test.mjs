import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { setTimeout as pause } from "node:timers/promises";
import { openFixture, hash, authenticated, createFixture, one, start, edgeFixture, otp, uuid7, pinA, fixturePin, waitForVerificationLock } from "./ownerActionFixture.local.mjs";

const fixtureIp = id => "198.18." + parseInt(id.slice(0,2),16) + "." + parseInt(id.slice(2,4),16);
const open = () => openFixture(process.env.POS_CAFE_EMAIL_TEST_DSN, /^\/pos_cafe_t06_contract_t09(?:email|transferemail)[a-z0-9]*$/);

async function reserve(db, account, email, status, lease) {
  const id = randomUUID();
  await db.query("insert into private.create_intents(intent_id,canonical_email,input_digest,created_at) values($1,$2,extensions.gen_random_bytes(32),now())", [id,email]);
  await db.query(`insert into private.otp_challenges(id,intent_id,canonical_email,purpose,source_ip,issued_at,expires_at,otp_digest,status)
    values($1,$1,$2,'create_store','127.0.0.1',now(),now()+interval '10 minutes',extensions.gen_random_bytes(32),'used')`, [id,email]);
  await db.query(`insert into private.create_operations(id,intent_id,accepted_attempt_id,owner_account_id,accepted_challenge_id,
    status,accepted_at,lease_expires_at,display_name,address,seed_demo,receipt_expires_at)
    values($1,$1,gen_random_uuid(),$2,$1,$3,now()-interval '1 hour',now()+$4::interval,'B','',false,now()+interval '1 hour')`,
  [id,account,status,lease]);
  return id;
}

test("F02 independent owner email change on PostgreSQL and the Edge handler", async t => {
  const db = await open();
  const service = await open();
  t.after(async () => { await Promise.all([db.end(),service.end()]); });
  await service.query("set role service_role");
  const edge = await edgeFixture(service);
  const prepare = async (f, token) => {
    const send = async (action, email, extra = {}) => {
      const reply = await edge.post(f,token,action,{ email,requestId:uuid7(),...extra });
      assert.equal(reply.status,202,JSON.stringify(reply.body));
      await edge.flush();
      return { email,challengeRef:reply.body.receipt.challengeRef,code:otp(edge.mail,email),attemptId:uuid7() };
    };
    const first = await send("requestCurrentOwnerEmailOtp",f.email);
    const proved = await edge.post(f,token,"verifyEmailChangeProof",first);
    assert.equal(proved.status,200,JSON.stringify(proved.body));
    const proofRef = proved.body.proofRef;
    return { ...await send("requestNewOwnerEmailOtp",f.emailB,{proofRef}),proofRef };
  };
  const assertChanged = result => assert.deepEqual(result,{status:200,body:{changed:true}});
  const confirm = (f,token,input) => edge.post(f,token,"changeOwnerEmail",input);

  await t.test("a live lease blocks, time alone opens the same attempt, all existing stores change exactly once", async () => {
    const f = await createFixture(db);
    const b = await createFixture(db);
    const outsider = await createFixture(db);
    await db.query("update public.stores set owner_account_id=$1 where id=$2",[f.oldAccount,b.store]);
    const token = (await start(db,f.store,f.owner,pinA)).token;
    const otherToken = (await start(db,b.store,b.owner,pinA)).token;
    const input = await prepare(f,token);
    const pending = await reserve(db,f.oldAccount,f.email,"accepted","5 minutes");
    const first = await confirm(f,token,input);
    assert.equal(first.body.code,"CREATE_VERIFY_UNAVAILABLE");
    assert.equal(await one(db,"select count(*)::int as value from private.owner_email_attempts where attempt_id=$1",[input.attemptId]),0);
    // Hold the same operation across its deadline. No sweeper or status transition intervenes.
    await db.query("begin");
    try {
      await db.query("update private.create_operations set lease_expires_at=clock_timestamp()+interval '500 milliseconds' where id=$1",[pending]);
      const retry = confirm(f,token,input);
      await waitForVerificationLock(db,service);
      await pause(550);
      await db.query("commit");
      assertChanged(await retry);
    } finally { await db.query("rollback"); }
    assertChanged(await confirm(f,token,input));
    await edge.flush();
    assert.deepEqual((await db.query(`select s.id,a.canonical_email from public.stores s join private.owner_accounts a
      on a.id=s.owner_account_id where s.id=any($1::uuid[])`,[[f.store,b.store,outsider.store]])).rows
      .map(x=>[x.id,x.canonical_email]).sort(),[[f.store,f.emailB],[b.store,f.emailB],[outsider.store,outsider.email]].sort());
    assert.deepEqual((await db.query(`select store_id from private.store_admin_log where action='owner_email_changed'
      and store_id=any($1::uuid[]) order by store_id`,[[f.store,b.store,outsider.store]])).rows.map(x=>x.store_id),[f.store,b.store].sort());
    assert.equal(edge.mail.filter(x=>x.to===f.email && x.subject==="POS Cafe - Doi email chu quan").length,1);
    assert.equal(await one(db,"select status as value from private.create_operations where id=$1 and owner_account_id=$2",[pending,f.oldAccount]),"accepted");
    for (const [shop,credential] of [[f,token],[b,otherToken]]) {
      assert.equal((await edge.post(shop,credential,"requestCurrentOwnerEmailOtp",{email:f.emailB,requestId:uuid7()})).status,202);
    }
  });

  await t.test("T06 commits B while email confirmation waits, then the same attempt covers B and closes its key", async () => {
    const f = await createFixture(db);
    const token = (await start(db,f.store,f.owner,pinA)).token;
    const input = await prepare(f,token);
    const op = await reserve(db,f.oldAccount,f.email,"accepted","1 hour");
    const lease = await one(db,`update private.create_operations set owner_pin_hash=extensions.crypt($2,extensions.gen_salt('bf',4))
      where id=$1 returning lease_token as value`,[op,pinA]);
    const claim = await one(db,"select public.owner_claim_create_auth($1,$2,decode('01','hex'),1) as value",[op,lease]);
    assert.equal(claim.status,"accepted");
    const b = randomUUID();
    await db.query("insert into auth.users(id,email,raw_app_meta_data) values($1,$2,jsonb_build_object('pos_cafe_create_dispatch',$3::text))",[b,claim.email,claim.dispatchToken]);
    assert.equal((await one(db,"select public.owner_record_create_auth($1,$2,$3,'created',$4) as value",[op,lease,claim.dispatchToken,b])).authResult,"created");
    await db.query("begin");
    let waited;
    try {
      await db.query("select 1 from private.create_operations where id=$1 for update",[op]);
      waited = confirm(f,token,input);
      await waitForVerificationLock(db,service);
      const created = await one(db,"select public.owner_commit_created_store($1,$2) as value",[op,lease]);
      assert.equal(created.status,"created");
      await db.query("commit");
    } finally { await db.query("rollback"); }
    assert.equal((await waited).body.code,"CREATE_VERIFY_UNAVAILABLE");
    assert.equal(await one(db,"select delivery_closed_at is null as value from private.create_operations where id=$1",[op]),true);
    assertChanged(await confirm(f,token,input));
    assert.equal(await one(db,"select delivery_closed_at is not null as value from private.create_operations where id=$1",[op]),true);
    assert.equal(await one(db,"select public.owner_authorize_original_delivery($1,$2) as value",[op,lease]),false);
    assert.equal(await one(db,"select status as value from private.mail_dispatches where operation_id=$1 and kind='store_key'",[op]),"failed_before_submit");
    assert.equal(await one(db,"select count(*)::int as value from private.store_admin_log where store_id=$1 and action='owner_email_changed'",[b]),1);
    await edge.flush();
  });

  await t.test("a key-mail fence in B, pending codes, both recovery paths and the independent sessions", async () => {
    const f = await createFixture(db);
    const b = await createFixture(db);
    await db.query("update public.stores set owner_account_id=$1 where id=$2",[f.oldAccount,b.store]);
    const token = (await start(db,f.store,f.owner,pinA)).token;
    const paired = (await start(db,b.store,b.owner,pinA)).token;
    const input = await prepare(f,token);
    const pinBefore = await edge.post(b,null,"requestOwnerPinResetOtp",{employeeId:b.owner,requestId:uuid7()});
    assert.equal(pinBefore.status,202);
    await edge.flush();
    const mail = randomUUID();
    await db.query(`insert into private.mail_dispatches(id,kind,canonical_email,status,queued_at,claim_token,claim_expires_at)
      values($1,'forgot_store_key',$2,'sending',now(),gen_random_uuid(),now()+interval '1 minute')`,[mail,f.email]);
    await db.query("insert into private.key_mail_bindings(mail_id,store_id,generation,owner_account_id,purpose) values($1,$2,0,$3,'forgot_key')",[mail,b.store,f.oldAccount]);
    assert.equal((await confirm(f,token,input)).body.code,"CREATE_VERIFY_UNAVAILABLE");
    await db.query("update private.mail_dispatches set status='unknown' where id=$1",[mail]);
    assert.equal((await confirm(f,token,input)).body.code,"CREATE_VERIFY_UNAVAILABLE");
    await db.query("update private.mail_dispatches set status='failed_before_submit',resolved_at=now() where id=$1",[mail]);
    assertChanged(await confirm(f,token,input));
    await edge.flush();
    assert.equal(await one(db,"select status as value from private.otp_challenges where id=$1",[pinBefore.body.receipt.challengeRef]),"superseded");
    const before = edge.mail.length;
    // The old purpose still has its own cooldown. A fresh new mailbox receives the PIN code.
    const pin = await edge.post(b,null,"requestOwnerPinResetOtp",{employeeId:b.owner,requestId:uuid7()});
    assert.equal(pin.status,202);
    await edge.flush();
    assert.deepEqual(edge.mail.slice(before).map(x=>x.to),[f.emailB]);
    for (const [shop,credential] of [[f,token],[b,paired]]) {
      const authority = await authenticated(db,shop.store,credential,"select public.permission_get_authority() as value");
      assert.equal(authority.data.snapshot.role,"owner");
    }
    for (const email of [f.email,f.emailB]) {
      const id = randomUUID();
      await db.query("select public.owner_enqueue_forgot_store_key($1,$3::inet,$2)",[email,id,fixtureIp(f.store)]);
      await db.query("select public.owner_confirm_forgot_store_key_receipt($1)",[id]);
      await db.query("select public.owner_prepare_forgot_key_mail()");
    }
    const targets = await db.query(`select b.store_id from private.key_mail_bindings b join private.mail_dispatches m on m.id=b.mail_id
      where m.canonical_email=$1 and m.kind='forgot_store_key' and m.status='queued'`,[f.emailB]);
    assert.deepEqual(targets.rows.map(x=>x.store_id).sort(),[f.store,b.store].sort());
    assert.equal(await one(db,"select count(*)::int as value from private.mail_dispatches where canonical_email=$1 and kind='forgot_store_key' and status='queued'",[f.email]),0);
  });

  await t.test("an active owner at the destination is private until correct OTP; session and attempts stay scoped", async () => {
    const f = await createFixture(db);
    const other = await createFixture(db);
    f.emailB = other.email;
    const a = (await start(db,f.store,f.owner,pinA)).token;
    const another = (await start(db,f.store,f.owner,pinA)).token;
    const input = await prepare(f,a);
    const wrong = { ...input,code:input.code==="000000"?"000001":"000000" };
    assert.equal((await confirm(f,a,wrong)).body.code,"A_OTP_INVALID");
    assert.equal((await confirm(f,a,wrong)).body.code,"A_OTP_INVALID");
    assert.equal((await confirm(f,another,{...input,attemptId:uuid7()})).body.code,"A_OTP_UNAVAILABLE");
    assert.equal((await confirm(f,a,{...input,email:other.emailB,attemptId:uuid7()})).body.code,"A_OTP_UNAVAILABLE");
    assert.equal(await one(db,"select failed_attempts as value from private.otp_challenges where id=$1",[input.challengeRef]),1);
    assert.deepEqual(await confirm(f,a,{...input,attemptId:uuid7()}),{status:409,body:{ok:false,code:"NEW_EMAIL_UNAVAILABLE"}});
    assert.equal(await one(db,"select canonical_email as value from private.owner_accounts where id=$1",[f.oldAccount]),f.email);
    for (const [proof,token] of [[randomUUID(),a],[input.proofRef,another]]) {
      const denied = await edge.post(f,token,"requestNewOwnerEmailOtp",{email:other.emailB,proofRef:proof,requestId:uuid7()});
      assert.deepEqual(denied,{status:403,body:{ok:false,code:"OWNER_PROOF_REQUIRED"}});
    }
  });

  await t.test("only an issued replacement invalidates X, and a new OTP can outlive its proof", async () => {
    const f = await createFixture(db);
    const a = (await start(db,f.store,f.owner,pinA)).token;
    const x = await prepare(f,a);
    const duplicate = await edge.post(f,a,"requestNewOwnerEmailOtp",{email:f.emailB,proofRef:x.proofRef,requestId:uuid7()});
    assert.equal(duplicate.status,202);
    assert.equal(await one(db,"select status as value from private.otp_challenges where id=$1",[x.challengeRef]),"active");
    const y = randomUUID()+"@example.invalid";
    const request = {email:y,proofRef:x.proofRef,requestId:uuid7()};
    const sent = await edge.post(f,a,"requestNewOwnerEmailOtp",request);
    assert.equal(sent.status,202);
    await edge.flush();
    assert.equal((await confirm(f,a,x)).body.code,"A_OTP_UNAVAILABLE");
    await db.query("update private.owner_action_proofs set expires_at=now()-interval '1 second' where id=$1",[x.proofRef]);
    assert.equal((await edge.post(f,a,"requestNewOwnerEmailOtp",{...request,requestId:uuid7()})).body.code,"OWNER_PROOF_REQUIRED");
    const final = { ...x,email:y,code:otp(edge.mail,y),challengeRef:sent.body.receipt.challengeRef,attemptId:uuid7() };
    assertChanged(await confirm(f,a,final));
    const replay = await edge.post(f,a,"requestNewOwnerEmailOtp",request);
    assert.equal(replay.body.receipt.challengeRef,sent.body.receipt.challengeRef);
    assert.equal(replay.body.receipt.resendNotBefore,sent.body.receipt.resendNotBefore);
    assertChanged(await confirm(f,a,final));
    assert.equal((await confirm(f,a,{...final,challengeRef:randomUUID()})).body.code,"A_ATTEMPT_ID_REUSED");
    await edge.flush();
    assert.equal(edge.mail.filter(x=>x.to===y).length,1);
  });

  await t.test("OTP that expires while the commit waits is rejected using the post-lock database time", async () => {
    const f = await createFixture(db);
    const token = (await start(db,f.store,f.owner,pinA)).token;
    const input = await prepare(f,token);
    const pending = await reserve(db,f.oldAccount,f.email,"unknown","1 hour");
    await db.query(`with deadline as materialized (select clock_timestamp()+interval '500 ms' as cutoff)
      update private.otp_challenges set expires_at=cutoff,issued_at=cutoff-interval '10 minutes' from deadline where id=$1`,[input.challengeRef]);
    await db.query("begin");
    try {
      await db.query("select 1 from private.create_operations where id=$1 for update",[pending]);
      const blocked = confirm(f,token,input);
      await waitForVerificationLock(db,service);
      await pause(550);
      await db.query("commit");
      assert.equal((await blocked).body.code,"A_OTP_EXPIRED");
    } finally { await db.query("rollback"); }
    assert.equal(await one(db,"select canonical_email as value from private.owner_accounts where id=$1",[f.oldAccount]),f.email);
    const sent = await edge.post(f,token,"requestNewOwnerEmailOtp",{email:f.emailB,proofRef:input.proofRef,requestId:uuid7()});
    await edge.flush();
    assertChanged(await confirm(f,token,{...input,code:otp(edge.mail,f.emailB),attemptId:uuid7(),challengeRef:sent.body.receipt.challengeRef}));
    await edge.flush();
  });

  await t.test("seven exposure gates are restricted to the service role", async () => {
    const records = await db.query(`select distinct p.proname,has_function_privilege('service_role',p.oid,'EXECUTE') as service,
      has_function_privilege('anon',p.oid,'EXECUTE') as anon,has_function_privilege('authenticated',p.oid,'EXECUTE') as employee
      from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname like 'owner_%email_change%'`);
    assert.equal(records.rows.length,7);
    for (const row of records.rows) assert.deepEqual([row.service,row.anon,row.employee],[true,false,false]);
  });

  await t.test("an email change from either shop cancels the other shop's proof, preserves unrelated transfer OTPs and retired owner history", async () => {
    const a = await createFixture(db);
    const b = await createFixture(db);
    const c = await createFixture(db);
    b.email = a.email;
    await db.query("update public.stores set owner_account_id=$1 where id=$2",[a.oldAccount,b.store]);
    const ta = (await start(db,a.store,a.owner,pinA)).token;
    const tb = (await start(db,b.store,b.owner,pinA)).token;
    const tc = (await start(db,c.store,c.owner,pinA)).token;
    const ca = await prepare(a,ta);
    // Move only A's already-used first code outside the quiet period before starting B.
    await db.query(`update private.otp_challenges set issued_at=issued_at-interval '11 minutes',expires_at=expires_at-interval '11 minutes'
      where purpose='owner_email_current' and canonical_email=$1`,[a.email]);
    const cb = await prepare(b,tb);
    const firstC = await edge.post(c,tc,"requestOwnershipTransferOtp",{email:c.email,requestId:uuid7()});
    await edge.flush();
    const proofC = await edge.post(c,tc,"verifyOwnerProof",{email:c.email,challengeRef:firstC.body.receipt.challengeRef,
      code:otp(edge.mail,c.email),attemptId:uuid7()});
    const transferC = await edge.post(c,tc,"requestOwnershipTransferOtp",{email:a.email,proofRef:proofC.body.proofRef,
      employeeId:c.recipient,requestId:uuid7()});
    assert.equal(transferC.status,202);
    await edge.flush();
    const historical = randomUUID();
    await db.query("insert into private.owner_accounts(id,canonical_email) values($1,$2)",[historical,a.emailB]);
    const oldLog = await one(db,`insert into private.store_admin_log(store_id,action,actor_kind,actor_owner_account_id)
      values($1,'owner_email_changed','owner',$2) returning id as value`,[c.store,historical]);
    assertChanged(await confirm(a,ta,ca));
    assert.equal((await confirm(b,tb,cb)).body.code,"A_OTP_UNAVAILABLE");
    assert.equal((await edge.post(b,tb,"requestNewOwnerEmailOtp",{email:b.emailB,requestId:uuid7(),proofRef:cb.proofRef})).body.code,"OWNER_PROOF_REQUIRED");
    assert.equal(await one(db,"select status as value from private.otp_challenges where id=$1",[transferC.body.receipt.challengeRef]),"active");
    assert.equal(await one(db,"select actor_owner_account_id as value from private.store_admin_log where id=$1",[oldLog]),historical);
    assert.equal(await one(db,"select canonical_email is null as value from private.owner_accounts where id=$1",[historical]),true);
    await edge.flush();
  });

  await t.test("pending rotation on suspended B blocks until applied; queued key mail follows its purpose", async () => {
    const a = await createFixture(db);
    const b = await createFixture(db);
    const outsider = await createFixture(db);
    await db.query("update public.stores set owner_account_id=$1, status='suspended' where id=$2",[a.oldAccount,b.store]);
    const token = (await start(db,a.store,a.owner,pinA)).token;
    const input = await prepare(a,token);
    const rotation = await one(db,`insert into private.store_key_rotations(store_id,generation,accepted_attempt_id,
      actor_owner_account_id,candidate_encrypted,candidate_version,next_attempt_at,created_at)
      values($1,1,gen_random_uuid(),$2,decode('01','hex'),1,now(),now()) returning id as value`,[b.store,a.oldAccount]);
    assert.equal((await confirm(a,token,input)).body.code,"CREATE_VERIFY_UNAVAILABLE");
    await db.query(`update private.store_key_rotations set status='applied',applied_at=now(),session_warning_until=now()+interval '1 hour',
      candidate_encrypted=null,candidate_version=null where id=$1`,[rotation]);
    await db.query("update public.stores set key_generation=1 where id=$1",[b.store]);
    const key = await one(db,"insert into private.mail_dispatches(kind,canonical_email,rotation_id,queued_at) values('rotation_store_key',$1,$2,now()) returning id as value",[a.email,rotation]);
    const forgot = await one(db,"insert into private.mail_dispatches(kind,canonical_email,queued_at) values('forgot_store_key',$1,now()) returning id as value",[a.email]);
    await db.query(`insert into private.key_mail_bindings(mail_id,store_id,generation,owner_account_id,purpose)
      values($1,$2,1,$3,'rotation_support'),($4,$2,1,$3,'forgot_key'),($4,$5,0,$6,'forgot_key')`,
      [key,b.store,a.oldAccount,forgot,outsider.store,outsider.oldAccount]);
    assertChanged(await confirm(a,token,input));
    assert.equal(await one(db,"select private.owner_rotation_key_mail_current($1) as value",[key]),true);
    assert.equal(await one(db,"select canonical_email as value from private.mail_dispatches where id=$1 and status='queued'",[key]),a.emailB);
    assert.deepEqual((await db.query("select store_id from private.key_mail_bindings where mail_id=$1",[forgot])).rows,[{store_id:outsider.store}]);
    assert.equal(await one(db,"select canonical_email as value from private.mail_dispatches where id=$1 and status='queued'",[forgot]),a.email);
    assert.equal(await one(db,"select count(*)::int as value from private.store_admin_log where action='owner_email_changed' and store_id=$1",[b.store]),1);
    await edge.flush();
  });

  await t.test("a busy database row times out without recording a result; retry succeeds after release", async () => {
    const f = await createFixture(db);
    const token = (await start(db,f.store,f.owner,pinA)).token;
    const input = await prepare(f,token);
    const reserved = await reserve(db,f.oldAccount,f.email,"unknown","1 hour");
    await db.query("begin");
    try {
      await db.query("select 1 from private.create_operations where id=$1 for update",[reserved]);
      const blocked = confirm(f,token,input);
      await waitForVerificationLock(db,service);
      assert.deepEqual(await blocked,{status:503,body:{ok:false,code:"CREATE_VERIFY_UNAVAILABLE"}});
    } finally { await db.query("rollback"); }
    assert.equal(await one(db,"select count(*)::int as value from private.owner_email_attempts where attempt_id=$1",[input.attemptId]),0);
    assertChanged(await confirm(f,token,input));
    await edge.flush();
  });

  await t.test("five wrong codes lock each purpose separately; exact wrong-attempt replay costs one guess", async () => {
    for (const stage of ["current","new"]) {
      const f = await createFixture(db);
      const token = (await start(db,f.store,f.owner,pinA)).token;
      let input;
      if (stage==="new") input=await prepare(f,token);
      else {
        const request=await edge.post(f,token,"requestCurrentOwnerEmailOtp",{email:f.email,requestId:uuid7()});
        await edge.flush();
        input={email:f.email,challengeRef:request.body.receipt.challengeRef,code:otp(edge.mail,f.email)};
      }
      const wrong=input.code==="000000"?"000001":"000000";
      const action=stage==="current"?"verifyEmailChangeProof":"changeOwnerEmail";
      for(let i=0;i<5;i++) {
        const fields={...input,code:wrong,attemptId:uuid7()};
        assert.equal((await edge.post(f,token,action,fields)).body.code,"A_OTP_INVALID");
        assert.equal((await edge.post(f,token,action,fields)).body.code,"A_OTP_INVALID");
      }
      assert.equal((await edge.post(f,token,action,{...input,attemptId:uuid7()})).body.code,"A_OTP_ATTEMPTS_EXCEEDED");
      assert.equal(await one(db,"select failed_attempts as value from private.otp_challenges where id=$1",[input.challengeRef]),5);
    }
  });

  await t.test("two simultaneous confirmations across stores yield a single committed mailbox", async () => {
    const a = await createFixture(db);
    const b = await createFixture(db);
    await db.query("update public.stores set owner_account_id=$1 where id=$2",[a.oldAccount,b.store]);
    b.email=a.email;
    const ta = (await start(db,a.store,a.owner,pinA)).token;
    const tb = (await start(db,b.store,b.owner,pinA)).token;
    const ca = await prepare(a,ta);
    await db.query(`update private.otp_challenges set issued_at=issued_at-interval '11 minutes',expires_at=expires_at-interval '11 minutes'
      where purpose='owner_email_current' and canonical_email=$1`,[a.email]);
    const cb = await prepare(b,tb);
    const other = await open();
    try {
      await other.query("set role service_role");
      const confirmB = () => one(other,`select public.owner_verify_email_change_otp($1,$2,$3,$4,$5,$6,$7) as value`,
        [b.store,hash(tb),b.emailB,cb.proofRef,cb.attemptId,cb.challengeRef,correctDigest]);
      const correctDigest = await one(db,"select otp_digest as value from private.otp_challenges where id=$1",[cb.challengeRef]);
      await db.query("begin");
      let results;
      try {
        // Hold the first lock in the canonical set until both connections are waiting.
        const first = [a.store,b.store].sort()[0];
        await db.query("select private.owner_rotation_lock_store($1)",[first]);
        results = Promise.all([confirm(a,ta,ca).then(r=>r.body),confirmB()]);
        await waitForVerificationLock(db,service);
        await waitForVerificationLock(db,other);
        await db.query("commit");
      } finally { await db.query("rollback"); }
      const responses = await results;
      assert.equal(responses.filter(x=>x.changed===true).length,1);
      assert.equal(responses.filter(x=>x.code==="A_OTP_UNAVAILABLE").length,1);
      const winner = responses[0].changed ? a.emailB : b.emailB;
      assert.equal(await one(db,"select canonical_email as value from private.owner_accounts where id=$1",[a.oldAccount]),winner);
      assert.equal(await one(db,"select count(*)::int as value from private.store_admin_log where action='owner_email_changed' and store_id=any($1::uuid[])",[[a.store,b.store]]),2);
      assert.equal(await one(db,"select count(*)::int as value from private.mail_dispatches where kind='email_change_notice' and canonical_email=$1",[a.email]),1);
      // A direct RPC winning does not schedule an Edge callback. Drain via a successful Edge receipt replay.
      if (!responses[0].changed) assertChanged(await confirm(b,tb,cb));
      await edge.flush();
    } finally { await other.end(); }
  });

  await t.test("old enrollment OTP cannot reserve a shop; fresh enrollment uses a new owner identity", async () => {
    const f = await createFixture(db);
    const token = (await start(db,f.store,f.owner,pinA)).token;
    const input = await prepare(f,token);
    const issue = async () => {
      const intent = randomUUID(), challenge = randomUUID();
      const result = await one(db,`select public.owner_request_create_otp($1,$2,$3,$7::inet,$4,$5,$6,extensions.gen_random_bytes(34),1) as value`,
        [uuid7(),intent,f.email,challenge,hash(intent),hash(challenge),fixtureIp(f.store)]);
      assert.equal(result.dispatchNew,true);
      return {intent,challenge};
    };
    const verify = ({intent,challenge}) => one(db,`select public.owner_verify_create($1,$2,$3,$4,$5,'Fresh shop','',false,$6) as value`,
      [uuid7(),intent,f.email,hash(challenge),hash(intent),pinA]);
    const old = await issue();
    assertChanged(await confirm(f,token,input));
    assert.equal((await verify(old)).code,"A_OTP_UNAVAILABLE");
    await db.query("update private.otp_challenges set issued_at=issued_at-interval '11 minutes',expires_at=expires_at-interval '11 minutes' where id=$1",[old.challenge]);
    const next = await verify(await issue());
    assert.equal(next.status,"accepted");
    assert.equal(await one(db,"select owner_account_id<>$2 as value from private.create_operations where id=$1",[next.operationId,f.oldAccount]),true);
    await edge.flush();
  });

  for (const state of ["unknown","accepted"]) {
    await t.test(`source ${state} reservation survives reconciliation; destination reservation stays exclusive`, async () => {
      const f = await createFixture(db);
      const token = (await start(db,f.store,f.owner,pinA)).token;
      const input = await prepare(f,token);
      const interval = state==="unknown" ? "1 hour" : "-1 second";
      const source = await reserve(db,f.oldAccount,f.email,state,interval);
      const dest = randomUUID();
      await db.query("insert into private.owner_accounts(id,canonical_email) values($1,$2)",[dest,f.emailB]);
      const target = await reserve(db,dest,f.emailB,state,interval);
      const denied = await confirm(f,token,input);
      assert.equal(denied.body.code,"NEW_EMAIL_UNAVAILABLE");
      await db.query("update private.create_operations set status='failed',resolved_at=now() where id=$1",[target]);
      assertChanged(await confirm(f,token,{...input,attemptId:uuid7()}));
      assert.equal(await one(db,"select status as value from private.create_operations where id=$1 and owner_account_id=$2",[source,f.oldAccount]),state);
    });
  }
  for (const outcome of ["commit","rollback"]) {
    await t.test("receipt waits for " + outcome + " across the OTP deadline", async () => {
      const f = await createFixture(db);
      const token = (await start(db,f.store,f.owner,pinA)).token;
      const input = await prepare(f,token);
      const reader = await open();
      try {
        await reader.query("set role service_role");
        // Move the nominal OTP expiry and the matching receipt to one DB wall-clock deadline.
        await db.query(`with times as materialized (select clock_timestamp()+interval '1 second' as cutoff),
          challenge as (update private.otp_challenges set issued_at=cutoff-interval '10 minutes', expires_at=cutoff
            from times where id=$1 returning issued_at)
          update private.owner_email_receipts r set issued_at=c.issued_at from challenge c where r.receipt_ref=$1`,[input.challengeRef]);
        await service.query("begin");
        try {
          assertChanged(await confirm(f,token,input));
          const read = one(reader,"select public.owner_read_email_change_receipt($1,$2,$3) as value",[f.store,hash(token),input.challengeRef]);
          await waitForVerificationLock(db,reader);
          await db.query(`select pg_sleep(greatest(0,extract(epoch from expires_at-clock_timestamp()))::double precision)
            from private.otp_challenges where id=$1`,[input.challengeRef]);
          await service.query(outcome);
          const result = await read;
          assert.equal(result.state,outcome==="commit" ? "changed" : "unchanged");
        } finally { await service.query("rollback"); }
      } finally { await reader.end(); }
      await edge.flush();
    });
  }
  await t.test("24h receipt is historical, owner scoped and independent of attempt retention", async () => {
    const a = await createFixture(db);
    const b = await createFixture(db);
    await db.query("update public.stores set owner_account_id=$1 where id=$2",[a.oldAccount,b.store]);
    const token = (await start(db,a.store,a.owner,pinA)).token;
    const input = await prepare(a,token);
    const ref = input.challengeRef;
    const read = async (shop,credential,id = ref) => {
      const reply = await edge.post(shop,credential,"readOwnerEmailReceipt",{receiptRef:id});
      assert.equal(reply.status,200);
      return reply.body;
    };
    const suppressed = await edge.post(a,token,"requestNewOwnerEmailOtp",{
      email:a.emailB,requestId:uuid7(),proofRef:input.proofRef,
    });
    assert.equal(suppressed.status,202);
    const shadowRef = suppressed.body.receipt.challengeRef;
    assert.equal(await one(db,"select count(*)::int as value from private.otp_challenges where id=$1",[shadowRef]),0);
    for (const id of [ref,shadowRef]) {
      const result = await read(a,token,id);
      assert.equal(result.state,"pending");
      assert.deepEqual(Object.keys(result).sort(),["refreshAfterMs","state"]);
      assert.ok(result.refreshAfterMs>0 && result.refreshAfterMs<=600_000);
    }
    assertChanged(await confirm(a,token,input));
    await edge.flush();
    const currentToken = (await start(db,a.store,a.owner,pinA)).token;
    const cashier = (await start(db,a.store,a.seed,fixturePin)).token;
    const ownerB = (await start(db,b.store,b.owner,pinA)).token;
    for (const rejected of [await read(b,ownerB),await read(a,cashier),await read(a,currentToken,randomUUID())])
      assert.deepEqual(rejected,{state:"unavailable"});
    const original = await read(a,currentToken);
    assert.equal(original.shopCount,2);
    assert.equal(original.state,"changed");
    assert.ok(Number.isSafeInteger(original.changedAt));
    const fields = ["changedAt","shopCount","state","refreshAfterMs"].sort();
    assert.deepEqual(Object.keys(original).sort(),fields);
    await db.query("update public.stores set owner_account_id=$1 where id=$2",[b.oldAccount,b.store]);
    await db.query("update private.owner_email_attempts set recorded_at=recorded_at-interval '2 hours' where attempt_id=$1",[input.attemptId]);
    await db.query("update private.owner_email_receipts set issued_at=clock_timestamp()-interval '23 hours 59 minutes' where receipt_ref=any($1)",[[ref,shadowRef]]);
    await one(db,"select public.owner_sweep_email_change_mail()");
    assert.equal(await one(db,"select count(*)::int as value from private.owner_email_attempts where attempt_id=$1",[input.attemptId]),0);
    const final = await read(a,currentToken);
    assert.ok(final.refreshAfterMs>0 && final.refreshAfterMs<=60_000);
    assert.deepEqual({...final,refreshAfterMs:0},{...original,refreshAfterMs:0});
    assert.equal((await read(a,currentToken,shadowRef)).state,"unchanged");
    await db.query("update public.stores set owner_account_id=$1 where id=$2",[b.oldAccount,a.store]);
    assert.deepEqual(await read(a,currentToken),{state:"unavailable"});
    await db.query("update public.stores set owner_account_id=$1 where id=$2",[a.oldAccount,a.store]);
    await db.query("update private.owner_email_receipts set issued_at=clock_timestamp()-interval '24 hours' where receipt_ref=$1",[ref]);
    assert.deepEqual(await read(a,currentToken),{state:"unavailable"});
    await one(db,"select public.owner_sweep_email_change_mail()");
    assert.equal(await one(db,"select count(*)::int as value from private.owner_email_receipts where receipt_ref=$1",[ref]),0);
    assert.deepEqual(await read(a,currentToken),{state:"unavailable"});
    for (const role of ["anon","authenticated"]) {
      assert.equal(await one(db,"select has_function_privilege($1,'public.owner_read_email_change_receipt(uuid,bytea,uuid)','execute') as value",[role]),false);
      assert.equal(await one(db,"select has_table_privilege($1,'private.owner_email_receipts','select') as value",[role]),false);
    }
  });
  await t.test("current mailbox, store role, signed ingress and proof are enforced", async () => {
    const f = await createFixture(db);
    const token = (await start(db,f.store,f.owner,pinA)).token;
    const cashier = (await start(db,f.store,f.seed,fixturePin)).token;
    const request = {email:f.email,requestId:uuid7()};
    assert.equal((await edge.post(f,cashier,"requestCurrentOwnerEmailOtp",request)).body.code,"OWNER_ROLE_REQUIRED");
    assert.equal((await edge.post(f,token,"requestCurrentOwnerEmailOtp",request,{signIngress:false})).status,503);
    const mismatch = await edge.post(f,token,"requestCurrentOwnerEmailOtp",{email:f.emailB,requestId:uuid7()});
    assert.equal(mismatch.status,202);
    await edge.flush();
    assert.equal(edge.mail.some(x=>x.to===f.emailB),false);
    assert.equal((await edge.post(f,token,"requestNewOwnerEmailOtp",{email:f.emailB,requestId:uuid7()})).body.code,"OWNER_PROOF_REQUIRED");
  });
});
