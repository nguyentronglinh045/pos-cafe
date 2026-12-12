# Giới hạn số lần nhập sai PIN nhân viên

Trạng thái ngày 12/12/2026: **mới có proposal, chưa viết đặc tả, chưa triển khai**. Linh nêu yêu cầu ngày 07/12/2026 trong phiên trao đổi với Claude Code về change [`add-qr-device-pairing`](../add-qr-device-pairing/proposal.md) (DEC-QRP-13 của change đó) và yêu cầu lưu thành phase riêng. Hiện trạng mã được đối chiếu ở `main@29852a5`. Sáu artifact còn lại viết khi Linh giao làm change này. Ngày 12/12/2026 Linh chọn làm change QR trước, change này làm sau, và đồng ý xếp change này vào nhóm G10 của [roadmap](../../../docs/roadmap.md), sau change QR. Ngày 08/12/2026 AI thêm câu hỏi 8 và 9 khi rà lại các trường hợp biên.

## Why

Nhân viên mở phiên làm việc bằng cách chọn tên rồi nhập PIN 6 chữ số. Hàm `permission_start_session` chỉ so PIN với giá trị băm và trả `INVALID_PIN` khi sai, không đếm số lần sai và không chặn ([owner-provisioning-suspension.sql dòng 118–127](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/owner-provisioning-suspension.sql#L118-L127)). Máy đã ghép quán đọc được danh sách nhân viên ([dòng 109–116](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/owner-provisioning-suspension.sql#L109-L116)). Vì vậy ai có một máy đã ghép đều có thể thử PIN không giới hạn, kể cả PIN chủ quán.

Change `add-qr-device-pairing` làm việc ghép máy dễ hơn: ai có ảnh mã QR còn hạn đều ghép được máy trong 5 phút. Linh yêu cầu giới hạn thử sai PIN và lưu thành phase riêng. AI đề xuất làm phase này trước khi kiểm tính năng QR trên staging và trước khi phát hành. Ngày 12/12/2026 Linh chọn làm QR trước, phase này làm sau, với lời dặn "chỉ cần note lại và không quên là được" (DEC-QRP-13 của change QR).

Tìm trong `supabase/` và `src/` ngày 06/12/2026 chỉ thấy cơ chế khóa cho mã OTP ([StoreKeyRotationPanel.tsx dòng 25](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/drawers/admin/StoreKeyRotationPanel.tsx#L25)), không có cho PIN.

## What Changes

- Server đếm số lần nhập sai PIN.
- Khi đã sai quá 5 lần, màn nhập PIN hiện cảnh báo.
- Lần sai thứ 10 làm việc đăng nhập bằng PIN bị chặn 15 phút.
- Trong 15 phút bị chặn, server từ chối cả PIN đúng. Refresh trang, xóa dữ liệu web hay ghép lại máy đều không gỡ được chặn, vì trạng thái chặn nằm ở database chứ không ở trình duyệt.
- Định dạng PIN giữ nguyên. Việc các hàm khác cũng so PIN có dùng chung giới hạn hay không là câu hỏi 5 bên dưới.

## Capabilities

### New Capabilities

Không có.

### Modified Capabilities

- `employee-session`: requirement "Chọn nhân viên và xác minh PIN" thêm giới hạn thử sai, cảnh báo và thời gian chặn. Requirement "Bảo vệ PIN" giữ nguyên; việc đếm và chặn đều làm ở database.

## Impact

- **Server:** SQL ứng viên mới gồm nơi lưu số lần sai và giờ hết chặn; sửa `permission_start_session` để kiểm chặn trước khi so PIN, đếm khi sai và về 0 khi đúng; mã lỗi mới cho trạng thái bị chặn, kèm giờ hết chặn theo giờ server.
- **Client:** màn nhập PIN (`PasscodeScreen`) hiện cảnh báo và thời gian còn bị chặn; adapter Supabase và mock.
- **Tài liệu:** `docs/data-model.md`, `docs/features.md`, `docs/screens.md`, và baseline `openspec/specs/employee-session/spec.md` khi archive.
- **Không đổi:** định dạng PIN, RLS các bảng hiện có, luồng ghép thiết bị.

## Ngoài phạm vi

AI đề xuất để các mục dưới đây ngoài phạm vi. Linh có thể đưa vào khi duyệt.

- Giới hạn nhập PIN theo IP hoặc theo thiết bị.
- Thông báo cho chủ quán khi có nhân viên bị chặn.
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

## Câu hỏi phải chốt trước khi làm

Các câu dưới đây không phụ thuộc nhau, trừ câu 8 có liên hệ với câu 4 như ghi ở câu 8. Linh trả lời khi giao làm change này. Mỗi câu kèm khuyến nghị của AI.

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

## Quyết định đã chốt

### DEC-PIN-01 — Giới hạn 10 lần sai, cảnh báo khi quá 5 lần, chặn 15 phút
- Trạng thái: đã chấp nhận. Linh chốt ngày 07/12/2026 trong phiên trao đổi với Claude Code, khi trả lời Q-QRP-02 của change `add-qr-device-pairing`.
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
