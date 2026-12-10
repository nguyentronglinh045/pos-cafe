# Khai báo sử dụng AI — Trần Thị Lâm — Tuần 07

### AI-T07-LAM-01 — Thiết kế lại giao diện luồng tạo quán mới (Owner Create) thành 2 khung toàn trang, 4 trạng thái

**Yêu cầu đã giao**

Lâm giao trợ lý AI thiết kế lại giao diện luồng Tạo quán mới (Owner Create) thành hai khung toàn trang với bốn trạng thái gồm khung nhập liệu (**Tạo quán mới**, **Xác minh email**) và khung kết quả (**Tra trạng thái**, **Kết quả và lưu Store Key**), bổ sung thanh bước, cột hướng dẫn, lỗi theo từng trường, ô nhập OTP cỡ lớn và thẻ trạng thái theo màu. Lâm yêu cầu giữ nguyên toàn bộ handler, logic `useOwnerCreateCloseout`, các thuộc tính `data-testid` cũng như màn Ghép thiết bị và màn nhập mã nhân viên hiện có, đồng thời kiểm tra build và bài test đếm ngược gửi lại OTP trước khi tạo commit.

**AI đã làm**

Trợ lý AI tạo mới `src/app/screens/OwnerCreateFrame.tsx` và cập nhật `src/app/screens/OwnerCreateRequestScreen.tsx` theo bố cục hai khung bốn trạng thái, giữ nguyên logic đóng luồng và `data-testid`, chạy kiểm tra `npm run build` và bài test chờ gửi lại OTP đạt trên nhánh `lam-tuan-7` (`6b6260a`), hợp nhất vào `main` qua PR #46. [PR #46](https://github.com/nguyentronglinh045/pos-cafe/pull/46) · [Commit `6b6260a`](https://github.com/nguyentronglinh045/pos-cafe/commit/6b6260a3c84f85b25f4a5c3eb0b841e9b2d05ee9)
