# Khai báo sử dụng AI — Nguyễn Trọng Linh — Tuần 04

Tuần 04: 26/10–01/11/2026. Bản khai bổ sung, soạn ngày 25/12/2026 từ lịch sử trao đổi với AI, hồ sơ trên nhánh `docs` và lịch sử commit.

Công cụ sử dụng: Codex; Claude Code làm một phần của mục LINH-04 theo đề bài do Codex soạn.

### AI-T04-LINH-01 — Tài liệu mô hình dữ liệu, luồng nghiệp vụ và ma trận truy vết

**Yêu cầu đã giao**

Linh giao hoàn thiện tài liệu và hình, yêu cầu đối chiếu từng hình với mã nguồn và bỏ các nguồn tham khảo chưa đọc. Linh chốt giữ nút thử lại dữ liệu mẫu ở thông báo chung, hoãn phần khôi phục dữ liệu mẫu sau khi xóa và giữ yêu cầu khóa quán.

**AI đã làm**

Codex đọc staging ở chế độ chỉ đọc để đối chiếu 36 bảng và 335 cột, vẽ 8 sơ đồ luồng, 8 sơ đồ dữ liệu, 2 hình kiến trúc và lập ma trận cho 21 yêu cầu chức năng, 8 yêu cầu phi chức năng. Khi rà hình với mã nguồn, Codex phát hiện các hình do mình vẽ có chỗ sai và sửa lại hình F04, F05, F07, F08. [Mô hình dữ liệu](https://github.com/nguyentronglinh045/pos-cafe/commit/059552b47abe6b0309988edfeb91385bb9f6767d) · [Commit tài liệu](https://github.com/nguyentronglinh045/pos-cafe/commit/319afc6631c15d0fc799cbd8270ad64a211976a6) · [Commit hình](https://github.com/nguyentronglinh045/pos-cafe/commit/afa7640813e33075e21bc71f1dffe9b766a8bc50)

### AI-T04-LINH-02 — Tổ chức lại mã nguồn phần báo cáo, truy vấn và giỏ hàng

**Yêu cầu đã giao**

Linh giao tổ chức lại mã nguồn theo hướng an toàn, giữ nguyên hành vi, không đụng đến thanh toán, thao tác ghi và SQL, kiểm lần cuối rồi hợp nhất vào `main`.

**AI đã làm**

Codex tách phần biểu đồ và phần tổng doanh thu của màn báo cáo, chuyển hàm truy vấn dùng chung về đúng tầng và tách hàm hỗ trợ giỏ hàng, sau khi thêm ca kiểm khóa hành vi cũ. Kết quả đạt 1.240 ca unit, độ phủ 92,70% trong phạm vi cấu hình, 49 ca smoke và 48/48 lượt đo giao diện. [PR #15](https://github.com/nguyentronglinh045/pos-cafe/pull/15) · [Hồ sơ hợp nhất](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/workflow/tasks/refactor-safety-2026-10-25/merge-20261027.md)

### AI-T04-LINH-03 — Kế hoạch G01–G10 và khảo sát phần kiểm chứng còn thiếu

**Yêu cầu đã giao**

Linh ưu tiên các mục G01–G10, để G11 và G12 về cuối, giao lập kế hoạch và khảo sát phần kiểm chứng còn thiếu trước khi sửa.

**AI đã làm**

Codex lập kế hoạch 16 đầu việc và ma trận G01–G10 gồm bằng chứng đã có, điều kiện kiểm tiếp và phụ thuộc. Đầu việc T01 chỉ khảo sát, không chạy kiểm thử mới. [Kế hoạch](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/workflow/g01-g10-plan.md) · [T01](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/workflow/tasks/g01-g10-t01-2026-10-28.md)

### AI-T04-LINH-04 — Phân tích lỗi chẩn đoán CI và kiểm kê script, cấu hình

**Yêu cầu đã giao**

Linh giao Codex tìm nguyên nhân CI ghi nhầm vị trí lỗi smoke và kiểm kê các script, cấu hình của dự án. Để hai việc chạy song song, Linh yêu cầu Codex tách phần phù hợp cho Claude Code làm, sau đó Codex kiểm tra độc lập kết quả. Ở bước này Linh chưa giao sửa mã.

**AI đã làm**

Codex lập kế hoạch, soạn đề bài gồm đầu vào, đầu ra và điều kiện hoàn tất, rồi kiểm lại từng phần và yêu cầu sửa trước khi chấp nhận. Claude Code thực hiện theo đề bài: phân tích luồng ghi nhận lỗi, đề xuất phương án sửa, chạy 8/8 trường hợp thử trên Playwright và kiểm kê 374 tệp. Kết quả kiểm kê đề nghị giữ 354 tệp, để 20 tệp chờ xác minh và không đề nghị xóa tệp nào. Nguyên nhân lỗi giao diện từng gặp vẫn chưa xác định. [Phân tích T02](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/implementation-log/g01-g10-t02-20261028/analysis.md) · [Kiểm kê T03-A](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/workflow/tasks/g01-g10-t03-a-2026-10-29.md)

### AI-T04-LINH-05 — Rà đặc tả tài khoản chủ quán và email

**Yêu cầu đã giao**

Linh giao rà đặc tả tài khoản chủ quán và email, chỉ ra phần thiếu và các quyết định cần chốt. Linh chốt chủ quán không tự tạm ngưng hoặc mở lại quán, việc này do nhà cung cấp làm. Khi quán bị tạm ngưng, phần đang nhập chưa lưu sẽ bỏ và nhập lại từ đầu.

**AI đã làm**

Codex rà đặc tả, liệt kê các phần thiếu, trình câu hỏi và cập nhật quyết định vào kế hoạch. Phần đặc tả đầy đủ được viết ở tuần 05. [Kế hoạch G01–G10](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/workflow/g01-g10-plan.md)
