# Kết quả chạy tay Owner Create – 12/12/2026

Ngày 12/12/2026, Lâm trực tiếp thao tác trên **laptop Windows/Chrome** (Lượt 1, ~16:25–16:28) và **máy tính bảng Android/Chrome, cảm ứng** (Lượt 2, ~14:57–15:04). Môi trường: bản deploy Vercel [đã che: URL staging], app hiển thị phiên bản `0.1.0 · 6f17840`. Chi tiết thiết bị, môi trường xem `metadata.txt`.

Video gốc: `test_1.mp4` (laptop), `test_2.mp4` (tablet). Mốc thời gian ghi theo dạng `phút:giây` trong video, đều là xấp xỉ.

## Tóm tắt

| Hạng mục | Kết quả |
| --- | --- |
| Luồng gửi OTP qua email thật → tạo quán → lưu key → ghép → PIN → POS | **PASS** trên cả laptop và tablet cảm ứng |
| Nhập OTP sai đủ 6 số (A3) | **NOT RUN** – chỉ thử mã 5 số (lỗi định dạng) |
| Ghép bằng phiên trình duyệt độc lập (A7) | **NOT RUN** – đã ghép trong cùng tab |
| Lượt B – OTP hết hạn, gửi lại | **NOT RUN** |
| Mất phản hồi/retry, retry seed, F5, rời trang | **NOT RUN** |
| Nghiệp vụ POS sau khi vào (bán hàng, gửi bếp, nhân viên, phân quyền) | **PASS**, có 1 lỗi nhỏ (xem mục Phát hiện) |

Mục xác minh tay trong hồ sơ 01/12 **chưa chuyển hết sang DONE**: lượt này mới đóng phần luồng chính A1, A2, A4–A6, A8, A9 trên thiết bị cảm ứng thật.

## Lượt A – Từ gửi OTP đến đăng nhập POS

| Bước | Kết quả mong đợi | Kết quả thực tế | Lượt 1 (laptop) | Lượt 2 (tablet) | Minh chứng |
| --- | --- | --- | --- | --- | --- |
| A1 | Form tiếp cận được | Điền email, tên quán, địa chỉ, PIN 6 số, tick Khởi tạo dữ liệu mẫu. Tablet: bàn phím ảo mở, vẫn cuộn và chạm được nút Gửi mã. | PASS | PASS | L1-01, L2-01, L2-02; test_1 0:16–0:36, test_2 0:00–0:50 |
| A2 | Có thư OTP thật, bộ đếm Gửi lại | Màn Xác minh email hiện “Gửi lại sau 599/598 giây”, nút Gửi lại bị khóa. Thư “POS Cafe – Mã xác nhận” đến Gmail lúc 16:26 (L1) và VNPT Mail lúc 14:58 (L2), báo mã có hiệu lực 10 phút. | PASS | PASS | L2-03; test_1 0:40–0:48, test_2 0:54–1:10 |
| A3 | Mã sai 6 số → “Mã xác minh không đúng…” | L1 nhập 5 số → app báo “Mã xác minh phải gồm đúng 6 chữ số từ 0 đến 9.” (kiểm định dạng ở client, đạt). **Chưa** nhập mã sai đủ 6 số nên chưa thấy thông báo mã sai từ server. L2 nhập đúng ngay. | NOT RUN (chỉ kiểm định dạng: PASS) | NOT RUN | L1-02; test_1 0:52–1:02 |
| A4 | Tạo quán, hiện Store Key | Sau Xác nhận: “Trạng thái tạo quán – Đang kiểm tra” → “Đã tạo quán” và Store Key. L1 = Cửa hàng #0057, L2 = Cửa hàng #0056. | PASS | PASS | L1-03, L2-04; test_1 1:04–1:16, test_2 1:15–1:30 |
| A5 | Sao chép key, “Đã sao chép Store Key.” | Hiện “Đã sao chép Store Key.”; key dán ở bước ghép khớp và ghép thành công (gián tiếp xác nhận clipboard đủ). | PASS | PASS | test_1 ~1:16, test_2 ~1:30 |
| A6 | Sang Ghép thiết bị, ô key trống, chưa tự đăng nhập | Đúng. L1: Chrome gợi ý tự điền một Store Key cũ khác (xem Phát hiện 2). | PASS | PASS | L1-04, L2-05 |
| A7 | Ghép trong **phiên trình duyệt độc lập** | Hai lượt đều dán key ngay trong tab vừa tạo quán → ghép đúng quán, đến màn Chọn nhân viên. Tab mới mở sau đó dùng chung bộ nhớ trình duyệt, không phải phiên độc lập. | Ghép PASS / phiên độc lập NOT RUN | Ghép PASS / phiên độc lập NOT RUN | L2-06; test_1 1:20–1:30, test_2 1:36–1:46 |
| A8 | Chủ quán + PIN mở phiên | Chọn Chủ quán, nhập PIN, Mở khóa → vào POS; L2 hiện “Xin chào Chủ quán”. Tablet đã ở chế độ ngang, không có bước xoay. | PASS | PASS | test_1 1:30–1:40, test_2 1:46–1:50 |
| A9 | Gate dữ liệu mẫu, chỉ vào POS khi ready | Không thấy màn “Đang chuẩn bị / Chưa tạo xong dữ liệu mẫu”. POS có ngay dữ liệu mẫu: menu Cà phê sữa 29.000, Bạc xỉu 32.000, Latte 45.000; sơ đồ bàn B01–B04; nhân viên Thu ngân demo. **Seed thành công, nhánh retry không phát sinh.** | PASS | PASS | test_1 1:40–1:56, test_2 1:48–2:00 |

