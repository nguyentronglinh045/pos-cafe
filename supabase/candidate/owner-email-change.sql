-- Apply after owner-ownership-transfer.sql. One owner identity can represent several stores.
begin;
alter table private.owner_accounts alter column canonical_email drop not null;
alter table private.otp_challenges drop constraint otp_challenges_purpose_check,
  add constraint otp_challenges_purpose_check check (purpose in
    ('create_store','store_key_rotation','owner_pin_reset','owner_transfer_current' ,'owner_transfer_recipient','owner_email_current','owner_email_new'));
alter table private.mail_dispatches
  drop constraint mail_dispatches_target_check,
  drop constraint mail_dispatches_otp_payload_check,
  add constraint mail_dispatches_target_check check (
    (kind in ('create_store_otp','rotation_otp','pin_reset_otp','transfer_otp','email_change_otp') and challenge_id is not null
      and operation_id is null and rotation_id is null and transfer_audit_id is null)
    or (kind = 'store_key' and challenge_id is null and operation_id is not null and rotation_id is null and transfer_audit_id is null)
    or (kind = 'rotation_store_key' and challenge_id is null and operation_id is null and rotation_id is not null and transfer_audit_id is null)
    or (kind = 'forgot_store_key' and challenge_id is null and operation_id is null and rotation_id is null and transfer_audit_id is null)
    or (kind in ('transfer_notice','email_change_notice') and challenge_id is null and operation_id is null and rotation_id is null and transfer_audit_id is not null)
  ),
  add constraint mail_dispatches_otp_payload_check check (
    (kind in ('create_store_otp','rotation_otp','pin_reset_otp','transfer_otp','email_change_otp') and status='queued') = (otp_encrypted is not null)
  );
create table private.owner_email_otp_scope (
  challenge_id uuid primary key references private.otp_challenges(id),
  store_id uuid not null references public.stores(id),
  owner_account_id uuid not null references private.owner_accounts(id),
  session_hash bytea not null check (octet_length(session_hash)=32),
  proof_id uuid references private.owner_action_proofs(id)
);
create index owner_email_otp_scope_owner on private.owner_email_otp_scope(owner_account_id);
create index owner_email_otp_scope_store on private.owner_email_otp_scope(store_id);
create index owner_email_otp_scope_proof on private.owner_email_otp_scope(proof_id);

create table private.owner_email_requests (
  request_id uuid primary key,
  store_id uuid not null,
  session_hash bytea not null check (octet_length(session_hash)=32),
  canonical_email private.owner_canonical_email not null,
  proof_id uuid,
  challenge_ref uuid not null,
  recorded_at timestamptz not null
);
create index owner_email_requests_time on private.owner_email_requests(recorded_at);

-- A second-step reference exists even if rate limits suppress mail.
create table private.owner_email_receipts (
  receipt_ref uuid primary key,
  store_id uuid not null,
  owner_id uuid not null,
  employee_id uuid not null,
  issued_at timestamptz not null,
  changed_at timestamptz,
  shop_count integer,
  check ((changed_at is null) = (shop_count is null)),
  check (shop_count > 0)
);
create index owner_email_receipts_time on private.owner_email_receipts(issued_at);
alter table private.owner_email_receipts enable row level security;
revoke all on private.owner_email_receipts from public,anon,authenticated,service_role;

create table private.owner_email_attempts (
  attempt_id uuid primary key,
  challenge_id uuid not null references private.owner_email_otp_scope(challenge_id),
  compared_digest bytea not null check (octet_length(compared_digest)=32),
  result jsonb not null,
  recorded_at timestamptz not null
);
create index owner_email_attempts_time on private.owner_email_attempts(recorded_at);
create index owner_email_attempts_challenge on private.owner_email_attempts(challenge_id);

alter table private.owner_email_otp_scope enable row level security;
alter table private.owner_email_requests enable row level security;
alter table private.owner_email_attempts enable row level security;
revoke all on private.owner_email_otp_scope,
  private.owner_email_requests,private.owner_email_attempts from public,anon,authenticated,service_role;


create function private.owner_action_actor_snapshot(p_store uuid,p_credential_hash bytea)
returns jsonb language plpgsql volatile set search_path=pg_catalog as $$
declare
  shop public.stores;
  staff public.employees;
  credential private.employee_sessions;
