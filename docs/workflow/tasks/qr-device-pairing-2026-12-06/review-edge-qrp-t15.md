# Review trước khi triển khai Edge Function, QRP-T15

Báo cáo của một subagent reviewer độc lập ngày 16/12/2026, giữ nguyên văn. AI điều phối chỉ bỏ thụt lề khi chuyển và thêm phần đầu này. Reviewer chỉ đọc repo, brief và file probe; không chạy CLI, không gọi mạng. Kết quả deploy và probe ghi ở [biên bản QRP-T15](qrp-t15-staging.md).

SAFE TO DEPLOY

Kết luận: khi cờ `POS_CAFE_QR_PAIRING_ENABLED` chưa đặt, mọi request path cũ giữ nguyên hành vi như e5147b9. Không có code mới nào có thể throw lúc nạp module. Các probe đều không ghi gì. Không có lỗi chặn. Trước khi deploy cần chỉnh cách so SHA (E-01) và nên bổ sung probe cấu hình (E-04).

**Findings**

**E-01 (non-blocking, phải sửa cách kiểm): Working tree có cả file CRLF lẫn LF, nên so SHA sau deploy sẽ báo lệch giả.**
- `core.autocrlf=true`, không có `.gitattributes`.
- Trong worktree, `auth-create-error.ts`, `rotation.ts`, `smtp.ts`, `local.test.ts` và `config.toml` là CRLF, khác blob git. `handler.ts`, `index.ts`, `pairing.ts` là LF, trùng blob.
- Bản rollback `qrp-t15/rollback-e5147b9` toàn bộ là CRLF. Sau khi bỏ `\r` thì từng file trùng đúng blob e5147b9, kể cả `config.toml`, nên nội dung đúng.
- Bằng chứng: `file supabase/functions/owner-provisioning/*.ts`; so `sha256sum` worktree với `git show HEAD:` (auth-create-error 7cd1… so với 116499…).
- CLI upload đúng byte trên đĩa. Nếu so file trên Dashboard với `git show a7844fe:…`, ba file trên sẽ lệch dù không có gì đổi.
- Về hành vi thì vô hại: ECMAScript chuẩn hóa CRLF trong template literal và line continuation, và không file nào đọc chính nó.
- Sửa: so SHA sau khi bỏ `\r` ở cả hai phía. Hoặc so với byte working tree, rồi ghi rõ cách chuẩn hóa vào biên bản. Cũng cần xác nhận lần so "deployed == e5147b9" trước đây dùng cách chuẩn hóa nào.

**E-02 (non-blocking, thông tin): Kiểm từng điểm của câu 1, không có thay đổi hành vi khi cờ tắt.**
- `index.ts:99`: `pairingConfig()` trả `undefined` ngay khi cờ khác "1", không tạo client, không throw. Khi cờ bật mà thiếu anon key thì chỉ ghi một dòng `console.error` rồi trả `undefined` (`index.ts:103-106`).
- `pairing.ts` không import gì và không có code chạy ở top-level ngoài khai báo hằng.
- Import `node:net` và `npm:@supabase/supabase-js@2.45.0` có sẵn từ e5147b9, diff chỉ thêm dòng.
- Những chỗ có thể throw lúc nạp vẫn như cũ: `key()` cho 5 secret, đều có mặt; `rotationConfig()` trả `undefined` vì không có secret TTL.
- `handler.ts:64-65`: `Object.hasOwn(PAIRING_ERROR_STATUS, code)` chỉ khớp 4 mã `PAIRING_*`, nên status của mọi mã cũ không đổi.
- `handler.ts:51`: set `errors` thêm 4 mã `PAIRING_*`. Set này chỉ ảnh hưởng `dbError` (`handler.ts:189-190`). Không RPC owner cũ nào trả được các mã đó, vì `store-pairing-code.sql` chỉ dùng `create function`, tức chỉ tạo hàm mới và không sửa hàm cũ.
- `handler.ts:659`: nhánh sớm chỉ bắt `action === "redeemPairingCode"` và nằm sau bước đọc body/parse JSON. `handleRedeemPairing` (`handler.ts:633-645`) tự có try/catch và trả 503 ngay ở dòng 635 khi `deps.pairing` không có.

