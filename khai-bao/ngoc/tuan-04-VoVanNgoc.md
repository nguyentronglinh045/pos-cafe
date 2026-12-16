# Khai báo sử dụng AI — Võ Văn Ngọc — Tuần 04

### AI-T04-NGOC-01 — Soạn nháp và chuẩn hóa bộ 8 kịch bản kiểm thử hồi quy N01 (r01 sang r02) từ đặc tả S01–S09

**Yêu cầu đã giao**

Ngọc giao Claude Code soạn nháp bộ 8 kịch bản kiểm thử hồi quy `N01-01` đến `N01-08` từ các nguồn đặc tả `S01`–`S09` tại nhánh `docs` (`9fbd686`) cho 4 luồng POS (sơ đồ bàn, gọi món, thanh toán, bán mang đi), bao phủ cả ca lỗi/biên và ca thiếu quyền, mỗi kết quả mong đợi dẫn tới dòng nguồn `Sxx/Lnnn`. Sau khi tự mở từng dòng nguồn đối chiếu (21:08–21:36 tối 29/10/2026) và trao đổi góp ý `L04` với Lâm, Ngọc yêu cầu bỏ hai kết quả mong đợi không có căn cứ nguồn ở `N01-03 B5` và `N01-05 B5`, đánh dấu chờ xác nhận với các bước chỉ dựa vào bảng lịch sử `B02` (`S06`), phân biệt ẩn nút khi thiếu quyền với khóa nút khi thiếu điều kiện nghiệp vụ và tổng hợp 6 câu hỏi `Q-N01-1`–`Q-N01-6` gửi Linh.

**AI đã làm**

Claude Code soạn bản nháp đầu `r01` kèm danh sách dòng nguồn và câu hỏi tự kiểm, sau đó ghi nhận các chỉnh sửa do Ngọc quyết định vào bản chính thức `N01/N01-kich-ban.md` (`r02`), lưu nguyên văn góp ý đầu vào tại `N01/dau-vao/` và tổng hợp 6 câu hỏi nghiệp vụ `Q-N01-1`–`Q-N01-6`. [Commit `e6b78a0`](https://github.com/nguyentronglinh045/pos-cafe/commit/e6b78a0952816d8d0a3cef7b67286fe7494effd0)

### AI-T04-NGOC-02 — Kiểm thử tự động 4 màn POS ở chế độ mock trên 13 kích thước màn hình

**Yêu cầu đã giao**

Ngọc giao Claude Code chạy ứng dụng POS Cafe ở chế độ dữ liệu giả (`mock`), điều khiển trình duyệt Chromium kiểm tra 4 màn hình POS theo 8 kịch bản `N01` và đo hiển thị trên 13 kích thước màn hình từ 1920×1080 xuống 568×320 (gồm cả màn dọc), chụp ảnh từng bước và lập biên bản tách biệt rõ khỏi tệp kịch bản `N01 r02`.

**AI đã làm**

Claude Code viết script kiểm thử trong `test-mock-2026-10-29/script/`, chụp 98 ảnh màn hình trên 13 kích thước và soạn biên bản trong `test-mock-2026-10-29/` ghi nhận 7/8 ca đạt (`N01-02` đạt một phần do dữ liệu mock không có nhóm tùy chọn bắt buộc) cùng 7 điểm giao diện `UI-01`–`UI-07` (nổi bật là tràn ngang ở 568×320 và 9 nút dưới 44px tại màn Bán mang đi). [Commit `e6b78a0`](https://github.com/nguyentronglinh045/pos-cafe/commit/e6b78a0952816d8d0a3cef7b67286fe7494effd0)
