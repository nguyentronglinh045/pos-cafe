# Khai báo sử dụng AI — Nguyễn Trọng Linh — Tuần 10

### AI-T10-LINH-01 — Review PR #75 in nhiệt 58mm/80mm

**Yêu cầu đã giao**

Linh giao Claude Code review PR mới nhất của dự án là PR #75 của Ngọc về in hóa đơn nhiệt khổ 58mm/80mm. Phạm vi review gồm lỗi logic, dữ liệu và quyền in, cấu trúc code (trùng lặp, phạm vi ảnh hưởng của CSS in lên phần còn lại của ứng dụng), bố cục phiếu khi in ở từng khổ giấy, kết quả CI và sự khớp với tài liệu trên nhánh `docs`. Mỗi vấn đề cần kèm vị trí trong code và cách sửa đề xuất.

**AI đã làm**

Claude Code (Claude Opus 5.5) đọc toàn bộ diff 7 file, đối chiếu cấu trúc in, kiểu dữ liệu hóa đơn, log CI và nhánh `docs`. Claude Code dựng thử hóa đơn với CSS của PR ở bề rộng 48mm và 80mm để đo số dòng xuống hàng và vị trí phiếu. Báo cáo không có lỗi chặn về logic, dữ liệu hay quyền in, nêu 2 điểm nên sửa (CSS in bị chép thành hai bản, phiếu dồn sát lề trái) và 5 điểm nhỏ. Bản dựng thử chạy trên Chromium, chưa qua driver máy in và chưa in thử trên máy in thật. [PR #75](https://github.com/nguyentronglinh045/pos-cafe/pull/75)

### AI-T10-LINH-02 — Sửa PR #75 theo kết quả review và merge vào main

**Yêu cầu đã giao**

Linh giao Claude Code sửa các vấn đề trong báo cáo review PR #75. Khi cách gộp CSS ban đầu không chạy được dưới Vitest, Linh chọn chuyển CSS in vào file TypeScript và bỏ file `.css` trùng. Linh giữ nguyên thiết kế cỡ chữ của tác giả PR, giao kiểm PR lần cuối, merge theo quy tắc dự án và deploy bản mới lên Vercel.

**AI đã làm**

Claude Code gộp CSS in thành một nguồn duy nhất, giới hạn luật in chỉ có hiệu lực khi mở bản xem trước và căn giữa phiếu khi in. Bản sửa qua review độc lập và CI rồi được merge vào `main`; CI sau merge đạt và bản mới đã phát hành lên demo. Chưa in thử trên máy in PT-210; việc căn giữa dựa trên giả định vùng in của driver. [PR #75](https://github.com/nguyentronglinh045/pos-cafe/pull/75)

### AI-T10-LINH-03 — Quy ước minh chứng trên nhánh docs, ghi CI theo nhánh vào README và thêm AGENTS.md

**Yêu cầu đã giao**

Theo nhận xét tuần 9 của GVHD, Linh chốt giữ hồ sơ minh chứng trên nhánh `docs` và ghi rõ quy ước vào README. Linh yêu cầu giới hạn này cũng nằm trong một file hướng dẫn chung của dự án mà Codex, Claude và Antigravity đều đọc được, chọn phương án thêm `AGENTS.md` và duyệt merge hai PR.

**AI đã làm**

Claude Code thêm mục "CI theo từng nhánh" vào README và thêm `AGENTS.md` trên `main` và `docs`, ghi rõ nhánh `docs` không chạy CI và được review theo checklist. Hai PR đã merge. Chưa thử mở từng công cụ AI trên bản clone mới để xác nhận file được nạp. [PR #76](https://github.com/nguyentronglinh045/pos-cafe/pull/76), [PR #77](https://github.com/nguyentronglinh045/pos-cafe/pull/77)

### AI-T10-LINH-04 — Popup modifier: nhãn "Phần gọi thêm" trong giỏ và chọn sẵn giá trị đầu

**Yêu cầu đã giao**

Linh yêu cầu tìm nguyên nhân giỏ hàng hiện dòng "Phần gọi thêm" khi chọn món có size, và yêu cầu popup chọn sẵn modifier đầu tiên. Trong hai hướng Claude Code đề xuất, Linh chọn hướng A: chọn sẵn giá trị đầu cho mọi nhóm chọn-1 và chỉ hiện nhãn khi đơn đã được lưu trên server. Sau khi Claude Code nêu rủi ro tính thêm tiền, Linh chốt nhóm không bắt buộc chỉ chọn sẵn khi giá trị đầu là 0đ. Linh duyệt mở PR code và tài liệu, merge và deploy lên demo.

**AI đã làm**

Claude Code sửa popup chọn modifier và giỏ hàng, bổ sung kiểm thử cho popup và giỏ hàng và cập nhật tài liệu tính năng. Hai PR đạt CI, đã merge và bản mới đã phát hành lên demo. Kiểm chứng mới chạy trên bản mock local, chưa thử trên staging. [PR #78](https://github.com/nguyentronglinh045/pos-cafe/pull/78), [PR #79](https://github.com/nguyentronglinh045/pos-cafe/pull/79)

### AI-T10-LINH-05 — Kiểm thử tuần 10: số đơn trùng ở hai ngày (CX-04) và F02 sau chuyển quyền, đổi email

**Yêu cầu đã giao**

Linh đặt phạm vi kiểm tuần 10: đối chiếu số đơn giữa Lịch sử và hóa đơn khi hai đơn cùng số thuộc hai ngày kinh doanh khác nhau; quyền tra biên nhận của chủ mới sau chuyển quyền; tạo quán bằng email cũ sau khi đổi email. Linh giao chạy trước các ca tự động, giữ ca Playwright thành kiểm thử chính thức và chạy hồi quy trên quán thử của bản demo. Với F02, Linh chọn chạy trên Protected Preview với quán thử mới, tự nhập OTP, PIN và Store Key, tự đăng nhập Supabase Dashboard để Claude Code chạy truy vấn chỉ đọc, và yêu cầu bổ sung mã HTTP của lần tra biên nhận.

**AI đã làm**

Claude Code thêm ca kiểm thử tự động hai đơn cùng số #1 ở hai ngày, chạy trong CI. Trên bản demo, hai đơn #1 ngày 03/12 và 04/12 khớp số, tổng tiền và giờ thanh toán giữa Lịch sử, chi tiết và hóa đơn in lại. Trên staging, chủ mới sau chuyển quyền không đọc được biên nhận của chủ cũ (máy chủ trả HTTP 200, màn hình báo "Không còn biên nhận để tra cứu"), và tạo quán bằng email cũ sau khi đổi email cho ra quán mới dưới tài khoản chủ mới. Dữ liệu được đối chiếu bằng truy vấn chỉ đọc. Kết quả được ghi vào biên bản trên nhánh `docs`. [PR #80](https://github.com/nguyentronglinh045/pos-cafe/pull/80), [PR #81](https://github.com/nguyentronglinh045/pos-cafe/pull/81), [PR #82](https://github.com/nguyentronglinh045/pos-cafe/pull/82), [PR #84](https://github.com/nguyentronglinh045/pos-cafe/pull/84)

### AI-T10-LINH-06 — Sửa nút Sao chép Store Key khi trình duyệt chặn Clipboard API

**Yêu cầu đã giao**

Linh phát hiện nút sao chép Store Key báo lỗi khi tự tạo quán thử và giao Claude Code sửa. Linh duyệt merge và phát hành lên demo, không đồng ý tạo thêm quán thử chỉ để kiểm nút mà yêu cầu kiểm trực tiếp trên giao diện.

**AI đã làm**

Claude Code chẩn đoán trình duyệt chặn quyền ghi clipboard, thêm cách chép dự phòng cho nút Sao chép Store Key ở màn Tạo quán mới và Đổi Store Key, kèm kiểm thử. PR đạt CI, đã merge và phát hành lên demo. Trên bản mock local trong trình duyệt chặn Clipboard API, nút báo đã sao chép và Linh dán ra đúng key thử. Chưa bấm nút trên chính bản demo. [PR #83](https://github.com/nguyentronglinh045/pos-cafe/pull/83)

### AI-T10-LINH-07 — Sửa nút Sao chép mã đơn ở Lịch sử luôn báo thành công

**Yêu cầu đã giao**

Linh giao sửa nút Sao chép mã đơn ở Lịch sử đang luôn báo thành công. Linh bỏ việc đổi Store Key của các quán thử vì đây là dữ liệu thử, giao merge khi CI đạt và phát hành lên demo.

**AI đã làm**

Claude Code dùng lại hàm sao chép của PR #83 cho nút mã đơn: chỉ báo "Đã sao chép" khi chép được, nếu không thì nhắc người dùng ghi lại mã đơn. Claude Code thêm 3 ca kiểm thử, PR đạt CI, đã merge và phát hành; bản demo hiện phiên bản 0.1.0 · 6f17840. Chưa bấm thử nút trên trình duyệt. [PR #85](https://github.com/nguyentronglinh045/pos-cafe/pull/85)