**E-03 (non-blocking): Probe không ghi gì và giá trị mong đợi đúng.**
- P1–P3 dừng trước khi đọc body hoặc khi parse JSON.
- P4 trả 403 trước mọi RPC.
- P5 trả sớm ở `handler.ts:706`.
- P6 dừng ở `emailOf`. P7 dừng ở `verifyIngress` trước RPC.
- P8 bản cũ rơi xuống kiểm `attemptId` nên ra 400 `A_REQUEST_INVALID`. Bản mới dừng ở dòng 635 và ra 503 `PAIRING_UNAVAILABLE` (`pairing.ts:9`), body `{"ok":false,"code":"PAIRING_UNAVAILABLE"}`, không có `serverNow`. Khớp với mong đợi.
- P9: `owner_get_create_status` (`supabase/candidate/owner-provisioning-verify.sql:210-232`) khai báo volatile nhưng trên nhánh này chỉ có SELECT và `pg_advisory_xact_lock`, không có DML. Attempt ngày 01/12 cũ hơn 30 phút nên ra `not_accepted`. Hàm `owner_uuid_v7_time` là immutable.
- P10 dừng ở regex uuid7.
- Sau khi bật cờ, P8 không ký vẫn ra 503 vì `verifyIngress` thất bại, nên P8 không phân biệt được cờ bật hay tắt (xem E-05).

**E-04 (non-blocking, khuyến nghị): Thêm probe không ghi để bắt hồi quy cấu hình lúc boot.**
- Cả bốn probe đầu dừng trước mọi lời gọi mạng, vì thiếu header Authorization nên trả lỗi ngay:
  - P11 `{action:"requestRotateStoreKeyOtp"}`: 503 `A_SEND_UNAVAILABLE` nếu rotation tắt, 401 `AUTH_REQUIRED` nếu bật.
  - P12 `{action:"canResetOwnerPin"}`: 401 nếu cờ PIN bật, 503 `CREATE_VERIFY_UNAVAILABLE` nếu tắt.
  - P13 `{action:"requestCurrentOwnerEmailOtp"}`: dùng cho cờ email change.
  - P14 `{action:"requestOwnershipTransferOtp"}`: dùng cho cờ transfer.
- P15 `requestCreateStoreOtp` với requestId uuid7, intentId uuid4, form hợp lệ và không ký: ra 503 `A_SEND_UNAVAILABLE`. Probe này đi qua `formOf` và `verifyIngress` của luồng tạo quán trên demo, dừng trước RPC.
- P16 `verifyAndAcceptCreate` với code "abc": ra 400 `A_OTP_FORMAT_INVALID` trước RPC.
- P17 `confirmForgotStoreKeyReceipt` với uuid4, không ký: ra 503.
- P18 body lớn hơn 8192 byte: ra 400 `A_REQUEST_INVALID`.
- Nên ghi thêm các header `cache-control`, `access-control-allow-headers` và `content-type` để so trước/sau.

**E-05 (non-blocking): Cách xác nhận cờ đã có hiệu lực sau khi đặt `POS_CAFE_QR_PAIRING_ENABLED=1`.**
- Design dòng 413 gợi ý dùng token giả dài 43 ký tự. Khi cờ bật và request đã ký, token đó qua regex rồi gọi `pairing_redeem_code`, hàm này ghi một dòng `store_pairing_attempts`.
- Cách không ghi: qua Protected Preview `/api/owner-otp` (Vercel tự ký, AI không cần thấy key), gửi một token sai định dạng, ví dụ 10 ký tự. Cờ bật thì ra 400 `PAIRING_CODE_INVALID` vì regex ở `handler.ts:639` chặn sau `verifyIngress` và trước RPC. Cờ tắt thì ra 503.

