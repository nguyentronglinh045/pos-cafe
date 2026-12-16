# Khai báo sử dụng AI — Võ Văn Ngọc — Tuần 06

### AI-T06-NGOC-01 — Mở rộng kịch bản N01 lên r04 (13 ca / 65 bước), chạy kiểm tra giao diện hai lớp trên 5 kích thước màn hình và lập phiếu GD-01 đến GD-05

**Yêu cầu đã giao**

Ngọc giao Claude Code cập nhật kết quả mong đợi của bộ kịch bản `N01` theo câu trả lời nghiệp vụ ngày 08/11/2026 (`docs` `e8a1810`), bổ sung 5 ca mới thành bản `N01 r04` (13 ca, 65 bước), chạy tự động toàn bộ 65 bước trên bản demo mock khớp `main` (`cd35439`) và kiểm tra giao diện hai lớp (`ui-audit` trên bản clone sạch ở thư mục tạm qua `ui-audit-chrome/` và script đo theo ngưỡng đặc tả trên 5 kích thước từ 568×320 đến 1920×1080). Khi lượt đo đầu báo nhầm hai vị trí bị che do công thức đo, script được sửa để chạy lại; đồng thời hồ sơ ghi rõ phần do Claude Code thực hiện và giữ trống 5 ô checklist tự kiểm chờ Ngọc hoàn tất.

**AI đã làm**

Claude Code đối chiếu mã băm 698 tệp khớp `main` (`cd35439`), cập nhật `ngoc-tuan-6/N01/N01-kich-ban.md` lên bản `r04` (13 ca / 65 bước: 61 ĐÚNG, 4 LỆCH chờ sửa `CX-01`–`CX-04`, 0 lỗi mới) kèm 66 ảnh N01, chạy `ui-audit` (48/48 cặp, 0 lỗi) và script đo 9 trạng thái × 5 kích thước màn hình sinh 45 ảnh giao diện, rồi lập `ngoc-tuan-6/loi-giao-dien.md` (`GD-01`–`GD-05`, câu hỏi `Q-GD-1`–`Q-GD-3`) và `ngoc-tuan-6/README.md`. [Commit `8f37f16`](https://github.com/nguyentronglinh045/pos-cafe/commit/8f37f16de7a48893dad709d569a3b7fdc6bb2159)

### AI-T06-NGOC-02 — Rà soát độc lập 111 ảnh minh chứng với 6 nguồn gốc và chạy lại Playwright kiểm thao tác cho N01-11, N01-12, màn Mang đi 568×320

**Yêu cầu đã giao**

Ngày 14/11/2026, Ngọc giao Codex đối chiếu 6 tài liệu nguồn gốc với toàn bộ 66 ảnh `N01` và 45 ảnh giao diện của đợt chạy ngày 12/11 trước khi nộp, đồng thời chạy lại Playwright với `animations: 'disabled'` để tránh ảnh chụp dở hiệu ứng cho `N01-11`, `N01-12` và kiểm tra cuộn bấm thực tế ở màn Đơn mang đi 568×320. Ngọc yêu cầu giữ nguyên các tệp JSON gốc ngày 12/11, không đính kèm tệp `.zip` trace nặng lên Git và giữ nguyên các ô tự kiểm cá nhân ở trạng thái chưa đánh dấu.

**AI đã làm**

Codex kiểm tra toàn bộ 111 ảnh minh chứng với 6 nguồn gốc, lập biên bản `ngoc-tuan-6/kiem-tra-2026-11-14/kiem-tra-truoc-khi-nop.md` (làm rõ `N01-11 B4` đúng hành vi nhưng lệch nhãn `CX-03` và `N01-12 B6` cần nhập lại `200000` trước khi bấm nút nhanh), chạy lại Playwright sinh 36 ảnh mới trong `ngoc-tuan-6/chay-lai-r02/` xác nhận các nút ở màn Mang đi 568×320 vẫn cuộn tới và bấm thật được (dù còn 9 nút dưới 44px) và cập nhật ghi chú vào `ngoc-tuan-6/README.md`. [Commit `8f37f16`](https://github.com/nguyentronglinh045/pos-cafe/commit/8f37f16de7a48893dad709d569a3b7fdc6bb2159)
