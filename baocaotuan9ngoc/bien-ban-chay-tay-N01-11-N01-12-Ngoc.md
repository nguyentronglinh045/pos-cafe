# Biên bản kiểm thử thủ công POS Cafe

Sinh viên thực hiện: Võ Văn Ngọc — 24TX610002

Phạm vi: N01-11 Thêm bớt món đã gửi; N01-12 Nhập tiền khách đưa


## Thông tin phiên kiểm thử

| Thông tin phiên gốc | Nội dung |
| --- | --- |
| Ngày kiểm thử | 1/12/2026 |
| Giờ bắt đầu | 9:28 |
| Giờ kết thúc | 9:47 |
| Thời gian thực hiện | 19 phút |
| Nhánh | ngoc-tuan-8 |
| Commit thực tế | https://github.com/nguyentronglinh045/pos-cafe/commit/6a0e9153d74aa377b34f4e11073c0273ad544971 |
| Trình duyệt và phiên bản | Brave phiên bản 1.100.58 |
| Môi trường | http://127.0.0.1:5176/ |

Mốc tham chiếu của PR #60: 6a0e9153d74aa377b34f4e11073c0273ad544971.

Đối chiếu nguồn đã thực hiện trong phiên làm việc: PR #60 đã đóng và chưa merge. Cây `src` tại `6a0e9153d74aa377b34f4e11073c0273ad544971` trùng với `main@64fcc845618308963d459be0d86fc00749dbe7fb`; đây là tương đương mã nguồn `src`, không phải hai commit giống nhau.

Chuẩn bị: mở POS Cafe mock tại http://127.0.0.1:5176; ghép Store Key demo 0001-X8F3QA; chọn Thu ngân; PIN demo 111111. Xác nhận B02 có đơn #24, 3 dòng món, tổng 125.000đ trước khi bắt đầu.

## N01-11  Thêm bớt món đã gửi

Bắt đầu: 9:28     Kết thúc: 9:33     Tổng thời gian: 5p

| Bước | Thao tác và kết quả mong đợi | Kết quả ghi trong biên bản và ảnh bổ sung |
| --- | --- | --- |
| B1 | Thao tác: Mở bàn B02, xem đơn #24 đã gửi.<br>Expected: 3 dòng: Cà phê sữa x2 = 58.000đ; Bạc xỉu x1 = 32.000đ; Croissant x1 = 35.000đ. Tổng 125.000đ. | Actual: Mở bàn B02, đơn #24 hiển thị 3 dòng món gồm Cà phê sữa x2, Bạc xỉu x1 và Croissant x1. Tổng tiền 125.000đ.<br>Giờ: 9:28<br>Ảnh: N01-11-B1.png<br>x PASS   ☐ FAIL   ☐ BLOCKED |
| B2 | Thao tác: Bấm dấu + tại Bạc xỉu trong giỏ đúng một lần.<br>Expected: Bạc xỉu đã lưu vẫn x1; thêm dòng Bạc xỉu gọi thêm x1; tổng 157.000đ. | Actual: Sau khi tăng Bạc xỉu thêm 1, hệ thống hiển thị dòng Bạc xỉu “Phần gọi thêm” với số lượng 1. Tổng tiền tăng lên 157.000đ.<br>Giờ: 9:30<br>Ảnh: N01-11-B2.png<br>x PASS   ☐ FAIL   ☐ BLOCKED |
| B3 | Thao tác: Bấm dấu − tại Croissant trong giỏ đúng một lần.<br>Expected: Croissant biến mất khỏi phần đang chỉnh; tổng 122.000đ. | Actual: Sau khi giảm Croissant từ 1 xuống 0, món Croissant biến mất khỏi giỏ hàng. Tổng tiền giảm xuống 122.000đ.<br>Giờ: 9:31<br>Ảnh: N01-11-B3.png<br>x PASS   ☐ FAIL   ☐ BLOCKED |
| B4 | Thao tác: Nhấn Đóng; chụp hộp xác nhận; chọn bỏ phần chưa gửi; mở lại B02.<br>Expected: Đơn #24 vẫn đủ 3 dòng ban đầu, không còn Bạc xỉu gọi thêm; tổng 125.000đ. Ghi đúng nhãn hộp thoại. | Actual:  Khi nhấn Đóng, hệ thống hiển thị hộp thoại “Bỏ đơn chưa gửi?” với hai nút “Tiếp tục chỉnh sửa” và “Bỏ đơn”. Sau khi chọn “Bỏ đơn”, tổng tiền trở về 125.000đ.<br>Giờ ghi trong phiên gốc: 9:33<br>Ảnh: N01-11-B4-XacNhan.png / N01-11-B4-SauKhiMoLai.png<br>x PASS   ☐ FAIL   ☐ BLOCKED<br>Ảnh B4 liên kết dưới đây là ảnh hiện có sau khi người thực hiện xác nhận chạy tay lại. Chưa có giờ chạy lại được cung cấp; không gán mốc giờ phiên gốc cho ảnh mới. |

