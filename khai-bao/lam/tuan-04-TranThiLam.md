# Khai báo sử dụng AI — Trần Thị Lâm — Tuần 04

### AI-T04-LAM-01 — Rà soát chất lượng, phạm vi và liên kết của 12 nguồn tài liệu đặc tả S01–S12 (L01)

**Yêu cầu đã giao**

Lâm dùng Claude Code và ChatGPT rà soát 12 nguồn tài liệu và đặc tả `S01`–`S12` tại nhánh `docs` (`9fbd686`) về tiêu đề, phạm vi, phiên bản nguồn, liên kết nội bộ và cách diễn đạt; yêu cầu tách riêng kết quả đọc bản trích offline với kết quả mở kiểm tra 12 đường dẫn trực tuyến trên GitHub, dẫn cụ thể số dòng cho từng điểm khó hiểu hoặc chưa nhất quán và ghi chú minh bạch ở đầu tài liệu phần nào do AI thực hiện để không gán giờ chạy của AI thành giờ tự đọc của sinh viên.

**AI đã làm**

Claude Code soạn nháp nhận xét cho `S01`–`S04` (`Q-L01-01` đến `Q-L01-08`); ChatGPT đọc đủ 12 nguồn `S01`–`S12`, xác nhận 12/12 đường dẫn trên GitHub mở được, bổ sung các phát hiện `Q-L01-09` đến `Q-L01-16` (như cách hiểu chữ "số đơn" ở `S02`, hai mốc đối chiếu tiền khách đưa ở `S04`, hiệu lực lịch sử của `S06` so với `S01`, thiếu tài liệu ánh xạ quyền với nút giao diện) và cập nhật `L01/L01-ra-lien-ket.md` đến bản `r09`. [Commit `7496a21`](https://github.com/nguyentronglinh045/pos-cafe/commit/7496a21732e7c8037e61de46c4533d7f708eff8d)

### AI-T04-LAM-02 — Đối chiếu nguồn đặc tả và tổng hợp 8 góp ý cho bộ kịch bản hồi quy N01 của Ngọc (L04)

**Yêu cầu đã giao**

Lâm giao ChatGPT đối chiếu 8 kịch bản kiểm thử hồi quy `N01-01` đến `N01-08` do Ngọc xây dựng với bộ 12 nguồn đặc tả `S01`–`S12` để lập bảng góp ý `L04-01` đến `L04-08`, tách rõ các kết quả mong đợi có căn cứ đặc tả hiện hành với các chi tiết chỉ nằm ở tài liệu lịch sử `S06` hoặc suy diễn ngoài nguồn, đồng thời cập nhật kết quả thống nhất trên bản `N01 r02` (Lâm xác nhận đồng ý 8/8 ca tối 29/10/2026).

**AI đã làm**

ChatGPT biên soạn và cập nhật bảng đối chiếu 8 kịch bản trong `L04/L04-ra-kich-ban.md` cùng mục tổng hợp trong `README.md` tuần 4, nêu rõ căn cứ đề nghị bỏ kết quả mong đợi màn đơn tự đóng ở `N01-03`, bỏ ý không tự chọn lại tất cả khi không có bước tải lại ở `N01-05`, giữ yêu cầu xóa lựa chọn sau khi tách đơn có tải lại ở `N01-06` và phân biệt ẩn nút khi thiếu quyền với khóa nút ở `N01-08`. [Commit `7496a21`](https://github.com/nguyentronglinh045/pos-cafe/commit/7496a21732e7c8037e61de46c4533d7f708eff8d)
