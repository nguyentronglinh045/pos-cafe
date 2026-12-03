-- Run on a dedicated, activated PostgreSQL fixture with psql -v fixture_port=PORT.
-- All seed rows and the fault trigger are scoped to this rollback-only test.
\set ON_ERROR_STOP on
begin;
select set_config('pos_test.fixture_port', :'fixture_port', true);

do $$ begin
 if inet_server_addr() is distinct from '127.0.0.1'::inet or
    inet_server_port() is distinct from current_setting('pos_test.fixture_port')::integer or
    to_regprocedure('private.prepare_takeaway_checkout(jsonb)') is null then
  raise exception 'Dedicated local checkout fixture required';
 end if;
end $$;

create function pg_temp.fail_fixture_payment() returns trigger
language plpgsql set search_path=pg_catalog as $$
begin
 if new.id::text = current_setting('pos_test.reject_payment_id',true) then
  raise unique_violation using message='takeaway checkout fixture fault';
 end if;
 return new;
end $$;

create trigger takeaway_checkout_test_fault before insert on public.payments
 for each row execute function pg_temp.fail_fixture_payment();

do $$
declare
 store_a uuid:=gen_random_uuid(); store_b uuid:=gen_random_uuid();
 cashier_a uuid:=gen_random_uuid(); cashier_b uuid:=gen_random_uuid();
 category uuid:=gen_random_uuid(); item uuid:=gen_random_uuid();
 modifier_group uuid:=gen_random_uuid(); modifier_value uuid:=gen_random_uuid();
 token_a text:=gen_random_uuid()::text; token_b text:=gen_random_uuid()::text;
 issued timestamptz:=clock_timestamp(); order_id uuid:=gen_random_uuid();
 payment_id uuid:=gen_random_uuid(); grant_id uuid:=gen_random_uuid(); key uuid:=gen_random_uuid();
 pending_key uuid:=gen_random_uuid(); denied_key uuid:=gen_random_uuid(); fault_key uuid:=gen_random_uuid();
 low_key uuid:=gen_random_uuid(); stale_key uuid:=gen_random_uuid(); fault_payment uuid:=gen_random_uuid();
 missing_item_key uuid:=gen_random_uuid(); missing_option_key uuid:=gen_random_uuid();
 area uuid:=gen_random_uuid(); table_b01 uuid:=gen_random_uuid(); dine_order uuid:=gen_random_uuid();
 dine_line uuid:=gen_random_uuid(); dine_key uuid:=gen_random_uuid(); split_key uuid:=gen_random_uuid(); last_key uuid:=gen_random_uuid();
 dine jsonb; split jsonb; last_payment jsonb;
 original jsonb; pending jsonb; fault jsonb; result jsonb; permission text;
