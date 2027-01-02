# In giả lập phiếu gửi bếp khổ 80 mm bằng PDFCreator

Hai phiếu của bàn **B04** cho thấy cách POS Cafe in tên món dài, kích cỡ, ghi chú và số lượng. Phiếu **#1** có 4 dòng món, tổng 16 ly. Phiếu **#2** có 6 dòng món, tổng 7 ly.

## 1. Thông tin lượt thử

| Thông tin | Giá trị |
| --- | --- |
| Người thử | Võ Văn Ngọc · 24TX610002 · [24tx610002-VoVanNgoc](https://github.com/24tx610002-VoVanNgoc) |
| Ngày và giờ trên phiếu | 02/01/2027, từ 16:02 đến 16:03 |
| Ứng dụng bán hàng | POS Cafe, phục vụ tại bàn B04 |
| Máy in ảo | PDFCreator 6.3.1 trên Windows |
| Bộ cài | `PDFCreator-6_3_1-Setup` |
| Kết quả lưu lại | Hai ảnh cấu hình PNG và hai ảnh phiếu gửi bếp JPG |

## 2. Cấu hình in

1. Mở **Print Server Properties → Forms**. Chọn **Create a new form** nếu chưa có mẫu `POS-80mm`.
2. Đặt tên mẫu là `POS-80mm`, chọn **Metric**, nhập chiều rộng **8,00 cm** và chiều cao **20,00 cm**. Đặt cả bốn lề bằng **0,00 cm**, rồi chọn **Save Form**.
3. Mở **PDFCreator Advanced Options**. Chọn khổ `POS-80mm`, số bản in **1**, chất lượng **600 dpi** và tỷ lệ **100%**. Chọn **OK** để lưu.

| Ảnh 1 · [Cấu hình giấy](cau%20hinh%20giay.png) | Ảnh 2 · [Cấu hình PDFCreator](cau%20hinh%20in.png) |
| --- | --- |
| ![Mẫu POS-80mm rộng 8 cm, cao 20 cm, bốn lề bằng 0](cau%20hinh%20giay.png) | ![PDFCreator chọn POS-80mm, một bản, 600 dpi và tỷ lệ 100%](cau%20hinh%20in.png) |
| Windows đã lưu mẫu giấy 80 × 200 mm. Cả bốn ô lề đều hiển thị 0,00 cm. | Máy in ảo dùng đúng mẫu giấy. Mục **Scaling** hiển thị 100% và **Print Quality** hiển thị 600 dpi. |

## 3. Cách tạo lại hai phiếu

Các bước dưới đây dùng để tái hiện nội dung trong ảnh trên quán thử. **#1 và #2 là số đơn trên phiếu gốc.** Khi thử lại, POS Cafe có thể cấp số đơn khác.

### Phiếu #1 · Bàn B04 · 16:02

| Món | Kích cỡ | Ghi chú | Số ly |
| --- | --- | --- | ---: |
| Bạc xỉu | M | không đường | 1 |
| Cà phê sữa | M | — | 2 |
| Trà sữa trân châu đường đen kem cheese | — | — | 9 |
| Latte | — | — | 4 |

1. Vào **Sơ đồ bàn**, chọn bàn **B04** đang trống để mở đơn tại bàn.
2. Thêm lần lượt các món trong bảng. Với món có kích cỡ, chọn size rồi nhấn **Thêm vào đơn**. Dùng nút **+** để tăng số lượng.
3. Ở dòng **Bạc xỉu**, chọn **Ghi chú** và nhập `không đường`. Kiểm tra giỏ có **4 dòng món, 16 ly**.
4. Chọn **In/Gửi đơn**. Khi cửa sổ **Phiếu gửi bếp** hiện ra, kiểm tra bàn B04, ghi chú và số lượng, rồi chọn **In**.
5. Chọn máy in **PDFCreator** với cấu hình ở mục 2, xác nhận in và lưu kết quả. Ảnh đối chiếu của lượt này là [POS Cafe.jpg](kq/POS%20Cafe.jpg).

### Phiếu #2 · Bàn B04 · 16:03

| Món | Kích cỡ | Số ly |
| --- | --- | ---: |
| Trà sữa trân châu đường đen kem cheese | — | 1 |
| Bạc xỉu | M | 1 |
| Bạc xỉu | L | 1 |
| Cà phê sữa | M | 1 |
| Cà phê sữa | L | 1 |
| Latte | — | 2 |

1. Bắt đầu lượt mới khi **B04 đã trống**. Chọn lại B04 trong **Sơ đồ bàn**. Nếu đơn trước vẫn mở, chọn B04 sẽ mở lại đơn đó. Ảnh không cho biết cách xử lý đơn #1 giữa hai lượt.
2. Thêm các món theo bảng. Với **Bạc xỉu** và **Cà phê sữa**, thêm size M và size L riêng để mỗi size có một dòng. Tăng số lượng Latte lên 2.
3. Kiểm tra giỏ có **6 dòng món, 7 ly**.
4. Chọn **In/Gửi đơn** rồi nhấn **In** trong cửa sổ **Phiếu gửi bếp**. Chọn **PDFCreator**, giữ nguyên cấu hình ở mục 2 và lưu kết quả riêng cho đơn thứ hai. Ảnh đối chiếu là [POS Cafe1.jpg](kq/POS%20Cafe1.jpg).

Dấu **—** trong bảng nghĩa là phiếu không hiển thị thông tin ở cột đó.

## 4. Đối chiếu ảnh kết quả

| Ảnh 3 · [Phiếu #1 lúc 16:02](kq/POS%20Cafe.jpg) | Ảnh 4 · [Phiếu #2 lúc 16:03](kq/POS%20Cafe1.jpg) |
| --- | --- |
| ![Phiếu gửi bếp đơn số 1, bàn B04, bốn dòng món và ghi chú không đường](kq/POS%20Cafe.jpg) | ![Phiếu gửi bếp đơn số 2, bàn B04, sáu dòng món tách riêng size M và L](kq/POS%20Cafe1.jpg) |
| Bạc xỉu có dòng **Size M · không đường**. Tên trà sữa xuống hai dòng và số lượng **×9** nằm bên phải. | Bạc xỉu và Cà phê sữa đều tách thành hai dòng theo **Size M** và **Size L**. Dòng cuối là Latte **×2**. |

**Kết quả.** Cả hai ảnh đều đọc được số đơn, bàn, thời gian và số lượng từng món. Tên trà sữa dài tự xuống dòng, không đè lên cột **SL**. Phần cuối của cả hai phiếu đều hiện “Phiếu gửi bếp — báo chế biến”.

**Giới hạn.** Lượt thử chỉ kiểm tra bản in giả lập. Chưa kiểm tra độ nét và lề trên máy in nhiệt thực tế. Ảnh không hiển thị phiên bản POS Cafe, nên chưa xác định được nhánh, commit và kết quả CI của bản đã dùng để in.

**Nguồn đối chiếu thao tác.** Trên `main` tại `59168f2`, xem [cách mở đơn tại bàn](https://github.com/nguyentronglinh045/pos-cafe/blob/59168f247d45af7e95e4697575e1c5facec35371/src/app/shell/FloorWorkspace.tsx#L71-L79), [cách tạo phiếu sau khi gửi đơn](https://github.com/nguyentronglinh045/pos-cafe/blob/59168f247d45af7e95e4697575e1c5facec35371/src/app/drawers/pos/OrderDrawer.tsx#L145-L179) và [nút In trên cửa sổ xem trước](https://github.com/nguyentronglinh045/pos-cafe/blob/59168f247d45af7e95e4697575e1c5facec35371/src/app/components/ReceiptPreview.tsx#L358-L366).