Nhận xét CX-03: Hệ thống vẫn sử dụng nhãn “Bỏ đơn” trong hộp thoại xác nhận. Nhãn này có thể gây hiểu nhầm là hủy toàn bộ đơn hàng thay vì chỉ bỏ các thay đổi chưa gửi. Lỗi CX-03 vẫn còn tồn tại.

### Ảnh đối chiếu

![N01-11 B1 — đơn ban đầu](N01-11/N01-11-B1.png)

![N01-11 B2 — tăng Bạc xỉu](N01-11/N01-11-B2.png)

![N01-11 B3 — giảm Croissant](N01-11/N01-11-B3.png)

![N01-11 B4 — hộp xác nhận trong ảnh phiên gốc](N01-11/N01-11-B4-XacNhan.png)

![N01-11 B4 — ảnh bổ sung mở lại B02 đủ 3 dòng đã lưu và tổng 125.000đ](N01-11/N01-11-B4-SauKhiMoLai.png)

## N01-12  Nhập tiền khách đưa

Bắt đầu: 9:34    Kết thúc: 9:47     Tổng thời gian: 13p

| Bước | Thao tác và kết quả mong đợi | Kết quả ghi trong biên bản và ảnh bổ sung |
| --- | --- | --- |
| B1 | Thao tác: Mở Thanh toán của đơn B02 #24.<br>Expected: Tiền khách đưa mặc định 125.000đ, trả lại 0đ. | Actual: Màn hình thanh toán hiển thị đúng đơn #24, tiền khách đưa mặc định 125.000đ, trả lại 0đ. <br>Giờ: 9:34<br>Ảnh: N01-12-B1.png<br>x PASS   ☐ FAIL   ☐ BLOCKED |
| B2 | Thao tác: Nhấn nút Xóa một số đúng một lần.<br>Expected: Tiền khách đưa 12.500đ; Hoàn tất thanh toán bị khóa. | Actual: Nhấn xóa một số, tiền khách đưa còn 12.500đ, báo thiếu 112.500đ và khóa nút Hoàn tất. <br>Giờ: 9:37<br>Ảnh: N01-12-B2.png<br>x PASS   ☐ FAIL   ☐ BLOCKED |
| B3 | Thao tác: Nhấn phím 00 trên bàn phím số.<br>Expected: Tiền khách đưa 1.250.000đ; trả lại 1.125.000đ. | Actual: Nhấn phím 00, tiền khách đưa tăng lên 1.250.000đ, trả lại 1.125.000đ. <br>Giờ: 9:39<br>Ảnh: N01-12-B3.png<br>x PASS   ☐ FAIL   ☐ BLOCKED |
| B4 | Thao tác: Nhấn phím 9 bốn lần liên tiếp.<br>Expected: Giới hạn tối đa 9 chữ số; giá trị 125.000.099đ. | Actual:  Ô nhập hiển thị 125.000.099đ, đạt giới hạn 9 chữ số. Giờ ghi trong phiên gốc: 9:41<br>Ảnh: N01-12-B4.png<br>x PASS   ☐ FAIL   ☐ BLOCKED<br>Ảnh B4 liên kết dưới đây là ảnh hiện có sau khi người thực hiện xác nhận chạy tay lại. Chưa có giờ chạy lại được cung cấp; không gán mốc giờ phiên gốc cho ảnh mới. |
| B5 | Thao tác: Chọn hết ô tiền bằng Ctrl+A, gõ 12a5b.<br>Expected: Chỉ nhận 125đ; Hoàn tất bị khóa. Ghi tình trạng Đúng tiền, viền ô và nút x. | Actual:  Nhập 12a5b, hệ thống chỉ nhận 125đ, báo thiếu 124.875đ và khóa nút Hoàn tất. Các nút tiền nhanh bị ẩn. <br>Giờ: 9:43<br>Ảnh: N01-12-B5.png<br>x PASS   ☐ FAIL   ☐ BLOCKED |
| B6 | Thao tác: Nhập lại 200000; bấm lần lượt Đúng tiền, +50k, 500k.<br>Expected: Nhận lần lượt 125.000đ, 175.000đ, 500.000đ. | Actual: Nhấn Đúng tiền, +50k và 500k, số tiền lần lượt là 125.000đ, 175.000đ và 500.000đ. <br>Giờ: 9:45<br>Ảnh: N01-12-B6-DungTien.png / N01-12-B6-Cong50k.png / N01-12-B6-500k.png<br>x PASS   ☐ FAIL   ☐ BLOCKED |
| B7 | Thao tác: Đóng thanh toán bằng X, không bấm Hoàn tất; mở lại B02.<br>Expected: Đơn #24 vẫn chưa thanh toán, 3 dòng món, tổng 125.000đ. | Actual: Đóng thanh toán bằng X, mở lại B02, đơn #24 vẫn chưa thanh toán, giữ nguyên 3 dòng món và tổng 125.000đ. Giờ: 9:47<br>Ảnh: N01-12-SauKhiDong.png<br>x PASS   ☐ FAIL   ☐ BLOCKED |

