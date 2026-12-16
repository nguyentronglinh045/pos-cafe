# Khai báo sử dụng AI — Trần Thị Lâm — Tuần 05

### AI-T05-LAM-01 — Chạy tự động hướng dẫn demo-runbook bước 1–11 ngày 03/11 và soạn nháp 20 góp ý HD-01 đến HD-20

**Yêu cầu đã giao**

Lâm giao Claude Code tìm tài liệu `docs/demo-runbook.md` (`9916522`) trên nhánh `docs`, viết script Playwright thực hiện tuần tự bước 1–11 ở luồng gọi món và thanh toán trên bản demo dữ liệu giả, chụp ảnh từng bước và liệt kê các chỗ thiếu bước, thuật ngữ khó hiểu hoặc tên nút lệch với màn hình thực tế. Khi lượt đầu dừng ở bước 5 do chưa chuyển danh mục món, script được sửa để chạy trọn vẹn; chiều 03/11 Lâm tự xem toàn bộ 23 ảnh và tự viết lại cả 20 đề xuất sửa hướng dẫn bằng lời của mình (`r02`).

**AI đã làm**

Claude Code viết `chay-demo-2026-11-03/script/run-huong-dan.mjs`, chạy tự động sinh 23 ảnh PNG theo mã bước cùng `ket-qua.json` và soạn nháp 20 góp ý `HD-01`–`HD-20`, bản nháp viết lại bước 4–11 cùng 4 câu hỏi `H-Q1`–`H-Q4` trong `thu-huong-dan/thu-huong-dan-r01.md`; bộ 20 góp ý đã được Lâm viết lại này sau đó được nhóm cập nhật vào runbook qua PR #20. [Commit `2e24c29`](https://github.com/nguyentronglinh045/pos-cafe/commit/2e24c29c2ec08797acbe2099a3b289190de69e6a) · [PR #20](https://github.com/nguyentronglinh045/pos-cafe/pull/20)

### AI-T05-LAM-02 — Chạy đối chiếu lại bước 4–11 ngày 06/11, truy vết sai khác giao diện và tổng hợp phiếu kiểm thử tuần 5

**Yêu cầu đã giao**

Ngày 06/11, kết hợp với lượt tự thao tác tay bước 4–11 của mình (14:20–14:49), Lâm giao Claude Code và phiên AI kiểm thử chạy đối chiếu lại trên bản demo khớp `main` (`052a7d1`), kiểm tra thêm ở màn 1920×1080 cùng các vai Quản lý/Thu ngân, loại bỏ lượt chạy thăm dò bị lỗi selector tự động hóa, truy vết mã nguồn giải thích con số doanh thu ở mục Món bán chạy và tổng hợp phiếu kiểm thử ngày 06/11 tách biệt rõ giờ Lâm làm tay với giờ AI chạy tự động.

**AI đã làm**

Claude Code đối chiếu mã băm 1.185/1.193 tệp với `main` (`052a7d1`), chạy lượt đối chiếu 14:29 (22 ảnh, script, `ket-qua.json`) và tra mã nguồn làm rõ dòng doanh thu Món bán chạy; phiên AI kiểm thử chạy lượt chính 14:39 (26 ảnh, 26 tệp chữ, `ket-qua.json`) và soạn `thu-huong-dan/kiem-thu-2026-11-06.md`, `noi-dung-gui-linh-2026-11-06.md` cùng `README.md`. [Commit `2e24c29`](https://github.com/nguyentronglinh045/pos-cafe/commit/2e24c29c2ec08797acbe2099a3b289190de69e6a)
