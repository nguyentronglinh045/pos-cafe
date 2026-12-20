-- add-employee-pin-attempt-limit (PINL-T04b): rollback of supabase/candidate/employee-pin-attempt-limit.sql.
-- Puts public.permission_start_session and private.permission_pin_change back to the bodies in
-- owner-provisioning-suspension.sql and permission-identity.sql, then drops the trigger, helper functions
-- and the attempt table (the stored counts are lost). Grants on the two replaced functions are kept.
begin;

do $$ begin
 if to_regclass('private.employee_pin_attempts') is null then raise exception 'PINL_NOT_APPLIED'; end if;
 -- MD5 of prosrc of the two functions as employee-pin-attempt-limit.sql writes them.
 if md5((select prosrc from pg_proc where oid='public.permission_start_session(uuid,text)'::regprocedure)) <> 'fe862808d9b2ffd6203577847e2db760'
 then raise exception 'PINL_BASE_FUNCTION_DRIFT: public.permission_start_session'; end if;
 if md5((select prosrc from pg_proc where oid='private.permission_pin_change(uuid,public.employees,jsonb,text,text,text,text)'::regprocedure)) <> 'f718314cadf25f11648278c14137e6b9'
 then raise exception 'PINL_BASE_FUNCTION_DRIFT: private.permission_pin_change'; end if;
end $$;

-- Body copied from owner-provisioning-suspension.sql.
create or replace function public.permission_start_session(p_employee_id uuid,p_pin text) returns jsonb
language plpgsql volatile security definer set search_path=pg_catalog as $$
declare e public.employees; token text; issued timestamptz; purpose text; ttl interval;
begin
 if auth.uid() is null then return private.permission_failure('AUTH_REQUIRED'); end if;
 if p_pin is null or p_pin !~ '^[0-9]{6}$' then return private.permission_failure('INVALID_PIN'); end if;
 perform private.permission_identity_lock(auth.uid(),p_employee_id,false);
 if not private.owner_store_active(auth.uid()) then return private.permission_failure('STORE_SUSPENDED'); end if;
 select * into e from public.employees where store_id=auth.uid() and id=p_employee_id;
 if e.id is null or not e.is_active or e.passcode_hash<>extensions.crypt(p_pin,e.passcode_hash) then return private.permission_failure('INVALID_PIN'); end if;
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

-- Body copied from permission-identity.sql.
create or replace function private.permission_pin_change(sid uuid,e public.employees,p jsonb,actor_type text,actor_key text,kind text,denial text) returns jsonb
language plpgsql volatile set search_path=pg_catalog as $$
declare req uuid:=(p->>'requestId')::uuid; old_request private.employee_admin_requests; key private.permission_request_mac_keys;
 mac bytea; result jsonb; before_json jsonb:=private.permission_employee_snapshot(e); after_json jsonb;
 changed boolean:=false; outcome text; why text:=denial; actor_rights text[]; catrev bigint;
begin
 select * into old_request from private.employee_admin_requests r where r.store_id=sid and r.actor_type=permission_pin_change.actor_type and r.actor_key=permission_pin_change.actor_key and request_id=req;
 select * into key from private.permission_request_mac_keys where key_version=coalesce(old_request.mac_key_version,(select max(key_version) from private.permission_request_mac_keys));
 mac:=extensions.hmac(convert_to(jsonb_build_object('kind',kind,'targetId',e.id,'payload',p)::text,'UTF8'),key.secret_bytes,'sha256');
 if old_request.request_id is not null then
  if old_request.payload_mac<>mac then return private.permission_failure('ADMIN_REQUEST_REUSED'); end if;
  if old_request.terminal_outcome->>'ok'='true' then return old_request.terminal_outcome||jsonb_build_object('outcome','replayed'); end if;
  return old_request.terminal_outcome;
 end if;
 if why is null and actor_type='employee' and (p->>'expectedRevision')::bigint<>e.permission_revision then why:='EMPLOYEE_VERSION_CONFLICT'; end if;
 if why is null and actor_type='employee' and e.passcode_hash<>extensions.crypt(p->>'currentPin',e.passcode_hash) then why:='INVALID_PIN'; end if;
 catrev:=(select revision from public.permission_catalog_state where singleton);
 actor_rights:=case when actor_type='employee' then private.configured_employee_permissions(e.role,e.permission_overrides) else array[]::text[] end;
 if why is not null then outcome:='denied'; result:=private.permission_failure(why,kind);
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

drop trigger employees_pin_attempts_reset on public.employees;
drop function private.employee_pin_attempts_reset();
drop function private.pin_attempt_failed(uuid,uuid,timestamptz,text);
drop function private.pin_attempt_clear(uuid,uuid);
drop function private.pin_locked_failure(uuid,timestamptz,timestamptz);
drop function private.pin_invalid_failure(integer,text);
drop function private.pin_attempt_current(uuid,uuid,timestamptz);
drop table private.employee_pin_attempts;

commit;
