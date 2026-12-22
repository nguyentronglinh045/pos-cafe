> **Điểm đọc ngày25/10/2026:** baseline này cần đọc cùng [đối chiếu employee-session và delta hiện hành](../../../docs/spec-reconciliation.md#employee-session). Banner chỉ dẫn nguồn; nội dung yêu cầu phía dưới được giữ nguyên, không là xác nhận nghiệm thu/runtime.

# Phiên làm việc của nhân viên

> Phạm vi nguồn: baseline đặc tả lịch sử, chưa đồng bộ đầy đủ main711a22e. Đọc [trạng thái OpenSpec](../../README.md#trạng-thái-đọc-ngày-25102026) và change liên quan trước khi dùng làm hợp đồng runtime hiện hành. Requirement dưới đây được giữ nguyên để truy vết.

> **Cập nhật 22/12/2026:** gộp change [`add-employee-pin-attempt-limit`](../../changes/archive/2026-12-22-add-employee-pin-attempt-limit/proposal.md) đã nghiệm thu. Requirement "Chọn nhân viên và xác minh PIN" được thay bản mới, thêm PINL-R1 đến PINL-R9; các requirement còn lại vẫn là baseline lịch sử. Trong các requirement PINL, "lần sai" là một lần server so PIN người gọi gửi với giá trị băm PIN của một nhân viên đang hoạt động thuộc quán của người gọi và kết quả không khớp; "giờ server" là `private.write_clock()`. Ba hằng số: 10 lần sai thì chặn, cảnh báo từ lần 6, chặn 600 giây. Câu báo ghi ở [usecases](../../changes/archive/2026-12-22-add-employee-pin-attempt-limit/usecases.md), mã lỗi ở [design](../../changes/archive/2026-12-22-add-employee-pin-attempt-limit/design.md#mã-lỗi-mới), các quyết định DEC-PIN ở proposal.

## Purpose

Xác định nhân viên nào đang vận hành thiết bị POS tại mỗi thời điểm, bằng cách chọn nhân viên và xác minh PIN, để mọi thao tác nghiệp vụ đều gắn được với một người cụ thể. Truy vết: FR-03.

## Requirements

### Requirement: Chọn nhân viên và xác minh PIN

Sau khi thiết bị đã ghép cửa hàng, hệ thống SHALL yêu cầu chọn một nhân viên đang hoạt động và nhập đúng PIN trước khi mở app shell. Việc xác minh PIN SHALL chịu giới hạn thử sai theo PINL-R1 đến PINL-R4: nhân viên đang bị chặn không mở được app shell dù nhập đúng PIN.

#### Scenario: Nhập PIN đúng

- **WHEN** người dùng chọn một nhân viên đang hoạt động, không bị chặn, và nhập đúng PIN
- **THEN** hệ thống mở app shell với nhân viên đó là nhân viên hiện hành, và số lần sai của nhân viên đó về 0

#### Scenario: Nhập PIN sai

- **WHEN** người dùng nhập sai PIN của một nhân viên không bị chặn
- **THEN** hệ thống từ chối mở app shell, giữ nguyên màn nhập PIN, tăng số lần sai của nhân viên đó thêm 1 và hiện câu báo theo PINL-R2

#### Scenario: Nhân viên bị tạm khóa

- **WHEN** một nhân viên đang ở trạng thái tạm khóa đăng nhập
- **THEN** nhân viên đó không xuất hiện trong danh sách chọn ở màn nhập PIN

#### Scenario: Nhân viên đang bị chặn vì nhập sai quá nhiều

- **WHEN** người dùng nhập PIN, đúng hay sai, cho một nhân viên đang bị chặn
- **THEN** hệ thống từ chối mở app shell với `EMPLOYEE_PIN_LOCKED` và hiện giờ hết chặn theo PINL-R4

### Requirement: Bảo vệ PIN

Việc xác minh PIN SHALL được thực hiện phía database. Client MUST NOT đọc được giá trị băm của PIN.

#### Scenario: Client không truy cập được hash PIN

- **WHEN** client truy vấn dữ liệu nhân viên
- **THEN** dữ liệu trả về không chứa trường băm PIN, và việc so khớp PIN chỉ diễn ra qua lời gọi phía database

### Requirement: Khóa phiên nhân viên

Hệ thống SHALL cho phép khóa phiên nhân viên hiện hành để quay lại màn nhập PIN mà không hủy phiên ghép cửa hàng của thiết bị.

#### Scenario: Khóa phiên

- **WHEN** nhân viên hiện hành chọn khóa phiên
- **THEN** hệ thống quay về màn chọn nhân viên và nhập PIN, thiết bị vẫn giữ nguyên phiên cửa hàng

#### Scenario: Tải lại trang khi đang đăng nhập

- **WHEN** người dùng tải lại trang trong lúc đã đăng nhập nhân viên
- **THEN** hệ thống quay về màn nhập PIN vì nhân viên hiện hành chỉ tồn tại trong bộ nhớ phiên chạy

### Requirement: PINL-R1 — Đếm số lần sai theo từng nhân viên ở database

Server SHALL lưu số lần sai liên tiếp của mỗi nhân viên, khóa theo cặp `(store_id, employee_id)`, ở database. Trạng thái này MUST NOT nằm ở trình duyệt; refresh trang, xóa dữ liệu web, gỡ ghép rồi ghép lại máy hay dùng máy khác đều không đổi được nó.

`public.permission_start_session` SHALL:
- kiểm chặn và đếm sau `private.permission_identity_lock`, trong cùng transaction với bước so PIN;
- trả mọi lỗi của nhánh PIN sai và nhánh bị chặn bằng giá trị trả về, MUST NOT raise, để lần tăng số đếm không bị rollback;
- tăng số lần sai thêm đúng 1 cho mỗi lần sai, kể cả khi nhiều máy cùng gửi PIN sai của cùng nhân viên một lúc;
- đưa số lần sai về 0 khi PIN đúng, kể cả khi lời gọi sau đó trả `EMPLOYEE_ROLE_UNAVAILABLE` vì vai trò bị tắt.

Các lời gọi sau MUST NOT tạo hay tăng số đếm, và giữ nguyên mã lỗi hiện tại:
- `p_pin` rỗng hoặc không đúng `^[0-9]{6}$`: trả `INVALID_PIN` trước bước khóa, như hiện nay;
- nhân viên không tồn tại, thuộc quán khác hoặc đã vô hiệu: trả `INVALID_PIN`;
- không có phiên quán (`AUTH_REQUIRED`) hoặc quán tạm ngưng (`STORE_SUSPENDED`).

Số lần sai MUST NOT tự giảm theo thời gian. Ngoài PIN đúng, chỉ hết chặn (PINL-R3), tự đổi PIN đúng PIN hiện tại (PINL-R5) và đặt PIN mới trong các trường hợp ở PINL-R6 đưa số lần sai về 0. Vô hiệu rồi kích hoạt lại nhân viên không đổi số lần sai.

#### Scenario: Hai máy cùng nhập sai một lúc

- **WHEN** nhân viên đang có 4 lần sai, và hai máy của cùng quán gửi PIN sai của nhân viên đó gần như cùng lúc
- **THEN** server xử lý lần lượt hai lời gọi, số lần sai thành 6, một lời gọi nhận `failedAttempts = 5` và lời gọi kia nhận `failedAttempts = 6`

#### Scenario: Gọi thẳng RPC với PIN sai định dạng

- **WHEN** người gọi có phiên quán gọi thẳng `permission_start_session` với `p_pin = '12345'` hoặc `'12345a'`
- **THEN** server trả `INVALID_PIN` không kèm số đếm, và không tạo hay sửa dòng nào trong bảng số lần sai

#### Scenario: Xóa dữ liệu web không gỡ được số đếm

- **WHEN** nhân viên đã có 7 lần sai, người dùng xóa dữ liệu web, ghép lại máy và nhập sai thêm 1 lần
- **THEN** server trả `INVALID_PIN` với `failedAttempts = 8`

### Requirement: PINL-R2 — Cảnh báo từ lần sai thứ 6

Khi lần sai thứ n chưa đạt mốc chặn (1 ≤ n ≤ 9), server SHALL trả `INVALID_PIN` kèm `details = { failedAttempts: n, remainingAttempts: 10 − n }`. Màn nhập PIN SHALL:
- với n từ 1 đến 5, hoặc khi phản hồi không có `details` hợp lệ: hiện câu báo PIN sai như hiện nay;
- với n từ 6 đến 9: hiện câu cảnh báo nêu n và số lượt còn lại 10 − n.

#### Scenario: Lần sai thứ 6

- **WHEN** nhân viên đang có 5 lần sai và người dùng nhập sai thêm 1 lần
- **THEN** server trả `INVALID_PIN` với `failedAttempts = 6`, `remainingAttempts = 4`, và màn PIN hiện "PIN không đúng. Bạn đã nhập sai 6 lần. Sai thêm 4 lần, đăng nhập bằng PIN sẽ bị chặn 10 phút."

#### Scenario: Lần sai thứ 5 chưa cảnh báo

- **WHEN** nhân viên đang có 4 lần sai và người dùng nhập sai thêm 1 lần
- **THEN** màn PIN hiện "PIN không đúng. Vui lòng thử lại." và không hiện số lượt còn lại

### Requirement: PINL-R3 — Chặn 10 phút ở lần sai thứ 10

Lần sai thứ 10 SHALL đặt giờ hết chặn bằng giờ server cộng đúng 600 giây và trả ngay `EMPLOYEE_PIN_LOCKED`, MUST NOT trả `INVALID_PIN`. Mọi phản hồi `EMPLOYEE_PIN_LOCKED` SHALL kèm `details = { lockedUntil, retryAfterSeconds, storeTimezone }`:
- `lockedUntil`: giờ hết chặn theo giờ server, chuỗi ISO 8601 có offset, phần giây có thể có tới 6 chữ số thập phân;
- `retryAfterSeconds`: số giây nguyên còn lại tới `lockedUntil`, làm tròn lên, từ 1 tới 600;
- `storeTimezone`: múi giờ cấu hình của quán (`public.store_settings.timezone`). Giờ do server tính và múi giờ lấy từ server theo DEC-PIN-13 trong proposal.

Trong lúc giờ server nhỏ hơn giờ hết chặn, mọi lời gọi `permission_start_session` cho nhân viên đó đã qua các bước kiểm có trước bước so PIN (phiên quán, định dạng PIN, quán hoạt động, nhân viên tồn tại và đang hoạt động) SHALL trả `EMPLOYEE_PIN_LOCKED`, kể cả khi PIN đúng. Các bước kiểm đó giữ mã lỗi hiện có. Server MUST NOT so PIN, MUST NOT tăng số đếm và MUST NOT kéo dài giờ hết chặn ở các lời gọi này.

Khi giờ server lớn hơn hoặc bằng giờ hết chặn, chặn SHALL hết và số lần sai về 0: lần sai kế tiếp tính là lần sai thứ 1, và nhân viên được thêm 10 lượt.

Chặn MUST chỉ áp cho nhân viên đó; nhân viên khác cùng quán vẫn đăng nhập bình thường. Phiên nhân viên đang mở của nhân viên bị chặn MUST NOT bị thu hồi hay rút ngắn; chặn chỉ áp cho lần đăng nhập mới.

#### Scenario: Lần sai thứ 10

- **WHEN** nhân viên đang có 9 lần sai và người dùng nhập sai thêm 1 lần lúc giờ server là 15:10:00
- **THEN** server trả `EMPLOYEE_PIN_LOCKED` với `retryAfterSeconds = 600` và `lockedUntil` là 15:20:00 cùng ngày

#### Scenario: Nhập đúng PIN trong lúc bị chặn

- **WHEN** nhân viên bị chặn tới 15:20:00 và người dùng nhập đúng PIN lúc 15:15:00
- **THEN** server trả `EMPLOYEE_PIN_LOCKED` với `retryAfterSeconds = 300`, không tạo phiên nhân viên, và giờ hết chặn vẫn là 15:20:00

#### Scenario: Hết chặn

- **WHEN** nhân viên bị chặn tới 15:20:00 và người dùng nhập sai PIN lúc 15:20:00
- **THEN** server trả `INVALID_PIN` với `failedAttempts = 1`, `remainingAttempts = 9`

#### Scenario: Phiên đang mở không bị đóng

- **WHEN** Thu ngân A đang có phiên mở trên máy 1, và trên máy 2 có người nhập sai PIN của Thu ngân A đủ 10 lần
- **THEN** phiên trên máy 1 vẫn gọi được các thao tác theo quyền như trước, và Thu ngân B vẫn đăng nhập được trên máy 2

### Requirement: PINL-R4 — Màn nhập PIN khi nhân viên bị chặn

Màn nhập PIN SHALL biết nhân viên bị chặn chỉ qua lỗi `EMPLOYEE_PIN_LOCKED` trả về ở lần nhập PIN. Danh sách nhân viên (`permission_list_roster`) MUST NOT thêm trạng thái chặn hay giờ hết chặn.

Khi nhận `EMPLOYEE_PIN_LOCKED` có `details` hợp lệ, máy đó SHALL giữ trạng thái chặn của nhân viên đó trong bộ nhớ của trang, không ghi vào bộ nhớ lâu dài của trình duyệt, và trong lúc nhân viên đó đang được chọn:
- hiện câu báo kèm giờ hết chặn dạng `HH:MM`, tính từ `lockedUntil` theo `storeTimezone`; múi giờ không hợp lệ thì dùng `Asia/Saigon`; MUST NOT dùng giờ hay múi giờ của máy;
- hiện đếm ngược `m:ss`, tính từ `retryAfterSeconds` bằng đồng hồ đơn điệu của trình duyệt, MUST NOT phụ thuộc giờ hệ thống của máy;
- tắt mười phím số, phím xóa và nút "Mở khoá".

Khi đếm ngược về 0, máy SHALL xóa trạng thái chặn đó, ẩn câu báo và bật lại bàn phím. Chọn nhân viên khác SHALL bật lại bàn phím cho nhân viên đó; chọn lại nhân viên bị chặn khi đếm ngược chưa hết SHALL hiện lại câu báo và tắt bàn phím. Nút "Quên mã PIN" của chủ quán SHALL vẫn hiện và bấm được khi chủ quán đang bị chặn; đặt lại PIN thành công qua nút này SHALL xóa trạng thái chặn của chủ quán trên máy đó.

Phản hồi `EMPLOYEE_PIN_LOCKED` không có `details` hợp lệ thì màn PIN SHALL hiện câu báo chặn không có giờ, MUST NOT tắt bàn phím; server vẫn từ chối các lần nhập sau.

#### Scenario: Máy nhận lỗi chặn

- **WHEN** lần sai thứ 10 của Thu ngân A trả `EMPLOYEE_PIN_LOCKED` với `lockedUntil` là 08:20:00Z, `retryAfterSeconds = 600`, `storeTimezone = 'Asia/Ho_Chi_Minh'`
- **THEN** màn PIN hiện "PIN của Thu ngân A đang bị chặn tới 15:20." và "Còn 10:00", mười phím số và nút "Mở khoá" bị tắt, các ô chọn nhân viên vẫn bấm được

#### Scenario: Đồng hồ máy lệch

- **WHEN** đồng hồ hệ thống của máy chạy nhanh 30 phút và máy nhận `retryAfterSeconds = 600`
- **THEN** bàn phím của nhân viên đó bị tắt đúng 600 giây rồi bật lại, và giờ hết chặn hiển thị theo `lockedUntil` của server

#### Scenario: Máy đặt múi giờ khác múi giờ quán

- **WHEN** máy đặt múi giờ UTC và nhận `EMPLOYEE_PIN_LOCKED` với `lockedUntil` là 08:20:00Z, `storeTimezone = 'Asia/Ho_Chi_Minh'`
- **THEN** màn PIN hiện "PIN của Thu ngân A đang bị chặn tới 15:20.", không hiện "08:20"

#### Scenario: Máy khác chưa biết đang bị chặn

- **WHEN** Thu ngân A đang bị chặn và người dùng ở một máy khác chọn Thu ngân A
- **THEN** máy đó vẫn cho nhập 6 số; khi bấm "Mở khoá", server trả `EMPLOYEE_PIN_LOCKED` và máy đó chuyển sang trạng thái chặn

### Requirement: PINL-R5 — Lối tự đổi PIN của chủ quán dùng chung bộ đếm

`public.permission_change_own_pin` SHALL dùng chung bộ đếm và trạng thái chặn với đăng nhập:
- Trong lúc bị chặn, ở bước sắp so PIN hiện tại, server SHALL trả `EMPLOYEE_PIN_LOCKED` kèm `details` như PINL-R3, MUST NOT so PIN, MUST NOT tăng số đếm, MUST NOT ghi audit và MUST NOT lưu kết quả của `requestId`.
- PIN hiện tại sai SHALL tăng số lần sai thêm 1 và trả `INVALID_PIN` kèm `details` như PINL-R2; lần sai thứ 10 SHALL đặt chặn và trả `EMPLOYEE_PIN_LOCKED` như PINL-R3.
- PIN hiện tại đúng SHALL đưa số lần sai về 0, kể cả khi kết quả là `noop` vì PIN mới trùng PIN hiện tại.

Các nhánh trả lỗi trước bước so PIN MUST NOT đổi số đếm và giữ nguyên hành vi hiện tại: thiếu phiên hay phiên không hợp lệ, vai trò không phải chủ quán (`FORBIDDEN`), yêu cầu sai cấu trúc hay PIN sai định dạng (`INVALID_EMPLOYEE_REQUEST`), `expectedRevision` lệch (`EMPLOYEE_VERSION_CONFLICT`). Gửi lại cùng `requestId` và cùng nội dung SHALL trả kết quả đã lưu, MUST NOT so PIN lại và MUST NOT đổi số đếm.

Phần quản lý nhân viên SHALL hiện câu báo của `INVALID_PIN` có cảnh báo và của `EMPLOYEE_PIN_LOCKED` theo UC-PINL-03, đúng câu chữ Linh chốt ở DEC-PIN-11 trong proposal.

#### Scenario: Dò PIN chủ quán qua phiên bị bỏ quên

- **WHEN** chủ quán đã có 8 lần sai do người khác nhập ở màn PIN, và trên phiên của chủ quán bị bỏ quên ở quầy có người gửi 2 lần đổi PIN với PIN hiện tại sai
- **THEN** lần thứ nhất trả `INVALID_PIN` với `failedAttempts = 9`, lần thứ hai trả `EMPLOYEE_PIN_LOCKED`, và đăng nhập bằng PIN của chủ quán bị chặn 10 phút

#### Scenario: Gửi lại cùng requestId

- **WHEN** một yêu cầu đổi PIN với PIN hiện tại sai đã nhận `INVALID_PIN` với `failedAttempts = 3`, và người gọi gửi lại đúng yêu cầu đó
- **THEN** server trả lại đúng phản hồi đã lưu và số lần sai vẫn là 3

### Requirement: PINL-R6 — Đặt PIN mới và trạng thái chặn

Khi một lối đặt PIN mới thật sự ghi PIN mới, server SHALL xử lý trạng thái đếm của nhân viên đó trong cùng transaction với bước ghi PIN, theo DEC-PIN-14 trong proposal:
- nhân viên chưa bị chặn (1–9 lần sai): số lần sai về 0, ở mọi lối ghi PIN mới;
- nhân viên vai trò `owner` đang bị chặn: số lần sai về 0 và chặn được gỡ ngay khi chủ quán đặt PIN mới bằng mã OTP qua Quên PIN (`owner_verify_pin_reset_otp`) thành công, khi người vận hành khôi phục chủ quán (`private.permission_recover_owner`) với kết quả `applied` (kể cả khi PIN mới trùng PIN cũ, vì lối này luôn bắt đổi PIN ở lần đăng nhập sau), hoặc khi chủ quán hoàn tất đổi PIN bắt buộc (`permission_complete_required_pin_change`) thành công (DEC-PIN-10);
- nhân viên vai trò khác `owner` đang bị chặn: đặt lại PIN trong quản trị nhân viên (`permission_admin_reset_pin`) với kết quả `applied` ghi PIN mới, nhưng MUST NOT gỡ chặn, đổi số lần sai hay đổi giờ hết chặn. Từ giờ hết chặn, nhân viên đăng nhập bằng PIN mới.

Đặt lại PIN trong quản trị với PIN mới trùng PIN hiện tại trả `noop` và MUST NOT đổi số lần sai hay giờ hết chặn. Lối đặt lại PIN bị từ chối (thiếu quyền, sai phiên bản, OTP sai, PIN trùng) MUST NOT đổi số lần sai hay giờ hết chặn. Ngoài khôi phục chủ quán với kết quả `applied` (DEC-PIN-05), không có lối nào gỡ chặn mà không ghi PIN mới.

#### Scenario: Quản lý đặt PIN mới cho thu ngân đang bị chặn

- **WHEN** Thu ngân A đang bị chặn tới 15:20 và quản lý có quyền đặt PIN mới khác PIN hiện tại lúc 15:12
- **THEN** đặt lại PIN trả `applied`; đăng nhập bằng PIN mới lúc 15:13 trả `EMPLOYEE_PIN_LOCKED` với giờ hết chặn 15:20 và không tăng số lần sai; đăng nhập bằng PIN mới lúc 15:21 trả phiên làm việc

#### Scenario: Quản lý đặt PIN mới cho thu ngân chưa bị chặn

- **WHEN** Thu ngân A có 4 lần sai và quản lý có quyền đặt PIN mới khác PIN hiện tại
- **THEN** đặt lại PIN trả `applied`, số lần sai của Thu ngân A về 0, và Thu ngân A đăng nhập được ngay bằng PIN mới

#### Scenario: Đặt lại bằng đúng PIN hiện tại

- **WHEN** Thu ngân A đang bị chặn và quản lý đặt lại PIN bằng đúng PIN hiện tại
- **THEN** đặt lại PIN trả `noop`, và đăng nhập của Thu ngân A vẫn trả `EMPLOYEE_PIN_LOCKED` tới hết giờ chặn cũ

#### Scenario: Chủ quán bị cố ý chặn dùng Quên PIN

- **WHEN** chủ quán đang bị chặn và đặt PIN mới bằng mã OTP qua "Quên mã PIN" thành công
- **THEN** chủ quán đăng nhập được ngay bằng PIN mới

### Requirement: PINL-R7 — Lưu trữ và bảo vệ trạng thái đếm

Số lần sai và giờ hết chặn SHALL nằm ở một bảng riêng trong schema `private`, MUST NOT nằm trong `public.employees`. Các role `public`, `anon`, `authenticated` và `service_role` MUST NOT đọc hay ghi bảng này bằng truy vấn trực tiếp; chỉ các hàm `security definer` của change này ghi vào bảng. Trạng thái đếm MUST NOT xuất hiện trong danh sách nhân viên trước đăng nhập, dữ liệu quản trị nhân viên, audit, signal đổi dữ liệu hay Realtime. Bảng MUST NOT chứa PIN, giá trị băm PIN hay token.

#### Scenario: Gọi thẳng bảng số lần sai

- **WHEN** client có phiên quán, có hoặc không có phiên nhân viên chủ quán, đọc, thêm, sửa hay xóa trực tiếp `private.employee_pin_attempts` qua PostgREST hoặc SQL với role `authenticated`
- **THEN** database từ chối với lỗi quyền và dữ liệu bảng không đổi

### Requirement: PINL-R8 — Không còn lối cũ đi vòng qua bộ đếm

Trên database đích, các role `anon` và `authenticated` MUST NOT gọi được hàm nào so PIN do người gọi gửi với PIN hiện tại để mở phiên hay trả thông tin nhân viên mà không qua bộ đếm. Cụ thể, `public.start_employee_session` và `public.verify_employee_pin` MUST NOT có quyền `EXECUTE` cho `anon`, `authenticated` hay `public`, hoặc không tồn tại. Các hàm ghi PIN cũ luôn băm lại PIN, kể cả PIN trùng PIN hiện tại, là `public.reset_employee_pin` và `public.seed_employee`, cũng MUST NOT có quyền `EXECUTE` cho `anon`, `authenticated` hay `public`, hoặc không tồn tại, để không có lối gỡ chặn mà PIN không đổi (PINL-R6). SQL của change này MUST NOT được áp lên một database chưa thỏa các điều kiện này.

Các hàm so PIN mới với PIN hiện tại chỉ để từ chối PIN trùng (đặt lại PIN trong quản trị, Quên PIN, đổi PIN bắt buộc) không thuộc requirement này, vì đoán sai thì PIN bị đổi luôn và đoán đúng không mở được phiên (proposal, câu 5).

#### Scenario: Gọi hàm đăng nhập cũ

- **WHEN** client có phiên quán gọi thẳng `start_employee_session` hoặc `verify_employee_pin` trên database đã áp change này
- **THEN** lời gọi bị từ chối vì thiếu quyền hoặc hàm không tồn tại, và không có phiên nhân viên nào được tạo

#### Scenario: Gọi hàm đặt lại PIN cũ khi nhân viên đang bị chặn

- **WHEN** client có phiên quán gọi thẳng `reset_employee_pin` với PIN hiện tại của một nhân viên đang bị chặn, trên database đã áp change này
- **THEN** lời gọi bị từ chối vì thiếu quyền hoặc hàm không tồn tại, và nhân viên vẫn bị chặn

### Requirement: PINL-R9 — Phát hành giao diện trước, tương thích hai chiều

Giao diện mới SHALL chạy đúng khi server chưa có giới hạn: `INVALID_PIN` không có `details` hiện câu báo PIN sai như hiện nay, và đăng nhập đúng không đổi. Adapter SHALL kiểm `details` trước khi dùng; `details` sai kiểu hoặc ngoài khoảng thì bỏ qua `details` và giữ mã lỗi. Thứ tự phát hành SHALL là: Quên PIN chủ quán trên bản demo đã nghiệm thu, rồi phát hành giao diện của change này, rồi mới áp SQL lên staging (DEC-PIN-06, DEC-PIN-08). SQL SHALL có bản gỡ (rollback) đưa hai hàm bị thay (`public.permission_start_session`, `private.permission_pin_change`) về bản trước change, bỏ trigger và bảng số lần sai, đã kiểm trên database thử.

#### Scenario: Giao diện mới với server cũ

- **WHEN** bản giao diện mới chạy với server chưa áp SQL của change này và người dùng nhập sai PIN 12 lần liên tiếp
- **THEN** mỗi lần màn PIN hiện "PIN không đúng. Vui lòng thử lại.", bàn phím không bị tắt, và nhập đúng PIN vẫn mở app shell
