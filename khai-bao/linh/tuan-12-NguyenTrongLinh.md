# Khai báo sử dụng AI — Nguyễn Trọng Linh — Tuần 12

### AI-T12-LINH-01 — Sửa lỗi ghép thiết bị bằng mã QR trên bản demo

**Yêu cầu đã giao**

Linh ghi nhận ba lỗi trên bản demo và giao Claude Code tìm nguyên nhân trước, chưa sửa code: điện thoại không mở được camera để quét, máy bàn không nhập được ảnh mã QR, và mã QR tự tạo lại khi rời cửa sổ rồi quay lại. Sau biên bản, Linh giao sửa trước lỗi nào AI tự kiểm được. Với lỗi nhập ảnh, Linh chọn gộp thư viện đọc mã vào gói tải ban đầu và sửa đặc tả. Với camera, Linh chọn thêm nút "Chụp mã QR", tự thử trên điện thoại, thấy ảnh chụp không đọc được mã nên quyết định gỡ nút này.

**AI đã làm**

Claude Code tái hiện và sửa hai lỗi: giữ mã QR trong lúc kiểm lại quyền, và nạp sẵn thư viện `jsqr` để không phụ thuộc tệp của bản phát hành cũ. Claude Code viết kiểm thử, cập nhật đặc tả với các quyết định DEC-QRP-24 đến DEC-QRP-27, thêm rồi gỡ nút chụp mã theo quyết định của Linh. Sau phát hành, Linh xác nhận rời cửa sổ không còn tạo mã mới. Quét bằng camera hệ thống vẫn ghép được; trình quét ngay trong trang nằm ngoài phạm vi. [PR #129](https://github.com/nguyentronglinh045/pos-cafe/pull/129), [PR #130](https://github.com/nguyentronglinh045/pos-cafe/pull/130), [PR #131](https://github.com/nguyentronglinh045/pos-cafe/pull/131), [PR #132](https://github.com/nguyentronglinh045/pos-cafe/pull/132), [PR #138](https://github.com/nguyentronglinh045/pos-cafe/pull/138), [PR #140](https://github.com/nguyentronglinh045/pos-cafe/pull/140)

### AI-T12-LINH-02 — Đồng bộ màn thu tiền mang đi với màn thanh toán tại bàn

**Yêu cầu đã giao**

Linh thấy thanh toán tại bàn và mang đi có giao diện khác nhau trong khi mong đợi dùng lại một màn. Linh yêu cầu xem trước giao diện sau đồng bộ, chọn giữ bản đồng bộ, giữ các luật của bán mang đi, rồi giao hoàn thiện, cập nhật tài liệu và phát hành.

**AI đã làm**

Claude Code xác định hai luồng đã chung một màn nhưng mang đi bật chế độ riêng, sửa để hai luồng cùng bố cục và giữ quy tắc thu toàn đơn, không chọn món để tách, không in tạm tính. Kiểm thử và CI đạt, bản sửa lên bản demo sau khi Linh duyệt. Sau phát hành mới kiểm phiên bản và nội dung gói, chưa thao tác màn thanh toán trên bản demo. [PR #139](https://github.com/nguyentronglinh045/pos-cafe/pull/139), [PR #141](https://github.com/nguyentronglinh045/pos-cafe/pull/141)

### AI-T12-LINH-03 — Gợi ý tiền khách đưa theo số phải trả

**Yêu cầu đã giao**

Linh nêu vấn đề nút +20k và +50k cộng thêm vào tổng đơn thay vì nhập nhanh mệnh giá. Sau khi xem so sánh cách làm của các phần mềm khác, Linh chọn gợi ý theo số phải trả, hỏi khả năng bao phủ trường hợp thực tế của kiểm thử, và yêu cầu thêm ca cho trả một phần số lượng và ngay sau khi tách đơn.

**AI đã làm**

Claude Code so sánh các phương án, viết hàm gợi ý "Đúng tiền" kèm tối đa bốn mức làm tròn lên, thêm kiểm thử bảng ca và kiểm thử quét toàn dải, rồi cập nhật tài liệu. Bảng ví dụ trong kế hoạch ban đầu có hai dòng sai quy tắc và ba kỳ vọng trong kiểm thử viết sai; Claude Code tự rà và sửa trước khi chạy. Chưa kiểm với giá bán thật trên thiết bị thật. [PR #142](https://github.com/nguyentronglinh045/pos-cafe/pull/142), [PR #143](https://github.com/nguyentronglinh045/pos-cafe/pull/143), [PR #144](https://github.com/nguyentronglinh045/pos-cafe/pull/144)

### AI-T12-LINH-04 — Đánh dấu đơn mở từ ngày trước trên sơ đồ bàn

**Yêu cầu đã giao**

Linh gửi ảnh hai đơn đang mở cùng số "#1" và hỏi ý nghĩa. Sau khi nghe giải thích, Linh chọn sửa thẻ đơn để phân biệt đơn tồn, xem giao diện trên bản giả lập rồi cho mở PR, cập nhật tài liệu và phát hành.

**AI đã làm**

Claude Code xác định số bill đánh lại từ 1 mỗi ngày kinh doanh, sửa thẻ đơn để đơn mở từ ngày trước có màu cảnh báo, kèm ngày và được xếp lên đầu. CI đạt, bản sửa lên bản demo sau khi Linh duyệt. Ngày hiển thị suy từ thời điểm tạo đơn nên có thể lệch nếu quán đổi múi giờ. [PR #145](https://github.com/nguyentronglinh045/pos-cafe/pull/145), [PR #146](https://github.com/nguyentronglinh045/pos-cafe/pull/146), [PR #147](https://github.com/nguyentronglinh045/pos-cafe/pull/147), [PR #148](https://github.com/nguyentronglinh045/pos-cafe/pull/148)

### AI-T12-LINH-05 — Nâng parse5 để vá cảnh báo bảo mật chặn CI

**Yêu cầu đã giao**

Linh đặt điều kiện chỉ merge khi CI đạt. Khi CI bị chặn do cảnh báo bảo mật của `parse5`, Linh chọn mở PR riêng để nâng thư viện này.

**AI đã làm**

Claude Code nâng `parse5` lên 8.1.1. Bản đầu thiếu cập nhật mã băm trong chính sách phát hành; lượt review AI phát hiện và Claude Code sửa. Thư viện chỉ dùng khi chạy kiểm thử. Còn ba cảnh báo mức trung bình của `vitest`, dưới ngưỡng chặn. [PR #154](https://github.com/nguyentronglinh045/pos-cafe/pull/154)

### AI-T12-LINH-06 — Sửa đếm ngược gửi lại mã đôi khi hiện dư 1 giây

**Yêu cầu đã giao**

Linh giao xử lý kiểm thử đỏ ngẫu nhiên do đếm ngược hiện 31 thay vì 30 giây, với ràng buộc không nới kiểm thử, không thêm lượt chạy lại và không cho gửi lại sớm hơn hạn của máy chủ.

**AI đã làm**

Claude Code tái hiện lỗi làm tròn số thực, tách hàm đếm ngược dùng chung cho quên PIN, đổi email và chuyển quyền, thêm kiểm thử cố định đồng hồ. Đếm ngược khóa PIN nhân viên còn công thức cũ, chưa sửa vì ngoài phạm vi. Chưa thử tay trên trình duyệt. [PR #155](https://github.com/nguyentronglinh045/pos-cafe/pull/155)

### AI-T12-LINH-07 — Tìm và sửa lỗi CI đỏ ngẫu nhiên dù mọi kiểm thử đạt

**Yêu cầu đã giao**

Giữa tìm lỗi gốc và chạy lại CI để phát hành ngay, Linh chọn tìm lỗi gốc trước.

**AI đã làm**

Claude Code chạy lặp bước kiểm thử 32 lần trên CI, bắt được lỗi hẹn giờ rung ở màn nhập PIN không được hủy khi rời màn, rồi sửa và thêm kiểm thử. Ban đầu Claude Code nghi bản nâng `parse5` là nguyên nhân; lượt chẩn đoán bác bỏ giả thuyết này. Ba lượt CI đỏ trước đó không lưu lỗi gốc nên chưa chứng minh được cùng nguyên nhân. [PR #156](https://github.com/nguyentronglinh045/pos-cafe/pull/156)

### AI-T12-LINH-08 — Phân biệt "đang kiểm tra quyền" với "kiểm tra thất bại"

**Yêu cầu đã giao**

Từ lỗi Lâm ghi nhận trên iPad ở PR #127, Linh chọn đổi câu báo trong lúc kiểm quyền, giữ câu lỗi cho trường hợp thất bại.

**AI đã làm**

Claude Code sửa màn che để hiện "Đang kiểm tra quyền…" khi đang kiểm; câu lỗi và nút Thử lại chỉ hiện khi kiểm thất bại, quá 5 giây hoặc mất mạng. Claude Code bổ sung câu trả lời vào báo cáo của Lâm và cập nhật đặc tả; lượt review AI phát hiện ba chỗ ghi sai tổng số thông báo, đã sửa. Hành vi mới chỉ kiểm trên dữ liệu giả lập, chưa thử lại trên iPad. [PR #157](https://github.com/nguyentronglinh045/pos-cafe/pull/157), [PR #158](https://github.com/nguyentronglinh045/pos-cafe/pull/158)

### AI-T12-LINH-09 — Rà soát và cập nhật tài liệu SRS/SDD

**Yêu cầu đã giao**

Ngày 10/12/2026, Linh giao Claude Code rà gói SRS/SDD do thành viên khác soạn, đối chiếu với mã nguồn và tài liệu mới nhất, rà hai lần rồi sửa các mục mức Cao và Trung bình. Ngày 19/12/2026, Linh giao so sánh bản Word nộp riêng với mã nguồn, sửa các chỗ lệch và vẽ lại Hình 1.2. Ngày 22/12/2026, Linh giao rà lại toàn bộ số liệu theo phiên bản mã nguồn đã khóa và tạo bản cập nhật.

**AI đã làm**

Ngày 10/12, Claude Code dùng các subagent rà ba lượt, lập danh sách phát hiện, sửa các mục Cao và Trung bình, viết lại một số đoạn và vẽ lại sơ đồ trong bản 1.1. Lượt sửa cuối của ngày này chưa có review độc lập. Ngày 19/12, Claude Code đối chiếu bản Word với `main@db7fcc3`, bổ sung phần ghép bằng mã QR và thông tin bản demo, vẽ lại Hình 1.2. Ngày 22/12, Claude Code đối chiếu với `main@d3eef2f`, sửa các chỗ thiếu hoặc sai (giới hạn nhập sai PIN, quên PIN trên bản demo, màn thu tiền, luồng phát hành, CX-01), chỉnh Hình 1.2, 2.1, 2.7, 2.13 và vẽ lại Hình 2.14. Kết quả dựa trên đọc mã nguồn và hồ sơ, không chạy lại kiểm thử khi biên soạn.
