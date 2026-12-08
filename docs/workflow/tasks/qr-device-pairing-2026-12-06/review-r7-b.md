# Báo cáo review — vòng spec 7 — reviewer B

Lưu nguyên văn báo cáo của subagent reviewer ngày 07/12/2026. AI điều phối chỉ thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: CHANGES_REQUESTED.** Có một finding chặn (B-29). Các finding còn lại đều không chặn.

Phạm vi đã đọc:
- Docs: `D:/Workspace/pos-cafe-de-tai-docs-local`, HEAD `971a1caf42005684b277c6e719ddfa9ee29b6904`.
- Code: `D:/Workspace/pos-cafe/.claude/worktrees/store-key-qr-login-35294f` tại `main@29852a5`.

Tôi chỉ đọc, không sửa file nào, không gọi mạng, không chạm Supabase hay staging. Mọi nhận định về database là theo mã nguồn. Tôi không kiểm trạng thái thật của DB staging.

## Kiểm hash

- **Đầu vòng:** `sha256sum -c` trên `C:/Users/nguye/AppData/Local/Temp/claude/s/992633370098/scratchpad/qrp-candidate-r7.sha256` cho kết quả 21/21 OK. Snapshot `qrp-r7/` khớp manifest, 0 sai lệch.
- **Cuối vòng:** đo lại vẫn 21/21 OK, HEAD không đổi.
- `git status` có thêm `docs/workflow/tasks/README.md` (đã sửa) và `trace_out.txt` (chưa track). Cả hai không thuộc candidate.

## Finding

### B-29 — Chặn — Ca kiểm không bác bỏ được việc mở nhầm các action đang bị chặn trên demo

- **Vị trí:**
  - `specs/store-onboarding/spec.md:159`: "các action khác đang bị cổng chặn trên bản demo MUST vẫn bị chặn".
  - `testplan.md:469` (Thực hiện (e)) và `testplan.md:477-480` (Mong đợi (e)): "Ở cả hai giai đoạn, các action đang bị chặn trên demo vẫn trả 503 `A_SEND_UNAVAILABLE` như test cổng hiện có".
  - `tasks.md:240`: "Test cổng hiện có cho các action bị chặn trên demo vẫn đạt".
- **Bằng chứng:**
  - `api/owner-otp.js:76` chặn trên demo sáu action: forgotStoreKey, confirmForgotStoreKeyReceipt, requestOwnerPinResetOtp, requestOwnershipTransferOtp, requestCurrentOwnerEmailOtp, requestNewOwnerEmailOtp.
  - Test demo hiện có (`scripts/owner-otp-gateway.test.mjs:127-136`) chỉ gửi `forgotStoreKey` và `confirmForgotStoreKeyReceipt`. Test chỉ assert `statusCode === 503`, không assert mã `A_SEND_UNAVAILABLE`.
  - Các test của `requestOwnerPinResetOtp` (:188-200), `requestOwnershipTransferOtp` (:215-225) và `requestNewOwnerEmailOtp` (:243-249) chạy với `env` Preview, không chạy với env demo.
  - `requestCurrentOwnerEmailOtp` không xuất hiện trong file test này.
  - QRP-T16 sửa đúng biểu thức điều kiện ở dòng 76 để bỏ chặn `redeemPairingCode`. Nếu lần sửa đó vô tình bỏ chặn requestOwnerPinResetOtp, requestOwnershipTransferOtp hoặc các action email trên demo công khai, mọi ca đã liệt kê vẫn đạt.
  - Spec cũng không có scenario cho câu MUST ở dòng 159.
- **Hướng sửa:**
  - Trong TC-QRP-27 (e), cả trước và từ QRP-T16, dùng env demo hợp lệ gửi lần lượt sáu action với body hợp lệ như các test hiện có. Mong đợi mỗi action trả 503 `A_SEND_UNAVAILABLE` và 0 lời gọi `fetchImpl`.
  - Thêm chiều ngược lại: `requestCreateStoreOtp` và `requestRotateStoreKeyOtp` vẫn được chuyển tiếp, để bắt lỗi chặn thừa.
  - Thêm scenario tương ứng vào R11.
  - Ở `tasks.md:240`, trỏ tới TC-27 (e) thay cho "test cổng hiện có".

