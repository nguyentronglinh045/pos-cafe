-- F04 atomic takeaway checkout. Apply after the permission financial and print
-- fragments, in one transaction. Keep both existing execution RPC signatures.
-- The ledger, checkout, payment, receipt snapshot and optional print grant all
-- use the established transaction boundary. The capability gates new clients.

create or replace function private.valid_write_payload(p_id uuid,p jsonb) returns boolean
language plpgsql immutable set search_path=pg_catalog as $$
declare required text[]; line jsonb; opt jsonb; kind text; action text;
begin
 if p_id is null or p_id='00000000-0000-0000-0000-000000000000'::uuid or
    p is null or jsonb_typeof(p)<>'object' or octet_length(p::text)>262144 or
    p->'schemaVersion' is distinct from '1'::jsonb or not private.valid_uuid(p->'orderId') then return false; end if;
 kind:=p->>'kind'; action:=p->>'action';
 required:=array['schemaVersion','kind','orderId','expectedVersion'];
 if kind in ('submit_order_changes','checkout_takeaway') then
  if kind='checkout_takeaway' then
   if not private.exact_fields(p,array['schemaVersion','kind','orderId','paymentId','newLines','method','receivedAmount']) or
      not private.valid_uuid(p->'paymentId') or p->>'method' is distinct from 'cash' or
      not private.valid_integer(p->'receivedAmount',0,2147483647) then return false; end if;
   action:='create';
  elsif action='create' then
   required:=required||'action'::text;
   if not private.exact_fields(p,required||array['orderType','tableId','newLines']) or
      p->'expectedVersion' is distinct from 'null'::jsonb or
      coalesce(p->>'orderType','') not in ('dine_in','takeaway') or
      (p->>'orderType'='dine_in' and not private.valid_uuid(p->'tableId')) or
      (p->>'orderType'='takeaway' and p->'tableId' is distinct from 'null'::jsonb) then return false; end if;
  elsif action='update' then
   required:=required||'action'::text;
   if not private.exact_fields(p,required||array['retainedLines','newLines']) or
      not private.valid_integer(p->'expectedVersion',0,2147483647) or
      jsonb_typeof(p->'retainedLines') is distinct from 'array' then return false; end if;
   if jsonb_array_length(p->'retainedLines') not between 1 and 200 then return false; end if;
   for line in select value from jsonb_array_elements(p->'retainedLines') loop
    if not private.exact_fields(line,array['sourceItemId','quantity'],array['note']) or
       not private.valid_uuid(line->'sourceItemId') or not private.valid_integer(line->'quantity',0,999) or not private.valid_note(line->'note') then return false; end if;
   end loop;
  elsif action='void_open' then
   required:=required||'action'::text;
   return private.exact_fields(p,required) and private.valid_integer(p->'expectedVersion',0,2147483647);
  else return false;
  end if;
  if jsonb_typeof(p->'newLines') is distinct from 'array' then return false; end if;
  if jsonb_array_length(p->'newLines') not between (case when action='create' then 1 else 0 end) and 200 then return false; end if;
  for line in select value from jsonb_array_elements(p->'newLines') loop
   if not private.exact_fields(line,array['id','menuItemId','quantity','quotedBasePrice','options'],array['note']) or
      not private.valid_uuid(line->'id') or not private.valid_uuid(line->'menuItemId') or
      not private.valid_integer(line->'quantity',1,999) or not private.valid_integer(line->'quotedBasePrice',0,2147483647) or
      not private.valid_note(line->'note') or jsonb_typeof(line->'options') is distinct from 'array' then return false; end if;
   if jsonb_array_length(line->'options')>20 then return false; end if;
   for opt in select value from jsonb_array_elements(line->'options') loop
    if not private.exact_fields(opt,array['id','optionValueId','quantity','quotedPriceDelta']) or
       not private.valid_uuid(opt->'id') or not private.valid_uuid(opt->'optionValueId') or
       not private.valid_integer(opt->'quantity',1,99) or not private.valid_integer(opt->'quotedPriceDelta',0,2147483647) then return false; end if;
   end loop;
  end loop;
 elsif kind in ('pay_order','pay_order_items') then
  required:=required||array['paymentId','method','receivedAmount'];
  if kind='pay_order_items' then required:=required||array['newOrderId','lines']; end if;
  if not private.exact_fields(p,required) or not private.valid_integer(p->'expectedVersion',0,2147483647) or
     not private.valid_uuid(p->'paymentId') or p->>'method' is distinct from 'cash' or
     not private.valid_integer(p->'receivedAmount',0,2147483647) then return false; end if;
  if kind='pay_order_items' then
   if not private.valid_uuid(p->'newOrderId') or jsonb_typeof(p->'lines') is distinct from 'array' then return false; end if;
   if jsonb_array_length(p->'lines') not between 1 and 200 then return false; end if;
   for line in select value from jsonb_array_elements(p->'lines') loop
    if not private.exact_fields(line,array['orderItemId','quantity','splitItemId']) or
       not private.valid_uuid(line->'orderItemId') or not private.valid_uuid(line->'splitItemId') or
       not private.valid_integer(line->'quantity',1,999) then return false; end if;
   end loop;
  end if;
 elsif kind='void_order' then
  if not private.exact_fields(p,required||'reason'::text,array['reasonNote']) or
     not private.valid_integer(p->'expectedVersion',0,2147483647) or
     coalesce(p->>'reason','') not in ('wrong_order','customer_request','out_of_stock','duplicate','other') or
     not private.valid_note(p->'reasonNote') then return false; end if;
 else return false;
 end if;
 -- Duplicate freshly allocated IDs are malformed before registration. Duplicate
 -- retained/source IDs are business provenance errors and remain execute-time.
 if exists(select 1 from jsonb_array_elements(coalesce(p->'newLines','[]')) x group by (x->>'id')::uuid having count(*)>1) or
    exists(select 1 from jsonb_array_elements(coalesce(p->'newLines','[]')) x cross join lateral jsonb_array_elements(x->'options') v group by (v->>'id')::uuid having count(*)>1) or
    exists(select 1 from jsonb_array_elements(coalesce(p->'lines','[]')) x group by (x->>'splitItemId')::uuid having count(*)>1) then return false; end if;
 return true;
