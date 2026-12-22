> **Điểm đọc ngày25/10/2026:** baseline này cần đọc cùng [đối chiếu employee-management và delta hiện hành](../../../docs/spec-reconciliation.md#employee-management). Banner chỉ dẫn nguồn; nội dung yêu cầu phía dưới được giữ nguyên, không là xác nhận nghiệm thu/runtime.

# Quản lý nhân viên

> Phạm vi nguồn: baseline đặc tả lịch sử, chưa đồng bộ đầy đủ main711a22e. Đọc [trạng thái OpenSpec](../../README.md#trạng-thái-đọc-ngày-25102026) và change liên quan trước khi dùng làm hợp đồng runtime hiện hành. Requirement dưới đây được giữ nguyên để truy vết.

> **Cập nhật 22/12/2026:** gộp change [`add-employee-pin-attempt-limit`](../../changes/archive/2026-12-22-add-employee-pin-attempt-limit/proposal.md) đã nghiệm thu. Thêm PINL-R10; các requirement còn lại vẫn là baseline lịch sử. Đặt lại PIN khi nhân viên đang bị chặn theo PINL-R6 của [employee-session](../employee-session/spec.md).

## Purpose

Cho phép quản lý tạo, chỉnh sửa, tạm khóa nhân viên, đặt lại PIN và điều chỉnh quyền hành động của từng người, đồng thời bảo vệ cửa hàng khỏi việc mất quyền quản trị. Truy vết: FR-05.

## Requirements

### Requirement: Danh bạ và bộ lọc nhân viên

Module quản lý nhân viên SHALL hiển thị danh sách nhân viên kèm bộ lọc theo vai trò và trạng thái, trong đó nhân viên đã tạm khóa vẫn truy cập được để mở lại.

#### Scenario: Lọc nhân viên tạm khóa

- **WHEN** quản lý chọn bộ lọc trạng thái tạm khóa
- **THEN** danh sách hiển thị các nhân viên đang tạm khóa và cho phép mở hồ sơ để kích hoạt lại

### Requirement: Tạo và chỉnh sửa nhân viên

Hệ thống SHALL cho phép tạo nhân viên mới và chỉnh sửa tên, vai trò, trạng thái đăng nhập của nhân viên đã có, cùng với đặt lại PIN.

#### Scenario: Đặt lại PIN

- **WHEN** quản lý đặt lại PIN cho một nhân viên
- **THEN** nhân viên đó đăng nhập được bằng PIN mới và PIN cũ không còn hiệu lực

#### Scenario: Rời form khi chưa lưu

- **WHEN** quản lý chuyển sang nhân viên khác hoặc tạo mới trong lúc form đang có thay đổi chưa lưu
- **THEN** hệ thống yêu cầu xác nhận trước khi bỏ thay đổi

### Requirement: Bảo vệ quyền quản trị của cửa hàng

Hệ thống MUST luôn giữ ít nhất một tài khoản `admin` đang hoạt động, và MUST NOT cho phép nhân viên tự tạm khóa tài khoản đang đăng nhập.

#### Scenario: Hạ vai trò admin cuối cùng

- **WHEN** quản lý hạ vai trò của tài khoản `admin` đang hoạt động cuối cùng
- **THEN** hệ thống từ chối và nêu lý do cửa hàng phải còn ít nhất một quản lý

#### Scenario: Tự tạm khóa chính mình

- **WHEN** nhân viên đang đăng nhập tạm khóa chính tài khoản của mình
- **THEN** hệ thống từ chối thao tác

### Requirement: Cảnh báo khi tự sửa quyền của mình

Khi quản lý sửa vai trò hoặc quyền của chính tài khoản đang đăng nhập, hệ thống SHALL cảnh báo rằng thay đổi chỉ phản ánh đầy đủ trên thiết bị hiện tại sau khi đăng nhập lại.

#### Scenario: Admin tự đổi quyền của mình

- **WHEN** quản lý lưu thay đổi quyền cho chính mình
- **THEN** hệ thống hiển thị cảnh báo cần đăng nhập lại để nhận ảnh chụp quyền mới

### Requirement: PINL-R10 — Ô PIN chỉ nhận chữ số và tối đa 6 ký tự

Ba ô "PIN hiện tại" (`employee-current-pin-input`), "PIN mới" (`employee-pin-input`) và "Xác nhận PIN" (`employee-confirm-pin-input`) ở màn quản lý nhân viên SHALL chỉ giữ chữ số ASCII `0-9` và tối đa 6 ký tự, với mọi cách nhập: gõ phím, dán, tự điền của trình duyệt. Mỗi lần giá trị đổi, ô SHALL bỏ mọi ký tự không phải `0-9` rồi giữ 6 ký tự đầu của phần còn lại. Ô MUST NOT đặt thuộc tính `maxLength`, vì trình duyệt cắt chuỗi dán theo `maxLength` trước khi lọc, làm `12-34-56-78` thành `1234` thay vì `123456`. Ô giữ `inputMode = "numeric"` và kiểu `password`.

Kiểm khi lưu (`validateEmployeeForm`) và kiểm ở server MUST giữ nguyên: PIN ít hơn 6 chữ số vẫn bị báo "PIN phải gồm đúng 6 chữ số." hoặc "PIN hiện tại phải gồm đúng 6 chữ số." khi bấm lưu.

#### Scenario: Gõ chữ vào ô PIN mới

- **WHEN** quản lý gõ lần lượt `1`, `a`, `2`, ` `, `3` vào ô "PIN mới"
- **THEN** ô chứa `123`

#### Scenario: Dán chuỗi dài vào ô xác nhận

- **WHEN** quản lý dán `12-34-56-78` vào ô "Xác nhận PIN" đang trống
- **THEN** ô chứa `123456`

#### Scenario: Gõ ký tự thứ 7

- **WHEN** ô "PIN hiện tại" đang chứa `123456` và chủ quán gõ thêm `7`
- **THEN** ô vẫn chứa `123456`

#### Scenario: Lưu khi PIN chưa đủ 6 số

- **WHEN** ô "PIN mới" chứa `12345` và quản lý bấm lưu
- **THEN** ô "PIN mới" báo "PIN phải gồm đúng 6 chữ số." và không có lời gọi đặt lại PIN nào được gửi
