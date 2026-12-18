# Review SQL trước khi áp lên staging, QRP-T15

Báo cáo của một subagent reviewer độc lập ngày 16/12/2026, giữ nguyên văn. AI điều phối chỉ bỏ thụt lề khi chuyển và thêm phần đầu này. Reviewer chỉ đọc repo và kết quả kiểm trên staging do AI điều phối đưa vào brief; không kết nối staging. Kết quả chạy các truy vấn B-05 và B-07 ghi ở [biên bản QRP-T15](qrp-t15-staging.md).

SAFE TO APPLY

Tôi không tìm thấy lỗi chặn nào. File chỉ tạo đối tượng mới: không có `create or replace`, không `alter` hay `drop` đối tượng có sẵn. Nếu dán lại lần hai, lệnh sẽ lỗi `42P07`/`42723` và cả giao dịch rollback. Các ghi chú dưới đây đều không chặn. Nên chạy truy vấn kiểm trước ở B-05 (chỉ đọc) ngay trước khi áp.

Đã đối chiếu: HEAD `df6b50a`, origin/main `a7844fe`. `git hash-object` của file ra `bfe20633…`, đúng blob trong brief, 167 dòng, không khác main.

**B-01 — Khóa trên public.stores và public.employees (non-blocking)**
- Bằng chứng:
  - `supabase/candidate/store-pairing-code.sql:11` và `:19` tạo khóa ngoại tới `public.stores(id)` và `public.employees(store_id,id)`. Theo tài liệu PostgreSQL, thêm FK lấy khóa SHARE ROW EXCLUSIVE trên bảng được tham chiếu.
  - Cặp `begin`/`commit` ở `:5`/`:167` giữ khóa này tới cuối giao dịch, chỉ vài ms.
  - Khóa này chặn INSERT/UPDATE/DELETE vào stores và employees. Nó không chặn SELECT, `FOR SHARE` hay `FOR KEY SHARE`, nên các RPC đọc như `permission_current_employee(true)` không bị ảnh hưởng.
  - Rủi ro thật: nếu có giao dịch dài hoặc idle-in-transaction đang ghi vào hai bảng này, lệnh CREATE sẽ phải chờ, và mọi lệnh ghi đến sau xếp hàng sau nó. File không đặt `lock_timeout`.
  - Thay đổi duy nhất trên đối tượng có sẵn là trigger RI nội bộ gắn vào stores và employees. Từ nay xóa một quán hoặc nhân viên sẽ xóa dây chuyền xuống `store_pairing_codes`. RI chạy bằng quyền chủ bảng và bỏ qua RLS, nên luồng xóa hiện có không bị lỗi quyền. Công cụ dọn của `scripts/permission-release-cutover.mjs:486-494` dò FK cascade động nên tự tính được bảng mới.
- Cách xử lý:
  - Chạy phần "blocker" và "long_xact" của truy vấn B-05 ngay trước khi áp.
  - Nên thêm một dòng `set lock_timeout = '5s';` trước khi dán file vào SQL Editor. Dòng này nằm ngoài file nên không đổi blob đã review.
  - Nếu hết thời gian chờ, toàn bộ giao dịch rollback; chạy lại sau.
  - Có thể SQL Editor hiện cảnh báo "destructive" vì chuỗi `delete from` trong thân hàm (`:92`, `:120`). Lúc áp, không câu xóa nào chạy.

**B-02 — Quyền truy cập (non-blocking, cần xác nhận sau khi áp)**
- Bằng chứng:
  - Trong cùng giao dịch, lệnh `revoke` ở `:159-162` chạy sau mọi `create function`.
  - Default ACL của public cấp quyền cho anon, authenticated, service_role lúc tạo hàm, và trigger sự kiện nếu có cũng chạy ở ddl_command_end. Cả hai đều xảy ra trước dòng revoke, nên bị gỡ hết.
  - Không có khoảng hở cho phiên khác: catalog chưa commit thì phiên khác không thấy hàm.
  - Sau đó `:163-165` cấp đúng `authenticated` cho `permission_issue_pairing_code` và `service_role` cho hai RPC còn lại. Hai hàm private bị revoke khỏi cả 4 vai trò.
  - Hai bảng có RLS và bị `revoke` ở `:36-39`. Bảng chưa có policy nào; chỉ chủ bảng là postgres đọc và ghi được, qua các hàm security definer.
  - Hai chỗ chưa được revoke tường minh:
    - sequence identity của `store_pairing_attempts` (`:26`);
    - grant cho vai trò ngoài 4 vai trò kể trên.

  Cả hai phụ thuộc default ACL toàn cục (`defaclnamespace=0`), mà brief mới chỉ kiểm theo schema.
  - Harness CI tạo default ACL cho bảng và sequence trong public, không cho hàm (`tests/contracts/ownerProvisioning.setup.local.mjs:44-45`). Vì vậy CI không mô phỏng đúng ACL của hàm trên Supabase. File vẫn đúng nhờ revoke tường minh.
