# F04 / T11 — Bán mang đi tại quầy

Ngày 03/12/2026, Linh chốt luồng mới cho đơn mang đi, yêu cầu tận dụng luồng có sẵn và duyệt ca trước khi viết mã. Cam kết F04 yêu cầu tạo, cập nhật, tra cứu đơn mang đi và thanh toán theo luồng áp dụng. Trong luồng này nhân viên cập nhật món trên nháp trước khi thu tiền, sau đó tra đơn hoàn tất ở Lịch sử theo quyền. Các thao tác chính cần dùng được trên máy tính và điện thoại ngang. [Cam kết đề tài 436](https://projects-fit.hcmute.edu.vn/?view=student-mytopic&topic=436)

## Quyết định nghiệp vụ

- Từ Mang đi vào thẳng chọn món. Cửa vào và xác nhận đều cần đồng thời quyền tạo đơn và thu tiền có hiệu lực.
- Nút Thanh toán đầu chuyển màn. Quay lại trước khi xác nhận giữ nháp. Rời luồng hoặc F5 trước xác nhận bỏ nháp. Chỉ xác nhận thu tiền mới lưu đơn mang đi cùng khoản thu. In bill đã trả là tùy chọn sau thành công.
- Tra cứu ở Lịch sử đơn chung, hiện “Mang đi” thay tên bàn. Bỏ màn danh sách trung gian, các thẻ và lối tắt lịch sử. Một quy trình cho nhân viên đủ quyền, kể cả phục vụ được cấp thêm quyền.
- Luồng mới thay quy tắc “gửi món lần đầu → lưu đơn mở” của [baseline](../../specs/order-management/spec.md) cho **đơn mang đi mới** khi triển khai. Ngày 03/12, Linh xác nhận các cơ sở dữ liệu hiện dùng cho kiểm thử. Phạm vi F04 giả định khi áp dụng luồng mới có 0 đơn mang đi mở cần chuyển tiếp. Dùng lại các màn gọi món và thu tiền giúp giữ cách thao tác quen thuộc.

## Phạm vi duyệt

[Đặc tả](specs/takeaway-checkout/spec.md) ghi hành vi đã chốt. [Đối chiếu main và phương án kỹ thuật](design.md), [use case](usecases.md), [ca kiểm thử](testplan.md), [ma trận](traceability.md) và [các bước](tasks.md) là hồ sơ trước triển khai. Linh đã duyệt luồng và bộ ca, gồm thao tác chính không cần cuộn ngang ở TC-18. [Bàn giao T11](../../../docs/workflow/tasks/t11-f04-ban-mang-di-2026-12-03.md) ghi phiên bản và kết quả kiểm thử theo môi trường. T11 còn các mục G08 và Report độc lập.
