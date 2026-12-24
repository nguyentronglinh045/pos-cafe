# Giới hạn số lần nhập sai PIN nhân viên

Trạng thái ngày 20/12/2026: **đã viết đủ bảy artifact và qua AI review độc lập ([biên bản review](../../../../docs/workflow/tasks/employee-pin-attempt-limit-2026-12-20/review-spec.md)), Linh đã trả lời Q-PINL-16, Q-PINL-17 và bảy điểm của PINL-T00 (DEC-PIN-10 đến DEC-PIN-13) và duyệt bộ spec ngày 20/12/2026, nguyên văn "Duyệt spec", bản ở commit `6f3b468`; sẵn sàng làm PINL-T03, phần giới hạn PIN chưa triển khai**. Quên PIN chủ quán đã lên domain demo và nghiệm thu ngày 20/12/2026 ([PR #128](https://github.com/nguyentronglinh045/pos-cafe/pull/128), build `8cd7595`; PINL-T01 trong [tasks.md](tasks.md)). Kiểm staging chỉ đọc theo tiền điều kiện của DEC-PIN-05 đã có kết quả ngày 20/12/2026: gói kích hoạt quyền đã áp, lối đăng nhập cũ không gọi được từ client (PINL-T02 trong [tasks.md](tasks.md)).

Cập nhật tối ngày 20/12/2026: phần giới hạn PIN đã merge vào `main` ([PR #134](https://github.com/nguyentronglinh045/pos-cafe/pull/134), commit `54df680`), giao diện đã lên Preview và domain demo (PINL-T09), SQL đã áp lên staging (PINL-T10). Khi nghiệm thu TC-PINL-32 bước 5, Linh chốt thêm DEC-PIN-14: đặt PIN mới trong quản trị nhân viên không gỡ chặn đang hiệu lực; chỉ các lối đổi PIN của chủ quán gỡ chặn. Linh duyệt bản spec có DEC-PIN-14 ngày 20/12/2026, nguyên văn "Duyệt spec", bản ở commit `88168b8`; **phần sửa theo DEC-PIN-14 chưa có code**; việc còn lại ở PINL-T13 đến PINL-T15 trong [tasks.md](tasks.md).

Cập nhật sáng ngày 21/12/2026: phần sửa theo DEC-PIN-14 đã merge vào `main` ([PR #136](https://github.com/nguyentronglinh045/pos-cafe/pull/136), commit `10aa5c8`) và áp lên staging (PINL-T14). TC-PINL-32 trên Preview đạt đủ bảy bước; **TC-PINL-33 trên domain demo chưa chạy**, change chưa archive. Kết quả ở [biên bản nghiệm thu](../../../../docs/workflow/tasks/employee-pin-attempt-limit-2026-12-20/nghiem-thu.md).

Cập nhật ngày 22/12/2026: TC-PINL-33 trên domain demo và TC-PINL-35 đạt; tài liệu gốc trong `docs/` đã cập nhật; **change hoàn tất và đã archive**, delta gộp vào [employee-session](../../../specs/employee-session/spec.md) và [employee-management](../../../specs/employee-management/spec.md). Các đoạn trạng thái ngày 12, 20 và 21/12 trong mục này là mốc lịch sử.

Trạng thái ngày 12/12/2026: **mới có proposal, chưa viết đặc tả, chưa triển khai**. Linh nêu yêu cầu ngày 07/12/2026 trong phiên trao đổi với Claude Code về change [`add-qr-device-pairing`](../../add-qr-device-pairing/proposal.md) (DEC-QRP-13 của change đó) và yêu cầu lưu thành phase riêng. Hiện trạng mã được đối chiếu ở `main@29852a5`. Sáu artifact còn lại viết khi Linh giao làm change này. Ngày 12/12/2026 Linh chọn làm change QR trước, change này làm sau, và đồng ý xếp change này vào nhóm G10 của [roadmap](../../../../docs/roadmap.md), sau change QR. Ngày 08/12/2026 AI thêm câu hỏi 8 và 9 khi rà lại các trường hợp biên.

Cập nhật ngày 20/12/2026: Linh giao làm change này. AI đối chiếu lại mã ở `main@62a8937`: `permission_start_session` và cách báo lỗi của màn PIN không đổi so với `29852a5`; ghép QR đã lên domain demo ngày 16/12/2026, nên khoảng rủi ro nêu ở phần Why đang có thật trên bản chạy. Linh đổi thời gian chặn từ 15 phút xuống 10 phút, duyệt toàn bộ khuyến nghị của câu 1–11 (DEC-PIN-03 đến DEC-PIN-06) và gộp việc bật Quên PIN chủ quán trên bản demo vào change này (DEC-PIN-07). Cùng ngày Linh chốt bốn câu 12–15 về Quên PIN trên demo (DEC-PIN-08) và thêm yêu cầu giới hạn ô nhập PIN ở màn quản lý nhân viên (DEC-PIN-09). Thứ tự làm: bật Quên PIN trên demo và kiểm từ code tới bản chạy thật trước, sau đó mới làm phần giới hạn nhập PIN. Sáu artifact còn lại viết cho phần giới hạn nhập PIN.

## Why

Nhân viên mở phiên làm việc bằng cách chọn tên rồi nhập PIN 6 chữ số. Hàm `permission_start_session` chỉ so PIN với giá trị băm và trả `INVALID_PIN` khi sai, không đếm số lần sai và không chặn ([owner-provisioning-suspension.sql dòng 118–127](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/owner-provisioning-suspension.sql#L118-L127)). Máy đã ghép quán đọc được danh sách nhân viên ([dòng 109–116](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/owner-provisioning-suspension.sql#L109-L116)). Vì vậy ai có một máy đã ghép đều có thể thử PIN không giới hạn, kể cả PIN chủ quán.

Change `add-qr-device-pairing` làm việc ghép máy dễ hơn: ai có ảnh mã QR còn hạn đều ghép được máy trong 5 phút. Linh yêu cầu giới hạn thử sai PIN và lưu thành phase riêng. AI đề xuất làm phase này trước khi kiểm tính năng QR trên staging và trước khi phát hành. Ngày 12/12/2026 Linh chọn làm QR trước, phase này làm sau, với lời dặn "chỉ cần note lại và không quên là được" (DEC-QRP-13 của change QR).

Tìm trong `supabase/` và `src/` ngày 06/12/2026 chỉ thấy cơ chế khóa cho mã OTP ([StoreKeyRotationPanel.tsx dòng 25](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/drawers/admin/StoreKeyRotationPanel.tsx#L25)), không có cho PIN.

## What Changes

- Server đếm số lần nhập sai PIN theo từng nhân viên của quán (DEC-PIN-04).
- Từ lần sai thứ 6, màn nhập PIN hiện cảnh báo kèm số lượt còn lại.
- Lần sai thứ 10 làm việc đăng nhập bằng PIN của nhân viên đó bị chặn 10 phút (DEC-PIN-03). Nhân viên khác vẫn đăng nhập được.
- Trong 10 phút bị chặn, server từ chối cả PIN đúng. Refresh trang, xóa dữ liệu web hay ghép lại máy đều không gỡ được chặn, vì trạng thái chặn nằm ở database chứ không ở trình duyệt.
- Lần nhập sai PIN hiện tại ở lối tự đổi PIN của chủ quán dùng chung bộ đếm (DEC-PIN-05).
- Đặt PIN mới cho nhân viên chưa bị chặn đưa số lần sai về 0. Nhân viên đang bị chặn vẫn bị chặn tới hết 10 phút khi được đặt PIN mới trong quản trị nhân viên; chỉ các lối đổi PIN của chủ quán (Quên PIN, khôi phục chủ quán của người vận hành, hoàn tất đổi PIN bắt buộc) gỡ chặn ngay (DEC-PIN-05, DEC-PIN-14).
- Bật Quên PIN chủ quán trên bản demo công khai, để chủ quán bị người khác cố ý chặn có lối thoát (DEC-PIN-07, DEC-PIN-08).
- Ở màn quản lý nhân viên, các ô PIN hiện tại, PIN mới và Xác nhận PIN chỉ nhận chữ số và tối đa 6 ký tự (DEC-PIN-09).
- Định dạng PIN giữ nguyên.

## Capabilities

### New Capabilities

Không có.

### Modified Capabilities

- `employee-session`: requirement "Chọn nhân viên và xác minh PIN" thêm giới hạn thử sai, cảnh báo và thời gian chặn. Requirement "Bảo vệ PIN" giữ nguyên; việc đếm và chặn đều làm ở database.
- `employee-management`: thêm requirement PINL-R10, ba ô PIN ở màn quản lý nhân viên chỉ nhận chữ số và tối đa 6 ký tự (DEC-PIN-09, FR-05).

## Impact

- **Server:** SQL ứng viên mới gồm nơi lưu số lần sai và giờ hết chặn; sửa `permission_start_session` để kiểm chặn trước khi so PIN, đếm khi sai và về 0 khi đúng; mã lỗi mới cho trạng thái bị chặn, kèm giờ hết chặn theo giờ server.
- **Client:** màn nhập PIN (`PasscodeScreen`) hiện cảnh báo và thời gian còn bị chặn; ô PIN và câu báo tự đổi PIN ở màn quản lý nhân viên (`EmployeeDetailPane`, `EmployeesDrawer`); adapter Supabase và mock.
- **Phát hành Quên PIN trên demo:** script build bản demo, cổng `/api/owner-otp`, cờ Edge `POS_CAFE_FORGOT_OWNER_PIN_ENABLED` trên staging, các test đang khẳng định bản demo tắt Quên PIN, và `ci/release-policy.json` cho các file tin cậy bị sửa. Chi tiết ở câu 12–15.
- **Tài liệu:** `docs/data-model.md`, `docs/features.md`, `docs/screens.md`, và baseline `openspec/specs/employee-session/spec.md`, `openspec/specs/employee-management/spec.md` khi archive.
- **Không đổi:** định dạng PIN, RLS các bảng hiện có, luồng ghép thiết bị.

## Ngoài phạm vi

AI đề xuất để các mục dưới đây ngoài phạm vi; Linh duyệt ngày 20/12/2026 cùng các khuyến nghị khác (DEC-PIN-06).

- Giới hạn nhập PIN theo IP hoặc theo thiết bị.
- Thông báo cho chủ quán, hoặc ghi nhật ký kiểm toán, khi có nhân viên bị chặn.
- Mở chuyển quyền và đổi email chủ quán trên bản demo (DEC-PIN-08).
- Đổi độ dài hoặc định dạng PIN.
- Khóa vĩnh viễn hoặc buộc đặt lại PIN sau nhiều lần bị chặn.

## Phụ thuộc

- Bản đang có hiệu lực của `permission_start_session` trong `supabase/candidate/owner-provisioning-suspension.sql`, theo thứ tự áp candidate ở `scripts/owner-provisioning-bundle.mjs`.
- `private.write_clock()` để lấy giờ server và tiêm giờ trong test ([014_write_identity_and_ledger.sql dòng 9–10](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/migrations/014_write_identity_and_ledger.sql#L9-L10)).
- Không phụ thuộc change `add-qr-device-pairing`. Từ ngày 12/12/2026 change QR cũng không còn chờ change này (DEC-QRP-13 của change QR).

## Ràng buộc cho bước viết đặc tả

Rút từ đọc code ngày 07/12/2026:
- Bước kiểm chặn và bước tăng bộ đếm phải nằm sau `private.permission_identity_lock` ([owner-provisioning-suspension.sql dòng 124](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/owner-provisioning-suspension.sql#L124)), trong cùng transaction. Lock này dẫn tới khóa theo quán bằng `pg_advisory_xact_lock` ([permission-identity.sql dòng 129–134](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/permission-identity.sql#L129-L134)), nên hai máy nhập sai cùng lúc không đếm thiếu.
- Hàm hiện trả lỗi bằng `return private.permission_failure(...)`, không raise ([dòng 123 và 127](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/owner-provisioning-suspension.sql#L123-L127)). Lỗi PIN sai và lỗi đang bị chặn phải giữ cách trả này. Nếu raise, transaction rollback và lần tăng bộ đếm mất.
- PIN sai định dạng bị trả `INVALID_PIN` trước khi khóa và tra nhân viên (dòng 123). Đặc tả phải nêu lần này có được đếm hay không.
- Nếu tính chung lối tự đổi PIN (câu 5), chỉ đếm khi thật sự so PIN. Request gửi lại cùng `requestId` trả kết quả đã lưu trước bước so PIN ([permission-identity.sql dòng 270–277](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/permission-identity.sql#L270-L277)), nên không được đếm thêm.
- Khoảng giữa lúc áp SQL và lúc phát hành giao diện mới phải được xử lý theo câu 7 bên dưới.

Bổ sung khi đối chiếu `main@62a8937` ngày 20/12/2026. Các điểm dưới đây là đề xuất của AI cho bước viết đặc tả, Linh duyệt cùng các khuyến nghị khác:
- PIN sai định dạng không được đếm: hàm trả lỗi trước khi tra nhân viên, nên lần gọi này không thử được PIN nào. Màn PIN cũng không gửi PIN khác 6 chữ số ([PasscodeScreen.tsx dòng 59](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/app/screens/PasscodeScreen.tsx#L59)); chỉ lời gọi thẳng API mới gặp trường hợp này.
- Nhân viên không tồn tại hoặc đã vô hiệu vẫn trả `INVALID_PIN` như hiện tại và không tạo bộ đếm.
- Màn PIN không gửi khi máy mất mạng (cùng dòng 59), nên không có lần đếm nào phát sinh lúc offline và không cần chặn phía máy.
- Lần nhập sai thứ 10 trả ngay mã lỗi chặn, không trả `INVALID_PIN`. Lỗi chặn mang giờ hết chặn theo giờ server và số giây còn lại; màn PIN đếm ngược theo số giây để không phụ thuộc giờ máy.
- Lần nhập trong lúc bị chặn không được đếm và không kéo dài thời gian chặn.
- Số lần sai và giờ hết chặn lưu ở bảng riêng trong schema `private`, thu quyền của các role client. Không thêm cột vào `public.employees`, để trạng thái không lộ qua các lối đọc nhân viên và không bị các lối ghi nhân viên ghi đè.

## Câu hỏi đã chốt ngày 20/12/2026

Linh trả lời "tôi thấy khuyến nghị ổn" cho danh sách khuyến nghị của câu 1–11 ngày 20/12/2026; kết quả ở DEC-PIN-03 đến DEC-PIN-06. Câu 1–9 viết theo mốc chặn 15 phút cũ, gồm số liệu thời gian dò ở câu 1 và câu báo mẫu ở câu 2; mốc hiện hành là 10 phút, số liệu theo mốc này ở DEC-PIN-03. Nội dung phân tích dưới đây giữ nguyên làm lập luận cho quyết định.

Các câu dưới đây không phụ thuộc nhau, trừ câu 8 có liên hệ với câu 4 như ghi ở câu 8. Mỗi câu kèm khuyến nghị của AI.

1. **Đếm số lần sai theo đâu?**
   - **(a)** Theo từng nhân viên của quán. AI khuyến nghị cách này. Xóa dữ liệu web làm mất mọi thứ lưu trên trình duyệt và buộc máy ghép lại thành một phiên quán mới. Vì vậy chỉ trạng thái gắn với nhân viên trên server mới giữ được chặn như Linh yêu cầu. Với cách này, dò hết một PIN 6 chữ số mất khoảng 2,85 năm, trung bình khoảng 1,4 năm. Nếu dò song song N nhân viên, thời gian trung bình tới lần trúng đầu tiên ở một nhân viên bất kỳ khoảng 1.042/(N+1) ngày, ví dụ khoảng 95 ngày với 10 nhân viên. Đánh đổi: người có máy đã ghép có thể cố ý nhập sai 10 lần để chặn một nhân viên, kể cả chủ quán, trong 15 phút. Nhân viên khác vẫn đăng nhập được.
   - **(b)** Theo cả quán: tổng 10 lần sai bất kỳ thì chặn mọi nhân viên. Tổng số lần thử của cả quán bị giới hạn, nên dò song song nhiều nhân viên không nhanh hơn. Đánh đổi: một người có thể làm cả quán ngừng đăng nhập 15 phút.
2. **"Quá 5 lần sai" tính từ lần nào?**
   - **(a)** Từ lần sai thứ 6, đúng nghĩa chữ "quá 5 lần". AI khuyến nghị cách này. Ví dụ sau lần sai thứ 6, màn PIN hiện "Bạn đã nhập sai 6 lần. Sai thêm 4 lần, đăng nhập bằng PIN sẽ bị chặn 15 phút."
   - **(b)** Từ lần sai thứ 5.
3. **Khi nào số lần sai về 0?** AI khuyến nghị: về 0 khi nhập đúng PIN và khi hết 15 phút chặn; không tự giảm theo thời gian. Phương án khác là chỉ đếm các lần sai trong một khoảng thời gian, ví dụ 24 giờ.
4. **Có cho mở chặn sớm không?** AI khuyến nghị không có trong phase này: chặn chỉ hết khi đủ 15 phút. Nếu cho chủ quán mở chặn, cần quyết thêm ai được mở và xử lý thế nào khi chính chủ quán bị chặn.
5. **Lần nhập sai khi tự đổi PIN có tính chung không?** Đọc code ngày 07/12/2026:
   - `verify_employee_pin` ([011_void_paid_order.sql dòng 45–65](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/migrations/011_void_paid_order.sql#L45-L65)) bị thu quyền gọi ở [016_activate_write_protocol.sql dòng 264–268](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/migrations/016_activate_write_protocol.sql#L264-L268), và bị xóa khi kích hoạt quyền ([permission-activation-steps.mjs dòng 41–46](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/scripts/permission-activation-steps.mjs#L41-L46)).
   - `start_employee_session` ([014_write_identity_and_ledger.sql dòng 211–218](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/migrations/014_write_identity_and_ledger.sql#L211-L218)) vẫn được cấp quyền cho `authenticated` và `anon` ở [016 dòng 269–278](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/migrations/016_activate_write_protocol.sql#L269-L278). Quyền này chỉ bị thu ở [permission-administration.sql dòng 315–321](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/permission-administration.sql#L315-L321), file thuộc gói kích hoạt quyền ([permission-activation-bundle.mjs dòng 7](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/scripts/permission-activation-bundle.mjs#L7)).
   - Vì vậy hai hàm này chỉ hết là đường dò PIN khi gói kích hoạt quyền đã áp. Bước viết đặc tả kiểm trên staging gói này đã áp chưa và quyền gọi thực tế của hai hàm.
   - Ngoài đăng nhập, chỉ còn `permission_change_own_pin` nhận PIN hiện tại làm bằng chứng, qua `private.permission_pin_change` ([permission-identity.sql dòng 279](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/permission-identity.sql#L279)). Lối này chỉ dành cho chủ quán: vai trò khác bị trả `FORBIDDEN` ([dòng 413](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/permission-identity.sql#L413)), và người gọi phải có phiên nhân viên của chính chủ quán.
   - Các lệnh kiểm PIN mới trùng PIN cũ ([owner-provisioning-suspension.sql dòng 201](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/owner-provisioning-suspension.sql#L201), [permission-administration.sql dòng 185](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/permission-administration.sql#L185), [owner-forgot-pin.sql dòng 202](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/owner-forgot-pin.sql#L202)) cũng so với PIN hiện tại, nhưng không dùng để dò được, vì đoán sai là PIN bị đổi luôn.

   AI khuyến nghị tính chung: một phiên của chủ quán bị bỏ quên trên máy quầy có thể bị dùng để dò PIN hiện tại của chủ quán qua lối đổi PIN, và đếm chung không thêm nhiều việc. Phương án khác là phase này chỉ áp cho đăng nhập, đúng câu chữ Linh nêu.
6. **Màn hình khi bị chặn hiện gì?** AI khuyến nghị: hiện giờ hết chặn theo giờ server, hiển thị theo múi giờ quán, ví dụ "PIN của Thu ngân A đang bị chặn tới 15:20.", và tắt bàn phím PIN của nhân viên đó. Nếu chọn (a) ở câu 1, nhân viên khác vẫn chọn tên và nhập PIN được.
7. **Phần server và phần giao diện ra theo thứ tự nào?** Bản demo trên domain chính dùng chung database staging. Màn PIN hiện chỉ có câu báo riêng cho `INVALID_PIN` và `AUTH_REQUIRED`; mã lỗi khác hiện thành câu báo chung ([PasscodeScreen.tsx dòng 77–81](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/screens/PasscodeScreen.tsx#L77-L81)).
   - **(a)** Phát hành giao diện mới trước, giao diện này vẫn chạy đúng khi server chưa có giới hạn; sau đó mới áp SQL lên staging. AI khuyến nghị cách này, vì không có khoảng người dùng bị chặn mà không thấy giờ hết chặn.
   - **(b)** Áp SQL trước rồi phát hành giao diện ngay sau. Trong khoảng chuyển tiếp, người dùng trên domain chính bị chặn nhưng chỉ thấy câu báo chung và không thấy cảnh báo sau 5 lần sai.
8. **Đặt PIN mới có gỡ chặn không?** Đọc code ngày 08/12/2026, có hai lối trong app và một lối vận hành đặt PIN mới mà không cần PIN hiện tại: đặt PIN mới cho nhân viên trong phần quản trị nhân viên (`permission_admin_execute`, [permission-administration.sql dòng 185](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/permission-administration.sql#L185)), và chủ quán quên PIN thì đặt lại bằng mã OTP gửi email (`owner_verify_pin_reset_otp`, [owner-forgot-pin.sql dòng 150–210](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/owner-forgot-pin.sql#L150-L210)). Lối vận hành là người vận hành khôi phục chủ quán qua `private.permission_recover_owner`, chỉ gọi được bằng role `pos_owner_recovery`; lối này đặt PIN mới, bắt đổi PIN và thu mọi phiên ([permission-identity.sql dòng 286–291, 428–446](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/permission-identity.sql#L286-L446)).
   - **(a)** Đặt PIN mới qua một trong ba lối này thì số lần sai về 0 và chặn được gỡ ngay, nhưng chỉ khi lối đó thật sự ghi PIN mới. Đặt lại bằng đúng PIN hiện tại trong phần quản trị trả `noop` ([permission-administration.sql dòng 184–195](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/permission-administration.sql#L184-L195)) và không gỡ chặn; nếu gỡ, người quản trị biết PIN có thể mở chặn mà không đổi PIN, trái lựa chọn "không" ở câu 4. Lối quên PIN đã từ chối PIN trùng. Lối vận hành luôn bắt đổi PIN ở lần đăng nhập sau nên được tính là đặt PIN mới. AI khuyến nghị cách này. Người dò PIN không biết PIN mới, nên gỡ chặn không giúp họ. Nếu không gỡ, chủ quán bị người khác cố ý chặn vẫn phải chờ đủ 15 phút dù đã chứng minh quyền qua email.
   - **(b)** Đặt PIN mới không ảnh hưởng tới chặn.

   Câu này khác câu 4: câu 4 hỏi có cho mở chặn mà không đổi PIN hay không. Nếu Linh chọn "không" ở câu 4, vẫn có thể chọn (a) ở câu này. Lối tự đổi PIN của chủ quán (`permission_change_own_pin`) cần PIN hiện tại nên không thuộc câu này. Nếu Linh chọn tính chung ở câu 5, AI khuyến nghị coi một lần tự đổi PIN thành công như một lần nhập đúng PIN theo câu 3, tức số lần sai về 0.
9. **Phiên đang mở của nhân viên bị chặn có bị đóng không?** Nhân viên có thể đang đăng nhập trên một máy trong khi người khác nhập sai PIN của nhân viên đó trên máy khác. AI khuyến nghị giữ phiên đang mở: chặn chỉ áp cho lần đăng nhập mới. Nếu đóng phiên, người có máy đã ghép có thể cố ý nhập sai 10 lần để đẩy chủ quán ra khỏi phiên đang dùng. Phương án khác là đóng mọi phiên của nhân viên đó khi bị chặn.

Hai câu dưới đây AI thêm ngày 20/12/2026 khi rà lại các case, Linh duyệt cùng lượt:

10. **Màn PIN biết nhân viên đang bị chặn từ lúc nào?** AI khuyến nghị: chỉ biết khi server trả lỗi chặn ở lần nhập PIN. Từ lúc đó, máy nhận lỗi giữ trạng thái chặn tạm trong bộ nhớ để khóa bàn phím của nhân viên đó tới hết giờ; máy khác biết ở lần nhập đầu tiên. Không thêm giờ hết chặn vào danh sách nhân viên `permission_list_roster` ([owner-provisioning-suspension.sql dòng 109–116](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/candidate/owner-provisioning-suspension.sql#L109-L116)), để không mở thêm dữ liệu cho máy đã ghép. Đánh đổi: trên máy khác, người dùng phải nhập đủ 6 số mới thấy đang bị chặn.
11. **Sau khi hết chặn được thử bao nhiêu lần?**
    - **(a)** Số lần sai về 0, được thêm 10 lượt như lúc đầu. AI khuyến nghị cách này: đúng mô hình Linh nêu và dễ hiểu với nhân viên. Với mốc 10 phút, người dò được khoảng 1.440 lượt mỗi ngày cho mỗi nhân viên.
    - **(b)** Hết chặn chỉ còn 1 lượt; sai tiếp là chặn lại ngay, cho tới khi có một lần nhập đúng. Mỗi ngày còn khoảng 144 lượt, dò hết PIN mất khoảng 19 năm. Đánh đổi: nhân viên hay quên PIN dễ bị chặn lặp lại.

## Câu hỏi 12–15, chốt ngày 20/12/2026

Bốn câu dưới đây thuộc phần bật Quên PIN chủ quán trên bản demo (DEC-PIN-07). Linh trả lời ngày 20/12/2026; kết quả ở DEC-PIN-08. Nội dung câu hỏi giữ nguyên làm lập luận.

Hiện trạng đọc ở `main@62a8937` ngày 20/12/2026. Quên PIN chủ quán đã merge qua [PR #61](https://github.com/nguyentronglinh045/pos-cafe/pull/61) và đạt TC-OWNER-56 đến 59 trên staging qua Protected Preview ([hồ sơ T08](../../../../docs/workflow/tasks/t08-quen-pin-chu-quan-2026-11-29.md)). Bản demo chặn tính năng này ở ba lớp:
- Build bản demo không đặt `VITE_FORGOT_OWNER_PIN=1`; chỉ Protected Preview không có khóa demo mới đặt cờ này ([project-preview.mjs dòng 175–176](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/scripts/project-preview.mjs#L175-L176)), và test khẳng định bản production không có cờ ([project-preview.test.mjs dòng 518](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/scripts/project-preview.test.mjs#L518)). Thiếu cờ thì app không tạo port Quên PIN ([runtimePorts.ts dòng 128](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/app/runtimePorts.ts#L128)) nên nút "Quên mã PIN" không hiện.
- Cổng `/api/owner-otp` trả `A_SEND_UNAVAILABLE` cho `requestOwnerPinResetOtp` khi chạy bằng khóa demo ([owner-otp.js dòng 137](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/api/owner-otp.js#L137)).
- Edge `owner-provisioning` chỉ bật Quên PIN khi `POS_CAFE_FORGOT_OWNER_PIN_ENABLED=1` ([index.ts dòng 169](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/functions/owner-provisioning/index.ts#L169)). Hồ sơ T08 ghi quy trình bật cờ trong cửa sổ thử và tắt khi dừng thử. AI chưa kiểm giá trị hiện tại của cờ trên staging.

Commit `ee93da5` ngày 16/12/2026 mở Quên Store Key trên bản demo và ghi đặt lại PIN, chuyển quyền, đổi email "vẫn bị chặn", không nêu lý do. AI không tìm thấy quyết định nào trong docs giải thích việc giữ chặn Quên PIN trên demo.

12. **Mở những gì trên bản demo?**
    - **(a)** Chỉ Quên PIN chủ quán; chuyển quyền và đổi email vẫn chặn. AI khuyến nghị cách này: đúng phạm vi Linh gộp và đủ cho lối thoát khi chủ quán bị chặn.
    - **(b)** Mở cả Quên PIN, chuyển quyền và đổi email. Phạm vi kiểm chứng tăng thêm hai luồng.
13. **Cờ Edge Quên PIN trên staging để thế nào?** Edge `owner-provisioning` dùng chung cho Protected Preview và bản demo, giống trường hợp Quên Store Key.
    - **(a)** Bật thường trực, kèm quy trình rollback như Quên Store Key: tắt cờ thì dừng Quên PIN trên cả Preview và demo. AI khuyến nghị cách này. Trước khi bật, bước triển khai kiểm giá trị hiện tại của cờ, hàng thư Quên PIN đang chờ và hạn mức gửi thư của SMTP staging; AI chưa kiểm các điểm này.
    - **(b)** Chỉ bật trong cửa sổ thử. Ngoài cửa sổ, bản demo không có lối thoát khi chủ quán bị chặn, nên mục tiêu của DEC-PIN-07 không đạt.
14. **Thứ tự phát hành?**
    - **(a)** Phát hành Quên PIN trên demo trước, rồi giao diện giới hạn PIN, cuối cùng áp SQL giới hạn lên staging. AI khuyến nghị cách này: khi chặn có hiệu lực thì chủ quán đã có lối thoát, và khớp lựa chọn (a) ở câu 7.
    - **(b)** Gộp Quên PIN trên demo và giao diện giới hạn PIN vào cùng một lượt phát hành. Ít lượt phát hành hơn nhưng khó tách nguyên nhân khi có lỗi.
15. **Nghiệm thu Quên PIN trên domain demo bằng cách nào?**
    - **(a)** Chạy lại phần chính của TC-OWNER-56 (chủ quán thấy nút, nhận thư, đặt PIN mới và vào POS) và TC-OWNER-58 (thu ngân không thấy nút) trên domain demo với quán thử #0032. Linh tự nhập email, OTP và PIN; AI kiểm DB ở chế độ chỉ đọc. AI khuyến nghị cách này, vì bản demo dùng khóa ingress và build khác Preview.
    - **(b)** Chỉ dựa vào test tự động của build và cổng.

## Quyết định đã chốt

### DEC-PIN-01 — Giới hạn 10 lần sai, cảnh báo khi quá 5 lần, chặn 15 phút
- Trạng thái: đã chấp nhận; thời gian chặn được DEC-PIN-03 thay bằng 10 phút ngày 20/12/2026. Linh chốt ngày 07/12/2026 trong phiên trao đổi với Claude Code, khi trả lời Q-QRP-02 của change `add-qr-device-pairing`.
- Nội dung Linh nêu:
  - Giới hạn 10 lần nhập sai PIN.
  - Có cảnh báo nếu quá 5 lần sai.
  - Nhập sai lần thứ 10 thì chặn 15 phút.
  - Trong 15 phút này người dùng không đăng nhập passcode được, dù refresh trang hoặc xóa dữ liệu trên web.
- Hệ quả kỹ thuật do AI rút ra: trạng thái chặn phải được lưu và kiểm ở database, vì mọi thứ lưu trên trình duyệt đều mất khi xóa dữ liệu web.

### DEC-PIN-02 — Làm thành phase riêng
- Trạng thái: đã chấp nhận. Linh yêu cầu "phần này cần lưu lại làm phase riêng" ngày 07/12/2026.
- Thứ tự so với change QR: ngày 12/12/2026 Linh chọn làm change QR trước, change này làm sau: "ưu tiên làm phần QR này, phần giới hạn pin sẽ làm sau vì nó không quá quan trọng vào lúc này. chỉ cần note lại và không quên là được". Change QR ghi việc chấp nhận rủi ro trong khoảng chờ ở DEC-QRP-13. Đề xuất ngày 07/12/2026 của AI, xếp theo phương án (a) của Q-QRP-02 để phần server của change này áp trên staging trước QRP-T15, không được chọn. Nguyên văn Q-QRP-02 ghi ở DEC-QRP-13 của change QR.
- Vị trí trong `docs/roadmap.md`: nhóm G10, sau change QR. Linh trả lời "ok" cho khuyến nghị nhóm G10 ngày 12/12/2026; thứ tự sau change QR suy từ câu trả lời về thứ tự cùng ngày.

### DEC-PIN-03 — Chặn 10 phút thay cho 15 phút
- Trạng thái: đã chấp nhận. Linh nêu ngày 20/12/2026 khi giao làm change này: "tôi sẽ lấy mốc là 10 lần (kèm thông báo nếu sấp đủ 10 lần, cụ thể là quá 5 lần sai thì sẽ có cảnh báo số lượt còn lại, vượt quá khóa 10p)". AI nêu mâu thuẫn với mốc 15 phút của DEC-PIN-01 và khuyến nghị theo mốc mới; Linh duyệt cùng các khuyến nghị khác.
- Giới hạn 10 lần sai và cảnh báo khi quá 5 lần của DEC-PIN-01 giữ nguyên. Cảnh báo nêu số lượt còn lại.
- Số liệu AI tính theo mốc mới, với số lần sai về 0 khi hết chặn (DEC-PIN-04): mỗi nhân viên bị dò được khoảng 1.440 lượt mỗi ngày; dò hết PIN 6 chữ số mất khoảng 694 ngày (khoảng 1,9 năm), trung bình khoảng 347 ngày. Dò song song N nhân viên thì thời gian trung bình tới lần trúng đầu tiên khoảng 694/(N+1) ngày, ví dụ khoảng 63 ngày với 10 nhân viên.

### DEC-PIN-04 — Cách đếm, cảnh báo và hết chặn
- Trạng thái: đã chấp nhận. Linh duyệt khuyến nghị câu 1, 2, 3, 4, 10 và 11 ngày 20/12/2026.
- Đếm theo từng nhân viên của quán (câu 1 (a)).
- Cảnh báo từ lần sai thứ 6, kèm số lượt còn lại (câu 2 (a)).
- Số lần sai về 0 khi nhập đúng PIN và khi hết chặn; không tự giảm theo thời gian (câu 3, câu 11 (a)).
- Không có lối mở chặn mà không đổi PIN; chặn hết khi đủ 10 phút (câu 4).
- Màn PIN chỉ biết trạng thái chặn từ lỗi server trả về ở lần nhập PIN; không thêm giờ hết chặn vào danh sách nhân viên (câu 10).

### DEC-PIN-05 — Lối đổi PIN dùng chung bộ đếm và gỡ chặn
- Trạng thái: đã chấp nhận. Linh duyệt khuyến nghị câu 5 và 8 ngày 20/12/2026.
- Lần nhập sai PIN hiện tại ở `permission_change_own_pin` dùng chung bộ đếm với đăng nhập; tự đổi PIN thành công tính như một lần nhập đúng (câu 5).
- Đặt PIN mới qua quản trị nhân viên, Quên PIN chủ quán hoặc khôi phục chủ quán của người vận hành thì số lần sai về 0 và chặn được gỡ, chỉ khi lối đó thật sự ghi PIN mới. Kết quả `noop` không gỡ chặn (câu 8 (a)). Ngày 20/12/2026 DEC-PIN-14 thu hẹp ý này: lối quản trị nhân viên không gỡ chặn đang hiệu lực.
- Tiền điều kiện của bước viết đặc tả: kiểm trên staging gói kích hoạt quyền đã áp chưa và quyền gọi thực tế của `verify_employee_pin`, `start_employee_session` (câu 5).

### DEC-PIN-06 — Trình bày, phiên đang mở, phát hành và ngoài phạm vi
- Trạng thái: đã chấp nhận. Linh duyệt khuyến nghị câu 6, 7, 9 và danh sách ngoài phạm vi ngày 20/12/2026.
- Khi bị chặn, màn PIN hiện giờ hết chặn theo múi giờ quán, đếm ngược theo số giây server trả và khóa bàn phím của nhân viên đó; nhân viên khác vẫn chọn tên và nhập PIN được (câu 6).
- Phát hành giao diện trước, giao diện vẫn chạy đúng khi server chưa có giới hạn; sau đó mới áp SQL lên staging (câu 7 (a)).
- Phiên đang mở của nhân viên bị chặn được giữ; chặn chỉ áp cho lần đăng nhập mới (câu 9).
- Các mục ở phần "Ngoài phạm vi" giữ ngoài phạm vi.

### DEC-PIN-07 — Gộp việc bật Quên PIN chủ quán trên bản demo
- Trạng thái: đã chấp nhận. Ngày 20/12/2026 Linh hỏi vì sao màn chọn nhân viên trên production chưa có lối quên PIN của chủ quán. AI kiểm và báo tính năng đã làm, đã nghiệm thu trên staging nhưng bị chặn trên bản demo; lối thoát mà câu 1 và câu 8 dựa vào vì vậy không có trên domain demo. Linh chọn "Gộp vào change PIN" thay vì tách change riêng.
- Phạm vi chi tiết, cờ Edge, thứ tự phát hành và cách nghiệm thu chốt ở câu 12–15.

### DEC-PIN-08 — Quên PIN chủ quán trên bản demo và production
- Trạng thái: đã chấp nhận. Linh trả lời câu 12–15 ngày 20/12/2026.
- Câu 12: chỉ có Quên PIN cho chủ quán. Màn chọn nhân viên chỉ hiện "Quên mã PIN" khi chọn chủ quán; nhân viên khác không hiện vì không có email. Màn đăng nhập bằng PIN chỉ có lối quên này. Chuyển quyền và đổi email không mở thêm trên bản demo.
- Câu 13: bật cờ Quên PIN thường trực, dùng cho cả bản demo trên domain production. Quên PIN tách riêng với Quên Store Key: Quên Store Key nằm ở màn ghép quán; máy phải ghép được quán rồi mới dùng được Quên PIN. Trước khi bật, bước triển khai kiểm giá trị cờ hiện tại, hàng thư Quên PIN đang chờ và hạn mức gửi thư của SMTP staging.
- Câu 14: bật Quên PIN trên demo trước và kiểm tính năng này từ code tới bản chạy thật. Xong phần này mới làm phần giới hạn nhập PIN.
- Câu 15: nghiệm thu dựa vào test tự động. AI tự làm phần lớn việc kiểm, kể cả kiểm trên bản chạy thật; Linh kiểm các phần AI không làm được và tham gia ở các bước nhập mã. AI không nhập email, OTP hay PIN trên domain demo.
- Làm rõ ngày 24/12/2026: phương án (a) của câu 12 do AI khuyến nghị có nêu giữ chặn chuyển quyền và đổi email. Linh trả lời về Quên PIN, không nhắc riêng hai luồng này. Câu "Chuyển quyền và đổi email không mở thêm trên bản demo" ở trên là cách AI diễn giải câu trả lời đó. Mục tương ứng trong phần Ngoài phạm vi cũng do AI đề xuất, nằm trong danh sách Linh duyệt chung (DEC-PIN-06). Ngày 24/12/2026 Linh quyết định bật cả hai trên bản demo, thực hiện ở [PR #160](https://github.com/nguyentronglinh045/pos-cafe/pull/160). Phạm vi loại trừ của change này không đổi.

### DEC-PIN-09 — Giới hạn ô nhập PIN ở màn quản lý nhân viên
- Trạng thái: đã chấp nhận. Linh yêu cầu ngày 20/12/2026, cùng lúc trả lời câu 14: ô passcode ở màn quản lý nhân viên đang nhập thoải mái, chưa giới hạn 6 ký tự như passcode.
- Hiện trạng đọc ở `main@62a8937`: ba ô "PIN hiện tại", "PIN mới" và "Xác nhận PIN" chỉ đặt `inputMode: "numeric"`, nhận mọi ký tự và không giới hạn độ dài ([EmployeeDetailPane.tsx dòng 217–265](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/app/drawers/admin/EmployeeDetailPane.tsx#L217-L265)). Định dạng chỉ được kiểm khi bấm lưu qua `validateEmployeeForm` ([EmployeesDrawer.tsx dòng 155](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/app/drawers/admin/EmployeesDrawer.tsx#L155)).
- Yêu cầu: ba ô này chỉ nhận chữ số và tối đa 6 ký tự, khớp định dạng PIN 6 chữ số. Kiểm khi lưu và kiểm ở server giữ nguyên. Yêu cầu này làm cùng phần giới hạn nhập PIN, sau phần Quên PIN trên demo.

### DEC-PIN-10 — Hoàn tất đổi PIN bắt buộc cũng gỡ chặn
- Trạng thái: đã chấp nhận. Linh trả lời Q-PINL-16 ngày 20/12/2026, nguyên văn: "chọn A, vì code đã có sẵn rồi, giảm thời gian làm".
- Quyết định: chủ quán hoàn tất đổi PIN bắt buộc qua `permission_complete_required_pin_change` thì số lần sai về 0 và chặn được gỡ, như ba lối ở DEC-PIN-05. Trigger trên `passcode_hash` làm việc này, không sửa hàm.
- Phương án không chọn: (b) không gỡ, phải thêm điều kiện cho trigger và tách bước gỡ chặn của Quên PIN (design mục "Phương án không gỡ ở lối đổi PIN bắt buộc").
- Chỗ áp dụng: PINL-R6, UC-PINL-04, TC-PINL-08 (e).

### DEC-PIN-11 — Câu báo khi chủ quán tự đổi PIN
- Trạng thái: đã chấp nhận. Linh trả lời Q-PINL-17 ngày 20/12/2026, nguyên văn: "chọn A".
- Quyết định: lối tự đổi PIN giữ toast lỗi như hiện nay, câu theo cùng mẫu màn PIN, nguyên văn ở Q-PINL-17 (a) và UC-PINL-03.
- Phương án không chọn: (b) một câu chung cho mọi lần sai, người dùng không biết sắp bị chặn; (c) hiện dưới ô "PIN hiện tại", phải sửa thêm cách hiện lỗi của ô.
- Chỗ áp dụng: PINL-R5, UC-PINL-03, TC-PINL-18.

### DEC-PIN-12 — Sáu điểm AI cụ thể hóa được xác nhận
- Trạng thái: đã chấp nhận sáu điểm (1, 2, 3, 5, 6, 7) ở mục "Điểm AI cụ thể hóa"; Linh trả lời ngày 20/12/2026. Điểm 4 chốt riêng ở DEC-PIN-13.

### DEC-PIN-13 — Giờ hết chặn do server tính, hiện theo múi giờ quán
- Trạng thái: đã chấp nhận ngày 20/12/2026. Linh trả lời điểm 4 lần đầu: "cái này cần cân nhắc nên hiện theo giờ của server theo cùng". AI hỏi lại ý này và nêu ba phương án; Linh trả lời "theo khuyến nghị của bạn", tức phương án (a).
- Quyết định (a): giữ như đặc tả. Server tính thời điểm hết chặn bằng đồng hồ DB. Lỗi chặn mang số giây còn lại và múi giờ của quán lưu trên server (`storeTimezone`, đọc từ `public.store_settings.timezone`). Màn PIN hiện "bị chặn tới HH:MM" theo giờ quán, không dùng đồng hồ hay múi giờ của thiết bị.
- Phương án (a) đáp ứng ý ban đầu của Linh: giờ hết chặn do server tính, múi giờ cũng lấy từ server. Vì vậy thiết bị bị chỉnh sai giờ hoặc đặt múi giờ khác vẫn hiện đúng giờ hết chặn (PINL-R4, TC-PINL-20).
- Phương án không chọn: (b) hiện giờ UTC, lệch 7 tiếng so với giờ quán ở Việt Nam; (c) chỉ hiện "thử lại sau N phút", không cho biết giờ hết chặn.
- Chỗ áp dụng: PINL-R3, PINL-R4, UC-PINL-01, UC-PINL-02, UC-PINL-03, TC-PINL-20.

### DEC-PIN-14 — Đặt PIN mới trong quản trị không gỡ chặn; chỉ chủ quán là ngoại lệ
- Trạng thái: đã chấp nhận. Linh chốt hướng và duyệt bản spec ngày 20/12/2026, nguyên văn "Duyệt spec", bản ở commit `88168b8`; ba điểm AI cụ thể hóa được duyệt cùng bản spec.
- Bối cảnh: khi nghiệm thu TC-PINL-32 trên Preview dùng staging (build `54df680`), "Thu ngân thử PINL" bị chặn tới 22:01. Linh đặt PIN mới cho nhân viên này trong quản trị; server xóa dòng đếm, nhưng màn chọn nhân viên trên cùng máy vẫn khóa bàn phím tới hết đếm ngược, vì máy chỉ biết chặn qua lỗi server (DEC-PIN-04 câu 10, UC-PINL-02 luồng "Quản lý đã đặt PIN mới cho X trên máy khác"). Tải lại trang thì đăng nhập được bằng PIN mới. AI đề xuất cho màn chọn nhân viên nghe tín hiệu Realtime để xóa khóa trên máy. Linh hỏi trường hợp đổi PIN trên máy khác, rồi đề xuất, nguyên văn: "tôi nghĩ nó nên bắt buộc chặn nhân viên đó, kể cả đã đổi pass luôn cho đơn giản". AI nêu riêng trường hợp Quên PIN chủ quán qua OTP; Linh trả lời, nguyên văn: "vậy thì chỉ ngoại lệ chủ quán thôi".
- Quyết định:
  - Nhân viên đang bị chặn vẫn bị chặn tới đúng giờ hết chặn cũ khi được đặt PIN mới trong quản trị nhân viên (`permission_admin_reset_pin`, kết quả `applied`). PIN mới được ghi ngay và dùng được từ giờ hết chặn.
  - Đặt PIN mới cho nhân viên chưa bị chặn (1–9 lần sai) vẫn đưa số lần sai về 0, như DEC-PIN-05.
  - Ngoại lệ chủ quán: mọi lối ghi PIN mới cho nhân viên vai trò `owner` vẫn gỡ chặn ngay, gồm Quên PIN bằng OTP, khôi phục chủ quán của người vận hành và hoàn tất đổi PIN bắt buộc (DEC-PIN-10). Quản lý không đặt lại được PIN chủ quán (`OWNER_PROTECTED`), nên ngoại lệ không mở thêm lối cho người khác gỡ chặn chủ quán.
  - Cách làm: chỉ sửa thân hàm trigger `private.employee_pin_attempts_reset()`, xóa dòng đếm khi dòng chưa bị chặn hoặc nhân viên có vai trò `owner`. Không sửa hai hàm đã thay, không sửa màn nhập PIN.
- Hệ quả: máy đã thấy chặn, máy khác và server cùng chặn tới một giờ; lệch giữa máy và server ở lối quản trị không còn. Thay một phần DEC-PIN-05 (lối quản trị nhân viên); DEC-PIN-10 giữ nguyên.
- Phương án không chọn:
  - (a) Màn chọn nhân viên nghe tín hiệu `store_change_signals` để xóa khóa trên máy, giữ gỡ chặn khi đặt PIN mới. Phụ thuộc kết nối Realtime; máy mất kết nối vẫn khóa tới hết đếm ngược.
  - (b) Không tắt bàn phím trên máy, để server quyết định ở mỗi lần nhập. Trái DEC-PIN-06 câu 6.
  - (c) Chặn cả lối của chủ quán. Chủ quán đã xác minh bằng OTP vẫn phải chờ tới 10 phút; phải sửa thêm `private.permission_pin_change`.
- Điểm AI cụ thể hóa, Linh xác nhận khi duyệt:
  1. Vai trò lấy từ dòng nhân viên lúc ghi PIN (`new.role` trong trigger).
  2. Màn quản trị không đổi: không thêm câu báo nhân viên đang bị chặn, vì dữ liệu quản trị không chứa trạng thái đếm (PINL-R7). Toast sau khi đặt lại giữ "Đã đặt lại PIN. Nhân viên cần đăng nhập lại.". Vì vậy không cần phát hành lại giao diện. Cập nhật 22/12/2026: câu báo khi PIN mới trùng PIN đang dùng đổi theo [DEC-PIN-15](../../../../docs/workflow/tasks/employee-pin-attempt-limit-2026-12-20/nghiem-thu.md#dec-pin-15).
  3. Phần SQL là một cặp file ứng viên mới (áp và gỡ), có khối kiểm riêng; áp lên staging cần Linh đồng ý riêng (PINL-T14).
- Chỗ áp dụng: requirement PINL-R1 (đoạn số lần sai về 0), PINL-R6, UC-PINL-02, UC-PINL-04, design mục "Giữ chặn khi đặt lại PIN trong quản trị", TC-PINL-08, TC-PINL-32, TC-PINL-33, TC-PINL-36, PINL-T13 đến PINL-T15.

## Câu hỏi Q-PINL-16 và Q-PINL-17, chốt ngày 20/12/2026

AI nêu hai câu này ngày 20/12/2026 khi viết sáu artifact. Linh trả lời cùng ngày, chọn phương án AI khuyến nghị ở cả hai câu; kết quả ở DEC-PIN-10 và DEC-PIN-11. Nội dung câu hỏi giữ nguyên để đối chiếu.

**Q-PINL-16 — Hoàn tất đổi PIN bắt buộc có gỡ chặn không?**
- Bối cảnh: DEC-PIN-05 kể ba lối ghi PIN mới gỡ chặn: quản trị nhân viên, Quên PIN chủ quán, khôi phục chủ quán. Còn lối thứ tư cũng ghi PIN mới: chủ quán có cờ đổi PIN bắt buộc hoàn tất đổi PIN qua `permission_complete_required_pin_change` ([owner-provisioning-suspension.sql dòng 199–212](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/supabase/candidate/owner-provisioning-suspension.sql#L199-L212)). Trường hợp xảy ra: chủ quán đang ở phiên đổi PIN bắt buộc thì người khác nhập sai PIN của chủ quán tới mức bị chặn.
- **(a)** Có gỡ chặn, như ba lối kia. **Linh chọn (a)** (DEC-PIN-10). AI khuyến nghị cách này: đúng nguyên tắc "ghi PIN mới thì gỡ chặn" của DEC-PIN-05; trigger trên `passcode_hash` làm việc này sẵn, không phải sửa hàm; chủ quán vừa đặt PIN mới đăng nhập được ngay.
- **(b)** Không gỡ. Chủ quán đặt PIN mới xong vẫn phải chờ hết 10 phút. Phải thêm cờ để trigger bỏ qua lối này (design mục "Phương án không gỡ ở lối đổi PIN bắt buộc").
- Chỗ phụ thuộc: PINL-R6, UC-PINL-04, TC-PINL-08 (e).

**Q-PINL-17 — Câu báo khi chủ quán tự đổi PIN mà nhập sai PIN hiện tại?**
- Bối cảnh: DEC-PIN-05 cho lối tự đổi PIN dùng chung bộ đếm, nhưng câu 2 và câu 6 chỉ chốt câu báo ở màn nhập PIN. Lối tự đổi PIN hiện báo lỗi bằng toast "PIN hiện tại không đúng." ([permissionIdentityRepo.ts dòng 114](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/adapters/supabase/permissionIdentityRepo.ts#L114), [EmployeesDrawer.tsx dòng 258–261](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/app/drawers/admin/EmployeesDrawer.tsx#L258-L261)).
- **(a)** Dùng toast như hiện nay, câu theo cùng mẫu màn PIN. **Linh chọn (a).** Lần 1–5: "PIN hiện tại không đúng." Lần 6–9: "PIN hiện tại không đúng. Bạn đã nhập sai {n} lần. Sai thêm {10 − n} lần, đăng nhập bằng PIN sẽ bị chặn 10 phút." Bị chặn: "PIN của bạn đang bị chặn tới {HH:MM}. Phiên đang mở vẫn dùng được; thử đổi PIN lại sau thời điểm này." Không có giờ: "PIN của bạn đang tạm bị chặn. Vui lòng thử lại sau." AI khuyến nghị cách này: cùng mẫu với màn PIN, nói rõ phiên đang mở không bị đóng (DEC-PIN-06 câu 9), không phải thêm thành phần giao diện.
- **(b)** Giữ "PIN hiện tại không đúng." cho mọi lần sai và một câu chung khi bị chặn. Ít chữ hơn, nhưng người dùng không biết sắp bị chặn đăng nhập.
- **(c)** Như (a) nhưng hiện dưới ô "PIN hiện tại" thay vì toast. Dễ thấy hơn, phải sửa thêm cách hiện lỗi của ô.
- Chỗ phụ thuộc: PINL-R5, UC-PINL-03, TC-PINL-18.

## Điểm AI cụ thể hóa, Linh trả lời ngày 20/12/2026 ở PINL-T00

AI nêu bảy điểm dưới đây để Linh xác nhận khi duyệt ở PINL-T00. Linh trả lời ngày 20/12/2026, nguyên văn: "1: đồng ý, 2: đúng, 3: đúng, 4: cái này cần cân nhắc nên hiện theo giờ của server theo cùng, 5: đúng, 6: đồng ý, 7: đồng ý". Sáu điểm đã chốt ở DEC-PIN-12. Điểm 4 AI hỏi lại và Linh chốt cùng ngày ở DEC-PIN-13.

1. Vô hiệu rồi kích hoạt lại nhân viên không đổi số lần sai (PINL-R1, TC-PINL-12 (g)). Linh: đồng ý.
2. Nhân viên có vai trò bị tắt vẫn được đếm; người biết UUID của họ vì vậy biết được họ tồn tại qua `details` (design mục Rủi ro). Linh: đúng.
3. Nhập đúng PIN thì số lần sai về 0 cả khi vai trò bị tắt và đăng nhập trả `EMPLOYEE_ROLE_UNAVAILABLE` (PINL-R1). Linh: đúng.
4. Lỗi chặn mang múi giờ của quán để màn PIN hiện đúng giờ hết chặn khi chưa có phiên nhân viên (PINL-R3, design mục Phương án đã cân nhắc). Linh: "cái này cần cân nhắc nên hiện theo giờ của server theo cùng". AI hỏi lại ý "theo giờ của server", nêu ba phương án; Linh trả lời "theo khuyến nghị của bạn", tức phương án (a). Đã chốt ở DEC-PIN-13; thiết kế giữ như bản đã viết.
5. Ở lối tự đổi PIN, lần sai thứ 10 vẫn ghi audit `INVALID_PIN` như các lần sai khác; yêu cầu gửi khi đang bị chặn không ghi audit và không lưu kết quả theo `requestId` (PINL-R5). Linh: đúng.
6. Gỡ chặn bằng trigger trên `passcode_hash` thay vì sửa từng hàm ghi PIN (design). Linh: đồng ý.
7. File áp từ chối chạy khi database còn lối cũ gọi được từ client: đăng nhập `start_employee_session`, `verify_employee_pin`, hoặc ghi PIN `reset_employee_pin`, `seed_employee` (PINL-R8). Linh: đồng ý.

## Câu hỏi phải chốt trước khi làm

Không còn câu hỏi mở tính tới ngày 20/12/2026.
