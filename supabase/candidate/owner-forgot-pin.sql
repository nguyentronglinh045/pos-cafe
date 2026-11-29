-- Apply after the T08 Store Key candidates and their staged receipt update.
begin;

alter table private.otp_challenges drop constraint otp_challenges_purpose_check,
  add constraint otp_challenges_purpose_check check (purpose in ('create_store','store_key_rotation','owner_pin_reset'));
alter table private.mail_dispatches drop constraint mail_dispatches_target_check,
  drop constraint mail_dispatches_otp_payload_check,
  add constraint mail_dispatches_target_check check (
    (kind in ('create_store_otp','rotation_otp','pin_reset_otp') and challenge_id is not null and operation_id is null and rotation_id is null)
    or (kind = 'store_key' and challenge_id is null and operation_id is not null and rotation_id is null)
    or (kind = 'rotation_store_key' and challenge_id is null and operation_id is null and rotation_id is not null)
    or (kind = 'forgot_store_key' and challenge_id is null and operation_id is null and rotation_id is null)
  ),
  add constraint mail_dispatches_otp_payload_check check (
    (kind in ('create_store_otp','rotation_otp','pin_reset_otp') and status='queued') = (otp_encrypted is not null)
  );

create table private.owner_pin_reset_challenges (
  challenge_id uuid primary key references private.otp_challenges(id),
  store_id uuid not null,
  employee_id uuid not null,
  owner_account_id uuid not null
);
create table private.owner_pin_reset_requests (
  request_id uuid primary key,
  store_id uuid not null,
  employee_id uuid not null,
  owner_account_id uuid not null,
  email private.owner_canonical_email not null,
  challenge_ref uuid not null,
  recorded_at timestamptz not null
);
create table private.owner_pin_reset_attempts (
  attempt_id uuid primary key,
  challenge_id uuid not null references private.owner_pin_reset_challenges(challenge_id),
  compared_digest bytea not null check (octet_length(compared_digest)=32),
  outcome text not null check (outcome in ('reset','invalid')),
  recorded_at timestamptz not null
);
create index owner_pin_reset_requests_time_idx on private.owner_pin_reset_requests(recorded_at);
create index owner_pin_reset_attempts_time_idx on private.owner_pin_reset_attempts(recorded_at);
alter table private.owner_pin_reset_challenges enable row level security;
alter table private.owner_pin_reset_requests enable row level security;
alter table private.owner_pin_reset_attempts enable row level security;
revoke all on private.owner_pin_reset_challenges, private.owner_pin_reset_requests, private.owner_pin_reset_attempts
  from public, anon, authenticated, service_role;

create function private.owner_pin_reset_target(p_store uuid,p_employee uuid) returns jsonb
language sql stable set search_path=pg_catalog as $$
  select case
    when s.id is null then private.owner_error('AUTH_REQUIRED')
    when s.status <> 'active' then private.owner_error('STORE_SUSPENDED')
    when a.id is null or e.id is null or r.code is null then private.owner_error('OWNER_ROLE_REQUIRED')
    else jsonb_build_object('owner',a.id)
  end
  from (values(p_store)) requested(id)
  left join public.stores s on s.id=requested.id
  left join private.owner_accounts a on a.id=s.owner_account_id
  left join public.employees e on e.store_id=s.id and e.id=p_employee and e.is_active and e.role='owner'
  left join public.permission_roles r on r.code=e.role and r.enabled;
$$;

-- This is a purpose-specific capability, separate from the pre-PIN roster projection.
create function public.owner_can_reset_pin(p_store uuid,p_employee uuid) returns boolean
language sql stable security definer set search_path=pg_catalog as $$
  select private.owner_pin_reset_target(p_store,p_employee) ? 'owner';
$$;

create function public.owner_request_pin_reset_otp(
  p_store uuid,p_employee uuid,p_request_id uuid,p_source_ip inet,p_challenge_id uuid,
  p_otp_digest bytea,p_otp_encrypted bytea
) returns jsonb language plpgsql volatile security definer set search_path=pg_catalog as $$
declare
  request_time timestamptz := private.owner_uuid_v7_time(p_request_id);
  at_time timestamptz;
  day_start timestamptz;
  day_end timestamptz;
  last_issued timestamptz;
  recent_count integer;
  day_count integer;
  context jsonb;
  actor uuid;
  owner_email private.owner_canonical_email;
  prior private.owner_pin_reset_requests;
  intent uuid;
  issued boolean := false;
