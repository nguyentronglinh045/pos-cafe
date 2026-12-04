> Đọc cùng [đối chiếu order-history và delta hiện hành](../../../docs/spec-reconciliation.md#order-history) để biết trạng thái triển khai. Yêu cầu về số đơn cập nhật theo [CX-04 ngày 09/11/2026](../../../docs/workflow/tasks/team-week05-answers-2026-11-08.md#việc-chưa-xử-lý).

# Lịch sử đơn hàng

> **Phạm vi F04/T11 ngày 03/12.** Cụm “màn mang đi” trong baseline mô tả danh sách đơn mở ở bản cũ. Theo [luồng đã chốt](../../changes/streamline-takeaway-checkout/specs/takeaway-checkout/spec.md), trước xác nhận thu tiền chỉ có nháp trong phiên; sau thành công, đơn nằm trong Lịch sử chung và mang nhãn “Mang đi”.

> Đọc [trạng thái OpenSpec](../../README.md#trạng-thái-đọc-ngày-25102026) và các change liên quan trước khi dùng baseline này làm hợp đồng runtime.


## Purpose

Cho nhân viên tra cứu các đơn đã kết thúc theo khoảng ngày và bộ lọc, và xem lại chi tiết đã chụp của từng đơn. Việc in lại hóa đơn thuộc `receipt-printing`, việc hủy đơn đã thanh toán thuộc `order-void`. Truy vết: FR-14.

## Requirements

### Requirement: Danh sách đơn đã kết thúc

Màn lịch sử SHALL chỉ liệt kê đơn đã kết thúc, gồm đơn đã thanh toán và đơn đã hủy. Đơn đang mở MUST NOT xuất hiện ở đây mà thuộc màn sơ đồ bàn hoặc màn mang đi.

#### Scenario: Đơn đang mở không nằm trong lịch sử

- **WHEN** một bàn đang có đơn mở
- **THEN** đơn đó không xuất hiện trong danh sách lịch sử

#### Scenario: Đơn tách hiện ngay sau khi thu tiền

- **WHEN** thu ngân tách và thanh toán một phần của đơn tại bàn
- **THEN** đơn tách xuất hiện ngay trong lịch sử như một dòng độc lập, không cần chờ bàn đóng

### Requirement: Bộ lọc và phân trang

Lịch sử SHALL mặc định hiển thị các đơn gần đây nhất **không giới hạn ngày kinh doanh**, và SHALL hỗ trợ thu hẹp theo hôm nay, 7 ngày, tháng này hoặc khoảng ngày tùy chọn. Lọc theo trạng thái và loại đơn MUST được áp dụng ở tầng dữ liệu trước khi cắt trang.

#### Scenario: Mở lịch sử lần đầu

- **WHEN** người dùng mở màn lịch sử
- **THEN** danh sách hiển thị các đơn đã kết thúc gần đây nhất, kể cả đơn của những ngày kinh doanh trước, không bị giới hạn về ngày hôm nay

#### Scenario: Chọn khoảng ngày tùy chọn

- **WHEN** người dùng chọn khoảng ngày tùy chọn từ ngày A đến ngày B
- **THEN** danh sách chỉ chứa đơn có ngày kinh doanh nằm trong khoảng đó

#### Scenario: Phân trang giữ payload ổn định

- **WHEN** bộ lọc hiện tại khớp nhiều đơn hơn một trang
- **THEN** hệ thống trả về từng trang thay vì toàn bộ danh sách

### Requirement: Số đơn thống nhất với hóa đơn

Lịch sử SHALL dùng số đơn do database cấp (`orderNo`) cho dòng danh sách, tiêu đề và phần số đơn trong chi tiết, mã sao chép và xác nhận hủy. Số này SHALL khớp với số trên hóa đơn. Danh sách SHALL nhóm theo ngày kinh doanh (`businessDate`) và hiển thị tiêu đề ngày cho mỗi nhóm trên trang hiện tại. Dòng số đơn trong chi tiết SHALL chỉ hiển thị số. Ngày kinh doanh SHALL xuất hiện ở dòng dưới, dùng chung ngày đã hiện ở thời điểm thanh toán nếu hai ngày trùng nhau.

#### Scenario: Hai đơn cùng số bill ở hai ngày khác nhau

- **WHEN** danh sách chứa đơn số bill 12 của hôm nay và đơn số bill 12 của hôm qua
- **THEN** cả hai dòng hiện #12 dưới tiêu đề ngày kinh doanh tương ứng. Chi tiết từng đơn hiện **Đơn #12** và ngày kinh doanh ở dòng dưới

#### Scenario: Đổi bộ lọc hoặc chuyển trang

- **WHEN** người dùng đổi bộ lọc hoặc chuyển trang
- **THEN** mỗi đơn vẫn hiện số đã cấp. Nhóm ngày có đơn trên trang mới hiện tiêu đề ngày trên trang đó

#### Scenario: Đối chiếu và sao chép số đơn

- **WHEN** người dùng xem chi tiết của đơn đã thanh toán, sao chép mã hoặc mở hóa đơn theo quyền
- **THEN** chi tiết, mã sao chép và hóa đơn dùng cùng số đơn

### Requirement: Chi tiết đơn dựng từ dữ liệu đã chụp

Chi tiết đơn SHALL hiển thị tên món, tùy chọn, ghi chú và số lượng theo bản chụp tại thời điểm đặt, cùng nhân viên đã thu tiền, phương thức thanh toán và thời điểm thanh toán. Số tiền khách đưa và tiền thối MUST đọc từ bản chụp thanh toán, MUST NOT tính lại ở giao diện.

#### Scenario: Đổi giá món sau khi đơn đã thanh toán

- **WHEN** quản lý đổi giá một món sau khi đơn chứa món đó đã thanh toán
- **THEN** chi tiết đơn trong lịch sử vẫn hiển thị giá cũ đã chụp

#### Scenario: Đơn chưa gắn khách hàng

- **WHEN** đơn không có thông tin khách hàng
- **THEN** chi tiết hiển thị khách lẻ