begin
  select * into shop from public.stores where id=p_store;
  if shop.id is null then return private.owner_error('AUTH_REQUIRED'); end if;
  if shop.status<>'active' then return private.owner_error('STORE_SUSPENDED'); end if;
  select * into credential from private.employee_sessions where store_id=p_store and token_hash=p_credential_hash;
  select * into staff from public.employees where store_id=p_store and id=credential.employee_id;
  if staff.id is null or not staff.is_active or credential.revoked_at is not null
    or credential.expires_at<=clock_timestamp() or credential.employee_revision<>staff.permission_revision then
    return private.owner_error('EMPLOYEE_SESSION_REQUIRED');
  end if;
  if staff.pin_change_required or credential.purpose<>'normal' then return private.owner_error('PIN_CHANGE_REQUIRED'); end if;
  if staff.role<>'owner' or not exists(select 1 from public.permission_roles where code='owner' and enabled) then
    return private.owner_error('OWNER_ROLE_REQUIRED');
  end if;
  return jsonb_build_object('owner',shop.owner_account_id,'employee',staff.id);
end;
$$;
revoke all on function private.owner_action_actor_snapshot(uuid,bytea) from public,anon,authenticated,service_role;

create or replace function private.owner_transfer_actor(p_store uuid,p_credential_hash bytea) returns jsonb
language plpgsql volatile set search_path=pg_catalog as $$
begin
  perform private.permission_catalog_share();
  return private.owner_action_actor_snapshot(p_store,p_credential_hash);
end;
$$;

-- Invalidate even a first-step code if a shop changes hands and eventually returns.
create function private.owner_cancel_email_on_transfer() returns trigger
language plpgsql set search_path=pg_catalog as $$
begin
  update private.otp_challenges c set status='superseded' from private.owner_email_otp_scope t
    where t.store_id=new.id and t.challenge_id=c.id and c.status='active';
  return new;
end;
$$;
create trigger owner_cancel_email_on_transfer after update of owner_account_id on public.stores
for each row when (old.owner_account_id is distinct from new.owner_account_id)
execute function private.owner_cancel_email_on_transfer();

create function public.owner_request_email_change_otp(
  p_store uuid,p_credential_hash bytea,p_email text,p_proof uuid,
  p_request_id uuid,p_source_ip inet,p_challenge_id uuid,p_otp_digest bytea,p_otp_encrypted bytea
) returns jsonb language plpgsql volatile security definer set search_path=pg_catalog set lock_timeout='3s' as $$
declare
  actor jsonb;
  owner_id uuid;
  owner_email private.owner_canonical_email;
  email private.owner_canonical_email;
  purpose_key text := case when p_proof is null then 'owner_email_current' else 'owner_email_new' end;
  req_time timestamptz := private.owner_uuid_v7_time(p_request_id);
  at_time timestamptz;
  day_start timestamptz;
  day_end timestamptz;
  last_issued timestamptz;
  recent_count bigint;
  daily_count bigint;
  prior private.owner_email_requests;
  replaced_challenges uuid[] := '{}';
  dispatched boolean := false;
