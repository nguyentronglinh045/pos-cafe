-- add-employee-pin-attempt-limit (PINL-T04a): count wrong employee PINs per employee on the server.
-- Apply after the owner-provisioning bundle and owner-forgot-pin.sql. Candidate SQL, not a migration:
-- applying it to a target database is a separate, approved step (PINL-T10).
-- Rollback: supabase/candidate/employee-pin-attempt-limit-rollback.sql.
--
-- Rules (design "Dữ liệu và SQL"):
--  * wrong PIN 1-9 returns INVALID_PIN with details {failedAttempts, remainingAttempts};
--  * wrong PIN 10 locks PIN sign-in for 600 seconds and returns EMPLOYEE_PIN_LOCKED;
--  * a locked employee is refused before the PIN is compared, without counting or extending the lock;
--  * the right PIN, an own PIN change with the right current PIN and owner recovery clear the count;
--  * any change of passcode_hash clears the count (trigger), whatever path set the new PIN.
-- The table holds no PIN, hash or token, has RLS on, no policy and no client grant.
begin;

do $$ begin
 if to_regclass('private.employee_pin_attempts') is not null then raise exception 'PINL_ALREADY_APPLIED'; end if;
 if exists (select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
            where n.nspname='public' and p.proname in ('start_employee_session','verify_employee_pin','reset_employee_pin','seed_employee')
              and (has_function_privilege('anon',p.oid,'execute') or has_function_privilege('authenticated',p.oid,'execute')))
 then raise exception 'PINL_LEGACY_PIN_PATH_OPEN'; end if;
 -- MD5 of prosrc, i.e. the function body of permission_start_session in owner-provisioning-suspension.sql
 -- and of permission_pin_change in permission-identity.sql (LF line endings, as stored in git).
 if md5((select prosrc from pg_proc where oid='public.permission_start_session(uuid,text)'::regprocedure)) <> '0ea9be38dfcf13971b05c04bc29cfb4e'
 then raise exception 'PINL_BASE_FUNCTION_DRIFT: public.permission_start_session'; end if;
 if md5((select prosrc from pg_proc where oid='private.permission_pin_change(uuid,public.employees,jsonb,text,text,text,text)'::regprocedure)) <> '43bdd108021870273770fa9a942c2e1b'
 then raise exception 'PINL_BASE_FUNCTION_DRIFT: private.permission_pin_change'; end if;
end $$;

-- No row means zero wrong PINs. failed_count 10 always comes with locked_until.
create table private.employee_pin_attempts (
  store_id uuid not null,
  employee_id uuid not null,
  failed_count smallint not null,
  locked_until timestamptz,
  updated_at timestamptz not null,
  primary key (store_id, employee_id),
  foreign key (store_id, employee_id) references public.employees(store_id, id) on delete cascade,
  check ((failed_count between 1 and 9 and locked_until is null)
      or (failed_count = 10 and locked_until is not null))
);
alter table private.employee_pin_attempts enable row level security;
revoke all on private.employee_pin_attempts from public, anon, authenticated, service_role;

-- Current row, locked. An expired lock is deleted here (lazy delete) and reads as no row.
create function private.pin_attempt_current(sid uuid,eid uuid,now_at timestamptz) returns private.employee_pin_attempts
language plpgsql volatile set search_path=pg_catalog as $$
declare a private.employee_pin_attempts;
begin
 select * into a from private.employee_pin_attempts where store_id=sid and employee_id=eid for update;
 if a.store_id is not null and a.locked_until is not null and a.locked_until<=now_at then
  delete from private.employee_pin_attempts where store_id=sid and employee_id=eid;
  return null;
 end if;
 return a;
end $$;

create function private.pin_invalid_failure(n integer,ctx text) returns jsonb
language sql immutable set search_path=pg_catalog as $$
 select jsonb_set(private.permission_failure('INVALID_PIN',ctx),'{error,details}',
  jsonb_build_object('failedAttempts',n,'remainingAttempts',10-n))
$$;

-- retryAfterSeconds and storeTimezone always stay inside the response contract (1-600, 1-64 characters):
-- a clock step back or an unusual stored timezone must not make the client drop the details.
create function private.pin_locked_failure(sid uuid,locked_until timestamptz,now_at timestamptz) returns jsonb
language sql stable set search_path=pg_catalog as $$
 select jsonb_build_object('ok',false,'error',jsonb_build_object('code','EMPLOYEE_PIN_LOCKED',
  'message','Đăng nhập bằng PIN của nhân viên này đang tạm bị chặn.',
  'details',jsonb_build_object('lockedUntil',locked_until,
   'retryAfterSeconds',least(600,greatest(1,ceil(extract(epoch from locked_until-now_at))))::integer,
   'storeTimezone',(select case when char_length(btrim(tz.value)) between 1 and 64 then tz.value else 'Asia/Saigon' end
    from (select (select s.timezone from public.store_settings s where s.store_id=sid) as value) tz))))
$$;

