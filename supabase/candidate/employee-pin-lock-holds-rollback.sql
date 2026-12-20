-- add-employee-pin-attempt-limit, DEC-PIN-14 (PINL-T13): rollback of supabase/candidate/employee-pin-lock-holds.sql.
-- Puts the body of private.employee_pin_attempts_reset() back to the one in employee-pin-attempt-limit.sql, so any
-- real change of passcode_hash deletes the attempt row again, locked or not. Stored counts are kept.
-- Run it before employee-pin-attempt-limit-rollback.sql when both are rolled back.
begin;
set local lock_timeout = '5s';

do $$ begin
 if to_regclass('private.employee_pin_attempts') is null then raise exception 'PINL_NOT_APPLIED'; end if;
 -- MD5 of prosrc of the body employee-pin-lock-holds.sql writes (LF line endings).
 if md5((select prosrc from pg_proc where oid='private.employee_pin_attempts_reset()'::regprocedure)) <> 'fbd7c851cd72063175085dcc965035fb'
 then raise exception 'PINL_LOCK_HOLDS_NOT_APPLIED'; end if;
end $$;

-- Body copied from employee-pin-attempt-limit.sql.
create or replace function private.employee_pin_attempts_reset() returns trigger
language plpgsql volatile security definer set search_path=pg_catalog as $$
begin
 delete from private.employee_pin_attempts where store_id=new.store_id and employee_id=new.id;
 return null;
end $$;

revoke all on function private.employee_pin_attempts_reset() from public, anon, authenticated, service_role;

commit;
