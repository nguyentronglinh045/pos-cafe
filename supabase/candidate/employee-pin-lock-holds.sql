-- add-employee-pin-attempt-limit, DEC-PIN-14 (PINL-T13): a new PIN set in employee administration no longer
-- lifts an active lock. Apply after employee-pin-attempt-limit.sql. Candidate SQL, not a migration: applying it
-- to a target database is a separate, approved step (PINL-T14).
-- Rollback: supabase/candidate/employee-pin-lock-holds-rollback.sql.
--
-- Only the body of the trigger function private.employee_pin_attempts_reset() changes. On a real change of
-- public.employees.passcode_hash it now deletes the attempt row only when the employee is not locked
-- (locked_until is null) or is the owner:
--  * an administration reset (permission_admin_reset_pin) of a locked cashier or manager keeps the lock and its end time;
--    the new PIN works once the lock ends. With 1-9 wrong PINs the count still goes back to 0;
--  * the owner's paths (forgot PIN by OTP, completing a required PIN change) still lift a lock; operator recovery
--    already clears through private.pin_attempt_clear. A manager cannot write the owner's PIN (OWNER_PROTECTED);
--  * an expired lock row that was not yet deleted lazily is kept; the next sign-in deletes it as before.
-- The trigger definition, permission_start_session and permission_pin_change do not change.
begin;
set local lock_timeout = '5s';

do $$ begin
 if to_regclass('private.employee_pin_attempts') is null then raise exception 'PINL_NOT_APPLIED'; end if;
 -- MD5 of prosrc, i.e. the body of private.employee_pin_attempts_reset() as employee-pin-attempt-limit.sql
 -- creates it (LF line endings, as stored in git). A second apply fails here too.
 if md5((select prosrc from pg_proc where oid='private.employee_pin_attempts_reset()'::regprocedure)) <> '7f68bcc77b7c8dc471f294a1bf3aca15'
 then raise exception 'PINL_LOCK_HOLDS_DRIFT: private.employee_pin_attempts_reset'; end if;
end $$;

create or replace function private.employee_pin_attempts_reset() returns trigger
language plpgsql volatile security definer set search_path=pg_catalog as $$
begin
 delete from private.employee_pin_attempts
 where store_id=new.store_id and employee_id=new.id
   and (locked_until is null or new.role='owner'); -- DEC-PIN-14
 return null;
end $$;

revoke all on function private.employee_pin_attempts_reset() from public, anon, authenticated, service_role;

commit;
