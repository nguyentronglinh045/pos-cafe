# Khai báo sử dụng AI — Võ Văn Ngọc — Tuần 08

### AI-T08-NGOC-01 — Kiểm thử tương tác trên giao diện Chromium cho N01-11, N01-12 và Bán mang đi 568×320, lập phiếu tuần 8

**Yêu cầu đã giao**

Ngọc giao AI agent thực hiện lượt kiểm thử tương tác trực tiếp trên giao diện Chromium với bản mock POS Cafe (mốc `2e57649`, vai trò Thu ngân với mã quán và mã số nhân viên demo `[đã che: PIN]`) cho hai ca N01-11, N01-12 và màn Bán mang đi 568×320 CSS px, chụp ảnh sau từng thao tác và lập biên bản đối chiếu với lượt Playwright tự động. Ngọc yêu cầu không bấm hoàn tất thanh toán hay gửi đơn, ghi rõ các sai khác môi trường (mở màn 568×320 trong iframe cùng origin ở zoom 100%, dùng chuột và bàn phím thay vì thiết bị cảm ứng thật) và nêu rõ kết quả này không thay cho lượt Ngọc trực tiếp thao tác tay hay kết luận CX-02, CX-03 đã sửa xong.

**AI đã làm**

AI agent chạy thao tác giao diện trên Chromium, xuất 29 ảnh minh chứng mới trong `ngoctuan8/anh/` cùng biên bản `ngoctuan8/phieu-chay-tay-da-kiem.md` và bản Word tương ứng. Lượt kiểm ghi nhận N01-11 khớp 4/4 bước (B4 vẫn mang nhãn **Bỏ đơn**, chờ CX-03), N01-12 khớp 7/7 bước (B5 chưa hiện nút **Đúng tiền** khi thiếu tiền, chờ CX-02) và màn Bán mang đi khớp 8/8 thao tác nhưng cần cuộn dọc rồi cuộn ngang mới bấm được nút ở khung Chi tiết. [PR #60](https://github.com/nguyentronglinh045/pos-cafe/pull/60) · [PR #63](https://github.com/nguyentronglinh045/pos-cafe/pull/63) · [Phiếu kiểm tuần 8](https://github.com/nguyentronglinh045/pos-cafe/blob/ed2e616611791cdcf3f4c5bc59babddda8177060/ngoctuan8/phieu-chay-tay-da-kiem.md)