begin
  if req_time is null or p_store is null
    or p_challenge_id is null or p_source_ip is null or octet_length(p_credential_hash) is distinct from 32
    or octet_length(p_otp_digest) is distinct from 32 or octet_length(p_otp_encrypted) is distinct from 34
    or masklen(p_source_ip) <> (case family(p_source_ip) when 4 then 32 else 128 end) then
    return private.owner_error('A_REQUEST_INVALID');
  end if;
  begin
    email := p_email;
  exception when check_violation then return private.owner_error('A_EMAIL_INVALID');
  end;
  if email is null then return private.owner_error('A_EMAIL_INVALID'); end if;
  perform pg_advisory_xact_lock(hashtextextended('owner-email-request:'||p_request_id,0));
  perform private.owner_rotation_lock_store(p_store);
  actor := private.owner_transfer_actor(p_store,p_credential_hash);
  if actor ? 'code' then return actor; end if;
  owner_id := (actor->>'owner')::uuid;
  select canonical_email into strict owner_email from private.owner_accounts where id=owner_id;
  select * into prior from private.owner_email_requests where request_id=p_request_id;
  if found then
    if prior.store_id<>p_store or prior.session_hash<>p_credential_hash or prior.canonical_email<>email
      or prior.proof_id is distinct from p_proof then
      return private.owner_error('A_REQUEST_ID_REUSED');
    end if;
  else
    if p_proof is not null and not exists(select 1 from private.owner_action_proofs p
        where p.id=p_proof and p.store_id=p_store and p.owner_account_id=owner_id and p.session_hash=p_credential_hash
          and p.purpose='change_email' and p.status='active') then
      return private.owner_error('OWNER_PROOF_REQUIRED');
    end if;
    if p_proof is not null and not exists(select 1 from private.owner_action_proofs
        where id=p_proof and expires_at>clock_timestamp()) then return private.owner_error('OWNER_PROOF_REQUIRED'); end if;
    if p_proof is not null and email=owner_email then return private.owner_error('NEW_EMAIL_UNAVAILABLE'); end if;
    if p_proof is not null or email=owner_email then
      perform pg_advisory_xact_lock(hashtextextended('owner-otp-email:'||email,0));
      perform pg_advisory_xact_lock(hashtextextended('owner-otp-ip:'||host(p_source_ip),0));
      perform pg_advisory_xact_lock(hashtextextended('owner-otp-project',0));
      select array(select c.id from private.otp_challenges c where c.status='active' and (
        (c.canonical_email=email and c.purpose=purpose_key) or
        (p_proof is not null and exists(select 1 from private.owner_email_otp_scope t
          where t.challenge_id=c.id and t.proof_id=p_proof)))
        order by c.id for update of c) into replaced_challenges;
    end if;
    at_time := clock_timestamp();
    if abs(extract(epoch from at_time-req_time))>1800 then return private.owner_error('A_REQUEST_ID_STALE',at_time); end if;
    actor := private.owner_transfer_actor(p_store,p_credential_hash);
    if actor ? 'code' then return actor; end if;
    if p_proof is not null and not exists(select 1 from private.owner_action_proofs
        where id=p_proof and expires_at>at_time) then return private.owner_error('OWNER_PROOF_REQUIRED'); end if;
    day_start := date_trunc('day',at_time at time zone 'Asia/Ho_Chi_Minh') at time zone 'Asia/Ho_Chi_Minh';
    day_end := (date_trunc('day',at_time at time zone 'Asia/Ho_Chi_Minh')+interval '1 day') at time zone 'Asia/Ho_Chi_Minh';
    select max(issued_at),count(*) filter(where issued_at>at_time-interval '15 minutes'),
      count(*) filter(where issued_at>=day_start and issued_at<day_end)
      into last_issued,recent_count,daily_count from private.otp_challenges
      where canonical_email=email and purpose=purpose_key;
    if (p_proof is not null or email=owner_email)
      and (last_issued is null or last_issued<=at_time-interval '10 minutes') and recent_count<3 and daily_count<10
      and private.owner_mail_ip_usage(p_source_ip,at_time)<10
      and private.owner_mail_project_usage(day_start,day_end)<400 then
      update private.otp_challenges set status='superseded' where id=any(replaced_challenges) and status='active';
      insert into private.create_intents(intent_id,canonical_email,input_digest,created_at)
        values(p_challenge_id,email,extensions.gen_random_bytes(32),at_time);
      insert into private.otp_challenges(id,intent_id,canonical_email,purpose,source_ip,issued_at,expires_at,otp_digest)
        values(p_challenge_id,p_challenge_id,email,purpose_key,p_source_ip,at_time,at_time+interval '10 minutes',p_otp_digest);
      insert into private.owner_email_otp_scope values
        (p_challenge_id,p_store,owner_id,p_credential_hash,p_proof);
      insert into private.mail_dispatches(kind,canonical_email,challenge_id,otp_encrypted,otp_encryption_version,queued_at)
        values('email_change_otp',email,p_challenge_id,p_otp_encrypted,1,at_time);
      dispatched := true;
    end if;
    if p_proof is not null then
      insert into private.owner_email_receipts(receipt_ref,store_id,owner_id,employee_id,issued_at)
        values(p_challenge_id,p_store,owner_id,(actor->>'employee')::uuid,at_time);
    end if;
    insert into private.owner_email_requests values
      (p_request_id,p_store,p_credential_hash,email,p_proof,
        p_challenge_id,at_time) returning * into prior;
  end if;
  return jsonb_build_object('challengeRef',prior.challenge_ref,'dispatchNew',dispatched,
    'serverNow',floor(extract(epoch from clock_timestamp())*1000)::bigint,
    'resendNotBefore',floor(extract(epoch from prior.recorded_at+interval '10 minutes')*1000)::bigint);