end $$;

create or replace function private.takeaway_checkout_create_input(p_payload jsonb) returns jsonb
language sql immutable set search_path=pg_catalog as $$
 select jsonb_build_object(
  'schemaVersion',1,'kind','submit_order_changes','action','create',
  'orderId',p_payload->'orderId','orderType','takeaway','tableId',null,
  'expectedVersion',null,'newLines',p_payload->'newLines'
 )
$$;

create or replace function private.prepare_takeaway_checkout(p_payload jsonb) returns jsonb
language plpgsql volatile set search_path=pg_catalog as $$
declare plan jsonb; total integer;
begin
 if exists(select 1 from public.payments where id=(p_payload->>'paymentId')::uuid) then
  perform private.reject_write('ENTITY_ID_CONFLICT');
 end if;
 plan:=private.prepare_write(private.takeaway_checkout_create_input(p_payload));
 total:=(plan->>'total')::integer;
 if total<=0 then perform private.reject_write('INVALID_ORDER_ITEMS'); end if;
 if (p_payload->>'receivedAmount')::numeric<total then perform private.reject_write('PAYMENT_AMOUNT_TOO_LOW'); end if;
 return plan||jsonb_build_object('amount',total);
end $$;

create or replace function private.apply_takeaway_checkout(p_payload jsonb,p_plan jsonb,p_actor uuid,p_at timestamptz) returns jsonb
language plpgsql volatile set search_path=pg_catalog as $$
declare paid_result jsonb;
begin
 -- The dispatcher encloses both effects in one subtransaction. Its business
 -- plan already holds the catalog, numbering and allocated UUID locks.
 perform private.apply_write(private.takeaway_checkout_create_input(p_payload),p_plan,p_actor,p_at);
 paid_result:=private.apply_write(
  jsonb_build_object('schemaVersion',1,'kind','pay_order','orderId',p_payload->'orderId',
   'expectedVersion',0,'paymentId',p_payload->'paymentId','method','cash','receivedAmount',p_payload->'receivedAmount'),
  p_plan,p_actor,p_at
 );
 return paid_result||jsonb_build_object('kind','checkout_takeaway');
