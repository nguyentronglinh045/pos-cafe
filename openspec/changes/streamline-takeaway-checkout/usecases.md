# Use case bán mang đi

## UC-F04-01 — Lập và sửa giỏ tại quầy

**Tác nhân, mục tiêu, tiền điều kiện.** Nhân viên đã mở khóa POS tại quán A, có quyền tạo đơn và thu tiền, thực đơn khả dụng. Mục tiêu là ghi đúng món trước khi khách trả tiền.

| Đầu vào | Kiểu và điều kiện | Ví dụ |
|---|---|---|
| Món và số lượng | Bắt buộc khi chuyển sang thanh toán. ID món thuộc quán, số lượng nguyên 1–999/dòng theo hợp đồng ghi | 2 cà phê |
| Tùy chọn, ghi chú | ID giá trị thuộc nhóm của món, tuân thủ ràng buộc nhóm; ghi chú tùy chọn, null hoặc tối đa 500 ký tự theo hợp đồng | Thêm sữa, “ít đá” |

1. Nhân viên vào Mang đi, thấy thực đơn và giỏ trống.
2. Chọn món, cập nhật số lượng/tùy chọn/ghi chú. Màn hình tính tổng.
3. Bấm Thanh toán để chuyển giỏ trong RAM sang màn thu tiền.

**Thay thế.** Quay lại thì chỉnh tiếp đúng giỏ. Rời luồng hoặc F5 ở một trong hai màn trước xác nhận thì bỏ nháp. Giỏ rỗng chưa cho chuyển màn. Nếu POS có hộp hỏi bỏ nháp, chỉ khi thực sự thoát mới xóa.

**Ngoại lệ.** Thiếu quyền: ẩn cửa vào; yêu cầu thao tác trái quyền bị từ chối theo `FORBIDDEN`, thông điệp nghiệp vụ “Bạn không có quyền thực hiện thao tác này.” Giỏ không hợp lệ khi kiểm nghiệp vụ: `INVALID_ORDER_ITEMS`, “Các món được chọn không hợp lệ. Vui lòng kiểm tra lại đơn.”

| Đầu ra | Kiểu và kết quả |
|---|---|
| Giỏ | Danh sách dòng nháp theo phiên, loại takeaway, bàn null; hoặc giỏ trống sau khi bỏ |
| Dữ liệu quán | Chênh lệch 0 bản ghi đơn, khoản thu, thao tác ghi và 0 lần in trước xác nhận |

**Chấp nhận.** Đúng quyền, đi thẳng chọn món, quay lại đủ dữ liệu, F5/thoát đúng ranh giới, thao tác được ở màn ngang. Truy vết F04-R1, R2, R3, R7.

## UC-F04-02 — Thu tiền mặt một lần

**Tác nhân, mục tiêu, tiền điều kiện.** Nhân viên đủ hai quyền mang giỏ hợp lệ sang màn Thanh toán và muốn thu đủ toàn đơn. Phiên và dữ liệu cùng quán.

| Đầu vào | Kiểu và điều kiện | Ví dụ |
|---|---|---|
| Giỏ, giá đã thấy | 1–200 dòng mới theo hợp đồng ghi, số lượng và tùy chọn như UC-01, giá VND nguyên không âm | 2 × (30.000 + 5.000) = 70.000 |
| Tiền khách đưa | Bắt buộc, VND nguyên 0–2.147.483.647, phải đủ tổng để xác nhận | 70.000 hoặc 100.000 |
| In bill | Boolean tùy chọn, chỉ có hiệu lực sau khi áp dụng thành công | Có |
| Mã thao tác | UUID khác 0, cùng giao dịch giữ nguyên mã và nội dung khi phát lại | Một K cho lần xác nhận giỏ 70.000 |

1. Màn thu tiền hiển thị món và tiền phải thu. Nhân viên nhập tiền nhận.
2. Nhân viên bấm xác nhận cuối. Máy chủ kiểm quyền, giá/khả dụng, tính tổng và chốt đơn cùng khoản thu.
3. Giao diện hiển thị thành công sau kết quả xác định, xóa nháp, cho in bill nếu đã chọn. Thông báo đề xuất “Đã thanh toán đơn mang đi.”

**Thay thế.** Khách đổi món trước xác nhận: về UC-01. Trả vừa đủ: thừa 0 đồng. Bỏ chọn in: kết thúc ngay sau thành công.