- Cách xử lý: chạy truy vấn hậu kiểm ở B-07. Mong đợi:
  - mục `fn.acl_non_owner` và `tbl/seq.acl_non_owner` chỉ có các grant nêu trên, ngoài ra `(none)`;
  - `tbl.api_any_priv` = false.

**B-03 — PostgREST nạp lại schema (non-blocking)**
- Bằng chứng: trigger sự kiện `pgrst_ddl_watch` đang bật sẽ gửi `notify pgrst` khi có CREATE. NOTIFY trong giao dịch chỉ được giao lúc commit, nên PostgREST sẽ tự nạp lại sau `:167`. File không có `notify`.
- Cách xử lý: sau khi commit, có thể chạy riêng `notify pgrst, 'reload schema';`. Lệnh này vô hại: chỉ thêm một lần PostgREST nạp lại cache, giống các file candidate khác (`supabase/candidate/permission-compatibility-prepare.sql:89`). Không cần `reload config`.

**B-04 — Khác biệt PG16 và PG17 (non-blocking)**
- Bằng chứng: tôi không thấy điểm nào đổi hành vi giữa 16.15 và 17.11.
  - `set_masklen`, `network()`, các toán tử inet `<<=`, `inet - inet` (ra bigint) và `inet + bigint` (`:51-54`) giữ nguyên.
  - Nhánh CASE ra `cidr` lẫn `inet` được quy về `inet`. Check `source_net = network(source_net)` ở `:29` so inet với cidr đã ép về inet.
  - `hashtextextended` (`:119`) có từ PG11. Identity (`:26`) và `gen_random_uuid()` dựng sẵn.
  - Biến kiểu dòng của bảng private dùng trong hàm public (`:63`, `:115-116`, `:146`) được PL/pgSQL phân giải lúc chạy, không lỗi lúc tạo.
  - Thay đổi search_path cho tác vụ bảo trì của PG17 chỉ ảnh hưởng hàm trong biểu thức index; ở đây check constraint chỉ dùng hàm của pg_catalog.
  - PG17 thêm quyền MAINTAIN; `revoke all` đã bao gồm.
- Giới hạn: CI chạy bằng superuser (`.github/workflows/qr-pairing-sql.yml:64`). Trên Supabase, postgres không phải superuser, nên các điểm sau CI không bắt được: quyền REFERENCES trên stores/employees, SELECT `auth.sessions` (QRP-T01 đã xác nhận ngày 15/12) và EXECUTE `extensions.*`. Truy vấn B-05 kiểm các điểm này.
- Cách xử lý: chạy B-05.

**B-05 — Ngữ nghĩa phụ thuộc (non-blocking, còn vài phép kiểm chỉ đọc nên chạy)**
- Bằng chứng theo repo:
  - `permission_failure(code text, context text default null)` ở `supabase/candidate/owner-provisioning-suspension.sql:59`. Mã không có trong danh sách riêng sẽ rơi về `private.write_error`, có sẵn `FORBIDDEN`, `AUTH_REQUIRED`, `EMPLOYEE_SESSION_REQUIRED` (`supabase/migrations/014_write_identity_and_ledger.sql:12-40`).
  - `owner_error(p_code text, p_time timestamptz default null)` ở `supabase/candidate/owner-provisioning-otp.sql:13`. Lời gọi 1 tham số ở `:118`, `:123`, `:127` hợp lệ.
  - Bản mới nhất của `permission_current_employee` gọi `owner_session_for_seed` (`supabase/candidate/owner-provisioning-readiness.sql:33-44`). Mọi lỗi đều `raise exception '<CODE>' using errcode='P0401'`, nên `sqlerrm` đúng là mã. Như vậy `:101-102` khớp.
  - Mẫu gọi `configured_employee_permissions(e.role, e.permission_overrides)` đã dùng ở `supabase/candidate/permission-read.sql:10` và `supabase/candidate/permission-financial.sql:22`.
  - `stores.status` có kiểu `private.store_status` (`supabase/candidate/owner-provisioning-schema.sql:41`). `stores.key_generation` là bigint (`supabase/candidate/owner-store-key-rotation.sql:4`). Cột status của rotations có check gồm `'pending'` (`:13` của file đó).