end;
$$;

create function private.owner_commit_email_change(
  p_store uuid, p_shops uuid[], p_owner uuid, p_old text, p_new text,
  p_session bytea, p_challenge uuid, p_proof uuid
) returns jsonb language plpgsql volatile set search_path=pg_catalog as $$
declare
  target_id uuid;
  mail_ids uuid[];
  challenges uuid[];
  audit_id bigint;
  at_time timestamptz;
  actor jsonb;
begin
  select array(select c.id from private.otp_challenges c where c.status='active' and (
    (c.purpose='create_store' and c.canonical_email=p_old)
    or exists(select 1 from private.owner_email_otp_scope x where x.challenge_id=c.id and x.store_id=any(p_shops))
    or exists(select 1 from private.owner_transfer_otp_scope x where x.challenge_id=c.id and x.store_id=any(p_shops))
    or exists(select 1 from private.owner_pin_reset_challenges x where x.challenge_id=c.id and x.store_id=any(p_shops))
    or exists(select 1 from private.rotation_otp_scope x where x.challenge_id=c.id and x.store_id=any(p_shops)))
    order by c.id for update) into challenges;
  perform pg_advisory_xact_lock(hashtextextended('owner-store-quota:'||least(p_old collate "C",p_new collate "C"),0));
  perform pg_advisory_xact_lock(hashtextextended('owner-store-quota:'||greatest(p_old collate "C",p_new collate "C"),0));
  select id into target_id from private.owner_accounts where canonical_email=p_new;
  -- T06 may have committed B while we waited. Use a fresh snapshot after locking its operation.
  perform 1 from private.create_operations where owner_account_id in (p_owner,target_id)
    or created_store_id=any(p_shops) order by id for update;
  -- T06 takes its operation lock before acquiring the owner FK key-share lock.
  perform 1 from private.owner_accounts where canonical_email in (p_old,p_new) order by id for update;
  if p_shops<>array(select id from public.stores where owner_account_id=p_owner order by id) then
    return private.owner_error('CREATE_VERIFY_UNAVAILABLE');
  end if;
  select array(select m.id from private.mail_dispatches m where m.status in ('queued','sending','unknown')
    and (exists(select 1 from private.key_mail_bindings b where b.mail_id=m.id and b.store_id=any(p_shops))
      or exists(select 1 from private.create_operations o where o.id=m.operation_id and o.created_store_id=any(p_shops)))
    order by m.id for update) into mail_ids;
  actor := private.owner_transfer_actor(p_store,p_session);
  if actor ? 'code' then return actor; end if;
  at_time := clock_timestamp();
  if not exists(select 1 from private.otp_challenges where id=p_challenge and expires_at>at_time) then
    return private.owner_error('A_OTP_EXPIRED');
  end if;
  if exists(select 1 from private.create_operations where owner_account_id=p_owner
      and status='accepted' and lease_expires_at>at_time)
    or exists(select 1 from private.store_key_rotations where store_id=any(p_shops) and status='pending')
    or exists(select 1 from private.mail_dispatches where id=any(mail_ids) and status in ('sending','unknown')) then
    return private.owner_error('CREATE_VERIFY_UNAVAILABLE');
  end if;
  if target_id=p_owner or exists(select 1 from public.stores where owner_account_id=target_id)
    or exists(select 1 from private.create_operations where owner_account_id=target_id and status in ('accepted','unknown')) then
    return private.owner_error('NEW_EMAIL_UNAVAILABLE');
  end if;
  update private.owner_accounts set canonical_email=null where id=target_id;
  update private.owner_accounts set canonical_email=p_new where id=p_owner;
  update private.otp_challenges set status=case when id=p_challenge then 'used' else 'superseded' end
    where id=any(challenges);
  update private.owner_action_proofs set status=case when id=p_proof then 'used' else 'cancelled' end
    where store_id=any(p_shops) and status='active';
  update private.create_operations set delivery_closed_at=at_time
    where created_store_id=any(p_shops) and delivery_closed_at is null;
  update private.mail_dispatches set canonical_email=p_new where id=any(mail_ids) and kind='rotation_store_key' and status='queued';
  delete from private.key_mail_bindings b using private.mail_dispatches m
    where b.mail_id=m.id and m.id=any(mail_ids) and m.status='queued' and b.store_id=any(p_shops) and b.purpose='forgot_key';
  update private.mail_dispatches m set status='failed_before_submit',resolved_at=at_time
    where m.id=any(mail_ids) and m.status='queued' and (m.kind='store_key' or (m.kind='forgot_store_key'
      and not exists(select 1 from private.key_mail_bindings b where b.mail_id=m.id)));
  with logged as (
    insert into private.store_admin_log(store_id,action,actor_kind,actor_owner_account_id)
      select id,'owner_email_changed','owner',p_owner from unnest(p_shops) id returning id,store_id
  ) select id into strict audit_id from logged where store_id=p_store;
  insert into private.mail_dispatches(kind,canonical_email,transfer_audit_id,queued_at)
    values('email_change_notice',p_old,audit_id,at_time);
  update private.owner_email_receipts set changed_at=at_time,shop_count=cardinality(p_shops)
    where receipt_ref=p_challenge and store_id=p_store and owner_id=p_owner;
  return jsonb_build_object('changed',true);
