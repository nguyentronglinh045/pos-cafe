# Ca kiểm thử giới hạn số lần nhập sai PIN

**Trạng thái.** Kế hoạch ngày 20/12/2026, cập nhật ngày 22/12/2026. Các ca tự động đã viết và chạy trong [PR #134](https://github.com/nguyentronglinh045/pos-cafe/pull/134), [PR #136](https://github.com/nguyentronglinh045/pos-cafe/pull/136) và [PR #137](https://github.com/nguyentronglinh045/pos-cafe/pull/137); mục "Nơi hiện thực" của mỗi ca ghi file test, đối chiếu ở `main@073a88a`. TC-PINL-31 (c), TC-PINL-32 và TC-PINL-33 chạy trên bản Preview và domain demo, TC-PINL-35 rà theo biên bản; kết quả ở [biên bản nghiệm thu](../../../../docs/workflow/tasks/employee-pin-attempt-limit-2026-12-20/nghiem-thu.md). Kết quả trên mock hoặc PostgreSQL thử không thay cho staging hay bản demo.

**Dữ liệu chung.**
- **Quán A:** `status = active`, `store_settings.timezone = 'Asia/Ho_Chi_Minh'`. **Quán B:** `active`.
- **Nhân viên quán A** (PIN chỉ là dữ liệu thử của test tự động; ca trên staging và demo dùng nhân viên thử do Linh tạo, xem điều kiện chung):
  - Chủ A: `owner`, PIN `384729`.
  - Quản lý A1: `manager`, có quyền đặt lại PIN nhân viên theo catalog hiện hành.
  - Quản lý A2: `manager`, không có quyền đặt lại PIN.
  - Thu ngân A: `cashier`, PIN `111111`.
  - Thu ngân B: `cashier`, PIN `222222`.
  - Thu ngân D: `cashier`, đã vô hiệu.
- **Nhân viên quán B:** Thu ngân C: `cashier`, PIN `333333`.
- **PIN sai:** `000000`, khác mọi PIN thử.
- **Đồng hồ server:** `T0 = 2026-12-21T08:10:00Z`, tức 15:10 giờ quán. Test SQL tiêm giờ bằng cách thay `private.write_clock()` như harness hợp đồng hiện có. Mock dùng `state.now()`. Test giao diện dùng đồng hồ giả của Vitest cho `setInterval`, `performance` và `Date`; Playwright dùng `page.clock`.
- **Đếm.** Trước và sau mỗi ca SQL, ghi số dòng `private.employee_pin_attempts`, `private.employee_sessions`, `public.employee_admin_audit`, `private.employee_admin_requests` và giá trị `public.store_change_signals` của quán.
- **"Gọi thẳng RPC"** là gọi hàm với role `authenticated` và `request.jwt.claims` của tài khoản quán, có hoặc không có header `x-pos-employee-token`, không qua giao diện.

**Môi trường.**
- Test SQL chạy trên database PostgreSQL thử cô lập theo cách dựng của [storePairingCode.local.test.mjs](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/tests/contracts/storePairingCode.local.test.mjs): dựng schema bằng harness hợp đồng hiện có, áp `owner-forgot-pin.sql`, rồi áp file của change. Ca cần nhiều kết nối đồng thời (TC-PINL-23) chạy trong workflow PostgreSQL 16 của CI, như DEC-QRP-18 của change QR.
- Không cài thêm PostgreSQL, Docker hay WSL trên máy để chạy kế hoạch này. Trước khi chạy cục bộ, kiểm dung lượng theo quy tắc máy.

**Điều kiện chung cho ca staging và domain demo** (TC-PINL-31 phần staging, TC-PINL-32, TC-PINL-33):
- Chỉ dùng quán thử #0032 trên staging, nhân viên thử "Thu ngân thử PINL" do Linh tạo và đặt PIN. AI không biết PIN đúng.
- AI chỉ nhập PIN sai `000000` và chỉ trên bản Preview dùng staging. Ngoại lệ duy nhất là bước 7 của TC-PINL-32: script của AI gọi thẳng RPC trên staging bằng phiên quán của bản Preview; bước này cần Linh đồng ý riêng ngay trước khi chạy, và không ghi JWT hay token của phiên quán vào log, biên bản hay chat. Trên domain demo, AI không nhập email, OTP hay PIN (DEC-PIN-08 câu 15); Linh nhập. Bước cần PIN đúng, OTP hay Store Key do Linh làm.
- AI đọc database staging ở chế độ chỉ đọc. Không ghi PIN, token, khóa hay URL staging chưa che vào biên bản, commit hay chat.
- Dọn sau khi chạy: Linh đăng nhập đúng PIN một lần, hoặc đặt PIN mới cho nhân viên thử khi nhân viên chưa bị chặn, để số lần sai về 0 (số đếm không tự giảm; chờ hết chặn chỉ xóa dòng đang bị chặn; từ DEC-PIN-14 đặt PIN mới không gỡ chặn nhân viên thử). Làm cả sau bước 7 của TC-PINL-32. Không xóa dữ liệu.

## Luồng chính

### TC-PINL-01 — PIN đúng đưa số lần sai về 0
Tích hợp SQL + đơn vị mock · PINL-R1, requirement sửa "Chọn nhân viên và xác minh PIN" · UC-PINL-01
- **Tiền điều kiện.** Thu ngân A không có dòng đếm. Đồng hồ T0.
- **Dữ liệu thử.** (a) 3 lần `000000` rồi `111111`. (b) như (a) nhưng sau đó `000000`. (c) Thu ngân A có 4 lần sai, vai trò `cashier` bị tắt trong catalog, nhập `111111`.
- **Các bước.** Gọi `permission_start_session(<Thu ngân A>, pin)` theo dữ liệu từng biến thể; đọc bảng đếm sau mỗi lời gọi.
- **Kết quả mong đợi.**
  - (a) Ba lần đầu trả `INVALID_PIN` với `failedAttempts` 1, 2, 3. Lần thứ tư trả `ok: true`, `kind: "normal"`, thêm 1 dòng `employee_sessions`; Thu ngân A không còn dòng đếm.
  - (b) Lần `000000` cuối trả `failedAttempts = 1`, `remainingAttempts = 9`.
  - (c) Trả `EMPLOYEE_ROLE_UNAVAILABLE`, không tạo phiên; Thu ngân A không còn dòng đếm.
  - Mock cho kết quả giống (a), (b), (c).
- **Nơi hiện thực.** `tests/contracts/employeePinAttemptLimit.local.test.mjs`; phần mock ở `src/adapters/mock/pinAttemptLimit.test.ts`.

### TC-PINL-02 — Lần sai 1 đến 9 trả số đếm đúng
Tích hợp SQL · PINL-R1, PINL-R2 · UC-PINL-01
- **Tiền điều kiện.** Thu ngân A không có dòng đếm. Đồng hồ T0, mỗi lời gọi tăng 1 giây.
- **Dữ liệu thử.** 9 lần `000000`.
- **Các bước.** Gọi 9 lần; sau mỗi lần đọc phản hồi và dòng đếm.
- **Kết quả mong đợi.**
  - Lần thứ n trả đúng `{"ok": false, "error": {"code": "INVALID_PIN", "details": {"failedAttempts": n, "remainingAttempts": 10 − n}}}`; `details` không có trường khác.
  - Dòng đếm có `failed_count = n`, `locked_until` null, `updated_at` bằng giờ tiêm.
  - Không thêm dòng `employee_sessions`, audit, request; `store_change_signals` không đổi.
- **Nơi hiện thực.** `tests/contracts/employeePinAttemptLimit.local.test.mjs`.

### TC-PINL-03 — Câu báo P1 và P2 trên màn PIN
Giao diện (Vitest + Testing Library, mock) · PINL-R2 · UC-PINL-01
- **Tiền điều kiện.** `PasscodeScreen` với port mock, Thu ngân A và Thu ngân B trong danh sách.
- **Dữ liệu thử.** 9 lần `000000` cho Thu ngân A.
- **Các bước.** Bấm `employee-<Thu ngân A>`, bấm `pin-0` sáu lần, bấm `unlock-button`; lặp 9 lần; đọc `pin-error` sau mỗi lần.
- **Kết quả mong đợi.**
  - Lần 1–5: `pin-error` = "PIN không đúng. Vui lòng thử lại."
  - Lần 6: "PIN không đúng. Bạn đã nhập sai 6 lần. Sai thêm 4 lần, đăng nhập bằng PIN sẽ bị chặn 10 phút."
  - Lần 9: "PIN không đúng. Bạn đã nhập sai 9 lần. Sai thêm 1 lần, đăng nhập bằng PIN sẽ bị chặn 10 phút."
  - Bàn phím không bị tắt ở lần nào; ô PIN về rỗng sau mỗi lần.
- **Nơi hiện thực.** `src/app/passcodeErrorMessages.test.tsx`.

### TC-PINL-04 — Lần sai thứ 10 chặn 10 phút
Tích hợp SQL · PINL-R3 · UC-PINL-01
- **Tiền điều kiện.** Thu ngân A có 9 lần sai. Đồng hồ T0.
- **Dữ liệu thử.** `000000`.
- **Các bước.** Gọi `permission_start_session`; đọc phản hồi và dòng đếm.
- **Kết quả mong đợi.**
  - Trả `EMPLOYEE_PIN_LOCKED`, không trả `INVALID_PIN`.
  - `details.retryAfterSeconds = 600`; `Date.parse(details.lockedUntil) = T0 + 600 000 ms`; `details.storeTimezone = "Asia/Ho_Chi_Minh"`; `details` không có trường khác.
  - Dòng đếm `failed_count = 10`, `locked_until = T0 + 600 giây`.
- **Nơi hiện thực.** `tests/contracts/employeePinAttemptLimit.local.test.mjs`.

### TC-PINL-05 — Màn PIN khi nhân viên bị chặn
Giao diện (Vitest, đồng hồ giả, mock) · PINL-R4 · UC-PINL-02
- **Tiền điều kiện.** Port mock trả `EMPLOYEE_PIN_LOCKED` với `lockedUntil = "2026-12-21T08:20:00+00:00"`, `retryAfterSeconds = 600`, `storeTimezone = "Asia/Ho_Chi_Minh"` cho Thu ngân A.
- **Các bước.**
  1. Chọn Thu ngân A, nhập `000000`, bấm `unlock-button`.
  2. Đọc màn; tiến đồng hồ 1 giây; đọc lại.
  3. Chọn Thu ngân B; đọc; chọn lại Thu ngân A; đọc.
  4. Tiến đồng hồ tới đủ 600 giây kể từ bước 1; đọc.
- **Kết quả mong đợi.**
  - Bước 2: `pin-lockout-message` = "PIN của Thu ngân A đang bị chặn tới 15:20."; `pin-lockout-countdown` = "Còn 10:00", sau 1 giây "Còn 9:59". `pin-0` … `pin-9`, `pin-backspace`, `unlock-button` bị tắt; `employee-<Thu ngân B>` bấm được; `pin-error` không hiện; khung PIN không rung.
  - Bước 3: với Thu ngân B, không có `pin-lockout-message`, bàn phím bật. Chọn lại Thu ngân A thì câu báo và đếm ngược hiện lại, bàn phím tắt.
  - Bước 4: `pin-lockout-message` và `pin-lockout-countdown` biến mất, bàn phím bật.
  - Trong cả ca, port mock không nhận lời gọi `startSession` nào cho Thu ngân A ngoài lời gọi ở bước 1.
- **Nơi hiện thực.** `src/app/passcodeErrorMessages.test.tsx`.

### TC-PINL-06 — Hết chặn cho thêm 10 lượt
Tích hợp SQL · PINL-R3 · UC-PINL-01
- **Tiền điều kiện.** Thu ngân A bị chặn tới `T0 + 600 giây`.
- **Các bước.** (a) Lúc `T0 + 600 giây`, gọi với `000000`. (b) Từ trạng thái sau (a), gọi thêm 9 lần `000000`.
- **Kết quả mong đợi.**
  - (a) Trả `INVALID_PIN` với `failedAttempts = 1`, `remainingAttempts = 9`; dòng đếm `failed_count = 1`, `locked_until` null.
  - (b) Lần cuối trả `EMPLOYEE_PIN_LOCKED` với `retryAfterSeconds = 600`.
- **Nơi hiện thực.** `tests/contracts/employeePinAttemptLimit.local.test.mjs`.

### TC-PINL-07 — Chủ quán tự đổi PIN đúng PIN hiện tại đưa số đếm về 0
Tích hợp SQL + đơn vị mock · PINL-R5 · UC-PINL-03
- **Tiền điều kiện.** Chủ A có phiên thường hợp lệ và 4 lần sai ở màn PIN.
- **Dữ liệu thử.** (a) `currentPin = 384729`, `newPin = 927416`. (b) `currentPin = 384729`, `newPin = 384729`.
- **Các bước.** Gọi `permission_change_own_pin` với `requestId` mới và `expectedRevision` đúng.
- **Kết quả mong đợi.**
  - (a) `outcome = "applied"`, `credentialChanged = true`; Chủ A không còn dòng đếm.
  - (b) `outcome = "noop"`; Chủ A không còn dòng đếm.
  - Mock cho cùng kết quả.
- **Nơi hiện thực.** `tests/contracts/employeePinAttemptLimit.local.test.mjs`; phần mock ở `src/adapters/mock/pinAttemptLimit.test.ts`.

### TC-PINL-08 — Đặt PIN mới và trạng thái chặn
Tích hợp SQL + đơn vị mock · PINL-R6 · UC-PINL-04
- **Tiền điều kiện.** Nhân viên mục tiêu bị chặn tới `T0 + 600 giây`, trừ (f). Đồng hồ `T0 + 120 giây`, trừ (g).
- **Dữ liệu thử và các bước.**
  - (a) Quản lý A1 gọi `permission_admin_reset_pin` cho Thu ngân A với `newPin = 444444`. Theo DEC-PIN-14: sau đó gọi `permission_start_session` với `444444` lúc `T0 + 130 giây`, rồi lúc `T0 + 601 giây`.
  - (f) Thu ngân A có 4 lần sai, không bị chặn; Quản lý A1 gọi `permission_admin_reset_pin` với `newPin = 444444`; gọi `permission_start_session` với `444444` lúc `T0 + 130 giây`.
  - (b) Chủ A đặt PIN `555555` qua `owner_verify_pin_reset_otp` với mã OTP đúng của bộ dựng hợp đồng Quên PIN.
  - (c) Người vận hành gọi `private.permission_recover_owner` với role `pos_owner_recovery`, `newPin = 666666`.
  - (d) Như (c) nhưng `newPin` bằng PIN hiện tại của Chủ A.
  - (e) Chủ A có cờ đổi PIN bắt buộc, đăng nhập phiên `required_pin_change` trước khi bị chặn bởi người khác, rồi gọi `permission_complete_required_pin_change` với `newPin = 777777`. Kỳ vọng theo DEC-PIN-10.
  - (g) Chặn của Thu ngân A đã hết hạn nhưng dòng đếm còn trong bảng: lúc `T0 + 700 giây`, Quản lý A1 gọi `permission_admin_reset_pin` với `newPin = 444444`; gọi `permission_start_session` với `444444` lúc `T0 + 710 giây`. Ca thêm ở PR #137.
  - Với (b) đến (e), sau mỗi biến thể gọi `permission_start_session` với PIN mới (với (d) là PIN hiện tại) lúc `T0 + 130 giây`.
- **Kết quả mong đợi.**
  - (a): đặt lại trả `applied`; dòng đếm giữ nguyên `failed_count = 10`, `locked_until = T0 + 600 giây`. Đăng nhập lúc `T0 + 130 giây` trả `EMPLOYEE_PIN_LOCKED` với `retryAfterSeconds = 470`, dòng đếm không đổi. Đăng nhập lúc `T0 + 601 giây` trả `ok: true`; không còn dòng đếm.
  - (f): đặt lại trả `applied`; dòng đếm bị xóa trong cùng transaction; đăng nhập trả `ok: true`.
  - (b), (c), (e): lối đặt trả thành công (`applied`, hoặc `{"ok": true}` với Quên PIN); dòng đếm của chủ quán bị xóa trong cùng transaction; đăng nhập sau đó trả `ok: true` (với (c) là phiên `required_pin_change`).
  - (d): khôi phục trả `applied`, `credentialChanged = false`; dòng đếm bị xóa; đăng nhập trả phiên `required_pin_change`.
  - (g): đặt lại trả `applied`, dòng đếm giữ nguyên; đăng nhập trả `ok: true` và dòng đếm bị xóa.
  - Mock cho cùng kết quả với (a), (b), (c), (d), (f), (g) qua `mockPermissionWritePin`.
- **Nơi hiện thực.** `tests/contracts/employeePinAttemptLimit.local.test.mjs`, bước `TC-PINL-08 (DEC-PIN-14)`; phần mock ở `src/adapters/mock/pinAttemptLimit.test.ts`, trong đó ca (g) mang nhãn "(e)".

### TC-PINL-09 — Ô PIN ở màn quản lý nhân viên chỉ nhận chữ số
Giao diện (Vitest + Testing Library) · PINL-R10 · UC-PINL-05
- **Tiền điều kiện.** (a), (b), (c), (e), (f): Chủ A mở hồ sơ của chính mình (có cả ba ô). (d): Quản lý A1 mở hồ sơ Thu ngân A (có ô PIN mới và Xác nhận PIN).
- **Dữ liệu thử và các bước.**
  - (a) Gõ lần lượt `1`, `a`, `2`, ` `, `3` vào `employee-pin-input`.
  - (b) Dán `12-34-56-78` vào `employee-confirm-pin-input` đang trống.
  - (c) `employee-current-pin-input` đang chứa `123456`, gõ `7`.
  - (d) `employee-pin-input` chứa `12345`, `employee-confirm-pin-input` chứa `12345`, bấm lưu.
  - (e) `employee-current-pin-input` chứa `384729`, `employee-pin-input` chứa `927416`, `employee-confirm-pin-input` chứa `927417`, bấm lưu.
  - (f) `employee-current-pin-input` chứa `38472`, hai ô còn lại chứa `927416`, bấm lưu.
- **Kết quả mong đợi.**
  - (a) `123`. (b) `123456`. (c) `123456`.
  - (d) Ô PIN mới báo "PIN phải gồm đúng 6 chữ số." (e) Ô xác nhận báo "Xác nhận PIN không khớp." (f) Ô PIN hiện tại báo "PIN hiện tại phải gồm đúng 6 chữ số." Ở (d), (e), (f) port không nhận lời gọi đổi hay đặt lại PIN.
  - Không ô nào có thuộc tính `maxlength`; cả ba ô có `inputmode="numeric"` và `type="password"`.
- **Nơi hiện thực.** `src/app/employeePinInputs.test.tsx`.

### TC-PINL-10 — Luồng đầy đủ trên trình duyệt với mock
E2E (Playwright, mock, `page.clock`) · requirement sửa, PINL-R2, PINL-R3, PINL-R4, PINL-R6 · UC-PINL-01, UC-PINL-02, UC-PINL-04
- **Tiền điều kiện.** Dev server chế độ mock, máy đã ghép quán mẫu theo cách đăng nhập của `tests/smoke/helpers.ts`; Quên PIN mock bật.
- **Các bước.**
  1. Chọn Thu ngân A, nhập sai 10 lần.
  2. Chọn Thu ngân B, nhập đúng PIN; khóa phiên.
  3. Chọn Chủ A, nhập sai 10 lần; bấm `forgot-owner-pin`, hoàn tất đặt PIN mới bằng OTP của mock.
  4. Nhập PIN mới của Chủ A.
- **Kết quả mong đợi.**
  - Bước 1: lần 6 hiện câu P2 với 6 và 4; lần 10 hiện câu P3 và đếm ngược, bàn phím tắt.
  - Bước 2: Thu ngân B vào được POS.
  - Bước 3: `forgot-owner-pin` hiện và bấm được khi Chủ A đang bị chặn; đặt PIN mới xong thì câu P3 biến mất và bàn phím bật.
  - Bước 4: vào được POS, toast "Xin chào {tên chủ quán trong dữ liệu mẫu}".
- **Nơi hiện thực.** `tests/smoke/employee-pin-attempt-limit.spec.ts`, chạy trên mock. Dữ liệu mock chỉ có một thu ngân, nên bước 2 dùng nhân viên phục vụ thay cho Thu ngân B.

## Luồng ngoại lệ

### TC-PINL-11 — Đang bị chặn: từ chối cả PIN đúng, không đếm, không kéo dài
Tích hợp SQL · PINL-R3 · UC-PINL-01, UC-PINL-02
- **Tiền điều kiện.** Thu ngân A bị chặn tới `T0 + 600 giây`.
- **Các bước.** Lúc `T0 + 300 giây` gọi với `111111`; lúc `T0 + 400 giây` gọi với `000000`; lúc `T0 + 599 giây` gọi với `000000`.
- **Kết quả mong đợi.**
  - Ba lời gọi đều trả `EMPLOYEE_PIN_LOCKED` với `retryAfterSeconds` lần lượt 300, 200, 1, và cùng `lockedUntil`.
  - Dòng đếm không đổi (`failed_count = 10`, `locked_until` giữ nguyên, `updated_at` giữ nguyên).
  - Không thêm dòng `employee_sessions`.
- **Nơi hiện thực.** `tests/contracts/employeePinAttemptLimit.local.test.mjs`.

### TC-PINL-12 — Các nhánh không so PIN không đếm
Tích hợp SQL · PINL-R1 · UC-PINL-01
- **Tiền điều kiện.** Thu ngân A có 3 lần sai.
- **Dữ liệu thử và các bước.** Gọi thẳng `permission_start_session`:
  - (a) `p_pin` lần lượt `null`, `''`, `'12345'`, `'1234567'`, `'12345a'`, `'１２３４５６'` cho Thu ngân A.
  - (b) `p_employee_id` là một UUID không có trong quán A.
  - (c) Thu ngân D (đã vô hiệu) với `000000`.
  - (d) Từ phiên của quán B, Thu ngân A với `000000`.
  - (e) Quán A tạm ngưng, Thu ngân A với `000000`.
  - (f) Không có `auth.uid()`, Thu ngân A với `000000`.
  - (g) Vô hiệu Thu ngân A rồi kích hoạt lại qua quản trị; gọi với `000000`.
  - (h) Thu ngân A đang bị chặn; gọi với `p_pin = '12345'`.
- **Kết quả mong đợi.**
  - (a), (b), (c), (d): `INVALID_PIN` với `details` null. (e): `STORE_SUSPENDED`. (f): `AUTH_REQUIRED`.
  - Từ (a) đến (f), dòng đếm của Thu ngân A vẫn `failed_count = 3`; không có dòng đếm nào mới cho Thu ngân D, UUID lạ hay quán B.
  - (g): vô hiệu và kích hoạt lại không đổi dòng đếm; lần gọi trả `INVALID_PIN` với `failedAttempts = 4`.
  - (h): `INVALID_PIN` với `details` null; dòng đếm và giờ hết chặn không đổi.
- **Nơi hiện thực.** `tests/contracts/employeePinAttemptLimit.local.test.mjs`.

### TC-PINL-13 — Tự đổi PIN: sai cộng dồn, lần thứ 10 chặn, đang chặn không so PIN
Tích hợp SQL · PINL-R5, PINL-R3 · UC-PINL-03
- **Tiền điều kiện.** Chủ A có phiên thường hợp lệ, 8 lần sai ở màn PIN.
- **Các bước.**
  1. `permission_change_own_pin` với `currentPin = 000000`, `requestId` R1.
  2. Như bước 1 với `requestId` R2.
  3. Lúc 5 phút sau, `currentPin = 384729`, `newPin = 927416`, `requestId` R3.
  4. `permission_start_session(<Chủ A>, '384729')`.
  5. Gọi một RPC đọc bằng phiên thường của Chủ A, ví dụ `permission_get_authority`.
- **Kết quả mong đợi.**
  - Bước 1: `INVALID_PIN`, `message` "PIN hiện tại không đúng.", `details.failedAttempts = 9`; thêm 1 audit `denied` lý do `INVALID_PIN` và 1 request R1.
  - Bước 2: `EMPLOYEE_PIN_LOCKED`, `retryAfterSeconds = 600`; thêm 1 audit `denied` lý do `INVALID_PIN` và 1 request R2 có `terminal_outcome` là phản hồi chặn.
  - Bước 3: `EMPLOYEE_PIN_LOCKED`, `retryAfterSeconds = 300`; PIN không đổi; không thêm audit; không có request R3.
  - Bước 4: `EMPLOYEE_PIN_LOCKED`.
  - Bước 5: `ok: true`; phiên đang mở không bị thu hồi.
- **Nơi hiện thực.** `tests/contracts/employeePinAttemptLimit.local.test.mjs`.

### TC-PINL-14 — Tự đổi PIN: các nhánh trước bước so PIN không đếm
Tích hợp SQL · PINL-R5 · UC-PINL-03, UC-PINL-05
- **Tiền điều kiện.** Chủ A có phiên thường và 3 lần sai. Thu ngân A có phiên thường.
- **Dữ liệu thử và các bước.**
  - (a) `currentPin = '12a456'`.
  - (b) `expectedRevision` lệch 1.
  - (c) Gọi bằng phiên của Thu ngân A.
  - (d) Gửi lại R1 của một yêu cầu đã nhận `INVALID_PIN` với `failedAttempts = 4`, cùng nội dung.
  - (e) Gửi lại R1 với `newPin` khác.
  - (f) Không có header `x-pos-employee-token`.
- **Kết quả mong đợi.**
  - (a) `INVALID_EMPLOYEE_REQUEST`. (b) `EMPLOYEE_VERSION_CONFLICT`. (c) `FORBIDDEN`. (d) Đúng phản hồi đã lưu, `failedAttempts = 4`. (e) `ADMIN_REQUEST_REUSED`. (f) `EMPLOYEE_SESSION_REQUIRED`.
  - Số lần sai của Chủ A sau cả ca: 4 (3 ban đầu + 1 của yêu cầu R1 gốc).
- **Nơi hiện thực.** `tests/contracts/employeePinAttemptLimit.local.test.mjs`.

### TC-PINL-15 — Lối đặt lại bị từ chối hoặc `noop` không gỡ chặn
Tích hợp SQL · PINL-R6 · UC-PINL-04
- **Tiền điều kiện.** Thu ngân A và Chủ A cùng bị chặn tới `T0 + 600 giây`. Đồng hồ `T0 + 60 giây`.
- **Dữ liệu thử và các bước.**
  - (a) Quản lý A1 đặt lại PIN Thu ngân A bằng `111111`.
  - (b) Quản lý A2 đặt lại PIN Thu ngân A bằng `444444`.
  - (c) Quản lý A1 đặt lại với `expectedRevision` lệch.
  - (d) Chủ A dùng Quên PIN với mã OTP sai; rồi với mã đúng nhưng `newPin = 384729`; rồi với mã đã hết hạn; rồi với một thử thách OTP đã ở trạng thái `locked`.
  - (e) Quản lý A1 đặt lại PIN của Chủ A bằng `444444`.
  - (f) Chủ A có cờ đổi PIN bắt buộc và đang có phiên `required_pin_change`; Chủ A bị chặn sau đó; gọi `permission_complete_required_pin_change` với `newPin` bằng PIN hiện tại.
  - (g) Thu ngân B được thêm override một quyền hiệu lực mà Quản lý A1 không có, và bị chặn; Quản lý A1 đặt lại PIN Thu ngân B bằng `444444`.
  - Sau mỗi biến thể, gọi `permission_start_session` cho nhân viên đó với PIN hiện tại.
- **Kết quả mong đợi.**
  - (a) `outcome = "noop"`. (b) `FORBIDDEN`, vì Quản lý A2 thiếu quyền quản lý nhân viên. (c) `EMPLOYEE_VERSION_CONFLICT`. (d) `A_OTP_INVALID`, `PIN_REUSE_NOT_ALLOWED`, `A_OTP_EXPIRED`, `A_OTP_ATTEMPTS_EXCEEDED`. (e) `OWNER_PROTECTED`. (f) `PIN_REUSE_NOT_ALLOWED`. (g) `PERMISSION_CEILING_EXCEEDED` ([permission-administration.sql dòng 172–178](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/candidate/permission-administration.sql#L172-L178)).
  - Sau mỗi biến thể, dòng đếm không đổi và đăng nhập vẫn trả `EMPLOYEE_PIN_LOCKED`.
- **Nơi hiện thực.** `tests/contracts/employeePinAttemptLimit.local.test.mjs`.

### TC-PINL-16 — Adapter bỏ `details` sai hợp đồng
Đơn vị (adapter Supabase, RPC giả) · PINL-R9, PINL-R2, PINL-R3 · UC-PINL-01, UC-PINL-02, UC-PINL-03
- **Dữ liệu thử.** RPC giả trả lần lượt:
  - `INVALID_PIN` với `details`: `null`; `{}`; `{"failedAttempts": 6, "remainingAttempts": 4}`; `{"failedAttempts": 0, "remainingAttempts": 10}`; `{"failedAttempts": 10, "remainingAttempts": 0}`; `{"failedAttempts": 6, "remainingAttempts": 3}`; `{"failedAttempts": "6", "remainingAttempts": 4}`; `{"failedAttempts": 6.5, "remainingAttempts": 3.5}`; `{"failedAttempts": 6, "remainingAttempts": 4, "token": "x"}`.
  - `EMPLOYEE_PIN_LOCKED` với `details`: hợp lệ; hợp lệ với `lockedUntil = "2026-12-21T08:20:00.123456+00:00"`; hợp lệ với `lockedUntil = "2026-12-21T15:20:00+07:00"`; hợp lệ với `lockedUntil = "2026-12-21T08:20:00Z"`; `retryAfterSeconds` 0, 601, `"600"`; `lockedUntil` `"abc"`; thiếu `storeTimezone`; `storeTimezone` dài 65 ký tự; có thêm trường.
  - `EMPLOYEE_PIN_LOCKED` với `details` hợp lệ qua `changeOwnPin`; `INVALID_PIN` có `details` hợp lệ qua `changeOwnPin`.
- **Kết quả mong đợi.**
  - Chỉ các `details` ghi "hợp lệ" (một của `INVALID_PIN`, bốn của `EMPLOYEE_PIN_LOCKED`) cho `cause` bằng đúng object chỉ gồm các trường trong hợp đồng; mọi trường hợp khác cho `cause` `undefined` và giữ nguyên mã lỗi.
  - `JSON.stringify(error)` và `error.cause` không chứa `token`, PIN hay object phản hồi gốc.
  - Qua `changeOwnPin`, `INVALID_PIN` có `message` "PIN hiện tại không đúng." và vẫn giữ `cause`.
- **Nơi hiện thực.** `src/adapters/supabase/pinAttemptLimit.test.ts`; phần kiểm `details` ở `src/core/pinAttemptLimit.test.ts`.

### TC-PINL-17 — Màn PIN với chặn không có giờ và các lỗi có sẵn
Giao diện (Vitest, mock) · PINL-R4, PINL-R9 · UC-PINL-01, UC-PINL-02
- **Dữ liệu thử và các bước.** Port trả cho Thu ngân A lần lượt: (a) `EMPLOYEE_PIN_LOCKED` không có `cause`; (b) `AUTH_REQUIRED`; (c) `STORE_SUSPENDED`; (d) `EMPLOYEE_ROLE_UNAVAILABLE`; (e) `PERMISSION_UPDATE_UNAVAILABLE`.
- **Kết quả mong đợi.**
  - (a) `pin-error` = "PIN của Thu ngân A đang tạm bị chặn. Vui lòng thử lại sau."; không có `pin-lockout-countdown`; bàn phím bật.
  - (b) "Phiên cửa hàng không còn hợp lệ. Vui lòng ghép quán lại."
  - (c), (d), (e): `pin-error` bằng `toToastError(error)` như trước change ([PasscodeScreen.tsx:79-85](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/app/screens/PasscodeScreen.tsx#L79-L85)); change không đổi nhánh này.
  - Với (a), `pin-error` không chứa `message` mà port gắn vào lỗi.
- **Nơi hiện thực.** `src/app/passcodeErrorMessages.test.tsx`.

### TC-PINL-18 — Câu báo khi tự đổi PIN
Giao diện (Vitest, mock) · PINL-R5 · UC-PINL-03 · DEC-PIN-11
- **Tiền điều kiện.** Phần quản lý nhân viên mở hồ sơ của chính Chủ A.
- **Dữ liệu thử.** Port `changeOwnPin` trả: (a) `INVALID_PIN` với `failedAttempts = 3`; (b) với `failedAttempts = 7`; (c) `EMPLOYEE_PIN_LOCKED` với `lockedUntil = "2026-12-21T08:20:00+00:00"`, `storeTimezone = "Asia/Ho_Chi_Minh"`; (d) `EMPLOYEE_PIN_LOCKED` không có `cause`.
- **Các bước.** Nhập PIN hiện tại, PIN mới, xác nhận; bấm lưu.
- **Kết quả mong đợi.** Toast lỗi:
  - (a) "PIN hiện tại không đúng."
  - (b) "PIN hiện tại không đúng. Bạn đã nhập sai 7 lần. Sai thêm 3 lần, đăng nhập bằng PIN sẽ bị chặn 10 phút."
  - (c) "PIN của bạn đang bị chặn tới 15:20. Phiên đang mở vẫn dùng được; thử đổi PIN lại sau thời điểm này."
  - (d) "PIN của bạn đang tạm bị chặn. Vui lòng thử lại sau."
  - Phiên không bị xóa; drawer vẫn mở; các ô giữ giá trị.
- **Nơi hiện thực.** `src/app/employeePinInputs.test.tsx`.

## Biên

### TC-PINL-19 — Biên số lần và thời gian chặn
Tích hợp SQL · PINL-R2, PINL-R3 · UC-PINL-01
- **Dữ liệu thử và các bước.**
  - (a) Lần sai thứ 5 và thứ 6 (đã có ở TC-PINL-02, so riêng ranh giới).
  - (b) Lần sai thứ 9 và thứ 10.
  - (c) Bị chặn từ `T0`; gọi lúc `T0 + 0,001 giây`, `T0 + 599,001 giây`, `T0 + 599,999 giây`, `T0 + 600 giây`, `T0 + 600,001 giây`.
- **Kết quả mong đợi.**
  - (a) Lần 5 `remainingAttempts = 5`; lần 6 `remainingAttempts = 4`.
  - (b) Lần 9 trả `INVALID_PIN` với `remainingAttempts = 1`; lần 10 trả `EMPLOYEE_PIN_LOCKED`.
  - (c) Ba lời gọi đầu trả `EMPLOYEE_PIN_LOCKED` với `retryAfterSeconds` 600, 1, 1 (làm tròn lên); lúc `T0 + 600 giây` và `T0 + 600,001 giây` chặn đã hết, PIN sai trả `failedAttempts = 1`.
- **Nơi hiện thực.** `tests/contracts/employeePinAttemptLimit.local.test.mjs`, (a) nằm cùng bước TC-PINL-02, (b) cùng bước TC-PINL-04.

### TC-PINL-20 — Biên hiển thị giờ và đếm ngược
Đơn vị (`src/core`) + giao diện (đồng hồ giả) · PINL-R4 · UC-PINL-02
- **Dữ liệu thử và kết quả mong đợi.**
  - `formatCountdown`: 600 → "10:00"; 599 → "9:59"; 60 → "1:00"; 59 → "0:59"; 1 → "0:01".
  - `formatLockoutTime("2026-12-21T08:20:00+00:00", "Asia/Ho_Chi_Minh")` → "15:20"; với `"2026-12-21T16:55:00Z"` → "23:55"; với `"2026-12-21T17:05:00Z"` → "00:05"; với múi giờ `"Mars/Base"` hoặc `""` → như `Asia/Saigon`.
  - Giao diện: `Date` của máy lệch +30 phút và −30 phút so với đồng hồ giả của `performance`; bàn phím vẫn tắt đúng 600 giây, câu P3 vẫn ghi "15:20".
  - Múi giờ của máy khác múi giờ quán (DEC-PIN-13): chạy cùng ca với múi giờ tiến trình là `UTC` và `America/New_York` (đặt `TZ` cho tiến trình test); `formatLockoutTime("2026-12-21T08:20:00+00:00", "Asia/Ho_Chi_Minh")` vẫn → "15:20" và câu P3 vẫn ghi "15:20", không ghi "08:20" hay "03:20".
- **Nơi hiện thực.** `src/core/pinAttemptLimit.test.ts` (hàm), `src/app/pinLockoutStore.test.ts` và `src/app/passcodeErrorMessages.test.tsx` (đồng hồ và múi giờ của máy).

### TC-PINL-21 — Mã lỗi mới không bị khớp nhầm
Đơn vị (adapter Supabase) · PINL-R9 · UC-PINL-01
- **Dữ liệu thử.** Mọi mã trong `AppErrorCode` sau khi thêm mã mới.
- **Các bước.** Với mỗi mã `c`, kiểm `"EMPLOYEE_PIN_LOCKED".includes(c)` và `c.includes("EMPLOYEE_PIN_LOCKED")`; gọi `mapSupabaseError({ message: "EMPLOYEE_PIN_LOCKED" })`.
- **Kết quả mong đợi.** Chỉ chính mã mới thỏa; `mapSupabaseError` trả `code = "EMPLOYEE_PIN_LOCKED"` với câu mặc định "Đăng nhập bằng PIN của nhân viên này đang tạm bị chặn."
- **Nơi hiện thực.** `src/adapters/supabase/pinAttemptLimit.test.ts`.

### TC-PINL-22 — Biên của hàm lọc ô PIN
Đơn vị (`src/core`) · PINL-R10 · UC-PINL-05
- **Dữ liệu thử và kết quả mong đợi.** `pinInputValue`:
  - `""` → `""`; `"abc"` → `""`; `"0"` → `"0"`; `"123456"` → `"123456"`; `"1234567"` → `"123456"`; `"12 34 56"` → `"123456"`; `"١٢٣"` → `""`; `"１２３"` → `""`; `"12\n34"` → `"1234"`.
- **Nơi hiện thực.** `src/core/pinAttemptLimit.test.ts`.

### TC-PINL-23 — Nhiều kết nối gửi cùng lúc
Tích hợp SQL, PostgreSQL 16 trong CI · PINL-R1, PINL-R3 · UC-PINL-01
- **Các bước.**
  - (a) Thu ngân A có 4 lần sai; hai kết nối gửi `000000` cùng lúc (kết nối thứ nhất mở transaction và giữ khóa trước, kết nối thứ hai chờ).
  - (b) Thu ngân A có 9 lần sai; hai kết nối gửi `000000` cùng lúc.
  - (c) Thu ngân A có 9 lần sai; kết nối thứ nhất gửi `000000`, kết nối thứ hai gửi `111111` ngay sau.
  - (d) Thu ngân A có 4 lần sai; một kết nối gửi `000000`, kết nối kia gọi `permission_admin_reset_pin` với PIN mới cùng lúc.
  - (e) Như (d) nhưng Thu ngân A có 9 lần sai, chạy theo cả hai thứ tự lấy khóa (DEC-PIN-14). Ca thêm ở PR #137.
- **Kết quả mong đợi.**
  - (a) Một phản hồi `failedAttempts = 5`, phản hồi kia `failedAttempts = 6`; dòng đếm `failed_count = 6`.
  - (b) Phản hồi thứ nhất `EMPLOYEE_PIN_LOCKED` với `retryAfterSeconds = 600`; phản hồi thứ hai `EMPLOYEE_PIN_LOCKED` với cùng `lockedUntil`; `locked_until` không bị kéo dài.
  - (c) Phản hồi thứ hai `EMPLOYEE_PIN_LOCKED`, không tạo phiên.
  - (d) Kết quả theo thứ tự lấy khóa: nếu đặt lại xong trước thì lần sai được tính là lần 1 trên PIN mới; nếu lần sai xong trước thì đặt lại xóa dòng đếm. Không có trạng thái nào có dòng đếm sau khi đặt lại mà không có lần sai sau đó.
  - (e) Lần sai xong trước: lần sai trả `EMPLOYEE_PIN_LOCKED` với `retryAfterSeconds = 600`, đặt lại trả `applied`, dòng đếm giữ `failed_count = 10` và `locked_until` cũ. Đặt lại xong trước: đặt lại trả `applied`, lần sai trả `failedAttempts = 1`.
  - CI xác nhận ca không bị bỏ qua, như cách workflow QR kiểm tên ca.
- **Nơi hiện thực.** `tests/contracts/employeePinAttemptLimit.local.test.mjs`, năm bước (a) đến (e), chạy trong workflow `pin-attempt-limit-sql`; workflow kiểm tên từng bước và số ca bị bỏ qua bằng 0.

## Bảo mật và quyền

### TC-PINL-24 — Bảng và hàm phụ không gọi được bằng role client
Tích hợp SQL · PINL-R7 · UC-PINL-06
- **Các bước.** Với mỗi role `anon`, `authenticated`, `service_role`: `set role`, rồi `select`, `insert`, `update`, `delete` trên `private.employee_pin_attempts`; gọi từng hàm phụ ở design mục Hàm phụ.
- **Kết quả mong đợi.** Mọi câu lệnh lỗi quyền (`42501`) hoặc không thấy schema; dữ liệu bảng không đổi.
- **Nơi hiện thực.** `tests/contracts/employeePinAttemptLimit.local.test.mjs`.

### TC-PINL-25 — Không lộ trạng thái đếm qua các lối đọc
Tích hợp SQL · PINL-R7, PINL-R4 · UC-PINL-01, UC-PINL-02
- **Tiền điều kiện.** Thu ngân A bị chặn, Chủ A có 7 lần sai.
- **Các bước.** Gọi `permission_list_roster`; `permission_admin_list`, `permission_admin_get(<Thu ngân A>)` bằng phiên Quản lý A1; `permission_admin_audit` bằng phiên Chủ A; đọc `store_change_signals` trước và sau 10 lần sai; liệt kê cột của `private.employee_pin_attempts`.
- **Kết quả mong đợi.**
  - `permission_list_roster` mỗi phần tử chỉ có `id`, `name`.
  - Kết quả quản trị và audit không có trường nào chứa `failed`, `attempt`, `locked` hay giờ hết chặn; không có dòng audit mới cho lần sai ở màn PIN.
  - `store_change_signals` không đổi.
  - Bảng chỉ có các cột `store_id`, `employee_id`, `failed_count`, `locked_until`, `updated_at`.
- **Nơi hiện thực.** `tests/contracts/employeePinAttemptLimit.local.test.mjs`.

### TC-PINL-26 — Xóa dữ liệu web hay ghép lại máy không gỡ chặn
Tích hợp SQL + giao diện · PINL-R1, PINL-R3, PINL-R4 · UC-PINL-01, UC-PINL-02
- **Các bước.**
  - (a) SQL: Thu ngân A bị chặn bằng phiên Auth S1 của quán A; gọi `permission_start_session` bằng phiên Auth S2 khác của cùng tài khoản quán (giả lập ghép lại máy), PIN đúng.
  - (b) SQL: Thu ngân A có 7 lần sai từ S1; từ S2 nhập sai 1 lần.
  - (c) Giao diện: theo dõi `Storage.prototype.setItem`, `indexedDB.open` và `document.cookie` trong TC-PINL-05.
- **Kết quả mong đợi.**
  - (a) `EMPLOYEE_PIN_LOCKED`. (b) `failedAttempts = 8`.
  - (c) Không lần ghi nào chứa id nhân viên, `lockedUntil` hay `retryAfterSeconds`.
- **Nơi hiện thực.** (a), (b) ở `tests/contracts/employeePinAttemptLimit.local.test.mjs`; (c) ở `src/app/passcodeErrorMessages.test.tsx` và `src/app/pinLockoutStore.test.ts`.

### TC-PINL-27 — File áp từ chối khi còn lối đăng nhập cũ
Tích hợp SQL · PINL-R8, PINL-R6 · UC-PINL-06
- **Các bước.**
  1. Trên database thử, `grant execute on function public.start_employee_session(uuid,text) to authenticated`; chạy file áp.
  2. Thu quyền đó; tạo lại `verify_employee_pin` có quyền cho `public`; chạy file áp.
  3. Thu quyền; `grant execute on function public.reset_employee_pin(uuid,text) to authenticated`; chạy file áp. Thu quyền; tạo lại `public.seed_employee(uuid,text,public.employee_role,text,text)` theo 014 nếu không tồn tại, cấp quyền cho `authenticated`, chạy file áp.
  4. Thu quyền; chạy file áp.
  5. Thu ngân A bị chặn. Với role `authenticated`, gọi `start_employee_session`, `verify_employee_pin` nếu còn tồn tại, và `reset_employee_pin(<Thu ngân A>, '111111')`.
- **Kết quả mong đợi.**
  - Bước 1, 2, 3: lỗi `PINL_LEGACY_PIN_PATH_OPEN`; không có bảng, trigger, hàm phụ; MD5 thân hai hàm không đổi.
  - Bước 4: áp thành công.
  - Bước 5: lỗi quyền hoặc hàm không tồn tại; không thêm dòng `employee_sessions`; dòng đếm của Thu ngân A không đổi.
- **Nơi hiện thực.** `tests/contracts/employeePinAttemptLimit.local.test.mjs`.

### TC-PINL-28 — Khối kiểm, dấu vân tay và bản gỡ
Tích hợp SQL + rà soát · PINL-R9, PINL-R8 · UC-PINL-06
- **Các bước.**
  1. Tính MD5 phần thân giữa hai dấu `$$` của `permission_start_session` trong `owner-provisioning-suspension.sql` và `permission_pin_change` trong `permission-identity.sql` từ file trong repo; so với hai hằng số trong file áp.
  2. Sửa thân `permission_start_session` trên database thử (thêm một dòng chú thích); chạy file áp.
  3. Khôi phục; chạy file áp; chạy file áp lần hai.
  4. Ghi một vài dòng đếm; chạy file gỡ; chạy file gỡ lần hai.
  5. Sau khi gỡ, nhập sai PIN 12 lần cho Thu ngân A.
- **Kết quả mong đợi.**
  - Bước 1: bằng nhau.
  - Bước 2: `PINL_BASE_FUNCTION_DRIFT: public.permission_start_session`; database giữ nguyên.
  - Bước 3: lần đầu thành công; lần hai `PINL_ALREADY_APPLIED`.
  - Bước 4: lần đầu thành công, không còn bảng, trigger, hàm phụ, MD5 thân hai hàm bằng hai hằng số ở bước 1; lần hai `PINL_NOT_APPLIED`.
  - Bước 5: cả 12 lần trả `INVALID_PIN` với `details` null.
- **Nơi hiện thực.** `tests/contracts/employeePinAttemptLimit.local.test.mjs`.

### TC-PINL-29 — Cô lập theo quán và theo nhân viên
Tích hợp SQL · PINL-R1, PINL-R3 · UC-PINL-01
- **Tiền điều kiện.** Thu ngân A bị chặn.
- **Các bước.** Thu ngân B của quán A đăng nhập bằng `222222`; Thu ngân C của quán B nhập sai 1 lần rồi đúng; từ phiên quán B gọi với id Thu ngân A và `111111`.
- **Kết quả mong đợi.** Thu ngân B `ok: true`; Thu ngân C `failedAttempts = 1` rồi `ok: true`; lời gọi chéo quán trả `INVALID_PIN` với `details` null; dòng đếm của Thu ngân A không đổi.
- **Nơi hiện thực.** `tests/contracts/employeePinAttemptLimit.local.test.mjs`.

### TC-PINL-30 — Phiên đang mở không bị đóng khi bị chặn
Tích hợp SQL · PINL-R3 · UC-PINL-02
- **Tiền điều kiện.** Thu ngân A có phiên thường P mở lúc `T0 − 60 giây`.
- **Các bước.** Nhập sai 10 lần cho Thu ngân A từ một phiên Auth khác; gọi `permission_get_authority` và `permission_get_revision` với token của P.
- **Kết quả mong đợi.** Hai lời gọi `ok: true`; dòng phiên P có `revoked_at` null và `expires_at` không đổi.
- **Nơi hiện thực.** `tests/contracts/employeePinAttemptLimit.local.test.mjs`.

### TC-PINL-31 — Giao diện mới với server cũ
Đơn vị adapter + giao diện + kiểm trên Preview · PINL-R9 · UC-PINL-01
- **Các bước.**
  - (a) Adapter Supabase với RPC giả trả `INVALID_PIN` không có `details` 12 lần, rồi phản hồi thành công.
  - (b) Giao diện với port trả như (a).
  - (c) Sau PINL-T09, trước PINL-T10: trên bản Preview dùng staging, AI chọn "Thu ngân thử PINL" và nhập `000000` 12 lần; Linh nhập PIN đúng một lần.
- **Kết quả mong đợi.** Mỗi lần sai hiện "PIN không đúng. Vui lòng thử lại."; bàn phím không bị tắt; lần đúng vào được POS. Ở (c), AI đọc chỉ đọc xác nhận staging chưa có bảng `private.employee_pin_attempts`.
- **Nơi hiện thực.** (a) ở `src/adapters/supabase/pinAttemptLimit.test.ts`; (b) ở `src/app/passcodeErrorMessages.test.tsx`; (c) chạy tay trên Preview `54df680` ngày 20/12/2026 với nhân viên "Thu ngân demo", ghi ở [biên bản nghiệm thu](../../../../docs/workflow/tasks/employee-pin-attempt-limit-2026-12-20/nghiem-thu.md).

### TC-PINL-32 — Kiểm trên staging qua Preview sau khi áp SQL
E2E trên Preview dùng staging · requirement sửa, PINL-R1 đến PINL-R4, PINL-R6 · UC-PINL-01, UC-PINL-02, UC-PINL-04
- **Tiền điều kiện.** PINL-T10 đã áp SQL. Quán thử #0032, "Thu ngân thử PINL" không có dòng đếm. Bản Preview build từ commit đã phát hành ở PINL-T09.
- **Các bước.**
  1. AI chạy script Playwright trên Preview: chọn nhân viên thử, nhập `000000` 10 lần, chụp màn sau lần 6 và lần 10.
  2. AI đọc chỉ đọc dòng đếm của nhân viên thử.
  3. AI tải lại trang, chọn nhân viên thử, nhập `000000` một lần.
  4. Linh đăng nhập một nhân viên khác của quán thử trên cùng máy.
  5. Theo DEC-PIN-14, sau khi áp `employee-pin-lock-holds.sql` (PINL-T14):
     - (a) Khi nhân viên thử đang bị chặn, Linh đặt PIN mới cho nhân viên thử trong quản trị. AI đọc chỉ đọc dòng đếm. Linh tải lại trang, chọn nhân viên thử, nhập PIN mới một lần.
     - (b) Sau giờ hết chặn, Linh đăng nhập nhân viên thử bằng PIN mới.
     - (c) AI nhập `000000` ba lần cho nhân viên thử. Linh đặt PIN mới khác cho nhân viên thử trong quản trị. AI đọc chỉ đọc dòng đếm. Linh đăng nhập nhân viên thử bằng PIN vừa đặt.
  6. AI đọc chỉ đọc dòng đếm.
  7. AI chạy script gửi một lời gọi `permission_start_session` cho nhân viên thử với PIN `000000` và header `Prefer: tx=rollback`, bằng phiên quán của bản Preview; đọc chỉ đọc dòng đếm. Lời gọi phải kèm header `x-pos-permission-contract: 2` như ứng dụng; thiếu header này server trả HTTP 426 `WRITE_PROTOCOL_UNSUPPORTED` trước khi chạy RPC, không phải kết quả của bước này.
- **Kết quả mong đợi.**
  - Bước 1: lần 6 hiện P2 với 6 và 4; lần 10 hiện P3 với giờ quán và "Còn 10:00" hoặc "Còn 9:59", bàn phím tắt.
  - Bước 2: `failed_count = 10`, `locked_until` cách `updated_at` đúng 600 giây.
  - Bước 3: P3 hiện lại với số giây còn lại nhỏ hơn; dòng đếm không đổi.
  - Bước 4: vào được POS.
  - Bước 5 (a): đặt lại thành công; dòng đếm giữ `failed_count = 10` và `locked_until` cũ; nhập PIN mới hiện P3 với giờ hết chặn cũ, dòng đếm không đổi. (b): vào được POS bằng PIN mới. (c): sau khi đặt lại không còn dòng đếm; vào được POS ngay bằng PIN vừa đặt.
  - Bước 6: không còn dòng đếm.
  - Bước 7, một trong hai kết quả an toàn: (a) lời gọi nhận `INVALID_PIN` và dòng đếm có `failed_count = 1`, tức lời gọi vẫn được commit; (b) PostgREST từ chối header bằng lỗi 4xx, không tạo phiên và không có dòng đếm. Nếu lời gọi nhận phản hồi so PIN (`INVALID_PIN` hoặc `ok`) mà không có dòng đếm thì dừng và báo Linh (design mục Rủi ro).
- **Nơi hiện thực.** Chạy tay trên Preview `54df680` ngày 20 và 21/12/2026; bước 7 là script chạy trong trang Preview, không lưu vào repo. Kết quả ở [biên bản nghiệm thu](../../../../docs/workflow/tasks/employee-pin-attempt-limit-2026-12-20/nghiem-thu.md).

### TC-PINL-33 — Nghiệm thu trên domain demo
Thủ công có AI đọc database · PINL-R2, PINL-R3, PINL-R4, PINL-R9 · UC-PINL-01, UC-PINL-02
- **Tiền điều kiện.** Như TC-PINL-32, trên domain demo. Quên PIN trên demo đã nghiệm thu.
- **Các bước.**
  1. Linh nhập sai 6 lần cho "Thu ngân thử PINL"; chụp màn.
  2. Linh nhập sai thêm 4 lần; chụp màn.
  3. AI đọc chỉ đọc dòng đếm và so giờ hết chặn với câu P3 trong ảnh.
  4. Linh chờ hết đếm ngược, rồi đăng nhập bằng PIN đúng.
- **Kết quả mong đợi.** Như bước 1, 2 của TC-PINL-32; giờ trong P3 bằng `locked_until` theo giờ quán; bước 4 vào được POS và không còn dòng đếm.
- **Nơi hiện thực.** [Biên bản nghiệm thu](../../../../docs/workflow/tasks/employee-pin-attempt-limit-2026-12-20/nghiem-thu.md), mục TC-PINL-33. Đạt ngày 22/12/2026 trên bản `073a88a`; ở lượt này AI nhập các lần PIN sai theo yêu cầu của Linh.

### TC-PINL-34 — ui-audit màn PIN khi bị chặn
Giao diện (`ui-audit`) · PINL-R4 · UC-PINL-02
- **Các bước.** Thêm trạng thái "passcode bị chặn" vào `ui-audit/config.json` (mock trả `EMPLOYEE_PIN_LOCKED`); chạy `npm run ui-audit:selftest` rồi `npm run ui-audit`; mở ảnh trong `ui-audit/out/`.
- **Kết quả mong đợi.** Selftest báo đúng số finding đã ghi trong `ui-audit/README.md` và in `selftest OK`; không có finding mới thật ở `pin-lockout-message`, `pin-lockout-countdown` và bàn phím ở khổ 568 × 320 trở lên. AI không chạy `ui-audit:update`.
- **Nơi hiện thực.** Trạng thái `passcode-locked` trong `ui-audit/config.json`, chạy ở lane audit của `POS light CI`.

### TC-PINL-35 — Rà thứ tự phát hành
Rà soát · PINL-R9 · UC-PINL-06
- **Các bước.** Đọc biên bản: ngày giờ nghiệm thu Quên PIN trên demo, commit và giờ phát hành giao diện ở PINL-T09, giờ áp SQL ở PINL-T10.
- **Kết quả mong đợi.** Nghiệm thu Quên PIN trước phát hành giao diện; phát hành giao diện trước áp SQL; commit áp SQL bằng commit trên `main` có file ứng viên đã qua TC-PINL-28.
- **Nơi hiện thực.** [Biên bản nghiệm thu](../../../../docs/workflow/tasks/employee-pin-attempt-limit-2026-12-20/nghiem-thu.md), mục TC-PINL-35. Đạt ngày 22/12/2026.

### TC-PINL-36 — File bổ sung giữ chặn: áp, gỡ và khối kiểm
Tích hợp SQL · PINL-R6, PINL-R7 · UC-PINL-04, UC-PINL-06
- **Tiền điều kiện.** Database thử đã áp `employee-pin-attempt-limit.sql` ở `main@54df680`, trừ bước 1.
- **Các bước.**
  1. Trên database chưa áp `employee-pin-attempt-limit.sql`, chạy `employee-pin-lock-holds.sql`.
  2. Đổi thân hàm `private.employee_pin_attempts_reset()` thành một bản khác (thêm một dòng chú thích); chạy file áp bổ sung. Trả thân hàm về bản gốc.
  3. Chạy file áp bổ sung; chạy lại lần hai.
  4. Chạy TC-PINL-08 (a), (b), (e), (f) và TC-PINL-15.
  5. Chạy file gỡ bổ sung; chạy lại lần hai; chạy lại TC-PINL-08 (a) với thân hàm cũ.
- **Kết quả mong đợi.**
  - Bước 1: lỗi `PINL_NOT_APPLIED`, database không đổi.
  - Bước 2: lỗi `PINL_LOCK_HOLDS_DRIFT`, thân hàm không đổi.
  - Bước 3: lần đầu thành công; MD5 thân hàm bằng giá trị "sau khi áp" trong design; trigger vẫn bật; hàm trigger vẫn `security definer`; `anon`, `authenticated`, `service_role` không có quyền `execute`; MD5 `permission_start_session` và `private.permission_pin_change` không đổi. Lần hai: lỗi `PINL_LOCK_HOLDS_DRIFT`.
  - Bước 4: kết quả như TC-PINL-08 và TC-PINL-15.
  - Bước 5: lần đầu thành công, MD5 thân hàm về `7f68bcc77b7c8dc471f294a1bf3aca15`; lần hai bị khối kiểm từ chối; TC-PINL-08 (a) với thân hàm cũ cho thấy đặt lại PIN xóa dòng đếm (hành vi trước DEC-PIN-14).
- **Nơi hiện thực.** `tests/contracts/employeePinAttemptLimit.local.test.mjs`, các bước `TC-PINL-36 (1)`, `TC-PINL-36 (2, 3)`, `TC-PINL-36 (5)`, chạy trong workflow `pin-attempt-limit-sql` ([PR #136](https://github.com/nguyentronglinh045/pos-cafe/pull/136)). Bước áp trên staging ở PINL-T14.