begin
  if p_store is null or p_employee is null or request_time is null
    or p_source_ip is null or masklen(p_source_ip) <> (case family(p_source_ip) when 4 then 32 else 128 end)
    or p_challenge_id is null or octet_length(p_otp_digest) is distinct from 32
    or octet_length(p_otp_encrypted) is distinct from 34 then
    return private.owner_error('A_REQUEST_INVALID');
  end if;
  perform pg_advisory_xact_lock(hashtextextended('owner-pin-reset-request:'||p_request_id,0));
  perform private.permission_identity_lock(p_store,p_employee,false);
  context := private.owner_pin_reset_target(p_store,p_employee);
  if context ? 'code' then return context; end if;
  actor := (context->>'owner')::uuid;
  select canonical_email into strict owner_email from private.owner_accounts where id=actor for share;

  select * into prior from private.owner_pin_reset_requests where request_id=p_request_id;
  if found and (prior.store_id<>p_store or prior.employee_id<>p_employee
    or prior.owner_account_id<>actor or prior.email<>owner_email) then
    return private.owner_error('A_REQUEST_ID_REUSED');
  end if;
  if not found then
    perform pg_advisory_xact_lock(hashtextextended('owner-otp-email:'||owner_email,0));
    perform pg_advisory_xact_lock(hashtextextended('owner-otp-ip:'||host(p_source_ip),0));
    perform pg_advisory_xact_lock(hashtextextended('owner-otp-project',0));
    at_time := clock_timestamp();
    if abs(extract(epoch from at_time-request_time))>1800 then
      return private.owner_error('A_REQUEST_ID_STALE',at_time);
    end if;
    day_start := date_trunc('day',at_time at time zone 'Asia/Ho_Chi_Minh') at time zone 'Asia/Ho_Chi_Minh';
    day_end := (date_trunc('day',at_time at time zone 'Asia/Ho_Chi_Minh')+interval '1 day') at time zone 'Asia/Ho_Chi_Minh';
    select max(issued_at),count(*) filter(where issued_at>at_time-interval '15 minutes'),
      count(*) filter(where issued_at>=day_start and issued_at<day_end)
      into last_issued,recent_count,day_count
      from private.otp_challenges where canonical_email=owner_email and purpose='owner_pin_reset';
    if (last_issued is null or last_issued<=at_time-interval '10 minutes') and recent_count<3 and day_count<10
      and private.owner_mail_ip_usage(p_source_ip,at_time)<10
      and private.owner_mail_project_usage(day_start,day_end)<400 then
      update private.otp_challenges set status='superseded'
        where canonical_email=owner_email and purpose='owner_pin_reset' and status='active';
      intent := gen_random_uuid();
      insert into private.create_intents(intent_id,canonical_email,input_digest,created_at)
        values(intent,owner_email,p_otp_digest,at_time);
      insert into private.otp_challenges(id,intent_id,canonical_email,purpose,source_ip,issued_at,expires_at,otp_digest)
        values(p_challenge_id,intent,owner_email,'owner_pin_reset',p_source_ip,at_time,at_time+interval '10 minutes',p_otp_digest);
      insert into private.owner_pin_reset_challenges values(p_challenge_id,p_store,p_employee,actor);
      insert into private.mail_dispatches(kind,canonical_email,challenge_id,otp_encrypted,otp_encryption_version,queued_at)
        values('pin_reset_otp',owner_email,p_challenge_id,p_otp_encrypted,1,at_time);
      issued := true;
    end if;
    insert into private.owner_pin_reset_requests values(p_request_id,p_store,p_employee,actor,owner_email,
      case when issued then p_challenge_id else p_request_id end,at_time) returning * into prior;
  end if;
  return jsonb_build_object('challengeRef',prior.challenge_ref,'dispatchNew',issued,
    'serverNow',floor(extract(epoch from clock_timestamp())*1000)::bigint,
    'resendNotBefore',floor(extract(epoch from prior.recorded_at+interval '10 minutes')*1000)::bigint);