### B-30 — Không chặn — Không nhắc tới các file đã ghim hash trong `ci/release-policy.json`

- **Vị trí:** `tasks.md` T04 (:89), T05 (:102), task cài thư viện QR, T16 (:222-244). Grep `release-policy` trong candidate cho 0 kết quả.
- **Bằng chứng:**
  - `ci/release-policy.json` ghim hash của:
    - `package.json` (:19) và `package-lock.json` (:20);
    - `scripts/project-preview.mjs` (:27);
    - `api/owner-otp.js` (:75), `scripts/project-public-demo.mjs` (:76) và `.github/workflows/frontend-release.yml` (:77).
  - Deploy Preview chạy `verifyReleaseFiles` ở stage `FILES` (`project-preview.mjs:257-263`). Phát hành gặp file lệch hash thì báo `FRONTEND_RELEASE_BLOCKED` (`project-release.mjs:8,33,69,78`).
  - Policy được đọc từ checkout cùng commit (`project-release.mjs:44`, `project-preview.mjs:312`). PR của T04, T05, thư viện QR và T16 sẽ fail ở `FILES` cho tới khi cập nhật pin trong cùng PR. Lỗi này fail-closed, không phải lỗ hổng.
  - Test của T16 cần "so với domain khai ở `scripts/project-public-demo.mjs`". Nhưng `domain` ở :9 là `const` không export, và module có guard entry ở :129. Muốn so thì phải export, tức là sửa thêm một file đã ghim, hoặc đọc text của file.
- **Hướng sửa:**
  - Mỗi task sửa file đã ghim ghi rõ việc cập nhật `ci/release-policy.json` trong cùng PR.
  - Linh review diff pin như một thay đổi về độ tin cậy phát hành.
  - T16 ghi rõ cách test lấy giá trị domain.

### B-31 — Không chặn — Cách "tắt nhanh" bằng cờ Edge thiếu bước xác nhận đã có hiệu lực

- **Vị trí:** `design.md:325`, `tasks.md:242`.
- **Bằng chứng:**
  - Cờ của Edge Function được đọc một lần khi nạp module, ví dụ `supabase/functions/owner-provisioning/index.ts:119-123`: `Deno.env.get("…") === "1"` nằm trong object cấu hình tạo lúc load.
  - Vòng này không kiểm được việc instance đang chạy có nhận giá trị secret mới mà không cần deploy lại hay không, vì tôi không gọi mạng. Design khẳng định "Mọi lượt đổi mã … trả `PAIRING_UNAVAILABLE`" mà không có bước kiểm.
  - Cách "gỡ hẳn" cũng không tức thời. Commit revert phải có lượt CI push trên `main` đạt rồi preflight `project-release.mjs verify` mới cho phát hành. Vì vậy cờ Edge là đường cắt nhanh duy nhất.
- **Hướng sửa:**
  - Sau khi đổi cờ, Linh gọi `redeemPairingCode` bằng một token giả dài 43 ký tự trên cả Preview và demo.
  - Mong đợi 503 `PAIRING_UNAVAILABLE`, không phải 400 `PAIRING_CODE_INVALID`. Nếu chưa đúng thì deploy lại function.
  - Ghi kết quả vào biên bản.

### B-32 — Không chặn — Cổng thật của QRP-T16 là lúc merge, không phải lúc bắt đầu task

- **Vị trí:** `tasks.md:235-238`.
- **Bằng chứng:**
  - Điều kiện bắt đầu có "Review vòng code (QRP-T14) `APPROVE`, gồm cả PR này". Đây là điều kiện vòng: PR đó là đầu ra của chính task.
  - Workflow chỉ phát hành commit ở đầu `main` (`project-public-demo.mjs:56-61`). Sau khi PR T16 vào `main`, bất kỳ lượt phát hành nào, kể cả vì lý do khác, cũng bật QR trên demo.