-- One statement, so the check constraint sees failed_count 10 and locked_until together.
create function private.pin_attempt_failed(sid uuid,eid uuid,now_at timestamptz,ctx text) returns jsonb
language plpgsql volatile set search_path=pg_catalog as $$
declare n integer; until_at timestamptz;
begin
 insert into private.employee_pin_attempts as t(store_id,employee_id,failed_count,locked_until,updated_at)
 values(sid,eid,1,null,now_at)
 on conflict(store_id,employee_id) do update set
  failed_count=t.failed_count+1,
  locked_until=case when t.failed_count+1=10 then now_at+interval '600 seconds' end,
  updated_at=now_at
 returning t.failed_count,t.locked_until into n,until_at;
 if n>=10 then return private.pin_locked_failure(sid,until_at,now_at); end if;
 return private.pin_invalid_failure(n,ctx);
end $$;

create function private.pin_attempt_clear(sid uuid,eid uuid) returns void
language sql volatile set search_path=pg_catalog as $$
 delete from private.employee_pin_attempts where store_id=sid and employee_id=eid
$$;

create function private.employee_pin_attempts_reset() returns trigger
language plpgsql volatile security definer set search_path=pg_catalog as $$
begin
 delete from private.employee_pin_attempts where store_id=new.store_id and employee_id=new.id;
 return null;
end $$;

create trigger employees_pin_attempts_reset
after update of passcode_hash on public.employees
for each row when (old.passcode_hash is distinct from new.passcode_hash)
execute function private.employee_pin_attempts_reset();

revoke all on function private.pin_attempt_current(uuid,uuid,timestamptz),
 private.pin_invalid_failure(integer,text),
 private.pin_locked_failure(uuid,timestamptz,timestamptz),
 private.pin_attempt_failed(uuid,uuid,timestamptz,text),
 private.pin_attempt_clear(uuid,uuid),
 private.employee_pin_attempts_reset()
from public, anon, authenticated, service_role;

-- Same body as owner-provisioning-suspension.sql, plus the lines marked PINL.
create or replace function public.permission_start_session(p_employee_id uuid,p_pin text) returns jsonb
language plpgsql volatile security definer set search_path=pg_catalog as $$
declare e public.employees; token text; issued timestamptz; purpose text; ttl interval;
 a private.employee_pin_attempts; now_at timestamptz; -- PINL
begin
 if auth.uid() is null then return private.permission_failure('AUTH_REQUIRED'); end if;
 if p_pin is null or p_pin !~ '^[0-9]{6}$' then return private.permission_failure('INVALID_PIN'); end if;
 perform private.permission_identity_lock(auth.uid(),p_employee_id,false);
 if not private.owner_store_active(auth.uid()) then return private.permission_failure('STORE_SUSPENDED'); end if;
 select * into e from public.employees where store_id=auth.uid() and id=p_employee_id;
 if e.id is null or not e.is_active then return private.permission_failure('INVALID_PIN'); end if; -- PINL: split from the PIN compare
 now_at:=private.write_clock(); -- PINL
 a:=private.pin_attempt_current(auth.uid(),e.id,now_at); -- PINL
 if a.locked_until is not null then return private.pin_locked_failure(auth.uid(),a.locked_until,now_at); end if; -- PINL
 if e.passcode_hash<>extensions.crypt(p_pin,e.passcode_hash) then
  return private.pin_attempt_failed(auth.uid(),e.id,now_at,null); -- PINL
 end if;
 perform private.pin_attempt_clear(auth.uid(),e.id); -- PINL
 if not exists(select 1 from public.permission_roles where code=e.role and enabled) then return private.permission_failure('EMPLOYEE_ROLE_UNAVAILABLE'); end if;
  if e.pin_change_required and e.role<>'owner' then return private.permission_failure('PERMISSION_UPDATE_UNAVAILABLE'); end if;
  purpose:=case when e.pin_change_required then 'required_pin_change' else 'normal' end;
  ttl:=case when purpose='required_pin_change' then interval '5 minutes' else interval '12 hours' end;
  token:=rtrim(translate(encode(extensions.gen_random_bytes(32),'base64'),'+/','-_'),'='); issued:=private.write_clock();
  insert into private.employee_sessions(token_hash,store_id,employee_id,issued_at,expires_at,purpose,employee_revision)
  values(extensions.digest(convert_to(token,'UTF8'),'sha256'),auth.uid(),e.id,issued,issued+ttl,purpose,e.permission_revision);
  if purpose='required_pin_change' then
   return jsonb_build_object('ok',true,'token',token,'kind','required_pin_change','pinChangeRequired',true,
    'storeId',e.store_id,'employeeId',e.id,'name',e.name,'employeeRevision',e.permission_revision,
    'issuedAt',issued,'expiresAt',issued+ttl);
  end if;
  return jsonb_build_object('ok',true,'token',token,'kind','normal','pinChangeRequired',false,'issuedAt',issued,'expiresAt',issued+ttl,
   'authority',jsonb_build_object('catalog',private.permission_catalog_json(),'snapshot',private.permission_authority_json(e)));