end;
$$;

create function private.owner_pin_reset_record_wrong_code(p_challenge uuid) returns void
language sql volatile set search_path=pg_catalog as $$
  update private.otp_challenges set failed_attempts=failed_attempts+1,
    status=case when failed_attempts=4 then 'locked' else 'active' end where id=p_challenge;
$$;

create function public.owner_verify_pin_reset_otp(
  p_store uuid,p_employee uuid,p_attempt_id uuid,p_challenge_id uuid,p_otp_digest bytea,p_new_pin text
) returns jsonb language plpgsql volatile security definer set search_path=pg_catalog as $$
declare
  attempt_time timestamptz := private.owner_uuid_v7_time(p_attempt_id);
  context jsonb;
  actor uuid;
  challenge private.otp_challenges;
  prior private.owner_pin_reset_attempts;
  owner_email private.owner_canonical_email;
  at_time timestamptz;
  new_hash text;
begin
  if p_store is null or p_employee is null or attempt_time is null or p_challenge_id is null
    or octet_length(p_otp_digest) is distinct from 32 or not coalesce(p_new_pin ~ '^[0-9]{6}$',false) then
    return private.owner_error('A_REQUEST_INVALID');
  end if;
  perform pg_advisory_xact_lock(hashtextextended('owner-pin-reset-attempt:'||p_attempt_id,0));
  perform private.permission_identity_lock(p_store,p_employee,true);
  context := private.owner_pin_reset_target(p_store,p_employee);
  if context ? 'code' then return context; end if;
  actor := (context->>'owner')::uuid;

  select * into prior from private.owner_pin_reset_attempts where attempt_id=p_attempt_id;
  select c.* into challenge from private.otp_challenges c join private.owner_pin_reset_challenges t on t.challenge_id=c.id
    where c.id=coalesce(prior.challenge_id,p_challenge_id) and c.purpose='owner_pin_reset'
      and t.store_id=p_store and t.employee_id=p_employee and t.owner_account_id=actor for update of c;
  select canonical_email into strict owner_email from private.owner_accounts where id=actor for share;
  at_time := clock_timestamp();
  if prior.attempt_id is not null then
    if challenge.id is null or challenge.canonical_email<>owner_email then
      return private.owner_error('A_ATTEMPT_ID_REUSED');
    end if;
    if prior.challenge_id<>p_challenge_id or prior.compared_digest<>p_otp_digest then
      if challenge.status='active' and challenge.expires_at>at_time then
        perform private.owner_pin_reset_record_wrong_code(challenge.id);
      end if;
      return private.owner_error('A_ATTEMPT_ID_REUSED');
    end if;
    return case when prior.outcome='reset' then jsonb_build_object('ok',true) else private.owner_error('A_OTP_INVALID') end;
  end if;
  if abs(extract(epoch from at_time-attempt_time))>1800 then return private.owner_error('A_REQUEST_ID_STALE',at_time); end if;
  if challenge.id is null or challenge.canonical_email<>owner_email then return private.owner_error('A_OTP_UNAVAILABLE'); end if;
  if at_time>=challenge.expires_at then return private.owner_error('A_OTP_EXPIRED'); end if;
  if challenge.status='locked' then return private.owner_error('A_OTP_ATTEMPTS_EXCEEDED'); end if;
  if challenge.status<>'active' then return private.owner_error('A_OTP_UNAVAILABLE'); end if;
  if challenge.otp_digest is distinct from p_otp_digest then
    perform private.owner_pin_reset_record_wrong_code(challenge.id);
    insert into private.owner_pin_reset_attempts values(p_attempt_id,challenge.id,p_otp_digest,'invalid',at_time);
    return private.owner_error('A_OTP_INVALID');
  end if;
  if exists(select 1 from public.employees where store_id=p_store and id=p_employee
    and passcode_hash=extensions.crypt(p_new_pin,passcode_hash)) then
    return private.owner_error('PIN_REUSE_NOT_ALLOWED');
  end if;
  new_hash := extensions.crypt(p_new_pin,extensions.gen_salt('bf'));
  at_time := clock_timestamp();
  if at_time>=challenge.expires_at then return private.owner_error('A_OTP_EXPIRED'); end if;
  update public.employees set passcode_hash=new_hash,pin_change_required=false,permission_revision=permission_revision+1
    where store_id=p_store and id=p_employee;
  update private.employee_sessions set revoked_at=at_time where store_id=p_store and employee_id=p_employee and revoked_at is null;
  insert into public.store_change_signals values(p_store,'permission',1,p_attempt_id,p_employee)
    on conflict(store_id,topic) do update set revision=public.store_change_signals.revision+1,
      event_id=p_attempt_id,target_id=p_employee;
  insert into private.store_admin_log(store_id,action,actor_kind,actor_owner_account_id)
    values(p_store,'owner_pin_reset','owner',actor);
  update private.otp_challenges set status='used' where id=challenge.id;
  insert into private.owner_pin_reset_attempts values(p_attempt_id,challenge.id,p_otp_digest,'reset',at_time);
  return jsonb_build_object('ok',true);
