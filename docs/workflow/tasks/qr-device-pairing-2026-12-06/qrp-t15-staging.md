# Biên bản QRP-T15 trên staging

Change `add-qr-device-pairing`, task QRP-T15. Biên bản ghi từng bước ghi lên staging theo thứ tự. Không ghi Store Key, mã ghép, PIN, token hay khóa.

## Bước 1: áp `store-pairing-code.sql`

- **Ngày:** 16/12/2026.
- **Đồng ý của Linh:** AI hỏi "Cho mình áp store-pairing-code.sql lên staging qua SQL Editor trong Chrome?". Linh trả lời "đồng ý nhưng hãy cẩn thận code. cần rà soát cẩn thận tránh sai sót".
- **Nguồn:** `supabase/candidate/store-pairing-code.sql` ở commit `main` `a7844fe` (merge [PR #89](https://github.com/nguyentronglinh045/pos-cafe/pull/89)), blob `bfe20633be036929797c35a6bfa0d15378a6e42d`, 167 dòng. POS light CI dạng push trên `a7844fe` đạt (lần chạy 49715379516).
- **Nơi áp:** project staging `pos-cafe-permission-staging`, PostgreSQL 17.11, SQL Editor của Supabase Dashboard qua Claude in Chrome, vai trò `postgres`. AI chạy.

### Rà trước khi áp

1. **AI đọc toàn bộ file.** File chỉ có `create`, không có `create or replace`, `alter` hay `drop` trên đối tượng có sẵn; nằm trong một giao dịch `begin`/`commit`.
2. **Kiểm tiền đề trên staging, chỉ đọc**, tất cả đạt:
   - Hai bảng và năm hàm mới chưa có.
   - Có `private.store_key_rotations` với cột `status` và ràng buộc có `'pending'`.
   - `public.stores` có `key_generation` (bigint), `store_no`, `status` (`private.store_status`).
   - `public.employees` có ràng buộc unique `(store_id, id)`, không deferrable.
   - Có đủ các hàm phụ thuộc với đúng chữ ký: `private.write_clock()` (thân `select clock_timestamp()`), `private.permission_current_employee(boolean)` (gọi `owner_session_for_seed`, lỗi dùng `P0401`), `private.configured_employee_permissions(text,jsonb)`, `private.permission_failure(text,text)`, `private.owner_error(text,timestamptz)`, `extensions.gen_random_bytes`, `extensions.digest`, `auth.sessions`.
   - `postgres` có quyền REFERENCES trên `stores`, `employees`, SELECT trên `auth.sessions`, EXECUTE trên `auth.uid()` và hai hàm `extensions`.
   - Event trigger `pgrst_ddl_watch` và `pgrst_drop_watch` đang bật, nên PostgREST tự nạp lại schema khi commit.
   - Không có default ACL toàn cục cấp cho vai trò API. Default ACL của schema `public` cấp hàm mới cho `anon`, `authenticated`, `service_role`; file đã `revoke` tường minh.
   - Gate hợp đồng quyền đang ở chế độ strict; client đã gửi header hợp đồng cho mọi lời gọi `/rest/v1/`.
   - Ngay trước khi áp: không phiên nào giữ khóa trên `stores` hay `employees`, không giao dịch nào mở quá 1 phút.
3. **AI review độc lập:** một subagent reviewer đọc file, repo và kết quả kiểm, kết luận `SAFE TO APPLY`, bảy ghi chú không chặn. Xem [báo cáo](review-sql-qrp-t15.md).

| Ghi chú | Nội dung | Xử lý |
|---|---|---|
| B-01 | Khóa ngoại lấy khóa SHARE ROW EXCLUSIVE ngắn trên `stores`, `employees`; file không đặt `lock_timeout` | Kiểm không có phiên giữ khóa ngay trước khi áp; dán thêm `set lock_timeout = '5s';` trước file trong editor (không đổi file) |
| B-02 | Quyền phụ thuộc thứ tự create/revoke và default ACL | Hậu kiểm: quyền đúng như thiết kế |
| B-03 | PostgREST nạp lại schema | Event trigger lo; không chạy thêm `notify` |
| B-04 | PG16 (CI) khác PG17 (staging) | Không thấy khác biệt ảnh hưởng; hậu kiểm gọi thử hai hàm thuần |
| B-05 | Còn vài phép kiểm phụ thuộc nên chạy | Đã chạy, đạt (mục 2 ở trên) |
| B-06 | Hook pre-request và các bước kiểm có liệt kê hàm | Không gãy; không sửa |
| B-07 | Comment trong file và README ghi "ba hàm", thực tế năm hàm (ba RPC, hai hàm phụ) | design.md sửa ngay; comment SQL và README sửa ở PR code sau, vì file SQL đã áp đúng blob đã review |

### Áp

- Nội dung dán vào editor là `set lock_timeout = '5s';` cộng file nguyên vẹn. AI so SHA-256 phần file trong editor với file trên `main` ngay trong trình duyệt: khớp.
- Supabase hiện cảnh báo "destructive operations" do chuỗi `delete from` trong thân hàm và lệnh `revoke`; reviewer đã dự kiến ở B-01. AI xác nhận chạy.
- Kết quả: `Success. No rows returned`.

### Hậu kiểm, chỉ đọc

Truy vấn theo B-07 của báo cáo review, 64 dòng, AI so với giá trị mong đợi ngay trong trình duyệt; không dòng nào lệch:
- Năm hàm có, chủ sở hữu `postgres`, `search_path=pg_catalog`; ba hàm `public` là security definer.
- MD5 thân năm hàm khớp với thân hàm trong file trên `main`.
- Quyền EXECUTE: chỉ `authenticated` với `permission_issue_pairing_code`; chỉ `service_role` với `pairing_redeem_code` và `pairing_confirm_session`; hai hàm `private` không cấp cho ai ngoài chủ sở hữu.
- Hai bảng có, bật RLS, 0 policy, 0 dòng, không cấp quyền cho ai ngoài chủ sở hữu; không vai trò API nào có quyền nào trên bảng. Sequence của `store_pairing_attempts` cũng không cấp cho ai.
- Hai khóa ngoại `ON DELETE CASCADE` tới `stores(id)` và `employees(store_id, id)`.
- Hàm thuần: `pairing_epoch_ms('2026-12-16 00:00:00+00')` = 1797379200000; `pairing_source_net` cho IPv4, IPv4 ánh xạ trong IPv6 và IPv6 ra `/32`, `/32`, `/64` đúng mong đợi.

### Hoàn tác

Tắt cờ Edge trước, rồi chạy lúc vắng request (script ở cuối [báo cáo review](review-sql-qrp-t15.md)): `drop function` năm hàm, `drop table` hai bảng, không `cascade`, có `lock_timeout`, sau đó `notify pgrst, 'reload schema'`.

### Giới hạn

- Chưa gọi thử RPC qua PostgREST hay Edge Function; bước 2 (triển khai Edge với cờ QR tắt) và bước kiểm endpoint sẽ kiểm.
- CI chạy file này trên PostgreSQL 16.15; trên staging 17.11 chỉ kiểm bằng hậu kiểm ở trên.
- Supabase tự lưu truy vấn của tab SQL Editor vào mục PRIVATE ("Untitled query"). Các truy vấn không chứa khóa hay token.

## Bước 2: triển khai Edge Function `owner-provisioning`, cờ QR tắt

- **Ngày:** 16/12/2026.
- **Đồng ý của Linh:** AI hỏi "Làm tiếp bước 2: triển khai Edge owner-provisioning từ a7844fe, cờ QR tắt?". Linh trả lời "Làm bước 2".
- **Nguồn:** thư mục `supabase/functions/owner-provisioning` và `supabase/config.toml` ở commit `main` `a7844fe`, xuất bằng `git -c core.autocrlf=false archive` để giữ đúng byte của git (LF). AI so SHA-256 từng file với blob git: khớp.
- **Người chạy:** Linh đăng nhập Supabase CLI 3.6.0 và chạy lệnh deploy trong terminal của mình; AI không thấy token. Lệnh:
  `npx supabase@3.6.0 functions deploy owner-provisioning --remote=ineckiashpwloncxnbqx --use-api --no-verify-jwt --workdir <thư mục xuất a7844fe>`.
  Output: đúng project, đúng một function, tải lên 6 file (`index.ts`, `smtp.ts`, `handler.ts`, `pairing.ts`, `rotation.ts`, `auth-create-error.ts`).

### Rà trước khi deploy

1. **Bản đang chạy:** tab Code của Dashboard có 5 file, deploy lần cuối 14 ngày trước. SHA-256 từng file khớp blob git ở `e5147b9` (commit cuối đổi function này trước QR). Vậy bản mới chỉ khác ở phần QR: `pairing.ts` mới, `handler.ts` và `index.ts` thêm dòng.
2. **Cài đặt:** "Verify JWT with legacy secret" tắt, khớp `verify_jwt = false` trong `config.toml`. Secret `POS_CAFE_QR_PAIRING_ENABLED` chưa có; `SUPABASE_ANON_KEY` có. AI chỉ đọc tên secret, không đọc giá trị.
3. **AI review độc lập:** một subagent reviewer kết luận `SAFE TO DEPLOY`, chín ghi chú không chặn. Xem [báo cáo](review-edge-qrp-t15.md).

| Ghi chú | Nội dung | Xử lý |
|---|---|---|
| E-01 | Worktree có file CRLF do `core.autocrlf`, so byte sau deploy sẽ lệch giả | Deploy từ bản xuất LF của `a7844fe`; bản lùi lại `e5147b9` cũng xuất LF |
| E-02 | Khi cờ tắt, mọi luồng cũ giữ nguyên hành vi; không có code mới throw lúc nạp module | Thông tin |
| E-03 | Probe không ghi, giá trị mong đợi đúng | Thông tin |
| E-04 | Thêm probe cấu hình và header | Thêm P11–P18 và ba header |
| E-05 | Cách xác nhận cờ có hiệu lực mà không ghi | Dùng ở bước bật cờ |
| E-06 | Lệnh deploy: có tên function, không `--prune`, `--remote=` có dấu bằng | Output xác nhận đúng project và một function |
| E-07 | Lùi lại: bỏ cờ trước, redeploy `e5147b9` khi luồng cũ hồi quy | Bản xuất `e5147b9` để sẵn |
| E-08 | Rủi ro cho demo thấp; chờ isolate cũ hết | Chạy probe hai lần sau deploy |
| E-09 | Staging thiếu secret TTL của luồng đổi Store Key, luồng này đang tắt | Có từ trước; ảnh hưởng TC-QRP-09 (d), hỏi Linh trước ca đó |

### Probe trước và sau deploy

Script probe gửi 18 request tới function, không dùng khóa, không request nào đi tới RPC ghi dữ liệu (P9 gọi `owner_get_create_status`, chỉ đọc). So status, body và các header `access-control-allow-origin`, `access-control-allow-headers`, `content-type`, `cache-control`.

| Probe | Trước | Sau |
|---|---|---|
| P1 OPTIONS | 204 | 204 |
| P2 GET | 405 `A_REQUEST_INVALID` | như trước |
| P3 body không phải JSON | 400 `A_REQUEST_INVALID` | như trước |
| P4 `processOwnerWork` không ký | 403 | như trước |
| P5 `forgotStoreKey` | 503 `A_SEND_UNAVAILABLE` | như trước |
| P6 `prepareForgotStoreKey` email sai | 400 `A_EMAIL_INVALID` | như trước |
| P7 `prepareForgotStoreKey` không ký | 503 `A_SEND_UNAVAILABLE` | như trước |
| **P8 `redeemPairingCode` không ký** | 400 `A_REQUEST_INVALID` | **503 `PAIRING_UNAVAILABLE`** (mong đợi) |
| P9 `getCreateStatus` lượt cũ | 200 `not_accepted` | như trước |
| P10 `getCreateStatus` id sai | 400 `A_REQUEST_INVALID` | như trước |
| P11 `requestRotateStoreKeyOtp` | 503 `A_SEND_UNAVAILABLE` (luồng tắt, E-09) | như trước |
| P12 `canResetOwnerPin` | 401 `AUTH_REQUIRED` | như trước |
| P13 `requestCurrentOwnerEmailOtp` | 401 `AUTH_REQUIRED` | như trước |
| P14 `requestOwnershipTransferOtp` | 401 `AUTH_REQUIRED` | như trước |
| P15 `requestCreateStoreOtp` không ký | 503 `A_SEND_UNAVAILABLE` | như trước |
| P16 `verifyAndAcceptCreate` mã sai dạng | 400 `A_OTP_FORMAT_INVALID` | như trước |
| P17 `confirmForgotStoreKeyReceipt` không ký | 503 `A_SEND_UNAVAILABLE` | như trước |
| P18 body quá 8192 byte | 400 `A_REQUEST_INVALID` | như trước |

Probe sau deploy chạy hai lần cách nhau khoảng 20 giây, hai lần giống hệt nhau. Ngoài P8, header và body của 17 probe còn lại giống hệt trước khi deploy.

### Kiểm sau deploy

- Tab Code của Dashboard có đúng 6 file; SHA-256 từng file khớp blob git ở `a7844fe`.
- "Verify JWT with legacy secret" vẫn tắt.
- Log của function có các dòng `booted` (30–52 ms), không có lỗi khởi động hay exception.

### Lùi lại

Redeploy bản xuất LF của `e5147b9` bằng cùng lệnh, `--workdir` trỏ tới bản đó; sau đó P8 phải quay về 400 `A_REQUEST_INVALID`.

### Giới hạn

- Probe không đi qua cổng `/api/owner-otp` có ký, nên chưa chạy thật một luồng chủ quán đầy đủ; các luồng đó không đổi theo phân tích ở E-02 và kết quả probe.
- Bundle được dựng phía server (`--use-api`), có thể kéo bản mới hơn của các dependency phụ của `npm:@supabase/supabase-js@2.45.0` (E-08).

## Kiểm lại sau bước 2

Linh yêu cầu "check lại xem" ngày 16/12/2026. AI chạy lại, chỉ đọc:
- **18 probe Edge:** giống hệt lần chạy ngay sau deploy.
- **Bản demo `pos-cafe-azure.vercel.app`:** trang chính trả 200. Bundle đang phục vụ chứa mã build `6f17840` và không có chuỗi `redeemPairingCode`, tức demo vẫn là bản phát hành trước khi merge PR #89; demo chưa phát hành lại. Qua cổng `/api/owner-otp` của demo:
  - `redeemPairingCode`: 400 `A_REQUEST_INVALID`, vì cổng bản cũ không biết action này. Sau lần phát hành demo kế tiếp từ `main`, cổng mới trả 503 `PAIRING_UNAVAILABLE` trên demo (TC-QRP-27 (e1)).
  - `requestCreateStoreOtp` với email sai: 400 `A_EMAIL_INVALID`. Cổng đã chuyển request tới Edge mới và Edge trả lỗi kiểm email, trước bước kiểm chữ ký và trước RPC; đường từ demo tới Edge mới vẫn chạy.
  - Action lạ: 400 `A_REQUEST_INVALID`.
- **SQL trên staging:** đủ 5 hàm; quyền EXECUTE đúng; `anon`, `authenticated` không đọc được hai bảng; `store_pairing_codes` và `store_pairing_attempts` đều 0 dòng, nên các lần probe P8 không ghi gì; không có lượt đổi Store Key nào đang `pending`.
- **Giới hạn:** chưa có request nào có chữ ký đi qua Edge mới, vì mọi luồng có chữ ký đều ghi dữ liệu. Phần này được kiểm khi chạy các ca trên Preview.

## Bước 3: bật cờ `POS_CAFE_QR_PAIRING_ENABLED=1`

- **Ngày:** 16/12/2026.
- **Đồng ý của Linh:** AI hỏi "Làm tiếp bước 3: bật cờ POS_CAFE_QR_PAIRING_ENABLED=1 trên Edge staging?". Linh trả lời "Làm bước 3".
- **Rà trước:** khi cờ bật, lúc khởi động function chỉ tạo thêm hai client Supabase, không gọi mạng; `SUPABASE_ANON_KEY` có trên staging. Chỉ request `redeemPairingCode` có chữ ký ingress hợp lệ mới đi tới RPC. Lúc bật cờ chưa nơi nào gửi được request đó: demo còn build `6f17840`, chưa có Preview từ `a7844fe`.
- **Người chạy:** Linh, trong terminal đã đăng nhập CLI:
  `npx supabase@3.6.0 secrets set POS_CAFE_QR_PAIRING_ENABLED=1 --remote=ineckiashpwloncxnbqx --workdir <thư mục xuất a7844fe, không có file .env>`.
  Output: đúng project `pos-cafe-permission-staging (ineckiashpwloncxnbqx)`, đặt đúng 1 secret.
- **Kiểm sau khi bật (AI, chỉ đọc):**
  - Trang Secrets có 19 tên; tên mới duy nhất là `POS_CAFE_QR_PAIRING_ENABLED`. AI không đọc giá trị.
  - 18 probe giống hệt lúc cờ tắt. Probe không chữ ký không phân biệt được cờ bật hay tắt; xác nhận cờ có hiệu lực ở bước 4 (E-05).
  - Log có các dòng `shutdown` và `booted` mới, không có dòng `QR pairing disabled`, không có lỗi hay exception.
- **Tắt cờ (lùi lại):** `npx supabase@3.6.0 secrets unset POS_CAFE_QR_PAIRING_ENABLED --remote=ineckiashpwloncxnbqx --workdir <cùng thư mục>`.

## Bước 4: tạo Preview và xác nhận cờ có hiệu lực

- **Ngày:** 16/12/2026.
- **Đồng ý của Linh:** sau bước 3, Linh trả lời "Đã bật cờ, bạn check trước rồi làm tiếp". AI chạy workflow; Linh duyệt environment `Preview` ("Đã duyệt").
- **Workflow:** "Frontend Preview (manual)", lần chạy [49742069395](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49742069395), `--ref main`, `source_sha=a7844fed1eccfd364719eb335433621497bc2297`, `ci_run_id=49715379516`, `ci_attempt=1`, `data_mode=supabase`. Chưa dùng `supabase_rotation` (xem E-09).
- **Biên nhận của script:** `status: READY`, `sourceSHA` đúng `a7844fe`, `dataMode: supabase`, `supabaseProjectRef: ineckiashpwloncxnbqx`, `productionRoutingUnchanged: true`, `declaredProtectionUnchanged: true`, `authReadiness: PASS`, `permissionContractReadiness: PASS`, `applicationSmoke: NOT_RUN`. `configurationSha256` trùng lần Preview `supabase` ngày 11/12/2026. Deployment `dpl_BozB…`; URL Preview (che): `https://pos-cafe-gkpg…vercel.app`.
- **Kiểm của AI:**
  - Mở Preview trong Chrome của Linh: màn đầu có lựa chọn "Đã có quán" với dòng "Nhập Store Key hoặc ảnh mã QR để ghép máy vào quán hiện có", chân trang ghi "Phiên bản 0.1.0 · a7844fe".
  - Gửi `redeemPairingCode` với mã sai định dạng (10 ký tự) qua `/api/owner-otp` của Preview: 400 `PAIRING_CODE_INVALID`. Cổng Preview ký request; Edge mới nhận chữ ký, cờ QR đang bật, rồi chặn ở bước kiểm định dạng trước RPC (E-05). Nếu cờ tắt hoặc chữ ký sai, kết quả là 503 `PAIRING_UNAVAILABLE`. Như vậy khóa ingress của Preview khớp khóa của Edge.
  - Truy vấn chỉ đọc sau đó: `store_pairing_codes` và `store_pairing_attempts` vẫn 0 dòng.

## Bước 5a: TC-QRP-04 và TC-QRP-21 trên máy tính

- **Ngày:** 16/12/2026, khoảng 14:35–14:38 giờ Việt Nam.
- **Đồng ý của Linh:** AI hỏi lịch chạy ca; Linh chọn "Chạy phần máy tính ngay", TC-QRP-19 chạy sau khi nhóm có mặt. Với TC-QRP-09 (d), Linh chọn "Bật cho ca (d), chạy cuối".
- **Cách chạy:** AI viết script Playwright (Chromium 1.60 có sẵn trên máy, không cài thêm), để ở scratchpad, không đưa vào repo. Linh chạy trong tab terminal của mình:
  - gõ xác nhận `quan-thu-53`;
  - nhập Store Key vào ô ẩn; script chỉ giữ key trong bộ nhớ để dò rò theo danh sách ở testplan (`S_A`, `53-S_A`, `0053-S_A`, không phân biệt hoa thường);
  - trên cửa sổ A, Linh ghép bằng Store Key, nhập PIN, mở Cài đặt → Ghép điện thoại;
  - script đọc mã QR trong bộ nhớ, tải ảnh PNG của panel vào bộ nhớ rồi xóa, chờ tới T0+60 giây, mở link trên cửa sổ B (hồ sơ trống);
  - trên cửa sổ C (hồ sơ trống), Linh ghép bằng Store Key cũ.
  Script không in Store Key, mã ghép, PIN hay token; báo cáo chỉ có giá trị đúng/sai, độ dài, HTTP status và 8 ký tự hex đầu của SHA-256 mã ghép để đối chiếu bảng.
- **Trước khi chạy (SQL chỉ đọc):** quán 53 `active`, `key_generation` = 0, hai bảng ghép 0 dòng, không có lượt đổi key `pending`.
- **Người cấp mã:** quán thử 53 chỉ có nhân viên "Chủ quán", nên mã do chủ quán cấp (`issued_by` có vai trò `owner`). TC-QRP-04 không đòi người cấp là Quản lý.

| Ca | Mong đợi | Kết quả |
|---|---|---|
| TC-QRP-04 | Link mã có origin Preview, token 43 ký tự | Đạt |
| TC-QRP-04 | Mở link lúc T0+60 giây trên hồ sơ mới | Mở lúc T0+60 giây |
| TC-QRP-04 | Lúc gửi `redeemPairingCode`, `location.href` không còn `#` | Đạt (`NO_HASH`) |
| TC-QRP-04 | `pairing-status` hiện "Đang ghép máy bằng mã QR…", có toast "Đã ghép thiết bị", vào màn nhập PIN của quán A | Đạt; màn PIN ghi "Cửa hàng #0053", chân trang "Phiên bản 0.1.0 · a7844fe" |
| TC-QRP-04 | Không phản hồi mạng nào chứa Store Key | Đạt: 17 phản hồi của máy B, 0 có key; lời gọi `/api/owner-otp` trả 200 |
| TC-QRP-04 | `redeem_count` tăng 1 | Đạt: dòng mã có `redeem_count` = 1 |
| TC-QRP-21 | Bảng chỉ có `token_hash` 32 byte, khác `sha256` của key | Đạt: 1 dòng mã quán 53, `token_hash` 32 byte, 8 ký tự hex đầu khớp SHA-256 của mã ghép (mã ghép khác key, link không chứa key); thời hạn 300 giây |
| TC-QRP-21 | Không nơi nào có Store Key | Đạt: link mã, byte ảnh PNG, phản hồi mạng của A (`permission_issue_pairing_code` 200) và B, `localStorage`/`sessionStorage` của A và B đều không có |
| TC-QRP-21 | Sau khi dùng, token không còn trong URL, storage, log | Đạt: URL của B không có `#` và token; storage A, B không có token; 0 phản hồi của B chứa token; log Edge không có chuỗi `pair-token` hay chuỗi 43 ký tự nào, không có lỗi |
| TC-QRP-21 | Store Key cũ vẫn ghép được, `key_generation` không đổi | Đạt: máy C ghép bằng key cũ vào màn PIN; `key_generation` của quán và của dòng mã đều là 0 |

- **Ảnh PNG:** tên `ghep-may-quan-0053-1441.png`, 720 × 960, mã QR trong ảnh trùng mã trên panel. Panel: mã 265 × 265 px, "Hết hạn lúc 14:41", "Còn 5:00".
- **Bản ghi đếm:** `store_pairing_attempts` có 1 dòng sau lượt đổi mã.
- **Giới hạn:**
  - Chữ trong ảnh PNG chỉ được kiểm bằng nội dung mã QR và byte của file, không đọc chữ (OCR).
  - Log Edge chỉ xem trên trang Logs của Dashboard (50 dòng gần nhất).
  - Ảnh màn PIN của máy B lưu ở scratchpad của AI, không đưa vào repo vì có URL Preview ở báo cáo đi kèm; biên bản chỉ ghi kết luận.
- **Dọn:** các máy A, B, C là hồ sơ Chromium tạm, đã đóng cùng trình duyệt. Mã hết hạn lúc 14:41 và tự dọn. Phiên đã cấp cho A, B, C chưa thu hồi; gom vào bước dọn chung cuối QRP-T15.

## Bước 5b: bật luồng đổi Store Key cho TC-QRP-09

- **Ngày:** 16/12/2026, khoảng 14:45–15:12 giờ Việt Nam.
- **Đồng ý của Linh:** Linh chọn "Bắt đầu chuẩn bị", rồi nhờ AI làm thay các bước tay: "bạn có thể thêm giúp tôi được không? hoặc làm sao giảm bước tôi phải thực hiện tay xuống ít nhất có thể". Linh nối thêm Chrome đăng nhập tài khoản Vercel của team vào Claude in Chrome; Linh duyệt environment `Preview`.
- **Tiền kiểm (AI, chỉ đọc):** SQL luồng đổi key có đủ trên staging (5 hàm lõi, 5 hàm OTP, 4 hàm thư, 6 bảng); 4 lượt đổi key cũ đều `completed`, 0 lượt `pending`/`applied`; 0 thư `queued`/`sending`/`unknown`; quán 53 `active`, thế hệ 0, chưa đổi key lần nào; cron `pos-cafe-owner-work` chạy thành công. Trang Authentication → Sessions: access token hết hạn sau 3600 giây.
- **Các bước, theo `scripts/project-preview.README.md`:**
  1. AI thêm biến Config `POS_PREVIEW_OWNER_RECOVERY=1` trên Vercel, chỉ môi trường Preview, không giới hạn branch, qua Chrome của Linh. Trước đó biến chưa có. AI không bấm "Redeploy" mà Vercel gợi ý.
  2. AI chạy workflow "Frontend Preview (manual)" lần [49748464984](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49748464984), `source_sha` `a7844fe`, `data_mode=supabase_rotation`. Biên nhận: `status: READY`, `ownerRecovery: true`, `productionRoutingUnchanged: true`, `declaredProtectionUnchanged: true`, Auth và hợp đồng quyền PASS. Deployment `dpl_5tsC…`; URL (che) `https://pos-cafe-d6k2…vercel.app`.
  3. Ngay sau khi build xong, AI xóa biến `POS_PREVIEW_OWNER_RECOVERY` và tải lại trang: biến không còn; còn đúng ba biến `POS_PREVIEW_DATA_MODE`, `POS_PREVIEW_SUPABASE_URL`, `POS_PREVIEW_SUPABASE_PUBLISHABLE_KEY` như trước.
  4. Bundle của Preview mới có mã `a7844fe`, chữ "Đổi Store Key", action `requestRotateStoreKeyOtp` và `redeemPairingCode`.
  5. Kiểm lại ngay trước khi bật: 0 lượt đổi key mở, 0 thư mở, quán 53 thế hệ 0.
  6. AI chạy `npx supabase@3.6.0 secrets set POS_CAFE_STORE_ROTATION_ACCESS_TOKEN_TTL_SECONDS=3600 --remote=ineckiashpwloncxnbqx --workdir <thư mục xuất a7844fe> --yes` trong tab terminal, dùng phiên CLI Linh đã đăng nhập; AI không thấy access token. Output: đúng project, đặt 1 secret.
- **Kiểm sau khi bật:** trang Secrets có 20 tên, có tên mới và vẫn có `POS_CAFE_QR_PAIRING_ENABLED`. 18 probe: chỉ P11 (`requestRotateStoreKeyOtp` không đăng nhập) đổi từ 503 `A_SEND_UNAVAILABLE` sang 401 `AUTH_REQUIRED`, đúng với luồng đã bật; 17 probe còn lại giữ nguyên. Log có dòng khởi động mới, không có `Invalid store rotation configuration` hay lỗi.
- **Phạm vi:** secret này bật luồng đổi key và lane thư đổi key cho cả project staging. Bản demo không có nút đổi key (build không có `VITE_OWNER_RECOVERY`); request vẫn cần phiên quán, phiên nhân viên và vai trò chủ.
- **Tắt lại sau khi xong ca:** chờ 0 lượt mở và 0 thư mở, rồi `npx supabase@3.6.0 secrets unset POS_CAFE_STORE_ROTATION_ACCESS_TOKEN_TTL_SECONDS --remote=ineckiashpwloncxnbqx --workdir <cùng thư mục>`.

## Bước 5c: TC-QRP-09 (a) và (d)

- **Ngày:** 16/12/2026, khoảng 15:31–15:38 giờ Việt Nam.
- **Đồng ý của Linh:** AI hỏi cách giữ token của D1 và thời điểm chạy. Linh chọn "Script giữ token" và "Chạy ngay".
- **Lệch so với testplan (d):** testplan ghi Linh chép access token, refresh token và token phiên nhân viên của D1 vào biến môi trường terminal. Theo lựa chọn của Linh, script Playwright điều khiển D1 giữ ba giá trị này trong bộ nhớ: đọc từ request `permission_issue_pairing_code` của chính D1 và từ `localStorage`, rồi đóng cửa sổ D1 để SDK của D1 không tự làm mới hay xóa phiên trong lúc chạy. Script không in, không ghi file token; báo cáo chỉ có HTTP status, `ok`, mã lỗi và số giây còn lại của access token. Testplan TC-QRP-09 (d) đã ghi chú lượt chạy này.
- **Cách chạy:** Linh chạy script trong tab terminal của mình. Các cửa sổ có nhãn MÁY D1, D2, E, F. Lần chạy đầu bị AI dừng ở bước xác nhận quán, trước mọi thao tác ghép hay đổi key, vì hai cửa sổ D1 và D2 nằm chồng lên nhau; AI thêm nhãn, xếp cửa sổ rồi chạy lại.
  1. Trên D1 và D2, Linh ghép bằng Store Key cũ và nhập PIN chủ quán. Quán thử 53 chỉ có nhân viên "Chủ quán", nên "Quản lý A1" trong testplan được thay bằng chủ quán.
  2. Trên D2, Linh mở Đổi Store Key, nhập tên quán, nhận OTP qua hộp thư của chủ quán và gõ OTP, chưa xác nhận.
  3. Trên D1, Linh mở Ghép điện thoại: mã cấp lúc T0 = 15:33:57. Script giữ link mã và token của D1 (access token còn 3475 giây), rồi đóng D1.
  4. Trên D2, Linh xác nhận OTP; lượt đổi key `applied` lúc T0+40,5 giây (theo `applied_at`), muộn hơn mốc T0+30 giây của testplan nhưng vẫn trước lúc đổi mã ở T0+60 giây. Linh lưu key mới vào trình quản lý mật khẩu và bấm "Dùng key mới trên máy này".
  5. Script mở link mã trên máy E (hồ sơ trống) đúng T0+60 giây; sau đó gọi làm mới phiên và RPC tạo mã bằng token cũ của D1.
  6. Trên D2, Linh nhập PIN và mở Ghép điện thoại. Trên máy F (hồ sơ trống), Linh ghép bằng Store Key mới.

| Ca | Mong đợi | Kết quả |
|---|---|---|
| (a) | Đổi mã cấp trước lượt đổi key trả `PAIRING_CODE_INVALID`, không có phiên mới | Đạt: cổng `/api/owner-otp` trả 400 `PAIRING_CODE_INVALID`; màn ghép hiện "Mã QR đã hết hạn hoặc không còn hiệu lực. Nhờ quản lý mở mã mới trong Cài đặt."; không vào màn PIN; dòng mã thế hệ 0 có `redeem_count` = 0 |
| (a) | Key mới vẫn ghép được bằng ô nhập | Đạt: máy F vào màn PIN |
| (d) | Làm mới phiên D1 thất bại | Đạt: HTTP 400 `refresh_token_not_found`, không cấp phiên mới |
| (d) | Không còn dòng `auth.sessions` của quán tạo trước `applied_at` | Đạt: 0 dòng (2 dòng tạo sau `applied_at`, của D2 và F) |
| (d) | RPC tạo mã bằng token D1 trả HTTP 200, body `AUTH_REQUIRED`, không có dòng mã mới | Đạt: HTTP 200, `ok: false`, `AUTH_REQUIRED`; access token của D1 còn 3404 giây lúc gọi nên không phải lỗi hết hạn; không có dòng mã nào của D1 sau `applied_at` |
| (d) | D2 tạo được mã, không gặp `AUTH_REQUIRED` | Đạt: D2 hiện mã QR; dòng mã thế hệ 1, cấp sau `applied_at` |

- **Hậu kiểm SQL (AI, chỉ đọc):** lượt đổi key của quán 53 `completed` lúc 15:35:02, thế hệ 1; `stores.key_generation` = 1; thư `rotation_otp` và `rotation_store_key` đều `submitted`; toàn staging 0 thư `queued`/`sending`/`unknown`, 0 lượt đổi key `pending`/`applied`. Một truy vấn hậu kiểm đầu báo lỗi cột `created_at` không có trong `private.mail_dispatches` và không chạy; AI bỏ điều kiện đó và chạy lại.
- **Tắt luồng đổi key:** sau khi hàng đợi trống, AI chạy `npx supabase@3.6.0 secrets unset POS_CAFE_STORE_ROTATION_ACCESS_TOKEN_TTL_SECONDS ... --yes`; output: đúng project, gỡ 1 secret. Trang Secrets còn 19 tên, không còn tên TTL, vẫn có `POS_CAFE_QR_PAIRING_ENABLED`. 18 probe giống hệt lúc cờ QR bật và chưa có TTL (P11 trở lại 503). Log Edge không có lỗi, không có `pair-token`, chuỗi 43 ký tự hay chuỗi dạng JWT.
- **Giới hạn:** mốc "key mới hiện trên D2" lấy theo lúc Linh nhấn Enter; mốc chính xác dùng `applied_at` trong DB. Ảnh màn E lưu ở scratchpad của AI, không đưa vào repo.
- **Dọn còn lại:** phiên của D2 và F (tạo sau khi đổi key) chưa thu hồi, gom vào bước dọn chung. Quán 53 giờ dùng Store Key mới, Linh giữ trong trình quản lý mật khẩu.

## Bước tiếp theo

5d. TC-QRP-19 trên điện thoại thật khi nhóm có mặt, trên Preview `supabase` của bước 4 (`pos-cafe-gkpg…`). Quán 53 đã đổi key ở bước 5c; ghép bằng Store Key mới.
6. Dọn sau khi chạy ca: bỏ ghép các máy thử, thu hồi phiên đã cấp. Đăng xuất Supabase CLI. Hỏi Linh về việc giữ hay tắt cờ `POS_CAFE_QR_PAIRING_ENABLED` sau QRP-T15.