end $$;

-- Same body as permission-identity.sql, plus the lines marked PINL.
create or replace function private.permission_pin_change(sid uuid,e public.employees,p jsonb,actor_type text,actor_key text,kind text,denial text) returns jsonb
language plpgsql volatile set search_path=pg_catalog as $$
declare req uuid:=(p->>'requestId')::uuid; old_request private.employee_admin_requests; key private.permission_request_mac_keys;
 mac bytea; result jsonb; before_json jsonb:=private.permission_employee_snapshot(e); after_json jsonb;
 changed boolean:=false; outcome text; why text:=denial; actor_rights text[]; catrev bigint;
 a private.employee_pin_attempts; now_at timestamptz; -- PINL
begin
 now_at:=private.write_clock(); -- PINL
 select * into old_request from private.employee_admin_requests r where r.store_id=sid and r.actor_type=permission_pin_change.actor_type and r.actor_key=permission_pin_change.actor_key and request_id=req;
 select * into key from private.permission_request_mac_keys where key_version=coalesce(old_request.mac_key_version,(select max(key_version) from private.permission_request_mac_keys));
 mac:=extensions.hmac(convert_to(jsonb_build_object('kind',kind,'targetId',e.id,'payload',p)::text,'UTF8'),key.secret_bytes,'sha256');
 if old_request.request_id is not null then
  if old_request.payload_mac<>mac then return private.permission_failure('ADMIN_REQUEST_REUSED'); end if;
  if old_request.terminal_outcome->>'ok'='true' then return old_request.terminal_outcome||jsonb_build_object('outcome','replayed'); end if;
  return old_request.terminal_outcome;
 end if;
 if why is null and actor_type='employee' and (p->>'expectedRevision')::bigint<>e.permission_revision then why:='EMPLOYEE_VERSION_CONFLICT'; end if;
 if why is null and kind='self_pin' then -- PINL: a locked employee is refused before the PIN compare; no audit, no stored result
  a:=private.pin_attempt_current(sid,e.id,now_at);
  if a.locked_until is not null then return private.pin_locked_failure(sid,a.locked_until,now_at); end if;
 end if;
 if why is null and actor_type='employee' and e.passcode_hash<>extensions.crypt(p->>'currentPin',e.passcode_hash) then why:='INVALID_PIN'; end if;
 catrev:=(select revision from public.permission_catalog_state where singleton);
 actor_rights:=case when actor_type='employee' then private.configured_employee_permissions(e.role,e.permission_overrides) else array[]::text[] end;
 if why is not null then outcome:='denied';
  if why='INVALID_PIN' and kind='self_pin' then result:=private.pin_attempt_failed(sid,e.id,now_at,'self_pin'); -- PINL
  else result:=private.permission_failure(why,kind); end if;
  else
   changed:=e.passcode_hash<>extensions.crypt(p->>'newPin',e.passcode_hash);
   outcome:=case when kind='owner_recovery' or changed then 'applied' else 'noop' end;
   if kind='owner_recovery' then
    update public.employees set
     passcode_hash=case when changed then extensions.crypt(p->>'newPin',extensions.gen_salt('bf')) else passcode_hash end,
     pin_change_required=true,permission_revision=permission_revision+1
    where store_id=sid and id=e.id returning * into e;
    update private.employee_sessions set revoked_at=coalesce(revoked_at,private.write_clock()) where store_id=sid and employee_id=e.id;
    insert into public.store_change_signals values(sid,'permission',1,req,e.id)
    on conflict(store_id,topic) do update set revision=public.store_change_signals.revision+1,event_id=req,target_id=e.id;
   elsif changed then
    update public.employees set passcode_hash=extensions.crypt(p->>'newPin',extensions.gen_salt('bf')),permission_revision=permission_revision+1
    where store_id=sid and id=e.id returning * into e;
    insert into public.store_change_signals values(sid,'permission',1,req,e.id)
    on conflict(store_id,topic) do update set revision=public.store_change_signals.revision+1,event_id=req,target_id=e.id;
   end if;
   if kind in ('self_pin','owner_recovery') then perform private.pin_attempt_clear(sid,e.id); end if; -- PINL
   result:=jsonb_build_object('ok',true,'outcome',outcome,'data',jsonb_build_object('credentialChanged',changed,
    'pinChangeRequired',e.pin_change_required,'employeeRevision',e.permission_revision));
 end if;
 after_json:=private.permission_employee_snapshot(e);
 insert into public.employee_admin_audit values(sid,actor_type,actor_key,req,e.id,kind,outcome,why,before_json,
  before_json,after_json,actor_rights,catrev,changed,p->>'caseRef',p->>'proofRef',private.write_clock());
 insert into private.employee_admin_requests values(sid,actor_type,actor_key,req,kind,mac,key.key_version,result,
  jsonb_build_array(jsonb_build_array(sid,actor_type,actor_key,req,e.id)));
 return result;
end $$;

commit;