end;
$$;

create function public.owner_verify_email_change_otp(
  p_store uuid,p_credential_hash bytea,p_email text,p_proof uuid,
  p_attempt_id uuid,p_challenge_id uuid,p_otp_digest bytea
) returns jsonb language plpgsql volatile security definer set search_path=pg_catalog set lock_timeout='3s' as $$
declare
  actor jsonb;
  owner_id uuid;
  email private.owner_canonical_email;
  attempt_time timestamptz := private.owner_uuid_v7_time(p_attempt_id);
  at_time timestamptz;
  prior private.owner_email_attempts;
  challenge private.otp_challenges;
  scope private.owner_email_otp_scope;
  proof_id uuid;
  replaced_challenges uuid[];
  shops uuid[];
  shop_id uuid;
  previous_email private.owner_canonical_email;
  result jsonb;
begin
  if p_store is null or attempt_time is null or p_challenge_id is null
    or octet_length(p_credential_hash) is distinct from 32 or octet_length(p_otp_digest) is distinct from 32 then
    return private.owner_error('A_REQUEST_INVALID');
  end if;
  begin
    email := p_email;
  exception when check_violation then return private.owner_error('A_EMAIL_INVALID');
  end;
  if email is null then return private.owner_error('A_EMAIL_INVALID'); end if;
  actor := private.owner_action_actor_snapshot(p_store,p_credential_hash);
  if actor ? 'code' then return actor; end if;
  perform pg_advisory_xact_lock(hashtextextended('owner-email-attempt:'||p_attempt_id,0));
  if p_proof is null then
    perform private.owner_rotation_lock_store(p_store);
  else
    owner_id := (actor->>'owner')::uuid;
    select array(select id from public.stores where owner_account_id=owner_id order by id) into shops;
    foreach shop_id in array shops loop
      perform private.owner_rotation_lock_store(shop_id);
    end loop;
    if not (p_store=any(shops)) or not exists(select 1 from public.stores where id=p_store and owner_account_id=owner_id) then
      return private.owner_error('EMPLOYEE_SESSION_REQUIRED');
    end if;
    select canonical_email into strict previous_email from private.owner_accounts where id=owner_id;
    perform pg_advisory_xact_lock(hashtextextended('owner-otp-email:'||previous_email,0));
  end if;
  actor := private.owner_transfer_actor(p_store,p_credential_hash);
  if actor ? 'code' then return actor; end if;
  owner_id := (actor->>'owner')::uuid;
  select * into prior from private.owner_email_attempts where attempt_id=p_attempt_id;
  select * into scope from private.owner_email_otp_scope where challenge_id=coalesce(prior.challenge_id,p_challenge_id)
    and store_id=p_store and owner_account_id=owner_id and session_hash=p_credential_hash;
  if scope.challenge_id is not null then
    select * into strict challenge from private.otp_challenges where id=scope.challenge_id for update;
  end if;
  if prior.attempt_id is null and p_proof is null and challenge.status='active'
    and challenge.otp_digest=p_otp_digest then
    select array(select c.id from private.otp_challenges c where c.status='active'
      and exists(select 1 from private.owner_email_otp_scope t join private.owner_action_proofs p on p.id=t.proof_id
        where t.challenge_id=c.id and p.store_id=p_store and p.purpose='change_email' and p.status='active')
      order by c.id for update of c) into replaced_challenges;
  end if;
  actor := private.owner_transfer_actor(p_store,p_credential_hash);
  if actor ? 'code' then return actor; end if;
  at_time := clock_timestamp();
  if prior.attempt_id is not null then
    if challenge.id is null then return private.owner_error('A_ATTEMPT_ID_REUSED'); end if;
    if p_challenge_id<>prior.challenge_id or p_otp_digest<>prior.compared_digest or email<>challenge.canonical_email
      or p_proof is distinct from scope.proof_id then
      if challenge.status='active' and challenge.expires_at>at_time then perform private.owner_count_wrong(challenge.id); end if;
      return private.owner_error('A_ATTEMPT_ID_REUSED');
    end if;
    return prior.result;
  end if;
  if abs(extract(epoch from at_time-attempt_time))>1800 then return private.owner_error('A_REQUEST_ID_STALE',at_time); end if;
  if challenge.id is null or email<>challenge.canonical_email
    or p_proof is distinct from scope.proof_id then
    return private.owner_error('A_OTP_UNAVAILABLE');
  end if;
  if p_proof is null and not exists(select 1 from private.owner_accounts
      where id=owner_id and canonical_email=email) then return private.owner_error('A_OTP_UNAVAILABLE'); end if;
  -- The proof was required to be unexpired when the second OTP was issued.
  -- That OTP has its own lifetime, but replacing or cancelling the proof revokes it.
  if p_proof is not null and not exists(select 1 from private.owner_action_proofs
      where id=p_proof and purpose='change_email' and status='active' and store_id=p_store
        and owner_account_id=owner_id and session_hash=p_credential_hash) then
    return private.owner_error('A_OTP_UNAVAILABLE');
  end if;
  if at_time>=challenge.expires_at then return private.owner_error('A_OTP_EXPIRED'); end if;
  if challenge.status='locked' then return private.owner_error('A_OTP_ATTEMPTS_EXCEEDED'); end if;
  if challenge.status<>'active' then return private.owner_error('A_OTP_UNAVAILABLE'); end if;
  if challenge.otp_digest is distinct from p_otp_digest then
    perform private.owner_count_wrong(challenge.id);
    result := private.owner_error('A_OTP_INVALID');
  elsif p_proof is null then
    update private.otp_challenges set status='superseded' where id=any(replaced_challenges) and status='active';
    update private.owner_action_proofs set status='replaced' where store_id=p_store and purpose='change_email' and status='active';
    insert into private.owner_action_proofs(purpose,store_id,owner_account_id,session_hash,expires_at)
      values('change_email',p_store,owner_id,p_credential_hash,at_time+interval '10 minutes') returning id into proof_id;
    update private.otp_challenges set status='used' where id=challenge.id;
    result := jsonb_build_object('proofRef',proof_id);
  else
    result := private.owner_commit_email_change(p_store,shops,owner_id,previous_email,email,p_credential_hash,p_challenge_id,p_proof);
    if result->>'code' in ('AUTH_REQUIRED','EMPLOYEE_SESSION_REQUIRED','PIN_CHANGE_REQUIRED',
      'OWNER_ROLE_REQUIRED','STORE_SUSPENDED','CREATE_VERIFY_UNAVAILABLE') then return result; end if;
  end if;
  insert into private.owner_email_attempts values(p_attempt_id,challenge.id,p_otp_digest,result,clock_timestamp());
  return result;
