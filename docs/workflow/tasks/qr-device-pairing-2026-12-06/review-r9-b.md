# Báo cáo review — vòng spec 9 — reviewer B

Lưu nguyên văn báo cáo của subagent reviewer ngày 07/12/2026. AI điều phối chỉ khôi phục các ký tự bị mã hóa khi chuyển (`&lt;`, `&gt;`, `&amp;`) và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: APPROVE.** B-35, B-36 và B-37 đã đóng. Không có finding mới.

Phạm vi đã đọc:
- Docs: `D:/Workspace/pos-cafe-de-tai-docs-local`, HEAD `971a1caf42005684b277c6e719ddfa9ee29b6904`.
- Code: `D:/Workspace/pos-cafe/.claude/worktrees/store-key-qr-login-35294f` tại `main@29852a5`.
- Diff: tôi tự diff `qrp-r8/` với `qrp-r9/`, không dựa vào `r8r9.diff`.

Tôi chỉ đọc, không sửa file nào, không gọi mạng, không chạm Supabase hay staging. Nhận định về database là theo mã nguồn, không phải trạng thái thật của staging.

## Kiểm hash

- **Đầu vòng:**
  - `sha256sum -c` trên `C:/Users/nguye/AppData/Local/Temp/claude/s/992633370098/scratchpad/qrp-candidate-r9.sha256` từ thư mục docs cho 25/25 OK.
  - Kiểm cùng manifest trong `qrp-r9/` cũng cho 25/25 OK.
- **Cuối vòng:** 25/25 OK, HEAD không đổi.
- `git status`: ngoài candidate chỉ có `docs/workflow/tasks/README.md` (đã sửa) và `trace_out.txt`.
- **So với vòng 8:**
  - 5 file đổi: hồ sơ task, proposal PIN, proposal QR, `tasks.md`, `testplan.md`.
  - 2 file mới: `review-r8-a.md`, `review-r8-b.md`.

## Trạng thái finding vòng 8 của B

| Finding | Trạng thái | Căn cứ |
|---|---|---|
| B-35 | **Đã đóng** | Đoạn đầu `tasks.md`; QRP-T13 Output |
| B-36 | **Đã đóng** | `testplan.md` TC-27 (e2), phần Thực hiện và Mong đợi |
| B-37 (cùng A-43) | **Đã đóng** | Proposal PIN câu 5 và mục "Ràng buộc cho bước viết đặc tả" |

## Đánh giá theo trọng tâm

### 1. B-35: hash `ui-audit/config.json` và quy tắc chung
- Đoạn đầu `tasks.md` nay ghi quy tắc chung: mọi task sửa file có trong `trustedFiles` phải cập nhật hash trong cùng PR.
- Danh sách file thêm `ui-audit/config.json`, khớp `ci/release-policy.json:31`. Các dòng 19–20, 27, 75–76 vẫn đúng.
- Danh sách task thêm T13, và Output của T13 có dòng "Hash mới của `ui-audit/config.json`".
- Đối chiếu toàn bộ `trustedFiles` với Output của các task, tôi không thấy task nào khác sửa file đã ghim.
  - Các file test mà T04, T05 và T16 sửa (`scripts/project-preview.test.mjs`, `scripts/owner-otp-gateway.test.mjs`) không nằm trong danh sách ghim.
  - T13 không chạy `ui-audit:update`, nên `ui-audit/baseline.json` không đổi.

### 2. B-36: request hợp lệ ở TC-27 (e2) và phép đối chứng
(e2) nay ghi:
- cùng env và cùng `x-vercel-forwarded-for` như (e3);
- `forgotStoreKey` có `receiptProtocol: 1`;
- `confirmForgotStoreKeyReceipt` có `receipt` đúng mẫu;
- action cần quyền quán có `authorization` dạng Bearer JWT;
- action cần phiên nhân viên có thêm `x-pos-employee-token` 43 ký tự;
- phép đối chứng: sáu request đó gửi trên env Preview hợp lệ thì mỗi request có đúng 1 lời gọi `fetchImpl`.

