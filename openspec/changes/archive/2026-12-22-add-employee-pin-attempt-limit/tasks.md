# Các bước thực hiện giới hạn số lần nhập sai PIN

Trạng thái ngày 20/12/2026: **PINL-T00, PINL-T01 và PINL-T02 xong; sẵn sàng làm PINL-T03; các task còn lại chưa bắt đầu**. Bộ spec đã qua AI review độc lập (hai reviewer `APPROVE` bản ở commit `7783bca`, [biên bản review](../../../../docs/workflow/tasks/employee-pin-attempt-limit-2026-12-20/review-spec.md)), Linh đã trả lời các câu hỏi (DEC-PIN-10 đến DEC-PIN-13) và duyệt bộ spec ngày 20/12/2026 (PINL-T00). Mỗi task ước lượng tối đa khoảng 2 giờ. Code nằm trên nhánh topic tách từ `main`; tài liệu nằm trên `docs`.

Cập nhật tối ngày 20/12/2026: PINL-T03 đến PINL-T08b xong qua [PR #134](https://github.com/nguyentronglinh045/pos-cafe/pull/134), merge vào `main` ở `54df680`. PINL-T09 xong: giao diện `54df680` chạy trên Preview và domain demo. PINL-T10 xong: Linh đồng ý áp ("Đồng ý áp"), AI áp file lên staging qua SQL Editor; kết quả kiểm sau khi áp đạt cả sáu mục, MD5 hai hàm bằng `fe862808d9b2ffd6203577847e2db760` và `f718314cadf25f11648278c14137e6b9`. PINL-T11 đang dừng: TC-PINL-32 bước 1 đến 4 đạt; ở bước 5, đặt PIN mới gỡ chặn ở server nhưng màn PIN trên cùng máy vẫn khóa tới hết đếm ngược. Linh chốt DEC-PIN-14 (giữ chặn khi đặt PIN mới, trừ chủ quán); phần sửa ở PINL-T13 đến PINL-T15; Linh duyệt spec ngày 20/12/2026 ("Duyệt spec", bản `88168b8`), sẵn sàng làm PINL-T13. Biên bản chi tiết ghi ở PINL-T12.

Cập nhật sáng ngày 21/12/2026: PINL-T13 xong qua [PR #136](https://github.com/nguyentronglinh045/pos-cafe/pull/136), merge vào `main` ở `10aa5c8`; PR được merge chỉ dựa trên test hợp đồng SQL và CI; review độc lập (AI review) chạy bổ sung sau khi merge, kết luận `APPROVE` với 2 minor và 3 nit; 2 minor và nit về dòng LF sửa ở [PR #137](https://github.com/nguyentronglinh045/pos-cafe/pull/137) (merge `f166067`), ghi trong biên bản. PINL-T14 xong: Linh đồng ý áp, MD5 thân hàm trigger trên staging đổi từ `7f68bcc77b7c8dc471f294a1bf3aca15` sang `fbd7c851cd72063175085dcc965035fb`, kiểm sau khi áp đạt. PINL-T15: TC-PINL-32 bước 5 đến 7 đạt; TC-PINL-33 trên domain demo chưa chạy. Biên bản PINL-T09 đến PINL-T15 ở [biên bản nghiệm thu](../../../../docs/workflow/tasks/employee-pin-attempt-limit-2026-12-20/nghiem-thu.md); phần còn lại của PINL-T12 (tài liệu gốc, archive) chưa làm.

Cập nhật ngày 22/12/2026: TC-PINL-33 trên domain demo đạt, PINL-T15 xong. Lâm chạy bảy case ngày 21/12 trên bản `58f22e6`; Case 4 không tính vì PIN đặt trùng PIN đang dùng, Linh và AI chạy lại đạt ngày 22/12 trên bản `073a88a` ([biên bản](../../../../docs/workflow/tasks/employee-pin-attempt-limit-2026-12-20/nghiem-thu.md)). Cùng ngày: TC-PINL-35 đạt, PINL-T11 xong; tài liệu gốc trong `docs/` đã cập nhật và change đã archive, PINL-T12 xong. **Mọi task của change đã xong**, trừ phần walkthrough code của PINL-T08b: AI đề nghị khi bàn giao ngày 22/12/2026, đang chờ Linh. Các đoạn trạng thái ngày 20 và 21/12 ở trên là mốc lịch sử.

Phần bật Quên PIN chủ quán trên bản demo (DEC-PIN-07, DEC-PIN-08) không nằm trong file này; một phiên làm việc khác đã làm phần đó và nghiệm thu ngày 20/12/2026. File này chỉ dùng kết quả nghiệm thu của phần đó làm cổng ở PINL-T01.

Thứ tự bắt buộc:
1. Quên PIN trên demo đã nghiệm thu (DEC-PIN-08 câu 14) trước khi bắt đầu code phần giới hạn PIN (PINL-T03 trở đi).
2. Giao diện phát hành trước (PINL-T09), SQL áp lên staging sau (PINL-T10), theo DEC-PIN-06 câu 7 (a).
3. Nghiệm thu theo DEC-PIN-08 câu 15: AI làm phần lớn bằng test tự động, kể cả kiểm trên bản chạy thật; Linh chỉ nhập mã hoặc PIN ở bước AI không được làm. Trên domain demo, AI không nhập email, OTP hay PIN.

Duyệt spec không tự cho phép áp SQL lên staging hay phát hành lên domain demo. Hai bước đó cần Linh đồng ý riêng ngay trước khi làm (PINL-T09, PINL-T10).

`ci/release-policy.json` ghim hash của mọi file trong `trustedFiles`. Change này chạm ít nhất `ui-audit/config.json` ([release-policy.json dòng 31](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/ci/release-policy.json#L31)), ở PINL-T08a. Có thể chạm thêm, tùy cách viết test: `tests/smoke/helpers.ts`, `ci/smoke-applicability.json` (E2E ở PINL-T08a) và `scripts/project-preview.mjs` (script Preview ở PINL-T11). Task sửa một file có trong `trustedFiles` phải cập nhật hash trong cùng PR; Linh review thay đổi hash như một thay đổi về độ tin cậy phát hành. Không thêm script vào `package.json` nếu không cần; nếu cần thì cũng cập nhật hash.

## PINL-T00 — Linh duyệt bộ spec và trả lời câu hỏi mới
- **Trạng thái:** xong ngày 20/12/2026. Ngày 20/12/2026 Linh trả lời qua phiên khởi tạo change (phiên Claude Code "Kế hoạch giới hạn thử passcode"); phiên viết đặc tả ghi lại.
  - Q-PINL-16: "chọn A, vì code đã có sẵn rồi, giảm thời gian làm" (DEC-PIN-10).
  - Q-PINL-17: "chọn A" (DEC-PIN-11).
  - Bảy điểm AI cụ thể hóa: "1: đồng ý, 2: đúng, 3: đúng, 4: cái này cần cân nhắc nên hiện theo giờ của server theo cùng, 5: đúng, 6: đồng ý, 7: đồng ý". Sáu điểm đã chốt (DEC-PIN-12).
  - Điểm 4: AI hỏi lại ý "theo giờ của server" và nêu ba phương án; Linh trả lời "theo khuyến nghị của bạn", tức phương án (a), giữ như đặc tả (DEC-PIN-13).
  - Duyệt: Linh duyệt toàn bộ bộ spec ngày 20/12/2026, nguyên văn "Duyệt spec", trả lời câu AI hỏi "Bạn duyệt toàn bộ spec giới hạn PIN để bắt đầu code chưa?"; bản được duyệt là commit `6f3b468`, qua phiên khởi tạo change.
  - Mọi trả lời đều trùng phương án đặc tả đã viết, nên không phải sửa thiết kế; chỉ bỏ các dấu "chờ" và thêm một scenario, một ca kiểm cho máy đặt múi giờ khác múi giờ quán (PINL-R4, TC-PINL-20).
- **Input:** bảy artifact của change này; Q-PINL-16, Q-PINL-17 và bảy điểm AI cụ thể hóa trong proposal.
- **Output:**
  - Quyết định duyệt, hoặc yêu cầu sửa, ghi vào proposal kèm ngày.
  - Trả lời Q-PINL-16 (đổi PIN bắt buộc có gỡ chặn không) và Q-PINL-17 (câu báo khi tự đổi PIN). Trả lời khác khuyến nghị thì sửa spec, use case, design, testplan và traceability trước PINL-T03.
  - Phạm vi giao: code cục bộ.
- **Điều kiện bắt đầu:** review độc lập của bộ spec đã `APPROVE`.
- **Cách kiểm:** không áp dụng.

## PINL-T01 — Cổng: Quên PIN trên demo đã nghiệm thu
- **Trạng thái:** xong ngày 20/12/2026, theo kết quả phiên khởi tạo change (phiên Claude Code "Kế hoạch giới hạn thử passcode") gửi sang. Phiên viết đặc tả không chạy lại. Mục này là hồ sơ nghiệm thu của PINL-T01; chưa có hồ sơ riêng dưới `docs/workflow/tasks/`.
- **Kết quả:**
  - [PR #128](https://github.com/nguyentronglinh045/pos-cafe/pull/128) merge vào `main` tại `8cd7595` sau CI xanh 16/16. Linh duyệt environment `production`; [run phát hành](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50582075837) thành công; domain demo chạy build `8cd7595`.
  - Trên domain demo với quán thử #0032 (staging): nút "Quên mã PIN" hiện khi chọn chủ quán, ẩn khi chọn thu ngân và quản lý; AI kiểm trên Chrome của Linh. Hộp thoại không lộ email. AI bấm "Gửi mã xác minh"; Linh nhập OTP, đặt PIN mới và đăng nhập lại bằng PIN mới.
  - AI truy vấn chỉ đọc trên staging qua SQL Editor, khoảng 16:22 giờ Việt Nam: 1 challenge `owner_pin_reset` lúc 16:19:42 (`failed_attempts = 0`); 1 thư `pin_reset_otp` trạng thái `submitted`; 1 yêu cầu cho 1 nhân viên; 1 lượt so mã kết quả `reset` lúc 16:20:18; 17 phiên cũ của chủ quán bị thu hồi lúc 16:20:19; 1 phiên mới lúc 16:20:51 còn hiệu lực. Lúc truy vấn, `redacted_at` của challenge còn trống; chưa kiểm job dọn mã.
  - Giới hạn: một vòng thử với một quán; chưa thử OTP sai, hết hạn hay gửi lại mã trên domain demo.
- **Input:** biên bản nghiệm thu của phần Quên PIN chủ quán trên demo (DEC-PIN-08 câu 15).
- **Output:** dòng trong hồ sơ task ghi commit đã phát hành, ngày nghiệm thu và kết quả các ca trên domain demo.
- **Điều kiện đạt:** biên bản ghi chủ quán thấy "Quên mã PIN", nhận thư, đặt PIN mới và vào POS trên domain demo; thu ngân không thấy nút. Chưa đạt thì không bắt đầu PINL-T03.
- **Không thuộc phần này:** làm hay sửa phần Quên PIN trên demo.
- **Cách kiểm:** đọc biên bản; không chạy lại.

## PINL-T02 — Kiểm staging chỉ đọc: đã có kết quả, không còn chặn
- **Trạng thái:** xong ngày 20/12/2026. Phiên khởi tạo change (phiên Claude Code "Kế hoạch giới hạn thử passcode") báo đã chạy truy vấn chỉ đọc trong SQL Editor của project Supabase staging (`has_function_privilege`, `pg_proc`, đọc cấu hình cờ Edge và `private.mail_dispatches`) và gửi kết quả sang phiên viết đặc tả. Đây là kết quả do phiên đó báo; phiên viết đặc tả không tự chạy lại. Người chạy: AI (Claude Code, phiên gốc của Linh), bằng SQL Editor của Supabase dashboard trong Chrome đã đăng nhập của Linh, ngày 20/12/2026, khoảng 11:15–11:20 giờ Việt Nam (UTC+7); giờ là ước lượng theo lịch sử phiên. Truy vấn chỉ đọc trên `pg_proc` với `has_function_privilege` và trên `private.mail_dispatches`; cờ Edge đọc từ digest ở trang Edge Function Secrets.
- **Kết quả:**
  - Gói kích hoạt quyền đã áp lên staging.
  - `public.verify_employee_pin` không còn tồn tại.
  - `public.start_employee_session(uuid,text)` còn hàm nhưng `anon` và `authenticated` đều không có quyền `EXECUTE`.
  - `public.permission_start_session(uuid,text)` và `public.permission_change_own_pin(jsonb)`: `anon` không gọi được, `authenticated` gọi được. Đây là hai lối so PIN duy nhất client gọi được, nên bộ đếm chỉ cần gắn vào `permission_start_session` và `private.permission_pin_change` (design mục Đối chiếu với main).
  - Cờ Edge `POS_CAFE_FORGOT_OWNER_PIN_ENABLED` bằng `1` từ 29/11/2026; `owner_can_reset_pin` và `owner_request_pin_reset_otp` chỉ `service_role` gọi được.
  - `private.mail_dispatches` loại `pin_reset_otp`: 6 thư `submitted`, không có thư `queued`, `sending` hay `unknown`; thư gần nhất ngày 03/12/2026.
- **Chưa kiểm ở bước này, kiểm khi áp:** quyền `EXECUTE` của `reset_employee_pin` và `seed_employee` cũ, dấu vân tay MD5 của hai hàm và việc bảng `private.employee_pin_attempts` chưa có. Khối kiểm đầu file áp kiểm các điều này cùng quyền của lối đăng nhập cũ ngay trong transaction áp ở PINL-T10, nên không cần bước chặn riêng. Múi giờ của quán thử #0032 đọc ở PINL-T11.
- **Nếu khối kiểm ở PINL-T10 cho kết quả khác biên bản này:** database giữ nguyên; dừng và hỏi Linh kèm mã lỗi.

## PINL-T03 — Hàm thuần, kiểu và mã lỗi mới
- **Input:** design mục Ranh giới Ports and Adapters và Mã lỗi mới; usecases mục câu báo P1 đến P4.
- **Output:**
  - `src/core/pinAttemptLimit.ts`: ba hằng số, hai hàm kiểm `details`, `passcodePinErrorMessage`, `selfPinErrorMessage`, `formatLockoutTime`, `formatCountdown`, `pinInputValue`.
  - Kiểu `PinAttemptDetails`, `PinLockoutDetails` ở `src/domain/permissions.ts`; mã `EMPLOYEE_PIN_LOCKED` trong `AppErrorCode`, `PermissionErrorCode` và `permissionErrorMessages`.
  - Unit test.
- **Điều kiện bắt đầu:** PINL-T00, PINL-T01.
- **Cách kiểm:** TC-PINL-20 (phần hàm), TC-PINL-21, TC-PINL-22, phần kiểm `details` của TC-PINL-16; `npm test` và test ranh giới kiến trúc đạt.

## PINL-T04a — Harness hợp đồng, bảng và hàm phụ
- **Input:** design mục File, Bảng, Hàm phụ.
- **Output:**
  - `tests/contracts/employeePinAttemptLimit.local.test.mjs` dựng schema theo cách của `storePairingCode.local.test.mjs`, áp file ứng viên mới, tiêm giờ qua `private.write_clock()`.
  - Trong `supabase/candidate/employee-pin-attempt-limit.sql`: bảng, RLS và thu quyền, hàm phụ, trigger `employees_pin_attempts_reset`.
- **Điều kiện bắt đầu:** PINL-T03.
- **Cách kiểm:** TC-PINL-24, 25 (phần bảng và cột) trên database thử cục bộ. Kiểm dung lượng ổ trước khi dựng.

## PINL-T04b — SQL áp: thay hàm đăng nhập
- **Input:** design mục `public.permission_start_session` sau khi thay, Hợp đồng phản hồi.
- **Output:** phần thay `public.permission_start_session` trong file áp; các ca một kết nối trong test hợp đồng.
- **Điều kiện bắt đầu:** PINL-T04a.
- **Cách kiểm:** TC-PINL-01, 02, 04, 06, 11, 12, 19, 25 (phần lối đọc), 26 (a)(b), 29, 30.

## PINL-T04c — SQL áp: tự đổi PIN và các lối gỡ chặn
- **Input:** design mục `private.permission_pin_change` sau khi thay; DEC-PIN-10 (lối đổi PIN bắt buộc cũng gỡ chặn, không thêm điều kiện cho trigger).
- **Output:** phần thay `private.permission_pin_change` trong file áp, gồm kiểm chặn trước bước so PIN, đếm khi sai, xóa dòng đếm khi đúng (kể cả `noop`) và khi khôi phục chủ quán trả `applied`; ca kiểm tương ứng trong test hợp đồng.
- **Điều kiện bắt đầu:** PINL-T04b.
- **Cách kiểm:** TC-PINL-07, 08, 13, 14, 15.

## PINL-T04d — Khối kiểm, dấu vân tay, file gỡ và CI
- **Input:** design mục Khối kiểm đầu file và Kiểm sau khi áp.
- **Output:**
  - Khối kiểm đầu file áp với hai MD5 tính từ file ứng viên ở `main`.
  - `supabase/candidate/employee-pin-attempt-limit-rollback.sql`.
  - `.github/workflows/pin-attempt-limit-sql.yml` chạy test hợp đồng trên PostgreSQL 16, theo mẫu [qr-pairing-sql.yml](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/.github/workflows/qr-pairing-sql.yml), có bước khẳng định các ca nhiều kết nối không bị bỏ qua.
  - Ghi hai MD5 "sau khi thay" vào design mục Kiểm sau khi áp, trên nhánh `docs`.
- **Điều kiện bắt đầu:** PINL-T04c.
- **Cách kiểm:** TC-PINL-23 trong CI; TC-PINL-27, 28.

## PINL-T05 — Adapter Supabase và mock
- **Input:** design mục Ranh giới Ports and Adapters.
- **Output:**
  - Adapter Supabase đọc và kiểm `details` của `INVALID_PIN` và `EMPLOYEE_PIN_LOCKED` ở `startSession` và `changeOwnPin`, gắn object mới vào `AppError.cause`.
  - Mock đếm và chặn giống server; `mockPermissionWritePin` xóa trạng thái đếm khi ghi PIN mới.
  - Unit test.
- **Điều kiện bắt đầu:** PINL-T03. Không phụ thuộc PINL-T04a đến PINL-T04d.
- **Cách kiểm:** TC-PINL-16, 21; phần mock của TC-PINL-01, 07, 08; TC-PINL-31 (a).

## PINL-T06a — Trạng thái chặn trên máy
- **Input:** design mục Màn nhập PIN; usecases UC-PINL-02.
- **Output:**
  - `src/app/pinLockoutStore.ts` (Zustand, không lưu xuống trình duyệt): thêm, đọc, xóa trạng thái chặn theo nhân viên; tính số giây còn lại bằng `performance.now()`.
  - Unit test với đồng hồ giả.
- **Điều kiện bắt đầu:** PINL-T03.
- **Cách kiểm:** TC-PINL-20 (phần đồng hồ lệch), 26 (c).

## PINL-T06b — Màn nhập PIN
- **Input:** design mục Màn nhập PIN; usecases UC-PINL-01, UC-PINL-02.
- **Output:**
  - `PasscodeScreen` hiện P1 đến P4, khóa bàn phím và đếm ngược cho đúng nhân viên bị chặn, xóa trạng thái chặn của chủ quán sau khi Quên PIN thành công.
  - `data-testid` mới: `pin-error`, `pin-backspace`, `pin-lockout-message`, `pin-lockout-countdown`. Giữ `passcode-screen`, `employee-{id}`, `pin-0` đến `pin-9`, `unlock-button`, `forgot-owner-pin`.
  - Test giao diện, mở rộng `src/app/passcodeErrorMessages.test.tsx`.
- **Điều kiện bắt đầu:** PINL-T05, PINL-T06a.
- **Cách kiểm:** TC-PINL-03, 05, 17, 20 (phần giao diện), 31 (b).

## PINL-T07 — Ô PIN và câu báo ở quản lý nhân viên
- **Input:** spec PINL-R10; design mục Quản lý nhân viên; DEC-PIN-11.
- **Output:**
  - Ba ô `employee-current-pin-input`, `employee-pin-input`, `employee-confirm-pin-input` lọc bằng `pinInputValue`, không đặt `maxLength`.
  - `EmployeesDrawer` hiện câu báo tự đổi PIN theo `selfPinErrorMessage`.
  - Test giao diện.
- **Điều kiện bắt đầu:** PINL-T03, PINL-T05.
- **Cách kiểm:** TC-PINL-09, 18.

## PINL-T08a — E2E mock và ui-audit
- **Input:** testplan TC-PINL-10, TC-PINL-34.
- **Output:**
  - Playwright chạy luồng TC-PINL-10 trên mock với `page.clock`.
  - Trạng thái "passcode bị chặn" trong `ui-audit/config.json`, cập nhật hash trong `ci/release-policy.json`.
  - Báo cáo ui-audit đã phân loại lỗi thật và báo nhầm. Không chạy `ui-audit:update`.
- **Điều kiện bắt đầu:** PINL-T06b, PINL-T07.
- **Cách kiểm:** TC-PINL-10, 34; `npm run ui-audit:selftest` đạt trước `npm run ui-audit`.

## PINL-T08b — Review code và PR vào `main`
- **Input:** nhánh topic sau PINL-T04d đến PINL-T08a.
- **Output:**
  - `npm run build`, `npm test`, `npm run smoke` và workflow `pin-attempt-limit-sql` đạt trên commit cuối; kết quả gắn commit.
  - Review độc lập ít nhất hai reviewer khác phạm vi (SQL và bảo mật; giao diện và adapter), tất cả `APPROVE` bản cuối.
  - Đề nghị Linh walkthrough code; ghi đã đề nghị, đã làm hay đang chờ.
  - PR vào `main`; check `Build, unit, tooling and mock UI` đạt. Merge do Linh quyết định.
- **Điều kiện bắt đầu:** PINL-T08a.
- **Cách kiểm:** checklist review; TC-PINL-01 đến 31 (a)(b) đều có kết quả chạy.

## PINL-T09 — Phát hành giao diện
- **Input:** commit đã merge vào `main` sau PINL-T08b.
- **Output:**
  - AI đọc chỉ đọc MD5 `prosrc` của hai hàm bị thay trên staging, so với hai giá trị trong file áp; lệch thì dừng trước PINL-T10 và báo Linh.
  - Bản Preview dùng staging; AI kiểm TC-PINL-31 (c): nhập `000000` 12 lần cho "Thu ngân thử PINL", Linh nhập PIN đúng một lần; AI đọc chỉ đọc xác nhận staging chưa có bảng đếm.
  - Phát hành lên domain demo bằng workflow phát hành hiện có, khi Linh giao và duyệt environment `production`.
  - Biên bản: commit, giờ phát hành, kết quả TC-PINL-31 (c).
- **Phạm vi và quyền:** Linh đồng ý trước khi phát hành. AI chỉ nhập PIN sai, chỉ trên Preview.
- **Điều kiện bắt đầu:** PINL-T01, PINL-T08b.
- **Cách kiểm:** TC-PINL-31 (c); trên domain demo, đăng nhập bằng PIN vẫn như trước (Linh nhập).

## PINL-T10 — Áp SQL lên staging
- **Input:** `supabase/candidate/employee-pin-attempt-limit.sql` tại commit trên `main`; kết quả PINL-T02.
- **Output:**
  - File áp đã chạy trong một transaction trên staging; kết quả các truy vấn ở design mục Kiểm sau khi áp.
  - Biên bản: commit của file, giờ áp, người chạy, kết quả kiểm; không ghi khóa, token hay URL staging chưa che.
- **Phạm vi và quyền:** AI hỏi lại và chờ Linh đồng ý ngay trước bước ghi đầu tiên lên staging. Không dùng database gốc.
- **Điều kiện bắt đầu:** PINL-T09 xong. Khối kiểm đầu file tự kiểm lối cũ, dấu vân tay và bảng chưa có.
- **Nếu khối kiểm báo lỗi:** database giữ nguyên; dừng và báo Linh kèm mã lỗi.
- **Gỡ khẩn cấp:** chạy file gỡ theo UC-PINL-06, cũng cần Linh đồng ý; giao diện không cần phát hành lại.
- **Cách kiểm:** UC-PINL-06; kết quả kiểm sau khi áp khớp design.

## PINL-T11 — Nghiệm thu trên bản chạy thật
- **Input:** testplan TC-PINL-32, 33, 35.
- **Output:**
  - TC-PINL-32 trên Preview dùng staging: AI chạy script nhập `000000` và đọc database chỉ đọc; Linh nhập PIN đúng và đặt PIN mới cho nhân viên thử.
  - TC-PINL-33 trên domain demo: Linh nhập PIN sai và PIN mới; AI đọc database chỉ đọc và so ảnh chụp với dòng đếm.
  - TC-PINL-35: rà thứ tự nghiệm thu Quên PIN, phát hành giao diện và áp SQL.
  - Biên bản nghiệm thu gắn commit và môi trường.
- **Phạm vi và quyền:** dữ liệu thử chỉ trên quán thử #0032 và "Thu ngân thử PINL" do Linh tạo. AI không biết PIN đúng; không nhập email, OTP hay PIN trên domain demo.
- **Điều kiện bắt đầu:** PINL-T10. Từ DEC-PIN-14, bước 5 của TC-PINL-32 và TC-PINL-33 chạy sau PINL-T14.
- **Cách kiểm:** TC-PINL-32, 33, 35.

## PINL-T12 — Cập nhật tài liệu nhánh `docs`
- **Input:** kết quả PINL-T03 đến PINL-T11.
- **Output:**
  - `docs/data-model.md`: bảng `private.employee_pin_attempts`, trigger, quan hệ với `public.employees`.
  - `docs/features.md` và `docs/screens.md`: giới hạn nhập sai, câu báo và màn bị chặn.
  - `docs/testing.md`: kết quả chạy gắn commit và môi trường.
  - `docs/limitations.md`: cố ý chặn người khác, máy khác chưa biết chặn.
  - `docs/workflow/g01-g10-plan.md` và hồ sơ task: trạng thái, bằng chứng, việc còn lại.
  - Sau khi nghiệm thu: archive change và gộp delta vào `openspec/specs/employee-session/spec.md`, `openspec/specs/employee-management/spec.md`.
- **Điều kiện bắt đầu:** từng phần cập nhật ngay khi task tương ứng xong; archive sau PINL-T11 và PINL-T15.
- **Cách kiểm:** review độc lập theo cổng review; `openspec validate` đạt.

## PINL-T13 — SQL bổ sung giữ chặn, mock và test (DEC-PIN-14)
- **Input:** design mục "Giữ chặn khi đặt lại PIN trong quản trị"; DEC-PIN-14; testplan TC-PINL-08, TC-PINL-36.
- **Output:**
  - Nhánh topic mới tách từ `main` mới nhất.
  - `supabase/candidate/employee-pin-lock-holds.sql` và `employee-pin-lock-holds-rollback.sql`, dòng LF; ghi MD5 thân hàm sau khi áp vào design.
  - Mock: `mockPermissionWritePin` chỉ xóa trạng thái đếm khi chưa bị chặn hoặc nhân viên là chủ quán; `forceClear` giữ nguyên.
  - Test: SQL hợp đồng cho TC-PINL-08 (a), (f) và TC-PINL-36 trong workflow `pin-attempt-limit-sql`; unit mock cho TC-PINL-08 (a), (f).
  - Review độc lập phần SQL; PR vào `main`, check `Build, unit, tooling and mock UI` và workflow `pin-attempt-limit-sql` đạt. Merge do Linh quyết định.
- **Phạm vi:** không sửa màn PIN, màn quản trị hay hai hàm đã thay (DEC-PIN-14 điểm 2).
- **Điều kiện bắt đầu:** Linh duyệt bản spec có DEC-PIN-14.
- **Cách kiểm:** TC-PINL-08, TC-PINL-15, TC-PINL-36.

## PINL-T14 — Áp SQL bổ sung lên staging
- **Input:** `supabase/candidate/employee-pin-lock-holds.sql` tại commit đã merge vào `main` ở PINL-T13.
- **Output:**
  - AI đọc chỉ đọc MD5 thân hàm trigger trên staging, so với `7f68bcc77b7c8dc471f294a1bf3aca15`; lệch thì dừng và báo Linh.
  - File áp đã chạy trong một transaction trên staging; kết quả kiểm sau khi áp theo design.
  - Biên bản: commit của file, giờ áp, người chạy, kết quả kiểm; không ghi khóa, token hay URL staging chưa che.
- **Phạm vi và quyền:** AI hỏi lại và chờ Linh đồng ý ngay trước bước ghi đầu tiên lên staging. Không dùng database gốc. Giao diện không cần phát hành lại.
- **Nếu khối kiểm báo lỗi:** database giữ nguyên; dừng và báo Linh kèm mã lỗi.
- **Gỡ khẩn cấp:** chạy `employee-pin-lock-holds-rollback.sql`, cũng cần Linh đồng ý.
- **Điều kiện bắt đầu:** PINL-T13 đã merge.
- **Cách kiểm:** kết quả kiểm sau khi áp khớp design.

## PINL-T15 — Nghiệm thu lại phần đặt PIN mới
- **Input:** testplan TC-PINL-32 bước 5 đến 7, TC-PINL-33.
- **Output:** biên bản nghiệm thu bổ sung vào biên bản PINL-T11, gắn commit và môi trường.
- **Phạm vi và quyền:** như PINL-T11.
- **Điều kiện bắt đầu:** PINL-T14.
- **Cách kiểm:** TC-PINL-32 bước 5 đến 7, TC-PINL-33.