end;
$$;

create function public.owner_read_email_change_receipt(p_store uuid,p_credential_hash bytea,p_receipt uuid)
returns jsonb language plpgsql volatile security definer set search_path=pg_catalog set lock_timeout='3s' as $$
declare
  actor jsonb;
  receipt private.owner_email_receipts;
  at_time timestamptz;
begin
  -- Confirm and ownership changes take this same store authority lock exclusively.
  perform pg_advisory_xact_lock_shared(hashtextextended('store-authority:' || p_store::text,0));
  actor := private.owner_transfer_actor(p_store,p_credential_hash);
  if actor ? 'code' then return jsonb_build_object('state','unavailable'); end if;
  select * into receipt from private.owner_email_receipts where receipt_ref=p_receipt
    and store_id=p_store and owner_id=(actor->>'owner')::uuid and employee_id=(actor->>'employee')::uuid;
  at_time := clock_timestamp();
  if not found or at_time>=receipt.issued_at+interval '24 hours' then
    return jsonb_build_object('state','unavailable');
  end if;
  if receipt.changed_at is not null then
    return jsonb_build_object('state','changed','shopCount',receipt.shop_count,
      'refreshAfterMs',ceil(extract(epoch from receipt.issued_at+interval '24 hours'-at_time)*1000)::bigint,
      'changedAt',floor(extract(epoch from receipt.changed_at)*1000)::bigint);
  end if;
  if at_time>=receipt.issued_at+interval '10 minutes' then
    return jsonb_build_object('state','unchanged',
      'refreshAfterMs',ceil(extract(epoch from receipt.issued_at+interval '24 hours'-at_time)*1000)::bigint);
  end if;
  return jsonb_build_object('state','pending',
    'refreshAfterMs',ceil(extract(epoch from receipt.issued_at+interval '10 minutes'-at_time)*1000)::bigint);