**E-06 (non-blocking, CLI): Lệnh deploy dùng được, nhưng tôi chưa kiểm được trực tiếp hành vi của bản 3.6.0.**
- Có tên function nên chỉ deploy `owner-provisioning`. Nếu bỏ tên, CLI deploy mọi function, gồm cả menu-image-gateway và menu-image-public.
- Không có `--prune`, đúng như cần. Không thêm `--prune` hay `--yes`.
- Giữ `--remote=<ref>` có dấu `=`. Viết cách bằng dấu cách thì ref có thể bị hiểu thành tên function thứ hai.
- `--no-verify-jwt` khớp `config.toml` (`verify_jwt=false`) và giữ "Verify JWT" ở trạng thái OFF.
- `--workdir` trỏ vào thư mục chứa `supabase/config.toml`, có entrypoint `./functions/owner-provisioning/index.ts`. Thư mục rollback cũng đúng cấu trúc này.
- Với `--use-api`, theo hành vi đã biết của CLI v2, CLI đi theo import graph từ entrypoint. Vậy sẽ upload 6 file: 5 file cũ cộng `pairing.ts`. `local.test.ts` không được import nên không upload; nếu có upload thì cũng không chạy.
- Không có `deno.json`, `deno.lock`, import map hay file `.env` trong `supabase/`; chỉ có `.env.example` ở root. `functions deploy` không đụng tới secrets.
- CLI có thể ghi vào `supabase/.temp/`, thư mục này đã bị gitignore.
- Sửa: khi chạy, xem output có ghi đúng project ref và chỉ một function không. Sau deploy, xem tab Code có đúng 6 file không.

**E-07 (non-blocking): Rollback dùng được, còn vài điểm nên bổ sung.**
- `config.toml` ở e5147b9 trùng bản hiện tại sau khi bỏ CRLF.
- e5147b9 là ancestor của origin/main, nên nếu scratchpad bị dọn thì tạo lại được bằng `git archive e5147b9 supabase/config.toml supabase/functions/owner-provisioning`.
- Phanh nhanh nhất là bỏ cờ. Chỉ redeploy e5147b9 khi luồng cũ bị hồi quy.
- Sau rollback, kiểm P8 quay về 400 `A_REQUEST_INVALID`.
- Giữ phiên `supabase login` còn hiệu lực cho tới khi chạy xong probe sau deploy.

**E-08 (non-blocking, rủi ro cho demo):**
- Deploy thất bại lúc bundle thì bản cũ vẫn chạy. Deploy thành công thì request mới vào bản mới.
- Cold start gần như không đổi: cùng import, chỉ thêm một file nhỏ.
- Rủi ro duy nhất của `--use-api` là bundler phía server resolve lại `npm:@supabase/supabase-js@2.45.0` mà không có lock. Các gói `@supabase/*` được pin chính xác, chỉ các dependency phụ như ws hay whatwg-url có thể lên bản mới hơn, mà đường chạy trong Edge không dùng tới chúng.
- `api/owner-otp.js` trên bản demo production vẫn chặn `redeemPairingCode`, nên phía demo không thấy đổi gì.
- Sau deploy, chờ khoảng 30 giây rồi chạy lại P8 vài lần, phòng khi isolate cũ còn đang phục vụ.

**E-09 (non-blocking, ngoài deploy nhưng ảnh hưởng QRP-T15):**
- Không có secret `POS_CAFE_STORE_ROTATION_ACCESS_TOKEN_TTL_SECONDS`. Vì vậy `rotationConfig()` trả `undefined` (`index.ts:37-38`) và luồng "đổi Store Key" trên staging hiện trả `A_SEND_UNAVAILABLE` / `CREATE_VERIFY_UNAVAILABLE`.
- Tình trạng này có từ trước, không do lần deploy này gây ra. Nhưng TC-QRP-09 (d) cần đổi Store Key của quán thử, nên cần Linh xác nhận trước khi chạy ca đó.
- P11 trong E-04 sẽ cho thấy trạng thái này.

**Lệnh đã chạy (chỉ đọc):** `git log/status/diff/show/config/check-ignore/merge-base/branch -r --contains`, `sed`, `grep`, `cat`, `ls`, `file`, `sha256sum`, `tr -d '\r'`, trên worktree, trên `qrp-t15/rollback-e5147b9` và `edge-probe.mjs`. Tôi có đọc tasks.md và design.md của change `add-qr-device-pairing` trong docs-local. Không sửa, commit, fetch hay push gì; không chạy CLI hay gọi mạng.

**Giới hạn:**
- Hành vi CLI 3.6.0 (`--remote`, `--use-api` đi theo import graph, `--workdir`) dựa trên phần help ghi trong brief và hành vi đã biết của CLI v2, tôi chưa kiểm trực tiếp.
- Thân các hàm SQL trên staging được giả định trùng file trong `supabase/candidate`.
- Không chạy type-check Deno.
- Không đọc được giá trị secret, nên trạng thái các cờ cũ suy ra từ tên secret có mặt.
