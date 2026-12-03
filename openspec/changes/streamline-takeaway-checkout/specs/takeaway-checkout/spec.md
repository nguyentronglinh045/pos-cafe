## ADDED Requirements

### Requirement: F04-R1 — Cửa vào theo hai quyền

POS SHALL mở thẳng chọn món mang đi chỉ cho phiên có đồng thời `order.create` và `payment.take` hiệu lực. Máy chủ SHALL kiểm cả hai quyền và quán của phiên lúc thực hiện giao dịch.

#### Scenario: Phục vụ được cấp quyền thu tiền
- **WHEN** phục vụ có quyền tạo và được cấp thêm quyền thu tiền
- **THEN** người đó vào Mang đi và được xác nhận thu tiền; thiếu một trong hai quyền thì chặn luồng mới.

### Requirement: F04-R2 — Giỏ nháp tại quầy

Mang đi SHALL dùng giỏ gọi món có thể sửa số lượng, tùy chọn, ghi chú. Nút “Thanh toán” đầu tiên SHALL chỉ chuyển màn khi giỏ hợp lệ. Trước xác nhận cuối MUST NOT đăng ký thao tác ghi, tạo đơn, thu tiền hay in. Màn đặt món MUST NOT có bước danh sách, thẻ trạng thái hoặc lối tắt tra lịch sử.

#### Scenario: Chọn món rồi xem số tiền phải thu
- **WHEN** nhân viên chọn món và bấm “Thanh toán”
- **THEN** màn thu tiền hiển thị giỏ và tổng trong phiên; máy khác chưa thấy đơn mới.

### Requirement: F04-R3 — Vòng đời nháp

Quay lại từ Thanh toán trước xác nhận SHALL khôi phục đúng giỏ để sửa và đi tiếp. Thoát hẳn luồng hoặc F5 tại một trong hai màn trước xác nhận SHALL bỏ nháp. Nháp MUST NOT truyền sang phiên nhân viên/quán khác.

#### Scenario: Phân biệt quay lại và rời luồng
- **WHEN** quay lại từ màn thu tiền rồi chọn thêm món
- **THEN** giữ món cũ và cập nhật tổng; nếu thoát hẳn hoặc F5 trước khi xác nhận thì lần vào tiếp theo bắt đầu với giỏ rỗng.

### Requirement: F04-R4 — Xác nhận thu tiền toàn đơn

Chỉ xác nhận cuối SHALL ghi đúng một đơn `takeaway`, `tableId=null`, trạng thái `paid` cùng các dòng món và một khoản thu tiền mặt. Các bản ghi nghiệp vụ SHALL cùng thành công hoặc cùng không phát sinh. Giá, khả dụng và số tiền nhận SHALL được kiểm lại trước khi chốt. Không có lần gửi món/in bếp, in tạm hay tách một phần nháp.

#### Scenario: Thu đủ tiền mặt
- **WHEN** thu ngân xác nhận giỏ 70.000 đồng với 100.000 đồng khách đưa
- **THEN** thu 70.000, tiền thừa 30.000, bàn giữ nguyên trạng thái và các đơn mở khác giữ nguyên.

### Requirement: F04-R5 — Chống trùng và mất phản hồi

Hệ thống SHALL áp dụng cùng ý định xác nhận tối đa một lần. Khi chưa biết kết quả, SHALL tra và khôi phục thao tác hiện hữu theo cơ chế ghi hiện hành. Phát lại MUST NOT tự thu lần hai hoặc kích hoạt lại in lần đầu.

#### Scenario: Kết quả đã ghi trước khi mất phản hồi
- **WHEN** mất phản hồi sau khi giao dịch đã áp dụng rồi nhân viên tra cứu
- **THEN** trả lại kết quả của cùng giao dịch, một đơn và một khoản thu.

### Requirement: F04-R6 — Bill và Lịch sử chung

Bill SHALL chỉ được in theo lựa chọn sau khi xác nhận thu thành công. Hóa đơn lấy từ kết quả đã chốt. Lịch sử chung SHALL hiển thị đơn cho người có quyền xem, mang nhãn “Mang đi” thay tên bàn và lọc được theo loại đơn. In lại dùng quyền riêng hiện hành.

#### Scenario: Khách cần hóa đơn
- **WHEN** giao dịch hoàn tất và thu ngân chọn in
- **THEN** mở bill đã trả; nếu hủy hộp thoại in, đơn vẫn đã thanh toán và vẫn xem được trong Lịch sử theo quyền.

### Requirement: F04-R7 — Hồi quy tại bàn và màn hình ngang

Luồng mang đi mới SHALL hoàn thành được trên máy tính và điện thoại ngang từ 568 × 320 CSS px. Tại kích thước tối thiểu này, người dùng SHALL có thể chọn món, xem tổng, quay lại và xác nhận thu tiền mà không cần cuộn ngang. POS SHALL duy trì luồng gửi món, thanh toán theo món và thu toàn bộ số còn lại của đơn tại bàn theo các quyền hiện hữu.

#### Scenario: Thu tiền tại bàn sau thay đổi ở màn dùng chung
- **WHEN** nhân viên gửi món tại bàn B01, thu tiền theo món rồi thanh toán hết phần còn lại
- **THEN** các khoản thu khớp với món đã trả và bàn trở lại trạng thái trống sau khi thanh toán hết.