end;
$$;
revoke all on function public.owner_read_email_change_receipt(uuid,bytea,uuid) from public,anon,authenticated,service_role;
grant execute on function public.owner_read_email_change_receipt(uuid,bytea,uuid) to service_role;

create function private.owner_email_mail_valid(p_challenge uuid,p_email text,p_at timestamptz)
returns boolean language sql stable set search_path=pg_catalog as $$
  select exists(
    select 1 from private.owner_email_otp_scope t
    join private.otp_challenges c on c.id=t.challenge_id and c.status='active' and c.expires_at>p_at
    join public.stores s on s.id=t.store_id and s.owner_account_id=t.owner_account_id and s.status='active'
    join private.owner_accounts a on a.id=s.owner_account_id
    join private.employee_sessions x on x.store_id=t.store_id and x.token_hash=t.session_hash
      and x.revoked_at is null and x.purpose='normal' and x.expires_at>p_at
    join public.employees e on e.id=x.employee_id and e.store_id=x.store_id and e.role='owner'
      and e.is_active and not e.pin_change_required and e.permission_revision=x.employee_revision
    join public.permission_roles r on r.code=e.role and r.enabled
    where t.challenge_id=p_challenge and c.canonical_email=p_email and (
      (t.proof_id is null and c.canonical_email=a.canonical_email)
      or (t.proof_id is not null
        and exists(select 1 from private.owner_action_proofs p where p.id=t.proof_id and p.status='active' and p.purpose='change_email'))));
$$;

-- Issuance and SMTP authorization serialize on the same store and challenge.
create function public.owner_claim_email_change_mail(p_kind text)
returns jsonb language plpgsql volatile security definer set search_path=pg_catalog as $$
declare
  delivery private.mail_dispatches;
  scope private.owner_email_otp_scope;
  at_time timestamptz;
  token uuid;
begin
  if p_kind not in ('email_change_otp','email_change_notice') or p_kind is null then return null; end if;
  select * into delivery from private.mail_dispatches where kind=p_kind and status='queued' order by queued_at,id limit 1;
  if not found then return null; end if;
  if p_kind='email_change_otp' then
    select * into strict scope from private.owner_email_otp_scope where challenge_id=delivery.challenge_id;
    perform private.owner_rotation_lock_store(scope.store_id);
    perform 1 from private.otp_challenges where id=scope.challenge_id for update;
  end if;
  select * into delivery from private.mail_dispatches where id=delivery.id and status='queued' for update;
  if not found then return null; end if;
  at_time := clock_timestamp();
  if p_kind='email_change_otp' and not private.owner_email_mail_valid(delivery.challenge_id,delivery.canonical_email,at_time) then
    update private.mail_dispatches set status='failed_before_submit',resolved_at=at_time,
      otp_encrypted=null,otp_encryption_version=null where id=delivery.id;
    return null;
  end if;
  token := gen_random_uuid();
  update private.mail_dispatches set status='sending',claim_token=token,claim_expires_at=at_time+interval '60 seconds',
    otp_encrypted=null,otp_encryption_version=null where id=delivery.id;
  return jsonb_strip_nulls(jsonb_build_object(
    'state','claimed','id',delivery.id,'claimToken',token,'email',delivery.canonical_email,
    'challengeId',delivery.challenge_id,'storeId',scope.store_id,
    'otpEncrypted',encode(delivery.otp_encrypted,'hex'),'otpEncryptionVersion',delivery.otp_encryption_version));
end;
$$;

create function public.owner_authorize_email_change_submit(p_id uuid,p_claim_token uuid)
returns jsonb language plpgsql volatile security definer set search_path=pg_catalog as $$
declare
  delivery private.mail_dispatches;
  scope private.owner_email_otp_scope;
  at_time timestamptz;
  deadline timestamptz;
