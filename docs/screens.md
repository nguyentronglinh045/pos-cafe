# Màn hình và luồng vào

[Chỉ mục các đợt UI](ui-evolution.md) nối quyết định/spec/reference và evidence trước–sau; mô tả hiện hành dùng source main711a22e.


Bản đồ màn theo `main@711a22e`, đối chiếu 25/10/2026. Quyền và dữ liệu nêu dưới đây là contract trong code, chưa thay nghiệm thu backend. [Features](features.md) mô tả nghiệp vụ; [handoff UI](workflow/tasks/ui-main-docs-integration-2026-10-25.md) giữ kết quả và giới hạn thiết bị thật.

Nguồn chung: [App.tsx:73](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/app/App.tsx#L73), [PasscodeScreen:42](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/app/screens/PasscodeScreen.tsx#L42), [registry:22](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/app/shell/AppShell.tsx#L22), [quyền mở màn:17](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/app/permissionUi.ts#L17).

**Quy tắc chung về quyền** (chốt 08/11/2026): thiếu quyền làm việc gì thì nút hoặc lối vào dẫn tới việc đó phải bị ẩn hoặc vô hiệu hóa, không cho truy cập; server vẫn kiểm lại quyền. Chi tiết và bảng tra ở [hồ sơ 08/11](workflow/tasks/team-week05-answers-2026-11-08.md#nút-theo-quyền).

Mục 2–4 cập nhật ngày 17/11 theo luồng T06 trên Protected Preview và staging. [Bằng chứng giao diện](workflow/tasks/g01-g10-t06-staging-inventory-2026-11-17.md).

## 1. Landing

Chọn ghép quán hoặc tạo quán. Đây là pre-login, chưa có authority nhân viên. Câu phụ của nút "Đã có quán" ghi người dùng có thể nhập Store Key hoặc ảnh mã QR.

Nhãn phiên bản ở chân màn Landing và màn nhập PIN lấy số phiên bản từ ứng dụng và hiển thị thêm bảy ký tự đầu của mã commit khi bản build có mã. [Phạm vi và trạng thái phát hành](workflow/tasks/ui-build-version-2026-12-04.md).

## 2. Store Pairing

Nhập Store Key để ghép thiết bị, sau đó chọn nhân viên và nhập PIN. Từ ngày 16/12/2026 màn này còn nhận mã QR: mở link trong mã thì màn hiện "Đang ghép máy bằng mã QR…" rồi sang màn nhập PIN; nút "Nhập ảnh mã QR" đọc ảnh mã trên máy, chỉ bật khi máy chưa ghép. Trong một lượt ghép, các nút khác bị tắt; bỏ lượt thì app tải lại trang. Ghép trong trình duyệt nhúng như Zalo thì màn nhập PIN nhắc rằng mở POS Cafe bằng Chrome hoặc Safari lần sau sẽ phải ghép lại. [Change QR](../openspec/changes/add-qr-device-pairing/proposal.md). Sau khi lưu Store Key trên màn tạo quán, máy đang tạo cũng về màn Ghép thiết bị với ô trống. Hai vòng TC-OWNER-104 đã dùng máy khác để ghép và vào POS. [Bằng chứng ghép](workflow/tasks/g01-g10-t06-staging-inventory-2026-11-17.md).

## 3. Create Store Form & Success

Trên Protected Preview T06, nhập email, tên quán, địa chỉ tùy chọn, PIN chủ tự chọn và lựa chọn dữ liệu mẫu. Bấm **Gửi mã**, nhập OTP trong thư rồi bấm Xác nhận. UI báo mã sai, hết hạn hoặc vượt số lần thử. Nút **Gửi lại** mở theo mốc server. Tải lại trước Xác nhận đưa form về trạng thái ban đầu. Sau Xác nhận, ứng dụng dùng mã tra đã lưu để đọc trạng thái lượt cũ.

Khi tạo thành công và đủ điều kiện giao key, màn kết quả hiển thị Store Key và nút sao chép. **Tôi đã lưu Store Key** đóng lượt nhận key và đưa về Ghép thiết bị. Tra trạng thái sau tải lại chỉ hiện kết quả. Chủ dùng PIN đã chọn sau khi ghép. Khi seed đang xử lý, POS chờ trạng thái sẵn sàng. Nếu seed đã rollback và cần xử lý, phiên chủ đủ điều kiện có thể thử lại hoặc bỏ mẫu. Hai nhãn dữ liệu giả trên Preview đang chờ sửa. [Màn kết quả](https://github.com/nguyentronglinh045/pos-cafe/blob/610f198d96765b01f3e0058bd793ccf5164a44a2/src/app/screens/OwnerCreateRequestScreen.tsx#L152) · [Bằng chứng seed](workflow/tasks/g01-g10-t06-owner-implementation-2026-11-11.md#tc09-local-2026-11-17).

## 4. Passcode

Đọc roster tối thiểu, chọn nhân viên và nhập PIN. Phiên `normal` qua cổng sẵn sàng để vào POS. Phiên `required_pin_change` vào bước đổi PIN. Luồng tạo quán OTP dùng PIN chủ tự chọn và cấp phiên `normal` sau ghép. Bước đổi PIN vẫn áp dụng cho phiên hạn chế do luồng cấp PIN tạm tương ứng. Kitchen không được bật trong catalog.

Nhập sai từ lần 1 đến 5 hiện “PIN không đúng. Vui lòng thử lại.”; từ lần 6 đến 9 thêm số lần đã sai và số lượt còn lại. Lần sai thứ 10 hiện “PIN của <tên> đang bị chặn tới HH:MM.” theo giờ quán, đếm ngược “Còn m:ss”, và tắt mười phím số, phím xóa cùng nút Mở khoá. Chọn nhân viên khác thì bàn phím bật lại; nút “Quên mã PIN” của chủ quán vẫn dùng được. Máy chỉ biết nhân viên bị chặn sau khi gửi PIN lần đầu, nên vừa tải lại trang thì chưa hiện câu chặn. [Câu báo từng trường hợp](../openspec/changes/archive/2026-12-22-add-employee-pin-attempt-limit/usecases.md) · [PasscodeScreen.tsx:249](https://github.com/nguyentronglinh045/pos-cafe/blob/073a88a42bedf2b48c5751f9fb429ca55b0d1ba4/src/app/screens/PasscodeScreen.tsx#L249-L273).

## 5. Rotate Guidance

Màn hướng dẫn xoay thiết bị khi portrait; landscape là luồng POS vận hành.

## 6. App Shell / Left Rail

Điều hướng theo authority/catalog. Khi chưa verified, shell bị che và không tương tác; drawer mở theo quyền của purpose, không theo bảng admin/cashier cũ.

## 7. POS Floor View

B01: sơ đồ theo khu/tầng, dải khu cuộn ngang (mỗi nút ghi tên khu và số bàn trống, trên điện thoại chỉ còn tên khu và tổng số bàn), bàn/decor và đơn đang mở. floor.view cho dữ liệu vận hành; mở đơn/thanh toán kiểm quyền thích hợp, kể cả nhánh chỉ có quyền thu tiền.

## 8. Order Drawer

B02: menu và giỏ hàng, modifier/số lượng/ghi chú, nháp và gửi đơn. Gọi thêm giữ giá dòng cũ, phần mới lấy quote hiện tại; có trạng thái stale/closed, dirty và lệnh chưa rõ kết quả.

## 9. Payment Drawer

B03: console tiền mặt và danh sách món chọn trả. Mặc định chọn tất cả; chọn một dòng khởi tạo một sản phẩm, nút + xoay vòng đến giới hạn. Chặn khi thiếu tiền, không chọn món, hết quyền hoặc order lỗi/đóng; refetch không tự biến lựa chọn rỗng thành trả toàn bộ. Split tạo đơn paid độc lập, phần còn lại giữ mở; selection về rỗng để lần tiếp theo chọn chủ động.

## 10. Takeaway Drawer

Trên `main@17c6adf`, màn này liệt kê đơn mở và có nút tạo đơn. Theo [F04/T11 đã chốt](../openspec/changes/streamline-takeaway-checkout/specs/takeaway-checkout/spec.md), mục Mang đi mở thẳng giỏ mới. Quay lại từ màn thu tiền trả về đúng giỏ; thoát hẳn hoặc F5 trước xác nhận bỏ giỏ. Khi thu thành công, tra đơn ở Lịch sử chung theo quyền. Luồng mới đã có bản cục bộ, chưa lên main.

## 11. Order History Drawer

`orderHistory.view` cho danh sách và chi tiết. Lọc theo ngày, trạng thái, loại và phân trang. Theo CX-04, danh sách nhóm theo ngày kinh doanh và dùng số đơn như trên hóa đơn. Phần chi tiết ghi số đơn ở dòng chính, ngày ở dòng dưới. Hủy đơn đã thanh toán và in lại kiểm quyền riêng. [Trạng thái triển khai CX-04](workflow/tasks/t11-f04-ban-mang-di-2026-12-03.md#triển-khai-cx-04).

## 12. Employees Drawer

employee.manage và employee.permission.edit có trách nhiệm khác nhau. Catalog cung cấp manager/cashier/waiter cho editor; owner được bảo vệ. Có form hồ sơ/PIN/overrides và lỗi revision/ceiling. Không nhận toàn bộ dirty-exit đã đồng nhất với các editor khác. Ba ô PIN chỉ nhận chữ số, tối đa 6 ký tự. Khi chủ quán tự đổi PIN mà nhập sai PIN hiện tại, màn này hiện cùng cảnh báo và câu chặn như màn nhập PIN. [Mô tả tính năng](features.md#employees).

## 13. Menu Editor Drawer

menu.manage: danh mục/món/modifier, liên kết dùng chung và changeset. Ảnh món dùng staging/gateway; kiểm định dạng/kích thước và xử lý save/cancel theo contract, không upload raw qua legacy.

## 14. Floor Editor Drawer

floor.manage: khu, bàn, decor, kéo/resize/xoay, khóa và lưu changeset. Giữ logical stage1600×900, catalog asset, tombstone; không sửa trạng thái bàn do order/payment sở hữu.

## 15. Report Drawer

report.view: doanh thu, đơn paid, average ticket, top món, giờ và số/tiền paid-rồi-void theo business date. Report summary không cấp quyền xem history detail; export chưa hoạt động.

## 16. General Settings Drawer

settings.manage: thông tin quán/hóa đơn; timezone có ràng buộc owner. Purpose display phục vụ tên quán không đòi quyền quản trị settings. Mục "Ghép điện thoại bằng QR" hiện cho người có settings.manage khi máy đã ghép quán đang hoạt động: mã QR, giờ hết hạn và đếm ngược, nút sao chép và tải ảnh, lưu ý không đăng ảnh mã công khai, và nút "Hiện mã mới" khi panel dừng làm mới. [Mô tả tính năng](features.md#store--session).

## 17. Clear Demo Dialog

data.clearDemo là owner-only. Có xác nhận và điều kiện dữ liệu; chỉ dọn phần demo theo contract, không xóa tài chính/K/R1/audit hoặc dữ liệu tự tạo.

## 18. Kitchen Queue (Future-only, không đăng ký trong app)

Không có drawer kitchen trong registry. Phiếu gửi bếp chỉ preview; chưa là kitchen workflow/queue/backend.

## 19. Payment Settings / QR Drawer

settings.manage mở form preview bank/QR cục bộ; chưa persist thành xử lý thanh toán điện tử. Không coi nút lưu local là giao dịch provider.

## Drawer/Popup Contract

Portal primitives giữ lớp hiển thị; consumer quyết định đóng/dirty-exit. Authority không verified phải chặn tương tác. Không lấy ảnh/bố cục phase cũ để mô tả UI remake mới. Nguồn chi tiết: [PortalDrawer.tsx:1](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/app/components/PortalDrawer.tsx#L1), [PaymentDrawer.tsx:47](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/app/drawers/pos/PaymentDrawer.tsx#L47), [EmployeesDrawer.tsx:150](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/app/drawers/admin/EmployeesDrawer.tsx#L150), [settings/clear contract](data-model.md).
