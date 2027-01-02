# Khai báo sử dụng AI — Nguyễn Trọng Linh — Tuần 13

### AI-T13-LINH-01 — Sửa 8 lỗi mức Blocker do SonarQube báo

**Yêu cầu đã giao**

Linh yêu cầu Claude Code cho biết 8 lỗi Blocker còn mở và đánh giá có sửa hết được không. Khi biết 29 lỗi Critical vẫn làm chỉ số M08 chưa đạt, Linh chốt phạm vi chỉ gồm 8 lỗi Blocker. Linh đặt điều kiện quét lại SonarQube đạt rồi mới mở PR, và tự nhập khóa truy cập cho lượt quét.

**AI đã làm**

Claude Code đối chiếu từng lỗi với mã, sửa cả 8 vị trí trong workflow, script kiểm thử và trang mẫu, không đổi mã ứng dụng hoặc cơ sở dữ liệu, rồi cập nhật hồ sơ đo. Quét lại còn 0 Blocker, 29 Critical, không có lỗi mới; M08 vẫn chưa đạt. Hai ca kiểm thử hợp đồng đã sửa cần Supabase riêng nên chưa chạy với cơ sở dữ liệu. Claude Code bỏ sót bước review độc lập trước khi merge, sau đó tự phát hiện và cho AI review bù. [PR #165](https://github.com/nguyentronglinh045/pos-cafe/pull/165), [PR #166](https://github.com/nguyentronglinh045/pos-cafe/pull/166)

### AI-T13-LINH-02 — Thiết kế và lập trình chuyển bàn, gộp bàn, tách bàn

**Yêu cầu đã giao**

Linh giao làm cả ba thao tác bàn, yêu cầu đọc mã hiện có và lập kế hoạch trước khi viết mã, để giao diện ở bước cuối. Sau khi đọc kế hoạch, Linh duyệt năm khuyến nghị của Claude Code: dùng các quyền sẵn có; từ chối chuyển vào bàn đang có đơn và gợi ý gộp; cho gộp hai đơn khác ngày kinh doanh kèm cảnh báo; chỉ tách sang bàn trống; làm trên nhánh riêng và chưa đưa vào `main` trước buổi hội đồng.

**AI đã làm**

Claude Code viết đặc tả với 36 ca kiểm thử, phần SQL, bản dữ liệu mẫu, giao diện và kiểm thử tự động. Trên máy, 1.769 ca Vitest và 104 ca Playwright đạt, 62 ca Playwright bỏ qua theo cấu hình màn hình. AI review độc lập phát hiện một số lỗi do Claude Code viết, trong đó có hộp xác nhận gộp vẫn ghi tên bàn cũ khi máy khác vừa chuyển đơn, và tách riêng món 0 đồng tạo ra đơn không thu tiền được; Claude Code đã sửa và thêm kiểm thử. Hai ca hai máy bấm cùng lúc chưa chạy, SQL chưa áp lên staging, chưa kiểm trên thiết bị thật. Mã và đặc tả chưa đưa lên GitHub nên chưa có liên kết.

### AI-T13-LINH-03 — Bật đổi Store Key trên bản demo công khai

**Yêu cầu đã giao**

Linh yêu cầu bật tính năng dành cho chủ quán còn đang tắt trên bản demo. Sau khi xem kết quả kiểm thử, review và các rủi ro, Linh đồng ý merge và duyệt lượt phát hành. Linh yêu cầu xuất các ca kiểm thử cơ bản và hỏi vì sao vẫn phải thử tay những phần AI tự kiểm được.

**AI đã làm**

Claude Code xác định tính năng còn tắt là đổi Store Key, sửa cấu hình bản dựng demo, đặt biến cấu hình trên máy chủ staging, cập nhật kiểm thử và hướng dẫn vận hành. Claude Code soạn 14 ca thử tay, sau câu hỏi của Linh thì rút phần bắt buộc còn 4 ca; các ca này chưa chạy. Hướng dẫn vận hành bản đầu có hai yêu cầu mâu thuẫn nhau về biến cấu hình, AI review phát hiện và Claude Code sửa. Chưa thử đổi key với mã OTP thật trên bản demo. [PR #167](https://github.com/nguyentronglinh045/pos-cafe/pull/167)

### AI-T13-LINH-04 — Phân loại 29 lỗi Critical của SonarQube và xử lý 10 lỗi

**Yêu cầu đã giao**

Linh yêu cầu phân loại lỗi nào xử lý được và lỗi nào không nên đụng. Claude Code khuyên giữ nguyên mã, Linh chọn xử lý nhóm 11 lỗi làm được. Khi biết một script định bỏ vẫn cần cho kiểm thử đổi PIN, Linh chọn giữ script đó, còn 10 lỗi. Linh yêu cầu PR ghi rõ lý do các lỗi còn lại không xử lý, và chỉ merge sau khi kiểm CI.

**AI đã làm**

Claude Code đọc mã tại 29 vị trí và chia nhóm, sửa 3 lỗi, bỏ 6 script cũ không còn nơi gọi làm hết 7 lỗi, ghi lý do cho 19 lỗi còn lại. Quét lại còn 0 Blocker, 19 Critical, không có lỗi mới; M08 vẫn chưa đạt. Ban đầu Claude Code báo cả 7 script đều bỏ được; AI review phát hiện một script còn cần và Claude Code trả lại nguyên bản. [PR #168](https://github.com/nguyentronglinh045/pos-cafe/pull/168), [PR #169](https://github.com/nguyentronglinh045/pos-cafe/pull/169)

### AI-T13-LINH-05 — Sửa giao diện sơ đồ bàn, bộ chọn khu và các màn cài đặt

**Yêu cầu đã giao**

Linh nêu ba lỗi: màu viền bàn trống và bàn có đơn khó phân biệt, nút chọn khu ở màn chỉnh sơ đồ chưa hợp khi có nhiều khu, nút "Huỷ" gây nhầm. Linh xem bản chạy trên máy, không đồng ý cách đổi viền của Claude Code và đề xuất tô nền đỏ cho bàn có đơn, thêm viền đen khi rê chuột. Linh yêu cầu tách rõ các nút khu, chọn kiểu thẻ hai dòng có số bàn trống trong năm kiểu Claude Code dựng thử, và ẩn số này trên điện thoại. Khi CI bị chặn do cảnh báo bảo mật của thư viện `ws`, Linh chọn nâng thư viện bằng PR riêng.

**AI đã làm**

Claude Code dựng các phương án để Linh chọn, sửa màu bàn, bộ chọn khu và đổi "Huỷ" thành "Thoát" ở ba màn, nâng `ws` lên 8.23.4, thêm kiểm thử và cập nhật tài liệu. CI đạt trước khi merge. Lần chạy CI đầu báo chữ số tiền trên nền đỏ thiếu tương phản, Claude Code sửa nhãn sang nền trắng. Claude Code merge PR #170 và #171 khi chưa có review độc lập, sau đó tự phát hiện và cho AI review bù. Mới kiểm bằng dữ liệu mẫu trên máy, chưa thử trên máy tính bảng hoặc điện thoại thật. [PR #170](https://github.com/nguyentronglinh045/pos-cafe/pull/170), [PR #171](https://github.com/nguyentronglinh045/pos-cafe/pull/171), [PR #172](https://github.com/nguyentronglinh045/pos-cafe/pull/172), [PR #173](https://github.com/nguyentronglinh045/pos-cafe/pull/173), [PR #174](https://github.com/nguyentronglinh045/pos-cafe/pull/174)
