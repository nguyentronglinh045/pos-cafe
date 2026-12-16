# Khai báo sử dụng AI — Võ Văn Ngọc — Tuần 05

### AI-T05-NGOC-01 — Chạy bộ 8 kịch bản N01 (bản r03, 44 bước) trên bản demo mock và đối chiếu kết quả

**Yêu cầu đã giao**

Ngọc giao Claude Code đọc kịch bản `N01 r02` gốc từ commit `e6b78a0`, đối chiếu mã băm thư mục mã nguồn chạy thử với nhánh `main` (`052a7d1`), giữ nguyên bản `r02` gốc không sửa trong `N01/goc-r02/`, viết script Playwright chạy tự động toàn bộ 8 ca / 44 bước ở kích thước 1366×768 trên bản demo dữ liệu giả, sửa bước chuẩn bị dữ liệu cho ca `N01-02` khi lượt chạy đầu thiếu nhóm tùy chọn bắt buộc và cập nhật kết quả thực tế sang bản `N01 r03`. Sau lượt chạy tự động ngày 03/11/2026, Ngọc tự xem đủ 45 ảnh, trực tiếp chạy tay kiểm chứng lại `N01-01` và `N01-05`, đồng thời gửi câu hỏi `Q-N01-7`, `Q-N01-8` cho Linh đối với các bước ứng dụng hoạt động khác kịch bản.

**AI đã làm**

Claude Code đối chiếu mã băm toàn bộ `src/` khớp `main` (`052a7d1`), viết `chay-demo-2026-11-03/script/run-n01.mjs`, sinh 45 ảnh PNG đặt theo từng ca/bước kèm `ket-qua-lan-1.json` và `ket-qua-N01-02-lan-2.json`, cập nhật `N01/N01-kich-ban.md` lên bản `r03` (44 bước: 41 ĐÚNG, 2 LỖI khác kịch bản, 1 CHƯA KẾT LUẬN, 0 CHƯA CHẠY) và tổng hợp `README.md` tuần 5. [Commit `eedc79b`](https://github.com/nguyentronglinh045/pos-cafe/commit/eedc79b914d3b0aa6b5a7c17787239010c0d5462)
