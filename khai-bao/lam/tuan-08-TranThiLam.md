# Khai báo sử dụng AI — Trần Thị Lâm — Tuần 08

### AI-T08-LAM-01 — Kiểm thử bổ sung giao diện Owner Create ở 5 kích thước màn hình, thử patch CSS 44px và lập báo cáo tuần 8

**Yêu cầu đã giao**

Lâm giao AI agent kiểm thử giao diện luồng Tạo quán mới (Owner Create) trên bản mock ở 5 kích thước màn hình (1366×768, 1024×600, 844×390, 740×360 và 390×844), chạy bộ smoke `smoke:owner-create` cùng các bài test đơn vị liên quan, kiểm tra nhập OTP sai và đúng, sao chép và xác nhận lưu Store Key, ghép thiết bị, chụp ảnh minh chứng và thử điều chỉnh CSS chiều cao vùng chạm tối thiểu 44px ở màn hình thấp. Khi môi trường chạy thiếu tệp trình duyệt `chromium_headless_shell-1223`, Lâm yêu cầu phân loại đúng là lỗi môi trường chứ không tính là lỗi nghiệp vụ, chỉ dùng dữ liệu giả của fixture (`[đã che: email]`, `[đã che: PIN]`) và ghi rõ các ca chưa chứng thực được bằng giao diện thực.

**AI đã làm**

AI agent chạy 39/39 test Vitest đạt trên 4 tệp và `npm run build` thành công, kiểm tra tương tác giao diện từ L08-01 đến L08-08 trên Chromium qua khung nhìn CSS chuẩn cho cả 5 kích thước, thử patch CSS trong `src/tailwind.css` nâng nút chạm lên tối thiểu 44px và giảm cuộn dọc tại 740×360 từ 105px xuống 60px (form) và từ 83px xuống 50px (OTP sai). AI agent tổng hợp `lamtuan8/bao-cao-lam-tuan8-owner-create.md`, bản Word tương ứng và 16 ảnh JPEG minh chứng, ghi rõ giới hạn về F5 khi xác minh chưa rõ, hết hạn OTP 10 phút thực tế và thiết bị cảm ứng thật. [PR #59](https://github.com/nguyentronglinh045/pos-cafe/pull/59) · [PR #64](https://github.com/nguyentronglinh045/pos-cafe/pull/64) · [Báo cáo tuần 8 của Lâm](https://github.com/nguyentronglinh045/pos-cafe/blob/526ac15bbd557ffff0cd0337eb2762942d3bb3a5/lamtuan8/bao-cao-lam-tuan8-owner-create.md)