end $$;

create or replace function private.permission_financial_allowed(e public.employees,p_permission text) returns boolean
language sql volatile set search_path=pg_catalog as $$
 select case when p_permission='checkout_takeaway'
  then array['order.create','payment.take']::text[] <@ private.configured_employee_permissions(e.role,e.permission_overrides)
  else p_permission=any(private.configured_employee_permissions(e.role,e.permission_overrides))
 end
$$;

create or replace function public.get_write_capabilities() returns jsonb
language plpgsql volatile security definer set search_path=pg_catalog set timezone='UTC' as $$
begin
 perform private.permission_financial_checkpoint();
 return jsonb_build_object('writeProtocolVersion',1,'maxPayloadBytes',262144,'pendingTtlSeconds',86400,'permissionContractVersion',2,'takeawayCheckout',true);
exception when sqlstate 'P0401' then return private.permission_failure(sqlerrm);
end $$;

create or replace function public.register_write_operation(p_operation_id uuid,p_payload jsonb) returns jsonb
language plpgsql volatile security definer set search_path=pg_catalog set timezone='UTC' as $$
declare e public.employees; w public.write_operations; at_time timestamptz; permission text;
begin
 e:=private.permission_current_employee(false);
 if not private.valid_write_payload(p_operation_id,p_payload) then return private.write_failure('INVALID_WRITE_REQUEST'); end if;
 permission:=case when p_payload->>'kind'='checkout_takeaway' then 'checkout_takeaway' else private.write_permission(p_payload) end;
 perform pg_advisory_xact_lock(hashtext(auth.uid()::text||':pos-write'));
 select * into w from public.write_operations where store_id=auth.uid() and operation_id=p_operation_id for update;
 e:=private.permission_financial_checkpoint();
 if not private.permission_financial_allowed(e,coalesce(w.required_permission,permission)) then return private.write_failure('FORBIDDEN'); end if;
 if w.operation_id is not null then
  if w.payload<>p_payload then return private.write_failure('IDEMPOTENCY_KEY_REUSED'); end if;
 else
  at_time:=private.write_clock();
  if exists(select 1 from private.employee_sessions where store_id=auth.uid() and token_hash=private.employee_token_hash() and expires_at<=at_time) then return private.write_failure('EMPLOYEE_SESSION_REQUIRED'); end if;
  insert into public.write_operations(store_id,operation_id,schema_version,kind,action,required_permission,payload,registered_at,expires_at,initiated_by_employee_id)
  values(auth.uid(),p_operation_id,1,p_payload->>'kind',p_payload->>'action',permission,p_payload,at_time,at_time+interval '24 hours',e.id) returning * into w;
 end if;
 return jsonb_build_object('ok',true,'operation',private.operation_view(w));
exception when sqlstate 'P0401' then return private.permission_failure(sqlerrm);
end $$;

create or replace function private.write_operation_request(p_mode text,p_operation_id uuid,p_payload jsonb default null,p_print_grant_id uuid default null) returns jsonb
language plpgsql volatile security definer set search_path=pg_catalog as $$
declare e public.employees; w public.write_operations; plan jsonb; business_result jsonb; business_error jsonb; initial_print_grant jsonb;
 at_time timestamptz; before_version integer; after_version integer;