begin
 insert into auth.users(id) values(store_a),(store_b);
 insert into public.stores(id,store_no,name)
 values(store_a,990404,'Takeaway fixture A'),(store_b,990405,'Takeaway fixture B');
 insert into public.store_settings(store_id) values(store_a),(store_b);
 insert into public.employees(id,store_id,role,name,passcode_hash)
 values(cashier_a,store_a,'cashier','Fixture A','unused'),(cashier_b,store_b,'cashier','Fixture B','unused');
 insert into private.employee_sessions(token_hash,store_id,employee_id,issued_at,expires_at)
 values(extensions.digest(token_a,'sha256'),store_a,cashier_a,issued,issued+interval '12 hours'),
       (extensions.digest(token_b,'sha256'),store_b,cashier_b,issued,issued+interval '12 hours');
 insert into public.categories(id,store_id,name) values(category,store_a,'Fixture drinks');
 insert into public.menu_items(id,store_id,category_id,name,price) values(item,store_a,category,'Coffee',30000);
 insert into public.option_groups(id,store_id,name,select_type,is_required) values(modifier_group,store_a,'Topping','single',true);
 insert into public.option_values(id,store_id,option_group_id,name,price_delta) values(modifier_value,store_a,modifier_group,'Milk',5000);
 insert into public.menu_item_option_groups(id,store_id,menu_item_id,option_group_id)
 values(gen_random_uuid(),store_a,item,modifier_group);

 original:=jsonb_build_object(
  'schemaVersion',1,'kind','checkout_takeaway','orderId',order_id,'paymentId',payment_id,'method','cash','receivedAmount',100000,
  'newLines',jsonb_build_array(jsonb_build_object(
   'id',gen_random_uuid(),'menuItemId',item,'quantity',2,'quotedBasePrice',30000,'note','Light ice',
   'options',jsonb_build_array(jsonb_build_object(
    'id',gen_random_uuid(),'optionValueId',modifier_value,'quantity',1,'quotedPriceDelta',5000))
  ))
 );
 perform set_config('request.jwt.claims',jsonb_build_object('sub',store_a,'role','authenticated')::text,true);
 perform set_config('request.headers',jsonb_build_object('x-pos-employee-token',token_a)::text,true);
 perform set_config('role','authenticated',true);
 if (public.get_write_capabilities()->>'takeawayCheckout') is distinct from 'true' then
  raise exception 'Checkout capability is missing';
 end if;
 if public.register_write_operation(key,original||jsonb_build_object('tableId',null))#>>'{error,code}' is distinct from 'INVALID_WRITE_REQUEST' then
  raise exception 'Checkout payload accepted a table field';
 end if;
 result:=public.register_write_operation(key,original);
 if result#>>'{operation,status}' is distinct from 'pending' then raise exception 'Checkout registration: %',result; end if;
 perform set_config('role','none',true);
 if exists(select 1 from public.orders o where o.id=order_id) then raise exception 'Register created an order'; end if;
 perform set_config('role','authenticated',true);
 result:=public.execute_write_operation(key,original,grant_id);
 if result#>>'{operation,status}' is distinct from 'applied'
    or result#>>'{operation,result,kind}' is distinct from 'checkout_takeaway'
    or result#>>'{operation,result,payment,amount}' is distinct from '70000'
    or result#>>'{operation,result,payment,changeAmount}' is distinct from '30000'
    or result#>>'{operation,result,receipt,lines,0,note}' is distinct from 'Light ice'
    or result#>>'{initialReceiptPrintGrant,grantId}' is distinct from grant_id::text then
  raise exception 'Checkout execution result: %',result;
 end if;
 if public.authorize_initial_receipt_print(grant_id,gen_random_uuid())#>>'{data,authorized}' is distinct from 'true' then
  raise exception 'Initial receipt authorization failed';
 end if;
 result:=public.execute_write_operation(key,original,gen_random_uuid());
 if result#>>'{operation,status}' is distinct from 'applied' or result?'initialReceiptPrintGrant'
    or result#>>'{operation,replayCount}' is distinct from '1' then raise exception 'Incorrect replay: %',result; end if;
 if public.execute_write_operation(key,original||jsonb_build_object('receivedAmount',70000))#>>'{error,code}' is distinct from 'IDEMPOTENCY_KEY_REUSED' then
  raise exception 'Replay accepted changed amount';
 end if;
 if public.list_write_operations()#>'{page,items}' is distinct from '[]'::jsonb
    or public.list_write_operations(p_kinds=>array['checkout_takeaway'])#>>'{page,items,0,operationId}' is distinct from key::text then
  raise exception 'Wrong checkout operation visibility across client versions';
 end if;

 pending:=original||jsonb_build_object('orderId',gen_random_uuid(),'paymentId',gen_random_uuid());
 if public.register_write_operation(pending_key,pending)#>>'{operation,status}' is distinct from 'pending' then
  raise exception 'Pending permission fixture failed to register';
 end if;
 foreach permission in array array['order.create','payment.take'] loop
  perform set_config('role','none',true);
  update public.employees set permission_overrides=jsonb_build_object('grants','[]'::jsonb,'denies',array[permission]) where id=cashier_a;
  perform set_config('role','authenticated',true);
  if public.execute_write_operation(pending_key,pending)#>>'{error,code}' is distinct from 'FORBIDDEN'
     or public.register_write_operation(denied_key,pending)#>>'{error,code}' is distinct from 'FORBIDDEN'
     or public.get_write_operation(key)#>>'{error,code}' is distinct from 'FORBIDDEN'
     or public.list_write_operations(p_kinds=>array['checkout_takeaway'])#>'{page,items}' is distinct from '[]'::jsonb
     or public.authorize_initial_receipt_print(grant_id,gen_random_uuid())#>>'{error,code}' is distinct from 'FORBIDDEN' then
   raise exception 'Checkout leaked data or execution after revoking %',permission;
  end if;
 end loop;
 perform set_config('role','none',true);
 update public.employees set permission_overrides=null where id=cashier_a;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',store_b,'role','authenticated')::text,true);
 perform set_config('request.headers',jsonb_build_object('x-pos-employee-token',token_b)::text,true);
 perform set_config('role','authenticated',true);
 if public.get_write_operation(key)#>>'{error,code}' is distinct from 'OPERATION_NOT_FOUND'
    or public.list_write_operations(p_kinds=>array['checkout_takeaway'])#>'{page,items}' is distinct from '[]'::jsonb then
  raise exception 'Another store saw a checkout operation';
 end if;

 perform set_config('request.jwt.claims',jsonb_build_object('sub',store_a,'role','authenticated')::text,true);
 perform set_config('request.headers',jsonb_build_object('x-pos-employee-token',token_a)::text,true);
 fault:=pending||jsonb_build_object('paymentId',fault_payment);
 fault:=jsonb_set(fault,'{newLines,0,id}',to_jsonb(gen_random_uuid()));
 fault:=jsonb_set(fault,'{newLines,0,options,0,id}',to_jsonb(gen_random_uuid()));
 perform public.register_write_operation(low_key,fault||jsonb_build_object('receivedAmount',69999));
 if public.execute_write_operation(low_key,fault||jsonb_build_object('receivedAmount',69999))#>>'{operation,error,code}' is distinct from 'PAYMENT_AMOUNT_TOO_LOW' then
  raise exception 'Expected the authoritative total to reject insufficient payment';
 end if;
 perform public.register_write_operation(stale_key,jsonb_set(fault,'{newLines,0,quotedBasePrice}','29000'));
 if public.execute_write_operation(stale_key,jsonb_set(fault,'{newLines,0,quotedBasePrice}','29000'))#>>'{operation,error,code}' is distinct from 'PRICE_CHANGED' then
  raise exception 'Expected a stale price rejection';
 end if;

 perform public.register_write_operation(missing_item_key,fault);
 perform set_config('role','none',true);
 update public.menu_items set is_available=false where id=item;
 perform set_config('role','authenticated',true);
 if public.execute_write_operation(missing_item_key,fault)#>>'{operation,error,code}' is distinct from 'MENU_ITEM_UNAVAILABLE' then
  raise exception 'Expected an unavailable item rejection';
 end if;
 perform set_config('role','none',true);
 update public.menu_items set is_available=true where id=item;
 perform set_config('role','authenticated',true);

 perform public.register_write_operation(missing_option_key,fault);
 perform set_config('role','none',true);
 update public.option_values set deleted_at=issued where id=modifier_value;
 perform set_config('role','authenticated',true);
 if public.execute_write_operation(missing_option_key,fault)#>>'{operation,error,code}' is distinct from 'OPTION_VALUE_UNAVAILABLE' then
  raise exception 'Expected a removed option rejection';
 end if;
 perform set_config('role','none',true);
 update public.option_values set deleted_at=null where id=modifier_value;
 update private.employee_sessions
 set issued_at=issued-interval '13 hours', expires_at=issued-interval '1 hour'
 where store_id=store_a and employee_id=cashier_a;
 perform set_config('role','authenticated',true);
 if public.execute_write_operation(pending_key,pending)#>>'{error,code}' is distinct from 'EMPLOYEE_SESSION_REQUIRED' then
  raise exception 'Expected employee session expiry rejection';
 end if;
 perform set_config('role','none',true);
 update private.employee_sessions
 set issued_at=issued, expires_at=issued+interval '12 hours'
 where store_id=store_a and employee_id=cashier_a;
 perform set_config('role','authenticated',true);

 perform public.register_write_operation(fault_key,fault);
 perform set_config('pos_test.reject_payment_id',fault_payment::text,true);
 result:=public.execute_write_operation(fault_key,fault,gen_random_uuid());
 if result#>>'{operation,status}' is distinct from 'rejected' or result#>>'{operation,error,code}' is distinct from 'ENTITY_ID_CONFLICT'
    or result?'initialReceiptPrintGrant' then raise exception 'Payment fault did not reject checkout: %',result; end if;
 perform set_config('role','none',true);

 if (select count(*) from public.orders o where o.store_id=store_a)<>1
    or not exists(select 1 from public.orders o where o.id=order_id and o.status='paid'
       and o.order_type='takeaway' and o.table_id is null and o.total=70000)
    or (select count(*) from public.order_items i where i.store_id=store_a)<>1
    or (select count(*) from public.order_item_options v where v.store_id=store_a)<>1
    or (select count(*) from public.payments p where p.store_id=store_a)<>1
    or (select count(*) from public.order_events e where e.store_id=store_a)<>1
    or (select count(*) from private.initial_receipt_print_grants g where g.store_id=store_a)<>1 then
  raise exception 'Expected exactly one complete paid order with one receipt grant';
 end if;

 insert into public.floor_areas(id,store_id,name) values(area,store_a,'Fixture floor');
 insert into public.tables(id,store_id,area_id,name,pos_x,pos_y,width,height,shape)
 values(table_b01,store_a,area,'B01',0,0,80,80,'square');
 dine:=jsonb_build_object(
  'schemaVersion',1,'kind','submit_order_changes','action','create','orderId',dine_order,
  'orderType','dine_in','tableId',table_b01,'expectedVersion',null,'newLines',original->'newLines'
 );
 dine:=jsonb_set(dine,'{newLines,0,id}',to_jsonb(dine_line));
 dine:=jsonb_set(dine,'{newLines,0,options,0,id}',to_jsonb(gen_random_uuid()));
 perform set_config('role','authenticated',true);
 if public.register_write_operation(dine_key,dine)#>>'{operation,status}' is distinct from 'pending' then
  raise exception 'Dine-in registration failed';
 end if;
 result:=public.execute_write_operation(dine_key,dine);
 if result#>>'{operation,result,order,status}' is distinct from 'open' then raise exception 'Dine-in submit: %',result; end if;
 split:=jsonb_build_object(
  'schemaVersion',1,'kind','pay_order_items','orderId',dine_order,'paymentId',gen_random_uuid(),
  'expectedVersion',result#>'{operation,result,order,lockVersion}','newOrderId',gen_random_uuid(),
  'method','cash','receivedAmount',35000,'lines',
  jsonb_build_array(jsonb_build_object('orderItemId',dine_line,'quantity',1,'splitItemId',gen_random_uuid()))
 );
 perform public.register_write_operation(split_key,split);
 result:=public.execute_write_operation(split_key,split);
 if result#>>'{operation,result,payment,amount}' is distinct from '35000'
    or result#>>'{operation,result,sourceOrder,total}' is distinct from '35000'
    or result#>>'{operation,result,sourceOrder,status}' is distinct from 'open' then
  raise exception 'Dine-in partial payment: %',result;
 end if;
 last_payment:=jsonb_build_object(
  'schemaVersion',1,'kind','pay_order','orderId',dine_order,'paymentId',gen_random_uuid(),
  'expectedVersion',result#>'{operation,result,sourceOrder,lockVersion}','method','cash','receivedAmount',35000
 );
 perform public.register_write_operation(last_key,last_payment);
 result:=public.execute_write_operation(last_key,last_payment);
 if result#>>'{operation,result,payment,amount}' is distinct from '35000'
    or result#>>'{operation,result,order,status}' is distinct from 'paid' then raise exception 'Dine-in final payment: %',result; end if;
 perform set_config('role','none',true);
 if (select t.status from public.tables t where t.id=table_b01) is distinct from 'empty'
    or (select sum(p.amount) from public.payments p where p.store_id=store_a
      and p.order_id=any(array[dine_order,(split->>'newOrderId')::uuid])) is distinct from 70000 then
  raise exception 'Dine-in regression failed final table and payment accounting';
 end if;
end $$;

rollback;
