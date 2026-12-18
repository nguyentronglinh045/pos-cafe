PHIẾU KIỂM THỬ THỰC TẾ MÁY IN NHIỆT PT-210 – TUẦN 11

1\. Thông tin kiểm thử

- Người thực hiện: Võ Văn Ngọc
- MSSV: 24TX610002
- Ngày thực hiện: 17/12/2026
- Thời gian: 20:01 – ………
- Mã nguồn: main@cf03111d560d649166a6bfd948c1fd4625ec6569
- Máy in: Goojprt PT-210
- Khổ giấy: 58 mm, vùng in hữu dụng 48 mm
- Độ phân giải: 203 DPI
- Tên máy in: POS58 Printer
- Driver: POS58ENG
- Cổng kết nối: USB001
- Trình duyệt: Google Chrome 158.0.8127.108

2\. Nội dung kiểm thử

Bảng kiểm thử chức năng in hóa đơn thực tế (F05)

| Mã ca | Nội dung                         | Các bước thực hiện                                                                                          | Kết quả mong đợi                                                                                                | Kết quả thực tế và giờ chạy                                                                                                                                                                                                                                                                                                                                    | KQ   | Ảnh  |
| ----- | -------------------------------- | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | ---- |
| PT-01 | Cấu hình máy in                  | Mở phiếu in → chọn POS58 Printer → kiểm tra tỷ lệ, lề và tắt Headers and footers.                           | Chỉ hiển thị nội dung phiếu in, không có nền giao diện POS hoặc URL trình duyệt.                                | 20:01 – Đã kiểm tra cấu hình in.                                                                                                                                                                                                                                                                                                                               | PASS | PT01 |
| PT-02 | In phiếu gửi bếp                 | Chọn bàn trống → thêm ít nhất 2 món có tùy chọn và ghi chú tiếng Việt → In/Gửi đơn → In.                    | In đúng số đơn, bàn, thời gian, tên món, số lượng, tùy chọn và ghi chú. Không in giá tiền, không cắt chữ.       | 20:15 - In thành công phiếu gửi bếp đơn #28 tại bàn B01, gồm Cà phê sữa ×1 và Americano ×1. Tên món, số lượng, tùy chọn Size M và ghi chú tiếng Việt hiển thị rõ ràng, đầy đủ dấu. Bố cục cân đối, không bị cắt chữ, không hiển thị giá tiền và có nội dung báo chế biến cuối phiếu.                                                                           | PASS | PT02 |
| PT-03 | In phiếu tạm tính                | Mở đơn → Thanh toán → In tạm tính → thử Ctrl + P → hủy xem trước → bấm In.                                  | Chỉ in nội dung phiếu, đúng tên món, số lượng, đơn giá và tổng tiền. Có ghi chú chưa thanh toán.                | 20:20 – In thành công phiếu tạm tính đơn #28 tại bàn B01. Bản in hiển thị đầy đủ tên món, tùy chọn, ghi chú tiếng Việt, số lượng, đơn giá và thành tiền. Tổng cộng chính xác 64.000 đồng. Chữ rõ ràng, bố cục cân đối, không bị cắt chữ, không có thông tin tiền khách đưa và tiền thối. Cuối phiếu hiển thị đúng nội dung "Phiếu tạm tính — chưa thanh toán". | PASS | PT03 |
| PT-04 | In hóa đơn tại bàn               | Nhập thiếu tiền, kiểm tra 5 nút nhập nhanh → nhập dư tiền → tích in hóa đơn → hoàn tất thanh toán → In.     | Nút nhập nhanh vẫn hiển thị. Hóa đơn đầy đủ thông tin, tổng tiền, tiền khách đưa và tiền thối chính xác.        | 20:28 – In thành công hóa đơn thanh toán đơn #28 tại bàn B01. Bản in hiển thị đầy đủ thông tin cửa hàng, thu ngân, tên món, tùy chọn và ghi chú tiếng Việt. Tổng tiền 64.000 đồng, tiền khách đưa 640.000 đồng, tiền thối lại chính xác 576.000 đồng. Chữ in đậm, rõ ràng, bố cục cân đối, không bị cắt chữ và không có phần giấy trắng thừa quá dài.          | PASS | PT04 |
| PT-05 | In hóa đơn mang đi               | Tạo đơn mang đi. Lần 1 bỏ tích in hóa đơn rồi thanh toán. Lần 2 giữ tích in hóa đơn, thanh toán và in giấy. | Lần 1 không tự mở phiếu in. Lần 2 in đúng loại Mang đi, danh sách món và số tiền.                               | 20:32 – In thành công hóa đơn thanh toán đơn #31, hiển thị đúng loại "Mang đi". Bản in đầy đủ thông tin món Cà phê sữa ×1, tùy chọn Size M, ít đá. Tổng tiền 29.000 đồng, tiền khách đưa 29.000 đồng và tiền thối lại 0 đồng. Chữ rõ ràng, đầy đủ dấu tiếng Việt, bố cục cân đối, không bị cắt chữ.                                                            | PASS | PT05 |
| PT-06 | In lại hóa đơn                   | Vào Lịch sử đơn → chọn đơn đã thanh toán → In lại hóa đơn → In.                                             | Số đơn, danh sách món, tổng tiền, tiền khách đưa, tiền thối, thu ngân và giờ thanh toán khớp hóa đơn gốc.       | 20:32 - In lại thành công hóa đơn đơn #31 từ màn hình Lịch sử đơn. Bản in lại giữ nguyên số đơn, loại Mang đi, thời gian thanh toán 20:32, thông tin thu ngân, tên món và tùy chọn. Tổng tiền 29.000 đồng, tiền khách đưa 29.000 đồng và tiền thối lại 0 đồng, khớp với bản in gốc PT-05. Nội dung rõ ràng, không bị cắt chữ.                                  | PASS | PT06 |
| PT-07 | Máy in hết giấy hoặc mất kết nối | Mở nắp giấy hoặc tắt máy in → gửi lệnh in → kiểm tra hàng đợi Windows → khôi phục máy in và in lại.         | POS không bị treo, không mất dữ liệu, không xác nhận sai trạng thái in vật lý. Có thể in lại sau khi khôi phục. | 20:45 - Hệ thống POS Cafe hoạt động bình thường khi máy in mất kết nối, không bị treo và không ảnh hưởng đến dữ liệu đơn hàng đã thanh toán. Windows quản lý lệnh in đang chờ. Sau khi khôi phục kết nối, hóa đơn được in thành công, thông tin đơn hàng giữ nguyên.                                                                                           | PASS | PT07 |

3\. Tổng hợp kết quả

| Nội dung            | Số lượng |
| ------------------- | -------- |
| Tổng số ca kiểm thử | 7        |
| PASS                | 7        |
| FAIL                | 0        |
| NOT RUN             | 0        |

4\. Nhận xét

Qua quá trình trực tiếp chạy tay và in thử trên máy in nhiệt Goojprt PT-210, em nhận thấy các bản in phiếu gửi bếp, phiếu tạm tính và hóa đơn thanh toán đều có bố cục cân đối, chữ rõ ràng, hiển thị đầy đủ tiếng Việt có dấu và không bị cắt nội dung. Các thông tin về món, số lượng, tổng tiền và tiền thối lại được in chính xác. Khi in lại hóa đơn, nội dung trên bản in khớp với hóa đơn ban đầu.

Nhìn chung, chức năng in trên giấy khổ 58 mm đáp ứng tốt các nội dung em đã kiểm tra. Các trường hợp máy in hết giấy hoặc mất kết nối cần được kiểm thử thêm để đánh giá khả năng xử lý sự cố trong quá trình sử dụng thực tế.