begin
  select * into delivery from private.mail_dispatches where id=p_id and kind in ('email_change_otp','email_change_notice');
  if not found then return null; end if;
  if delivery.kind='email_change_otp' then
    select * into strict scope from private.owner_email_otp_scope where challenge_id=delivery.challenge_id;
    perform private.owner_rotation_lock_store(scope.store_id);
    select expires_at into deadline from private.otp_challenges where id=scope.challenge_id for update;
  end if;
  select * into strict delivery from private.mail_dispatches where id=p_id for update;
  at_time := clock_timestamp();
  if delivery.status<>'sending' or delivery.claim_token is distinct from p_claim_token
    or delivery.submit_authorized_at is not null or at_time>=delivery.claim_expires_at then return null; end if;
  if delivery.kind='email_change_otp' and not private.owner_email_mail_valid(delivery.challenge_id,delivery.canonical_email,at_time) then
    update private.mail_dispatches set status='failed_before_submit',resolved_at=at_time where id=p_id;
    return null;
  end if;
  update private.mail_dispatches set submit_authorized_at=at_time where id=p_id;
  return jsonb_build_object('allowed',true,'serverNow',floor(extract(epoch from at_time)*1000)::bigint,
    'deadline',floor(extract(epoch from least(deadline,delivery.claim_expires_at))*1000)::bigint);
end;
$$;

create function public.owner_finish_email_change_mail(p_id uuid,p_claim_token uuid,p_status text)
returns boolean language sql volatile security definer set search_path=pg_catalog as $$
  with finished as (
    update private.mail_dispatches set status=p_status,resolved_at=clock_timestamp()
    where id=p_id and kind in ('email_change_otp','email_change_notice') and status='sending'
      and claim_token=p_claim_token and claim_expires_at>clock_timestamp()
      and p_status in ('submitted','rejected','failed_before_submit','unknown')
      and (p_status not in ('submitted','rejected') or submit_authorized_at is not null) returning 1
  ) select exists(select 1 from finished);
$$;

create function public.owner_sweep_email_change_mail() returns void
language plpgsql volatile security definer set search_path=pg_catalog as $$
declare mail_id uuid;
begin
  for mail_id in
    select m.id from private.mail_dispatches m join private.otp_challenges c on c.id=m.challenge_id
    where m.kind='email_change_otp' and m.status='queued' and (c.status<>'active' or c.expires_at<=clock_timestamp())
    order by m.queued_at,m.id for update of c skip locked
  loop
    update private.mail_dispatches set status='failed_before_submit',otp_encrypted=null,
      otp_encryption_version=null,resolved_at=clock_timestamp() where id=mail_id and status='queued';
  end loop;
  delete from private.owner_email_receipts where issued_at<=clock_timestamp()-interval '24 hours';
  delete from private.owner_email_attempts where recorded_at<clock_timestamp()-interval '90 minutes';
  delete from private.owner_email_requests where recorded_at<clock_timestamp()-interval '90 minutes';
end;
$$;


revoke all on function private.owner_cancel_email_on_transfer(),private.owner_email_mail_valid(uuid,text,timestamptz),
  private.owner_commit_email_change(uuid,uuid[],uuid,text,text,bytea,uuid,uuid) from public,anon,authenticated,service_role;
revoke all on function public.owner_request_email_change_otp(uuid,bytea,text,uuid,uuid,inet,uuid,bytea,bytea),
  public.owner_verify_email_change_otp(uuid,bytea,text,uuid,uuid,uuid,bytea),
  public.owner_claim_email_change_mail(text),public.owner_authorize_email_change_submit(uuid,uuid),
  public.owner_finish_email_change_mail(uuid,uuid,text),public.owner_sweep_email_change_mail() from public,anon,authenticated,service_role;
grant execute on function public.owner_request_email_change_otp(uuid,bytea,text,uuid,uuid,inet,uuid,bytea,bytea),
  public.owner_verify_email_change_otp(uuid,bytea,text,uuid,uuid,uuid,bytea),
  public.owner_claim_email_change_mail(text),public.owner_authorize_email_change_submit(uuid,uuid),
  public.owner_finish_email_change_mail(uuid,uuid,text),public.owner_sweep_email_change_mail() to service_role;
notify pgrst,'reload schema';
commit;
