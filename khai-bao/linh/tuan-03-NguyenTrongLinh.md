# Khai báo sử dụng AI — Nguyễn Trọng Linh — Tuần 03

Tuần 03: 19–25/10/2026. Bản khai bổ sung, soạn ngày 25/12/2026 từ lịch sử trao đổi với AI, hồ sơ trên nhánh `docs` và lịch sử commit.

Công cụ sử dụng: Codex.

### AI-T03-LINH-01 — Quy trình làm lại giao diện từ Google Stitch và bộ đo giao diện

**Yêu cầu đã giao**

Linh muốn dùng thiết kế từ Google Stitch cho các màn hình đang có, chốt bảng màu và phông Be Vietnam Pro, yêu cầu có công cụ đo chạy được và hỗ trợ màn hình từ 568×320. Linh yêu cầu đặt hướng dẫn cạnh mã nguồn trên `main`, đặc tả đặt trên `docs`.

**AI đã làm**

Codex dựng thư mục `ui-remake/` gồm bộ màu, mẫu và công cụ đo điểm ảnh, phông, màu, kèm 76 ca kiểm và 11 mẫu đối chứng. Codex đưa bộ đo giao diện `ui-audit` vào `main` và nối vào CI. Lượt đo đầu chỉ ra 6 nhóm lỗi giao diện có sẵn, được ghi lại để xử lý riêng. [PR #7](https://github.com/nguyentronglinh045/pos-cafe/pull/7) · [PR #8](https://github.com/nguyentronglinh045/pos-cafe/pull/8) · [PR #9](https://github.com/nguyentronglinh045/pos-cafe/pull/9) · [PR #10](https://github.com/nguyentronglinh045/pos-cafe/pull/10) · [Hồ sơ quy trình](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/implementation-log/stitch-ui-workflow-2026-10-19.md)

### AI-T03-LINH-02 — Đưa mô hình phân quyền vào `main` và dựng Supabase staging

**Yêu cầu đã giao**

Linh yêu cầu tìm nguyên nhân phần kiểm phân quyền chạy lâu và lỗi lặp lại, đề xuất dùng một dự án Supabase riêng để thử, đặt giới hạn thời gian và điểm dừng. Linh tự tạo dự án và mật khẩu. Linh ưu tiên web chạy được với staging và kiểm theo ca kiểm thử, sau đó quyết định hợp nhất vào `main` khi bộ kiểm backend đầy đủ chưa đạt.

**AI đã làm**

Codex rà các lượt chạy và kết luận phần lớn thời gian mất ở vòng lặp sửa công cụ kiểm thử. Codex dựng lược đồ, hàm và chính sách truy cập trên staging, rồi kiểm tạo quán, nhân viên, chặn quyền thu ngân, cô lập hai quán, thu hồi phiên, đơn mang đi và hai Edge Function ảnh món. Codex sửa cấu hình CORS, dữ liệu ảnh thử và giới hạn dung lượng biên nhận.

Trước hợp nhất, CI đạt 18/18 bước. Bộ kiểm backend đầy đủ trên môi trường riêng vẫn không đạt và một số phần chưa chạy. Codex ghi rõ các phần này trong hồ sơ. PR #6 được hợp nhất theo quyết định của Linh, chưa triển khai và chưa bật phân quyền trên cơ sở dữ liệu thật. CI sau hợp nhất lỗi một ca giao diện thanh toán ở màn hình ngang và khi đó chưa xác định được nguyên nhân. [PR #6](https://github.com/nguyentronglinh045/pos-cafe/pull/6) · [Hồ sơ staging](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/workflow/tasks/permission-backend-web-release-2026-10-23.md)

### AI-T03-LINH-03 — Tích hợp giao diện sơ đồ bàn, gọi món và thanh toán của nhóm

**Yêu cầu đã giao**

Linh giao tích hợp phần B01, B02 của Ngọc và B03 của Lâm theo thứ tự, cho sửa bộ đo khi báo nhầm, không đổi mốc so sánh hoặc ngưỡng để lấy kết quả đạt.

**AI đã làm**

Giao diện gốc do Ngọc và Lâm thực hiện. Codex ghép lại phần kiểm quyền và xử lý phản hồi, sửa tiêu điểm ở màn hóa đơn, tên nút Quay lại và thông báo che nút. Sau tích hợp, 1.201 ca unit, 26 ca trình duyệt của B03, 52 ca của B01 và B02, 44 ca smoke đạt; bộ đo đạt 48/48 và không có lỗi. [PR #11](https://github.com/nguyentronglinh045/pos-cafe/pull/11) · [PR #12](https://github.com/nguyentronglinh045/pos-cafe/pull/12) · [PR #13](https://github.com/nguyentronglinh045/pos-cafe/pull/13) · [PR #14](https://github.com/nguyentronglinh045/pos-cafe/pull/14) · [Hồ sơ tích hợp](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/implementation-log/ui-main-docs-integration-review-2026-10-25.md)

### AI-T03-LINH-04 — Chuẩn hóa nhánh tài liệu theo mục tiêu đồ án

**Yêu cầu đã giao**

Linh giao chuẩn hóa nhánh `docs`, trả lời các câu hỏi về vai trò của nhánh, 12 mục tiêu, mốc 15 tuần và lý do tách tầng là giảm ảnh hưởng khi đổi giao diện hoặc cơ sở dữ liệu. Phần nào không nhớ, Linh yêu cầu ghi là chưa xác minh.

**AI đã làm**

Codex kiểm kê tài liệu, chuẩn hóa 56 tệp, đối chiếu dự án với 12 mục tiêu, lập danh mục tính năng, chỉ mục quyết định và bản đồ kiểm thử hồi quy, rồi so 16 đặc tả với mã nguồn. Codex giữ nguyên trạng thái chưa xác minh ở các mục thiếu căn cứ. [Đối chiếu mục tiêu](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/workflow/tasks/docs-thesis-audit-2026-10-25.md) · [Commit chuẩn hóa](https://github.com/nguyentronglinh045/pos-cafe/commit/4e70d0ccafb28d556a4d5d8e529a3560f9a99402) · [Commit rà lại](https://github.com/nguyentronglinh045/pos-cafe/commit/8bf74fd9b8e2c3962ecafbd9e5fde3ca830be0a2)