- **Hướng sửa:** tách làm hai nhóm điều kiện.
  - Điều kiện bắt đầu: T15 đạt, change PIN đã áp trên staging.
  - Điều kiện merge PR: review code `APPROVE` cho PR này; giao diện PIN đã có trên domain chính hoặc merge cùng lượt; ghi rõ "không merge PR QRP-T16 khi chưa sẵn sàng phát hành".

### B-33 — Không chặn — TC-QRP-29 (c) khẳng định quá mức, và danh sách cấm ghi thiếu PIN

- **Vị trí:** `testplan.md:506`, `testplan.md:510`, `testplan.md:24`, `traceability.md:39`.
- **Bằng chứng:**
  - Ca (c) chỉ sai tới lúc có cảnh báo rồi nhập đúng PIN, không chạm tới mức chặn ở lần thứ 10.
  - Câu "Điều này xác nhận giới hạn đã có hiệu lực trên domain chính" nói nhiều hơn những gì ca này kiểm.
  - Ca (c) có nhập PIN của nhân viên thử, nhưng danh sách không được ghi ở dòng 24 không có PIN.
- **Hướng sửa:**
  - Đổi câu thành: "(c) xác nhận bộ đếm và cảnh báo hoạt động trên domain chính. Phần chặn dựa vào biên bản của change giới hạn PIN trên staging, cùng database."
  - Điều kiện T16 trỏ tới biên bản đó.
  - Thêm "PIN nhân viên thử" vào dòng 24.

### B-34 — Không chặn — Proposal giới hạn PIN cần bổ sung dữ kiện đã kiểm được từ code

- **Vị trí:** `openspec/changes/add-employee-pin-attempt-limit/proposal.md:33`, `:58` (Q1), `:65-69` (Q5).
- **Bằng chứng và hướng sửa:**
  - **Dẫn chứng ở :7 đúng.** Hàm start session ở `owner-provisioning-suspension.sql:118-127` so PIN ở :127. Roster ở :109-116.
  - **Q5 có thể chốt dữ kiện ngay.**
    - `verify_employee_pin` bị thu quyền ở `016_activate_write_protocol.sql:264-267`.
    - Cả `verify_employee_pin` và `start_employee_session` bị thu quyền từ public, anon, authenticated và service_role ở vòng lặp `permission-administration.sql:316-320` (dòng 318).
    - File này nằm trong `scripts/permission-activation-bundle.mjs:7`, ngay sau identity.
    - Ngoài `permission-identity.sql:541`, không còn lệnh grant nào cho các hàm đó. Grant ở `016:278` đã bị thu lại.
    - Các đường còn so PIN hiện tại và còn gọi được:
      - `permission_start_session`;
      - `permission_change_own_pin`, đi vào `private.permission_pin_change` (`permission-identity.sql:279`), cần đúng phiên của nhân viên đó.
    - Các kiểm `PIN_REUSE` (`suspension.sql:201`, `identity.sql:366`) cũng chỉ chạy trong phiên của chính nhân viên đó.
    - Đề xuất ghi các dữ kiện này vào Q5 và để bước viết spec kiểm lại trên staging.
  - **Tính nguyên tử.**
    - Hàm gọi `permission_identity_lock` (:124), hàm này gọi `permission_store_mutex`, tức `pg_advisory_xact_lock` theo quán (`permission-identity.sql:129-134`). Hàng nhân viên chỉ khóa `FOR SHARE`.
    - Spec phải đặt bước kiểm chặn và bước tăng bộ đếm sau lock này, trong cùng transaction.
  - **Lỗi hiện được trả, không raise.** Ví dụ `return private.permission_failure('INVALID_PIN')` ở :123 và :127.
    - Spec phải giữ cách trả lỗi này cho cả PIN sai và trạng thái bị chặn. Nếu đổi sang raise, lần tăng bộ đếm sẽ rollback và giới hạn mất tác dụng.
    - Dòng :123 trả INVALID_PIN cho PIN sai định dạng trước khi lock và tra nhân viên. Spec cần nêu rõ lần sai định dạng có được đếm không.
  - **Q1.**
    - Con số 2,85 năm và trung bình khoảng 1,4 năm đúng cho một nhân viên: 10^6 / 960 ≈ 1042 ngày.
    - Proposal chưa nêu trường hợp dò song song N nhân viên. Thời gian tới lần trúng đầu tiên ở một nhân viên bất kỳ khoảng 1042/(N+1) ngày, ví dụ N = 10 thì khoảng 95 ngày. Linh cần dữ kiện này khi chọn giữa (a) và (b).
  - **Ảnh hưởng tới bản demo đang chạy.** Khi SQL áp lên staging, bản demo hiện tại dùng chung DB sẽ nhận mã lỗi mới trước khi có giao diện mới. Spec cần nêu cách client cũ hiển thị mã này. Tôi chưa kiểm client cũ xử lý mã lạ thế nào.