Đối chiếu với `api/owner-otp.js`, các điều kiện này đủ để chỉ còn nhánh chặn demo có thể trả 503:
- Kiểm tra theo request nằm trước nhánh chặn:
  - `receiptProtocol` ở dòng 52–53;
  - định dạng `receipt` ở dòng 55–56;
  - Bearer ở dòng 60–63 (sai thì trả 401, không phải 503);
  - token nhân viên ở dòng 64–66 (sai cũng trả 401);
  - kích thước body ở dòng 68.

  Phép đối chứng trên Preview chứng minh request qua được tất cả các bước này.
- Phần IP và khóa ở dòng 80 dùng chung env và IP với (e3). (e3) phải được chuyển tiếp, nên env demo và IP được chứng minh hợp lệ.
- Mỗi request có đúng một lần gọi `fetchImpl` ở dòng 88. Mong đợi "đúng 1 lời gọi" ở phép đối chứng đúng với code, kể cả nhánh forgot ở dòng 98–111.

Nếu hiện thực bỏ nhầm một action khỏi điều kiện ở dòng 76, request của action đó sẽ được chuyển tiếp và ca (e2) báo lỗi. Ca này không còn đạt nhầm.

### 3. B-37 (cùng A-43): câu 5 và mục Ràng buộc của proposal PIN
Mọi dẫn chứng đều khớp code:
- **`verify_employee_pin`:**
  - Bị thu quyền ở `016_activate_write_protocol.sql:264-268`. Vòng lặp này phủ mọi overload.
  - Bị xóa khi kích hoạt quyền: `scripts/permission-activation-steps.mjs:41-46` revoke rồi `drop function public.verify_employee_pin(uuid,text)` ở dòng 46.
- **`start_employee_session`:**
  - Được cấp lại cho `authenticated` ở vòng lặp 016 dòng 269–275 (danh sách tên ở dòng 270) và cho `anon` ở dòng 278.
  - Chỉ bị thu quyền ở `permission-administration.sql:315-321`, với `revoke … from public,anon,authenticated,service_role` ở dòng 319.
  - File này thuộc `permission-activation-bundle.mjs:7`.
  - Câu "chỉ hết là đường dò PIN khi gói kích hoạt quyền đã áp" là đúng. Bước viết đặc tả vẫn được giao kiểm lại trên staging.
  - Báo cáo vòng 8 của tôi chỉ ghi grant cho `authenticated` và bỏ sót `anon` ở dòng 278. Bản sửa đã ghi đủ cả hai.
- **Lối tự đổi PIN chỉ dành cho chủ quán:**
  - `permission-identity.sql:413` trả `FORBIDDEN` khi `e.role<>'owner'`.
  - Nhân viên được lấy từ phiên của người gọi (dòng 410–412).
- **Các kiểm trùng PIN cũ không dùng để dò được:**
  - `owner-provisioning-suspension.sql:201`: nếu đoán sai, dòng 211 đổi PIN thành giá trị đoán.
  - `permission-administration.sql:185`: nếu đoán sai, dòng 186 đổi PIN.
  - `owner-forgot-pin.sql:202`: phải qua OTP ở dòng 196–200; nếu đoán sai, dòng 208 đổi PIN.
  - Vì vậy kết luận "đoán sai là PIN bị đổi luôn" đúng.
- **Ràng buộc không đếm lần gửi lại cùng `requestId`:** `permission-identity.sql:270-277` trả kết quả đã lưu trước bước so PIN ở dòng 279. Ràng buộc này đúng và đủ cụ thể để viết đặc tả.

### 4. Hồ sơ task và báo cáo vòng 8
- **Hồ sơ task ghi đúng kết quả vòng 8 cho B:**
  - B-29 đóng, còn ghi chú B-36.
  - B-30 đóng một phần, phần còn lại là B-35.
  - B-31, B-32, B-33 đóng.
  - B-34 đóng, còn ghi chú A-43 và B-37.
  - Bảng "Finding vòng 8" ghi B-35, B-36 và B-37 đúng nội dung và đúng vị trí sửa.
- **`review-r8-b.md` khớp nguyên văn báo cáo vòng 8 của tôi:**
  - Điều phối chỉ thêm một dòng ghi chú ở đầu.
  - Các ký tự mã hóa đã được khôi phục, ví dụ `e.role<>'owner'` ở B-37.
  - Chuỗi `&lt;` còn lại duy nhất trong file nằm trong chính dòng ghi chú của điều phối.

## Finding mới

Không có.
