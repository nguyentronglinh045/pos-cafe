# Báo cáo review — vòng spec 8 — reviewer B

Lưu nguyên văn báo cáo của subagent reviewer ngày 07/12/2026. AI điều phối chỉ khôi phục các ký tự bị mã hóa khi chuyển (`&lt;`, `&gt;`) và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: APPROVE.** Không còn finding chặn. B-29 đã đóng. B-30 còn sót một task (ghi thành B-35). Ba finding mới B-35, B-36 và B-37 đều không chặn.

Phạm vi đã đọc:
- Docs: `D:/Workspace/pos-cafe-de-tai-docs-local`, HEAD `971a1caf42005684b277c6e719ddfa9ee29b6904`.
- Code: `D:/Workspace/pos-cafe/.claude/worktrees/store-key-qr-login-35294f` tại `main@29852a5`.
- Diff: tôi tự diff `qrp-r7/` với `qrp-r8/`, không dựa vào `r7r8.diff`.

Tôi chỉ đọc, không sửa file nào, không gọi mạng, không chạm Supabase hay staging. Nhận định về database là theo mã nguồn, không phải trạng thái thật của staging.

## Kiểm hash

- **Đầu vòng:**
  - `sha256sum -c` trên `C:/Users/nguye/AppData/Local/Temp/claude/s/992633370098/scratchpad/qrp-candidate-r8.sha256` từ thư mục docs cho 23/23 OK.
  - Kiểm cùng manifest trong `qrp-r8/` cũng cho 23/23 OK.
- **Cuối vòng:** 23/23 OK, HEAD không đổi.
- `git status`: ngoài candidate chỉ có `docs/workflow/tasks/README.md` (đã sửa) và `trace_out.txt`.
- So với vòng 7, có 8 file đổi và 2 file mới (`review-r7-a.md`, `review-r7-b.md`).
- `review-r7-b.md` khớp nguyên văn báo cáo vòng 7 của tôi. Điều phối chỉ thêm một dòng ghi chú ở đầu.

## Trạng thái finding vòng 7 của B

| Finding | Trạng thái | Căn cứ |
|---|---|---|
| B-29 (chặn) | **Đã đóng** | Xem mục 1 bên dưới |
| B-30 | **Đóng một phần**: thiếu QRP-T13, ghi ở B-35 | Đầu `tasks.md`, T04, T05, T08, T11, T16 |
| B-31 | **Đã đóng** | `design.md` mục Rủi ro; `tasks.md` T16 Lùi lại |
| B-32 | **Đã đóng** | `tasks.md` T16 tách điều kiện bắt đầu và điều kiện merge/phát hành; `proposal.md` DEC-QRP-12 |
| B-33 | **Đã đóng** | `testplan.md:24`, TC-29 (c); `traceability.md`; `tasks.md` T16 |
| B-34 | **Đã đóng**, còn ghi chú độ chính xác ở B-37 | Proposal PIN câu 1, câu 5, câu 7, mục "Ràng buộc cho bước viết đặc tả" |

## Đánh giá theo trọng tâm

### 1. B-29: TC-27 (e1), (e2), (e3) và scenario mới
- (e2) liệt kê đủ sáu action khớp `api/owner-otp.js:76`: `forgotStoreKey`, `confirmForgotStoreKeyReceipt`, `requestOwnerPinResetOtp`, `requestOwnershipTransferOtp`, `requestCurrentOwnerEmailOtp`, `requestNewOwnerEmailOtp`.
- Mong đợi ở cả hai giai đoạn: 503, `code` là `A_SEND_UNAVAILABLE`, và 0 lời gọi `fetchImpl`.
- (e3) yêu cầu create và rotate mỗi action có đúng 1 lời gọi `fetchImpl`, header `apikey` là khóa demo. Điều này khớp `owner-otp.js:75,91`.
- Scenario "Action đang bị chặn trên bản demo vẫn bị chặn" phủ cả trước và sau bước phát hành.
- T05 chạy toàn bộ TC-27. T16 trỏ tới (e2) và (e3). Traceability R11 đã thêm dòng tương ứng.
- Một điểm chưa chặt về điều kiện "hợp lệ" của request ghi ở B-36.

### 2. B-30 đến B-34
- **Hash `ci/release-policy.json`:**
  - Dòng 19–20, 27, 75–76 ghi trong `tasks.md` đúng với file.
  - Mapping đúng: T04 sửa `project-preview.mjs`, T05 sửa `owner-otp.js`, T08 và T11 sửa `package.json` và `package-lock.json`, T16 sửa ba script.
  - Còn thiếu T13 (B-35).
- **Export hằng `domain`:**
  - Module `scripts/project-public-demo.mjs` không có side effect khi import. Dòng 1–22 chỉ khai báo hằng và hàm.
  - Lệnh phát hành nằm sau guard entry ở dòng 129–131, nên test import được mà không chạy phát hành.