## Lượt B – OTP hết hạn thực tế, gửi lại

| Bước | Kết quả |
| --- | --- |
| B1 | Ghi nhận được bộ đếm 599/598 giây khi còn dương, nút Gửi lại bị khóa (thuộc Lượt A). |
| B2–B7 | **NOT RUN** – chưa chờ đủ 10 phút 30 giây, chưa nhập OTP cũ sau hết hạn, chưa bấm Gửi lại, chưa xác minh bằng mã thư mới. |

## Đối chiếu các nhánh smoke

| Nhánh smoke | Trạng thái |
| --- | --- |
| OTP sai → đúng, sao chép/lưu key, ghép phiên độc lập, PIN vào POS | Một phần: OTP đúng, key, ghép, PIN, POS PASS; OTP sai đủ 6 số và phiên độc lập NOT RUN |
| Mất phản hồi xác minh, retry cùng attempt | NOT RUN (chưa có cơ chế giữ/bỏ phản hồi) |
| Seed lỗi một lần → retry | NOT RUN (seed thành công ngay) |
| F5 sau Xác nhận | NOT RUN |
| Rời trang khi chưa rõ / kết quả failed / Bắt đầu lượt mới | NOT RUN |

## Kiểm thử thêm ngoài hướng dẫn

| Nội dung | Kết quả thực tế | KQ | Minh chứng |
| --- | --- | --- | --- |
| PIN sai (L1) | Chọn Thu ngân demo, nhập PIN sai → “PIN không đúng. Vui lòng thử lại.” | PASS | test_1 ~2:28 |
| Thêm nhân viên Thu ngân (L1) | Tạo “thu ngan 1”, vai trò Thu ngân, đặt PIN; đăng nhập thấy menu rút gọn (Sơ đồ bàn, Tra cứu thao tác, Bán mang đi, Lịch sử đơn) | PASS | L1-05, L1-06; test_1 2:30–3:00 |
| Bán mang đi (L2) | Cà phê sữa size M ×3 = 87.000 đ → Hoàn tất thanh toán → hóa đơn #1 | PASS | L2-07; test_2 ~2:00–2:10 |
| Gửi bếp tại bàn (L2) | B02: Cà phê sữa M ×1 → phiếu gửi bếp #2. B03: 3 món = 120.000 đ → phiếu gửi bếp #3. Sơ đồ bàn hiện B02 29K, B03 120K, 50% sử dụng | PASS | test_2 2:10–2:50 |
| Vai trò và quyền (L2) | Đổi vai trò Thu ngân/Quản lý/Phục vụ thì ô quyền thay đổi theo; tạo “Lamm” (Phục vụ, quyền tùy chỉnh), đặt PIN → “Đã tạo nhân viên” | PASS | L2-09; test_2 2:50–5:30 |
| Thanh toán tiền mặt (L2) | Đăng nhập Lamm, Bạc xỉu M ×3 = 96.000 đ. Nhập 96 → “Còn thiếu 95.904 đ”; nhập 100.000 → tiền trả lại 4.000 đ → hóa đơn #4 | PASS | L2-10; test_2 5:40–6:40 |

