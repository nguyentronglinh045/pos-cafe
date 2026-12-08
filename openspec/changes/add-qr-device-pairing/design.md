# Thiết kế ghép điện thoại bằng mã QR

Đối chiếu mã ở `main@29852a5ee910795e1203d6bbbf9c98214fa4d918` và docs `971a1ca` ngày 06/12/2026. Mọi dòng mã dưới đây là hiện trạng tại commit đó. Phần "Phương án" là thiết kế đề xuất, chưa có code.

## Đối chiếu với main

| Điểm vào hoặc hành vi trên main | Phương án |
|---|---|
| [authRepo.ts dòng 21–36](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/adapters/supabase/authRepo.ts#L21-L36): ghép bằng `signInWithPassword(store{N}@store.pos.local, secret)`, rồi kiểm `storeNo` của phiên. | Giữ nguyên. Luồng QR dùng `verifyOtp({ type, token_hash })`, sau đó dùng lại đúng bước kiểm `getStoreSession()` và `storeNo` ([dòng 69–90](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/adapters/supabase/authRepo.ts#L69-L90)). |
| [sessionFlow.ts dòng 37–41](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/features/session/sessionFlow.ts#L37-L41) và [useSessionFlow.ts dòng 40–52](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/features/session/useSessionFlow.ts#L40-L52): `pairStoreForSession` và mutation làm mới query phiên quán và nhân viên. | Thêm `pairStoreByCodeForSession(ports, token)` và mutation tương ứng. Hàm mới gọi `getStoreSession()` ngay trước khi đổi mã; đã có phiên quán thì báo `PAIRING_ALREADY_PAIRED`. Cả hai hàm dùng chung `assertCompatibilityCurrent`, `requirePairedSession` và việc làm mới query. |
| [StorePairingScreen.tsx dòng 32–49, 77–107](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/screens/StorePairingScreen.tsx#L32-L107): ô key, nút "Ghép thiết bị", thành công thì báo "Đã ghép thiết bị" và chuyển `passcode`. Màn này không kiểm phiên quán. | Thêm nút "Nhập ảnh mã QR" (`data-testid="pairing-import-button"`, input `pairing-import-input`) và vùng trạng thái `pairing-status`. Nút chỉ bật khi query phiên quán đã trả kết quả chưa ghép. Thành công dùng cùng thông báo và cùng màn tiếp theo. |
| [LandingScreen.tsx dòng 24–28](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/screens/LandingScreen.tsx#L24-L28): nút "Đã có quán" chuyển sang màn ghép, kể cả khi query phiên quán chưa xong. | Không sửa. Vì vậy màn ghép tự kiểm phiên quán như trên. |
| [App.tsx dòng 56–72](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/App.tsx#L56-L72) và [dòng 84–97](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/App.tsx#L84-L97): chuyển `landing`/`passcode` theo kết quả phiên quán. Phiên `paired` chỉ đưa app sang `passcode` khi đang ở `landing` (dòng 65); đang ở `storePairing` thì app đứng lại. `rePairingStore` chặn việc chuyển. Dòng 57 khôi phục luồng tạo quán. Lỗi query phiên quán đã có toast và đưa về `landing` (dòng 75–81). Quán tạm ngưng thì hiện màn riêng, chỉ có nút "Kiểm tra lại" và không có lối gỡ ghép. | Thêm bước điều phối token theo bảng ở mục Client. Không đổi điều hướng hiện có. |
| [useAppStore.ts dòng 60, 82–91](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/useAppStore.ts#L60-L91): `rePairingStore` chỉ có trong bộ nhớ, bật khi app đang chạy. | Nhánh "đang ghép lại" chỉ xảy ra khi fragment đổi trong trang đang mở. Vì vậy app phải nghe `hashchange`. |
| [GeneralSettingsDrawer.tsx dòng 33–56, 261](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/drawers/admin/GeneralSettingsDrawer.tsx#L33-L56): danh sách mục, mục đổi key chỉ cho chủ quán, cả drawer dùng `usePermission("settings.manage")`. Nút mục có `data-testid="settings-section-${key}"`. | Thêm mục `pairing` cho mọi người có `settings.manage`, nút mục là `settings-section-pairing`. Panel mới `PairingQrPanel`. |
| [StoreKeyRotationPanel.tsx dòng 9–14, 181–184](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/drawers/admin/StoreKeyRotationPanel.tsx#L9-L14): câu thông báo cho lỗi phiên trong Cài đặt; bù lệch giờ bằng `serverNow − Date.now()`. | Dùng lại đúng các câu này cho `AUTH_REQUIRED`, `EMPLOYEE_SESSION_REQUIRED`, `PIN_CHANGE_REQUIRED`. Dùng cùng cách bù lệch giờ. |
| [ownerRecoveryPort.ts dòng 17–22](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/adapters/supabase/ownerRecoveryPort.ts#L17-L22): luồng quên key ẩn danh gửi `POST /api/owner-otp`, `credentials: "same-origin"`, `redirect: "error"`, có timeout. | Đổi mã đi qua cùng cổng với action `redeemPairingCode` và cùng các tùy chọn fetch. |
| [api/owner-otp.js dòng 39–41, 67–82, 84–86, 107–130](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/api/owner-otp.js#L39-L130): danh sách action; dựng lại body cho luồng quên key; chặn một số action trên demo (dòng 76); ký IP bằng HMAC; chỉ chuyển tiếp các dạng thành công đã biết. Mã lỗi đã biết đi qua với HTTP 400/409/503 ở action ẩn danh, thêm 401/403 ở action có phiên quán (dòng 124); luồng quên key chỉ cho HTTP 400 với hai mã (dòng 107–110). Mọi trường hợp khác thành `A_SEND_UNAVAILABLE`. | Thêm nhánh riêng cho `redeemPairingCode` theo hợp đồng ở mục Cổng. |
| [handler.ts dòng 38–47, 149–159](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/functions/owner-provisioning/handler.ts#L38-L159) và [config.toml dòng 3–5](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/config.toml#L3-L5): tập mã lỗi được trả; `verifyIngress` kiểm chữ ký HMAC, định dạng IP và độ lệch giờ 30 giây; function không bắt JWT nên Internet gọi thẳng được. | Thêm các mã `PAIRING_*` vào tập lỗi. Action mới bắt buộc qua `verifyIngress`. |
| [index.ts dòng 16–23](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/functions/owner-provisioning/index.ts#L16-L23): client `service_role` không có timeout; `boundedFetch` 12 giây có sẵn. | Lời gọi Auth admin của action mới dùng client `service_role` có `global: { fetch: boundedFetch }`. |
| [owner-provisioning-readiness.sql dòng 4–44](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/owner-provisioning-readiness.sql#L4-L44): bản có hiệu lực của `private.permission_current_employee`, theo thứ tự áp ở [owner-provisioning-bundle.mjs dòng 6–8](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/scripts/owner-provisioning-bundle.mjs#L6-L8). Hàm khóa dòng quán `for share`, báo `AUTH_REQUIRED`, `STORE_SUSPENDED`, `EMPLOYEE_SESSION_REQUIRED`, `PIN_CHANGE_REQUIRED`, `EMPLOYEE_ROLE_UNAVAILABLE`, `INITIAL_SEED_NOT_READY` bằng exception mã `P0401`. | RPC tạo mã gọi hàm này. Không thêm đường kiểm phiên riêng. |
| [permission-read.sql dòng 5–13, 45](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/permission-read.sql#L5-L45): `permission_read_guard` kiểm quyền bằng `configured_employee_permissions` và báo `FORBIDDEN`. RPC bắt `P0401` rồi trả `private.permission_failure(sqlerrm)`. | Kiểm quyền và trả lỗi theo đúng cách này. |
| [014_write_identity_and_ledger.sql dòng 9–10, 162–170, 219](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/migrations/014_write_identity_and_ledger.sql#L9-L219): `private.write_clock()`, được harness test thay để tiêm giờ; khóa ngoại ghép `(store_id, employee_id)`; token 32 byte mã hóa base64url. | Dùng `write_clock()`, khóa ngoại ghép và cách sinh token này. |
| [owner-store-key-rotation.sql dòng 4–35, 332, 342–358](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/owner-store-key-rotation.sql#L4-L35): `stores.key_generation`; bảng `private.store_key_rotations` có `status` `pending`/`applied`/`completed` và `applied_at` lấy từ `clock_timestamp()`, chính xác tới micro giây. Mật khẩu Auth đổi ở pha `dispatch`, còn `key_generation` chỉ tăng khi lượt đổi chuyển sang `applied`. | Mã lưu thế hệ lúc cấp. Có lượt đổi `pending` thì không tạo và không đổi được mã. Phiên quán không còn trong `auth.sessions` thì không tạo được mã; đổi key xóa mọi phiên của tài khoản quán. |
| [runtimePorts.ts dòng 103–125](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/runtimePorts.ts#L103-L125) và [project-preview.mjs dòng 140–152](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/scripts/project-preview.mjs#L140-L152): tính năng chủ quán bật bằng biến `VITE_*` lúc build. `previewBuildEnvironment` nhận hai chế độ: Preview, và bản demo công khai (production có bộ biến demo hợp lệ, `publicDemoClientKey` khác `null`). Production thiếu bộ biến demo thì ném lỗi `BUILD` (dòng 142). | QRP-T04 thêm `VITE_QR_PAIRING=1` ở chế độ Preview và thêm biến `VITE_PUBLIC_APP_ORIGIN`, chưa đặt biến này ở chế độ nào; Preview dùng origin đang mở. QRP-T16 đặt cho chế độ demo `VITE_QR_PAIRING=1` và `VITE_PUBLIC_APP_ORIGIN=https://pos-cafe-azure.vercel.app`, theo DEC-QRP-07 và DEC-QRP-12. Giá trị này phải trùng domain khai ở [project-public-demo.mjs dòng 9](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/scripts/project-public-demo.mjs#L9); test của QRP-T16 so hai giá trị. |
| [vercel.json](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/vercel.json): mọi đường dẫn ngoài `/api/` trả `index.html`. | Không sửa. Token nằm trong fragment của `/`. |

## Ranh giới Ports and Adapters

| Tầng | Thành phần mới | Ràng buộc |
|---|---|---|
| `src/core` | `pairingLink.ts`: hàm thuần `buildPairingLink(origin, token)`, `parsePairingLink(text, allowedOrigins)` trả token hoặc `PAIRING_IMAGE_NOT_POS`. Hàm kiểm độ dài trên chuỗi thô trước khi phân tích URL: dài hơn 2048 ký tự thì trả `PAIRING_IMAGE_NOT_POS` ngay. Link hợp lệ chỉ gồm origin, đường dẫn `/` và fragment `pair-token`, không có query. `readPairingFragment(hash)`, kiểm token `^[A-Za-z0-9_-]{43}$`. Hàm tính giờ hết hạn có bù lệch. `imageDimensions.ts`: `readImageDimensions(bytes)` đọc rộng và cao từ header, không giải mã ảnh; không đọc được thì trả `null`. PNG đọc IHDR. JPEG duyệt segment theo trường độ dài, không dò byte, bỏ qua APPn (gồm ảnh thu nhỏ EXIF) và lấy SOF đầu tiên ở mức ngoài cùng; SOF là marker `C0`–`CF` trừ `C4` (DHT), `C8` (JPG) và `CC` (DAC). GIF lấy giá trị lớn hơn giữa khung logic và biên của khung ảnh đầu (`left + width`, `top + height`). WebP đọc VP8, VP8L hoặc VP8X. BMP nhận cả header 12 byte (kích thước 16 bit) và header từ 40 byte, lấy trị tuyệt đối của chiều cao; rộng ≤ 0 hoặc cao bằng 0 thì trả `null` | Không import Supabase, React hay thư viện QR. Có unit test |
| `src/ports` | `devicePairing.ts`: `IDevicePairingPort` gồm `issueCode(): Promise<IssuedPairingCode>` và `redeemCode(token): Promise<{ storeNo: number }>`. `IssuedPairingCode = { token, expiresAt, serverNow }` | Thêm `devicePairing?` vào `AppPorts`. Không có cờ hay thư viện |
| `src/adapters/supabase` | `devicePairingPort.ts`. `issueCode` gọi RPC `permission_issue_pairing_code`. `redeemCode` làm lần lượt: `clearEmployeeCredential`, POST `/api/owner-otp`, `verifyOtp`, `getStoreSession`, kiểm `storeNo`. Lệch `storeNo` thì `signOut({ scope: "local" })` | Ánh xạ lỗi theo bảng ở mục Mã lỗi mới |
| `src/adapters/mock` | Port mock: mã trong bộ nhớ theo quán, đồng hồ tiêm được, `redeemCode` đặt trạng thái ghép như `pairStore` mock | Cho phép test hết hạn, đổi key, quá giới hạn mà không chờ thật |
| `src/app` | `PairingQrPanel`, nút nhập ảnh, hàm vẽ ảnh PNG, bộ nhận token, nhận diện trình duyệt nhúng | `qrcode-generator` chỉ dùng ở đây. `jsqr` nạp bằng `import()` khi bấm nút |

Test kiểm ranh giới kiến trúc hiện có phải tiếp tục đạt: `domain`, `core` và `ports` không import adapter hay thư viện QR.

## Dữ liệu và SQL

SQL ứng viên mới `supabase/candidate/store-pairing-code.sql`, áp sau SQL đổi key và bộ `owner-provisioning`. Thứ tự áp và cách triển khai theo quy ước candidate hiện có. Task QRP-T03 xác định file kê thứ tự.

```sql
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
```

- Bật RLS cho cả hai bảng và `revoke all` khỏi `public`, `anon`, `authenticated`, `service_role`. Chỉ hàm `security definer` được đọc và ghi.
- Hai RPC đọc `now := private.write_clock()` một lần ở đầu và dùng giá trị này cho mọi so sánh và mọi cột giờ.
- Lỗi dạng exception `P0401` được bắt và trả `private.permission_failure(code)`, như [permission-read.sql dòng 45](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/permission-read.sql#L45).

**`public.permission_issue_pairing_code() returns jsonb`**, `security definer`, chỉ `grant execute` cho `authenticated`:
1. `e := private.permission_current_employee(true)`. Hàm này khóa dòng quán `for share` và có thể báo sáu mã ở bảng đối chiếu.
2. Không có `settings.manage` trong `private.configured_employee_permissions(e.role, e.permission_overrides)` thì báo `FORBIDDEN`.
3. Quán có lượt đổi key `pending` thì báo `PAIRING_ROTATION_PENDING`.

   Bước này đứng trước bước kiểm phiên. Pha `dispatch` đổi mật khẩu và xóa mọi phiên của tài khoản quán, nhưng lượt đổi vẫn `pending` tới pha `publish`. Key mới chỉ được lưu cho quán và xếp hàng mail gửi chủ ở pha `publish`, cùng lúc lượt đổi chuyển sang `applied` ([owner-store-key-rotation.sql dòng 342–358](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/owner-store-key-rotation.sql#L342-L358)). Nếu kiểm phiên trước, máy có phiên cũ nhận `AUTH_REQUIRED` với câu "Vui lòng ghép lại" trong lúc key cũ đã hỏng, key mới chưa phát hành và không máy nào tạo được mã. Thứ tự này chỉ đổi mã lỗi trả về và không nới bước 4: lượt còn `pending` thì không cấp mã; sau `applied` thì bước 4 chặn phiên cũ.
4. Phiên quán của access token phải còn trong Auth. Đọc claim `session_id` từ `current_setting('request.jwt.claims', true)`, theo cách candidate hiện có, gồm cả bắt lỗi khi chuỗi claim không phải JSON ([permission-compatibility-prepare.sql dòng 41](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/permission-compatibility-prepare.sql#L41)). Repo chưa dùng `auth.jwt()` và harness chưa có hàm này. Báo `AUTH_REQUIRED` khi JWT không có `session_id`, hoặc không có dòng `auth.sessions` với `id::text = session_id` và `user_id = auth.uid()`. So bằng text để claim không phải UUID trả `AUTH_REQUIRED`, không gây lỗi ép kiểu `22P02`.

   Lượt đổi key đổi mật khẩu tài khoản quán ở pha `dispatch` bằng `auth.admin.updateUserById` ([rotation.ts dòng 76](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/functions/owner-provisioning/rotation.ts#L76), [index.ts dòng 59](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/functions/owner-provisioning/index.ts#L59)). Theo mã nguồn Auth `v2.198.0`, bước đổi mật khẩu và việc xóa toàn bộ phiên của tài khoản chạy trong cùng giao dịch ([hồ sơ T08](../../../docs/workflow/tasks/g01-g10-t08-session-review-2026-11-24.md), dòng 108). Vì vậy mọi access token của phiên cấp trước lần đổi key đều không qua bước này, kể cả token vừa làm mới ngay trước lúc đổi mật khẩu. Máy ghép lại bằng key mới có phiên mới nên qua được. Bước này không so mốc giờ, nên không phụ thuộc việc làm tròn giây hay độ lệch đồng hồ giữa Auth và database. Về bằng chứng trên staging: phép kiểm 12.10 thấy refresh của hai phiên cũ trả `refresh_token_not_found` (dòng 100). Số 0 dòng `auth.sessions` của quán thử ở dòng 104 được đo ở bước hậu kiểm cuối phép kiểm, sau khi đặt lại mật khẩu và đăng xuất cục bộ, nên chưa phải quan sát trực tiếp ngay sau lần đổi mật khẩu. TC-QRP-09 (d) đếm lại dòng phiên ngay sau lượt đổi key.

   Hai điều phải xác nhận trước khi viết RPC (QRP-T01):
   - access token có claim `session_id`. Test hợp đồng hiện có đã kiểm claim này ([t08-auth-order.ci.mjs dòng 78](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/tests/contracts/t08-auth-order.ci.mjs#L78));
   - vai trò chủ sở hữu các hàm `security definer` của dự án đọc được dòng của `auth.sessions` ở staging. Linh chạy truy vấn chỉ đọc trong SQL Editor của staging: lấy vai trò qua `pg_proc.proowner` của `public.permission_get_store_session`, rồi kiểm `has_schema_privilege(vai trò, 'auth', 'usage')`, `has_table_privilege(vai trò, 'auth.sessions', 'select')`, `rolbypassrls` của vai trò và `relrowsecurity` của `auth.sessions`. Harness test hợp đồng chạy bằng vai trò đủ quyền nên không bắt được lỗi quyền này.

   Nếu vai trò đó không đọc được dòng của `auth.sessions` (thiếu quyền, hoặc bảng bật RLS mà vai trò không bỏ qua RLS), dùng phương án dự phòng: báo `AUTH_REQUIRED` khi JWT thiếu `iat`, hoặc khi `to_timestamp(iat) <= date_trunc('second', resolved_at)` của lượt `dispatch` ở trạng thái `confirmed` gần nhất ([owner-store-key-rotation.sql dòng 279](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/owner-store-key-rotation.sql#L279)). Phương án này có thể chặn nhầm máy ghép lại trong cùng giây và còn phụ thuộc lệch đồng hồ. Khi chuyển sang phương án dự phòng phải sửa spec, ca kiểm và chạy lại review phần này trước QRP-T03.

   Theo quyết định 42, access token đã cấp vẫn được chấp nhận tới khi hết hạn; trong khoảng đó máy cũ dùng POS được nhưng không tạo được mã. Các RPC khác không thêm kiểm tra này.
5. Xóa mã của quán có `expires_at <= now`.
6. Sinh token 32 byte base64url. Chèn `sha256(token)`, `key_generation` hiện tại, `issued_by = e.id`, `issued_at = now`.
7. Trả `{ ok: true, data: { token, expiresAt, serverNow } }`.

**`public.pairing_redeem_code(p_token_hash bytea, p_source_ip inet) returns jsonb`**, `security definer`, chỉ `grant execute` cho `service_role`:
1. Tính `net`: IPv4 giữ nguyên /32, IPv6 lấy `network(set_masklen(p_source_ip, 64))`. Lấy khóa tư vấn theo `net`.
2. Xóa bản ghi đếm có `attempted_at < now − 1 giờ`.
3. Đếm bản ghi của `net` có `attempted_at > now − 10 phút`. Đủ 30 thì trả `PAIRING_RATE_LIMITED`, không ghi thêm và không tra mã.
4. Ghi một bản ghi đếm với `attempted_at = now`.
5. Tìm mã theo hash. Không thấy thì trả `PAIRING_CODE_INVALID`.
6. Khóa dòng quán `for share`, rồi khóa dòng mã `for update`. Khóa dòng quán trước để cùng thứ tự với luồng đổi key.
7. Trả `PAIRING_CODE_INVALID` khi gặp một trong ba trường hợp:
   - `expires_at <= now`;
   - `key_generation` khác `stores.key_generation`;
   - quán có lượt đổi key `pending`.
8. Quán khác `active` thì trả `PAIRING_STORE_SUSPENDED`.
9. Tăng `redeem_count`, đặt `last_redeemed_at = now`, trả `{ ok: true, data: { storeId, storeNo } }`.

Thứ tự trong hàm đổi mã bảo đảm yêu cầu bị giới hạn không lộ việc mã có tồn tại hay không.

- Không đổi RLS, policy hay cột của bảng hiện có. Không dùng realtime.
- **Hoàn tác:** tắt hai cờ là đủ để ngừng tính năng. Gỡ hẳn thì `drop function` hai RPC và `drop table` hai bảng. Dữ liệu mất đi chỉ là mã ngắn hạn và bản ghi đếm.

## Edge Function

Action `redeemPairingCode` trong `owner-provisioning`:
- Chỉ chạy khi `POS_CAFE_QR_PAIRING_ENABLED=1`, nếu không thì trả `PAIRING_UNAVAILABLE`.
- Các bước:
  1. Đọc body có giới hạn kích thước như các action khác. Body chỉ được có `action` và `token`.
  2. `verifyIngress` lấy IP. Kết quả `null` thì trả `PAIRING_UNAVAILABLE` mà không gọi database. Trường hợp này gồm thiếu header, chữ ký sai, lệch giờ quá 30 giây, chữ ký tính trên body khác và IP bị sửa sau khi ký.
  3. Kiểm `token` khớp `^[A-Za-z0-9_-]{43}$`; sai thì trả `PAIRING_CODE_INVALID` mà không gọi database.
  4. Gọi RPC với `sha256(token)` và IP.
  5. Thành công thì gọi `generateLink({ type: "magiclink", email: "store" + storeNo + "@store.pos.local" })` bằng client có `boundedFetch`.
  6. Kiểm kết quả: `data.user.id === storeId` và `data.properties.verification_type === "magiclink"`. Sai thì trả `PAIRING_UNAVAILABLE`.
  7. Trả `{ ok: true, data: { tokenHash: properties.hashed_token, storeNo } }`.
- Mã lỗi và HTTP status:

  | Mã | HTTP |
  |---|---|
  | `PAIRING_CODE_INVALID` | 400 |
  | `PAIRING_STORE_SUSPENDED` | 403 |
  | `PAIRING_RATE_LIMITED` | 429 |
  | `PAIRING_UNAVAILABLE` | 503 |

- Lỗi Auth, timeout 12 giây hoặc exception bất kỳ trong action đều trả `PAIRING_UNAVAILABLE`. Thêm bốn mã vào tập `errors`.
- Phản hồi có `Cache-Control: no-store`.
- Không ghi token, `tokenHash`, email hay `action_link` vào log.
- Không gửi email. Không dùng `action_link`.
- `token_hash` đăng nhập do Auth cấp dùng được một lần, theo hạn OTP của dự án. Client dùng nó ngay trong cùng lượt và không lưu lại.
- QRP-T01 xác nhận trước khi viết action:
  - kiểu `type` mà `verifyOtp` chấp nhận;
  - định dạng thật của `hashed_token`;
  - việc lần gọi `generateLink` sau có làm token chưa dùng của lần trước mất hiệu lực hay không;
  - access token cấp qua magic link có claim `session_id`, và phiên đó có trong `auth.sessions`;
  - vai trò chủ sở hữu hàm `security definer` đọc được dòng của `auth.sessions`, kiểm bằng các truy vấn chỉ đọc ở bước 4 của RPC tạo mã.

## Cổng `/api/owner-otp`

Nhánh `redeemPairingCode` tách khỏi các action hiện có:

| Điều kiện | Phản hồi của cổng | Gọi Edge Function |
|---|---|---|
| `token` không phải chuỗi hoặc dài hơn 64 ký tự | 400 `{ ok: false, code: "PAIRING_CODE_INVALID" }` | Không |
| Có khóa demo công khai (`publicDemoClientKey(env)` khác `null`), trước QRP-T16 | 503 `{ ok: false, code: "PAIRING_UNAVAILABLE" }` | Không |
| Môi trường Preview không hợp lệ, thiếu IP hoặc khóa ingress, theo cùng điều kiện các action khác | 503 `PAIRING_UNAVAILABLE` | Không |
| Hợp lệ | Body gửi đi được dựng lại là `{"action":"redeemPairingCode","token":<token>}`. Không gửi `authorization` hay `x-pos-employee-token` | Có |
| Edge trả 200, `ok: true`, `data.tokenHash` khớp `^[A-Za-z0-9_-]{16,128}$` và `data.storeNo` là số nguyên dương | 200 `{ ok: true, data: { tokenHash, storeNo } }`, chỉ hai trường này | — |
| Edge trả đúng một trong bốn cặp mã và HTTP của bảng ở mục Edge Function | Cùng HTTP, `{ ok: false, code }` | — |
| Mọi phản hồi khác, JSON hỏng, exception, timeout 15 giây | 503 `PAIRING_UNAVAILABLE` | — |

QRP-T01 có thể thu hẹp mẫu `tokenHash` theo định dạng đo được.

Từ QRP-T16, dòng chặn bản demo được bỏ:
- Bản demo đi theo dòng "Hợp lệ" với khóa ingress `POS_PUBLIC_DEMO_OTP_INGRESS_KEY` và `apikey` của bản demo, giống các action demo đang có ([api/owner-otp.js dòng 73–75](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/api/owner-otp.js#L73-L75)).
- Thiếu IP hoặc khóa ingress demo sai độ dài vẫn trả 503 `PAIRING_UNAVAILABLE`, không gọi Edge Function.
- Danh sách action bị chặn trên bản demo ở dòng 76 giữ nguyên.
- Điều kiện cấu hình: Edge Function chỉ kiểm chữ ký bằng một khóa `POS_CAFE_OTP_INGRESS_KEY` ([index.ts dòng 116](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/functions/owner-provisioning/index.ts#L116), [handler.ts dòng 149–159](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/functions/owner-provisioning/handler.ts#L149-L159)). Vì vậy `POS_PUBLIC_DEMO_OTP_INGRESS_KEY` của bản demo phải cùng giá trị với khóa đó. Các action demo đang chạy, như yêu cầu OTP tạo quán, cũng dựa vào điều kiện này. Spec không kiểm được giá trị secret. Linh xác nhận hai secret được đặt từ cùng một giá trị và không ghi giá trị ra đâu. Nếu hai khóa lệch, TC-QRP-29 (b) lỗi và đi theo cách lùi lại ở mục Rủi ro.

## Client

**Bộ nhận token.** Module `pairingLinkInbox` trong `src/app`:
- Đọc `window.location.hash` một lần khi module được nạp, trước khi render. Vì vậy React StrictMode không làm đọc hai lần.
- Nghe `hashchange` trong suốt vòng đời app.
- Mỗi lần thấy fragment có `pair-token`, gọi `history.replaceState(null, "", pathname + search)` ngay, kể cả khi token sai hoặc cờ tắt.
- Kết quả đọc được đặt vào app store, chỉ trong bộ nhớ, ở một trong hai dạng:
  - token hợp lệ;
  - đánh dấu "sai định dạng", khi token sai mẫu hoặc fragment có tham số khác.

Cờ tắt thì không đặt gì.

**Điều phối.** Khi có token hoặc dấu sai định dạng trong bộ nhớ, `App` xét bảng dưới **từ trên xuống** và làm theo dòng đầu tiên khớp. Xử lý xong thì xóa khỏi bộ nhớ. Mỗi trường hợp chỉ hiện một thông báo.

| Thứ tự | Trạng thái | Hành động |
|---|---|---|
| 1 | Đang khôi phục luồng tạo quán | Bỏ, không báo |
| 2 | `rePairingStore` đang bật | Bỏ, báo `PAIRING_ALREADY_PAIRED`. Không chen vào luồng ghép lại |
| 3 | Query phiên quán chưa xong | Chờ |
| 4 | Query phiên quán lỗi | Bỏ, không báo thêm. App đã hiện lỗi của query hoặc màn cập nhật (App.tsx dòng 75–81) |
| 5 | Quán của máy đang tạm ngưng (màn tạm ngưng) | Bỏ, không báo. Màn tạm ngưng giữ nguyên |
| 6 | Đã có phiên quán | Bỏ, báo `PAIRING_ALREADY_PAIRED`. Giữ màn, quán và nhân viên hiện tại |
| 7 | Chưa ghép, dấu sai định dạng | Chuyển `storePairing`, báo `PAIRING_CODE_INVALID`, không gọi mạng |
| 8 | Chưa ghép, token hợp lệ, đang có lượt đổi mã khác | Bỏ token mới |
| 9 | Chưa ghép, token hợp lệ | Chuyển `storePairing`, chạy `pairStoreByCodeForSession` |

Dòng 2 đứng trước dòng 3 vì luồng ghép lại gọi `queryClient.clear()` ([useRotatedStorePairing.ts dòng 19–20](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/useRotatedStorePairing.ts#L19-L20)). Nếu xét query trước, token có thể chờ rồi bị đem đi đổi khi ghép lại thất bại.

- Mỗi máy chỉ có một lượt đổi mã chạy tại một thời điểm.
- `verifyOtp` lỗi lần đầu thì adapter tự chạy lại cả lượt đổi mã đúng một lần. Lý do: token đăng nhập có thể đã bị lượt của máy khác thay. Lỗi lần thứ hai thì báo `PAIRING_UNAVAILABLE`.

**Panel Cài đặt.** `PairingQrPanel` có:
- QR `pairing-qr-image` vẽ bằng canvas từ `qrcode-generator`, mức sửa lỗi M, lề 4 ô, tối thiểu 240 × 240 CSS px;
- `pairing-expires-at`, `pairing-countdown` và cảnh báo `pairing-warning`;
- nút `pairing-copy-image`, `pairing-download-image`, `pairing-show-new`;
- vùng `pairing-panel-status`.

Giờ hiển thị theo múi giờ cấu hình của quán, như báo cáo ([permission-read.sql dòng 15–16](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/permission-read.sql#L15-L16)).

Cách làm mới và lưu giờ:
- Thao tác gần nhất là pointerdown hoặc keydown trong drawer Cài đặt.
- Khi mã hết hạn và tab đang hiển thị (`document.visibilityState === "visible"`): lần thao tác gần nhất cách lúc đó chưa tới 30 phút thì làm mới. Đủ 30 phút thì dừng, ẩn mã và hiện nút "Hiện mã mới".
- Khi mã hết hạn lúc tab bị ẩn: ẩn mã cũ, chưa gọi server. Lúc tab hiện lại, nếu lần thao tác gần nhất cách lúc đó chưa tới 30 phút thì tự làm mới; đủ 30 phút thì hiện nút "Hiện mã mới".
- Panel lưu `expiresAt` và độ lệch giờ của mã đang hiện. Không lưu token sau khi đóng panel.

**Ảnh PNG.** Canvas 720 × 960 px, nền trắng, chữ đen, font của app. QR chiếm ít nhất 480 × 480 px với 4 ô lề trắng.
- Chỉ vẽ chữ sau `document.fonts.ready`. Xuất bằng `canvas.toBlob("image/png")`.
- Tên file `ghep-may-quan-<số quán 4 chữ số>-<HHmm giờ hết hạn theo giờ quán>.png`.
- Sao chép: `navigator.clipboard.write([new ClipboardItem({ "image/png": blobPromise })])`, gọi đồng bộ trong sự kiện bấm để Safari chấp nhận. Không có `ClipboardItem` hoặc lời gọi bị từ chối thì hiện "Không sao chép được ảnh. Hãy bấm Tải ảnh."
- Tải: `<a download>` với URL đối tượng, thu hồi sau khi bấm.

**Nhập ảnh.** `<input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/bmp">`.
1. Kiểm `file.size` trước khi đọc.
2. Kiểm MIME có trong danh sách.
3. Đọc byte của file và gọi `readImageDimensions`. Không đọc được kích thước, hoặc `width × height` lớn hơn 40.000.000, thì báo `PAIRING_IMAGE_UNREADABLE` và **không giải mã ảnh**. Lý do: một PNG một màu dưới 10 MB có thể khai 20000 × 20000 điểm ảnh, giải mã cần khoảng 1,6 GB và làm sập tab, nhất là trên Safari iOS.
4. `createImageBitmap`. Ảnh nhiều khung chỉ đọc khung đầu.
5. Vẽ lên canvas, cạnh dài tối đa 1600 px.
6. `jsQR(imageData.data, w, h)`.
7. `parsePairingLink` với `allowedOrigins = [VITE_PUBLIC_APP_ORIGIN, location.origin]`, bỏ giá trị rỗng.

Ảnh HEIC trên iPhone thường được trình duyệt chuyển sang JPEG khi chọn qua `accept` ảnh. Việc này cần kiểm trên máy thật (TC-QRP-19).

**Trình duyệt nhúng.** Regex trên `navigator.userAgent`: `/Zalo|FBAN|FBAV|FB_IAB|Messenger|Instagram/i`. Chỉ ảnh hưởng gợi ý sau khi ghép.

## Mã lỗi mới

Thêm vào `AppErrorCode` ([appError.ts dòng 4–19](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/core/appError.ts#L4-L19)).

| Mã | Nơi phát sinh | Thông báo |
|---|---|---|
| `PAIRING_CODE_INVALID` | Server: token không tồn tại, hết hạn, key đã đổi hoặc đang đổi. Client hoặc server: token sai định dạng | "Mã QR đã hết hạn hoặc không còn hiệu lực. Nhờ quản lý mở mã mới trong Cài đặt." |
| `PAIRING_STORE_SUSPENDED` | Server: quán tạm ngưng, khi tạo mã (ánh xạ từ `STORE_SUSPENDED`) hoặc khi đổi mã | "Quán đang tạm ngưng nên chưa ghép được máy." |
| `PAIRING_RATE_LIMITED` | Server: IP đã có 30 yêu cầu trong 10 phút | "Thử quá nhiều lần. Vui lòng đợi vài phút rồi quét lại." |
| `PAIRING_UNAVAILABLE` | Server hoặc client: cờ tắt, thiếu hoặc sai IP đã ký, lỗi Auth, mạng, timeout, `verifyOtp` lỗi hai lần, `storeNo` lệch, hoặc mã lỗi lạ | Điện thoại: "Chưa ghép được máy lúc này. Vui lòng thử lại." Máy tính: "Chưa tạo được mã QR. Vui lòng thử lại." |
| `PAIRING_ROTATION_PENDING` | Server, chỉ khi tạo mã: quán có lượt đổi Store Key `pending`, xét trước bước kiểm phiên nên máy có phiên đã bị xóa ở pha `dispatch` cũng nhận mã này. Lượt này có thể kéo dài tới khi người vận hành xử lý nếu đối soát lỗi sáu lần ([limitations.md, mục Kết quả Auth chưa rõ](../../../docs/limitations.md)) | "Lượt đổi Store Key đang được xử lý. Tạm thời chưa tạo được mã QR." Phần đầu lấy theo [StoreKeyRotationPanel.tsx dòng 293](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/drawers/admin/StoreKeyRotationPanel.tsx#L293). Panel không tự thử lại |
| `PAIRING_IMAGE_TOO_LARGE` | Client: file lớn hơn 10.485.760 byte | "Ảnh lớn hơn 10 MB. Hãy chọn ảnh nhỏ hơn." |
| `PAIRING_IMAGE_UNREADABLE` | Client: định dạng không nhận, ảnh hỏng, header không đọc được, quá 40 triệu điểm ảnh, không có QR | "Không đọc được mã QR trong ảnh. Hãy chọn ảnh rõ hơn và chụp đủ cả mã." |
| `PAIRING_IMAGE_NOT_POS` | Client: QR không phải link mã ghép hợp lệ, hoặc nội dung dài hơn 2048 ký tự | "Ảnh này không chứa mã ghép POS Cafe." |
| `PAIRING_ALREADY_PAIRED` | Client: máy đã có phiên quán hoặc đang ghép lại | "Máy này đã ghép với một quán. Muốn dùng mã QR, hãy bấm “Gỡ ghép thiết bị này” ở màn nhập PIN rồi quét lại." |

**Mã đã có, dùng khi tạo mã trong Cài đặt.** Câu thông báo lấy theo ngữ cảnh Cài đặt.

| Mã | Nguồn câu | Thông báo |
|---|---|---|
| `FORBIDDEN` | [writeErrors.ts dòng 8](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/core/writeErrors.ts#L8) | "Bạn không có quyền thực hiện thao tác này." |
| `AUTH_REQUIRED` | [StoreKeyRotationPanel.tsx dòng 10](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/drawers/admin/StoreKeyRotationPanel.tsx#L10) | "Phiên ghép thiết bị không còn hợp lệ. Vui lòng ghép lại." |
| `EMPLOYEE_SESSION_REQUIRED` | StoreKeyRotationPanel.tsx dòng 11 | "Phiên nhân viên không còn hợp lệ. Vui lòng đăng nhập lại." |
| `PIN_CHANGE_REQUIRED` | StoreKeyRotationPanel.tsx dòng 12 | "Bạn cần đổi PIN trước khi sử dụng quán." |
| `EMPLOYEE_ROLE_UNAVAILABLE` | [permissionErrors.ts dòng 6](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/core/permissionErrors.ts#L6) | "Vai trò này chưa được hỗ trợ trên ứng dụng." |
| `INITIAL_SEED_NOT_READY` | [permissionErrors.ts dòng 18](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/core/permissionErrors.ts#L18) | "Quán đang chuẩn bị dữ liệu mẫu." |

**Ánh xạ trong adapter.**
- `issueCode`:
  - `STORE_SUSPENDED` thành `PAIRING_STORE_SUSPENDED`.
  - Giữ `PAIRING_ROTATION_PENDING`.
  - Lỗi PostgREST HTTP 401 hoặc SQLSTATE `42501`, khi máy không còn phiên quán và gọi bằng vai trò `anon`, thành `AUTH_REQUIRED`.
  - Mã ngoài hai bảng trên, lỗi mạng và timeout thành `PAIRING_UNAVAILABLE`.
- Với `AUTH_REQUIRED`, panel chỉ hiện câu thông báo và không tự gỡ ghép máy, khác panel đổi key ([StoreKeyRotationPanel.tsx dòng 165](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/drawers/admin/StoreKeyRotationPanel.tsx#L165)). Lý do: `requireStorePairing` chỉ chạy cho chủ quán, còn panel này mở cho mọi người có `settings.manage`. Máy có phiên cũ về màn ghép khi phiên hết hạn, qua luồng mất phiên hiện có ([App.tsx dòng 124–138](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/App.tsx#L124-L138)). Muốn ghép lại ngay, người dùng khóa máy về màn nhập PIN, bấm "Gỡ ghép thiết bị này" ([PasscodeScreen.tsx dòng 91–99, 141–146](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/screens/PasscodeScreen.tsx#L91-L146)) rồi ghép bằng key mới hoặc mã QR từ máy khác.
- `redeemCode`:
  - Giữ bốn mã `PAIRING_CODE_INVALID`, `PAIRING_STORE_SUSPENDED`, `PAIRING_RATE_LIMITED`, `PAIRING_UNAVAILABLE`.
  - Mọi mã khác, kể cả `A_SEND_UNAVAILABLE` và `A_REQUEST_INVALID`, thành `PAIRING_UNAVAILABLE`.

## Phương án đã cân nhắc và lý do loại

| Phương án | Lý do loại |
|---|---|
| QR tĩnh chứa Store Key | Ảnh mã thành mật khẩu sống tới lần đổi key, và người dùng đọc được key. Trái DEC-QRP-01 |
| Mã dùng một lần, tự đổi sau mỗi máy | AI khuyến nghị ban đầu. Linh không chọn vì cần thêm code hỏi trạng thái và tải server (DEC-QRP-03) |
| Ghép ngược chiều, máy chủ quán duyệt | Cần camera hoặc gõ mã ở máy chủ quán, cần trạng thái chờ duyệt |
| Server trả key cho client tự đăng nhập | Key tới điện thoại. Trái DEC-QRP-05 |
| Server giải mã key, đăng nhập rồi trả phiên | Phải giải mã key và phụ thuộc bản mã hóa của từng quán. Chỉ giữ làm phương án dự phòng, phải hỏi lại theo Q-QRP-01 |
| Đường dẫn mới `/pair?token=` | Query string được gửi lên Vercel và có thể vào log. Fragment không rời trình duyệt và không cần đường dẫn mới |
| Chỉ đọc token lúc tải trang | Mở link trong tab đang mở chỉ đổi fragment, không tải lại trang. Token sẽ nằm lại trên thanh địa chỉ và nhánh "đang ghép lại" không bao giờ xảy ra |
| Tạo mã qua Edge Function | Thêm một lượt gọi server. RPC permission đã có đủ phiên, quyền và trạng thái quán |
| Edge Function riêng cho ghép QR | Phải thêm cấu hình, khóa và triển khai. Action trong function có sẵn dùng lại ingress và `service_role` |
| Trình quét camera trong app | Cần quyền camera, và `BarcodeDetector` không có trên Safari iOS. Camera hệ thống và nhập ảnh đã đủ |
| Một mã sống cho mỗi quán, mã mới thay mã cũ | Hai máy tính mở panel cùng lúc sẽ thay mã của nhau, ảnh vừa gửi cũng mất hiệu lực |
| Thư viện `qrcode` | Kéo theo `yargs`, `pngjs`, `dijkstrajs` chỉ phục vụ dòng lệnh. `qrcode-generator` không kéo theo gói nào |

## Rủi ro và giới hạn

- **Magic link với tài khoản quán chưa được kiểm.** QRP-T01 phải xác nhận trên staging:
  - `generateLink` và `verifyOtp` chạy với email `.local`;
  - hạn của `token_hash` và giới hạn tần suất của Auth;
  - việc token chưa dùng bị lượt sau thay hay không.
- **Token đăng nhập ngắn hạn.** Theo hiểu biết hiện có về Supabase Auth, chưa kiểm:
  - `hashed_token` suy từ email và mã OTP 6 chữ số, nên một token chưa dùng chỉ có khoảng 10^6 khả năng.
  - Token chưa dùng sống theo hạn OTP của dự án. Change này không đổi cấu hình Auth.

  Client dùng token ngay, nên token chỉ còn treo khi điện thoại mất mạng giữa hai bước. QRP-T01 ghi hạn OTP thực tế.
- **Mã dùng nhiều lần, PIN chưa giới hạn thử.** Xem đánh đổi ở DEC-QRP-03:
  - Mã có thể hiện liên tục khoảng 35 phút sau lần thao tác cuối.
  - Không hủy mã sớm được trừ khi đổi key.
  - Người có ảnh mã ghép được máy rồi thử PIN không giới hạn.

  Linh yêu cầu làm giới hạn thử sai PIN thành phase riêng (DEC-QRP-13). AI đề xuất làm phase đó trước QRP-T15; Linh xác nhận ở QRP-T00.
- **Đổi key và phiên cũ.** Đổi key không đăng xuất ngay máy đang dùng. Máy đó dùng tiếp tới khi phiên hết hạn, rồi phải ghép lại ([StoreKeyRotationPanel.tsx dòng 307–309](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/drawers/admin/StoreKeyRotationPanel.tsx#L307-L309)). Trong khoảng đó máy này không tạo được mã QR (bước 4 của RPC tạo mã). Bước 4 dựa vào việc đổi mật khẩu xóa mọi phiên của tài khoản quán. Điều này theo mã nguồn Auth `v2.198.0`; phép kiểm 12.10 trên staging mới thấy refresh của phiên cũ bị từ chối. TC-QRP-09 (d) kiểm lại cả việc xóa dòng phiên. Nếu (d) cho thấy máy cũ vẫn tạo được mã, hoặc máy vừa ghép lại bị `AUTH_REQUIRED`, dừng QRP-T15 và báo Linh.
- **Khe giữa đổi mã và cấp phiên.** Pha `dispatch` của một lượt đổi key có thể đổi mật khẩu sau khi RPC đổi mã đã commit nhưng trước khi Edge gọi `generateLink` hoặc điện thoại gọi `verifyOtp`. Phiên cấp trong khe này sống qua lượt đổi key. Khe chỉ vài trăm mili giây, và chỉ chủ quán bắt đầu được lượt đổi key qua OTP email, nên change này ghi nhận mà không xử lý.
- **Lượt đổi key kéo dài.** Trong lúc có lượt `pending`, mọi máy không tạo được mã (`PAIRING_ROTATION_PENDING`), kể cả máy có phiên đã bị xóa ở pha `dispatch`. Lượt này có thể giữ `pending` tới khi người vận hành xử lý.
- **Máy của quán tạm ngưng không có lối gỡ ghép.** Màn tạm ngưng chỉ có nút "Kiểm tra lại" (App.tsx dòng 84–97). Mở link mã trên máy này thì token bị bỏ không báo, và máy không thể chuyển sang quán khác bằng QR cho tới khi quán hoạt động lại. Change này không thêm lối gỡ ghép ở màn tạm ngưng.
- **Chưa thu hồi được từng máy.** Mọi máy dùng chung tài khoản quán.
- **Token còn dấu vết ngoài app.** `replaceState` không xóa mục đã vào lịch sử hay dữ liệu đồng bộ của trình duyệt. Token còn có thể nằm ở:
  - app quét QR;
  - trình duyệt nhúng;
  - lịch sử clipboard;
  - file PNG đã tải.

  Hạn 5 phút giới hạn tác hại. TC-QRP-21 chỉ kiểm phần do app kiểm soát.
- **Bộ nhớ theo từng trình duyệt.** Ghép trong trình duyệt của Zalo không áp sang Chrome hay Safari. Ứng dụng web thêm vào màn hình chính trên iOS cũng có bộ nhớ riêng. Gợi ý QRP-R10 chỉ giảm nhầm lẫn.
- **IP dùng chung và lạm dụng giới hạn.** Giới hạn theo IP nhằm làm chậm việc dò mã hàng loạt, không nhằm chặn một người dùng cụ thể.
  - Nhiều quán sau cùng một NAT hoặc CGNAT có thể cùng chạm ngưỡng.
  - Cổng nhận body không phải JSON, nên trang khác có thể gửi POST thay trình duyệt nạn nhân để đốt lượt của IP đó.
  - Ngưỡng do AI chọn và cần điều chỉnh nếu đo thấy chặn nhầm.
- **Link của quán lạ.** Máy chưa ghép mở link mã của một quán bất kỳ sẽ vào quán đó mà không hỏi lại. Màn PIN sau khi ghép chỉ hiện số quán, ví dụ "Cửa hàng #0012" ([PasscodeScreen.tsx dòng 133](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/screens/PasscodeScreen.tsx#L133)), không có tên quán. Vì vậy người dùng khó nhận ra mình bị ghép vào quán lạ. Kiểm header `Origin` ở cổng là lựa chọn còn mở, chưa đưa vào change này.
- **Phát hành lên domain chính (QRP-T16).** Bản demo công khai mở cho mọi người và dùng database staging. Sau QRP-T16, ai có ảnh mã của một quán trên bản demo đều ghép được máy vào quán đó trong 5 phút. Vì vậy QRP-T16 chỉ bắt đầu khi phần server của giới hạn thử sai PIN đã áp trên database staging mà bản demo dùng chung (DEC-QRP-13). Có hai cách lùi lại:
  - Tắt nhanh: Linh đặt `POS_CAFE_QR_PAIRING_ENABLED` của Edge Function trên staging khác `1`. Edge Function đọc cờ khi nạp module, như các cờ hiện có ([index.ts dòng 119–123](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/functions/owner-provisioning/index.ts#L119-L123)), nên phải kiểm cờ đã có hiệu lực. Linh gọi `redeemPairingCode` bằng một token giả dài 43 ký tự trên cả Preview và domain chính. Mong đợi 503 `PAIRING_UNAVAILABLE`, không phải 400 `PAIRING_CODE_INVALID`. Nếu chưa đúng thì deploy lại function. Ghi kết quả vào biên bản. Khi cờ đã có hiệu lực, mọi lượt đổi mã trả `PAIRING_UNAVAILABLE`; phần hiện mã trong Cài đặt vẫn hiện nhưng điện thoại không ghép được.
  - Gỡ hẳn: revert thay đổi của QRP-T16 trên `main`, rồi Linh chạy lại workflow phát hành với commit mới. Workflow chỉ phát hành đúng commit đang ở đầu `main` ([project-public-demo.mjs dòng 56–61](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/scripts/project-public-demo.mjs#L56-L61)), nên không phát hành lại commit cũ mà không qua `main`. Cách này không tức thời: commit revert phải có lượt CI push trên `main` đạt và qua bước kiểm trước phát hành (`scripts/project-release.mjs verify`) rồi mới phát hành được.
- **Bản Preview có thể bật bảo vệ truy cập của Vercel.** Điện thoại quét mã phải mở được bản Preview. QRP-T15 kiểm điều này trước khi chạy trên máy thật.
- **Dung lượng gói tải.** `jsqr` nạp khi cần, `qrcode-generator` nằm trong gói Cài đặt. Kích thước thật đo lúc build ở QRP-T11 và TC-QRP-26.