- **Tắt nhanh:**
  - Cờ được đọc khi nạp module (`index.ts:119-123`).
  - Design đã thêm bước kiểm bằng token giả 43 ký tự, mong đợi 503 `PAIRING_UNAVAILABLE`, chưa đúng thì deploy lại.
  - Mong đợi này khớp `design.md:119` (cờ tắt thì trả `PAIRING_UNAVAILABLE`).
- **Gỡ hẳn:** design đã ghi cách này không tức thời, vì cần lượt CI push đạt và qua `project-release.mjs verify`.
- **Điều kiện khóa ingress:**
  - Dẫn chứng đúng: `index.ts:116` nạp một khóa `POS_CAFE_OTP_INGRESS_KEY`, và `handler.ts:149-159` (`verifyIngress`) chỉ kiểm HMAC bằng khóa đó.
  - Nếu hai khóa lệch, Edge từ chối chữ ký. Cổng xếp phản hồi này vào dòng "mọi phản hồi khác" và trả 503 `PAIRING_UNAVAILABLE`, nên TC-29 (b) lỗi như design nói.
  - Linh tự xác nhận và không ghi giá trị khóa ra đâu.

### 3. Điều kiện bắt đầu và điều kiện merge/phát hành của QRP-T16
Các điều kiện này đủ để không mở cổng trên domain chính khi phần server của giới hạn PIN chưa có hiệu lực:
- **Điều kiện bắt đầu:**
  - Vòng code T02–T13 đã `APPROVE`.
  - T15 đạt.
  - Phần server của change PIN đã áp trên staging, và biên bản của change đó đạt, gồm ca chặn 15 phút.
- **PR được tạo sau khi bắt đầu, nên trước khi merge thì:**
  - cổng vẫn chặn redeem trên demo (`owner-otp.js:76` cộng nhánh chặn của T05);
  - build demo không có cờ.
- **Điều kiện merge:**
  - Review PR này `APPROVE`.
  - Giao diện PIN đã có trên domain chính hoặc phát hành cùng lượt.
  - Linh đã xác nhận khóa ingress.
  - Linh sẵn sàng phát hành ngay sau khi merge.
- **Lý do merge là cổng thật:** workflow chỉ phát hành commit ở đầu `main` (`project-public-demo.mjs:56-61`), và `vercel.json` không tự deploy. Tasks và DEC-QRP-12 đã ghi rõ điều này.
- **Nếu Linh chọn làm QR trước:** nếu ở QRP-T00 Linh chọn làm QR trước giới hạn PIN, proposal yêu cầu chấp nhận rủi ro theo phương án (b). Điều kiện của T16 trong `tasks.md` vẫn là mặc định an toàn.

### 4. TC-29 và biên bản
- `testplan.md:24` đã có "PIN nhân viên thử". `tasks.md` T16 cấm ghi Store Key, mã ghép, PIN hay token.
- TC-29 (a) che token. TC-29 (c) chỉ khẳng định bộ đếm và cảnh báo, còn phần chặn 15 phút dựa vào biên bản trên staging (cùng database).
- Không thấy chỗ nào lộ bí mật.

### 5. Proposal giới hạn PIN sau sửa
Các điểm sau đúng với code:
- **Ràng buộc khóa:** `owner-provisioning-suspension.sql:124` gọi `permission_identity_lock`, dẫn tới `pg_advisory_xact_lock` theo quán ở `permission-identity.sql:129-134`.
- **Trả lỗi, không raise:** `suspension.sql:123,127` dùng `return private.permission_failure(...)`.
- **PIN sai định dạng:** `suspension.sql:123` trả `INVALID_PIN` trước khi khóa và tra nhân viên.
- **Câu 7:** `PasscodeScreen.tsx:77-81` chỉ có câu báo riêng cho `INVALID_PIN` và `AUTH_REQUIRED`; mã khác đi qua `toToastError`.
- **Câu 1:** con số 1.042/(N+1) ngày, khoảng 95 ngày với N = 10, đúng.
- **Câu 5:** kết luận đúng là hai hàm cũ không còn là đường dò PIN. Phần dẫn chứng và mô tả lối đổi PIN cần chính xác hơn (B-37).

## Finding mới

