# Delta — Ô nhập PIN ở màn quản lý nhân viên

Viết ngày 20/12/2026 theo DEC-PIN-09 trong [proposal](../../proposal.md). Hiện trạng đối chiếu ở `main@62a8937`: ba ô "PIN hiện tại", "PIN mới" và "Xác nhận PIN" chỉ đặt `inputMode: "numeric"`, nhận mọi ký tự và không giới hạn độ dài ([EmployeeDetailPane.tsx dòng 217–265](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/app/drawers/admin/EmployeeDetailPane.tsx#L217-L265)); định dạng chỉ được kiểm khi bấm lưu ([permissionEmployeeFlow.ts dòng 124–129](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/features/admin/permissionEmployeeFlow.ts#L124-L129)). Truy vết FR-05.

## ADDED Requirements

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
