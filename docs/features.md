# Features

Đối chiếu `main@711a22e` ngày 25/10/2026. “Có trên main” mô tả implementation, không phải nghiệm thu hoặc phát hành. [Testing](testing.md) giữ kết quả theo source; [giới hạn](limitations.md) giữ backend/deploy HOLD.

## Danh mục tra cứu

Đây là điểm vào theo tính năng; mô tả bên dưới giữ luồng/quy tắc/giới hạn. [FR/NFR](requirements.md) giữ mã yêu cầu, [quyết định](workflow/decisions.md) giữ lý do và nguồn, [bản đồ spec](spec-reconciliation.md) chỉ cách kết hợp baseline/delta. Các chỉ dấu E-UI/E-PH27/E-BACKEND nằm trong [bản đồ bằng chứng](testing.md#bản-đồ-bằng-chứng), không phải tổng PASS chung.

| Tính năng, tác nhân và hành trình | Yêu cầu / mục tiêu | Spec cần đọc | Trạng thái và giới hạn |
| --- | --- | --- | --- |
| [Store & Session](#store--session) — Xác minh OTP để tạo quán → nhận Store Key → ghép thiết bị (bằng Store Key hoặc mã QR) → PIN → POS | FR-01–03; G05/G07 | [store-onboarding](spec-reconciliation.md#store-onboarding), [change QR](../openspec/changes/add-qr-device-pairing/proposal.md) | Luồng T06 đã kiểm trên Protected Preview và staging. Giới hạn nhập sai PIN đã nghiệm thu trên domain demo ngày 22/12/2026. Ghép bằng mã QR đã kiểm trên Preview dùng staging và phát hành ngày 16/12/2026; ca điện thoại thật chưa chạy. |
| [Role & Permission](#role--permission) — Chủ/quản lý/nhân viên theo quyền; kiểm màn, đọc và hành động | FR-04; G03/G04 | [access-control](spec-reconciliation.md#access-control) | Catalog15 trong code; backend HOLD. |
| [POS Floor](#pos-floor) — Nhân viên có floor.view; xem khu/trạng thái → mở đơn hoặc làm mới | FR-06; G08 | [floor-operations](spec-reconciliation.md#floor-operations) | B01 tích hợp; kiểm UI/local theo E-UI. |
| [Order](#order) — Nhân viên có quyền; chọn món/modifier → nháp → xác nhận gửi → xem đơn/phiếu | FR-07/09/10; G02/G08 | [order-management](spec-reconciliation.md#order-management) | B02 và giao thức v1 có code; backend riêng. |
| [Ghi chống trùng và khôi phục](#ghi-chống-trùng-và-khôi-phục) — Người có quyền hiện hành; tra cứu → retry cùng K hoặc tiếp quản | NFR-01; G02 | [order-management](spec-reconciliation.md#order-management) | Phase27 có acceptance lịch sử; main mới chưa nhận full backend. |
| [Payment](#payment) — Thu ngân có quyền; chọn món/số lượng → xác nhận tiền → full/split → receipt | FR-11–13; G02/G08 | [payment](spec-reconciliation.md#payment) | B03 tích hợp; cash-only, không provider thật. |
| [Takeaway](#takeaway) — bán mang đi tại quầy | FR-08; F04/T11; G08 | [Yêu cầu đã chốt](../openspec/changes/streamline-takeaway-checkout/specs/takeaway-checkout/spec.md) | `main@17c6adf` còn mở danh sách trước. Luồng nháp → thu tiền đã có bản cục bộ, chưa lên main. |
| [Order History](#order-history) — Người có quyền đọc/void/reprint; lọc → chi tiết → thao tác được phép | FR-14/15; G03/G04 | [order-history](spec-reconciliation.md#order-history) | Snapshot và số đơn theo ngày kinh doanh (CX-04). |
| [Employees](#employees) — Owner/người có quyền; chọn/tạo nhân viên → sửa trường được phép → lưu | FR-05; G03/G07 | [employee-management](spec-reconciliation.md#employee-management) | Trần quyền/OCC; owner và non-owner có quy tắc khác. |
| [Menu Editor](#menu-editor) — Người có menu.manage; sửa danh mục/món/modifier/ảnh → lưu changes | FR-09/16; G04/G09 | [menu-management](spec-reconciliation.md#menu-management) | Ảnh cần gate dịch vụ thật; join-only sync có giới hạn. |
| [Floor Editor](#floor-editor) — Người có floor.manage; chỉnh khu/bàn/decor → lưu layout | FR-17/18 | [floor-plan-editor](spec-reconciliation.md#floor-plan-editor) | Giữ trạng thái phục vụ; source/test server riêng. |
| [Report](#report) — Người có report.view; chọn kỳ → đọc tổng hợp và các pane được phép | FR-19; NFR-01 | [reporting](spec-reconciliation.md#reporting) | Không export; quyền report không tự mở history detail. |
| [Settings & Maintenance](#settings--maintenance) — Người có quyền settings; sửa thông tin; owner clear mẫu | FR-20; G04 | [store-settings](spec-reconciliation.md#store-settings) | [R06-A/B](spec-reconciliation.md#r06-decisions): retry tại thông báo chung đã chốt; reseed sau xóa hoãn. |
| [Đồng bộ nhiều thiết bị](#đồng-bộ-nhiều-thiết-bị) — Nhân viên đang online; signal/reconnect → tải lại theo purpose | FR-21; G09 | [multi-device-sync](spec-reconciliation.md#multi-device-sync) | Có code signal/poll; chưa có SLA nguồn cuối. |
| [Tài khoản chủ và sở hữu](#tài-khoản-chủ-và-sở-hữu) — Xác minh email để tạo quán, sau đó dùng PIN trong POS | G05/G06 | [store-onboarding](spec-reconciliation.md#store-onboarding) | T06 có bằng chứng tạo quán. Quên Store Key có trên bản demo từ 16/12/2026, Quên PIN chủ quán từ 20/12/2026, chuyển quyền và đổi email từ 24/12/2026; các phần khác theo T08/T09. |

**Trạng thái chung:** các dòng có code không tự là đã nghiệm thu hoặc phát hành. E-UI kiểm candidate cùng tree với main; E-PH27 thuộc source cũ; E-BACKEND và deployment còn giữ gate. Từng quyết định được duyệt đọc tại hồ sơ chính, không suy cả danh mục đã được chủ dự án nghiệm thu từ việc đưa vào trang này. [Hồi quy tiểu luận](regression-map.md) nối phạm vi cũ, thay đổi và test/evidence cần đối chiếu.

## Store & Session

Ghép thiết bị bằng Store Key, chọn nhân viên và nhập PIN để cấp phiên. UI chỉ giữ thông tin hiển thị của phiên. Luồng T06 trên Protected Preview xác minh OTP trước khi tạo quán. Chủ chọn PIN khi điền form và dùng PIN đó sau khi ghép. Phiên bắt đổi PIN áp dụng cho luồng cấp PIN tạm tương ứng. Seed chạy theo workflow. Nếu seed đã rollback và cần xử lý, chủ đủ điều kiện có thể thử lại hoặc bỏ mẫu. Quán đã tạo vẫn tồn tại. [Màn tạo và ghép](screens.md#3-create-store-form--success) · [Bằng chứng seed và luồng chính](workflow/tasks/g01-g10-t06-staging-inventory-2026-11-17.md).

**Ghép bằng mã QR** (16/12/2026, [change](../openspec/changes/add-qr-device-pairing/proposal.md)). Người có quyền `settings.manage` trên máy đã ghép một quán đang hoạt động mở Cài đặt → "Ghép điện thoại bằng QR". Máy hiện mã QR chứa link của web kèm token một lần đọc; mã sống 5 phút và nhiều máy dùng được trong hạn. Panel tự làm mới mã khi hết hạn nếu người dùng còn thao tác trong 30 phút gần nhất, sau đó dừng và hiện nút "Hiện mã mới". Mã có thể sao chép hoặc tải thành ảnh. Máy chưa ghép quét mã bằng camera, hoặc nhập ảnh mã ở màn Ghép thiết bị; app đổi token lấy phiên thiết bị của quán rồi chuyển sang màn nhập PIN, người dùng không thấy Store Key. Máy đã ghép không dùng mã; app nhắc gỡ ghép ở màn nhập PIN trước. Server chỉ lưu SHA-256 của token, giới hạn 30 lượt đổi mã mỗi 10 phút theo địa chỉ mạng, và từ chối mã của quán tạm ngưng hoặc mã tạo trước lần đổi Store Key gần nhất. Cờ ở Edge Function giữ lại làm phanh khẩn cấp: tắt cờ thì Edge ngừng đổi mã lấy phiên, nhập Store Key vẫn chạy.

Kiểm chứng: test tự động trên `main`; Preview dùng staging đạt TC-QRP-04, TC-QRP-09 (a), (d) và TC-QRP-21 ngày 16/12/2026 ([biên bản](workflow/tasks/qr-device-pairing-2026-12-06/qrp-t15-staging.md)); phát hành lên domain chính ở commit `b895844` cùng ngày ([phiếu test](workflow/tasks/qr-device-pairing-2026-12-06/qrp-t16-production.md)). Ca trên điện thoại thật (camera iPhone/Android, Zalo, ảnh HEIC, nhiều máy cùng lúc) **chưa chạy**. Giới hạn: chưa có danh sách máy đã ghép hay thu hồi từng máy.

Nguồn: [panel mã QR](https://github.com/nguyentronglinh045/pos-cafe/blob/b895844e65f201d27b24c097e3d983edcf414da8/src/app/drawers/admin/PairingQrPanel.tsx#L111), [màn ghép](https://github.com/nguyentronglinh045/pos-cafe/blob/b895844e65f201d27b24c097e3d983edcf414da8/src/app/screens/StorePairingScreen.tsx#L19), [SQL mã ghép](https://github.com/nguyentronglinh045/pos-cafe/blob/b895844e65f201d27b24c097e3d983edcf414da8/supabase/candidate/store-pairing-code.sql#L9).

**Giới hạn nhập sai PIN** (20–22/12/2026, [change](../openspec/changes/archive/2026-12-22-add-employee-pin-attempt-limit/proposal.md)). Server đếm số lần sai liên tiếp của từng nhân viên trong từng quán. Từ lần sai thứ 6, màn nhập PIN báo số lần đã sai và số lượt còn lại. Lần sai thứ 10 chặn đăng nhập bằng PIN của nhân viên đó 10 phút; trong lúc chặn, PIN đúng cũng bị từ chối. Nhân viên khác vẫn đăng nhập được và phiên đang mở không bị đóng. Tải lại trang, xóa dữ liệu web hay dùng máy khác không gỡ được chặn, vì số đếm nằm ở database. PIN đúng hoặc hết giờ chặn đưa số đếm về 0. Chủ quán tự đổi PIN ở màn quản lý nhân viên dùng chung bộ đếm này.

Quản lý đặt PIN mới cho nhân viên đang bị chặn thì PIN đổi nhưng chặn giữ tới hết giờ; nhân viên chưa bị chặn thì số đếm về 0 (DEC-PIN-14). Chủ quán gỡ được chặn của mình bằng Quên PIN qua OTP, đổi PIN bắt buộc, hoặc nhờ người vận hành khôi phục.

Kiểm chứng: test đơn vị, giao diện, E2E mock và test hợp đồng SQL trên PostgreSQL 16; nghiệm thu trên Preview dùng staging ngày 20–21/12/2026 và trên domain demo ngày 21–22/12/2026 ([biên bản](workflow/tasks/employee-pin-attempt-limit-2026-12-20/nghiem-thu.md), [bản đồ bằng chứng E-PINL](testing.md#e-pinl)). [Giới hạn còn lại](limitations.md#giới-hạn-nhập-sai-pin).

Nguồn: [hằng số và câu báo](https://github.com/nguyentronglinh045/pos-cafe/blob/073a88a42bedf2b48c5751f9fb429ca55b0d1ba4/src/core/pinAttemptLimit.ts#L5-L116), [trạng thái chặn trên máy](https://github.com/nguyentronglinh045/pos-cafe/blob/073a88a42bedf2b48c5751f9fb429ca55b0d1ba4/src/app/pinLockoutStore.ts#L4-L9), [màn nhập PIN](https://github.com/nguyentronglinh045/pos-cafe/blob/073a88a42bedf2b48c5751f9fb429ca55b0d1ba4/src/app/screens/PasscodeScreen.tsx#L249-L258), [SQL đếm và chặn](https://github.com/nguyentronglinh045/pos-cafe/blob/073a88a42bedf2b48c5751f9fb429ca55b0d1ba4/supabase/candidate/employee-pin-attempt-limit.sql#L45-L150), [SQL giữ chặn khi đặt PIN mới](https://github.com/nguyentronglinh045/pos-cafe/blob/073a88a42bedf2b48c5751f9fb429ca55b0d1ba4/supabase/candidate/employee-pin-lock-holds.sql#L26-L31).

Nguồn chung của mục: [session contracts:17](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/ports/permissions.ts#L17), [PasscodeScreen:42](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/app/screens/PasscodeScreen.tsx#L42), [candidate bootstrap:498](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/supabase/candidate/permission-identity.sql#L498).

## Role & Permission

Catalog có 15 quyền; vai trò bật là owner, manager, cashier, waiter; kitchen tắt. Role chọn trong editor là manager/cashier/waiter. Quyền hiệu lực đến từ catalog + overrides, không từ bảng role/module hardcode cũ.

| Nhóm | Quyền |
| --- | --- |
| Vận hành | `floor.view`, `order.create`, `order.update`, `order.voidOpen`, `payment.take` |
| Lịch sử và in | `orderHistory.view`, `order.voidPaid`, `receipt.reprint` |
| Quản trị | `menu.manage`, `floor.manage`, `employee.manage`, `employee.permission.edit`, `report.view`, `settings.manage` |
| Dữ liệu mẫu | `data.clearDemo` — owner-only |

`floor.view` là baseline cho role được bật. Mở màn, đọc dữ liệu và thực hiện thao tác là các kiểm tra riêng theo purpose; có quyền báo cáo không tự có chi tiết lịch sử. UI không hiện thao tác mất quyền và che phần bảo vệ khi authority chưa xác minh. SQL candidate bảo vệ server; **nghiệm thu backend vẫn chưa đóng**.

Nguồn: [permissionCatalog.ts:5](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/core/permissionCatalog.ts#L5), [permissionUi.ts:5](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/app/permissionUi.ts#L5), [read contract:59](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/ports/permissions.ts#L59).

## POS Floor

- Xem sơ đồ bàn theo khu/tầng.
- Lọc bàn theo trạng thái. Hiện bộ lọc ẩn bàn không khớp; chủ dự án đã chốt đổi sang làm sáng bàn khớp, bàn khác vẫn hiện ([CX-01](workflow/tasks/team-week05-answers-2026-11-08.md#việc-chưa-xử-lý), chưa làm).
- Xem bàn trống/đang phục vụ. Ô bàn đang phục vụ hiện tên bàn và tổng tiền; số đơn (ví dụ #24) xem ở danh sách Đơn đang mở.
- Số đơn trên danh sách Đơn đang mở là số bill trong ngày, đánh lại từ 1 mỗi ngày kinh doanh, nên một đơn chưa thanh toán từ hôm trước có thể trùng số với đơn hôm nay. **[PR #145](https://github.com/nguyentronglinh045/pos-cafe/pull/145), đã merge vào `main` ngày 21/12/2026 tại [`main@073a88a`](https://github.com/nguyentronglinh045/pos-cafe/commit/073a88a42bedf2b48c5751f9fb429ca55b0d1ba4), phát hành lên demo cùng bản `073a88a` ngày 21/12/2026:** thẻ đơn mở từ ngày trước có viền cảnh báo, số kèm ngày (ví dụ `#1 · 20/12`) và dòng "Đơn mở từ ngày …, chưa thanh toán"; danh sách xếp ngày cũ trước rồi theo số. Ngày suy từ thời điểm tạo đơn theo múi giờ quán. [Hồ sơ](workflow/tasks/don-ton-so-do-ban-2026-12-21.md).
- Render nền bàn từ catalog built-in khi bàn đã chọn mẫu; bàn không có `backgroundAssetKey` dùng nền trắng. Viền xanh/cam tiếp tục biểu diễn trạng thái bàn.
- Mở order tại bàn.
- Refresh floor/open orders từ toolbar sơ đồ khi cần.

## Order

- Trên `main@17c6adf`, màn gọi món hỗ trợ cả đơn tại bàn và mang đi theo luồng gửi dưới đây. Với lần bán mang đi mới, xem [điểm ghi đơn đã chốt](#takeaway).
- Chọn món theo danh mục.
- Món **có nhóm tuỳ chọn** → bấm vào hiện popup `ModifierPickerPopup` để chọn modifier (size/topping...); món **không có** nhóm thì thêm thẳng vào giỏ như cũ. Nhóm `single` chọn 1 (radio); nhóm `multi` tick nhiều giá trị, mỗi giá trị có stepper số lượng (mặc định 1). Nhóm bắt buộc thì nút `Thêm vào đơn` khoá đến khi chọn hợp lệ (`validateModifierSelection`).
- **[PR #78](https://github.com/nguyentronglinh045/pos-cafe/pull/78), đã merge vào `main` ngày 09/12/2026 tại [`main@f8470e6`](https://github.com/nguyentronglinh045/pos-cafe/commit/f8470e6fa1878a69803d0b0967a105863faf5972).** Nhóm `single` bắt buộc luôn được chọn sẵn giá trị có `sortOrder` nhỏ nhất, kể cả khi giá trị đó có phụ thu; nhóm `single` không bắt buộc chỉ được chọn sẵn giá trị đầu khi giá trị đó 0đ, để không tự cộng phụ thu khách chưa yêu cầu ([orderFlow.ts:119](https://github.com/nguyentronglinh045/pos-cafe/blob/2a39737f3aa51f17f7e5aff2d72373f0db920e29/src/features/pos/orderFlow.ts#L119), [ModifierPickerPopup.tsx:24](https://github.com/nguyentronglinh045/pos-cafe/blob/2a39737f3aa51f17f7e5aff2d72373f0db920e29/src/app/drawers/pos/ModifierPickerPopup.tsx#L24)); nhóm `multi` không chọn sẵn. Nhóm `single` bắt buộc không bỏ chọn được khi bấm lại, nhóm không bắt buộc vẫn bỏ được ([:47](https://github.com/nguyentronglinh045/pos-cafe/blob/2a39737f3aa51f17f7e5aff2d72373f0db920e29/src/app/drawers/pos/ModifierPickerPopup.tsx#L47)). Vì vậy nút `Thêm vào đơn` chỉ còn khoá khi nhóm `multi` bắt buộc chưa chọn, hoặc nhóm `single` bắt buộc không có giá trị nào. Tuỳ chọn gửi đi theo thứ tự nhóm/giá trị, không theo thứ tự bấm ([:74](https://github.com/nguyentronglinh045/pos-cafe/blob/2a39737f3aa51f17f7e5aff2d72373f0db920e29/src/app/drawers/pos/ModifierPickerPopup.tsx#L74)). Trước PR này popup mở rỗng ([main@1eaa4e4 ModifierPickerPopup.tsx:25](https://github.com/nguyentronglinh045/pos-cafe/blob/1eaa4e46cc3d75877b3c15621c9e0da2c26b1b4f/src/app/drawers/pos/ModifierPickerPopup.tsx#L25)), còn nhóm Size trong dữ liệu mẫu không bắt buộc và Size M 0đ đứng đầu ([demoSeedData.ts:21](https://github.com/nguyentronglinh045/pos-cafe/blob/2a39737f3aa51f17f7e5aff2d72373f0db920e29/src/seed/demoSeedData.ts#L21), [:25-26](https://github.com/nguyentronglinh045/pos-cafe/blob/2a39737f3aa51f17f7e5aff2d72373f0db920e29/src/seed/demoSeedData.ts#L25-L26)), nên bấm `Thêm vào đơn` ngay tạo dòng không có size.
- Giới hạn của việc chọn sẵn (PR #78): dữ liệu không có cờ "giá trị mặc định" (type `OptionValue`, [models.ts:79-85](https://github.com/nguyentronglinh045/pos-cafe/blob/2a39737f3aa51f17f7e5aff2d72373f0db920e29/src/domain/models.ts#L79-L85)). Giá trị được chọn sẵn (nếu có) là lựa chọn được thêm trước: màn sửa menu chỉ sửa tên và phụ thu của lựa chọn ([ModifierGroupEditor.tsx:106](https://github.com/nguyentronglinh045/pos-cafe/blob/2a39737f3aa51f17f7e5aff2d72373f0db920e29/src/app/drawers/admin/ModifierGroupEditor.tsx#L106), [:112](https://github.com/nguyentronglinh045/pos-cafe/blob/2a39737f3aa51f17f7e5aff2d72373f0db920e29/src/app/drawers/admin/ModifierGroupEditor.tsx#L112)), lựa chọn mới luôn nằm cuối nhóm ([useMenuModifierDrafts.ts:98](https://github.com/nguyentronglinh045/pos-cafe/blob/2a39737f3aa51f17f7e5aff2d72373f0db920e29/src/features/admin/useMenuModifierDrafts.ts#L98)), và chưa có thao tác đổi thứ tự lựa chọn. Ở nhóm bắt buộc, nếu giá trị đầu có phụ thu thì phụ thu đó được chọn sẵn và cộng vào `Tạm tính` của popup ([ModifierPickerPopup.tsx:90](https://github.com/nguyentronglinh045/pos-cafe/blob/2a39737f3aa51f17f7e5aff2d72373f0db920e29/src/app/drawers/pos/ModifierPickerPopup.tsx#L90), [:207](https://github.com/nguyentronglinh045/pos-cafe/blob/2a39737f3aa51f17f7e5aff2d72373f0db920e29/src/app/drawers/pos/ModifierPickerPopup.tsx#L207)).
- Số lượng món và ghi chú chỉnh ở giỏ; dòng giỏ hiển thị option kèm `×N` khi số lượng > 1. Giá dòng = (giá món + Σ giá_modifier × số_lượng) × số_lượng_món.
- Nhãn dòng giỏ: với đơn đã có trên server (tại bàn, hoặc đơn mang đi đang mở), dòng đã được server ghi có nhãn `Phần đã lưu` và giữ giá snapshot ([orderDraft.ts:13-18](https://github.com/nguyentronglinh045/pos-cafe/blob/2a39737f3aa51f17f7e5aff2d72373f0db920e29/src/features/pos/orderDraft.ts#L13-L18)); dòng chưa gửi có nhãn `Phần gọi thêm`, server chốt giá khi gửi và giá đã đổi thì phải xác nhận lại (xem [Ghi chống trùng và khôi phục](#ghi-chống-trùng-và-khôi-phục)). Lần bán mang đi mới đã không hiện nhãn từ trước ([main@1eaa4e4 OrderCartPane.tsx:18](https://github.com/nguyentronglinh045/pos-cafe/blob/1eaa4e46cc3d75877b3c15621c9e0da2c26b1b4f/src/app/drawers/pos/OrderCartPane.tsx#L18); `takeaway` là `isNewTakeaway`, [useAppStore.ts:21](https://github.com/nguyentronglinh045/pos-cafe/blob/2a39737f3aa51f17f7e5aff2d72373f0db920e29/src/app/useAppStore.ts#L21)). Từ PR #78 (merge vào `main` ngày 09/12/2026 tại [`main@f8470e6`](https://github.com/nguyentronglinh045/pos-cafe/commit/f8470e6fa1878a69803d0b0967a105863faf5972)), đơn tại bàn mới chưa gửi lần nào cũng không hiện nhãn, vì mọi dòng đều chưa gửi. Nguồn: [OrderCartPane.tsx:17](https://github.com/nguyentronglinh045/pos-cafe/blob/2a39737f3aa51f17f7e5aff2d72373f0db920e29/src/app/drawers/pos/OrderCartPane.tsx#L17), [OrderDrawer.tsx:84](https://github.com/nguyentronglinh045/pos-cafe/blob/2a39737f3aa51f17f7e5aff2d72373f0db920e29/src/app/drawers/pos/OrderDrawer.tsx#L84), [:232](https://github.com/nguyentronglinh045/pos-cafe/blob/2a39737f3aa51f17f7e5aff2d72373f0db920e29/src/app/drawers/pos/OrderDrawer.tsx#L232).
- Submit order lên backend qua RPC; backend quyết định snapshot tên/giá. Tuỳ chọn chỉ hợp lệ khi nhóm của nó được gắn với đúng món.
- Sau lần gửi thành công đầu tiên còn đúng màn/phiên, popup `Phiếu gửi bếp` chỉ gồm phần mới không có `sourceItemId`; draft phần cũ giữ ID. Dữ liệu phiếu lấy từ xác nhận local, chỉ tên/số lượng, không giá; đây vẫn là seam preview, chưa có phiếu bếp bền trên server. Replay/recovery không tự mở lại. Nguồn: [src/features/pos/orderFlow.ts:132](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/features/pos/orderFlow.ts#L132), [src/app/drawers/pos/OrderDrawer.tsx](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/app/drawers/pos/OrderDrawer.tsx#L1).
- Sau thành công, invalidate/refetch dữ liệu; không patch cache. Polling 5 giây khi active là cấu hình hồi phục, không phải cam kết mọi máy hội tụ trong 5 giây.
- Mở lại order đang mở để chỉnh sửa.
- Đóng màn đơn khi còn thay đổi chưa gửi thì hỏi lại. Đơn mới: tiêu đề "Bỏ đơn chưa gửi?", nút "Bỏ đơn". Đơn đã gửi: tiêu đề "Bỏ thay đổi chưa gửi?", nút "Bỏ thay đổi". Cả hai đều có nút "Tiếp tục chỉnh sửa" và câu "Các món vừa chọn sẽ không được lưu." Bỏ nghĩa là trở về bản đã lưu gần nhất trên server: đơn mới chưa gửi thì mất hẳn; đơn đã gửi thì về bản mới nhất trên server, kể cả phần máy khác vừa gửi. Áp dụng cho thêm, giảm, xóa món, đổi tùy chọn và ghi chú. Tải lại trang hoặc đóng tab thì phần chưa gửi mất luôn, hiện chưa có cảnh báo ([CX-09](workflow/tasks/team-week05-answers-2026-11-08.md#việc-chưa-xử-lý), chưa làm). Nút riêng cho đơn đã gửi có từ `main@f655f5e`, tiêu đề riêng có từ `main@5ebde59`, cùng ngày 17/12/2026 ([CX-03](workflow/tasks/team-week05-answers-2026-11-08.md#việc-chưa-xử-lý), [PR #102](https://github.com/nguyentronglinh045/pos-cafe/pull/102), [PR #105](https://github.com/nguyentronglinh045/pos-cafe/pull/105)).
- Nếu order đã đóng/stale, UI hiển thị trạng thái không thể thanh toán/chỉnh như order mở.

## Ghi chống trùng và khôi phục

- Chỉ đơn đã được server ghi nhận mới là đơn của hệ thống. Nháp chưa gửi không được hứa khôi phục khi mất local.
- Khi mất phản hồi, hiện kết quả chưa rõ; “Thử lại cùng lệnh” giữ đúng xác nhận cũ. Polling không được đổi lựa chọn hoặc chuyển split sang pay toàn bộ.
- Tra cứu thao tác từ server sau đổi máy, reload hoặc hết ca; người tiếp quản cần phiên và quyền của chính mình. R1 lịch sử hiển thị riêng với đơn hiện tại; không tự preview/in lại.
- Lệnh pending quá 24 giờ không còn thực hiện được; có thể xem đơn và xác nhận lệnh mới. Đơn qua 1–2 ngày vẫn còn, không tự hủy theo hạn lệnh.
- Phần đã gọi giữ giá/snapshot; thêm món cùng tên với giá mới là phần riêng. Ví dụ 2 × 30.000 + 1 × 40.000 = 100.000 đồng, modifier 0 đồng. Không thêm/sửa modifier vào phần cũ.
- Đổi giá trong lúc xác nhận hiển thị quote cũ/mới, cần xác nhận mới với K mới. Mất mạng không tự gửi lại.

Nguồn: [src/features/pos/writeOperationFlow.ts:25](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/features/pos/writeOperationFlow.ts#L25), [:84](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/features/pos/writeOperationFlow.ts#L84), [src/features/pos/orderFlow.ts:73](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/features/pos/orderFlow.ts#L73), [:183](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/features/pos/orderFlow.ts#L183), [src/app/drawers/pos/WriteRecoveryDrawer.tsx](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/app/drawers/pos/WriteRecoveryDrawer.tsx#L1); [quyết định và kiểm chứng phase 27](implementation-log/phase-27-idempotent-write-operations.md).

## Payment

- Thanh toán tiền mặt toàn đơn hoặc chọn món/số lượng để tách thành đơn độc lập paid ngay; phần còn lại tiếp tục là order mở.
- B03 đặt danh sách món/summary bên trái và console thu tiền bên phải. Header ghi vị trí, số đơn và số món; tên thu ngân nằm trong console.
- Khi mở order mới, mặc định chọn tất cả. Bỏ chọn rồi tick dòng chọn1 sản phẩm; nút+ tăng và xoay vòng khi đến trần. Chọn đủ100% thì tương ứng trả toàn bộ.
- Tiền khách đưa tự điền theo phần đang chọn, có input/keypad và quick cash. Chặn khi không chọn món, thiếu tiền, order lỗi/đóng, mất quyền hoặc thao tác đang chưa rõ kết quả. Hàng nút nhanh luôn hiện. Khi thiếu tiền, ô nhập tô đỏ và ô bên dưới ghi "Còn thiếu" kèm phép tính. Nút x trong ô nhập xóa số tiền về 0 ([CX-02](workflow/tasks/team-week05-answers-2026-11-08.md#việc-chưa-xử-lý), [PR #102](https://github.com/nguyentronglinh045/pos-cafe/pull/102), từ `main@f655f5e` ngày 17/12/2026).
- Nút nhanh gợi ý theo số phải trả ([PR #142](https://github.com/nguyentronglinh045/pos-cafe/pull/142), từ `main@5e12521`, phát hành lên demo cùng bản `58f22e6` ngày 21/12/2026): sau **Đúng tiền** là tối đa 4 mức làm tròn lên, ví dụ đơn 125.000đ có 130k, 150k, 200k, 500k; thay cho **+20k**, **+50k**, **200k**, **500k** cố định. [Quy tắc và kiểm thử](workflow/tasks/goi-y-tien-khach-dua-2026-12-21.md).
- Trước register, flow chốt kind `pay_order` hoặc `pay_order_items`. Sau register giữ K/kind/selection/version/IDs; refetch không tự thay ý định.
- **Sau split thành công, selection về rỗng**; lần thanh toán kế tiếp cần chủ động chọn lại. Refetch cũng không tự biến lựa chọn rỗng thành trả toàn bộ.
- Bill trả trước mang số nhỏ hơn: đơn tách kế thừa order_no, phần còn lại nhận số mới. Có thể sửa/thêm/hủy phần còn lại theo quyền; tiền đã thu ở đơn paid riêng. Xem [ADR Instant Pay](architecture.md#adr-instant-pay--tách-đơn-độc-lập-split-order).
- Checkbox in mặc định bật, nhưng chỉ mở initial preview khi còn đúng view, là initial success và có grant. Replay/recovery không tự mở/in lại. Bill dùng receipt payload, không chờ refetch.
- Tạm tính và receipt dùng browser preview/print; mỗi click in receipt kiểm quyền hiện hành. Receipt lưu metadata lịch sử; ticket/kitchen dùng settings hiển thị. Chưa tích hợp máy in native hoặc payment provider ngoài tiền mặt.
- Bản in qua trình duyệt của hoá đơn, phiếu tạm tính và phiếu gửi bếp được định dạng cho giấy in nhiệt: mặc định rộng tối đa 48 mm cho khổ 58 mm, tự giãn tới 72 mm khi trang in khổ 80 mm, chữ đen và căn giữa trang; chưa in thử trên máy thật. Nguồn: [receiptPrintStyles.ts](https://github.com/nguyentronglinh045/pos-cafe/blob/5aa6c44a12e247de0a8e8f747e921d318c9fca1e/src/app/components/receiptPrintStyles.ts). [Phạm vi và trạng thái](workflow/tasks/thermal-print-58mm-2026-12-09.md).

Nguồn: [PaymentDrawer.tsx:47](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/app/drawers/pos/PaymentDrawer.tsx#L47), [success/reset:183](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/app/drawers/pos/PaymentDrawer.tsx#L183), [bố cục:213](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/app/drawers/pos/PaymentDrawer.tsx#L213), [orderFlow.ts:358](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/features/pos/orderFlow.ts#L358), [ReceiptPreview.tsx:278](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/app/components/ReceiptPreview.tsx#L278).

## Takeaway

**Luồng đã chốt ngày 03/12.** Người có cả `order.create` và `payment.take` vào thẳng chọn món. Nút Thanh toán đầu mở màn thu tiền; Quay lại giữ giỏ, thoát hẳn hoặc F5 trước xác nhận bỏ nháp. Khi xác nhận thành công, quán có một đơn đã trả, bàn `null`, cùng một khoản thu. Có thể in bill sau đó và tra đơn mang nhãn “Mang đi” ở Lịch sử chung. [Đặc tả F04/T11](../openspec/changes/streamline-takeaway-checkout/specs/takeaway-checkout/spec.md)

**Màn thu tiền dùng chung với tại bàn ([PR #139](https://github.com/nguyentronglinh045/pos-cafe/pull/139), từ `main@58f22e6`, phát hành lên demo ngày 21/12/2026).** Bán mang đi và thanh toán tại bàn mở cùng một màn thanh toán với cùng bố cục: cột hóa đơn có dòng "Tổng đơn" và "Thanh toán lần này"; cột thu tiền có tiêu đề "Phương thức thanh toán", danh sách Tiền mặt/Thẻ/Chuyển khoản/QR (chỉ Tiền mặt dùng được), ô tiền khách đưa, nút tiền nhanh và bàn phím số. Ở màn hình hẹp, hai luồng xếp cùng một cột như nhau. Riêng mang đi không có ô chọn món, nút tăng số lượng thanh toán và nút "In tạm tính", vì F04 thu toàn đơn và không in tạm; số lượng hiện dạng `× n`, ghi chú cuối cột thu tiền là "Đơn mang đi thu toàn bộ một lần bằng tiền mặt.", và nút Quay lại trả về giỏ. Trước đó màn mang đi ẩn thêm danh sách phương thức và dòng "Tổng đơn", đổi tiêu đề thành "Tiền mặt" và có bố cục hai cột riêng ở màn hẹp. [Hồ sơ thay đổi](workflow/tasks/t11-f04-ban-mang-di-2026-12-03.md#đồng-bộ-màn-thu-tiền-với-tại-bàn-ngày-21122026)

**Hành vi đã đối chiếu trên `main@17c6adf`, trước khi triển khai F04 mới:**

- Xem danh sách order takeaway đang mở.
- Mở chi tiết takeaway, tiếp tục chỉnh order hoặc chuyển sang thanh toán.
- Tạo takeaway mới từ drawer. Đơn chỉ được tạo trên server và xuất hiện trong danh sách khi gửi món lần đầu; tạo rồi thoát khi chưa gửi món thì không có đơn nào.
- Chỉ liệt kê đơn takeaway đang mở thật (đã bỏ dữ liệu paid takeaway hardcode); xem đơn đã thanh toán ở màn Lịch sử đơn.

## Order History

- Mặc định hiển thị các đơn đã kết thúc **gần đây nhất, không giới hạn ngày kinh doanh** (`main@c7f2f4e`). Trước đó mặc định là `Hôm nay`.
- Chỉ hiển thị đơn đã kết thúc (`Đã thanh toán`, `Đã hủy`); trên `main@17c6adf`, đơn đang mở thuộc màn Bàn/Mang đi. Với F04 mới, giỏ trước khi thu chỉ là nháp trong phiên.
- **Instant pay**: mỗi lần tách thanh toán là một ĐƠN độc lập → tự nhiên là một dòng lịch sử riêng, hiện **ngay sau khi thu tiền** (không chờ bàn đóng). Bàn trả 2 lần = 2 đơn độc lập về trạng thái, cùng nhãn bàn; ledger/audit lưu liên kết nguồn/kết quả của lần tách; số đơn tăng theo thứ tự thanh toán.
- Bộ lọc ngày là một nút `Filter date`, mở popup chọn `Gần đây` (mặc định), `Hôm nay`, `7 ngày`, `Tháng này` hoặc khoảng ngày tùy chọn.
- **Số đơn theo CX-04.** Lịch sử hiển thị số do database cấp, khớp với hóa đơn, phiếu bếp và danh sách đơn đang mở. Danh sách nhóm theo ngày kinh doanh vì cùng số có thể xuất hiện ở hai ngày. Chi tiết ghi số đơn ở dòng chính, ngày ở dòng dưới. Đổi bộ lọc và chuyển trang giữ số của từng đơn. [Trạng thái triển khai CX-04](workflow/tasks/t11-f04-ban-mang-di-2026-12-03.md#triển-khai-cx-04).
- Danh sách đơn dùng phân trang để giữ payload ổn định (`PAGE_SIZE = 20`); date/status/type được áp dụng ở repository trước khi cắt trang.
- **Chưa dùng trên UI:** ô tìm kiếm và bộ lọc theo bàn. Repository hỗ trợ `search` và `tableIds` nhưng màn hình không có entry point cho cả hai. Xem mục [Seam: Có Code Nhưng CHƯA Dùng Trên UI](#seam-có-code-nhưng-chưa-dùng-trên-ui).
- Layout chính là 2 cột: cột trái hiển thị thông tin nhanh của đơn, cột phải hiển thị chi tiết dạng receipt.
- Cột phải hiển thị item snapshot/options/note/quantity, khách hàng fallback `Khách lẻ`, **nhân viên thanh toán** từ projection `cashierName`, phương thức thanh toán và paid time. Không hiển thị thêm ô `Thu ngân` trùng dữ liệu.
- Summary thanh toán cố định cuối cột phải theo thứ tự `Khách đưa`, `Tiền thừa`, `Tổng tiền`; `Tổng tiền` nổi bật hơn.
- `OrderDetail` đọc payment snapshot để lịch sử hiển thị đúng `receivedAmount` và `changeAmount`, không tính tạm ở UI.
- Nút `In lại hóa đơn` đọc receipt qua RPC được bảo vệ, kiểm trạng thái đơn hiện tại rồi mở popup dùng chung `ReceiptDocument`; ưu tiên snapshot metadata đã lưu, dữ liệu cũ thiếu snapshot được đánh dấu legacy. Đơn chưa có payment hoặc đã `void` không in lại được. Nguồn runtime: [src/app/drawers/admin/OrderHistoryDrawer.tsx:188](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/app/drawers/admin/OrderHistoryDrawer.tsx#L188) và permission print port; migration016 là lịch sử giao thức trước candidate quyền.
- **Hủy đơn đã thanh toán**: nút `Hủy đơn` chỉ hiện với người có quyền `order.voidPaid` và đơn đang ở `Đã thanh toán`. Bấm mở popup xác nhận: cảnh báo rõ "đơn <số tiền> sẽ bị loại khỏi doanh thu ngày DD/MM, không thể hoàn tác", chọn 1 trong các lý do ghi sẵn (Nhập sai đơn/sai món, Khách đổi ý/trả món, Hết món/hết nguyên liệu, Đơn bị trùng, Lý do khác) + ô ghi chú (bắt buộc khi chọn "Lý do khác"). Sau khi hủy, đơn chuyển `Đã hủy`, cột chi tiết hiển thị người hủy/thời điểm/lý do, và bị loại khỏi doanh thu (report tự cập nhật). Quyền được chốt ở flow (`requireCurrentPermission`) và guardrail lại trong RPC — không tin nút bị ẩn. Trước khi mở popup xác nhận, tải lại order detail. Khi xác nhận dùng đúng version đã hiển thị; đóng màn/khóa/mất mạng vô hiệu phản hồi đọc muộn, không tạo lệnh hủy sau đó. Nguồn: [src/app/drawers/admin/OrderHistoryDrawer.tsx](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/app/drawers/admin/OrderHistoryDrawer.tsx#L1).
- Mở history bằng `orderHistory.view`; void-paid bằng `order.voidPaid`; in lại cần `receipt.reprint` cùng quyền đọc. Role/default lấy từ catalog. Nguồn: [OrderHistoryDrawer.tsx:84](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/app/drawers/admin/OrderHistoryDrawer.tsx#L84), [reprint:188](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/app/drawers/admin/OrderHistoryDrawer.tsx#L188), [void flow:427](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/features/pos/orderFlow.ts#L427).

## Employees

Màn nhân viên tách quyền quản lý hồ sơ và sửa quyền. Role/permission lựa chọn lấy từ catalog; owner được bảo vệ, không tạo owner hoặc kitchen qua editor. Có tạo/sửa nhân viên, reset PIN, overrides và version/revision để phát hiện thay đổi cạnh tranh. Không dùng quy tắc “admin cuối” của legacy thay hợp đồng owner mới.

Ba ô PIN chỉ giữ chữ số và tối đa 6 ký tự, kể cả khi dán ([EmployeeDetailPane.tsx](https://github.com/nguyentronglinh045/pos-cafe/blob/073a88a42bedf2b48c5751f9fb429ca55b0d1ba4/src/app/drawers/admin/EmployeeDetailPane.tsx#L225-L263)). Đặt PIN trùng PIN đang dùng không đổi gì ở server. Từ bản `main@fecdf96`, phát hành lên demo ngày 22/12/2026, màn báo “PIN mới trùng PIN hiện tại; không có thay đổi.” ([EmployeesDrawer.tsx](https://github.com/nguyentronglinh045/pos-cafe/blob/fecdf965ca46cc0bc169d499b0fcbe06c14fc231/src/app/drawers/admin/EmployeesDrawer.tsx#L251-L255), [DEC-PIN-15](workflow/tasks/employee-pin-attempt-limit-2026-12-20/nghiem-thu.md#dec-pin-15)). Đặt PIN mới khi nhân viên đang bị chặn: xem [giới hạn nhập sai PIN](#store--session).

Nguồn: [EmployeesDrawer.tsx:150](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/app/drawers/admin/EmployeesDrawer.tsx#L150), [request/response và mã lỗi](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/domain/permissions.ts#L99). Dirty-exit cần phân biệt theo màn, không tuyên bố mọi drawer đã có cùng mức bảo vệ; xem [giới hạn](limitations.md).

## Menu Editor

- Upload/lưu ảnh món JPG/PNG/WebP và hiển thị ảnh trong màn quản lý menu.
- Upload ảnh món có cảnh báo và chặn file quá 5MB trước khi lưu.
- Màn chọn món khi bán hàng hiển thị ảnh món nếu có, fallback bằng icon khi chưa có ảnh; card hết hàng có overlay `Đã bán hết`.
- Card món trong Menu Editor dùng ảnh cover, bỏ pill trạng thái bán khỏi card; trạng thái vẫn chỉnh ở panel chi tiết.
- Panel chi tiết món dùng select `Danh mục`, upload/preview ảnh, trạng thái bán và **danh sách checkbox nhóm tuỳ chọn dùng chung** — tick để gắn/bỏ nhóm cho món (tạo/xoá link). Nút bút chì mở popup `ModifierGroupEditor` để sửa nhóm (tên, chọn-1/chọn-nhiều, bắt buộc, các giá trị + giá).
- Đổi thứ tự món bằng switch `Đổi vị trí`: chọn món gốc, bật switch, bấm món khác trong cùng danh mục để swap rồi tự tắt switch.

- Quản lý category.
- Quản lý món: tên, giá, danh mục, trạng thái bán.
- Quản lý nhóm tuỳ chọn (size/topping) **dùng chung** cho mọi món: tạo/sửa nhóm + giá trị một nơi, gắn vào nhiều món bằng checkbox. Sửa nhóm ảnh hưởng mọi món đang dùng.
- Lưu theo changeset create/update/delete, không hard-delete dữ liệu editor.

## Floor Editor

- Quản lý khu/tầng.
- Tạo/sửa/xóa mềm bàn.
- Inspector bàn cho chọn giữa nền trắng mặc định và 11 ảnh nền built-in lấy từ thư viện nội bộ `evo-edit-room`; bàn mới luôn khởi tạo nền trắng.
- Nền bàn được preview ngay trên canvas và lưu theo bàn. Trên canvas editor chỉ hiện tên bàn trực tiếp trên nền, không hiện số chỗ và không bọc nhãn bằng nền trắng; trường số chỗ vẫn được giữ trong inspector/data model cho nghiệp vụ.
- Tạo/sửa/xóa mềm decor; thư viện built-in gồm 9 texture tường và 131 ảnh trang trí (57 cây, 29 ghế, 30 thiết bị, 15 ảnh khác).
- Toolbar mở popup chọn mẫu tường hoặc ảnh trang trí theo nhóm; inspector cho đổi mẫu của decor đã có. Ảnh render bằng `object-cover` với tường và `object-contain` với decor.
- `assetKey` cũ không khớp catalog vẫn hiển thị placeholder nhãn/màu để dữ liệu seed hoặc dữ liệu đã lưu trước đây không bị ảnh hỏng.
- Floor mẫu mock dùng 13 decor ảnh trên hai khu; bộ seed Supabase gọn dùng 7 decor ảnh, phủ đủ texture tường và bốn nhóm Cây/Ghế/Thiết bị/Khác.
- Khi chọn một object trên sơ đồ (bàn hoặc decor), hiện 2 handle kéo trực tiếp để xoay và resize; handle luôn nằm ngang bên dưới object, không xoay theo object, và ẩn với object đã xoá hoặc decor đang khoá.
- Lưu layout không ghi đè `table.status`.

## Report

- Core report theo `business_date`.
- Doanh thu, số đơn đã thanh toán, average ticket, top item. Hàng Món bán chạy đang lấy doanh thu cả ngày của những ngày món đứng đầu, nên "Americano 145K" dễ hiểu nhầm là doanh thu của món; chủ dự án đã chốt bỏ số tiền, chỉ ghi số ngày món đứng đầu ([CX-05](workflow/tasks/team-week05-answers-2026-11-08.md#việc-chưa-xử-lý), chưa làm).
- Biểu đồ doanh thu theo giờ.
- Report chỉ tính order đã thanh toán và loại order hủy. Đơn `paid` bị hủy tự động rời khỏi doanh thu (report tính live, không có bảng tổng hợp).
- Tổng hợp đơn hủy cho người có quyền báo cáo: `CoreReport.voidCount`/`voidAmount` đếm các đơn **paid-rồi-hủy** theo `business_date`; hiển thị ở rail trái (số đơn huỷ + tiền hủy). Nguồn lấy từ CoreReport chứ không đếm từ mảng orders phân trang.
- Bộ lọc khoảng: Hôm nay / 7 ngày / Tháng này / Tuỳ chọn (from–to). Nút Xuất hiện disabled (chưa hỗ trợ export).
- Layout dashboard **master/detail** (phase 12): rail trái = thẻ doanh thu + sparkline theo giờ, nav mục báo cáo (có badge) và tóm tắt nhanh (giờ cao điểm, thanh toán phổ biến, đơn huỷ); pane phải = chi tiết mục đang chọn. 4 mục: Tổng quan (KPI tile + biểu đồ giờ + món bán chạy), Theo giờ (bảng), Món bán chạy (bar-list), Đơn đã thanh toán (bảng).
- Look mô phỏng Tremor nhưng dựng bằng Tailwind `pos-*` + Recharts, không thêm dependency.

## Settings & Maintenance

[R06-A/B ngày26/10](spec-reconciliation.md#r06-decisions) chấp nhận retry workflow seed chưa xong tại thông báo chung và hoãn khôi phục mẫu sau khi xóa. Nút “Đặt lại dữ liệu mẫu” hiện mở dialog xóa; retry nằm ở thông báo chung sau đăng nhập owner. Chưa có luồng reseed sau xóa trong runtime đã kiểm; phần này được hoãn, không nhận nghĩa vụ baseline là đã đạt. Nguồn: [GeneralSettingsDrawer:237](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/app/drawers/admin/GeneralSettingsDrawer.tsx#L237), [InitialSeedLifecycle:133](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/app/InitialSeedLifecycle.tsx#L133), [seedRepo:75](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/adapters/supabase/seedRepo.ts#L75).

Thông tin quán phục vụ hiển thị/hóa đơn được đọc bằng purpose display, khác quyền quản lý settings. Settings và dữ liệu mẫu đi qua permission changes; đổi múi giờ và clear demo có ràng buộc owner phía server. Clear demo không là reset toàn bộ giao dịch, ledger hay audit.

Nguồn: [permission changes contract](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/ports/permissionChanges.ts#L1), [candidate changes](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/supabase/candidate/permission-changes.sql#L1), [display query](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/features/pos/usePosData.ts#L8).

## Đồng bộ nhiều thiết bị

Mục đích: các thiết bị đang online đọc lại dữ liệu sau thay đổi, đồng thời cập nhật authority/quyền của phiên. Luồng chính: adapter nhận signal tối thiểu → invalidate query theo topic/purpose → refetch; reconnect xác minh phiên và tải lại protected queries. Polling dữ liệu vận hành và revision quyền có điều kiện riêng, không là cam kết độ trễ thực đo.

Nguồn: [invalidation/reconnect](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/app/PermissionLifecycle.tsx#L76), [query/polling](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/features/pos/usePosData.ts#L8). Chỉ thay liên kết món–nhóm tùy chọn vẫn có giới hạn: [join không có trigger](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/supabase/candidate/permission-signals.sql#L39). [Delta quyền/sync](spec-reconciliation.md#multi-device-sync) và [E-BACKEND](testing.md#bản-đồ-bằng-chứng) giữ expected và phần còn phải kiểm.

## Tài khoản chủ và sở hữu

Ngày 17/11/2026, T06 đã có hai vòng thử OTP email thật trên Protected Preview với staging. Mỗi quán gắn một tài khoản chủ theo email đã xác minh. Một chủ có thể tạo nhiều quán trong hạn mức. OTP cấp quyền tạo quán cho lượt đó. Phiên POS được mở sau khi ghép thiết bị và nhập PIN. [Mô hình chủ và quán](data-model.md#danh-tính-chủ-và-tạo-quán-t06) · [Hai vòng TC-OWNER-104](workflow/tasks/g01-g10-t06-staging-inventory-2026-11-17.md).

Bộ đặc tả owner đã có use cases, testplan và traceability. Cấp lại Store Key thuộc giai đoạn 2. Chuyển quyền sở hữu ([PR #62](https://github.com/nguyentronglinh045/pos-cafe/pull/62), vào `main` ngày 29/11/2026) và đổi email chủ ([PR #66](https://github.com/nguyentronglinh045/pos-cafe/pull/66), vào `main` ngày 01/12/2026) đã có code và đã kiểm trên staging qua Protected Preview ([chuyển quyền](workflow/tasks/t09-chuyen-quyen-so-huu-2026-11-29.md), [đổi email](workflow/tasks/t09-doi-email-chu-2026-12-01.md)). Cả hai có trên bản demo từ 24/12/2026, xem đoạn dưới. Quy trình recovery operator tiếp tục theo phạm vi chuyển tiếp đã chốt. [Bộ đặc tả owner](../openspec/changes/add-owner-account-and-store-provisioning/proposal.md) · [Phụ thuộc T08/T09](workflow/g01-g10-plan.md).

**Quên Store Key** có trên bản demo từ 16/12/2026. [PR #91](https://github.com/nguyentronglinh045/pos-cafe/pull/91) (commit tính năng `ee93da5`) vào `main` lúc 20:53 giờ Việt Nam cùng ngày; [run phát hành](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49818327351) đăng bản `2698a31` lên domain demo tối 16/12/2026. Build demo đặt `VITE_FORGOT_STORE_KEY=1`, nên nút "Quên Store Key?" hiện ở màn ghép quán, trước khi máy ghép ([StorePairingScreen.tsx](https://github.com/nguyentronglinh045/pos-cafe/blob/2698a31a6792800b2b9b228aebcbbda912cefe9b/src/app/screens/StorePairingScreen.tsx#L164-L165)), và ở Cài đặt → Thông tin quán ([GeneralSettingsDrawer.tsx](https://github.com/nguyentronglinh045/pos-cafe/blob/2698a31a6792800b2b9b228aebcbbda912cefe9b/src/app/drawers/admin/GeneralSettingsDrawer.tsx#L338-L339)). Tính năng này tách biệt với Quên PIN chủ quán bên dưới. Bản demo dùng chung cờ Edge `POS_CAFE_FORGOT_STORE_KEY_ENABLED` với staging, nên tắt cờ để rollback cũng dừng tính năng trên demo ([README](https://github.com/nguyentronglinh045/pos-cafe/blob/2698a31a6792800b2b9b228aebcbbda912cefe9b/scripts/project-preview.README.md#L68-L72)). Docs chưa có biên bản nghiệm thu Quên Store Key trên domain demo.

**Quên PIN chủ quán** có trên bản demo từ 20/12/2026 ([PR #128](https://github.com/nguyentronglinh045/pos-cafe/pull/128), build `8cd7595`). Chỉ chủ quán dùng được: màn chọn nhân viên chỉ hiện "Quên mã PIN" khi chọn chủ quán, và máy phải đã ghép quán. Mã OTP gửi về email của chủ; hộp thoại không hiện địa chỉ email. Nghiệm thu một vòng trên domain demo với một quán thử: chủ quán nhận mã, đặt PIN mới và đăng nhập lại; chưa thử OTP sai, hết hạn hay gửi lại mã trên domain demo. [Quyết định DEC-PIN-07, DEC-PIN-08](../openspec/changes/archive/2026-12-22-add-employee-pin-attempt-limit/proposal.md) · [Kết quả nghiệm thu (PINL-T01)](../openspec/changes/archive/2026-12-22-add-employee-pin-attempt-limit/tasks.md).

**Đổi email chủ quán và chuyển quyền sở hữu** có trên bản demo từ 24/12/2026 ([PR #160](https://github.com/nguyentronglinh045/pos-cafe/pull/160), bản `6f5893e`, [lượt phát hành](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/51594450734)). Hai mục nằm trong Cài đặt và chỉ hiện với phiên chủ quán đã xác minh. Build demo đặt `VITE_OWNER_TRANSFER=1` và `VITE_OWNER_EMAIL_CHANGE=1`; cổng `/api/owner-otp` chuyển tiếp ba yêu cầu gửi mã của hai luồng, vẫn đòi phiên nhân viên. Trước đó hai luồng bị chặn trên demo từ lúc viết mã ở PR #62 và PR #66; điều kiện chặn do AI thêm khi đó và không ghi lý do. Ngày 20/12/2026, khi mở Quên PIN, AI khuyến nghị giữ chặn để không tăng phạm vi kiểm chứng ([DEC-PIN-08](../openspec/changes/archive/2026-12-22-add-employee-pin-attempt-limit/proposal.md)). Hai luồng đã nghiệm thu trên staging ở các biên bản nêu trên, và bản demo dùng chung cơ sở dữ liệu cùng Edge Function của staging. Sau phát hành, đã kiểm bản dựng trên domain demo có hai tính năng ở trạng thái bật và cả ba yêu cầu gửi mã với token giả đúng định dạng nhận 401 từ Edge; ở bản trước, cổng chặn và trả 503. Tối 24/12/2026, cả hai luồng chạy hết với mã OTP thật trên domain demo ở quán thử #0064: đổi email thành công lúc 21:50, mã xác minh chủ ở đầu luồng chuyển quyền gửi tới email vừa đổi; chuyển quyền xong lúc 21:52, người nhận phải đổi PIN tạm rồi vào với vai trò Chủ quán, chủ cũ còn vai trò Thu ngân. Lượt này chỉ đi đường thành công với một quán và một thiết bị; chưa thử mã sai, mã hết hạn, mất mạng và nhiều quán cùng chủ trên demo. Thư báo sau lượt thử đã tới đủ: một thư đổi email về địa chỉ cũ, hai thư chuyển quyền tới chủ cũ và người nhận. Cấp lại Store Key vẫn tắt trên demo.

## Seam: Có Code Nhưng CHƯA Dùng Trên UI

| Phần chưa là tính năng vận hành đầy đủ | Giới hạn |
| --- | --- |
| Bếp | Chỉ phiếu preview; kitchen không bật, không có queue vận hành trong shell |
| Thanh toán ngoài tiền mặt | Không có xử lý provider/callback/đối soát; QR settings là preview cục bộ |
| Máy in POS | Browser print/preview, không có adapter ESC/POS |
| Tìm/lọc lịch sử theo bàn | Contract dữ liệu có trường nhưng chưa có control tương ứng trên màn lịch sử |
| Export báo cáo | Chưa có luồng xuất tệp hoạt động |
| Discount/refund/kho/loyalty/ca | Ngoài phạm vi đã triển khai; schema hoặc proposal không đủ để tính là feature |

Nguồn UI: [shell registry:22](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/app/shell/AppShell.tsx#L22), [PaymentSettingsDrawer:1](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/app/drawers/admin/PaymentSettingsDrawer.tsx#L1), [OrderHistoryDrawer:1](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/app/drawers/admin/OrderHistoryDrawer.tsx#L1), [ReportDrawer:1](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/app/drawers/admin/ReportDrawer.tsx#L1). Giữ các điểm mở rộng; không xóa chỉ vì chưa có UI.

## Shared UI Behavior

[Chỉ mục các đợt UI](ui-evolution.md) nối quyết định/spec/reference và evidence trước–sau; mô tả hiện hành dùng source main711a22e.



B01 sơ đồ, B02 gọi món và B03 thanh toán đã merge; shell dùng theme chung và cổng authority. Đọc [screens](screens.md) cho bản đồ màn; [handoff tích hợp](workflow/tasks/ui-main-docs-integration-2026-10-25.md) cho source, kiểm và giới hạn. Mô tả thao tác ở trên giữ ý nghĩa nghiệp vụ; ảnh/bố cục phase cũ không đại diện giao diện mới.

**Nút theo quyền** (chốt 08/11/2026): thiếu quyền làm việc gì thì nút hoặc lối vào dẫn tới việc đó phải bị ẩn hoặc vô hiệu hóa, không cho truy cập; server vẫn kiểm lại quyền. Ví dụ Waiter không có `payment.take` mở đơn đã gửi chỉ có nút "Đóng". Bảng quyền ↔ màn hình và cách tra ở [hồ sơ 08/11](workflow/tasks/team-week05-answers-2026-11-08.md#nút-theo-quyền).

Nguồn nghiệp vụ đang dùng: [orderFlow.ts:250](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/features/pos/orderFlow.ts#L250), [PaymentDrawer.tsx:1](https://github.com/nguyentronglinh045/pos-cafe/blob/711a22e71983e3d6aa17799649af05ce4c762555/src/app/drawers/pos/PaymentDrawer.tsx#L1). Các tham chiếu phase 18/27 trong phần nghiệp vụ là lịch sử quyết định, không phải phép kiểm mới.

## Đối chiếu 12 mục tiêu tốt nghiệp

**Ưu tiên ngày27/10:** hiện tập trung G01–G10; công việc chuyên biệt G11/G12 dành cho khoảng hai tuần cuối hoặc bước cuối cùng. Docs/spec/quyết định/evidence vẫn cập nhật theo từng phần G01–G10. [DEC-THESIS-02](workflow/tasks/docs-knowledge-clarification-2026-10-25.md#dec-thesis-02) ghi nguồn và phạm vi; bảng dưới giữ trạng thái từng mục tiêu, không xem G11/G12 đã hoàn tất.

Đây là góc nhìn của cùng danh mục, giữ G01–G12 từ bản audit và không tạo mã requirement thay FR/NFR. Khung mục tiêu, 15 tuần và mức bàn giao đã được [chủ dự án làm rõ](workflow/tasks/docs-knowledge-clarification-2026-10-25.md#dec-thesis-01--thời-gian-và-mức-hoàn-thành-đồ-án). Không đưa đề xuất UAT/rubric trong hồ sơ cũ thành yêu cầu bổ sung của giảng viên.

| Mục tiêu | Điểm tra cứu chính | Trạng thái / việc còn lại |
| --- | --- | --- |
| **G01 — Chiến lược và môi trường kiểm thử** | [Chiến lược](test-strategy.md), [E-UI/E-CICD/E-BACKEND](testing.md#bản-đồ-bằng-chứng) | Có strategy/runners/fixture/CI; hợp nhất coverage nguồn cuối và recipe local, không cài lab từ task docs. |
| **G02 — Chống trùng và khôi phục thanh toán** | [Giao thức ghi](#ghi-chống-trùng-và-khôi-phục), [payment](#payment) | Có code và acceptance lịch sử; cần gate backend tương ứng main mới. |
| **G03 — Vai trò và quyền** | [Catalog/quyền](#role--permission), [quyết định](workflow/decisions.md#nghiệp-vụ-và-quyền) | Catalog15 có code; kiểm quản trị, trần quyền và audit đủ profiles. |
| **G04 — Kiểm quyền tại DB** | [Spec access-control](spec-reconciliation.md#access-control), [R07 hosted](workflow/tasks/g01-g10-t06-owner-implementation-2026-11-11.md#r07-hosted-2026-11-15) | Có bằng chứng nền khóa quán T06; nghiệm thu quyền tổng thể còn mở. |
| **G05 — Chủ quán, email, quyền tạo quán** | [Owner](#tài-khoản-chủ-và-sở-hữu) | Staging đã kiểm luồng OTP, ghép thiết bị và nhập PIN. Bản vá SQL/Edge (#32) và bộ smoke ghép quán (#30) đã vào `main`. Còn kiểm hồi quy trên bản ứng viên phát hành. |
| **G06 — Recovery, thông tin chủ, chuyển sở hữu** | [Owner](#tài-khoản-chủ-và-sở-hữu), [quyết định chuyển tiếp](workflow/decisions.md#nghiệp-vụ-và-quyền) | Đã có đặc tả. Quên Store Key đã lên bản demo ngày 16/12/2026 và Quên PIN chủ quán ngày 20/12/2026 ([chi tiết](#tài-khoản-chủ-và-sở-hữu)). Chuyển quyền và đổi email đã kiểm trên staging, lên bản demo ngày 24/12/2026. Các phần khác của T08/T09 còn chờ điều kiện triển khai. |
| **G07 — Đổi PIN mặc định lần đầu** | [Session](#store--session), [PIN delta](spec-reconciliation.md#employee-session) | Scope đã chốt owner bootstrap/recovery; có code, full gate còn mở. Không tự mở non-owner. |
| **G08 — UI bàn, gọi món, thanh toán, mang đi** | [UI](#shared-ui-behavior), [E-UI](testing.md#bản-đồ-bằng-chứng) | B01–03 tích hợp/đã kiểm scope local; mang đi có chức năng, chưa có batch remake riêng được nhận hoàn tất. |
| **G09 — Đồng bộ nhiều thiết bị** | [Realtime](#đồng-bộ-nhiều-thiết-bị) | Có signal/refetch, join-only còn giới hạn; cần bài đo/kiểm dịch vụ thật theo expected. |
| **G10 — Triển khai, backup, bảo mật, hiệu năng** | [E-CICD/E-OPS](testing.md#bản-đồ-bằng-chứng), [kế hoạch](roadmap.md) | Mục tiêu Vercel và kiểm local; chưa xác nhận release nguồn cuối, restore/RPO/RTO hoặc benchmark đầy đủ. |
| **G11 — Nguồn học thuật** | [References](references.md), [quyết định](workflow/decisions.md) | Đã nối C01–C11 với tám nguồn nền tảng R01–R08 và hai chuẩn S01–S02, có vị trí/phạm vi đọc. Định dạng trích dẫn theo mẫu trường còn chờ; không nhận đã đọc toàn tài liệu hoặc hệ thống đã tuân thủ chuẩn. |
| **G12 — Báo cáo và tài liệu hệ thống** | [Bản đồ nguồn](report-source-map.md), [lịch](roadmap.md#khung-thời-gian-đồ-án--xác-nhận-2026-10-25) | Đã có mô hình/từ điển, 18 hình có nguồn và chú thích, mapping luận điểm/evidence. Docs là đầu vào; Word/slide, dàn trang/nhãn theo mẫu trường và evidence sản phẩm còn thiếu được ghi riêng, không nhận đồ án đã hoàn tất. |