### B-35 — Không chặn — QRP-T13 sửa file đã ghim hash `ui-audit/config.json` nhưng không có trong danh sách cập nhật hash
- **Vị trí:** đoạn đầu `tasks.md`, sau dòng 5 ("Task nào sửa các file này (QRP-T04, T05, T08, T11, T16)"), và QRP-T13 Output.
- **Bằng chứng:**
  - `ci/release-policy.json:31` ghim `ui-audit/config.json`.
  - QRP-T13 có Output "Trạng thái UI audit cho panel và màn ghép … thêm vào `ui-audit/config.json`".
  - `verifyReleaseFiles` kiểm mọi file trong `trustedFiles`, gồm deploy Preview ở stage `FILES` (`project-preview.mjs:257-263`) và phát hành (`project-release.mjs:69`).
  - Hậu quả là Preview và phát hành sau T13 sẽ dừng ở bước kiểm file. Lỗi này fail-closed, không phải lỗ hổng.
- **Hướng sửa:**
  - Thêm T13 và `ui-audit/config.json` vào đoạn đầu `tasks.md`, và thêm một dòng "Hash mới của `ui-audit/config.json`" vào Output của T13.
  - Nên đổi câu chung thành "mọi task sửa file có trong `trustedFiles`", để không phụ thuộc danh sách liệt kê tay.

### B-36 — Không chặn — Mã 503 `A_SEND_UNAVAILABLE` ở (e2) còn đến từ lý do khác, nên điều kiện "hợp lệ" cần ghi cụ thể
- **Vị trí:** `testplan.md`, TC-27 Thực hiện (e2): "mỗi action với body và header hợp lệ như test cổng hiện có".
- **Bằng chứng:** cổng trả đúng 503 `A_SEND_UNAVAILABLE` trong cả các trường hợp không liên quan tới danh sách chặn demo:
  - thiếu hoặc sai `x-vercel-forwarded-for`, hoặc khóa ingress sai độ dài (`owner-otp.js:80-81`);
  - `forgotStoreKey` thiếu `receiptProtocol: 1` (`owner-otp.js:52-53`).

  Nếu test (e2) gửi thiếu IP, hoặc gửi `forgotStoreKey` không có `receiptProtocol`, thì một hiện thực bỏ nhầm chặn vẫn cho kết quả đạt. Ngoài ra, `requestCurrentOwnerEmailOtp` chưa có test cổng nào để làm mẫu "như test cổng hiện có".
- **Hướng sửa:** ghi rõ trong (e2):
  - dùng cùng env và cùng `x-vercel-forwarded-for` như (e3);
  - `forgotStoreKey` có `receiptProtocol: 1`;
  - `confirmForgotStoreKeyReceipt` có `receipt` đúng mẫu;
  - các action cần quyền quán có `authorization` dạng Bearer, các action cần quyền nhân viên có thêm `x-pos-employee-token` 43 ký tự (`owner-otp.js:60-66`).

  Có thể thêm phép đối chứng: gửi cùng request đó trong env Preview hợp lệ thì có đúng 1 lời gọi `fetchImpl`. Phép này chứng minh request hợp lệ.

### B-37 — Không chặn — Câu 5 của proposal PIN: dẫn chứng thu quyền và phạm vi của lối tự đổi PIN chưa chính xác
- **Vị trí:** `openspec/changes/add-employee-pin-attempt-limit/proposal.md`, câu 5.
- **Bằng chứng:**
  - **Dẫn chứng thu quyền ở migration 016 chỉ đúng cho một hàm.** `016_activate_write_protocol.sql:264-268` thu quyền `verify_employee_pin`. Nhưng cùng file, dòng 269–278 lại grant `start_employee_session` cho `authenticated`. `start_employee_session` chỉ bị thu quyền ở vòng lặp `permission-administration.sql:315-321` (proposal ghi 314–320, lệch một dòng). Vòng lặp này chỉ có hiệu lực sau khi bundle permission activation đã áp (`scripts/permission-activation-bundle.mjs:7`). Ngoài hai nơi trên, tôi không thấy grant nào khác, kể cả grant hàng loạt.
  - **Lối tự đổi PIN chỉ dành cho chủ quán.** `permission_change_own_pin` trả `FORBIDDEN` khi `e.role<>'owner'` (`permission-identity.sql:413`). Ví dụ "phiên bị bỏ quên trên máy quầy … dò PIN hiện tại của chính nhân viên đó" thực ra chỉ áp dụng cho phiên của chủ quán.
  - **Gửi lại cùng `requestId` không so PIN lại.** Lối này lưu kết quả theo `requestId` (`permission-identity.sql:270-277`). Request gửi lại với cùng `requestId` trả kết quả cũ trước bước so PIN ở dòng 279.
- **Hướng sửa:**
  - Ghi: "016 thu quyền `verify_employee_pin`; `start_employee_session` chỉ bị thu quyền ở `permission-administration.sql:315-321`".
  - Ghi lối tự đổi PIN chỉ dành cho chủ quán.
  - Thêm vào mục Ràng buộc: nếu tính chung lối đổi PIN thì chỉ đếm khi thật sự so PIN, không đếm lần gửi lại cùng `requestId`.