- Cách xử lý: chạy truy vấn chỉ đọc sau trên staging, không có secret. Mong đợi:
  - defaults của hai hàm = 1;
  - `uses_owner_session_for_seed` = true;
  - `write_clock.src` = `select clock_timestamp()`, để chắc test không bỏ quên bản thay thế;
  - `role` là text, `permission_overrides` là jsonb;
  - postgres có các quyền REFERENCES, SELECT và EXECUTE ở trên;
  - ràng buộc unique của employees không deferrable;
  - không có dòng `blocker.*`;
  - không có default ACL toàn cục nào cấp cho vai trò API.

```sql
select 'permission_failure.defaults' k, pronargdefaults::text v from pg_proc where oid='private.permission_failure(text,text)'::regprocedure
union all select 'owner_error.defaults', pronargdefaults::text from pg_proc where oid='private.owner_error(text,timestamptz)'::regprocedure
union all select 'current_employee.uses_owner_session_for_seed', (prosrc like '%owner_session_for_seed%')::text from pg_proc where oid='private.permission_current_employee(boolean)'::regprocedure
union all select 'owner_session_for_seed.p0401_count', ((length(prosrc)-length(replace(prosrc,'P0401','')))/5)::text from pg_proc where oid=to_regprocedure('private.owner_session_for_seed(boolean)')
union all select 'write_clock.src', btrim(prosrc) from pg_proc where oid='private.write_clock()'::regprocedure
union all select 'col.'||attrelid::regclass::text||'.'||attname::text, format_type(atttypid,atttypmod) from pg_attribute where attrelid in ('public.employees'::regclass,'public.stores'::regclass) and attname in ('role','permission_overrides','key_generation','status','store_no') and not attisdropped
union all select 'owner.'||oid::regclass::text, pg_get_userbyid(relowner)::text from pg_class where oid in ('public.stores'::regclass,'public.employees'::regclass)
union all select 'postgres.references.'||t, has_table_privilege('postgres',t,'REFERENCES')::text from unnest(array['public.stores','public.employees']) t
union all select 'postgres.select.auth.sessions', has_table_privilege('postgres','auth.sessions','SELECT')::text
union all select 'postgres.exec.auth.uid', has_function_privilege('postgres','auth.uid()','EXECUTE')::text
union all select 'postgres.exec.gen_random_bytes', has_function_privilege('postgres','extensions.gen_random_bytes(integer)','EXECUTE')::text
union all select 'employees.key.'||conname::text, contype::text||' deferrable='||condeferrable::text||' '||pg_get_constraintdef(oid) from pg_constraint where conrelid='public.employees'::regclass and contype in ('p','u')
union all select 'event_trigger.'||evtname::text, evtevent::text||' '||evtenabled::text||' '||evtfoid::regproc::text||' '||coalesce(array_to_string(evttags,','),'*') from pg_event_trigger
union all select 'default_acl.'||defaclrole::regrole::text||'.'||case when defaclnamespace=0 then 'GLOBAL' else defaclnamespace::regnamespace::text end||'.'||defaclobjtype::text, defaclacl::text from pg_default_acl where defaclnamespace in (0,'private'::regnamespace,'public'::regnamespace)
union all select 'contract_gate.strict', coalesce((select strict::text from private.permission_contract_gate where singleton),'(no row)')
union all select 'api.usage.private.'||r, has_schema_privilege(r,'private','USAGE')::text from unnest(array['anon','authenticated','service_role']) r
union all select 'blocker.pid.'||a.pid::text, coalesce(a.state,'-')||' xact_age='||coalesce((now()-a.xact_start)::text,'-')||' '||l.mode from pg_locks l join pg_stat_activity a on a.pid=l.pid where l.relation in ('public.stores'::regclass,'public.employees'::regclass) and a.pid<>pg_backend_pid()
union all select 'long_xact.count', count(*)::text from pg_stat_activity where xact_start < now()-interval '1 minute' and pid<>pg_backend_pid()
order by 1;
```

