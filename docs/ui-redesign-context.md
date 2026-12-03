# UI Redesign Context

> Cập nhật điều hướng 25/10/2026: B01/B02/B03 đã tích hợp vào main711a22e. Đây là nguyên tắc/context thiết kế, không phải backlog yêu cầu remake lại. Dùng [operator workflow trên main](https://github.com/nguyentronglinh045/pos-cafe/blob/main/ui-remake/README.md) và [screens](screens.md) cho runtime hiện hành.


File này là context gọn để đưa cho Gemini/Stitch hoặc agent UI trước khi tạo ảnh/mockup/code UI mới. Mục tiêu là redesign thẩm mỹ và UX, không đổi backend trước.

## Mục Tiêu

- Làm POS Cafe nhìn chuyên nghiệp hơn, thân thiện thao tác hơn và hợp môi trường quán cà phê.
- Ưu tiên POS core trước vì người dùng nhìn nhiều nhất: floor view, order drawer, payment drawer, takeaway.
- Giữ workflow hiện có; không redesign bằng cách đổi logic/backend trước. Riêng Mang đi dùng luồng F04 đã chốt ở mục 4 bên dưới.

## Nguyên Tắc UI

- Ngôn ngữ UI: tiếng Việt.
- Single URL app; navigation là internal state/drawers.
- Landscape-first: desktop, tablet landscape, phone landscape usable; portrait hiện rotate guidance.
- Tối đa hai vùng nội dung chính trên mỗi màn.
- POS/admin nên dense, operational, scan-friendly; không làm landing/marketing style cho màn vận hành.
- Không đưa từ nội bộ vào UI người dùng: mock, seed, DB, MVP, Draft, tombstone, Supabase, void.
- Không thêm dashboard top nav hoặc category rail kiểu mock ngoài nếu không khớp workflow hiện tại.

## Màn Ưu Tiên

1. **POS Floor View:** giúp nhân viên nhìn nhanh bàn trống, bàn đang phục vụ và đơn tại bàn đang mở. Nháp mang đi của F04 nằm trong phiên người bán; khi đã thu tiền, tra đơn ở Lịch sử chung.
2. **Order Drawer:** chọn món/option nhanh, cart rõ, dirty/closed states rõ nhưng không nặng.
3. **Payment Drawer:** touch-first, tổng tiền và hành động hoàn tất luôn nổi bật, nhập tiền nhanh, receipt compact.
4. **Mang đi (F04/T11, chốt 03/12):** mở thẳng chọn món; dùng lại giỏ và màn thu tiền. Các mock danh sách/chi tiết và ảnh drawer bên dưới mô tả giao diện trước thay đổi. [Phạm vi thiết kế hiện hành](../openspec/changes/streamline-takeaway-checkout/specs/takeaway-checkout/spec.md)

## Dữ Liệu Contract Tối Thiểu

- Current employee và role.
- Floor areas, tables, decor, table status.
- Open orders, order number, order type, total, table mapping.
- Menu categories, items, option groups, option values.
- Cart lines, quantity, note, subtotal/total.
- Payment amount, received amount, change/remaining, payment status.
- Loading/error/empty/blocked/dirty states.

## Screenshot Checklist

Nhánh docs có giữ một số ảnh/JSON/trace làm evidence có source; không đưa output mới vào mặc định. Khi cần artefact/mockup mới, chụp lại các màn được liệt kê ở [screenshots/current/](screenshots/current/) và ưu tiên:

- `07-pos-floor-view.png`
- `08-order-drawer-new-draft.png`
- `10-order-drawer-existing-order.png`
- `11-payment-drawer-normal-cash.png`
- `12-payment-drawer-insufficient-cash.png`
- `13-takeaway-drawer.png`

Các màn còn lại dùng để hiểu pre-login, admin drawer, settings và optional/future screens.

## Điều Không Cần Làm Trong Redesign Ảnh

- Không thiết kế QR/e-wallet processing như đã hoàn chỉnh.
- Không đưa kitchen role/queue vào navigation hoặc màn nhân viên hiện hành; đây là future-only scaffold, chưa có backend.
- Không thêm discount/voucher nếu không có yêu cầu mới.
- Không đổi data model hoặc flow transaction.
- Không che mất thông tin POS quan trọng bằng hero/illustration lớn.
