> **Điểm đọc ngày25/10/2026:** baseline này cần đọc cùng [đối chiếu order-history và delta hiện hành](../../../docs/spec-reconciliation.md#order-history). Banner chỉ dẫn nguồn; nội dung yêu cầu phía dưới được giữ nguyên, không là xác nhận nghiệm thu/runtime.

# Lịch sử đơn hàng

> **Phạm vi F04/T11 ngày 03/12.** Cụm “màn mang đi” trong baseline mô tả danh sách đơn mở ở bản cũ. Theo [luồng đã chốt](../../changes/streamline-takeaway-checkout/specs/takeaway-checkout/spec.md), trước xác nhận thu tiền chỉ có nháp trong phiên; sau thành công, đơn nằm trong Lịch sử chung và mang nhãn “Mang đi”.

> Phạm vi nguồn: baseline đặc tả lịch sử, chưa đồng bộ đầy đủ main711a22e. Đọc [trạng thái OpenSpec](../../README.md#trạng-thái-đọc-ngày-25102026) và change liên quan trước khi dùng làm hợp đồng runtime hiện hành. Requirement dưới đây được giữ nguyên để truy vết.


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

### Requirement: Số thứ tự hiển thị trong danh sách lịch sử

Vì danh sách có thể trải nhiều ngày kinh doanh mà số bill chỉ duy nhất trong phạm vi một ngày, màn lịch sử SHALL hiển thị một **số thứ tự theo bộ lọc hiện tại**, đếm giảm dần từ tổng số đơn khớp bộ lọc. Số này SHALL được dùng ở cả danh sách và tiêu đề chi tiết đơn, và MUST NOT bị hiểu là số bill. Số bill MUST vẫn xuất hiện trên hóa đơn in.

#### Scenario: Hai đơn cùng số bill ở hai ngày khác nhau

- **WHEN** danh sách chứa đơn số bill 12 của hôm nay và đơn số bill 12 của hôm qua
- **THEN** hai dòng mang hai số thứ tự hiển thị khác nhau, không bị trùng

#### Scenario: Đổi bộ lọc

- **WHEN** người dùng đổi bộ lọc làm thay đổi tập đơn khớp
- **THEN** số thứ tự hiển thị được tính lại theo tập đơn mới

#### Scenario: Số bill không xuất hiện trong màn lịch sử

- **WHEN** người dùng xem một đơn trong danh sách hoặc mở chi tiết của nó
- **THEN** màn lịch sử không hiển thị số bill ở bất kỳ đâu; muốn xem số bill thì phải in lại hóa đơn

### Requirement: Chi tiết đơn dựng từ dữ liệu đã chụp

Chi tiết đơn SHALL hiển thị tên món, tùy chọn, ghi chú và số lượng theo bản chụp tại thời điểm đặt, cùng nhân viên đã thu tiền, phương thức thanh toán và thời điểm thanh toán. Số tiền khách đưa và tiền thối MUST đọc từ bản chụp thanh toán, MUST NOT tính lại ở giao diện.

#### Scenario: Đổi giá món sau khi đơn đã thanh toán

- **WHEN** quản lý đổi giá một món sau khi đơn chứa món đó đã thanh toán
- **THEN** chi tiết đơn trong lịch sử vẫn hiển thị giá cũ đã chụp

#### Scenario: Đơn chưa gắn khách hàng

- **WHEN** đơn không có thông tin khách hàng
- **THEN** chi tiết hiển thị khách lẻ