**Ngoại lệ và thông điệp nghiệp vụ.** Thiếu tiền: chặn nút; khi kiểm ghi dùng `PAYMENT_AMOUNT_TOO_LOW` “Tiền nhận chưa đủ để thanh toán phần đã chọn.” Giá đổi: `PRICE_CHANGED` “Giá phần gọi thêm đã thay đổi. Hãy kiểm tra giá mới trước khi xác nhận lại.” Món hoặc tùy chọn hết bán: `MENU_ITEM_UNAVAILABLE` “Món không còn khả dụng. Vui lòng chọn lại.” hoặc `OPTION_VALUE_UNAVAILABLE` “Tùy chọn không còn phù hợp với món. Vui lòng chọn lại.” Mất quyền: `FORBIDDEN` như UC-01. Phiên hết hiệu lực: `EMPLOYEE_SESSION_REQUIRED` “Phiên nhân viên đã hết hiệu lực. Vui lòng nhập lại PIN.” Kết quả chưa rõ: `WRITE_RESULT_UNKNOWN` “Chưa xác định kết quả trên server. Hãy tra cứu thao tác trước khi tiếp tục.” Tra cứu theo K, rồi xử lý theo kết quả. Mã dùng lại cho nội dung khác: `IDEMPOTENCY_KEY_REUSED` “Mã thao tác đã gắn với nội dung khác. Hãy mở lại thao tác đã lưu.” Các thông điệp kỹ thuật lấy từ [catalog ghi](https://github.com/nguyentronglinh045/pos-cafe/blob/17c6adf/src/core/writeErrors.ts#L5-L28).

| Đầu ra | Kiểu và kết quả |
|---|---|
| Đơn, khoản thu | 1 ID đơn paid và 1 ID payment của cùng quán, orderType takeaway, tableId null, tiền thực thu = tổng, tiền thừa = nhận − tổng |
| Từ chối dứt khoát | 0 đơn mới, 0 khoản thu, 0 bill. Nếu mất phản hồi thì trạng thái ở UI là chưa rõ cho tới khi đối chiếu kết quả có thẩm quyền |
| Hóa đơn | Snapshot của giao dịch có hiệu lực; lần thực thi lại không tự mở in |

**Chấp nhận.** Quay lại giữ giỏ trước xác nhận. Xác nhận một lần có đúng hiệu ứng trên, không để lại đơn mở hoặc thu trùng; từ chối không ghi dở. Truy vết F04-R1, R3, R4, R5, R6, R7.

## UC-F04-03 — Tra lại giao dịch

**Tác nhân, mục tiêu, tiền điều kiện.** Nhân viên có quyền xem lịch sử ở quán có giao dịch hoàn tất, muốn xem lại đúng đơn.

| Đầu vào | Kiểu và điều kiện | Ví dụ |
|---|---|---|
| Bộ lọc lịch sử | Loại tùy chọn: tất cả, tại bàn, mang đi. Trạng thái tùy chọn: tất cả, đã thanh toán, đã hủy | Mang đi + Đã thanh toán |
| Đơn được chọn | ID từ một dòng lịch sử trả về cho quán hiện tại | Đơn thử 70.000 |

1. Mở Lịch sử đơn từ menu chung.
2. Tìm đơn ở danh sách mặc định hoặc lọc Mang đi rồi mở chi tiết.
3. Đối chiếu nhãn, món, tùy chọn, tiền và thời điểm của giao dịch.

**Thay thế.** Người có quyền in lại dùng chức năng in lại của Lịch sử. Người dùng có thể hủy in sau khi thu thành công.

**Ngoại lệ.** Thiếu quyền đọc hoặc in lại: chặn đúng hành động theo quyền tương ứng; nếu gọi thao tác khi thiếu quyền, dùng `FORBIDDEN` như UC-01.

| Đầu ra | Kiểu và kết quả |
|---|---|
| Hiển thị | Một dòng và chi tiết của giao dịch đúng quán, nhãn “Mang đi”; số tiền VND nguyên đúng snapshot |
| Bán hàng | Xem, lọc hoặc hủy in không thay đổi đơn/khoản thu |

**Chấp nhận.** Tìm được đơn thực sự đã trả ở Lịch sử chung. Màn chọn món không gắn lối tắt. Đơn tại bàn vẫn hiển thị tên bàn. Truy vết F04-R6, R7.
