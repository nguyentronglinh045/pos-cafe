# Khai báo sử dụng AI — Nguyễn Trọng Linh — Tuần 06

Tuần 06: 09–15/11/2026. Bản khai bổ sung, soạn ngày 25/12/2026 từ lịch sử trao đổi với AI, hồ sơ trên nhánh `docs` và lịch sử commit.

Công cụ sử dụng: Codex ở các mục LINH-02, LINH-03, LINH-04 và LINH-06; Claude Code ở mục LINH-01, LINH-05 và phần đọc lại PR.

### AI-T06-LINH-01 — Chốt cách hiện số đơn ở lịch sử và cập nhật hướng dẫn demo

**Yêu cầu đã giao**

Linh chốt lịch sử đơn hiện số do cơ sở dữ liệu cấp, giống hóa đơn và phiếu bếp. Linh giao cập nhật hướng dẫn demo theo 20 góp ý của Lâm và đồng bộ quy tắc viết đặc tả.

**AI đã làm**

Claude Code ghi quyết định vào đặc tả, sửa hướng dẫn demo theo các góp ý và cập nhật cấu hình đặc tả. Tác tử con đọc lại và yêu cầu sửa 5 lỗi bắt buộc ở bản đầu, trong đó có câu ghi như thể các bước mới đã được chạy lại. Tuần này mới chốt tài liệu, chưa sửa mã nguồn phần lịch sử. [Commit quyết định](https://github.com/nguyentronglinh045/pos-cafe/commit/4b631beac93d1456ff7d229549246872947b19ca) · [PR #20](https://github.com/nguyentronglinh045/pos-cafe/pull/20) · [PR #21](https://github.com/nguyentronglinh045/pos-cafe/pull/21)

### AI-T06-LINH-02 — Luồng tạo quán ở bản giả lập và gói bàn giao giao diện

**Yêu cầu đã giao**

Linh chốt làm bản giả lập trước, staging sau, và yêu cầu kiểm luồng không qua giao diện cho đúng đặc tả rồi mới kiểm giao diện. Linh chọn cách xử lý khi kết quả tạo quán chưa rõ: giữ trạng thái chưa xác định, giữ suất quán và cho người dùng rời màn tra cứu. Linh giao chuẩn bị gói bàn giao để thành viên khác làm giao diện và tách một việc ngắn cho Claude Code.

**AI đã làm**

Codex rà lại đặc tả, viết phần xử lý không giao diện của luồng tạo quán giả lập và 35 ca kiểm Node, dựng giao diện tạm cho các trạng thái và soạn gói bàn giao. CI của nhánh bàn giao đạt 18/18 bước, bộ đo chạy 18 trạng thái trên 3 kích thước màn hình. Claude Code soạn danh sách bước kiểm giả lập cho TC-OWNER-08. [Phần không giao diện](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/workflow/tasks/g01-g10-t06-owner-mock-non-ui-2026-11-10.md) · [Gói bàn giao](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/workflow/tasks/g01-g10-t06-owner-mock-ui-handoff-2026-11-10.md)

### AI-T06-LINH-03 — Gửi thư OTP và tạo quán trên staging

**Yêu cầu đã giao**

Linh tạo hộp thư gửi riêng, tự lưu khóa bí mật và chốt trần 400 lượt OTP mỗi ngày. Linh giao triển khai luồng tạo quán bằng OTP trên staging, mở PR, xử lý góp ý và hợp nhất sau khi CI đạt.

**AI đã làm**

Codex thử gửi thư qua SMTP rồi gỡ hàm thử, viết lược đồ, hàm máy chủ, Edge Function và cổng gửi OTP trên Vercel, đồng thời nối giao diện tạo quán. PR #24 đạt 31 ca Node và 54/54 lượt đo giao diện. Claude Code đọc lại PR #24 và chỉ ra bản chạy local trỏ vào staging vẫn đi theo luồng tạo quán cũ; Codex xử lý góp ý. PR #26 sửa bước kiểm cấu hình của Preview. [PR #24](https://github.com/nguyentronglinh045/pos-cafe/pull/24) · [PR #25](https://github.com/nguyentronglinh045/pos-cafe/pull/25) · [PR #26](https://github.com/nguyentronglinh045/pos-cafe/pull/26) · [Hồ sơ T06](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/workflow/tasks/g01-g10-t06-owner-implementation-2026-11-11.md)

### AI-T06-LINH-04 — Kiểm TC-OWNER-104 hai vòng trên bản Preview

**Yêu cầu đã giao**

Linh duyệt trình tự chạy một vòng khi đăng ký công khai còn bật và một vòng sau khi tắt, nhận thư OTP trong hộp thư của mình và nhập hoặc cung cấp mã cho từng ca.

**AI đã làm**

Codex điều khiển trình duyệt trên Protected Preview, dừng ở các bước cần mã OTP, đối chiếu kết quả với cơ sở dữ liệu staging. Hai vòng đều chặn lượt tạo quán thứ sáu và giữ đúng 5 quán cho một email; sau khi tắt đăng ký công khai, Auth trả mã `signup_disabled`. Claude Code đọc hồ sơ ở PR #27 và chỉ ra 13 điểm cần sửa, trong đó có các dòng trạng thái đã cũ; Codex sửa qua ba commit. [PR #27](https://github.com/nguyentronglinh045/pos-cafe/pull/27) · [Hồ sơ T06](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/workflow/tasks/g01-g10-t06-owner-implementation-2026-11-11.md)

### AI-T06-LINH-05 — Đánh giá cấu trúc tầng và đề xuất gom cấu hình kiểm thử

**Yêu cầu đã giao**

Linh hỏi dự án có đúng mô hình Ports & Adapters không, có nên làm chương trình chạy kịch bản nghiệp vụ không qua giao diện không, và giao viết đặc tả gom các tệp cấu hình kiểm thử về một thư mục.

**AI đã làm**

Claude Code đọc `main`, đối chiếu hướng phụ thuộc giữa các tầng và chỉ ra ngoại lệ. Claude Code soạn nháp đề xuất chương trình chạy kịch bản ở phạm vi tối thiểu, sau khi rà thấy phần lớn chức năng ban đầu trùng với Playwright. Đặc tả gom cấu hình kiểm thử qua 4 vòng đọc lại với 15 lỗi chặn đã sửa. Các bản này lưu ở máy, chưa công bố và chưa có mã nguồn trong tuần. Trong lúc trả lời, Claude Code từng nói sai rằng `ui-audit` chưa vào `main` và đã đính chính sau khi kiểm Git.

### AI-T06-LINH-06 — Kiểm tạm ngưng quán trên staging, TC-OWNER-95 và TC-OWNER-111

**Yêu cầu đã giao**

Linh duyệt tạo hai quán thử trên staging, nhận mã OTP và giao kiểm việc tạm ngưng một quán không ảnh hưởng quán còn lại.

**AI đã làm**

Codex triển khai cổng ảnh lên staging, tạo hai quán thử, tạm ngưng rồi mở lại một quán và chạy 89/89 phép kiểm. Quán bị tạm ngưng bị chặn ở các thao tác đại diện về thực đơn, sơ đồ bàn, đơn, phiên và ảnh; quán còn lại vẫn đọc được thực đơn và ảnh. Số đơn và thanh toán không đổi. Một số nhánh của hai ca này còn mở khi hết tuần và được làm tiếp ở tuần 07. [Hồ sơ T06, mục R07](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/workflow/tasks/g01-g10-t06-owner-implementation-2026-11-11.md)
