# Khai báo sử dụng AI — Nguyễn Trọng Linh — Tuần 09

### AI-T09-LINH-01 — Đổi email chủ quán độc lập theo F02

**Yêu cầu đã giao**

Linh giao Codex soạn đặc tả, triển khai và chạy kiểm thử luồng Đổi email chủ quán độc lập theo F02. Linh chốt một bản ghi audit cho mỗi quán bị ảnh hưởng. Linh yêu cầu kiểm việc tra biên nhận sau khi mất phản hồi, tải lại hoặc mở lại POS. Hạn tra là 24 giờ từ lúc máy chủ cấp mã tra tại bước yêu cầu OTP cho email mới.

Linh duyệt bộ thử gồm hai quán cùng chủ và một quán đối chứng để kiểm quyền tra, hiệu lực phiên, OTP cũ và Store Key. Trong một lượt thử, Linh nhận mã và trực tiếp xác nhận đổi email. Ngày 03/12, Linh chốt mục 14.7b theo bằng chứng staging và kiểm thử cục bộ, đồng thời yêu cầu ghi rõ các ca còn thiếu.

**AI đã làm**

Codex (GPT-6) đối chiếu yêu cầu, bổ sung đặc tả và triển khai xác minh hai email, đổi email cho các quán cùng chủ và tra biên nhận sau khi mở lại POS. Codex chạy kiểm thử PostgreSQL/Edge, giao diện và Playwright. [PR triển khai #66](https://github.com/nguyentronglinh045/pos-cafe/pull/66)

Trong một lượt staging, mỗi quán cùng chủ có một audit mới, quán đối chứng không có audit mới và hộp thư cũ nhận đúng một thư báo. Lượt đo giữ phiên ban đầu trả HTTP 426 vì công cụ kiểm thử thiếu header POS. Codex đối chiếu yêu cầu gốc và chạy lại với đúng header. Cả hai phiên chủ và phiên thu ngân đã mở trước lần đổi đều đọc được dữ liệu nghiệp vụ sau khi đổi.

Codex kiểm mất phản hồi sau khi giao dịch đã ghi. POS tra lại được biên nhận sau F5 và sau khi đóng hẳn Chromium. Phiên chủ của quán còn lại trong hai quán cùng chủ bị từ chối khi tra cùng mã. Trên staging, biên nhận tra được trước hạn và trả `unavailable` sau khi hết hạn tự nhiên. Ngưỡng đúng 24 giờ, ca giữ khóa và nộp lại OTP cũ được kiểm với Edge và PostgreSQL chạy cục bộ.

Codex cập nhật checklist và biên bản theo phạm vi Linh duyệt. Biên bản tại thời điểm chốt ghi rõ các nhánh còn thiếu bằng chứng staging, gồm quyền tra của phiên chủ mới sau chuyển quyền, bước tạo xong quán bằng địa chỉ trước đổi và một số ca quyền, riêng tư, giao thoa. [Biên bản nghiệm thu và các nhánh còn thiếu](https://github.com/nguyentronglinh045/pos-cafe/blob/c49754c1982e31e0a547b3e0f36826067af77f7d/docs/workflow/tasks/t09-doi-email-chu-2026-12-01.md#chot-147b-20261203)

### AI-T09-LINH-02 — Chốt, triển khai và kiểm thử đơn mang đi F04/T11

**Yêu cầu đã giao**

Linh chốt đơn mang đi là đơn không gắn bàn và được tra trong Lịch sử chung. Màn Mang đi dùng để chọn món và vào thẳng màn thanh toán. Quay lại từ màn thanh toán giữ nháp. Thoát hoặc tải lại trước khi xác nhận thì bỏ nháp. Linh chốt chỉ lưu đơn khi xác nhận thu tiền, in bill đã trả sau đó và yêu cầu người thao tác có cả quyền tạo đơn lẫn thu tiền. Linh duyệt 18 ca, cho phép triển khai staging và trực tiếp ghép quán thử cho lượt kiểm bổ sung.

**AI đã làm**

Codex đối chiếu cam kết và mã đang chạy, đồng bộ đặc tả và triển khai luồng dùng lại màn thanh toán. Codex chạy kiểm thử giao dịch, phân quyền, mất nháp và hồi quy đơn tại bàn. Trên staging, Codex kiểm thu tiền, đối soát đơn và khoản thu, mở bản xem trước của Chrome, tra Lịch sử và mở lại bill. Giao diện ngang được kiểm ở 568 × 320 CSS px mô phỏng. Điện thoại và máy in thật vẫn cần kiểm. [PR #70](https://github.com/nguyentronglinh045/pos-cafe/pull/70) · [Biên bản F04/T11](https://github.com/nguyentronglinh045/pos-cafe/blob/ac3e381dfb845912fef4dc28b72a1a4722196a38/docs/workflow/tasks/t11-f04-ban-mang-di-2026-12-03.md)

### AI-T09-LINH-03 — Đồng nhất số đơn trong Lịch sử theo CX-04

**Yêu cầu đã giao**

Linh duyệt dùng số đơn do hệ thống cấp và nhóm danh sách theo ngày kinh doanh. Khi xem giao diện, Linh yêu cầu bỏ ngày bị lặp ở dòng số đơn và giữ ngày ở dòng dưới. Linh duyệt merge và trực tiếp duyệt phát hành bản CX-04 lên demo.

**AI đã làm**

Codex đổi số hiển thị trong danh sách, chi tiết, thao tác sao chép và xác nhận hủy. Codex kiểm với dữ liệu mock rằng số đơn giữ nguyên khi lọc hoặc phân trang, hai đơn trùng số ở ngày khác nhau vẫn được nhận diện đúng và số khớp với bill. Bản demo đã phát hành. Lượt kiểm trên demo xác nhận trang và màn ghép thiết bị mở được. Hồi quy Lịch sử bằng quán thử trên demo vẫn còn. [PR #71](https://github.com/nguyentronglinh045/pos-cafe/pull/71) · [Hồ sơ CX-04](https://github.com/nguyentronglinh045/pos-cafe/blob/ac3e381dfb845912fef4dc28b72a1a4722196a38/docs/workflow/tasks/t11-f04-ban-mang-di-2026-12-03.md#triển-khai-cx-04)

### AI-T09-LINH-04 — Hiển thị phiên bản trên màn vào POS

**Yêu cầu đã giao**

Linh yêu cầu hiện mã build để người dùng tra được phiên bản đang mở. Linh duyệt vị trí ở chân màn vào POS, yêu cầu chờ CI trước khi merge và ủy quyền cho Codex duyệt phát hành Vercel.

**AI đã làm**

Codex thêm nhãn ở màn chào và màn nhập PIN. Bản Vercel lấy bảy ký tự đầu của mã commit khi build. Codex kiểm cả hai màn với build cục bộ, gồm điện thoại ngang 568 × 320 CSS px. Sau phát hành, Codex xác nhận màn chào công khai hiện **Phiên bản 0.1.0 · 29852a5**, khớp commit đang phục vụ. [PR #72](https://github.com/nguyentronglinh045/pos-cafe/pull/72) · [Workflow phát hành](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/47268138656)
