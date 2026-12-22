# Use case giới hạn số lần nhập sai PIN

Viết ngày 20/12/2026. PINL-R là requirement trong [spec employee-session](specs/employee-session/spec.md) và [spec employee-management](specs/employee-management/spec.md). Mã lỗi mới khai ở [design.md](design.md#mã-lỗi-mới). Thông báo trong ngoặc kép là câu chữ sẽ hiện trên giao diện; `{…}` là phần thay bằng giá trị thật. Hiện trạng mã đối chiếu ở `main@62a8937`.

Quy ước dùng chung:
- **Lần sai:** server so PIN gửi lên với PIN hiện tại của một nhân viên đang hoạt động thuộc quán của máy, và không khớp (PINL-R1).
- **Giờ hết chặn hiển thị:** `lockedUntil` đổi sang `HH:MM` 24 giờ theo `storeTimezone`; múi giờ không hợp lệ thì dùng `Asia/Saigon`, cùng giá trị mặc định của cột `store_settings.timezone` ([001_schema_enums.sql dòng 47](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/migrations/001_schema_enums.sql#L47)).
- **Đếm ngược:** `Còn m:ss`, phút không đệm số 0, giây luôn hai chữ số; tính từ `retryAfterSeconds` bằng đồng hồ đơn điệu của trình duyệt (`performance.now()`), không dùng giờ hệ thống.

Câu báo dùng ở màn nhập PIN (`passcode-screen`):

| Mã câu | Khi nào | Câu chữ |
|---|---|---|
| P1 | `INVALID_PIN` với `failedAttempts` từ 1 đến 5, hoặc không có `details` hợp lệ | "PIN không đúng. Vui lòng thử lại." (giữ nguyên [PasscodeScreen.tsx dòng 81](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/app/screens/PasscodeScreen.tsx#L81)) |
| P2 | `INVALID_PIN` với `failedAttempts = n`, n từ 6 đến 9 | "PIN không đúng. Bạn đã nhập sai {n} lần. Sai thêm {10 − n} lần, đăng nhập bằng PIN sẽ bị chặn 10 phút." |
| P3 | `EMPLOYEE_PIN_LOCKED` có `details` hợp lệ | "PIN của {tên nhân viên} đang bị chặn tới {HH:MM}." kèm dòng đếm ngược "Còn {m:ss}" |
| P4 | `EMPLOYEE_PIN_LOCKED` không có `details` hợp lệ | "PIN của {tên nhân viên} đang tạm bị chặn. Vui lòng thử lại sau." |

## UC-PINL-01 — Nhân viên nhập PIN để mở phiên

**Tác nhân.** Nhân viên của quán dùng máy đã ghép. Bị ảnh hưởng: chính nhân viên được chọn, và người có máy đã ghép đang thử PIN của người khác.

**Mục tiêu.** Vào được POS bằng PIN của mình; người không biết PIN chỉ thử được số lần giới hạn.

**Tiền điều kiện.**
- Máy đã ghép quán A, quán đang hoạt động, máy đang online.
- Nhân viên được chọn đang hoạt động, có vai trò được bật, và không bị chặn lúc gửi.

| Đầu vào | Kiểu và ràng buộc | Bắt buộc | Ví dụ |
|---|---|---|---|
| `employeeId` | UUID của một nhân viên trong danh sách `permission_list_roster` | Có | `6b7bd350-7db2-4160-8471-cca2668c070d` |
| `pin` | Chuỗi đúng 6 chữ số, chỉ `0-9`, nhập bằng bàn phím số trên màn | Có | `384729` |

**Luồng chính.**
1. Người dùng chọn tên nhân viên (`employee-{id}`), nhập 6 số và bấm "Mở khoá" (`unlock-button`).
2. Máy gọi `permission_start_session(p_employee_id, p_pin)`.
3. Server kiểm phiên quán và định dạng PIN, lấy khóa định danh của quán, kiểm quán đang hoạt động và nhân viên đang hoạt động.
4. Server đọc trạng thái đếm của nhân viên: không bị chặn.
5. Server so PIN: khớp. Server xóa trạng thái đếm của nhân viên (số lần sai về 0), tạo phiên như hiện nay.
6. Máy mở app shell và báo "Xin chào {tên nhân viên}" như hiện nay.

**Luồng thay thế.**
- **Chặn đã hết hạn lúc gửi:** ở bước 4 server thấy giờ hết chặn đã qua, coi số lần sai là 0 và đi tiếp bước 5.
- **Chủ quán có cờ đổi PIN bắt buộc:** bước 5 vẫn đưa số lần sai về 0; server cấp phiên `required_pin_change` như hiện nay.
- **Nhập đúng nhưng vai trò bị tắt:** bước 5 vẫn đưa số lần sai về 0, sau đó server trả `EMPLOYEE_ROLE_UNAVAILABLE` như hiện nay (bảng ngoại lệ).

**Luồng ngoại lệ.**

| Mã lỗi | Khi nào | Thông báo | Số lần sai |
|---|---|---|---|
| `INVALID_PIN` (có `details`) | PIN sai, đây là lần sai thứ n với n từ 1 đến 9 | P1 nếu n ≤ 5, P2 nếu n ≥ 6. Ô PIN bị xóa, khung PIN rung như hiện nay | Tăng lên n |
| `EMPLOYEE_PIN_LOCKED` | PIN sai và là lần sai thứ 10 | P3; chuyển sang UC-PINL-02 | Thành 10, đặt giờ hết chặn = giờ server + 600 giây |
| `EMPLOYEE_PIN_LOCKED` | Nhân viên đang bị chặn lúc gửi, PIN đúng hay sai | P3; chuyển sang UC-PINL-02 | Không đổi, giờ hết chặn không đổi |
| `INVALID_PIN` (không `details`) | Nhân viên không tồn tại, thuộc quán khác hoặc đã vô hiệu; hoặc gọi thẳng RPC với PIN sai định dạng | P1 | Không đổi, không tạo trạng thái đếm |
| `AUTH_REQUIRED` | Máy mất phiên quán | "Phiên cửa hàng không còn hợp lệ. Vui lòng ghép quán lại." (giữ nguyên) | Không đổi |
| `STORE_SUSPENDED` | Quán tạm ngưng | "Quán đang tạm ngưng nên chưa thực hiện được thao tác này." (giữ nguyên) | Không đổi |
| `EMPLOYEE_ROLE_UNAVAILABLE` | PIN đúng nhưng vai trò bị tắt | "Vai trò này chưa được hỗ trợ trên ứng dụng." (giữ nguyên) | Về 0 |
| `PERMISSION_UPDATE_UNAVAILABLE` | Lỗi mạng, phản hồi sai hợp đồng hoặc mã lạ. Nhánh server ở [owner-provisioning-suspension.sql dòng 129](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/candidate/owner-provisioning-suspension.sql#L129) (không phải chủ quán mà có cờ đổi PIN) không xảy ra với dữ liệu hợp lệ vì ràng buộc `employees_pin_change_owner` ([permission-identity.sql dòng 14](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/candidate/permission-identity.sql#L14)) | "Chưa thể xác nhận thay đổi. Kiểm tra kết quả trước khi thử lại." (giữ nguyên) | Không đổi nếu lời gọi không tới server hoặc server chưa so PIN; về 0 nếu server đã so PIN đúng |

Máy offline không gửi PIN ([PasscodeScreen.tsx dòng 60](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/app/screens/PasscodeScreen.tsx#L60)), nên không phát sinh lần đếm nào khi mất mạng.

| Đầu ra | Nội dung |
|---|---|
| Phản hồi thành công | Như hiện nay: `kind`, `token`, `issuedAt`, `expiresAt`, `authority` hoặc dữ liệu phiên đổi PIN bắt buộc |
| Phản hồi `INVALID_PIN` | `error.details = { failedAttempts: n, remainingAttempts: 10 − n }`, n là số nguyên từ 1 đến 9; không có `details` ở các nhánh không đếm |
| Phản hồi `EMPLOYEE_PIN_LOCKED` | `error.details = { lockedUntil, retryAfterSeconds, storeTimezone }` theo PINL-R3 |
| Dữ liệu | Dòng `private.employee_pin_attempts` của nhân viên được thêm, sửa hoặc xóa theo cột "Số lần sai" ở bảng trên |
| Không có | Audit, signal, Realtime, log chứa PIN, trạng thái lưu ở trình duyệt |

**Tiêu chí chấp nhận.**
- Đếm đúng từng lần sai, kể cả hai máy gửi cùng lúc; các nhánh không so PIN không đếm.
- Lần sai 1–5 hiện P1, 6–9 hiện P2 đúng n và 10 − n, lần sai thứ 10 trả `EMPLOYEE_PIN_LOCKED` và hiện P3.
- PIN đúng đưa số lần sai về 0.
- Xóa dữ liệu web hoặc ghép lại máy không đổi số lần sai.
- Gọi thẳng RPC với PIN sai định dạng không tạo trạng thái đếm.

**Truy vết.** PINL-R1, PINL-R2, PINL-R3, PINL-R9; requirement đã sửa "Chọn nhân viên và xác minh PIN".

## UC-PINL-02 — Nhập PIN khi nhân viên đang bị chặn

**Tác nhân.** Người dùng máy đã ghép. Bị ảnh hưởng: nhân viên bị chặn và các nhân viên khác của quán.

**Mục tiêu.** Biết rõ nhân viên đang bị chặn tới lúc nào, vẫn cho nhân viên khác đăng nhập, và chủ quán bị chặn vẫn có lối thoát.

**Tiền điều kiện.**
- Nhân viên X của quán A đã có 10 lần sai, giờ hết chặn `L` theo giờ server.
- Máy 1 vừa nhận `EMPLOYEE_PIN_LOCKED` cho X. Máy 2 chưa gửi PIN nào cho X.

| Đầu vào | Kiểu và ràng buộc | Bắt buộc | Ví dụ |
|---|---|---|---|
| Phản hồi chặn | `lockedUntil`: chuỗi ISO 8601 có offset (`Z` hoặc `±HH:MM`), phần giây 0–6 chữ số thập phân, đọc được bằng `Date.parse`. `retryAfterSeconds`: số nguyên 1–600. `storeTimezone`: chuỗi 1–64 ký tự | Có | `2026-12-21T08:20:00+00:00`, `600`, `Asia/Ho_Chi_Minh` |
| Thao tác | Chọn nhân viên (`employee-{id}`), bấm phím số (`pin-0` … `pin-9`), bấm "Quên mã PIN" (`forgot-owner-pin`) | Không, tùy người dùng | — |

**Luồng chính.**
1. Máy 1 ghi trạng thái chặn của X vào bộ nhớ của trang: thời điểm hết chặn đơn điệu = `performance.now()` lúc nhận + `retryAfterSeconds × 1000`.
2. Khi X đang được chọn, máy 1 hiện P3 (`pin-lockout-message`) và "Còn m:ss" (`pin-lockout-countdown`), tắt `pin-0` … `pin-9`, phím xóa ("Xoá ký tự") và `unlock-button`, xóa các số đã nhập.
3. Mỗi giây máy 1 cập nhật đếm ngược.
4. Đếm ngược về 0: máy 1 xóa trạng thái chặn của X, ẩn P3, bật lại bàn phím. Server coi số lần sai của X là 0.

**Luồng thay thế.**
- **Chọn nhân viên khác:** máy 1 ẩn P3 và bật bàn phím cho nhân viên đó; trạng thái chặn của X vẫn giữ. Chọn lại X khi chưa hết giờ thì máy 1 làm lại bước 2.
- **Máy 2 chưa biết:** máy 2 vẫn cho chọn X và nhập 6 số. Bấm "Mở khoá" thì server trả `EMPLOYEE_PIN_LOCKED` với `retryAfterSeconds` còn lại; máy 2 làm từ bước 1 (DEC-PIN-04 câu 10).
- **Tải lại trang:** trạng thái chặn trên máy 1 mất; máy 1 biết lại ở lần nhập kế tiếp như máy 2.
- **X là chủ quán:** nút "Quên mã PIN" vẫn hiện và bấm được nếu chủ quán đủ điều kiện như hiện nay ([PasscodeScreen.tsx dòng 39–47, 229–235](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/app/screens/PasscodeScreen.tsx#L39-L235)). Đặt PIN mới thành công (UC-PINL-04, nhánh Quên PIN) thì máy xóa trạng thái chặn của chủ quán, ẩn P3 và bật bàn phím.
- **Quản lý đã đặt PIN mới cho X, trên máy này hay máy khác:** X vẫn bị chặn tới giờ hết chặn cũ (DEC-PIN-14). Máy 1, máy 2 và máy 1 sau khi tải lại trang cùng hiện P3 với cùng giờ hết chặn. Hết chặn thì X đăng nhập bằng PIN mới.

**Luồng ngoại lệ.**

| Mã lỗi | Khi nào | Thông báo |
|---|---|---|
| `EMPLOYEE_PIN_LOCKED` không `details` hợp lệ | `details` thiếu, sai kiểu, `retryAfterSeconds` ngoài 1–600 hoặc `lockedUntil` không đọc được | P4, không tắt bàn phím; server vẫn từ chối các lần nhập sau |
| `EMPLOYEE_PIN_LOCKED` | Máy gửi PIN của X trước giờ `L` | P3 với số giây còn lại mới |

| Đầu ra | Nội dung |
|---|---|
| Giao diện | P3, đếm ngược, bàn phím tắt cho X; ô chọn nhân viên và "Quên mã PIN" vẫn dùng được |
| Dữ liệu | Không đổi gì ở server trong lúc chặn; không có lời gọi nào được gửi khi bàn phím đang tắt |
| Không có | Ghi trạng thái chặn vào `localStorage`, `sessionStorage`, IndexedDB hay cookie |

**Tiêu chí chấp nhận.**
- Giờ hiển thị đúng `HH:MM` của `lockedUntil` theo múi giờ quán, kể cả khi đồng hồ máy lệch hoặc máy đặt múi giờ khác múi giờ quán (DEC-PIN-13).
- Bàn phím bị tắt đúng `retryAfterSeconds` giây rồi tự bật lại.
- Nhân viên khác đăng nhập được trong lúc X bị chặn.
- Chủ quán bị chặn vẫn mở được hộp "Quên mã PIN".
- Không có dữ liệu chặn trong bộ nhớ lâu dài của trình duyệt.

**Truy vết.** PINL-R3, PINL-R4, PINL-R6; requirement đã sửa "Chọn nhân viên và xác minh PIN".

## UC-PINL-03 — Chủ quán tự đổi PIN

**Tác nhân.** Người đang dùng phiên thường của chủ quán. Bị ảnh hưởng: chủ quán, kể cả khi người dùng phiên không phải chủ quán (phiên bị bỏ quên).

**Mục tiêu.** Chủ quán đổi được PIN; người dùng phiên bị bỏ quên không dùng lối này để dò PIN hiện tại không giới hạn.

**Tiền điều kiện.**
- Phiên nhân viên thường của chủ quán còn hiệu lực trên máy đã ghép.
- Phần quản lý nhân viên đang mở hồ sơ của chính chủ quán, có ô "PIN hiện tại" (`employee-current-pin-input`) ([EmployeeDetailPane.tsx dòng 216–232](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/app/drawers/admin/EmployeeDetailPane.tsx#L216-L232)).

| Đầu vào | Kiểu và ràng buộc | Bắt buộc | Ví dụ |
|---|---|---|---|
| `currentPin` | Chuỗi đúng 6 chữ số `0-9` | Có | `384729` |
| `newPin`, xác nhận PIN | Chuỗi đúng 6 chữ số `0-9`, hai ô khớp nhau | Có | `927416` |
| `requestId` | UUID mới cho mỗi lần bấm lưu | Có | do `createRequestId()` sinh |
| `expectedRevision` | Số nguyên 0 … 9007199254740991, bằng `permissionRevision` đang hiển thị | Có | `4` |

**Luồng chính.**
1. Chủ quán nhập PIN hiện tại, PIN mới, xác nhận PIN và bấm lưu.
2. Máy gọi `permission_change_own_pin`.
3. Server kiểm phiên, vai trò, cấu trúc yêu cầu, tìm kết quả đã lưu của `requestId`, kiểm `expectedRevision`.
4. Ngay trước bước so PIN hiện tại, server đọc trạng thái đếm của chủ quán: không bị chặn.
5. Server so PIN hiện tại: đúng. Server đưa số lần sai về 0, ghi PIN mới như hiện nay và thu phiên.
6. Máy báo "Đã đổi PIN. Vui lòng đăng nhập lại." như hiện nay ([EmployeesDrawer.tsx dòng 233](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/app/drawers/admin/EmployeesDrawer.tsx#L233)).

**Luồng thay thế.**
- **PIN mới trùng PIN hiện tại:** bước 5 trả `noop`, số lần sai vẫn về 0; máy báo "PIN mới trùng PIN hiện tại; không có thay đổi." như hiện nay.
- **Gửi lại cùng `requestId` và cùng nội dung:** bước 3 trả kết quả đã lưu, không qua bước 4 và 5, không đổi số đếm.

**Luồng ngoại lệ.** Câu chữ của hai dòng đầu theo DEC-PIN-11 (Linh chọn Q-PINL-17 (a) ngày 20/12/2026). Mọi thông báo hiện bằng toast lỗi như hiện nay ([EmployeesDrawer.tsx dòng 258–261](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/app/drawers/admin/EmployeesDrawer.tsx#L258-L261)); các ô giữ giá trị đã nhập.

| Mã lỗi | Khi nào | Thông báo | Số lần sai |
|---|---|---|---|
| `INVALID_PIN` | PIN hiện tại sai, lần sai thứ n, n từ 1 đến 9 | n ≤ 5: "PIN hiện tại không đúng." (giữ nguyên). n ≥ 6: "PIN hiện tại không đúng. Bạn đã nhập sai {n} lần. Sai thêm {10 − n} lần, đăng nhập bằng PIN sẽ bị chặn 10 phút." | Tăng lên n |
| `EMPLOYEE_PIN_LOCKED` | PIN hiện tại sai và là lần sai thứ 10, hoặc chủ quán đang bị chặn lúc tới bước 4 | Có `details` hợp lệ: "PIN của bạn đang bị chặn tới {HH:MM}. Phiên đang mở vẫn dùng được; thử đổi PIN lại sau thời điểm này." Không có: "PIN của bạn đang tạm bị chặn. Vui lòng thử lại sau." | Lần sai thứ 10: thành 10 và đặt giờ hết chặn. Đang bị chặn: không đổi |
| `INVALID_EMPLOYEE_REQUEST` | Yêu cầu sai cấu trúc hoặc PIN sai định dạng (gọi thẳng RPC) | "Thông tin nhân viên không hợp lệ. Kiểm tra các trường được đánh dấu." (giữ nguyên) | Không đổi |
| `EMPLOYEE_VERSION_CONFLICT` | `expectedRevision` lệch | "Thông tin nhân viên đã thay đổi. Tải lại trước khi lưu." (giữ nguyên) | Không đổi |
| `FORBIDDEN` | Phiên không phải của chủ quán gọi thẳng RPC | "Bạn không có quyền thực hiện thao tác này." (giữ nguyên) | Không đổi |
| `EMPLOYEE_SESSION_REQUIRED` | Phiên hết hạn hoặc bị thu hồi | "Phiên nhân viên đã hết hiệu lực. Vui lòng nhập lại PIN." (giữ nguyên, [writeErrors.ts dòng 6](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/core/writeErrors.ts#L6)) | Không đổi |
| `ADMIN_REQUEST_REUSED` | Gửi lại `requestId` đã dùng với nội dung khác (gọi thẳng RPC) | Câu hiện có, không đổi | Không đổi |

| Đầu ra | Nội dung |
|---|---|
| Phản hồi | Như hiện nay, thêm `details` ở `INVALID_PIN` và mã `EMPLOYEE_PIN_LOCKED` |
| Dữ liệu | Như hiện nay, thêm thay đổi trạng thái đếm theo bảng trên. Nhánh đang bị chặn không ghi audit và không lưu kết quả `requestId` |
| Phiên đang mở | Bị chặn không thu phiên đang mở (PINL-R3) |

**Tiêu chí chấp nhận.**
- Lần sai PIN hiện tại cộng dồn với lần sai ở màn PIN, và ngược lại.
- Đang bị chặn thì không so PIN hiện tại, kể cả khi đúng.
- PIN hiện tại đúng đưa số lần sai về 0, kể cả kết quả `noop`.
- Gửi lại cùng `requestId` không đổi số đếm.

**Truy vết.** PINL-R5, PINL-R3, PINL-R6.

## UC-PINL-04 — Đặt PIN mới cho nhân viên đang bị chặn

**Tác nhân.** Một trong ba: quản lý có quyền đặt lại PIN nhân viên trong phần quản trị; chủ quán dùng "Quên mã PIN" ở màn nhập PIN; người vận hành khôi phục chủ quán bằng role `pos_owner_recovery`. Bị ảnh hưởng: nhân viên được đặt PIN mới.

**Mục tiêu.** Chủ quán bị chặn, kể cả bị người khác cố ý chặn, đăng nhập lại được ngay bằng PIN mới mà không phải chờ hết 10 phút. Nhân viên khác được đặt PIN mới dùng PIN đó từ giờ hết chặn; đặt PIN mới không rút ngắn thời gian chặn của họ (DEC-PIN-14).

**Tiền điều kiện.** Nhân viên mục tiêu có số lần sai từ 1 đến 10, có thể đang bị chặn. Tác nhân thỏa điều kiện hiện có của lối mình dùng: quyền và trần quyền trong quản trị; mã OTP còn hạn gửi tới email chủ quán; hồ sơ khôi phục của người vận hành.

| Đầu vào | Kiểu và ràng buộc | Bắt buộc | Ví dụ |
|---|---|---|---|
| PIN mới | Chuỗi đúng 6 chữ số `0-9` | Có | `927416` |
| Lối đặt | Một trong: `permission_admin_reset_pin`, `owner_verify_pin_reset_otp`, `private.permission_recover_owner`, `permission_complete_required_pin_change` (DEC-PIN-10) | Có | — |
| Dữ liệu riêng của lối | Như hiện nay: `requestId`, `expectedRevision`; hoặc `attemptId`, `challengeId`, mã OTP; hoặc `operatorRef`, `caseRef`, `proofRef` | Có, theo lối | — |

**Luồng chính.**
1. Tác nhân đặt PIN mới qua lối của mình như hiện nay.
2. Server ghi giá trị băm PIN mới vào `public.employees`.
3. Trong cùng transaction, server xóa trạng thái đếm của nhân viên nếu nhân viên chưa bị chặn hoặc có vai trò `owner`: số lần sai về 0 và hết chặn (DEC-PIN-14).
4. Nhân viên đăng nhập ngay bằng PIN mới (UC-PINL-01).

**Luồng thay thế.**
- **Quản lý đặt PIN mới cho nhân viên khác chủ quán đang bị chặn:** bước 2 ghi PIN mới; bước 3 không xóa trạng thái đếm, số lần sai và giờ hết chặn giữ nguyên (DEC-PIN-14). Mọi máy hiện P3 với giờ hết chặn cũ (UC-PINL-02). Từ giờ hết chặn, nhân viên đăng nhập bằng PIN mới.
- **Người vận hành khôi phục với PIN mới trùng PIN cũ:** bước 2 không đổi giá trị băm, nhưng kết quả vẫn là `applied`; server vẫn làm bước 3 (DEC-PIN-05).
- **Chủ quán hoàn tất đổi PIN bắt buộc:** server làm bước 3 khi ghi PIN mới (DEC-PIN-10).

**Luồng ngoại lệ.**

| Mã lỗi | Khi nào | Thông báo | Trạng thái đếm |
|---|---|---|---|
| Kết quả `noop` (không phải lỗi) | Quản trị đặt lại bằng đúng PIN hiện tại | "Đã đặt lại PIN. Nhân viên cần đăng nhập lại." như hiện nay ([EmployeesDrawer.tsx dòng 246](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/app/drawers/admin/EmployeesDrawer.tsx#L246)) | Không đổi, vẫn bị chặn nếu đang bị chặn. Cập nhật 22/12/2026: câu báo đổi theo [DEC-PIN-15](../../../../docs/workflow/tasks/employee-pin-attempt-limit-2026-12-20/nghiem-thu.md#dec-pin-15) |
| `PIN_REUSE_NOT_ALLOWED` | Quên PIN hoặc đổi PIN bắt buộc với PIN trùng PIN hiện tại | Câu hiện có của từng lối, không đổi | Không đổi |
| `A_OTP_INVALID`, `A_OTP_EXPIRED`, `A_OTP_ATTEMPTS_EXCEEDED` | Mã OTP sai, hết hạn hoặc đã khóa | Câu hiện có của hộp Quên PIN, không đổi | Không đổi |
| `FORBIDDEN`, `PERMISSION_CEILING_EXCEEDED`, `EMPLOYEE_VERSION_CONFLICT`, `OWNER_PROTECTED` | Lối quản trị bị từ chối | Câu hiện có, không đổi | Không đổi |

| Đầu ra | Nội dung |
|---|---|
| Dữ liệu | Như hiện nay; thêm: dòng `private.employee_pin_attempts` của nhân viên bị xóa khi PIN thật sự đổi và dòng chưa bị chặn hoặc nhân viên là chủ quán, hoặc khi khôi phục chủ quán trả `applied` |
| Giao diện | Không đổi ở quản trị, kể cả khi nhân viên được đặt lại đang bị chặn (DEC-PIN-14 điểm 2). Ở màn PIN, máy vừa đặt lại qua "Quên mã PIN" xóa trạng thái chặn của chủ quán (UC-PINL-02) |

**Tiêu chí chấp nhận.**
- Ba lối của chủ quán, gồm cả lối hoàn tất đổi PIN bắt buộc (DEC-PIN-10), gỡ chặn ngay khi ghi PIN mới.
- Đặt PIN mới trong quản trị đưa số lần sai về 0 khi nhân viên chưa bị chặn, và không gỡ chặn, không đổi giờ hết chặn khi nhân viên đang bị chặn (DEC-PIN-14).
- `noop` và các lần bị từ chối không gỡ chặn.
- Ngoài khôi phục chủ quán với kết quả `applied` (DEC-PIN-05), không có lối nào gỡ chặn mà không ghi PIN mới.

**Truy vết.** PINL-R6, PINL-R4.

## UC-PINL-05 — Nhập PIN ở màn quản lý nhân viên

**Tác nhân.** Quản lý tạo nhân viên hoặc đặt lại PIN; chủ quán tự đổi PIN.

**Mục tiêu.** Ô PIN không nhận ký tự sai ngay khi gõ, giống bàn phím ở màn nhập PIN.

**Tiền điều kiện.** Phần quản lý nhân viên đang mở, ô PIN đang bật.

| Đầu vào | Kiểu và ràng buộc | Bắt buộc | Ví dụ |
|---|---|---|---|
| Giá trị người dùng đưa vào ô `employee-current-pin-input`, `employee-pin-input` hoặc `employee-confirm-pin-input` | Chuỗi bất kỳ từ gõ phím, dán hoặc tự điền | Không; ô rỗng hợp lệ khi gõ | `12-34-56-78` |

**Luồng chính.**
1. Người dùng gõ, dán hoặc để trình duyệt tự điền vào ô.
2. Ô bỏ mọi ký tự không phải `0-9`, giữ 6 ký tự đầu của phần còn lại, và cập nhật biểu mẫu bằng giá trị đó.
3. Khi bấm lưu, `validateEmployeeForm` kiểm như hiện nay.

**Luồng thay thế.** Giá trị sau bước 2 giống giá trị đang có, ví dụ gõ thêm chữ khi ô đã đủ 6 số: ô giữ nguyên, lỗi của ô đó vẫn được xóa như hiện nay.

**Luồng ngoại lệ.**

| Mã lỗi | Khi nào | Thông báo |
|---|---|---|
| Lỗi kiểm biểu mẫu `pin` (không gọi server) | Bấm lưu khi PIN mới ít hơn 6 chữ số | "PIN phải gồm đúng 6 chữ số." (giữ nguyên) |
| Lỗi kiểm biểu mẫu `confirmPin` | Bấm lưu khi xác nhận khác PIN mới | "Xác nhận PIN không khớp." (giữ nguyên) |
| Lỗi kiểm biểu mẫu `currentPin` | Chủ quán bấm lưu khi PIN hiện tại ít hơn 6 chữ số | "PIN hiện tại phải gồm đúng 6 chữ số." (giữ nguyên) |
| `INVALID_EMPLOYEE_REQUEST` | Gọi thẳng RPC với PIN sai định dạng | Câu hiện có, không đổi |

Ba lỗi kiểm biểu mẫu là hành vi hiện có, không qua `AppError` ([permissionEmployeeFlow.ts dòng 124–129](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/features/admin/permissionEmployeeFlow.ts#L124-L129)).

| Đầu ra | Nội dung |
|---|---|
| Giao diện | Ô chỉ chứa 0–6 chữ số `0-9` |
| Không có | Lời gọi server khi gõ |

**Tiêu chí chấp nhận.** Với mọi cách nhập, giá trị của ba ô luôn khớp `^[0-9]{0,6}$`; kiểm khi lưu và ở server không đổi.

**Truy vết.** PINL-R10.

## UC-PINL-06 — Người vận hành áp và gỡ SQL giới hạn PIN

**Tác nhân.** Linh, hoặc AI theo đúng phạm vi Linh cho ở PINL-T10 của [tasks.md](tasks.md). Bị ảnh hưởng: mọi quán trên database đích.

**Mục tiêu.** Giới hạn chỉ có hiệu lực trên database không còn lối đăng nhập cũ bỏ qua bộ đếm, và gỡ được khi có sự cố.

**Tiền điều kiện.**
- Giao diện của change này đã phát hành lên domain demo (PINL-R9).
- PINL-T02 đã ghi kết quả kiểm staging chỉ đọc ngày 20/12/2026: lối đăng nhập cũ không gọi được từ client; quyền của hai hàm ghi PIN cũ do khối kiểm kiểm khi áp.
- Linh đã đồng ý trước bước ghi đầu tiên lên database đích.

| Đầu vào | Kiểu và ràng buộc | Bắt buộc | Ví dụ |
|---|---|---|---|
| File SQL | `supabase/candidate/employee-pin-attempt-limit.sql` hoặc `supabase/candidate/employee-pin-attempt-limit-rollback.sql` tại commit đã merge vào `main` | Có | commit 40 ký tự hex |
| Database đích | Staging; không dùng database gốc (từ 05/11/2026) | Có | — |

**Luồng chính.**
1. Người vận hành chạy file áp trong một transaction.
2. Khối kiểm đầu file kiểm: `start_employee_session`, `verify_employee_pin`, `reset_employee_pin` và `seed_employee` không gọi được bởi `anon`, `authenticated`, `public`; thân hai hàm sẽ bị thay khớp dấu vân tay đã ghi trong file; bảng số lần sai chưa có.
3. File tạo bảng, trigger, hàm phụ và thay hai hàm; cấp và thu quyền.
4. Người vận hành chạy truy vấn kiểm sau khi áp, chỉ đọc (design mục Kiểm sau khi áp).

**Luồng thay thế.** Gỡ: người vận hành chạy file gỡ trong một transaction. Khối kiểm đầu file gỡ kiểm bảng số lần sai đang có; file đưa hai hàm về đúng thân trước change, bỏ trigger, hàm phụ và bảng.

**Luồng ngoại lệ.** Mọi nhánh dưới đây làm transaction rollback, database giữ nguyên.

| Mã lỗi | Khi nào | Thông báo trong lỗi SQL |
|---|---|---|
| `PINL_LEGACY_PIN_PATH_OPEN` | Hàm đăng nhập hoặc ghi PIN cũ (`start_employee_session`, `verify_employee_pin`, `reset_employee_pin`, `seed_employee`) còn quyền `EXECUTE` cho `anon`, `authenticated` hoặc `public` | Chính mã lỗi; người vận hành dừng và báo Linh |
| `PINL_BASE_FUNCTION_DRIFT` | Thân `permission_start_session` hoặc `private.permission_pin_change` trên đích khác dấu vân tay | Chính mã lỗi kèm tên hàm |
| `PINL_ALREADY_APPLIED` | Áp lần hai khi bảng đã có | Chính mã lỗi |
| `PINL_NOT_APPLIED` | Chạy file gỡ, hoặc file bổ sung giữ chặn, khi bảng chưa có | Chính mã lỗi |
| `PINL_LOCK_HOLDS_DRIFT` | Chạy file bổ sung giữ chặn (DEC-PIN-14) khi thân `private.employee_pin_attempts_reset()` khác dấu vân tay, gồm cả áp lần hai | Chính mã lỗi kèm tên hàm |
| `PINL_LOCK_HOLDS_NOT_APPLIED` | Chạy file gỡ của file bổ sung khi file đó chưa áp | Chính mã lỗi |

| Đầu ra | Nội dung |
|---|---|
| Dữ liệu | Bảng `private.employee_pin_attempts` rỗng, trigger, hàm phụ, hai hàm đã thay; không đổi dữ liệu nhân viên hay phiên |
| Bằng chứng | Commit đã áp, giờ áp, kết quả truy vấn kiểm; không ghi PIN, token, khóa hay URL staging chưa che |

**Tiêu chí chấp nhận.**
- File áp từ chối database còn lối đăng nhập cũ hoặc hàm ghi PIN cũ gọi được từ client.
- Áp rồi gỡ trên database thử cho hành vi đăng nhập giống trước khi áp.
- Áp hay gỡ đều nguyên tử.

**Truy vết.** PINL-R7, PINL-R8, PINL-R9.
