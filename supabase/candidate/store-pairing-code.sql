-- QR device pairing (add-qr-device-pairing, QRP-T03).
-- Apply after the T06 owner-provisioning bundle and owner-store-key-rotation.sql.
-- Rollback: switch off POS_CAFE_QR_PAIRING_ENABLED. To remove the feature, drop the five functions
-- (two private helpers, three public entry points) and the two tables; they only hold short-lived codes and
-- attempt rows.
begin;

-- A code is stored only as SHA-256 of its 43-character base64url token. It lives 300 seconds and can be
-- redeemed by several devices while it is valid.
create table private.store_pairing_codes (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  token_hash bytea not null unique check (octet_length(token_hash) = 32),
  key_generation bigint not null check (key_generation >= 0),
  issued_by uuid not null,
  issued_at timestamptz not null,
  expires_at timestamptz not null,
  redeem_count integer not null default 0 check (redeem_count >= 0),
  last_redeemed_at timestamptz,
  foreign key (store_id, issued_by) references public.employees(store_id, id) on delete cascade,
  check (expires_at = issued_at + interval '300 seconds')
);
create index store_pairing_codes_store_exp_idx on private.store_pairing_codes(store_id, expires_at);

-- One row per redeem request that passed the rate limit, keyed by IPv4 /32 or IPv6 /64.
create table private.store_pairing_attempts (
  id bigint generated always as identity primary key,
  source_net inet not null check (
    (family(source_net) = 4 and masklen(source_net) = 32) or
    (family(source_net) = 6 and masklen(source_net) = 64 and source_net = network(source_net))
  ),
  attempted_at timestamptz not null
);
create index store_pairing_attempts_net_idx on private.store_pairing_attempts(source_net, attempted_at);
create index store_pairing_attempts_at_idx on private.store_pairing_attempts(attempted_at);

alter table private.store_pairing_codes enable row level security;
alter table private.store_pairing_attempts enable row level security;
revoke all on private.store_pairing_codes, private.store_pairing_attempts
  from public, anon, authenticated, service_role;

create function private.pairing_epoch_ms(p_time timestamptz) returns bigint
language sql immutable set search_path = pg_catalog as $$
  select floor(extract(epoch from p_time) * 1000)::bigint;
$$;

-- Same network a mapped IPv4 address would share with its plain IPv4 form.
create function private.pairing_source_net(p_source_ip inet) returns inet
language sql immutable set search_path = pg_catalog as $$
  select case
    when p_source_ip is null then null
    when family(p_source_ip) = 6 and set_masklen(p_source_ip, 128) <<= '::ffff:0:0/96'::inet
      then set_masklen('0.0.0.0'::inet + (set_masklen(p_source_ip, 128) - '::ffff:0:0'::inet), 32)
    when family(p_source_ip) = 4 then set_masklen(p_source_ip, 32)
    else network(set_masklen(p_source_ip, 64))
  end;
$$;

-- The caller is a paired store device with an employee session that holds settings.manage.
create function public.permission_issue_pairing_code() returns jsonb
language plpgsql volatile security definer set search_path = pg_catalog as $$
declare
  at_time timestamptz := private.write_clock();
  e public.employees;
  claims jsonb;
  claimed_session text;
  generation bigint;
  token text;
begin
  e := private.permission_current_employee(true);
  if not ('settings.manage' = any(private.configured_employee_permissions(e.role, e.permission_overrides))) then
    return private.permission_failure('FORBIDDEN');
  end if;
  -- Checked before the session: the dispatch phase has already removed every session of the store account.
  if exists (select 1 from private.store_key_rotations r where r.store_id = e.store_id and r.status = 'pending') then
    return jsonb_build_object('ok', false, 'error', jsonb_build_object('code', 'PAIRING_ROTATION_PENDING',
      'details', null, 'message', 'Lượt đổi Store Key đang được xử lý. Tạm thời chưa tạo được mã QR.'));
  end if;
  begin
    claims := nullif(current_setting('request.jwt.claims', true), '')::jsonb;
  exception when others then
    claims := '{}'::jsonb;
  end;
  if jsonb_typeof(claims) is distinct from 'object' then claims := '{}'::jsonb; end if;
  claimed_session := claims->>'session_id';
  -- Compare as text so a malformed claim is a missing session, never a cast error.
  if claimed_session is null or not exists (
    select 1 from auth.sessions s where s.id::text = claimed_session and s.user_id = auth.uid()
  ) then
    return private.permission_failure('AUTH_REQUIRED');
  end if;

  delete from private.store_pairing_codes where store_id = e.store_id and expires_at <= at_time;
  select s.key_generation into generation from public.stores s where s.id = e.store_id;
  token := rtrim(translate(encode(extensions.gen_random_bytes(32), 'base64'), '+/', '-_'), '=');
  insert into private.store_pairing_codes(store_id, token_hash, key_generation, issued_by, issued_at, expires_at)
  values (e.store_id, extensions.digest(convert_to(token, 'UTF8'), 'sha256'), generation, e.id,
    at_time, at_time + interval '300 seconds');
  return jsonb_build_object('ok', true, 'data', jsonb_build_object('token', token,
    'expiresAt', private.pairing_epoch_ms(at_time + interval '300 seconds'),
    'serverNow', private.pairing_epoch_ms(at_time)));
