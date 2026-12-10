# Khai báo sử dụng AI — Võ Văn Ngọc — Tuần 07

### AI-T07-NGOC-01 — Chuẩn bị phiếu chạy tay N01, đề xuất r05, câu hỏi gửi Linh và chạy mốc tự động 65 bước

**Yêu cầu đã giao**

Ngọc giao Claude Code chuẩn bị bộ hồ sơ hoàn thành phần tự kiểm còn lại của kịch bản N01 r04 trên bản mock commit `2e57649` của nhánh `main`, gồm phiếu chạy tay cho N01-11, N01-12 và màn Bán mang đi 568×320, đề xuất cập nhật r05, câu hỏi gửi Linh và một lượt chạy mốc hồi quy tự động 65 bước trước khi nhóm sửa CX-01 đến CX-04. Ngọc yêu cầu giữ trống các ô tự kiểm và giờ thao tác cho đến khi Ngọc tự chạy tay trên trình duyệt, đồng thời sửa lỗi script cũ ghi cứng nguồn `cd35439` sang nhận biến môi trường `N01_SOURCE` để ghi đúng `main 2e57649`.

**AI đã làm**

Claude Code tạo bộ tài liệu trong `ngoc-tuan-7/` gồm hướng dẫn tổng hợp, phiếu chạy tay, bản đề xuất r05 (bổ sung bước nhập lại `200000` ở N01-12 B6, ghi nhận khác biệt cách chấm nhãn **Bỏ đơn** giữa N01-03 B5 và N01-11 B4, hai liên kết hỏng của tuần 6), danh sách câu hỏi gửi Linh và hướng dẫn hồi quy. Claude Code cập nhật `ngoc-tuan-7/script/run-n01-r04.mjs`, chạy lượt mốc 65 bước đạt 61 ĐÚNG, 4 LỆCH (CX-01 đến CX-04), 0 LỖI và xuất 66 ảnh minh chứng. [PR #45](https://github.com/nguyentronglinh045/pos-cafe/pull/45) · [Hồ sơ tuần 7 của Ngọc](https://github.com/nguyentronglinh045/pos-cafe/tree/a9e308d7524ce1fb367fe54a67d6e4f131fb684a/ngoc-tuan-7)

### AI-T07-NGOC-02 — Kiểm tra UI tự động theo phiếu N01-11, N01-12 và màn Bán mang đi 568×320

**Yêu cầu đã giao**

Ngọc giao Codex chạy kiểm tra giao diện theo các bước trong phiếu chạy tay cho N01-11, N01-12 ở kích thước 1366×768 và màn Bán mang đi ở kích thước 568×320 trên bản demo mock tại `127.0.0.1:5175` (commit `2e57649`), chụp ảnh từng bước và đo kích thước hiển thị, mức cuộn màn hình. Khi công cụ điều khiển trình duyệt trực tiếp không kết nối được, Ngọc yêu cầu ghi rõ trong kết quả đây là lượt chạy Playwright tự động không thay thế lượt tự chạy tay, và báo cáo riêng hiện trạng CX-02, CX-03 cùng số đo cuộn.

**AI đã làm**

Codex viết `kiem-tra-theo-phieu.mjs` và `lap-bao-cao.mjs`, chạy 19/19 kiểm tra hành vi khớp phiếu trên commit `2e57649`, xuất `ket-qua.json`, `do-dac-mang-di.json` và 33 ảnh chụp màn hình. Báo cáo ghi rõ 9 nút cao 24–36,5px thấp hơn mốc tham khảo 44px cùng mức cuộn 72px ngang / 150px dọc trên màn Bán mang đi 568×320. [PR #45](https://github.com/nguyentronglinh045/pos-cafe/pull/45) · [Kết quả kiểm tra theo phiếu](https://github.com/nguyentronglinh045/pos-cafe/blob/a9e308d7524ce1fb367fe54a67d6e4f131fb684a/ngoc-tuan-7/ket%20qua%20chay%20tay/ket-qua.json)