## Đánh giá theo trọng tâm

1. **Phát hành lên domain chính.**
   - **Mở redeem trên demo:** chấp nhận được với điều kiện giới hạn PIN có hiệu lực ở phía server. Các rủi ro NAT và POST chéo trang đã có trong mục Rủi ro.
   - **Các action đang bị chặn:** về thiết kế thì giữ nguyên, nhưng phần kiểm chưa đủ (B-29).
   - **Khóa ingress và apikey của demo:** mô tả khớp `owner-otp.js:73-75`. Edge chỉ biết một khóa `POS_CAFE_OTP_INGRESS_KEY` (index.ts:116), giống action create-store đang chạy trên demo.
   - **Lùi lại:** khẳng định về checkMain đúng; thiếu bước kiểm cờ (B-31).
   - **Phát hành sớm vì lý do khác trước T16:**
     - Mô hình hai giai đoạn ngăn được: build demo không có cờ, cổng chặn redeem, không auto-deploy (`vercel.json` có `deploymentEnabled: false`), và khóa demo gắn với SHA.
     - Sau T16 thì cổng thật là lúc merge (B-32).
2. **TC-23 (c2), TC-27 (e), TC-29.**
   - Mong đợi hai giai đoạn của (c2) và (e) đủ cho redeem; riêng các action khác bị chặn thì thiếu (B-29).
   - TC-29 che token và không ghi Store Key hay token; thiếu PIN trong danh sách cấm ghi và có câu khẳng định quá mức (B-33).
3. **B-28: đã đóng.** `testplan.md:146` chỉ in HTTP status, `ok` và mã lỗi. Khi thành công trái mong đợi, script chỉ in "có mã mới" hoặc "làm mới thành công". `testplan.md:24` đã thêm mã ghép (token trong link mã QR).
4. **Proposal giới hạn PIN.**
   - Phân tích đếm theo nhân viên hay theo quán đúng.
   - Lập luận "xóa dữ liệu web vẫn bị chặn" chỉ đúng khi trạng thái là (store_id, employee_id) lưu ở server, và proposal đã nêu đúng điều này.
   - Danh sách hàm so PIN đúng, nhưng chưa ghi việc các hàm cũ đã bị thu quyền.
   - Đủ để viết spec nếu bổ sung các ý ở B-34.
5. **Phụ thuộc T15/T16 vào change PIN:** nhất quán giữa:
   - `proposal.md:27, 221, 237-239`;
   - `tasks.md:216, 237`;
   - `testplan.md:22`;
   - `design.md:305, 324`;
   - `spec.md:156`;
   - `traceability.md:39`;
   - proposal PIN `:51, :85`.

Trạng thái finding cũ: B-28 đóng. Không còn finding cũ nào mở.