exception when sqlstate 'P0401' then
  return private.permission_failure(sqlerrm);
end;
$$;

-- Trusted Edge entry. The rate limit runs before the lookup so a limited request reveals nothing about the code.
create function public.pairing_redeem_code(p_token_hash bytea, p_source_ip inet) returns jsonb
language plpgsql volatile security definer set search_path = pg_catalog as $$
declare
  at_time timestamptz := private.write_clock();
  net inet := private.pairing_source_net(p_source_ip);
  recent integer;
  code_id uuid;
  code_store uuid;
  shop public.stores;
  code private.store_pairing_codes;
begin
  if net is null then return private.owner_error('PAIRING_UNAVAILABLE'); end if;
  perform pg_advisory_xact_lock(hashtextextended('store-pairing-net:' || net::text, 0));
  delete from private.store_pairing_attempts where attempted_at < at_time - interval '1 hour';
  select count(*) into recent from private.store_pairing_attempts
    where source_net = net and attempted_at > at_time - interval '10 minutes';
  if recent >= 30 then return private.owner_error('PAIRING_RATE_LIMITED'); end if;
  insert into private.store_pairing_attempts(source_net, attempted_at) values (net, at_time);

  select c.id, c.store_id into code_id, code_store from private.store_pairing_codes c where c.token_hash = p_token_hash;
  if code_id is null then return private.owner_error('PAIRING_CODE_INVALID'); end if;
  -- Store row first, in the same order as the Store Key rotation transitions.
  select * into shop from public.stores where id = code_store for share;
  select * into code from private.store_pairing_codes where id = code_id for update;
  if shop.id is null or code.id is null or code.expires_at <= at_time or code.key_generation <> shop.key_generation
    or exists (select 1 from private.store_key_rotations r where r.store_id = shop.id and r.status = 'pending') then
    return private.owner_error('PAIRING_CODE_INVALID');
  end if;
  if shop.status <> 'active' then return private.owner_error('PAIRING_STORE_SUSPENDED'); end if;
  update private.store_pairing_codes set redeem_count = redeem_count + 1, last_redeemed_at = at_time where id = code.id;
  return jsonb_build_object('ok', true, 'data', jsonb_build_object('storeId', shop.id, 'storeNo', shop.store_no,
    'keyGeneration', shop.key_generation));
end;
$$;

-- Trusted Edge entry after the session exists and before it is returned. Writes nothing.
create function public.pairing_confirm_session(p_store uuid, p_key_generation bigint) returns jsonb
language plpgsql volatile security definer set search_path = pg_catalog as $$
declare
  shop public.stores;
begin
  if p_store is null or p_key_generation is null then return private.owner_error('PAIRING_CODE_INVALID'); end if;
  select * into shop from public.stores where id = p_store for share;
  if shop.id is null or shop.key_generation <> p_key_generation
    or exists (select 1 from private.store_key_rotations r where r.store_id = shop.id and r.status = 'pending') then
    return private.owner_error('PAIRING_CODE_INVALID');
  end if;
  if shop.status <> 'active' then return private.owner_error('PAIRING_STORE_SUSPENDED'); end if;
  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function private.pairing_epoch_ms(timestamptz), private.pairing_source_net(inet),
  public.permission_issue_pairing_code(), public.pairing_redeem_code(bytea, inet),
  public.pairing_confirm_session(uuid, bigint)
  from public, anon, authenticated, service_role;
grant execute on function public.permission_issue_pairing_code() to authenticated;
grant execute on function public.pairing_redeem_code(bytea, inet), public.pairing_confirm_session(uuid, bigint)
  to service_role;

commit;
