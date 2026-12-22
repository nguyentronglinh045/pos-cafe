# Khai báo sử dụng AI — Võ Văn Ngọc — Tuần 11

### AI-T11-NGOC-01 — Kiểm tra tự động chức năng in, bán mang đi và hai lỗi CX-02, CX-03

**Yêu cầu đã giao**

Theo kế hoạch kiểm thử tuần 11, công việc gồm kiểm tra nội dung và bố cục phiếu in, thao tác bán mang đi trên màn hình giả lập cảm ứng, cách ứng dụng xử lý khi khách đưa thiếu tiền (CX-02) và khi người dùng bỏ thay đổi trên đơn đã gửi (CX-03). Chuẩn bị phiếu để nhóm kiểm tra lại trên thiết bị thật.

**AI đã làm**

Ngày 17/12, Claude Code viết và chạy `kiem-tuan-11.mjs` bằng Playwright trên Chrome với dữ liệu giả tại `cc33494`. Trong 37 mục kiểm tra, 25 mục đạt và 12 mục khác mong đợi. Có 10 mục liên quan đến CX-02 và CX-03. Hai mục còn lại là hiện tượng mất lần bấm sau khi in bằng hộp thoại giả và bốn nút tiền nhanh hẹp hơn 44 px ở màn hình 568×320. Claude Code soạn `phieu-chay-tay.md` gồm 12 bước in trên PT-210, 9 bước bán mang đi và 8 bước kiểm tra CX-02, CX-03. Lượt tự động chưa kiểm tra bản in giấy. [Mã nguồn trước khi sửa](https://github.com/nguyentronglinh045/pos-cafe/commit/cc334944a3ae274434ed15439ccfea22df8abc32) · [Phạm vi sửa lỗi trong PR #102](https://github.com/nguyentronglinh045/pos-cafe/pull/102)

### AI-T11-NGOC-02 — Sửa giao diện thanh toán khi thiếu tiền và nhãn bỏ thay đổi trên đơn đã gửi

**Yêu cầu đã giao**

Theo phân công của nhóm, Ngọc phụ trách sửa CX-02 và CX-03. Khi khách đưa thiếu tiền, màn thanh toán phải giữ đủ năm nút tiền nhanh, tô đỏ ô nhập, cho phép xóa số tiền về 0 và khóa nút hoàn tất. Khi đóng đơn đang chỉnh sửa, nút xác nhận phải ghi “Bỏ thay đổi” với đơn đã gửi và “Bỏ đơn” với đơn mới.

**AI đã làm**

Claude Code viết mã và kiểm thử cho màn thanh toán và hộp thoại xác nhận. AI sửa thêm lỗi vùng nhập tiền che khuất hàng phím cuối và ô “Còn thiếu” ở một số kích thước màn hình. Khi chạy lại trên bản sửa cục bộ ngày 17/12, 35/37 mục đạt, gồm cả 10 mục từng lệch do CX-02 và CX-03. Hai điểm cần theo dõi về thao tác sau in và độ rộng nút vẫn còn. PR #102 ghi nhận 3 lượt Vitest liên tiếp đạt 1.481/1.481 sau một lượt có 1 ca lỗi, 90 ca smoke đạt, 56 ca bỏ qua theo cấu hình và 88/88 ca giao diện đạt trong các bộ đã chạy. Hai tệp kiểm thử B01 chưa chạy được do thiếu tệp cấu hình. [Commit `92e55e0`](https://github.com/nguyentronglinh045/pos-cafe/commit/92e55e07f3321cda779756f16ac5c7e1dd82aae1) · [PR #102](https://github.com/nguyentronglinh045/pos-cafe/pull/102)

### AI-T11-NGOC-03 — Đối chiếu phiếu và ảnh chạy tay CX-02, CX-03

**Yêu cầu đã giao**

Theo mô tả PR #101, công việc gồm soạn các bước C1–C8, đối chiếu kết quả Ngọc ghi với ảnh chụp trên bản sửa cục bộ và chuẩn bị hồ sơ minh chứng cho nhánh `docs`.

**AI đã làm**

Claude Code soạn các bước kiểm tra, đối chiếu ảnh với nội dung Ngọc ghi và soạn mô tả PR #101. Ngọc trực tiếp chạy tay trên laptop từ 09:48 đến 10:28 ngày 17/12, chụp lại C5 và C7 để bổ sung minh chứng và ghi nhận 8/8 bước đạt. Ở C7, đơn #24 vẫn có 3 dòng món với tổng số lượng 4 và tổng tiền 125.000 đồng. Hồ sơ gồm một phiếu và 9 tệp ảnh, trong đó C1 và C2 dùng cùng một ảnh. Kết quả chỉ áp dụng cho bản dùng dữ liệu giả trên laptop. [PR #101](https://github.com/nguyentronglinh045/pos-cafe/pull/101) · [Phiếu theo dõi CX-02 và CX-03](https://github.com/nguyentronglinh045/pos-cafe/blob/ce63bd7b50fc93f6e0d19965361bcbc1d602c596/ngoc-tuan-11/CX-02%20v%C3%A0%20CX-03/Phi%E1%BA%BFu%20Theo%20d%C3%B5i%20CX.md.md)

### AI-T11-NGOC-04 — Tổng hợp minh chứng kiểm thử máy in nhiệt PT-210

**Yêu cầu đã giao**

Theo PR #117, mục tiêu là lưu phiếu kiểm thử PT-01 đến PT-07 và ảnh chụp giấy in từ máy Goojprt PT-210 khổ 58 mm trên nhánh `docs`. Hồ sơ chưa có bản ghi yêu cầu cụ thể giao cho AI.

**AI đã làm**

Commit `7d3f0a8` ngày 18/12 ghi Claude Opus 5.5 là đồng tác giả của phần bổ sung một phiếu kiểm thử và 7 ảnh chụp giấy in. Ngọc trực tiếp in và kiểm tra trên máy PT-210 ngày 17/12 tại phiên bản `cf03111`. Phiếu ghi 7/7 ca đạt, gồm cấu hình máy, in phiếu bếp, phiếu tạm tính, hóa đơn tại bàn và mang đi, in lại hóa đơn và xử lý mất kết nối. [Commit `7d3f0a8`](https://github.com/nguyentronglinh045/pos-cafe/commit/7d3f0a8cc1c6ab1c4b750ab5556a91b0bd18a495) · [PR #117](https://github.com/nguyentronglinh045/pos-cafe/pull/117) · [Phiếu kiểm thử PT-210](https://github.com/nguyentronglinh045/pos-cafe/blob/1150bfcd2bf0291500682d7f066a1e89f877a367/ngoc-tuan-11/kiem%20thu%20may%20in%20PT-210/Phieu%20kiem%20thu%20thuc%20te%20may%20in%20nhiet%20PT-210.md)
