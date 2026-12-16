# Khai báo sử dụng AI — Trần Thị Lâm — Tuần 03

### AI-T03-LAM-01 — Làm lại giao diện màn hình Thanh toán (B03), soạn đặc tả OpenSpec remake-b03 và chạy cổng kiểm thử UI

**Yêu cầu đã giao**

Lâm giao trợ lý AI dựa trên ảnh thiết kế tham chiếu `B03_thanh_toan_don_hang.png` để soạn bộ 7 tài liệu đặc tả OpenSpec `openspec/changes/remake-b03/`, dựng bản tham chiếu chuẩn hóa chờ duyệt trước khi sửa mã nguồn, rồi hiện thực lại giao diện màn hình Thanh toán (`B03`) theo bố cục hóa đơn bên trái và thu tiền bên phải, hỗ trợ màn hình ngang từ 568×320. Lâm yêu cầu giữ nguyên toàn bộ logic tính phụ thu, chọn món/số lượng, thanh toán toàn bộ hoặc một phần, kiểm quyền `payment.take` và giao thức chống ghi trùng, chỉ bật phương thức Tiền mặt, tách riêng nhánh mã nguồn với nhánh tài liệu và phân loại rõ các phát hiện `ui-audit` nằm ngoài phạm vi B03.

**AI đã làm**

Trợ lý AI soạn bộ 7 tệp đặc tả `openspec/changes/remake-b03/` cùng 11 biên bản tiếp nhận, kiểm toán, xác thực và bàn giao trên nhánh tài liệu (`59a9d8c`); cập nhật `PaymentDrawer.tsx`, `PaymentSummaryPane.tsx`, `PaymentCashierPane.tsx`, `paymentShared.tsx`, thêm `paymentRemake.css`, `PaymentIcon.tsx`, `useDialogFocus.ts`, `usePaymentViewport.ts` và bộ kiểm thử `tests/ui-remake/b03/payment.spec.ts` trên nhánh mã nguồn (`a2a619a`); chạy đạt build, 643/643 unit/component test, 37/37 responsive test (20 viewport × 3 trạng thái), 35 mock smoke test và phân loại 29 nhóm phát hiện `ui-audit` có sẵn ngoài B03. [Commit mã nguồn `a2a619a`](https://github.com/nguyentronglinh045/pos-cafe/commit/a2a619a1144c71e1a73f6328071c422e5750cc2e) · [Commit tài liệu `59a9d8c`](https://github.com/nguyentronglinh045/pos-cafe/commit/59a9d8cb0dcaae6eda3463977df5bb6ca013d0fc)