**B-06 — Hook pre-request và các bước kiểm có liệt kê hàm hay không (non-blocking, không gãy)**
- Bằng chứng:
  - `private.assert_permission_contract` (`supabase/candidate/permission-compatibility-prepare.sql:20-57`) không liệt kê hàm. Hàm này chỉ bắt request của anon/authenticated phải có header `x-pos-permission-contract: 2` khi gate ở chế độ strict, và bỏ qua service_role (`:45`).
  - Vì vậy khi strict, `permission_issue_pairing_code` cần header này. Client đã gắn header cho mọi `/rest/v1/` (`src/adapters/supabase/client.ts:16-31`) và gọi qua `client.rpc` (`src/adapters/supabase/devicePairingPort.ts:66`). Edge gọi bằng service_role nên đi thẳng.
  - `scripts/project-preview.mjs:279` chỉ gọi `permission_get_contract`.
  - `owner-provisioning-readiness.sql` không quét catalog.
  - Các vòng revoke trong file candidate cũ chỉ chọn theo tên cụ thể hoặc mẫu `private.permission_%`, `permission_admin_%`… (ví dụ `supabase/candidate/permission-identity.sql:535-539`), không khớp `pairing_*`. Áp lại các file đó không đụng hàm mới.
  - Lệnh kiểm `scripts/idempotency-native-security.mjs:23` chỉ xét 6 tên cũ.
  - `scripts/permission-preflight-core.mjs:113-114` so `catalogHash` với hash do biến môi trường cung cấp. Đây là công cụ phát hành HP1, không phải bước kiểm định kỳ. Mọi DDL đều đổi hash, kể cả các lần rollout owner trước đó.
- Cách xử lý: không cần sửa. Chỉ lưu ý rằng nếu sau này chạy lại preflight HP1 thì phải lấy lại hash mới.

**B-07 — Rollback ghi thiếu hàm, và truy vấn hậu kiểm (non-blocking)**
- Bằng chứng:
  - Comment ở `supabase/candidate/store-pairing-code.sql:3-4`, `scripts/project-preview.README.md:152-153` và design.md "Hoàn tác" đều ghi "ba hàm, hai bảng". Thực tế có 5 hàm, gồm hai helper private `pairing_epoch_ms` và `pairing_source_net` (`:41`, `:47`).
  - Theo hiểu biết của tôi về mã nguồn PostgreSQL (chưa đo): DROP bảng có FK sẽ gỡ trigger RI trên stores/employees và lấy khóa ACCESS EXCLUSIVE ngắn trên hai bảng đó. Khóa này chặn cả việc đọc trong lúc chờ.
- Cách xử lý:
  - Sửa comment và README thành 5 hàm, ở một PR sau; không cần trước khi áp.
  - Rollback: tắt cờ Edge trước, rồi chạy script dưới đây lúc vắng request.

Truy vấn hậu kiểm, chỉ đọc, một SELECT trả các dòng key/value. Mong đợi:
- `fn.exec:authenticated:…issue…` = true;
- `fn.exec:service_role:` của redeem và confirm = true;
- mọi tổ hợp exec khác = false;
- `fn.secdef` của 3 hàm public = true và `fn.config` = `search_path=pg_catalog`;
- `tbl.rls` = `true force=false`, `tbl.policies` = 0, `tbl.api_any_priv` = false;
- `seq.acl_non_owner` = `(none)`.

