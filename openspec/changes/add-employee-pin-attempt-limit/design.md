# Thiết kế giới hạn số lần nhập sai PIN

Viết ngày 20/12/2026. Hiện trạng đối chiếu ở `main@62a8937c5f14f0e3c2bb42defe652aec8df26cd2`; mọi dòng mã dẫn dưới đây là hiện trạng tại commit đó. Phần "Phương án" là thiết kế đề xuất, chưa có code. Quyết định nghiệp vụ lấy từ DEC-PIN-01 đến DEC-PIN-13 trong [proposal](proposal.md). Linh đã chốt Q-PINL-16 (DEC-PIN-10), Q-PINL-17 (DEC-PIN-11) và bảy điểm của PINL-T00 (DEC-PIN-12, DEC-PIN-13) ngày 20/12/2026.

## Đối chiếu với main

| Điểm vào hoặc hành vi trên main | Phương án |
|---|---|
| [owner-provisioning-suspension.sql dòng 118–142](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/candidate/owner-provisioning-suspension.sql#L118-L142): bản có hiệu lực của `public.permission_start_session`, theo thứ tự áp ở [owner-provisioning-bundle.mjs dòng 6–8](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/scripts/owner-provisioning-bundle.mjs#L6-L8). Kiểm định dạng PIN trước khi khóa (dòng 123), lấy `permission_identity_lock` (dòng 124), kiểm quán (dòng 125), so PIN và trả `INVALID_PIN` bằng `return` (dòng 127). Hàm không có khối `exception`. | Thay bằng `create or replace` trong file ứng viên mới. Giữ nguyên thứ tự hiện có, chèn bước kiểm chặn và bước đếm sau khi tra nhân viên. Mọi nhánh mới trả bằng `return`. |
| [permission-identity.sql dòng 146–156](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/candidate/permission-identity.sql#L146-L156) và [dòng 129–134](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/candidate/permission-identity.sql#L129-L134): `permission_identity_lock` gọi `permission_store_mutex`, lấy `pg_advisory_xact_lock` loại độc quyền theo quán. | Mọi lời gọi đăng nhập và đổi PIN của một quán đã chạy lần lượt dưới khóa này. Đếm đồng thời đúng nhờ khóa này. Bước tăng là một câu `insert … on conflict … do update`, nên hai lần sai đầu tiên cùng lúc không gây `unique_violation` ngay cả khi sau này khóa quán đổi; tính đúng của số đếm vẫn dựa vào khóa quán. |
| [permission-identity.sql dòng 264–309](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/candidate/permission-identity.sql#L264-L309): `private.permission_pin_change` dùng chung cho tự đổi PIN (`self_pin`) và khôi phục chủ quán (`owner_recovery`). Tìm kết quả đã lưu của `requestId` (dòng 270–277), kiểm `expectedRevision` (dòng 278), so PIN hiện tại (dòng 279), ghi audit và kết quả cho mọi nhánh (dòng 304–307). Khôi phục luôn `applied` và luôn tăng `permission_revision` (dòng 285–293). | Thay bằng `create or replace`. Chèn bước kiểm chặn ngay trước dòng 279, đếm khi sai, đưa về 0 khi đúng; khôi phục chủ quán luôn đưa về 0. Nhánh đang bị chặn trả ngay, không ghi audit và không lưu kết quả. |
| [permission-identity.sql dòng 405–419](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/candidate/permission-identity.sql#L405-L419): `permission_change_own_pin` khóa, kiểm phiên bằng `permission_current_employee(false)`, chỉ cho chủ quán (dòng 413), kiểm cấu trúc, rồi gọi `permission_pin_change`. Khối `exception when others` (dòng 418–419) chỉ bắt lỗi raise. | Không sửa. Nhánh mới trong `permission_pin_change` trả bằng `return`, nên không đi vào khối `exception` và lần đếm không bị rollback. |
| [permission-identity.sql dòng 109–127](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/candidate/permission-identity.sql#L109-L127) và bản thay ở [owner-provisioning-suspension.sql dòng 59–80](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/candidate/owner-provisioning-suspension.sql#L59-L80): `private.permission_failure` luôn đặt `details = null`. | Không sửa. Thêm hàm riêng dựng phản hồi có `details` cho `INVALID_PIN` và `EMPLOYEE_PIN_LOCKED`. |
| [permission-administration.sql dòng 184–186](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/candidate/permission-administration.sql#L184-L186): đặt lại PIN trong quản trị chỉ `update passcode_hash` khi PIN mới khác PIN hiện tại; trùng thì `noop`. | Không sửa hàm. Trigger trên `passcode_hash` đưa số lần sai về 0 khi có `update` thật; từ DEC-PIN-14, không gỡ chặn đang hiệu lực của nhân viên khác chủ quán. |
| [owner-forgot-pin.sql dòng 168, 201–209](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/candidate/owner-forgot-pin.sql#L168-L209): Quên PIN lấy cùng khóa định danh, từ chối PIN trùng, rồi `update passcode_hash`. | Không sửa. Trigger gỡ chặn. |
| [owner-provisioning-suspension.sql dòng 199–212](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/candidate/owner-provisioning-suspension.sql#L199-L212): hoàn tất đổi PIN bắt buộc từ chối PIN trùng rồi `update passcode_hash`. | Không sửa. Trigger gỡ chặn theo DEC-PIN-10. Phương án không chọn ở mục "Phương án không gỡ ở lối đổi PIN bắt buộc". |
| [permission-identity.sql dòng 220–225](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/candidate/permission-identity.sql#L220-L225) và [owner-provisioning-suspension.sql dòng 109–116](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/candidate/owner-provisioning-suspension.sql#L109-L116): `permission_list_roster` chỉ trả `id`, `name`. | Không sửa (DEC-PIN-04 câu 10). |
| [014_write_identity_and_ledger.sql dòng 9–10](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/migrations/014_write_identity_and_ledger.sql#L9-L10): `private.write_clock()`, được harness test thay để tiêm giờ. [Dòng 169](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/migrations/014_write_identity_and_ledger.sql#L169): khóa ngoại ghép `(store_id, employee_id)` tới `public.employees(store_id, id)`. | Dùng `write_clock()` cho mọi phép so giờ chặn. Dùng cùng khóa ngoại ghép. |
| [014 dòng 211–218](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/migrations/014_write_identity_and_ledger.sql#L211-L218), [016 dòng 269–278](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/migrations/016_activate_write_protocol.sql#L269-L278), [011 dòng 45–65](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/migrations/011_void_paid_order.sql#L45-L65): `start_employee_session` so PIN không giới hạn, được cấp cho `anon` và `authenticated`; `verify_employee_pin` so PIN. Gói kích hoạt quyền thu quyền ([permission-administration.sql dòng 315–321](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/candidate/permission-administration.sql#L315-L321)) và xóa `verify_employee_pin` ([permission-activation-steps.mjs dòng 41–46](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/scripts/permission-activation-steps.mjs#L41-L46)). | File ứng viên từ chối áp khi hai hàm này còn gọi được (PINL-R8). Kiểm staging chỉ đọc ngày 20/12/2026 (PINL-T02): gói kích hoạt đã áp, `verify_employee_pin` không còn, `start_employee_session` không gọi được bởi `anon` và `authenticated`. Hai lối so PIN duy nhất client gọi được là `permission_start_session` và `permission_change_own_pin`, nên bộ đếm chỉ cần gắn vào `public.permission_start_session` và `private.permission_pin_change` (hàm mà `permission_change_own_pin` gọi). Khối kiểm vẫn giữ để chặn database đích khác hoặc staging bị đổi quyền sau ngày kiểm. |
| [PasscodeScreen.tsx dòng 59–92, 209, 211–228](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/app/screens/PasscodeScreen.tsx#L59-L228): chỉ gửi khi online và PIN đủ 6 số; chỉ có câu riêng cho `INVALID_PIN` và `AUTH_REQUIRED`; dòng lỗi ở dòng 209 chưa có `data-testid`; phím xóa chỉ có `aria-label="Xoá ký tự"`. | Thêm trạng thái chặn theo nhân viên, câu P1–P4, đếm ngược, khóa bàn phím. Thêm `data-testid` mới ở mục Giao diện. |
| [permissionIdentityRepo.ts dòng 16–25, 35–41, 107–116](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/adapters/supabase/permissionIdentityRepo.ts#L16-L116): `call` chỉ giữ mã và câu, bỏ mọi phần khác của phản hồi lỗi để không giữ dữ liệu nhạy cảm (dòng 21). `changeOwnPin` đổi câu của `INVALID_PIN` thành "PIN hiện tại không đúng." (dòng 114). | Với `INVALID_PIN` và `EMPLOYEE_PIN_LOCKED`, adapter đọc `error.details`, kiểm từng trường bằng hàm thuần ở `core`, dựng một object mới chỉ gồm các trường đã kiểm và gắn vào `AppError.cause`. Không giữ object phản hồi gốc. |
| [appError.ts dòng 22–31](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/core/appError.ts#L22-L31) và [permissionErrors.ts dòng 30–31](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/core/permissionErrors.ts#L30-L31): chi tiết lỗi đi qua tham số thứ ba `cause`, như `fieldErrors` ([EmployeesDrawer.tsx dòng 138–149](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/app/drawers/admin/EmployeesDrawer.tsx#L138-L149)). | Dùng cùng quy ước `cause`; không đổi chữ ký `AppError`. |
| [errors.ts dòng 6–10, 56–60](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/adapters/supabase/errors.ts#L6-L60): `mapSupabaseError` tìm mã đã biết bằng cách tìm chuỗi con. | Mã mới `EMPLOYEE_PIN_LOCKED` không chứa mã nào đã có và không nằm trong mã nào đã có; test ở TC-PINL-21 khóa điều này. |
| [permissionIdentityRepo.ts (mock) dòng 99–101, 145–157, 283, 355–367](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/adapters/mock/permissionIdentityRepo.ts#L99-L367): PIN mock lưu trong `credentials(state).pins`; ba chỗ ghi PIN; `state.now()` là đồng hồ tiêm được. | Thêm trạng thái đếm vào cùng kho riêng; mọi chỗ ghi PIN đi qua một hàm gỡ chặn khi PIN đổi. |
| [EmployeeDetailPane.tsx dòng 216–265](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/app/drawers/admin/EmployeeDetailPane.tsx#L216-L265) và [EmployeesDrawer.tsx dòng 219–262](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/app/drawers/admin/EmployeesDrawer.tsx#L219-L262): ba ô PIN nhận mọi ký tự; lỗi tự đổi PIN hiện bằng `toast.error(toToastError(error))`. | Lọc giá trị ô bằng hàm thuần (PINL-R10). Câu báo tự đổi PIN theo UC-PINL-03 (DEC-PIN-11). |
| [store-pairing-code.sql](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/candidate/store-pairing-code.sql) và [qr-pairing-sql.yml](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/.github/workflows/qr-pairing-sql.yml): change QR thêm một file ứng viên riêng và chạy hợp đồng SQL trên PostgreSQL 16 trong CI. | Làm theo cùng mẫu: file ứng viên riêng, file gỡ riêng, test hợp đồng và workflow riêng. |

## Ranh giới Ports and Adapters

| Tầng | Thành phần | Ràng buộc |
|---|---|---|
| `src/domain` | `permissions.ts`: thêm `"EMPLOYEE_PIN_LOCKED"` vào `PermissionErrorCode`; kiểu `PinAttemptDetails = { failedAttempts: number; remainingAttempts: number }` và `PinLockoutDetails = { lockedUntil: string; retryAfterSeconds: number; storeTimezone: string }` | Chỉ kiểu, không logic |
| `src/core` | `pinAttemptLimit.ts`, hàm thuần: hằng số `PIN_ATTEMPT_LIMIT = 10`, `PIN_WARNING_FROM = 6`, `PIN_LOCK_SECONDS = 600`; `parsePinAttemptDetails(value): PinAttemptDetails \| null`; `parsePinLockoutDetails(value): PinLockoutDetails \| null`, nhận `lockedUntil` dạng ISO 8601 có offset (`Z` hoặc `±HH:MM`) với 0–6 chữ số thập phân của giây, không kiểm bằng ví dụ cố định; `passcodePinErrorMessage(code, details, employeeName)` trả P1–P4; `selfPinErrorMessage(code, details)` trả câu của UC-PINL-03; `formatLockoutTime(lockedUntil, timeZone)` trả `HH:MM`, múi giờ không hợp lệ thì dùng `Asia/Saigon`; `formatCountdown(seconds)` trả `m:ss`; `pinInputValue(raw)` trả `raw.replace(/[^0-9]/g, "").slice(0, 6)`. `permissionErrors.ts`: câu mặc định của mã mới | Không import React, Supabase hay `performance`. Có unit test |
| `src/ports` | Không đổi chữ ký. `IPermissionSessionRepo.startSession` và `changeOwnPin` ([permissions.ts dòng 18–24](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/ports/permissions.ts#L18-L24)) được ghi rõ trong chú thích: lỗi `INVALID_PIN` có thể mang `cause: PinAttemptDetails`, lỗi `EMPLOYEE_PIN_LOCKED` có thể mang `cause: PinLockoutDetails` | Không thêm cờ hay phụ thuộc |
| `src/adapters/supabase` | `permissionIdentityRepo.ts`: hàm `pinError(data)` dùng cho `startSession` và `changeOwnPin`. Đọc `data.error.code` và `data.error.details`, gọi parser ở `core`, ném `AppError(code, message, details ?? undefined)`. `changeOwnPin` giữ `cause` khi đổi câu ở dòng 114 | Không giữ object phản hồi, header hay token trong lỗi |
| `src/adapters/mock` | `permissionIdentityRepo.ts`: kho đếm theo nhân viên trong `IdentityPrivateState`, cùng quy tắc với server, dùng `state.now()`. `mockPermissionSetPin` và hai chỗ ghi PIN trực tiếp đi qua hàm `mockPermissionWritePin(state, id, pin, { forceClear })`, xóa trạng thái đếm khi giá trị đổi (từ DEC-PIN-14: chỉ khi chưa bị chặn hoặc nhân viên là chủ quán, giống trigger) hoặc khi `forceClear` (khôi phục chủ quán). Quên PIN mock ([ownerRecoveryFixture.ts dòng 102](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/adapters/mock/ownerRecoveryFixture.ts#L102)) cũng đi qua hàm này. `mockPermissionReplaceCredentials` (dòng 103–113, thay toàn bộ PIN khi dựng lại dữ liệu mẫu) xóa toàn bộ trạng thái đếm. `startSession` đếm theo kết quả so PIN cuối cùng, kể cả khi PIN chủ quán được kiểm qua `checkOwnerPin` của bản xem thử (dòng 152–153) | Cho phép test đủ 10 lần, hết chặn, gỡ chặn mà không chờ thật |
| `src/app` | `screens/PasscodeScreen.tsx`; `pinLockoutStore.ts` (Zustand không `persist`); `drawers/admin/EmployeeDetailPane.tsx`; `drawers/admin/EmployeesDrawer.tsx` | Trạng thái chặn chỉ trong bộ nhớ trang |

Test ranh giới kiến trúc hiện có ([architectureBoundaries.test.ts dòng 121](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/architectureBoundaries.test.ts#L121)) phải tiếp tục đạt.

## Dữ liệu và SQL

### File

| File | Vai trò |
|---|---|
| `supabase/candidate/employee-pin-attempt-limit.sql` | Áp: khối kiểm, bảng, hàm phụ, trigger, thay hai hàm, quyền |
| `supabase/candidate/employee-pin-attempt-limit-rollback.sql` | Gỡ: khối kiểm, trả hai hàm về thân cũ, bỏ trigger, hàm phụ, bảng |
| `supabase/candidate/employee-pin-lock-holds.sql` | Áp bổ sung theo DEC-PIN-14: khối kiểm, thay thân hàm trigger `private.employee_pin_attempts_reset()` |
| `supabase/candidate/employee-pin-lock-holds-rollback.sql` | Gỡ phần bổ sung: khối kiểm, trả thân hàm trigger về bản của `employee-pin-attempt-limit.sql` |
| `tests/contracts/employeePinAttemptLimit.local.test.mjs` | Test hợp đồng trên PostgreSQL thật, cùng cách dựng của [storePairingCode.local.test.mjs](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/tests/contracts/storePairingCode.local.test.mjs) |
| `.github/workflows/pin-attempt-limit-sql.yml` | Chạy test hợp đồng trên PostgreSQL 16 trong CI, kể cả ca nhiều kết nối đồng thời |

Thứ tự áp: sau gói `owner-provisioning` và `owner-forgot-pin.sql`. File không phụ thuộc `store-pairing-code.sql`. Đây là SQL ứng viên, không phải migration; áp lên đích là bước riêng ở PINL-T10.

### Bảng

```sql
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
```

- Không có dòng nghĩa là số lần sai bằng 0. Đưa về 0 là xóa dòng, nên bảng chỉ có nhân viên đang có lần sai.
- `failed_count = 10` chỉ đi cùng `locked_until`. Khi chặn hết hạn, dòng được xóa ở lần đọc kế tiếp (xóa lười); dòng hết hạn còn nằm trong bảng không làm đổi hành vi.
- Bảng không có PIN, giá trị băm hay token. RLS bật và không có policy; không role client nào có quyền trên bảng.
- Không có Realtime: bảng không nằm trong publication nào, không ghi `store_change_signals`.

### Hàm phụ

Mọi hàm phụ nằm trong schema `private`, `set search_path = pg_catalog`, chỉ được gọi từ hai hàm bị thay và trigger; thu mọi quyền `execute` của `public`, `anon`, `authenticated`, `service_role`.

| Hàm | Việc |
|---|---|
| `private.pin_attempt_current(sid uuid, eid uuid, now_at timestamptz) returns private.employee_pin_attempts` | Đọc dòng `for update`. Nếu `locked_until <= now_at` thì xóa dòng và trả `null`. |
| `private.pin_attempt_failed(sid uuid, eid uuid, now_at timestamptz, ctx text) returns jsonb` | Một câu `insert into private.employee_pin_attempts … values (sid, eid, 1, null, now_at) on conflict (store_id, employee_id) do update set failed_count = employee_pin_attempts.failed_count + 1, locked_until = case when employee_pin_attempts.failed_count + 1 = 10 then now_at + interval '600 seconds' end, updated_at = now_at returning failed_count, locked_until`, để ràng buộc check thấy `failed_count = 10` và `locked_until` trong cùng câu lệnh. Nếu đạt 10 thì trả `private.pin_locked_failure(...)`; nếu chưa thì trả `private.pin_invalid_failure(n, ctx)`. |
| `private.pin_attempt_clear(sid uuid, eid uuid) returns void` | Xóa dòng. |
| `private.pin_invalid_failure(n integer, ctx text) returns jsonb` | Như `private.permission_failure('INVALID_PIN', ctx)` nhưng `details = {"failedAttempts": n, "remainingAttempts": 10 − n}`. |
| `private.pin_locked_failure(sid uuid, locked_until timestamptz, now_at timestamptz) returns jsonb` | Phản hồi `EMPLOYEE_PIN_LOCKED` với `details` ở mục Hợp đồng phản hồi; `storeTimezone` đọc từ `public.store_settings.timezone` của quán, rỗng thì `Asia/Saigon`. |
| `private.employee_pin_attempts_reset() returns trigger` | `security definer`. Xóa dòng của `new.store_id`, `new.id`. Từ DEC-PIN-14 chỉ xóa khi dòng chưa bị chặn hoặc nhân viên là chủ quán (mục "Giữ chặn khi đặt lại PIN trong quản trị"). |

```sql
create trigger employees_pin_attempts_reset
after update of passcode_hash on public.employees
for each row when (old.passcode_hash is distinct from new.passcode_hash)
execute function private.employee_pin_attempts_reset();
```

### `public.permission_start_session` sau khi thay

Giữ nguyên thân của bản ở owner-provisioning-suspension.sql dòng 118–142, chỉ thêm các dòng đánh dấu `-- PINL`:

```sql
 if auth.uid() is null then return private.permission_failure('AUTH_REQUIRED'); end if;
 if p_pin is null or p_pin !~ '^[0-9]{6}$' then return private.permission_failure('INVALID_PIN'); end if;
 perform private.permission_identity_lock(auth.uid(),p_employee_id,false);
 if not private.owner_store_active(auth.uid()) then return private.permission_failure('STORE_SUSPENDED'); end if;
 select * into e from public.employees where store_id=auth.uid() and id=p_employee_id;
 if e.id is null or not e.is_active then return private.permission_failure('INVALID_PIN'); end if;        -- PINL: tách khỏi phép so PIN
 now_at:=private.write_clock();                                                                          -- PINL
 a:=private.pin_attempt_current(auth.uid(),e.id,now_at);                                                 -- PINL
 if a.locked_until is not null then return private.pin_locked_failure(auth.uid(),a.locked_until,now_at); end if; -- PINL
 if e.passcode_hash<>extensions.crypt(p_pin,e.passcode_hash) then
  return private.pin_attempt_failed(auth.uid(),e.id,now_at,null);                                        -- PINL
 end if;
 perform private.pin_attempt_clear(auth.uid(),e.id);                                                     -- PINL
 -- phần còn lại giữ nguyên từ dòng 128: kiểm vai trò, cờ đổi PIN, tạo phiên
```

`issued` của phiên vẫn lấy `private.write_clock()` như dòng 132. Thứ tự này giữ nguyên mọi mã lỗi hiện có cho các nhánh không so PIN, và đặt bước kiểm chặn sau khóa định danh, trong cùng transaction với bước so PIN.

### `private.permission_pin_change` sau khi thay

Giữ nguyên thân ở permission-identity.sql dòng 264–309, thêm:

```sql
 -- đầu thân hàm, vô điều kiện:
 now_at:=private.write_clock();
 -- sau dòng 278 (kiểm expectedRevision), trước dòng 279 (so PIN hiện tại):
 if why is null and kind='self_pin' then
  a:=private.pin_attempt_current(sid,e.id,now_at);
  if a.locked_until is not null then return private.pin_locked_failure(sid,a.locked_until,now_at); end if; -- không audit, không lưu kết quả
 end if;
 -- dòng 279 giữ nguyên
 -- dòng 282, nhánh bị từ chối:
 if why='INVALID_PIN' and kind='self_pin' then result:=private.pin_attempt_failed(sid,e.id,now_at,'self_pin');
 elsif why is not null then result:=private.permission_failure(why,kind); end if;
 -- nhánh không bị từ chối, sau khi ghi PIN hoặc noop:
 if kind in ('self_pin','owner_recovery') then perform private.pin_attempt_clear(sid,e.id); end if;
```

- Audit của lần sai thứ 10 vẫn ghi `outcome = 'denied'`, `reason = 'INVALID_PIN'` như mọi lần sai khác; kết quả lưu theo `requestId` là phản hồi `EMPLOYEE_PIN_LOCKED`. Không thêm loại audit nào cho việc bị chặn, vì nhật ký khi bị chặn nằm ngoài phạm vi (DEC-PIN-06).
- Gửi lại cùng `requestId` trả kết quả đã lưu ở dòng 273–276, trước mọi bước đếm. Nếu kết quả đã lưu là `EMPLOYEE_PIN_LOCKED`, `details` là giá trị lúc lưu; giao diện không tự gửi lại nên chấp nhận giới hạn này (mục Rủi ro).
- Khôi phục chủ quán gọi `pin_attempt_clear` cả khi PIN mới trùng PIN cũ (DEC-PIN-05). Khi PIN đổi, trigger cũng xóa dòng; xóa hai lần không lỗi.

### Phương án không gỡ ở lối đổi PIN bắt buộc

Linh chọn gỡ chặn ở lối này (DEC-PIN-10), nên trigger áp cho cả `permission_complete_required_pin_change` và không có điều kiện riêng. Mục này giữ phương án không chọn để đối chiếu. Nếu không gỡ chặn ở lối này, trigger đổi điều kiện thành `when (old.passcode_hash is distinct from new.passcode_hash and not (old.pin_change_required and not new.pin_change_required and old.role = 'owner'))`. Điều kiện này cũng bỏ qua Quên PIN khi chủ quán đang có cờ đổi PIN bắt buộc, nên Quên PIN phải gọi `pin_attempt_clear` riêng bằng cách thay `owner_verify_pin_reset_otp`. Vì làm thiết kế phức tạp hơn, AI khuyến nghị gỡ. Linh chọn gỡ, lý do nguyên văn: "vì code đã có sẵn rồi, giảm thời gian làm" (DEC-PIN-10).

### Giữ chặn khi đặt lại PIN trong quản trị (DEC-PIN-14)

Thêm ngày 20/12/2026, sau khi `employee-pin-attempt-limit.sql` đã áp lên staging. Phần này nằm ở một cặp file ứng viên mới, không sửa file đã áp, theo cùng lý do ở mục "Phương án đã cân nhắc" (file đã áp không tạo được bước áp riêng).

Thân hàm trigger mới:

```sql
create or replace function private.employee_pin_attempts_reset() returns trigger
language plpgsql volatile security definer set search_path=pg_catalog as $$
begin
 delete from private.employee_pin_attempts
 where store_id=new.store_id and employee_id=new.id
   and (locked_until is null or new.role='owner'); -- DEC-PIN-14
 return null;
end $$;
```

- Định nghĩa trigger `employees_pin_attempts_reset` giữ nguyên (`after update of passcode_hash … when (old.passcode_hash is distinct from new.passcode_hash)`). `create or replace` giữ owner, `security definer` và quyền đã thu của hàm; file áp vẫn chạy lại câu `revoke all on function private.employee_pin_attempts_reset() from public, anon, authenticated, service_role`.
- Kết quả theo lối ghi PIN:

| Lối | Nhân viên | Chưa bị chặn (1–9 lần sai) | Đang bị chặn |
|---|---|---|---|
| `permission_admin_reset_pin`, `applied` | Khác chủ quán | Xóa dòng, số lần sai về 0 | Giữ dòng, giữ giờ hết chặn |
| `owner_verify_pin_reset_otp` | Chủ quán | Xóa dòng | Xóa dòng, gỡ chặn |
| `permission_complete_required_pin_change` | Chủ quán | Xóa dòng | Xóa dòng, gỡ chặn |
| `private.permission_recover_owner`, `applied` | Chủ quán | Xóa dòng (`pin_attempt_clear`, như trước) | Xóa dòng, gỡ chặn (như trước) |

- Dòng có `locked_until` đã qua giờ hết chặn nhưng chưa bị xóa lười được giữ lại khi đặt PIN mới; lần đăng nhập kế tiếp `pin_attempt_current` xóa dòng đó như hiện nay, nên kết quả vẫn là số lần sai bằng 0.
- Quản lý không ghi được PIN của chủ quán (`OWNER_PROTECTED`, TC-PINL-15 (e)), nên điều kiện `new.role='owner'` chỉ áp cho các lối do chủ quán hoặc người vận hành làm.
- Khối kiểm đầu file áp: bảng `private.employee_pin_attempts` đã có, nếu không thì `raise exception 'PINL_NOT_APPLIED'`; MD5 `prosrc` của `private.employee_pin_attempts_reset()` bằng `7f68bcc77b7c8dc471f294a1bf3aca15` (thân hàm trong `employee-pin-attempt-limit.sql` ở `main@54df680`, dòng LF), nếu không thì `raise exception 'PINL_LOCK_HOLDS_DRIFT'`. Áp lần hai bị từ chối vì MD5 đã đổi.
- Khối kiểm đầu file gỡ: MD5 `prosrc` bằng giá trị sau khi áp, `fbd7c851cd72063175085dcc965035fb` (thân hàm trong `employee-pin-lock-holds.sql` ở `main@10aa5c8`, dòng LF), nếu không thì `raise exception 'PINL_LOCK_HOLDS_NOT_APPLIED'`; file gỡ trả thân hàm về bản cũ, MD5 về `7f68bcc77b7c8dc471f294a1bf3aca15`. Khi gỡ cả hai file, chạy file gỡ này trước `employee-pin-attempt-limit-rollback.sql`.
- Cả hai file chạy trong một transaction, có `set local lock_timeout = '5s'` ngay sau `begin`.
- Kiểm sau khi áp: MD5 thân hàm trigger bằng giá trị sau khi áp; trigger `employees_pin_attempts_reset` vẫn bật; hàm trigger vẫn `security definer` và các role `anon`, `authenticated`, `service_role` không có quyền `execute`; MD5 hai hàm `permission_start_session`, `private.permission_pin_change` vẫn bằng `fe862808d9b2ffd6203577847e2db760` và `f718314cadf25f11648278c14137e6b9`.
- Màn nhập PIN không đổi. Máy đã thấy chặn giữ trạng thái chặn trong bộ nhớ trang tới hết đếm ngược, nay khớp với server.

### Khối kiểm đầu file

```sql
do $$ begin
 if to_regclass('private.employee_pin_attempts') is not null then raise exception 'PINL_ALREADY_APPLIED'; end if;
 if exists (select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
            where n.nspname='public' and p.proname in ('start_employee_session','verify_employee_pin','reset_employee_pin','seed_employee')
              and (has_function_privilege('anon',p.oid,'execute') or has_function_privilege('authenticated',p.oid,'execute')))
 then raise exception 'PINL_LEGACY_PIN_PATH_OPEN'; end if;
 if md5((select prosrc from pg_proc where oid='public.permission_start_session(uuid,text)'::regprocedure)) <> '<md5 thân bản suspension>'
 then raise exception 'PINL_BASE_FUNCTION_DRIFT: public.permission_start_session'; end if;
 if md5((select prosrc from pg_proc where oid='private.permission_pin_change(uuid,public.employees,jsonb,text,text,text,text)'::regprocedure)) <> '<md5 thân bản identity>'
 then raise exception 'PINL_BASE_FUNCTION_DRIFT: private.permission_pin_change'; end if;
end $$;
```

- Kiểm quyền bằng `has_function_privilege` gồm cả quyền nhận qua `public`.
- Bốn hàm cũ bị kiểm chia hai nhóm. `start_employee_session` và `verify_employee_pin` so PIN ngoài bộ đếm. `reset_employee_pin` và `seed_employee` ([014 dòng 280–303](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/migrations/014_write_identity_and_ledger.sql#L280-L303)) luôn băm lại PIN với muối mới, kể cả PIN trùng PIN cũ, nên trigger sẽ gỡ chặn mà PIN không đổi. Gói kích hoạt thu quyền cả bốn hàm ([permission-administration.sql dòng 315–321](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/candidate/permission-administration.sql#L315-L321)). `update_employee` và `create_employee` cũ không ghi `passcode_hash` của nhân viên đã có, nên không thuộc danh sách.
- Dấu vân tay là MD5 của `prosrc`, tức đúng phần thân nằm giữa hai dấu `$$` của file ứng viên. PINL-T04d tính hai giá trị từ file ở `main` và ghi vào file; test hợp đồng tính lại từ file ứng viên và so, để file áp không lệch với ứng viên trong repo.
- File gỡ có khối kiểm tương ứng: báo `PINL_NOT_APPLIED` khi bảng chưa có, và `PINL_BASE_FUNCTION_DRIFT` khi thân hai hàm đang có khác dấu vân tay của bản đã thay. Sau khi gỡ, MD5 của hai thân bằng đúng hai giá trị ở khối kiểm của file áp.
- Cả hai file chạy trong một transaction (`begin; … commit;`), lỗi ở bất kỳ câu nào làm database giữ nguyên.

### Kiểm sau khi áp

Truy vấn chỉ đọc, người vận hành chạy sau PINL-T10 và ghi kết quả:
1. `to_regclass('private.employee_pin_attempts')` khác `null`; `select count(*) from private.employee_pin_attempts` trả 0 ngay sau áp.
2. `has_table_privilege(r, 'private.employee_pin_attempts', 'select')` và `'insert'`, `'update'`, `'delete'` đều `false` với `r` là `anon`, `authenticated`, `service_role`.
3. `has_function_privilege(r, 'public.permission_start_session(uuid,text)', 'execute')` là `true` với `authenticated`; với `anon` giữ như trước khi áp.
4. Trigger `employees_pin_attempts_reset` có trong `pg_trigger` và đang bật.
5. MD5 thân hai hàm bằng hai giá trị "sau khi thay" ghi trong design khi PINL-T04d xong.
6. Không ghi PIN, token, khóa hay URL staging chưa che vào biên bản.

## Hợp đồng phản hồi

Phản hồi lỗi giữ khuôn `{"ok": false, "error": {"code", "message", "details"}}` hiện có.

| Mã | `details` | Ràng buộc |
|---|---|---|
| `INVALID_PIN` ở nhánh đếm | `{"failedAttempts": n, "remainingAttempts": 10 − n}` | n số nguyên 1–9; hai trường cộng lại bằng 10; không có trường khác |
| `INVALID_PIN` ở nhánh không đếm | `null` | Như hiện nay |
| `EMPLOYEE_PIN_LOCKED` | `{"lockedUntil": t, "retryAfterSeconds": s, "storeTimezone": z}` | `t` là `to_jsonb(locked_until)` theo định dạng JSON của PostgreSQL: ISO 8601 có offset, phần giây có 0–6 chữ số thập phân vì `write_clock()` dùng `clock_timestamp()` ([014 dòng 9–10](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/migrations/014_write_identity_and_ledger.sql#L9-L10)), offset theo TimeZone của phiên database; ví dụ `"2026-12-21T08:20:00.123456+00:00"` hoặc `"2026-12-21T15:20:00+07:00"`; `s = ceil(extract(epoch from locked_until − now_at))`, số nguyên 1–600; `z` chuỗi 1–64 ký tự; không có trường khác |

`message` của `INVALID_PIN` giữ như hiện nay. `message` của `EMPLOYEE_PIN_LOCKED` là "Đăng nhập bằng PIN của nhân viên này đang tạm bị chặn."; giao diện không hiện `message` của server mà dùng câu ở usecases.md.

Adapter chấp nhận `details` khi đúng tuyệt đối các ràng buộc trên. Sai một điểm thì bỏ cả `details`, giữ mã lỗi.

## Giao diện

### Màn nhập PIN

- `pinLockoutStore` giữ `Map<string, { deadline: number; lockedUntil: string; storeTimezone: string }>` với khóa `<storeId>:<employeeId>`, `deadline = performance.now() + retryAfterSeconds × 1000`. Store không dùng `persist`; mất khi tải lại trang. Gỡ ghép thiết bị thì xóa hết.
- Khi nhân viên đang chọn có mục chưa tới `deadline`: hiện `pin-lockout-message` (P3) và `pin-lockout-countdown`, ẩn `pin-error`; tắt `pin-0` … `pin-9`, `pin-backspace`, `unlock-button`; `verifyPin` trả về ngay nếu nhân viên đang bị chặn.
- Một `setInterval` 1 giây chạy khi nhân viên đang chọn bị chặn, tính số giây còn lại `ceil((deadline − performance.now()) / 1000)`; về 0 thì xóa mục, ẩn câu báo, bật bàn phím. Dừng `setInterval` khi đổi nhân viên hoặc rời màn.
- `onReset` của `ForgotOwnerPinDialog` ([PasscodeScreen.tsx dòng 248](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/app/screens/PasscodeScreen.tsx#L248)) xóa mục của chủ quán.
- `onError` ([dòng 78–90](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/app/screens/PasscodeScreen.tsx#L78-L90)) dùng `passcodePinErrorMessage`. Với `EMPLOYEE_PIN_LOCKED` có `details` hợp lệ thì thêm mục vào store; không rung khung PIN.

`data-testid` mới, hiện chưa có trên `main@62a8937`:

| `data-testid` | Phần tử |
|---|---|
| `pin-error` | Dòng lỗi đang có ở dòng 209 |
| `pin-backspace` | Phím xóa ở dòng 217 |
| `pin-lockout-message` | Câu P3 |
| `pin-lockout-countdown` | Dòng "Còn m:ss" |

`data-testid` có sẵn được dùng: `passcode-screen`, `employee-{id}`, `pin-0` … `pin-9`, `unlock-button`, `forgot-owner-pin`.

### Quản lý nhân viên

- Ba `onChange` ở EmployeeDetailPane dòng 227–229, 245–247, 261–263 gọi `pinInputValue(e.target.value)` trước khi ghi vào biểu mẫu. Không thêm `maxLength` (lý do ở spec PINL-R10).
- `catch` ở EmployeesDrawer dòng 258–262: nếu đang tự đổi PIN của chủ quán và lỗi là `INVALID_PIN` hoặc `EMPLOYEE_PIN_LOCKED` thì `toast.error(selfPinErrorMessage(...))`; các lỗi khác giữ `toToastError`. Câu chữ theo DEC-PIN-11.

## Mã lỗi mới

| Mã | Loại | Nơi trả | Câu mặc định | Câu trên giao diện |
|---|---|---|---|---|
| `EMPLOYEE_PIN_LOCKED` | `AppErrorCode` mới, thêm vào `PermissionErrorCode` và `permissionErrorMessages` ([permissionErrors.ts](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/core/permissionErrors.ts)) để bảng `UI_ERROR_BY_CODE` ở `src/features/integration/uiError.ts` có mục cho mã mới | `permission_start_session`, `permission_change_own_pin` | "Đăng nhập bằng PIN của nhân viên này đang tạm bị chặn." | P3, P4 ở màn PIN; câu tự đổi PIN ở UC-PINL-03 |
| `PINL_LEGACY_PIN_PATH_OPEN` | Mã lỗi vận hành, chỉ là thông điệp `raise exception` của file SQL, không phải `AppErrorCode` | Khối kiểm file áp | — | Không hiện trên app |
| `PINL_BASE_FUNCTION_DRIFT` | Như trên | Khối kiểm file áp và file gỡ | — | Không hiện trên app |
| `PINL_ALREADY_APPLIED` | Như trên | Khối kiểm file áp | — | Không hiện trên app |
| `PINL_NOT_APPLIED` | Như trên | Khối kiểm file gỡ | — | Không hiện trên app |

`INVALID_PIN` là mã có sẵn; change này chỉ thêm `details`.

Mã có sẵn mà use case dẫn tới nhưng không thuộc `AppErrorCode`: `A_OTP_INVALID`, `A_OTP_EXPIRED`, `A_OTP_ATTEMPTS_EXCEEDED` là mã của port Quên PIN ([ownerRecovery.ts dòng 7](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/ports/ownerRecovery.ts#L7)). Change này không đổi các mã đó.

## Ảnh hưởng tới RLS, migration và realtime

- **RLS:** bảng mới bật RLS, không policy, thu mọi quyền. RLS các bảng hiện có không đổi.
- **Migration:** không thêm migration; thêm hai file ứng viên theo quy ước `supabase/candidate/`. Không đổi `public.employees`.
- **Realtime:** không đổi. Chặn không phát signal; máy khác chỉ biết khi nhập PIN (DEC-PIN-04 câu 10).

## Phát hành và tương thích

| Giao diện | Server | Hành vi |
|---|---|---|
| Cũ | Cũ | Như hiện nay |
| Mới | Cũ | `INVALID_PIN` không có `details` nên luôn P1; không có chặn. Đây là trạng thái sau PINL-T09, trước PINL-T10 |
| Mới | Mới | Đủ tính năng |
| Cũ (tab chưa tải lại) | Mới | `INVALID_PIN` vẫn hiện câu cũ; `EMPLOYEE_PIN_LOCKED` là mã lạ với bản cũ nên adapter cũ đổi thành `PERMISSION_UPDATE_UNAVAILABLE` và hiện "Chưa thể xác nhận thay đổi. Kiểm tra kết quả trước khi thử lại." Chặn vẫn có hiệu lực ở server. Phát hành giao diện trước làm khoảng này chỉ còn ở tab mở từ trước PINL-T09 |

Thứ tự: Quên PIN trên demo đã nghiệm thu (DEC-PIN-08 câu 14) → PINL-T09 phát hành giao diện → PINL-T10 áp SQL lên staging. Gỡ khẩn cấp: chạy file gỡ; giao diện mới không cần phát hành lại vì chạy đúng với server cũ.

## Phương án đã cân nhắc và lý do loại

| Phương án | Lý do loại |
|---|---|
| Lưu số đếm ở trình duyệt hoặc theo phiên quán | Xóa dữ liệu web hay ghép lại máy là gỡ được, trái DEC-PIN-01 |
| Thêm cột vào `public.employees` | Lộ qua các lối đọc nhân viên và bị các lối ghi nhân viên ghi đè (proposal, ràng buộc ngày 20/12/2026) |
| Raise exception khi PIN sai hoặc bị chặn | Transaction rollback làm mất lần tăng số đếm (proposal, ràng buộc ngày 07/12/2026) |
| Gỡ chặn bằng cách sửa từng hàm ghi PIN | Phải chép lại `permission_admin_execute` và `owner_verify_pin_reset_otp`, dễ lệch với bản gốc; lối ghi PIN mới sau này dễ quên. Trigger trên `passcode_hash` bắt mọi lần ghi PIN thật, chỉ cần thêm hai chỗ không đổi giá trị băm: khôi phục trùng PIN và tự đổi `noop` |
| Sửa thẳng các file ứng viên hiện có | Các file đó đã áp lên staging; sửa tại chỗ không tạo được bước áp riêng, không có khối kiểm và bản gỡ. File thay thế riêng theo mẫu `owner-provisioning-suspension.sql` thay hàm của `permission-identity.sql` |
| Màn chọn nhân viên nghe tín hiệu Realtime để xóa chặn trên máy khi quản lý đặt PIN mới | Phụ thuộc kết nối Realtime; máy mất kết nối vẫn khóa tới hết đếm ngược. Linh chọn giữ chặn ở server (DEC-PIN-14) |
| Bảng nhật ký từng lần sai, đếm trong cửa sổ thời gian | DEC-PIN-04 chọn không tự giảm theo thời gian; nhật ký khi bị chặn nằm ngoài phạm vi |
| Chỉ trả `lockedUntil`, máy tự tính giờ còn lại | Phụ thuộc giờ máy (DEC-PIN-06 chọn đếm theo số giây server trả) |
| Lấy múi giờ quán bằng cách đọc cài đặt quán | Cài đặt quán cần phiên nhân viên ([permission-read.sql dòng 311–320](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/candidate/permission-read.sql#L311-L320)); màn PIN chưa có phiên. Thêm vào `permission_list_roster` thì trái DEC-PIN-04 câu 10. Gửi kèm trong `details` chỉ lộ múi giờ cho máy đã ghép quán đó |
| Đặt `maxLength = 6` cho ô PIN | Trình duyệt cắt chuỗi dán trước khi lọc |
| Lưu kết quả `requestId` cho nhánh đang bị chặn | Gửi lại sau khi hết chặn sẽ nhận lỗi cũ dù yêu cầu chưa từng được xét |

## Rủi ro và giới hạn

- **Cố ý chặn người khác:** ai có máy đã ghép nhập sai 10 lần là chặn được một nhân viên 10 phút, kể cả chủ quán, và lặp lại được. Linh chấp nhận ở DEC-PIN-04 câu 1; chủ quán có Quên PIN (DEC-PIN-07). Từ DEC-PIN-14, nhân viên khác chủ quán bị cố ý chặn không có lối gỡ: đặt PIN mới không rút ngắn thời gian chặn, nên nhân viên đó phải chờ hết từng lượt 10 phút, hoặc dùng tài khoản nhân viên khác trong lúc chờ. Kẻ chặn vẫn phải có một máy đã ghép quán.
- **Tốc độ dò:** mỗi nhân viên còn khoảng 1.440 lượt mỗi ngày (DEC-PIN-03). Không giới hạn theo IP hay thiết bị (ngoài phạm vi).
- **Máy khác chưa biết chặn:** người dùng phải nhập đủ 6 số mới thấy (DEC-PIN-04 câu 10). Từ DEC-PIN-14, đặt PIN mới trong quản trị không gỡ chặn nhân viên khác chủ quán, nên máy đã khóa bàn phím và server cùng chặn tới một giờ.
- **Bản thay lệch bản gốc:** nếu sau này sửa `permission_start_session` ở `owner-provisioning-suspension.sql` hoặc `permission_pin_change` ở `permission-identity.sql`, file của change này phải sửa theo. Dấu vân tay trong khối kiểm và test hợp đồng phát hiện lệch.
- **Kết quả đã lưu của lần sai thứ 10 ở lối tự đổi PIN:** gửi lại đúng `requestId` đó trả `details` lúc lưu, có thể đã cũ. Chỉ xảy ra khi gọi thẳng RPC; server vẫn kiểm chặn ở mọi yêu cầu mới.
- **Lối cũ trước khi kích hoạt quyền:** staging đã áp gói kích hoạt quyền (PINL-T02, ngày 20/12/2026). Với database đích chưa kích hoạt, `start_employee_session` vẫn so PIN không giới hạn; file áp sẽ từ chối với `PINL_LEGACY_PIN_PATH_OPEN`, và cần Linh quyết định riêng. Hàm `reset_employee_pin` và `seed_employee` cũ nếu còn gọi được sẽ băm lại PIN với muối mới nên trigger gỡ chặn cả khi PIN không đổi; khối kiểm đầu file từ chối áp trong trường hợp này (PINL-R8).
- **Tab cũ sau khi áp SQL:** xem bảng tương thích.
- **Lộ thông tin qua `details`:** người có máy đã ghép đọc được số lần sai hiện tại của một nhân viên bằng một lần nhập sai (màn PIN vốn hiện cảnh báo, DEC-PIN-04). Nhân viên còn hoạt động nhưng vai trò bị tắt không có trong danh sách chọn ([owner-provisioning-suspension.sql dòng 115](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/candidate/owner-provisioning-suspension.sql#L115)) vẫn được đếm, nên gọi thẳng RPC với UUID của họ nhận `details`, khác UUID lạ (`details` null): biết được nhân viên đó tồn tại nếu đã biết UUID. AI đề xuất chấp nhận vì UUID ngẫu nhiên không đoán được và không đếm họ thì mở lối dò PIN không giới hạn cho đúng nhóm này; Linh xác nhận ở PINL-T00.
- **Giả định PostgREST commit sau RPC:** bộ đếm dựa vào việc transaction của RPC được commit. Nếu cấu hình `db-tx-end` của PostgREST cho phép header `Prefer: tx=rollback`, client nhận kết quả so PIN mà lần tăng bị rollback, tức dò không giới hạn. Repo không cấu hình `tx-end` (mặc định commit); TC-PINL-32 gửi một lời gọi có header này để kiểm trên staging. Giả định chỉ được kiểm ở PINL-T11, sau khi áp SQL; nếu sai thì từ PINL-T10 tới lúc phát hiện, giới hạn không có hiệu lực với người gửi header này, tức không tệ hơn hiện trạng chưa có giới hạn, và giao diện vẫn chạy đúng.
- **Hàm không bị thay:** dấu vân tay chỉ phủ hai hàm bị thay. Thiết kế còn dựa vào hành vi của `permission_change_own_pin` (khối `exception`), `permission_identity_lock`, `permission_store_mutex`, nhánh `noop` của quản trị đặt lại PIN và bước từ chối PIN trùng của Quên PIN; các điểm này được kiểm bằng test hợp đồng trên file ứng viên, không bằng khối kiểm. MD5 tính từ file trong repo có thể lệch với `prosrc` trên staging nếu file từng được áp qua công cụ đổi xuống dòng; khi đó khối kiểm từ chối áp (an toàn) và PINL-T10 dừng. PINL-T09 đọc chỉ đọc MD5 trên staging trước để phát hiện sớm.
- **Chi phí:** mỗi lần nhập thêm một lần đọc và một lần ghi trên khóa chính; bước so `crypt` giữ nguyên.