end;
$$;

create function private.owner_pin_reset_mail_valid(p_challenge uuid,p_time timestamptz) returns boolean
language sql stable set search_path=pg_catalog as $$
  select exists(select 1 from private.otp_challenges c join private.owner_pin_reset_challenges t on t.challenge_id=c.id
    join public.stores s on s.id=t.store_id and s.owner_account_id=t.owner_account_id and s.status='active'
    join public.employees e on e.store_id=s.id and e.id=t.employee_id and e.is_active and e.role='owner'
    join public.permission_roles r on r.code=e.role and r.enabled
    join private.owner_accounts a on a.id=s.owner_account_id and a.canonical_email=c.canonical_email
    where c.id=p_challenge and c.purpose='owner_pin_reset' and c.status='active' and c.expires_at>p_time);
$$;

create function public.owner_claim_pin_reset_otp_mail() returns jsonb
language plpgsql volatile security definer set search_path=pg_catalog as $$
declare
  delivery private.mail_dispatches;
  target private.owner_pin_reset_challenges;
  token uuid;
  at_time timestamptz;
begin
  select * into delivery from private.mail_dispatches where kind='pin_reset_otp' and status='queued' order by queued_at,id limit 1;
  if not found then return null; end if;
  select * into strict target from private.owner_pin_reset_challenges where challenge_id=delivery.challenge_id;
  perform private.permission_identity_lock(target.store_id,target.employee_id,false);
  perform 1 from private.otp_challenges where id=target.challenge_id for update;
  perform 1 from private.owner_accounts where id=target.owner_account_id for share;
  select * into delivery from private.mail_dispatches where id=delivery.id and status='queued' for update;
  if not found then return null; end if;
  at_time := clock_timestamp();
  if not private.owner_pin_reset_mail_valid(target.challenge_id,at_time) then
    update private.mail_dispatches set status='failed_before_submit',resolved_at=at_time,
      otp_encrypted=null,otp_encryption_version=null where id=delivery.id;
    return null;
  end if;
  token := gen_random_uuid();
  update private.mail_dispatches set status='sending',claim_token=token,claim_expires_at=at_time+interval '60 seconds',
    otp_encrypted=null,otp_encryption_version=null where id=delivery.id;
  return jsonb_build_object('state','claimed','id',delivery.id,'claimToken',token,'challengeId',target.challenge_id,
    'storeId',target.store_id,'email',delivery.canonical_email,'otpEncrypted',encode(delivery.otp_encrypted,'hex'),
    'otpEncryptionVersion',delivery.otp_encryption_version);
end;
$$;

create function public.owner_authorize_pin_reset_otp_submit(p_id uuid,p_claim_token uuid) returns jsonb
language plpgsql volatile security definer set search_path=pg_catalog as $$
declare
  delivery private.mail_dispatches;
  target private.owner_pin_reset_challenges;
  expires timestamptz;
  at_time timestamptz;
