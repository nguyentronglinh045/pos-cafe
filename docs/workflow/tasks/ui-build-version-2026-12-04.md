# Nhãn phiên bản trên màn vào POS

Ngày 04/12/2026, Linh yêu cầu hiển thị mã commit trên web dưới dạng phiên bản và duyệt thực hiện phương án dùng mã ngắn ở chân màn hình đăng nhập. Người dùng có thể đọc mã khi cần đối chiếu bản đang chạy. Bản cập nhật làm trên nhánh `feat/ui-build-version-20261204` từ `main@e5a2769`.

Màn chào trước khi ghép quán và màn nhập PIN sau khi ghép dùng chung nhãn **Phiên bản 0.1.0 · abc1234**. Số phiên bản lấy từ `package.json`. Trình build rút gọn SHA hợp lệ do Vercel cung cấp và đưa riêng bảy ký tự đầu vào Vite. Build thiếu SHA chỉ hiện số phiên bản. Cơ chế duyệt phát hành và các môi trường Vercel tiếp tục theo quy trình hiện có.

## Tiêu chí kiểm chứng

- Người chưa ghép và người đã ghép đều đọc được nhãn trên màn bắt đầu của mình.
- Bản Vercel lấy mã duy nhất từ SHA hệ thống. SHA hợp lệ cho ra mã ngắn tương ứng. SHA thiếu hoặc sai định dạng cho ra nhãn chỉ có số phiên bản.
- Đo giao diện trên desktop và điện thoại ngang, gồm kích thước 568 × 320 CSS px.

## Trạng thái

Đã triển khai trên nhánh cục bộ tại `38b3558`. Bản demo Vercel hiện dùng mốc phát hành trước khi thêm nhãn.

Build cục bộ với SHA mẫu đạt. Kiểm trên Chromium xác nhận **Phiên bản 0.1.0 · abc1234** ở cả hai màn tại 1440 × 900 và 568 × 320. Ở 568 × 320, người dùng cuộn dọc để tới chân màn. Không phát sinh cuộn ngang. Vitest đạt 11 ca, kiểm thử trình build đạt 32 ca, UI audit tự kiểm đạt và ghi 0 phát hiện trong 12 cặp màn và kích thước. Các phép kiểm dùng dữ liệu mock.

Kịch bản demo 14 bước của Playwright đạt. Hai phép kiểm chính sách chạy trên commit cục bộ đều đạt, gồm đối chiếu SHA-256 của toàn bộ tập tệp được ghim.
