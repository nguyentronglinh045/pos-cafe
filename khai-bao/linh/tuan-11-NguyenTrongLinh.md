# Khai báo sử dụng AI — Nguyễn Trọng Linh — Tuần 11

### AI-T11-LINH-01 — Code ghép điện thoại vào quán bằng mã QR (QRP-T01 đến QRP-T14)

**Yêu cầu đã giao**

Linh duyệt bộ đặc tả ghép điện thoại vào quán bằng mã QR và giao Claude Code làm từ QRP-T01 đến hết vòng review code QRP-T14: viết test trước, kiểm bằng vitest, build và `tsc -b`, dùng hai reviewer độc lập (nghiệp vụ/đặc tả và bảo mật/quyền/test) tới khi cả hai đồng ý. Ràng buộc: không áp SQL, không deploy, không phát hành và không đụng production khi chưa được giao; không ghi Store Key, token, mã ghép, PIN vào code, log, commit hay chat. Trong quá trình làm, Linh chọn chạy test SQL trên PGlite trước rồi chạy các ca nhiều kết nối trên CI khi Smart App Control chặn PostgreSQL trên máy; chọn thêm dòng "Ghép máy vào quán <tên quán>" vào ảnh mã QR theo use case; đổi câu cảnh báo trong panel mã QR thành lưu ý chung; tự nhập khóa khi chạy spike QRP-T01 trên staging và cho AI chạy truy vấn chỉ đọc; yêu cầu AI tự thử trước luồng tạo, nhập ảnh mã QR và mã hết hạn. Ngày 16/12/2026, Linh giao tiếp các bước review code vòng 2, merge code vào `main`, áp SQL và Edge Function trên staging (yêu cầu rà soát cẩn thận trước khi áp), chạy ca thử trên staging, rồi phát hành lên bản demo công khai để nhóm thử trên máy thật, với bước duyệt phát hành do Linh giữ.

**AI đã làm**

