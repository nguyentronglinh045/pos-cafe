# Khai báo sử dụng AI — Nguyễn Trọng Linh — Tuần 05

Tuần 05: 02–08/11/2026. Bản khai bổ sung, soạn ngày 25/12/2026 từ lịch sử trao đổi với AI, hồ sơ trên nhánh `docs` và lịch sử commit.

Công cụ sử dụng: Codex ở mục LINH-01 và phần đầu mục LINH-02; Claude Code ở phần viết tiếp của mục LINH-02 và mục LINH-03.

### AI-T05-LINH-01 — Sửa cách CI ghi nhận lỗi smoke

**Yêu cầu đã giao**

Linh giao triển khai phương án đã phân tích ở tuần 04, chọn định dạng kết quả mới (v2) và vẫn đọc được định dạng cũ. Sau khi kiểm đạt, Linh giao hợp nhất và công bố hồ sơ.

**AI đã làm**

Codex sửa phần ghi, đọc và gom kết quả lỗi để vị trí lỗi luôn thuộc đúng ca kiểm; khi thiếu căn cứ thì để trống. Trên local, 1.056 ca Node và 567 ca công cụ đạt, 1 ca công cụ hoãn theo quy định. CI của nhánh, của PR và của `main` sau hợp nhất đều đạt 18/18 bước. Bản sửa không thay đổi ứng dụng. Nguyên nhân lỗi giao diện từng gặp vẫn chưa xác định. [PR #16](https://github.com/nguyentronglinh045/pos-cafe/pull/16) · [Lượt CI sau hợp nhất](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/41385640659) · [Hồ sơ T02](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/workflow/tasks/g01-g10-t02-2026-10-28.md)

### AI-T05-LINH-02 — Đặc tả tài khoản chủ quán, tạo quán và khôi phục

**Yêu cầu đã giao**

Linh giao viết đặc tả cho tạo quán bằng email, quên Store Key, quên PIN, đổi email và chuyển quyền sở hữu, làm theo từng mốc nhỏ. Linh nhận thấy Codex hiểu sai luồng PIN và yêu cầu rà lại ở phiên riêng. Sau đó Linh chốt các quy tắc chính: mọi người, kể cả chủ quán, đăng nhập POS bằng PIN; Store Key dùng để ghép máy; mã OTP qua email chỉ để xác nhận thao tác, có hạn 10 phút và khóa nút gửi lại cho đến khi mã hết hạn; mỗi email tối đa 5 quán; quên PIN qua email chỉ dành cho chủ quán; chuyển quyền là đổi vai trò trong cùng quán, chủ cũ thành thu ngân. Linh chọn staging làm cơ sở dữ liệu để kiểm. Khi hạn mức sử dụng Codex còn thấp, Linh chuyển phần viết tiếp sang Claude Code.

**AI đã làm**

Codex khảo sát mã nguồn và staging, lập kế hoạch theo mốc, trình các câu hỏi cần chốt và soạn các bản nháp đầu. Hướng ban đầu có trang web đăng nhập riêng cho chủ quán đã được bỏ theo quyết định của Linh. Claude Code viết tiếp đặc tả, thiết kế, ca sử dụng và kế hoạch kiểm thử, gồm 27 yêu cầu, 13 ca sử dụng, 102 ca kiểm thử và 44 quyết định. Codex kiểm các mốc đầu, các tác tử con đọc lại qua nhiều vòng và yêu cầu sửa lỗi trong bản nháp, như dùng lại lượt thử để dò mã OTP, dò PIN khi bước lưu khóa đã đóng và nhận nhầm tài khoản kỹ thuật theo email. Kết quả tuần này là tài liệu, chưa có mã nguồn và chưa chạy ca kiểm thử nào. [PR #18](https://github.com/nguyentronglinh045/pos-cafe/pull/18) · [Commit đặc tả](https://github.com/nguyentronglinh045/pos-cafe/commit/39c08d8bcd6439794b3a73a5252e87c6df822876)

### AI-T05-LINH-03 — Trả lời câu hỏi kiểm thử tuần 5 của nhóm

**Yêu cầu đã giao**

Linh giao đối chiếu các câu hỏi của Ngọc và Lâm khi kiểm thử với mã nguồn và đặc tả, rồi chốt câu trả lời. Một quy tắc được chốt là nút hoặc lối vào phải ẩn hoặc vô hiệu hóa khi người dùng thiếu quyền, máy chủ vẫn kiểm lại quyền.

**AI đã làm**

Claude Code tra mã nguồn và đặc tả, soạn câu trả lời theo quyết định của Linh và lập bảng việc CX-01 đến CX-09. Các việc trong bảng chưa được sửa trong tuần này. [PR #19](https://github.com/nguyentronglinh045/pos-cafe/pull/19) · [Bản trả lời](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/workflow/tasks/team-week05-answers-2026-11-08.md)