begin
 e:=private.permission_current_employee(false);
 if p_operation_id is null or p_operation_id='00000000-0000-0000-0000-000000000000'::uuid or
    (p_mode='execute' and not private.valid_write_payload(p_operation_id,p_payload)) then return private.write_failure('INVALID_WRITE_REQUEST'); end if;
 perform pg_advisory_xact_lock(hashtext(auth.uid()::text||':pos-write'));
 select * into w from public.write_operations where store_id=auth.uid() and operation_id=p_operation_id for update;
 if not found then
  perform private.permission_financial_checkpoint();
  return private.write_failure('OPERATION_NOT_FOUND');
 end if;
 if p_print_grant_id is not null and (p_mode<>'execute' or w.kind not in('pay_order','pay_order_items','checkout_takeaway')) then return private.write_failure('INVALID_WRITE_REQUEST'); end if;
 e:=private.permission_current_employee(false);
 if not private.permission_financial_allowed(e,w.required_permission) then return private.write_failure('FORBIDDEN'); end if;
 if p_mode='execute' and w.payload<>p_payload then return private.write_failure('IDEMPOTENCY_KEY_REUSED'); end if;
 if w.status<>'pending' then
  e:=private.permission_financial_checkpoint();
  if not private.permission_financial_allowed(e,w.required_permission) then return private.write_failure('FORBIDDEN'); end if;
  if p_mode='execute' then update public.write_operations set replay_count=replay_count+1 where store_id=w.store_id and operation_id=w.operation_id returning * into w; end if;
  return jsonb_build_object('ok',true,'operation',private.operation_view(w));
 end if;
 if p_mode='execute' then
  if w.kind='checkout_takeaway' then
   perform private.lock_write_input(private.takeaway_checkout_create_input(w.payload)||jsonb_build_object('paymentId',w.payload->'paymentId'));
  else
   perform private.lock_write_input(w.payload);
  end if;
 end if;
 -- Both actor and immutable K initiator are FK parents of the event. Lock
 -- the complete UUID-ordered set, never actor first in a separate helper.
 e:=private.permission_financial_checkpoint(case when p_mode='execute' then array[w.initiated_by_employee_id] else array[]::uuid[] end);
 if not private.permission_financial_allowed(e,w.required_permission) then return private.write_failure('FORBIDDEN'); end if;
 if p_mode='execute' then
  -- Validation may be long. Record its known error, but expiry/auth at the final
  -- checkpoint take precedence. Nothing in this region writes business tables.
  begin
   plan:=case when w.kind='checkout_takeaway' then private.prepare_takeaway_checkout(w.payload) else private.prepare_write(w.payload) end;
  exception when sqlstate 'P0400' then business_error:=sqlerrm::jsonb;
  end;
 end if;
 at_time:=private.write_clock();
 -- A request can validate across midnight. Refresh its read-only create plan
 -- under the already-held store/catalog/numbering locks, then take a new final
 -- checkpoint. No numbering/financial effect or additional lock occurs here.
 while p_mode='execute' and (w.action='create' or w.kind='checkout_takeaway') and business_error is null and
       (plan->>'businessDate')::date is distinct from (at_time at time zone (plan->>'timezone'))::date loop
  begin
   plan:=case when w.kind='checkout_takeaway' then private.prepare_takeaway_checkout(w.payload) else private.prepare_write(w.payload) end;
  exception when sqlstate 'P0400' then business_error:=sqlerrm::jsonb;
  end;
  at_time:=private.write_clock();
 end loop;
 if exists(select 1 from private.employee_sessions where store_id=auth.uid() and token_hash=private.employee_token_hash() and expires_at<=at_time) then return private.write_failure('EMPLOYEE_SESSION_REQUIRED'); end if;
 if at_time>=w.expires_at then
  update public.write_operations set status='expired',decided_at=at_time where store_id=w.store_id and operation_id=w.operation_id returning * into w;
 elsif p_mode='cancel' then
  update public.write_operations set status='cancelled',decided_at=at_time,cancelled_by_employee_id=e.id where store_id=w.store_id and operation_id=w.operation_id returning * into w;
 elsif p_mode='execute' then
  if business_error is null then
   select lock_version into before_version from public.orders where store_id=w.store_id and id=w.order_id;
   begin
    business_result:=case when w.kind='checkout_takeaway' then private.apply_takeaway_checkout(w.payload,plan,e.id,at_time)
                          else private.apply_write(w.payload,plan,e.id,at_time) end;
    select lock_version into after_version from public.orders where store_id=w.store_id and id=w.order_id;
    insert into public.order_events(id,store_id,operation_id,action,source_order_id,result_order_id,payment_id,initiated_by,executed_by,occurred_at,before_version,after_version,summary)
    values(gen_random_uuid(),w.store_id,w.operation_id,coalesce(w.action,w.kind),w.order_id,(w.payload->>'newOrderId')::uuid,(w.payload->>'paymentId')::uuid,
     w.initiated_by_employee_id,e.id,at_time,before_version,after_version,
     jsonb_build_object('kind',w.kind,'orderId',w.order_id,'resultOrderId',w.payload->>'newOrderId','paymentId',w.payload->>'paymentId',
      'total',coalesce(business_result#>'{order,total}',business_result#>'{paidOrder,total}')));
    update public.write_operations set status='applied',result=business_result,executed_by_employee_id=e.id,decided_at=at_time where store_id=w.store_id and operation_id=w.operation_id returning * into w;
    if p_print_grant_id is not null then
     execute 'select private.permission_create_initial_receipt_print_grant($1,$2,$3,$4,$5,$6)'
      into initial_print_grant using p_print_grant_id,w.store_id,w.operation_id,
      case when w.kind='pay_order_items' then (w.payload->>'newOrderId')::uuid else w.order_id end,e.id,at_time;
    end if;
   exception
    when sqlstate 'P0400' then business_error:=sqlerrm::jsonb;
    when unique_violation then business_error:=private.write_error('ENTITY_ID_CONFLICT');
   end;
  end if;
  if business_error is not null then
   -- This update is OUTSIDE the subtransaction, so a known rejection is durable
   -- while every earlier financial effect from that subtransaction rolled back.
   update public.write_operations set status='rejected',error=business_error,decided_at=at_time where store_id=w.store_id and operation_id=w.operation_id returning * into w;
  end if;
 end if;
 return jsonb_build_object('ok',true,'operation',private.operation_view(w))||
  case when initial_print_grant is null then '{}'::jsonb else jsonb_build_object('initialReceiptPrintGrant',initial_print_grant) end;
exception when sqlstate 'P0401' then return private.permission_failure(sqlerrm);
end $$;

create or replace function public.list_write_operations(p_order_id uuid default null,p_kinds text[] default null,p_statuses text[] default null,
 p_registered_from timestamptz default null,p_registered_to timestamptz default null,p_cursor text default null,p_limit integer default 50) returns jsonb
language plpgsql volatile security definer set search_path=pg_catalog set timezone='UTC' as $$
declare e public.employees; w public.write_operations; at_time timestamptz; cursor_value jsonb; scope text;
 cursor_at timestamptz; cursor_id uuid; next_cursor text; items jsonb:='[]'; item_count integer:=0; last_at timestamptz; last_id uuid;
begin
 e:=private.permission_current_employee(false);
 if p_limit is null or p_limit not between 1 and 100 or char_length(p_cursor)>512 or
    (p_order_id is not null and not private.valid_uuid(to_jsonb(p_order_id))) or
    (p_registered_from is not null and not isfinite(p_registered_from)) or (p_registered_to is not null and not isfinite(p_registered_to)) or
    p_registered_from>p_registered_to or
    exists(select 1 from unnest(p_kinds) k where k is null or k not in('submit_order_changes','pay_order','pay_order_items','void_order','checkout_takeaway')) or
    exists(select 1 from unnest(p_statuses) s where s is null or s not in('pending','applied','rejected','cancelled','expired')) then return private.write_failure('INVALID_WRITE_REQUEST'); end if;
 scope:=encode(extensions.digest(jsonb_build_object('store',auth.uid(),'order',p_order_id,'kinds',p_kinds,'statuses',p_statuses,'from',p_registered_from,'to',p_registered_to)::text,'sha256'),'hex');
 if p_cursor is not null then
  begin
   cursor_value:=convert_from(decode(p_cursor,'base64'),'UTF8')::jsonb;
   if not private.exact_fields(cursor_value,array['at','id','scope']) or cursor_value->>'scope' is distinct from scope or
      not private.valid_uuid(cursor_value->'id') or jsonb_typeof(cursor_value->'at') is distinct from 'string' then return private.write_failure('INVALID_WRITE_REQUEST'); end if;
   cursor_at:=(cursor_value->>'at')::timestamptz; cursor_id:=(cursor_value->>'id')::uuid;
   if not isfinite(cursor_at) then return private.write_failure('INVALID_WRITE_REQUEST'); end if;
  exception when invalid_text_representation or invalid_parameter_value or invalid_datetime_format or datetime_field_overflow or character_not_in_repertoire then return private.write_failure('INVALID_WRITE_REQUEST');
  end;
 end if;
 perform pg_advisory_xact_lock(hashtext(auth.uid()::text||':pos-write'));
 -- Unfiltered v1 clients predate checkout; upgraded clients request the new kind explicitly.
 -- Lock pending rows before reading final permissions. A grant committed while
 -- waiting may make another kind visible; it must not introduce a new row wait
 -- after the clock checkpoint. Results/expiry still filter by current permission.
 for w in select x.* from public.write_operations x where x.store_id=auth.uid() and x.status='pending' order by x.operation_id for update loop null; end loop;
 e:=private.permission_financial_checkpoint(); at_time:=private.write_clock();
 if exists(select 1 from private.employee_sessions where store_id=auth.uid() and token_hash=private.employee_token_hash() and expires_at<=at_time) then return private.write_failure('EMPLOYEE_SESSION_REQUIRED'); end if;
 update public.write_operations x set status='expired',decided_at=at_time where x.store_id=auth.uid() and x.status='pending' and x.expires_at<=at_time and private.permission_financial_allowed(e,x.required_permission);
 for w in select x.* from public.write_operations x where x.store_id=auth.uid()
  and private.permission_financial_allowed(e,x.required_permission)
  and (p_order_id is null or x.order_id=p_order_id)
  and (case when p_kinds is null then x.kind<>'checkout_takeaway' else x.kind=any(p_kinds) end)
  and (p_statuses is null or x.status::text=any(p_statuses)) and (p_registered_from is null or x.registered_at>=p_registered_from)
  and (p_registered_to is null or x.registered_at<=p_registered_to)
  and (cursor_at is null or (x.registered_at,x.operation_id)<(cursor_at,cursor_id))
  order by x.registered_at desc,x.operation_id desc limit p_limit+1 loop
  -- No new locks here: employee/session/catalog are already held. Recheck
  -- session time and the stored action for each result, including page lookahead.
  e:=private.permission_current_employee(false);
  if not private.permission_financial_allowed(e,w.required_permission) then continue; end if;
  item_count:=item_count+1;
  if item_count>p_limit then
   next_cursor:=replace(encode(convert_to(jsonb_build_object('at',last_at,'id',last_id,'scope',scope)::text,'UTF8'),'base64'),E'\n',''); exit;
  end if;
  items:=items||jsonb_build_array(private.operation_view(w)); last_at:=w.registered_at; last_id:=w.operation_id;
 end loop;
 return jsonb_build_object('ok',true,'page',jsonb_build_object('items',items,'nextCursor',next_cursor,'serverTime',at_time));
exception when sqlstate 'P0401' then return private.permission_failure(sqlerrm);
end $$;

create or replace function private.permission_create_initial_receipt_print_grant(
 p_grant_id uuid,p_store_id uuid,p_operation_id uuid,p_order_id uuid,p_executor_employee_id uuid,p_created_at timestamptz
) returns jsonb
language plpgsql volatile security definer set search_path=pg_catalog as $$
declare w public.write_operations; current_session private.employee_sessions;
begin
 if p_grant_id is null or p_grant_id='00000000-0000-0000-0000-000000000000'::uuid or p_store_id is distinct from auth.uid() then
  raise exception 'INVALID_WRITE_REQUEST' using errcode='P0001';
 end if;
 select * into w from public.write_operations where store_id=p_store_id and operation_id=p_operation_id;
 select * into current_session from private.employee_sessions where store_id=p_store_id and token_hash=private.employee_token_hash();
 if w.operation_id is null or w.status<>'applied' or w.kind not in('pay_order','pay_order_items','checkout_takeaway')
  or w.executed_by_employee_id is distinct from p_executor_employee_id or current_session.employee_id is distinct from p_executor_employee_id
  or current_session.revoked_at is not null or current_session.expires_at<=p_created_at
  or not exists(select 1 from public.orders where store_id=p_store_id and id=p_order_id and status='paid') then
  raise exception 'INVALID_WRITE_REQUEST' using errcode='P0001';
 end if;
 insert into private.initial_receipt_print_grants(grant_id,store_id,operation_id,order_id,executor_employee_id,employee_session_hash,created_at)
 values(p_grant_id,p_store_id,p_operation_id,p_order_id,p_executor_employee_id,current_session.token_hash,p_created_at);
 return jsonb_build_object('grantId',p_grant_id,'orderId',p_order_id);
end $$;

create or replace function public.authorize_initial_receipt_print(p_grant_id uuid,p_print_request_id uuid) returns jsonb
language plpgsql volatile security definer set search_path=pg_catalog set timezone='UTC' as $$
declare actor public.employees; grant_row private.initial_receipt_print_grants; sid uuid:=auth.uid(); session_hash bytea:=private.employee_token_hash();
 required_permission text;
begin
 perform private.permission_current_employee(false);
 if p_grant_id is null or p_print_request_id is null or p_grant_id='00000000-0000-0000-0000-000000000000'::uuid or p_print_request_id='00000000-0000-0000-0000-000000000000'::uuid then
  return private.write_failure('INVALID_WRITE_REQUEST');
 end if;
 select * into grant_row from private.initial_receipt_print_grants where store_id=sid and grant_id=p_grant_id;
 if grant_row.grant_id is not null then
  perform 1 from public.orders where store_id=sid and id=grant_row.order_id for share;
  perform 1 from private.initial_receipt_print_grants where store_id=sid and grant_id=p_grant_id for share;
 end if;
 actor:=private.permission_financial_checkpoint();
 if grant_row.grant_id is null or grant_row.executor_employee_id is distinct from actor.id or grant_row.employee_session_hash is distinct from session_hash
  or not private.permission_financial_allowed(actor,'payment.take') then return private.write_failure('FORBIDDEN'); end if;
 select w.required_permission into required_permission from public.write_operations w
 where w.store_id=sid and w.operation_id=grant_row.operation_id and w.status='applied'
   and w.kind in('pay_order','pay_order_items','checkout_takeaway')
   and w.executed_by_employee_id=actor.id and w.result is not null;
 if required_permission is not null and not private.permission_financial_allowed(actor,required_permission) then
  return private.write_failure('FORBIDDEN');
 end if;
 if required_permission is null
  or not exists(select 1 from public.orders o join public.payments p on p.store_id=o.store_id and p.order_id=o.id
   where o.store_id=sid and o.id=grant_row.order_id and o.status='paid') then return private.write_failure('RECEIPT_UNAVAILABLE'); end if;
 perform private.permission_current_employee(false);
 return jsonb_build_object('ok',true,'data',jsonb_build_object('authorized',true,'grantId',p_grant_id,'printRequestId',p_print_request_id));
exception when sqlstate 'P0401' then return private.permission_failure(sqlerrm);
end $$;

revoke all on function private.takeaway_checkout_create_input(jsonb),
 private.prepare_takeaway_checkout(jsonb),private.apply_takeaway_checkout(jsonb,jsonb,uuid,timestamptz)
 from public,anon,authenticated,service_role;