Nhận xét CX-02: Khi tiền khách đưa nhỏ hơn tổng hóa đơn, hệ thống ẩn các nút nhập tiền nhanh, bao gồm nút “Đúng tiền”. Điều này gây bất tiện khi thu ngân muốn điều chỉnh nhanh số tiền. Chức năng khóa thanh toán vẫn hoạt động đúng, nhưng CX-02 chưa được khắc phục hoàn toàn.

### Ảnh đối chiếu

<br>

![N01-12 B1 — tiền mặc định](N01-12/N01-12-B1.png)

![N01-12 B2 — xóa một số](N01-12/N01-12-B2.png)

![N01-12 B3 — 1.250.000đ](N01-12/N01-12-B3.png)

![N01-12 B4 — ảnh bổ sung tiền khách đưa 125.000.099đ](N01-12/N01-12-B4.png)

![N01-12 B5 — lọc ký tự](N01-12/N01-12-B5.png)

![N01-12 B6 — nhập lại 200000](N01-12/N01-12-B6-200000.png)

![N01-12 B6 — Đúng tiền](N01-12/N01-12-B6-DungTien.png)

![N01-12 B6 — cộng 50k](N01-12/N01-12-B6-Cong50k.png)

![N01-12 B6 — 500k](N01-12/N01-12-B6-500k.png)

![N01-12 B7 — mở lại đơn sau đóng thanh toán](N01-12/N01-12-SauKhiDong.png)

## Tổng hợp ghi trong biên bản gốc

| Ca | Số bước PASS ghi trong biên bản gốc | FAIL / BLOCKED | Số ảnh |
| --- | --- | --- | --- |
| N01-11 | 4/ 4 | 0 / 0 | 5 |
| N01-12 | 7 / 7 | 0 / 0 | 10 |
| Tổng | 11 / 11 | 0 / 0 | 15 |

Kết luận sau khi chạy đủ hai ca: 

Theo biên bản gốc, phiên kiểm thử ngày 01/12/2026 kéo dài 19 phút và ghi 11/11 bước PASS. Sau rà soát, 9 bước giữ kết quả ghi trong biên bản; hai B4 trước đây thiếu minh chứng nay có ảnh phù hợp kết quả mong đợi theo lượt chạy tay lại được người thực hiện xác nhận. Không diễn giải thành vừa chạy lại đủ 11 bước trong cùng một phiên mới. CX-02 và CX-03 vẫn là các nhận xét lịch sử cần theo dõi riêng.

