# Nhãn phiên bản trên màn vào POS

Ngày 04/12/2026, Linh yêu cầu hiển thị mã commit trên web dưới dạng phiên bản và duyệt thực hiện phương án dùng mã ngắn ở chân màn hình đăng nhập. Người dùng có thể đọc mã khi cần đối chiếu bản đang chạy. Bản cập nhật làm trên nhánh `feat/ui-build-version-20261204` từ `main@e5a2769`.

Màn chào trước khi ghép quán và màn nhập PIN sau khi ghép dùng chung nhãn **Phiên bản 0.1.0 · abc1234**. Số phiên bản lấy từ `package.json`. Trình build rút gọn SHA hợp lệ do Vercel cung cấp và đưa riêng bảy ký tự đầu vào Vite. Build thiếu SHA chỉ hiện số phiên bản. Cơ chế duyệt phát hành và các môi trường Vercel tiếp tục theo quy trình hiện có.

## Tiêu chí kiểm chứng

- Người chưa ghép và người đã ghép đều đọc được nhãn trên màn bắt đầu của mình.
- Bản Vercel lấy mã duy nhất từ SHA hệ thống. SHA hợp lệ cho ra mã ngắn tương ứng. SHA thiếu hoặc sai định dạng cho ra nhãn chỉ có số phiên bản.
- Đo giao diện trên desktop và điện thoại ngang, gồm kích thước 568 × 320 CSS px.

## Trạng thái

Bản triển khai `38b3558` đã qua CI và merge vào `main@29852a5`. Nhánh tính năng đã xóa trên GitHub và trên máy sau khi xác nhận commit có trong `main`. [PR #72](https://github.com/nguyentronglinh045/pos-cafe/pull/72) · [CI của PR](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/47264140470) · [CI push main](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/47266098537)

Build cục bộ với SHA mẫu đạt. Kiểm trên Chromium xác nhận **Phiên bản 0.1.0 · abc1234** ở cả hai màn tại 1440 × 900 và 568 × 320. Ở 568 × 320, người dùng cuộn dọc để tới chân màn. Không phát sinh cuộn ngang. Vitest đạt 11 ca, kiểm thử trình build đạt 32 ca, UI audit tự kiểm đạt và ghi 0 phát hiện trong 12 cặp màn và kích thước. Các phép kiểm dùng dữ liệu mock.

Kịch bản demo 14 bước của Playwright đạt. Hai phép kiểm chính sách chạy trên commit cục bộ đều đạt, gồm đối chiếu SHA-256 của toàn bộ tập tệp được ghim.

## Phát hành demo Vercel ngày 04/12/2026

Linh ủy quyền cho Codex duyệt Production. Codex duyệt thay qua GitHub CLI đã đăng nhập tài khoản `nguyentronglinh045`, sau khi tiền kiểm xác nhận đúng `main@29852a5` và CI push đã đạt. Vercel báo `READY` cho `dpl_J9ywc8DJRDUgUMFga73WEV9EEkk4` và xác nhận domain demo phục vụ đúng commit với Supabase staging. [Workflow phát hành](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/47268138656)

Trang công khai và bundle `/assets/index-CSo4PwI8.js` trả HTTP 200. Chrome profile `nguyentronglinh045` mở màn chào và đọc đúng nhãn **Phiên bản 0.1.0 · 29852a5**. Màn nhập PIN được kiểm với build cục bộ ở trên. [POS Cafe](https://pos-cafe-azure.vercel.app/)