Claude Code viết code và test cho hàm xử lý mã ghép, SQL và test hợp đồng, Edge Function, adapter, màn ghép thiết bị, panel mã QR trong Cài đặt, tải ảnh PNG và nhập ảnh mã QR, script spike và workflow chạy test SQL trên PostgreSQL 16 trong CI (18/18 ca đạt, gồm ba ca nhiều kết nối). Vòng review code 1 của hai subagent yêu cầu sửa, Claude Code sửa hết; vòng 2 cả hai đồng ý. Trên staging, SQL và Edge Function được áp sau một lượt review AI độc lập và hậu kiểm bằng truy vấn chỉ đọc; Linh tự chạy lệnh deploy và tự nhập khóa, PIN, OTP. Các ca ghép máy và đổi Store Key thu hồi phiên máy cũ đều đạt. Code đã merge vào `main` và phát hành lên bản demo công khai sau khi Linh duyệt. Claude Code soạn phiếu thử 8 ca trên điện thoại thật với domain chính (C1–C8), Linh giao cho Lâm chạy. Đến 19/12/2026 Lâm đang thử trên máy thật, nhánh `docs` chưa có kết quả. [PR #88](https://github.com/nguyentronglinh045/pos-cafe/pull/88), [PR #89](https://github.com/nguyentronglinh045/pos-cafe/pull/89), [PR #90](https://github.com/nguyentronglinh045/pos-cafe/pull/90)

### AI-T11-LINH-02 — Tự động hóa deploy Preview và public demo sau CI xanh (Continuous Delivery)

**Yêu cầu đã giao**

Theo tiêu chí CI/CD (TC2.6) trong rubric của dự án, Linh đặt yêu cầu chuyển phần triển khai từ kích hoạt tay sang tự động sau khi CI đạt, và giao Claude Code đề xuất cách chuyển. Trong hai phương án Claude Code đưa ra, Linh chọn phương án A: Preview tự chạy sau mỗi lượt CI xanh trên `main`, không cần duyệt; bản demo công khai tự khởi động nhưng vẫn dừng chờ Linh duyệt `production`. Linh tự gỡ người duyệt môi trường `Preview` trên GitHub, chọn thêm health check sau mỗi lần deploy, và chọn bỏ điều kiện nghiệm thu đầy đủ của quyết định FP01 cho Preview tự động.

**AI đã làm**

Claude Code sửa hai workflow Preview và phát hành cùng các script kiểm điều kiện để Preview tự chạy sau CI xanh, thêm bước health check kiểm bundle của bản vừa deploy có đúng commit, thêm test và hướng dẫn vận hành, rồi ghi quyết định vào nhánh `docs` sau hai lượt review AI độc lập. Lượt tự động đầu tiên chạy đạt, khoảng 20 phút từ lúc merge tới khi Preview qua health check; bản demo công khai dừng chờ duyệt đúng thiết kế. Lúc đó mới có 1 bản Preview tự động, trong khi Mức 4 của rubric cần ít nhất 5. [PR #93](https://github.com/nguyentronglinh045/pos-cafe/pull/93), [PR #94](https://github.com/nguyentronglinh045/pos-cafe/pull/94)

### AI-T11-LINH-03 — Bổ sung các phần CI/CD theo tiêu chí Mức 5 của rubric TC2.6

**Yêu cầu đã giao**

Linh đặt mục tiêu điểm cao nhất cho tiêu chí CI/CD và chọn làm đủ danh sách Mức 5 Claude Code đề xuất: CI chạy song song dưới 15 phút, quét bảo mật, giám sát và cảnh báo, Docker, xử lý test hỏng ngẫu nhiên, mỗi phần một PR. Linh chọn chỉ lượt Preview chạy tay để đổi khóa (`supabase_rotation`) mới cần nghiệm thu đầy đủ và hai review. Linh giao xử lý cảnh báo CodeQL sau khi xong PR #102, và đóng cảnh báo cuối cùng nếu làm được.

**AI đã làm**

Claude Code chia CI thành ba làn song song, thêm quét CodeQL và lỗ hổng thư viện, giám sát bản demo công khai theo lịch 30 phút có mở issue khi hỏng, build và kiểm image Docker ở chế độ mock, sửa test watcher hỏng ngẫu nhiên, nới giới hạn bước kiểm giao diện, sửa 12 cảnh báo CodeQL và đóng cảnh báo còn lại theo yêu cầu của Linh. Thời gian từ merge tới Preview qua health check giảm từ khoảng 20 phút xuống khoảng 9 phút. Chưa kết luận đạt Mức 5: mới có 9 lượt Preview tự động (cần 10) và 85% lượt CI đạt ngay lần đầu (cần 90%). Image Docker không đẩy lên registry; việc mở issue khi bản demo hỏng chưa được thử thật. [PR #95](https://github.com/nguyentronglinh045/pos-cafe/pull/95), [PR #96](https://github.com/nguyentronglinh045/pos-cafe/pull/96), [PR #97](https://github.com/nguyentronglinh045/pos-cafe/pull/97), [PR #98](https://github.com/nguyentronglinh045/pos-cafe/pull/98), [PR #99](https://github.com/nguyentronglinh045/pos-cafe/pull/99), [PR #100](https://github.com/nguyentronglinh045/pos-cafe/pull/100), [PR #103](https://github.com/nguyentronglinh045/pos-cafe/pull/103), [PR #104](https://github.com/nguyentronglinh045/pos-cafe/pull/104)

### AI-T11-LINH-04 — Review PR #102 của Ngọc (CX-02, CX-03) và đổi tiêu đề hộp thoại bỏ thay đổi

**Yêu cầu đã giao**

Linh giao Claude Code xử lý PR #102 của Ngọc đang chưa merge được. Với câu hỏi của Ngọc về tiêu đề hộp thoại bỏ thay đổi của đơn đã gửi, Linh chọn đổi tiêu đề, dù Claude Code khuyến nghị giữ nguyên.

**AI đã làm**

Claude Code xác định PR bị chặn vì nhánh chậm hơn `main`, đọc toàn bộ thay đổi và đối chiếu với CX-02, CX-03 đã chốt, không thấy lỗi cần sửa, rồi cập nhật nhánh theo `main`; CI đạt và Linh merge. Sau đó Claude Code đổi tiêu đề hộp thoại thành "Bỏ thay đổi chưa gửi?", sửa test liên quan; PR đạt CI, đã merge và phát hành lên demo. Chưa thử tay trên giao diện. [PR #102](https://github.com/nguyentronglinh045/pos-cafe/pull/102), [PR #105](https://github.com/nguyentronglinh045/pos-cafe/pull/105)

### AI-T11-LINH-05 — Sửa trang khôi phục chủ quán không chạy khi checkout CRLF trên Windows

**Yêu cầu đã giao**

Linh giao sửa trang khôi phục chủ quán không chạy khi mã nguồn được checkout với kiểu xuống dòng CRLF trên Windows, theo nguyên nhân đã tìm ra ở lượt review sau merge. Yêu cầu giữ nguyên chính sách bảo mật nội dung (CSP) và hành vi khác, thêm test phải đỏ khi bỏ bản sửa, kiểm kỹ trước khi push và chỉ mở PR khi Linh đồng ý; sau khi xem kết quả, Linh yêu cầu mở PR.

**AI đã làm**

Claude Code chuẩn hóa CRLF thành LF trước khi tách script và tính mã băm của trang, thêm test, và xác nhận không cần đổi các bản kê mã băm đã ghim. PR đạt CI, đã merge; câu ghi "chưa sửa" trong tài liệu giới hạn được cập nhật trên nhánh `docs`. Chỉ kiểm với server giả trên máy, chưa chạy với cơ sở dữ liệu. [PR #107](https://github.com/nguyentronglinh045/pos-cafe/pull/107), [PR #109](https://github.com/nguyentronglinh045/pos-cafe/pull/109)

### AI-T11-LINH-06 — Sửa bước smoke-preflight của CI hỏng ngẫu nhiên

**Yêu cầu đã giao**

Linh giao làm ngay tác vụ sửa bước smoke-preflight của CI hỏng ngẫu nhiên: tìm nguyên nhân bằng bằng chứng, sửa đúng nguyên nhân, không thêm lượt chạy lại để che lỗi, không nới điều kiện đạt, thêm test. Sau khi xem kết quả, Linh yêu cầu mở PR.

**AI đã làm**

Claude Code xác định báo cáo của bước này chứa log chẩn đoán trình duyệt nên sát giới hạn đọc 32 MiB, nâng giới hạn riêng cho bước này lên 96 MiB, thêm mã lỗi riêng cho báo cáo quá cỡ và in kích thước báo cáo ra log CI, kèm test. PR đạt CI và đã merge. Nguyên nhân được suy ra từ mã lỗi và số đo ở các lượt khác, chưa chứng minh trực tiếp trên lượt đã hỏng. [PR #108](https://github.com/nguyentronglinh045/pos-cafe/pull/108)

### AI-T11-LINH-07 — Thêm ESLint, quét secret vào CI và sửa toàn bộ lỗi lint (TC2.4)

**Yêu cầu đã giao**

Linh giao kiểm nhận xét chấm tiêu chí chất lượng mã TC2.4 (chưa có linter, chưa quét secret, PR chưa có review). Trong bốn mục Claude Code đề xuất, Linh chọn thêm linter và quét secret vào CI và sửa hết lỗi, bật Secret scanning, Push protection và thêm check bắt buộc, cho phép Claude Code tự bật cài đặt trên GitHub; sau đó Linh merge và yêu cầu cập nhật nhánh `docs`.

**AI đã làm**

Claude Code thêm ESLint và workflow kiểm lint, thêm bước quét secret bằng gitleaks trên toàn bộ lịch sử, sửa 466 lỗi lint trên 82 file, phân loại 44 phát hiện của lượt quét đầu (mã băm, UUID, JWT giả, chuỗi mồi trong test), bật Secret scanning, Push protection và thêm các check bắt buộc cho `main`. Lint còn 0 lỗi, quét secret không còn phát hiện; mọi check của PR đạt và Linh merge không chờ review của thành viên khác. Vitest không chạy được trên máy Windows nên unit test chỉ kiểm trên CI. [PR #110](https://github.com/nguyentronglinh045/pos-cafe/pull/110), [PR #111](https://github.com/nguyentronglinh045/pos-cafe/pull/111)

### AI-T11-LINH-08 — Đo tỷ lệ mã trùng bằng jscpd (TC2.4, M08)

**Yêu cầu đã giao**

Linh nhờ Claude Code giải thích yêu cầu đo tỷ lệ mã trùng của rubric (Mức 4 không quá 5%, Mức 5 không quá 3%), rồi chọn chạy jscpd theo phạm vi mã sản phẩm Claude Code đề xuất, kèm số toàn repo.

**AI đã làm**

Claude Code đo bằng jscpd 4.3.0: mã sản phẩm 1,15% theo jscpd và 2,59% khi đếm cả hai phía của mỗi đoạn trùng; toàn repo 4,29% và 8,18%. Claude Code thêm cấu hình jscpd, script đếm lại theo dòng thật và hướng dẫn trong README, ghi kết quả vào nhánh `docs`. Phép đo không chạy trong CI; người chấm dùng công cụ khác có thể ra số khác. [PR #112](https://github.com/nguyentronglinh045/pos-cafe/pull/112), [PR #113](https://github.com/nguyentronglinh045/pos-cafe/pull/113)

### AI-T11-LINH-09 — Giảm mã trùng: tách hộp thoại "Bỏ thay đổi?" dùng chung

**Yêu cầu đã giao**

Linh nhờ Claude Code đánh giá khả năng giảm mã trùng, rồi chọn chỉ tách hộp thoại "Bỏ thay đổi?" thành component dùng chung theo khuyến nghị, không gộp các script worker của luồng quyền.

**AI đã làm**

Claude Code tách hộp thoại của 4 màn cài đặt thành một component dùng chung kèm test. Tỷ lệ trùng của mã sản phẩm giảm từ 1,15% xuống 0,90% (đếm hai phía từ 2,59% xuống 2,24%). PR đạt CI, đã merge; kết quả được ghi vào nhánh `docs`. Toàn repo vẫn trên 5% khi đếm hai phía vì chưa gộp script worker. [PR #114](https://github.com/nguyentronglinh045/pos-cafe/pull/114), [PR #115](https://github.com/nguyentronglinh045/pos-cafe/pull/115), [PR #116](https://github.com/nguyentronglinh045/pos-cafe/pull/116)

### AI-T11-LINH-10 — Kiểm lại defect D07–D09 và sửa D07 (gửi đơn giỏ trống), D09 (chữ dưới 12 px màn Gọi món)

**Yêu cầu đã giao**

Linh nhờ Claude Code xác nhận lại các defect trong kế hoạch kiểm thử bằng kiểm tự động trên bản demo, Linh tự ghép quán thử và nhập PIN. Linh chọn đổi sang quán đã có dữ liệu thay vì để AI tạo dữ liệu, chọn sửa D07 và D09 trong một PR, và yêu cầu cập nhật nhánh `docs`.

**AI đã làm**

Claude Code đo màn Gọi món và màn mang đi ở 5 kích thước màn: D07 còn, D08 đã đóng, D09 giảm nhưng còn chữ 10–11 px. Claude Code khóa nút gửi đơn mới khi giỏ trống, nâng các cỡ chữ còn dưới 12 px lên 12 px (gồm popup chọn tùy chọn), thêm test và ghi hồ sơ kiểm lại vào nhánh `docs`. PR đạt CI, đã merge và lên Preview tự động. Chưa kiểm tay trên staging. [PR #118](https://github.com/nguyentronglinh045/pos-cafe/pull/118), [PR #119](https://github.com/nguyentronglinh045/pos-cafe/pull/119)

### AI-T11-LINH-11 — Gộp sửa nhỏ: sort() có hàm so sánh trong src (D04), test Vite quá giờ chờ (D10), tắt tự điền ô Store Key

**Yêu cầu đã giao**

Linh hỏi còn lỗi nào xử lý nhanh được, yêu cầu tắt gợi ý tự điền ở ô Store Key, rồi chọn gộp ba sửa vào một PR: tắt tự điền ô Store Key, D04 (lệnh `sort()` thiếu hàm so sánh trong `src`) và D10 (test Vite quá giờ chờ). Sau khi merge, Linh yêu cầu ghi hồ sơ vào nhánh `docs`.

**AI đã làm**

Claude Code kiểm quy tắc bảo vệ nhánh `main` và báo không push thẳng được, thêm hàm so sánh cho 11 lệnh `sort()` trong `src` (cùng thứ tự với mặc định), nâng thời gian chờ của ca test Vite lên 20 giây, tắt tự điền ở ô Store Key, kèm test. PR đạt 16/16 check, đã merge; hồ sơ được ghi vào nhánh `docs`. Chưa thử tay việc tắt gợi ý tự điền trên trình duyệt thật. [PR #120](https://github.com/nguyentronglinh045/pos-cafe/pull/120), [PR #121](https://github.com/nguyentronglinh045/pos-cafe/pull/121)

### AI-T11-LINH-12 — Quét lại SonarQube sau PR #120, sửa 182 lỗi Critical trong script công cụ quét xác nhận và cập nhật số liệu

**Yêu cầu đã giao**

Linh hỏi về hai nhận định trong tài liệu nộp: bản bàn giao chưa được quét lại sau PR #120, và chưa đạt 0 Blocker/Critical của chỉ số M08. Linh chọn quét lại trước rồi mới lên kế hoạch và tự chạy SonarQube. Sau kết quả, Linh yêu cầu sửa các lỗi Critical dễ xử lý nhất trong một PR, với điều kiện bản sửa không làm đổi kết quả chạy, rồi chốt dừng sửa, chỉ cập nhật số liệu.

**AI đã làm**

Claude Code phân tích bốn phương án cho M08, chuẩn bị bản checkout để quét và đọc kết quả: `src/` còn 0 Blocker, 0 Critical. Claude Code sửa 182 lỗi Critical trong script công cụ (181 lệnh `sort()` thiếu hàm so sánh và 1 biểu thức chính quy), kiểm tương đương trên dữ liệu thử, PR đạt 17/17 check và đã merge. Lần quét lại còn 7 Blocker, 29 Critical trên toàn kho, không có lỗi mới; số liệu được cập nhật vào nội dung nộp và nhánh `docs`. M08 chưa đạt trên toàn kho. [PR #122](https://github.com/nguyentronglinh045/pos-cafe/pull/122), [PR #123](https://github.com/nguyentronglinh045/pos-cafe/pull/123)

### AI-T11-LINH-13 — Sửa ảnh món tràn khỏi khung trên card màn Gọi món

**Yêu cầu đã giao**

Linh giao sửa ảnh trên card món đang hiển thị sai, yêu cầu xem nguyên nhân và đưa phương án trước khi sửa. Linh lưu ý card không ảnh đã ổn, chỉ cần sửa trường hợp có ảnh, và yêu cầu xem vài kiểu card có ảnh ở phần mềm thực tế. Trong 5 mẫu Claude Code đưa ra, Linh chọn kiểu A: ảnh nằm trên, khung chiều cao cố định, ảnh được cắt vừa khung. Sau đó Linh yêu cầu mở PR vào `main` và bật Auto-fix.

**AI đã làm**

Claude Code xác định khung ảnh không giới hạn chiều cao ảnh nên ảnh hiện theo tỉ lệ gốc và đè lên tên, giá, nút "+ Thêm"; dựng mockup 5 kiểu card; sửa CSS để ảnh lấp đầy và cắt vừa khung, card không ảnh giữ nguyên; thêm test Playwright kiểm ảnh nằm gọn trong khung ở 8 kích thước màn. Test báo lỗi trên CSS cũ và đạt trên CSS mới; bộ test màn Gọi món đạt 43/43, CI của PR đạt 16/16 check và Linh đã merge. Test trên máy chạy bằng Vite 8.2.1 vì Windows chặn bản Vite trong lockfile; chưa kiểm với ảnh thật trên staging. [PR #124](https://github.com/nguyentronglinh045/pos-cafe/pull/124)

### AI-T11-LINH-14 — Chốt phạm vi giới hạn nhập sai PIN nhân viên và bật Quên PIN chủ quán trên bản demo

**Yêu cầu đã giao**

Linh giao Claude Code lên kế hoạch chặn việc nhập sai PIN nhân viên nhiều lần và ghi vào đặc tả trước khi code. Linh đặt mốc 10 lần sai, cảnh báo số lượt còn lại khi sai quá 5 lần và chặn 10 phút, yêu cầu kiểm đặc tả đã có rồi đưa các trường hợp cùng phương án để duyệt. Linh duyệt các khuyến nghị: đếm theo từng nhân viên, số lần sai về 0 khi nhập đúng hoặc hết chặn, không mở chặn sớm, phát hành giao diện trước rồi mới áp SQL. Linh chọn gộp việc bật Quên PIN chủ quán trên bản demo vào cùng thay đổi này: chỉ chủ quán có lối quên PIN, tách riêng với Quên Store Key, làm trước phần giới hạn PIN. Linh yêu cầu thêm giới hạn 6 chữ số cho ô PIN ở màn quản lý nhân viên.

**AI đã làm**

Claude Code rà đặc tả đã có, nêu các câu hỏi kèm khuyến nghị, rồi viết bộ đặc tả OpenSpec cho giới hạn nhập sai PIN và ghi các quyết định DEC-PIN-03 đến DEC-PIN-13. Hai reviewer AI độc lập đồng ý, sau đó Linh duyệt toàn bộ đặc tả ngày 20/12/2026. Claude Code cập nhật thêm danh sách tính năng và kế hoạch cho khớp trạng thái bản demo. [PR #133](https://github.com/nguyentronglinh045/pos-cafe/pull/133)

### AI-T11-LINH-15 — Bật Quên PIN chủ quán trên bản demo công khai

**Yêu cầu đã giao**

Linh giao bật Quên PIN chủ quán trên bản demo và kiểm từ code tới bản chạy thật trước khi làm giới hạn nhập PIN. Phạm vi chỉ gồm chủ quán, nhân viên khác không thấy nút. Nghiệm thu chủ yếu bằng kiểm thử tự động, Linh nhập mã ở các bước AI không làm được.

**AI đã làm**

Claude Code sửa cấu hình build bản demo và hàm nhận yêu cầu OTP, giữ chuyển quyền và đổi email ở trạng thái chặn. Lần chạy kiểm thử đầu, Claude Code quên cập nhật một kỳ vọng build và một mã băm trong chính sách phát hành; lỗi được phát hiện và sửa trước khi commit. Sau khi Linh duyệt phát hành, Claude Code kiểm trên bản demo với quán thử: nút hiện khi chọn chủ quán và ẩn với vai trò khác; Linh nhập OTP, đặt PIN mới và đăng nhập lại được. Chưa thử OTP sai, hết hạn hoặc gửi lại mã trên bản demo. [PR #128](https://github.com/nguyentronglinh045/pos-cafe/pull/128)

### AI-T11-LINH-16 — Triển khai và nghiệm thu giới hạn nhập sai PIN nhân viên

**Yêu cầu đã giao**

Linh giao Claude Code thực hiện phần code và phát hành theo đặc tả đã duyệt, đồng ý riêng từng lần áp SQL lên staging. Khi nghiệm thu, Linh thấy màn PIN vẫn chặn sau khi đã đặt PIN mới, nêu trường hợp đổi PIN trên máy khác và chọn giữ chặn nhân viên kể cả khi đã đổi PIN, chỉ chủ quán là ngoại lệ (DEC-PIN-14), thay cho hướng Claude Code đề xuất. Linh yêu cầu review độc lập cho PR #136 sau khi merge, giao kịch bản cho Lâm chạy trên bản demo, rồi yêu cầu chạy lại Case 4 và sửa câu báo khi đặt PIN trùng PIN đang dùng.

**AI đã làm**

Claude Code viết SQL, giao diện, dữ liệu giả lập, kiểm thử, kịch bản nghiệm thu và biên bản. TC-PINL-32 đạt đủ bảy bước trên bản Preview dùng staging. Trên bản demo, Lâm chạy bảy trường hợp ngày 21/12/2026; Claude Code đối chiếu với dữ liệu máy chủ và thấy Case 4 chưa có giá trị vì PIN mới trùng PIN cũ. Ngày 22/12/2026 Case 4 được chạy lại và đạt: theo yêu cầu của Linh, Claude Code nhập các lần PIN sai, Linh đặt và nhập PIN mới. Các lỗi của AI được ghi lại: kịch bản đầu có bước không làm được, hướng dẫn sai về việc gỡ chặn, và PR #136 merge trước khi có review độc lập phần SQL. [PR #134](https://github.com/nguyentronglinh045/pos-cafe/pull/134), [PR #135](https://github.com/nguyentronglinh045/pos-cafe/pull/135), [PR #136](https://github.com/nguyentronglinh045/pos-cafe/pull/136), [PR #137](https://github.com/nguyentronglinh045/pos-cafe/pull/137), [PR #150](https://github.com/nguyentronglinh045/pos-cafe/pull/150), [PR #151](https://github.com/nguyentronglinh045/pos-cafe/pull/151), [PR #152](https://github.com/nguyentronglinh045/pos-cafe/pull/152), [PR #153](https://github.com/nguyentronglinh045/pos-cafe/pull/153)