begin
  select t.* into target from private.mail_dispatches m join private.owner_pin_reset_challenges t
    on t.challenge_id=m.challenge_id where m.id=p_id and m.kind='pin_reset_otp';
  if not found then return null; end if;
  perform private.permission_identity_lock(target.store_id,target.employee_id,false);
  select expires_at into expires from private.otp_challenges where id=target.challenge_id for update;
  perform 1 from private.owner_accounts where id=target.owner_account_id for share;
  select * into delivery from private.mail_dispatches where id=p_id for update;
  at_time := clock_timestamp();
  if delivery.status is distinct from 'sending' or delivery.claim_token is distinct from p_claim_token
    or delivery.submit_authorized_at is not null or at_time>=delivery.claim_expires_at then return null; end if;
  if not private.owner_pin_reset_mail_valid(target.challenge_id,at_time) then
    update private.mail_dispatches set status='failed_before_submit',resolved_at=at_time where id=p_id;
    return null;
  end if;
  update private.mail_dispatches set submit_authorized_at=at_time where id=p_id;
  return jsonb_build_object('allowed',true,'serverNow',floor(extract(epoch from at_time)*1000)::bigint,
    'deadline',floor(extract(epoch from least(expires,delivery.claim_expires_at))*1000)::bigint);
end;
$$;

create function public.owner_finish_pin_reset_otp_mail(p_id uuid,p_claim_token uuid,p_status text) returns boolean
language sql volatile security definer set search_path=pg_catalog as $$
  with finished as (
    update private.mail_dispatches set status=p_status,resolved_at=clock_timestamp()
    where id=p_id and kind='pin_reset_otp' and status='sending' and claim_token=p_claim_token
      and claim_expires_at>clock_timestamp() and p_status in ('submitted','rejected','failed_before_submit','unknown')
      and (p_status not in ('submitted','rejected') or submit_authorized_at is not null) returning 1
  ) select exists(select 1 from finished);
$$;

create function public.owner_sweep_pin_reset_otp() returns void
language plpgsql volatile security definer set search_path=pg_catalog as $$
declare
  target_mail uuid;
begin
  for target_mail in
    select m.id from private.mail_dispatches m join private.otp_challenges c on c.id=m.challenge_id
    where m.kind='pin_reset_otp' and m.status='queued' and (c.status<>'active' or c.expires_at<=clock_timestamp())
    order by m.queued_at,m.id for update of c skip locked
  loop
    update private.mail_dispatches set status='failed_before_submit',otp_encrypted=null,
      otp_encryption_version=null,resolved_at=clock_timestamp() where id=target_mail and status='queued';
  end loop;
  delete from private.owner_pin_reset_attempts where recorded_at<clock_timestamp()-interval '90 minutes';
  delete from private.owner_pin_reset_requests where recorded_at<clock_timestamp()-interval '90 minutes';
end;
$$;

revoke all on function private.owner_pin_reset_target(uuid,uuid),
  private.owner_pin_reset_record_wrong_code(uuid),private.owner_pin_reset_mail_valid(uuid,timestamptz)
  from public,anon,authenticated,service_role;
revoke all on function public.owner_can_reset_pin(uuid,uuid),public.owner_request_pin_reset_otp(uuid,uuid,uuid,inet,uuid,bytea,bytea),
  public.owner_verify_pin_reset_otp(uuid,uuid,uuid,uuid,bytea,text),
  public.owner_claim_pin_reset_otp_mail(),public.owner_authorize_pin_reset_otp_submit(uuid,uuid),
  public.owner_finish_pin_reset_otp_mail(uuid,uuid,text),public.owner_sweep_pin_reset_otp()
  from public,anon,authenticated,service_role;
grant execute on function public.owner_can_reset_pin(uuid,uuid),public.owner_request_pin_reset_otp(uuid,uuid,uuid,inet,uuid,bytea,bytea),
  public.owner_verify_pin_reset_otp(uuid,uuid,uuid,uuid,bytea,text),
  public.owner_claim_pin_reset_otp_mail(),public.owner_authorize_pin_reset_otp_submit(uuid,uuid),
  public.owner_finish_pin_reset_otp_mail(uuid,uuid,text),public.owner_sweep_pin_reset_otp() to service_role;

commit;