## Phát hiện

1. **Gửi đơn khi giỏ trống báo lỗi chung chung** (mức thấp). Ở Gọi món – Bàn B03, giỏ 0 món, nút In/Gửi đơn vẫn bấm được → “Đang gửi…” → thông báo đỏ “Thông báo thao tác: Dữ liệu thao tác không hợp lệ. Vui lòng tải lại và kiểm tra.” Đề xuất: khóa nút khi giỏ trống hoặc báo “Chưa có món trong đơn”. Minh chứng: L2-08, test_2 2:23–2:27.
2. **Chrome gợi ý tự điền Store Key cũ** ở ô Ghép thiết bị (L1). Người dùng có thể chọn nhầm key của quán khác. Đề xuất: đặt `autocomplete="off"` cho ô Store Key. Minh chứng: test_1 ~1:20.
3. Hóa đơn #4 ghi “Thu ngân: Lamm” dù Lamm có vai trò Phục vụ (được cấp quyền Thu tiền). Có thể đúng thiết kế (nhãn chỉ người thu tiền); nhóm xác nhận.
4. Commit đang chạy `6f17840` khác commit đối chiếu `f8470e6` trong hướng dẫn; cần nhóm xác nhận bản triển khai.

## Việc còn lại để đóng hồ sơ

- A3: nhập một mã sai đủ 6 số (khác mã thật) và chụp “Mã xác minh không đúng…”.
- A7: ghép trong cửa sổ ẩn danh hoặc trình duyệt khác.
- Lượt B: dùng email khác, chờ ≥ 10 phút 30 giây, nhập OTP cũ → mong đợi “Mã xác minh đã hết hạn…”, rồi Gửi lại và xác minh bằng mã thư mới.
- Nhóm xác nhận URL đã dùng là môi trường thử được phép, và nhờ người phụ trách dọn quán #0056, #0057.
- Ghi tên model máy tính bảng vào `metadata.txt`.

## Danh sách ảnh minh chứng (đã che dữ liệu nhạy cảm)

| File | Nội dung |
| --- | --- |
| L1-01_form-tao-quan_laptop.jpg | Form tạo quán, đã tick dữ liệu mẫu, đang gửi |
| L1-02_ma-5-so-bi-chan-dinh-dang.jpg | Lỗi định dạng mã 5 số, bộ đếm 581 giây |
| L1-03_da-tao-quan-store-key.jpg | Đã tạo quán, Store Key (đã che) |
| L1-04_ghep-thiet-bi.jpg | Dán key ở Ghép thiết bị |
| L1-05_them-nhan-vien-thu-ngan.jpg | Thêm “thu ngan 1”, quyền chi tiết |
| L1-06_dang-nhap-thu-ngan-1.jpg | Đăng nhập thu ngan 1 bằng PIN |
| L2-01_form-tao-quan_tablet.jpg | Form trên tablet với bàn phím ảo |
| L2-02_dang-gui-ma.jpg | Đã tick dữ liệu mẫu, đang gửi mã |
| L2-03_email-otp-da-che.jpg | Thư OTP thật trên VNPT Mail (đã che) |
| L2-04_dang-kiem-tra-tao-quan.jpg | Trạng thái tạo quán – Đang kiểm tra |
| L2-05_ghep-thiet-bi.jpg | Ghép thiết bị, đang ghép |
| L2-06_chon-nhan-vien-cua-hang-0056.jpg | Màn Chọn nhân viên quán #0056, phiên bản app |
| L2-07_thanh-toan-mang-di.jpg | Thanh toán đơn mang đi 87.000 đ |
| L2-08_loi-gui-don-gio-trong.jpg | Lỗi khi gửi đơn giỏ trống |
| L2-09_tao-nhan-vien-lamm-pin.jpg | Đặt PIN cho nhân viên Lamm |
| L2-10_hoa-don-4-nhan-vien-lamm.jpg | Hóa đơn #4 do Lamm thanh toán |