```sql
with f as (
  select s.sig, to_regprocedure(s.sig) as oid from (values
    ('public.permission_issue_pairing_code()'),('public.pairing_redeem_code(bytea,inet)'),
    ('public.pairing_confirm_session(uuid,bigint)'),('private.pairing_epoch_ms(timestamptz)'),
    ('private.pairing_source_net(inet)')) s(sig)
), t as (
  select s.rel, to_regclass(s.rel) as oid from (values ('private.store_pairing_codes'),('private.store_pairing_attempts')) s(rel)
), api(r) as (values ('anon'),('authenticated'),('service_role'))
select 'fn.exists:'||f.sig as key, (f.oid is not null)::text as value from f
union all select 'fn.owner:'||f.sig, pg_get_userbyid(p.proowner)::text from f join pg_proc p on p.oid=f.oid
union all select 'fn.acl_non_owner:'||f.sig, coalesce((select string_agg(g, ',' order by g) from (
    select case when x.grantee=0 then 'PUBLIC' else pg_get_userbyid(x.grantee)::text end||'='||x.privilege_type as g
    from aclexplode(coalesce(p.proacl, acldefault('f',p.proowner))) x where x.grantee<>p.proowner) a), '(none)')
  from f join pg_proc p on p.oid=f.oid
union all select 'fn.exec:'||api.r||':'||f.sig, has_function_privilege(api.r, f.oid, 'EXECUTE')::text from f cross join api where f.oid is not null
union all select 'fn.secdef:'||f.sig, p.prosecdef::text from f join pg_proc p on p.oid=f.oid
union all select 'fn.config:'||f.sig, coalesce(array_to_string(p.proconfig,';'),'(none)') from f join pg_proc p on p.oid=f.oid
union all select 'tbl.exists:'||t.rel, (t.oid is not null)::text from t
union all select 'tbl.rls:'||t.rel, c.relrowsecurity::text||' force='||c.relforcerowsecurity::text from t join pg_class c on c.oid=t.oid
union all select 'tbl.policies:'||t.rel, (select count(*) from pg_policy pol where pol.polrelid=t.oid)::text from t where t.oid is not null
union all select 'tbl.acl_non_owner:'||t.rel, coalesce((select string_agg(g, ',' order by g) from (
    select case when x.grantee=0 then 'PUBLIC' else pg_get_userbyid(x.grantee)::text end||'='||x.privilege_type as g
    from aclexplode(coalesce(c.relacl, acldefault('r',c.relowner))) x where x.grantee<>c.relowner) a), '(none)')
  from t join pg_class c on c.oid=t.oid
union all select 'tbl.api_any_priv:'||t.rel, bool_or(has_table_privilege(api.r, t.oid, pv.p))::text
  from t cross join api cross join (values ('SELECT'),('INSERT'),('UPDATE'),('DELETE'),('TRUNCATE'),('REFERENCES'),('TRIGGER'),('MAINTAIN')) pv(p)
  where t.oid is not null group by t.rel
union all select 'seq.acl_non_owner:'||s.oid::regclass::text, coalesce((select string_agg(g, ',' order by g) from (
    select case when x.grantee=0 then 'PUBLIC' else pg_get_userbyid(x.grantee)::text end||'='||x.privilege_type as g
    from aclexplode(coalesce(s.relacl, acldefault('s',s.relowner))) x where x.grantee<>s.relowner) a), '(none)')
  from pg_class s join pg_depend d on d.classid='pg_class'::regclass and d.objid=s.oid
  where s.relkind='S' and d.refobjid=to_regclass('private.store_pairing_attempts')
union all select 'fk:'||k.conname::text, pg_get_constraintdef(k.oid) from pg_constraint k where k.conrelid=to_regclass('private.store_pairing_codes') and k.contype='f'
order by 1;
```

Script rollback, lưu để đối chiếu. Không dùng CASCADE, để lệnh lỗi nếu có phụ thuộc ngoài dự kiến:

```sql
begin;
set local lock_timeout = '5s';
drop function if exists public.permission_issue_pairing_code();
drop function if exists public.pairing_redeem_code(bytea, inet);
drop function if exists public.pairing_confirm_session(uuid, bigint);
drop function if exists private.pairing_source_net(inet);
drop function if exists private.pairing_epoch_ms(timestamptz);
drop table if exists private.store_pairing_attempts;
drop table if exists private.store_pairing_codes;
commit;
notify pgrst, 'reload schema';
```

**Lệnh đã chạy (tất cả chỉ đọc, cục bộ)**
- `git rev-parse HEAD origin/main`, `git hash-object`, `git diff origin/main --stat`, `cat -n` file SQL.
- `ls`/`cat` workflow `qr-pairing-sql.yml`.
- Grep và đọc: các file candidate permission-compatibility-prepare, owner-provisioning-suspension/otp/readiness/schema, owner-store-key-rotation, permission-identity/read/financial/administration/changes/images/seed, migrations 014, 016, 017.
- Đọc `scripts/project-preview.README.md:125-175`, project-preview.mjs, permission-inventory/preflight-core/hosted-catalog/release-cutover, idempotency-native-security.
- Đọc `tests/contracts/ownerProvisioning.setup.local.mjs` và `storePairingCode.local.test.mjs`.
- Đọc `src/adapters/supabase/client.ts`, `devicePairingPort.ts` và `supabase/functions/owner-provisioning/pairing.ts`.
- Đọc design.md (Dữ liệu và SQL, Rủi ro) và tasks.md (QRP-T03, QRP-T15) ở worktree docs.

**Giới hạn**
- Không chạy SQL nào: không có DB staging, cũng không có PostgreSQL 17 cục bộ. Kết luận về PG17 dựa trên đọc mã và hiểu biết về PostgreSQL, chưa thực thi.
- Mức khóa khi DROP ở B-07 là theo hiểu biết, chưa đo.
- Kết quả kiểm staging lấy từ brief; các phép kiểm còn lại nằm ở truy vấn B-05, chưa chạy.
- Không sửa, commit, fetch, push, và không gọi dịch vụ mạng nào.
