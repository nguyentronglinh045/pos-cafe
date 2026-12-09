# Ghép điện thoại vào quán bằng mã QR

Trạng thái ngày 07/12/2026: **đặc tả chờ duyệt, chưa triển khai**. Linh chốt hướng và các quyết định qua trao đổi với Claude Code ngày 06/12/2026. Ngày 07/12/2026 Linh trả lời Q-QRP-02, Q-QRP-03 và yêu cầu viết rõ hơn DEC-QRP-11. Hiện trạng mã được đối chiếu ở `main@29852a5`. Bộ đủ bảy phần: [spec](specs/store-onboarding/spec.md), [use case](usecases.md), [thiết kế](design.md), [ca kiểm thử](testplan.md), [truy vết](traceability.md), [các bước](tasks.md). Bàn giao và kết quả review ở [hồ sơ task](../../../docs/workflow/tasks/qr-device-pairing-2026-12-06.md).

## Why

Muốn ghép một thiết bị vào quán, hiện người dùng phải gõ Store Key vào ô nhập ([StorePairingScreen.tsx dòng 77–89](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/screens/StorePairingScreen.tsx#L77-L89)). Key là mật khẩu của tài khoản quán `store{N}@store.pos.local` ([authRepo.ts dòng 21–28](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/adapters/supabase/authRepo.ts#L21-L28)). Key gồm số quán, dấu gạch và **32 ký tự bí mật** ([handler.ts dòng 137–147](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/functions/owner-provisioning/handler.ts#L137-L147)):
- lúc tạo quán, số quán không đệm, ví dụ `12-<32 ký tự>` ([dòng 235](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/functions/owner-provisioning/handler.ts#L235));
- lúc đổi key, số quán đệm đủ 4 chữ số, ví dụ `0012-<32 ký tự>` ([dòng 425](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/functions/owner-provisioning/handler.ts#L425)).

Linh nhận thấy gõ lại key trên điện thoại rất khó. Phần lớn quán được tạo và quản lý trên máy tính màn lớn, nên máy tính đã ghép là nơi tự nhiên để đưa điện thoại vào quán.

Muốn có key, người dùng phải được người khác cho biết. Key chỉ hiện ra:
- lúc tạo quán;
- lúc đổi key, trên màn hình ([StoreKeyRotationPanel.tsx dòng 273–286](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/drawers/admin/StoreKeyRotationPanel.tsx#L273-L286)) và trong thư gửi chủ quán ([handler.ts dòng 272](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/functions/owner-provisioning/handler.ts#L272));
- qua email "Quên Store Key".

Ghép bằng QR giúp nhân viên vào quán mà không cần biết key. Nhờ vậy key ít bị lộ hơn, và chủ quán ít phải đổi key khi nhân viên nghỉ việc.

## What Changes

- Mục **Cài đặt** có thêm phần "Ghép điện thoại bằng QR" cho người có quyền `settings.manage`. Máy tính hiện một mã QR sống 5 phút, kèm giờ hết hạn và nút sao chép hoặc tải ảnh mã.
- Mã là link của web dạng `<origin chính>/#pair-token=<token>`. Điện thoại chưa ghép quét bằng camera có sẵn, mở link rồi vào màn nhập PIN. Người dùng không phải gõ key và không thấy key.
- Màn **Ghép thiết bị** có thêm nút "Nhập ảnh mã QR" để ghép từ ảnh mã được gửi qua máy khác. Nút chỉ có ở màn này và chỉ bật khi máy chắc chắn chưa ghép.
- Máy đã ghép quán thì bỏ qua mã QR. Muốn dùng mã, người dùng phải gỡ ghép trước.
- Server đổi token lấy phiên đăng nhập của quán mà không trả Store Key. Đổi Store Key làm mọi mã còn hạn mất hiệu lực. Server giới hạn số lần đổi mã theo IP.
- Tính năng bật trước trên bản Preview để kiểm. Khi kiểm trên staging và máy thật đạt, và giới hạn thử sai PIN đã có hiệu lực theo định nghĩa ở DEC-QRP-13, tính năng được phát hành lên domain chính `pos-cafe-azure.vercel.app` (DEC-QRP-12).
- Định dạng key, cách kiểm key và cách đổi key giữ nguyên. Luồng nhập Store Key giữ nguyên, trừ hai điểm: trong lượt ghép, ô Store Key, "Quay lại" và "Chưa có quán? Tạo quán mới" bị tắt (hiện nay vẫn dùng được trong lúc chờ), và lượt chạy quá 30 giây thì hiện nút "Tải lại ứng dụng". Hai điểm này chờ Linh xác nhận ở QRP-T00.

## Capabilities

### New Capabilities

Không có. Tính năng mở rộng năng lực ghép thiết bị đang có.

### Modified Capabilities

- `store-onboarding`: thêm các requirement QRP-R1 đến QRP-R11 về hiện mã, ghép bằng link hoặc ảnh, và ràng buộc an toàn. Requirement "Ghép thiết bị bằng Store Key" và "Bảo mật Store Key" của baseline giữ nguyên.

## Impact

- **Truy vết yêu cầu:** mở rộng FR-02 (ghép thiết bị vào đúng quán) và giữ NFR-02 (cô lập theo quán, chặn quán tạm ngưng). Không lật lại quyết định nào trong `docs/requirements.md` hoặc `pos-cafe-context.md`. Khi archive, câu mô tả FR-02 cần bổ sung cách ghép bằng mã QR.
- **Client (`main`):**
  - `StorePairingScreen`, `GeneralSettingsDrawer` và một panel mới.
  - Xử lý link khi tải trang và khi fragment đổi.
  - Port mới trong `src/ports`, adapter Supabase và mock.
  - Cờ `VITE_QR_PAIRING` và `VITE_PUBLIC_APP_ORIGIN` trong `runtimePorts.ts` và `scripts/project-preview.mjs`. Bản Preview bật cờ từ QRP-T04. Bản demo công khai bật cờ và đặt origin chính ở QRP-T16.
- **Server (`main`):**
  - SQL ứng viên mới gồm bảng mã ghép, bảng đếm theo IP và hai RPC.
  - Edge Function `owner-provisioning` có thêm action `redeemPairingCode` sau cờ.
  - Cổng Vercel `api/owner-otp.js` cho action này đi qua trên bản Preview, có hợp đồng phản hồi riêng. Bản demo công khai bị chặn tới QRP-T16.
- **Phát hành:** change này gồm bước phát hành lên domain chính `pos-cafe-azure.vercel.app` ở QRP-T16, theo DEC-QRP-12. Domain này là bản demo công khai và dùng database staging. Bước phát hành chỉ làm sau khi QRP-T15 đạt và giới hạn thử sai PIN đã có hiệu lực theo định nghĩa ở DEC-QRP-13. Linh tự chạy workflow phát hành "Frontend public demo (manual)" và tự duyệt environment `production`.
- **Thư viện mới:** `qrcode-generator` để tạo mã, `jsqr` để đọc ảnh. Trước khi cài phải báo dung lượng theo quy tắc máy.
- **Không đổi:** RLS các bảng hiện có, realtime, định dạng Store Key, luồng đổi key và luồng quên key.

## Quyết định đã chốt

DEC-QRP-01 đến DEC-QRP-10 do Linh chốt ngày 06/12/2026 trong phiên trao đổi với Claude Code. Các lượt trả lời của Linh được đánh số theo thứ tự trong phiên: lượt 1 đến 6 ngày 06/12/2026, lượt 7 ngày 07/12/2026. DEC-QRP-12 và DEC-QRP-13 ghi câu trả lời của Linh ở lượt 7; phần AI cụ thể hóa trong hai mục này được ghi riêng và chờ Linh xác nhận ở QRP-T00. DEC-QRP-11 là các thông số và ràng buộc AI đề xuất thêm khi viết spec. Linh chưa chốt các mục này; Linh duyệt, sửa hoặc bỏ ở QRP-T00.

### DEC-QRP-01 — Hiện QR ở Cài đặt trên máy đã ghép
- Trạng thái: đã chấp nhận. Người đề xuất và người chốt: Linh (lượt 2).
- Nguồn: Linh mô tả mong muốn: quán phần lớn được tạo trên máy tính, mục cài đặt của quán hiện mã QR, điện thoại quét là đăng nhập vào quán không cần nhập key, người dùng không biết key, mã có thể làm mới mỗi 5 phút.
- Phương án đã cân nhắc:
  - **A.** QR tĩnh chứa Store Key.
  - **B.** Mã ghép ngắn hạn do server cấp.
  - **C.** Ghép ngược chiều: điện thoại hiện mã, máy chủ quán duyệt.
  - **D.** Chỉ cải thiện ô nhập.
- Chọn: B, hiện trong Cài đặt.
- Lý do loại các phương án khác:
  - A biến ảnh QR thành mật khẩu sống tới lần đổi key, và người dùng vẫn đọc được key.
  - C cần camera ở máy chủ quán và cơ chế chờ duyệt, phức tạp nhất.
  - D không bỏ được việc gõ key.
- Hệ quả: cần server cấp phiên mà không trả key (DEC-QRP-10).

### DEC-QRP-02 — Quyền hiện mã là `settings.manage`
- Trạng thái: đã chấp nhận. Linh đồng ý với khuyến nghị của AI (lượt 3).
- Phương án: chỉ chủ quán, giống luồng đổi key ([GeneralSettingsDrawer.tsx dòng 45–49](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/drawers/admin/GeneralSettingsDrawer.tsx#L45-L49)); hoặc ai có `settings.manage`.
- Lý do chọn `settings.manage`:
  - Quản lý được cấp quyền vẫn ghép máy được khi chủ vắng.
  - Máy mới vẫn phải qua PIN nhân viên. Giới hạn của lớp PIN này ghi ở DEC-QRP-03.
  - Không phải sửa danh mục quyền. Quyền này mặc định chỉ thuộc chủ quán ([017_permission_catalog_bridge.sql dòng 54–56](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/migrations/017_permission_catalog_bridge.sql#L54-L56)) và cấp thêm được cho người khác ([permissionOverrides.test.ts dòng 40](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/core/permissionOverrides.test.ts#L40)).

### DEC-QRP-03 — Một mã sống 5 phút, nhiều máy dùng được
- Trạng thái: đã chấp nhận. Linh chọn ở lượt 3, **không theo khuyến nghị** mã dùng một lần của AI.
- Lý do Linh nêu: giảm tải code và server.
- Đánh đổi:
  - Ai có ảnh mã còn hạn đều ghép được máy, không giới hạn số máy.
  - Phần ghép tự làm mới tới khi 30 phút không có thao tác. Vì vậy màn hình quầy có thể hiện mã dùng được liên tục khoảng 35 phút sau lần thao tác cuối.
  - Không có nút hủy mã. Đóng mục Cài đặt không hủy mã. Muốn mã còn hạn mất hiệu lực sớm thì chỉ có cách đổi Store Key.
  - Máy ghép xong vẫn phải chọn nhân viên và nhập PIN. Nhưng hiện **chưa có giới hạn thử sai PIN**:
    - `permission_start_session` chỉ so PIN, không đếm hay khóa khi sai ([owner-provisioning-suspension.sql dòng 118–127](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/owner-provisioning-suspension.sql#L118-L127)).
    - PIN gồm 6 chữ số.
    - Máy đã ghép đọc được danh sách nhân viên ([dòng 109–116](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/owner-provisioning-suspension.sql#L109-L116)).

    Người có ảnh mã có thể ghép máy rồi thử PIN không giới hạn, kể cả PIN chủ quán. Mã QR làm bước ghép máy dễ hơn gõ key, nên khoảng trống này nặng hơn trước. Linh yêu cầu làm giới hạn thử sai PIN thành phase riêng (DEC-QRP-13). AI đề xuất làm phase đó trước QRP-T15; Linh xác nhận ở QRP-T00.
- Lợi ích: máy tính không cần hỏi trạng thái mã. Server chỉ tạo mã khi mở phần ghép, khi mã đang hiện còn 30 giây mà đủ điều kiện làm mới (mục 11.8), hoặc khi bấm "Hiện mã mới".

### DEC-QRP-04 — Không có nút sao chép link
- Trạng thái: đã chấp nhận (lượt 3). Lý do Linh nêu: ưu tiên quét.

### DEC-QRP-05 — Nhập ảnh QR, ghép luôn, không hiện key
- Trạng thái: đã chấp nhận.
- Nguồn: Linh yêu cầu nhập ảnh mã QR cho trường hợp gửi ảnh qua máy khác (lượt 3), rồi chốt "ghép luôn" (lượt 4).
- Lý do không hiện key: hiện key thì phá mục tiêu ở DEC-QRP-01 và cần thêm endpoint trả key.

### DEC-QRP-06 — Nút sao chép ảnh và tải ảnh, không có dán Ctrl+V
- Trạng thái: đã chấp nhận.
- Nguồn:
  - Ở lượt 4, Linh bỏ phần dán ảnh vì trên máy tính đã có nhiều cách chia sẻ ảnh.
  - Cùng lượt, Linh yêu cầu nút sao chép ảnh hoặc tải ảnh để bảo đảm UX cho người không rành.
  - AI đề xuất làm cả hai nút. Ở lượt 5, Linh đọc và trả lời phần còn lại đã ổn.
- Hệ quả: ảnh tải về hoặc sao chép không chứa Store Key và có ghi giờ hết hạn.

### DEC-QRP-07 — Link trên trình duyệt không đổi
- Trạng thái: đã chấp nhận.
- Nguồn: Linh yêu cầu phương án bảo đảm link web chính không bị đổi (lượt 4). Sau lượt 4, AI trình bày bốn bảo đảm dưới đây. Ở lượt 5, Linh xác nhận ý là link trên trình duyệt và phương án của AI đã ổn.
- Bốn bảo đảm, theo đúng phương án Linh đã nhận:
  1. Link trong QR luôn là web chính `https://pos-cafe-azure.vercel.app/#pair-token=…` ([project-public-demo.mjs dòng 9](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/scripts/project-public-demo.mjs#L9)). Domain này được gán lúc build bản phát hành, không phụ thuộc người tạo mã đang mở web bằng địa chỉ nào. Bản thử và máy local dùng domain đang mở. Lý do: trình duyệt lưu trạng thái ghép riêng cho từng domain.
  2. Token nằm sau dấu `#` trên trang gốc và bị xóa khỏi thanh địa chỉ ngay khi đọc. Không thêm đường dẫn mới, không sửa `vercel.json`.
  3. Không có link Supabase, không sửa cấu hình Auth.
  4. Không đổi Store Key và luồng nhập key.
- Link trong QR vẫn chỉ sống 5 phút.
- **Thời điểm áp dụng bảo đảm 1:** Linh chốt đưa tính năng lên domain chính nếu kiểm ổn (DEC-QRP-12).
  - Trước bước phát hành QRP-T16, tính năng chỉ bật trên bản Preview. QR trên Preview trỏ về địa chỉ Preview đang mở.
  - Ở QRP-T16, build của bản demo công khai đặt `VITE_PUBLIC_APP_ORIGIN=https://pos-cafe-azure.vercel.app`. Từ đó QR tạo trên bản demo luôn trỏ về domain chính.
  - Tới QRP-T16, cổng `/api/owner-otp` chặn `redeemPairingCode` trên bản demo, giống cách đang chặn các action nhạy cảm khác ([api/owner-otp.js dòng 76](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/api/owner-otp.js#L76)).

### DEC-QRP-08 — Chỉ máy chưa ghép mới dùng mã QR
- Trạng thái: đã chấp nhận. Linh bổ sung ràng buộc ở lượt 5.
- Nội dung:
  - Quét mã hoặc nhập ảnh QR chỉ dành cho màn ghép quán.
  - Máy đã ghép quán không có chỗ nào hiện mục này.
  - Muốn dùng mã thì phải gỡ quán để ra màn Store Key.
- Hệ quả kỹ thuật: app không ẩn được camera hệ thống, nên chặn ở bước xử lý link (QRP-R7). Lối nhập ảnh kiểm lại phiên quán ngay trước khi đổi mã.

### DEC-QRP-09 — Sáu biện pháp bổ sung
- Trạng thái: đã chấp nhận. Linh trả lời "Nhận, mở OpenSpec" ở lượt 6.
- Nội dung:
  1. Giờ hết hạn tính theo giờ server.
  2. Chỉ tự làm mới khi tab đang hiển thị, dừng khi đã 30 phút không thao tác.
  3. Đổi Store Key làm mã còn hạn mất hiệu lực; quán tạm ngưng không tạo mã và không ghép được.
  4. Cờ bật tắt và bản mock cho kiểm thử.
  5. Gợi ý mở bằng Chrome hoặc Safari khi đang ở trình duyệt trong ứng dụng, không chặn.
  6. Giới hạn đổi mã theo IP và dọn mã hết hạn khi tạo mã mới.

### DEC-QRP-10 — Cấp phiên bằng magic link phía server
- Trạng thái: đã chấp nhận **có điều kiện**.
- Nguồn:
  - Ở lượt 4, Linh giao AI đề xuất phương án giữ link web chính ("cái này cần bạn hỗ trợ phương án phù hợp").
  - Sau lượt 5, AI đề xuất cấp phiên bằng magic link phía server, có điều kiện thử trên staging, cùng sáu biện pháp ở DEC-QRP-09.
  - Linh chấp nhận cả gói bằng câu "Nhận, mở OpenSpec" ở lượt 6.
- Phương án đã cân nhắc:
  - **(1)** Server trả key để client tự đăng nhập. Loại vì key tới điện thoại.
  - **(2)** Server giải mã key, tự đăng nhập rồi trả phiên. Loại làm phương án chính vì phải giải mã key và phụ thuộc bản mã hóa của từng quán.
  - **(3)** Server lấy mã đăng nhập dùng một lần qua admin API `generateLink`, điện thoại gọi `verifyOtp({ token_hash })`.
- Chọn: (3), vì không đụng tới key.
- Điều kiện: task QRP-T01 phải thử thành công trên staging với quán thử, gồm cả các ca ở TC-QRP-25. Nếu thất bại, dừng các phần phụ thuộc và hỏi lại Linh trước khi chọn (2).

### DEC-QRP-11 — Thông số và ràng buộc AI đề xuất, chờ Linh chốt
- Trạng thái: AI đề xuất, **chưa được Linh chốt**. Linh duyệt, sửa hoặc bỏ từng mục 11.1 đến 11.8 ở QRP-T00.
- Ngày 07/12/2026 Linh yêu cầu nêu rõ hơn. AI viết lại theo từng mục, mỗi mục ghi nội dung, lý do và điều người dùng thấy. Nội dung kỹ thuật giữ như bản trước, trừ nhóm "Phát hành" đã được thay bằng DEC-QRP-12.
- Mục 11.6 và 11.7 là quyết định hành vi khi đổi Store Key, không nằm trong phần Linh giao AI đề xuất ở lượt 4. Hai mục này chặn một số thao tác của người dùng.
- Mục 11.8 do AI thêm ngày 08/12/2026, khi rà lại các trường hợp biên theo yêu cầu của Linh.

#### 11.1 — Mã ghép
- Nội dung: mỗi mã là 32 byte ngẫu nhiên, mã hóa base64url thành chuỗi 43 ký tự. Link dùng tham số `pair-token`.
- Lý do: dùng đúng cách sinh token phiên nhân viên đang có ([014_write_identity_and_ledger.sql dòng 219](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/migrations/014_write_identity_and_ledger.sql#L219)). Với 32 byte ngẫu nhiên, không thể đoán trúng một mã còn hạn trong 5 phút, kể cả khi dò ở tốc độ tối đa mà mục 11.4 cho phép.
- Người dùng thấy: chỉ thấy ảnh mã QR, không thấy chuỗi này.

#### 11.2 — Server chỉ lưu dấu băm của mã
- Nội dung: server lưu SHA-256 của mã, không lưu mã gốc.
- Lý do: người đọc được bảng mã ghép, ví dụ qua bản sao lưu database, cũng không dùng được mã.
- Người dùng thấy: không có gì khác.

#### 11.3 — Giờ hết hạn theo giờ server, hiển thị theo giờ quán
- Nội dung:
  - Hai RPC đọc giờ bằng `private.write_clock()` một lần ở đầu hàm, như các RPC ghi hiện có.
  - Mã hết hiệu lực khi `expires_at <= giờ server`.
  - Giờ hiển thị và giờ trong tên file ảnh theo múi giờ cấu hình của quán, không theo máy.
- Lý do: đồng hồ máy tính ở quầy có thể sai. Mục này cụ thể hóa DEC-QRP-09 mục 1.
- Người dùng thấy: mã tạo lúc 15:00 giờ quán ghi "Hết hạn lúc 15:05", kể cả khi đồng hồ máy đang chạy sai vài phút.

#### 11.4 — Giới hạn số lần đổi mã theo IP
- Nội dung:
  - Một IP được thử đổi mã tối đa 30 lần trong 10 phút, tính cả lần đúng và lần sai. Cửa sổ đếm gồm các lần có `attempted_at > giờ server − 10 phút`.
  - IPv4 đếm theo từng địa chỉ, kể cả khi IP được ghi ở dạng IPv6 ánh xạ (`::ffff:a.b.c.d`). IPv6 khác đếm theo mạng /64.
- Lý do: làm chậm việc dò mã hàng loạt. Ngưỡng không đặt thấp hơn, vì nhiều điện thoại trong quán dùng chung wifi thường có cùng IP. Mục này cụ thể hóa DEC-QRP-09 mục 6. IP dạng ánh xạ phải được đổi về IPv4; nếu không, mọi IPv4 ở dạng này rơi vào cùng một mạng /64 và dùng chung một bộ đếm.
- Người dùng thấy: lần thử thứ 31 trong 10 phút từ cùng một mạng nhận "Thử quá nhiều lần. Vui lòng đợi vài phút rồi quét lại."

#### 11.5 — Giới hạn ảnh nhập
- Nội dung: ảnh tối đa 10 MB và 40 triệu điểm ảnh. Cạnh dài được thu về tối đa 1600 px trước khi đọc mã.
- Lý do: giải mã ảnh khai kích thước rất lớn có thể làm sập tab, nhất là trên Safari iOS (bước 3 của phần Nhập ảnh trong [design.md](design.md)).
- Người dùng thấy: ảnh chụp màn hình và ảnh chụp ở chế độ thường của điện thoại nằm dưới giới hạn. Ảnh vượt giới hạn, ví dụ ảnh chụp ở chế độ 50 triệu điểm ảnh, bị từ chối kèm thông báo theo QRP-R6.

#### 11.6 — Máy có phiên cấp trước lần đổi Store Key không tạo được mã
- Nội dung:
  - RPC tạo mã kiểm claim `session_id` của access token còn trong `auth.sessions` của đúng tài khoản quán. Không còn thì báo `AUTH_REQUIRED`.
  - Nếu QRP-T01 cho thấy hàm không đọc được `auth.sessions`, AI chuyển sang phương án dự phòng ở design, so giờ cấp token (`iat`) với `resolved_at` của lượt đổi key, rồi chạy lại review.
- Lý do: đổi Store Key đổi mật khẩu tài khoản quán, và Auth xóa mọi phiên của tài khoản này. Máy đang dùng vẫn bán hàng tới khi phiên hết hạn, như hiện nay. Nhưng sau khi chủ đã đổi key, máy đó không nên dùng phiên cũ để đưa thêm máy mới vào quán. Mục này cụ thể hóa DEC-QRP-09 mục 3.
- Người dùng thấy: chủ quán đổi key lúc 10:00. Máy tính quầy ghép trước 10:00 vẫn bán hàng bình thường. Nhưng khi mở "Ghép điện thoại bằng QR", máy đó nhận "Phiên ghép thiết bị không còn hợp lệ. Vui lòng ghép lại." Muốn hiện mã, máy đó phải gỡ ghép rồi ghép lại bằng key mới, hoặc bằng mã QR từ một máy đã ghép sau lần đổi key.

#### 11.7 — Đang đổi Store Key thì không tạo và không đổi được mã
- Nội dung:
  - Khi quán có lượt đổi key `pending`, tạo mã báo `PAIRING_ROTATION_PENDING`. Đổi mã trả `PAIRING_CODE_INVALID`.
  - RPC tạo mã kiểm lượt đổi key trước khi kiểm phiên. Vì vậy máy có phiên vừa bị xóa trong lúc đổi key cũng nhận `PAIRING_ROTATION_PENDING`, không nhận `AUTH_REQUIRED`.
- Lý do: trong lúc đổi, mật khẩu Auth đã đổi nhưng key mới chưa được lưu cho quán. Cấp mã hay cấp phiên lúc này có thể để lọt phiên qua lượt đổi key. Mục này cùng 11.6 cụ thể hóa DEC-QRP-09 mục 3.
- Người dùng thấy:
  - Máy tính nhận "Lượt đổi Store Key đang được xử lý. Tạm thời chưa tạo được mã QR." cho tới khi lượt đổi key áp xong.
  - Nếu đối soát Auth lỗi sáu lần trong cùng pha, lượt đổi có thể giữ `pending` tới khi người vận hành xử lý ([limitations.md](../../../docs/limitations.md)). Suốt thời gian đó không máy nào của quán tạo được mã QR.

#### 11.8 — Làm mới khi mã còn 30 giây
- Nội dung: phần ghép lấy mã mới khi mã đang hiện còn 30 giây theo giờ server, thay vì đợi mã hết hạn. Mã cũ không bị hủy và vẫn dùng được tới hết 300 giây. Điều kiện tab hiển thị và 30 phút không thao tác giữ như QRP-R2.
- Lý do: người quét ở những giây cuối cần vài giây để mở link. Nếu chỉ làm mới khi mã đã hết hạn, lượt quét đó có thể tới server sau giờ hết hạn và bị báo mã không còn hiệu lực, trong khi màn hình đã hiện mã mới. Mỗi giờ panel gọi tạo mã khoảng 13 lần thay vì 12 lần.
- Người dùng thấy: đồng hồ đếm ngược nhảy từ "Còn 0:30" về "Còn 5:00" cùng một mã QR mới. Người vừa quét mã cũ vẫn ghép được. Mỗi lúc có tối đa hai mã của cùng panel còn hiệu lực.

Mã lỗi mới khai trong [design.md](design.md#mã-lỗi-mới).

### DEC-QRP-12 — Phát hành lên domain chính khi kiểm ổn
- Trạng thái: đã chấp nhận phần đưa việc phát hành vào change này. Cách làm cụ thể và cách hiểu "test ổn" do AI đề xuất, Linh xác nhận hoặc sửa ở QRP-T00.
- Câu hỏi trong proposal bản ngày 06/12/2026, nguyên văn:

  > **Q-QRP-03 (chặn QRP-T00):** DEC-QRP-07 mục 1 đã chốt QR luôn trỏ về domain chính `pos-cafe-azure.vercel.app`. AI đề xuất change này chỉ bật tính năng trên bản Preview, còn bật trên domain chính để một task phát hành riêng sau Q-QRP-02. Linh chọn:
  > - **(a)** Đồng ý thu hẹp như đề xuất. AI khuyến nghị cách này, vì cổng đang chặn action nhạy cảm trên bản demo và PIN chưa có giới hạn thử.
  > - **(b)** Đưa việc bật trên domain chính vào change này. Khi đó phải sửa nhánh chặn demo ở cổng, thêm task phát hành và chạy lại review.
- Bản tóm tắt AI gửi trong chat ngày 06/12/2026 (13:20 UTC), là câu Linh trả lời trực tiếp, nguyên văn:

  > **Q-QRP-03:** chỉ bật tính năng trên bản Preview (tôi khuyến nghị) hay đưa luôn domain chính vào change này.
- Linh trả lời ở lượt 7: "sẽ đưa lên domain chính luôn nếu test ổn". AI ghi câu này là phương án (b), vì "luôn" là đưa việc phát hành vào change này; câu hỏi trong chat cũng dùng chữ "đưa luôn domain chính vào change này". Linh không theo khuyến nghị (a) của AI.
- Hệ quả trực tiếp: change này gồm bước phát hành lên domain chính, là task QRP-T16. Bảo đảm 1 của DEC-QRP-07 áp dụng đầy đủ từ bước này.
- Cách làm do AI cụ thể hóa từ phương án (b):
  - Trước QRP-T16, tính năng chỉ bật trên bản Preview để kiểm.
  - QRP-T16 đổi build của bản demo công khai: bật `VITE_QR_PAIRING` và đặt `VITE_PUBLIC_APP_ORIGIN=https://pos-cafe-azure.vercel.app`. Cổng `/api/owner-otp` thôi chặn `redeemPairingCode` trên bản demo. Các action đang bị chặn trên bản demo vẫn bị chặn.
  - Linh tự chạy workflow "Frontend public demo (manual)" và tự duyệt environment `production`. AI không chạy workflow và không duyệt.
- Cách hiểu "test ổn" do AI đề xuất. PR của QRP-T16 chỉ được merge, và tính năng chỉ được phát hành, khi đủ ba điều kiện:
  1. QRP-T15 đạt mọi ca trong biên bản trên Preview, staging và máy thật. Ca chưa chạy tính là chưa đạt.
  2. Giới hạn thử sai PIN đã có hiệu lực theo định nghĩa ở DEC-QRP-13, và biên bản kiểm của change đó trên staging đạt, gồm ca chặn 15 phút.
  3. Review PR của QRP-T16 `APPROVE`. Vòng code QRP-T14 cho QRP-T02 đến QRP-T13 phải `APPROVE` từ trước, vì đó là điều kiện bắt đầu QRP-T16.

  Sau khi PR vào `main`, mọi lượt phát hành sau đó đều bật tính năng, nên không merge PR này khi chưa sẵn sàng phát hành. Sau khi phát hành, ca smoke TC-QRP-29 chạy trên domain chính. Ca này lỗi thì Linh tắt tính năng theo cách ghi ở QRP-T16.
- Hệ quả cho tài liệu: sửa nhánh chặn demo của cổng, thêm QRP-T16 và TC-QRP-29, chạy lại review spec từ vòng 7.

### DEC-QRP-13 — Giới hạn thử sai PIN làm phase riêng
- Trạng thái: đã chấp nhận phần nội dung giới hạn và việc làm thành phase riêng. Thứ tự so với QRP-T15 và QRP-T16 do AI đề xuất, Linh xác nhận hoặc sửa ở QRP-T00.
- Câu hỏi trong proposal bản ngày 06/12/2026, nguyên văn:

  > **Q-QRP-02 (chặn QRP-T15 và bước phát hành):** PIN nhân viên hiện chưa có giới hạn thử sai (DEC-QRP-03). Trước QRP-T15 và trước khi bật tính năng ở bản công khai, Linh chọn:
  > - **(a)** Làm change giới hạn thử sai PIN trước. AI khuyến nghị cách này.
  > - **(b)** Chấp nhận rủi ro bằng văn bản, ghi ngày và phạm vi áp dụng.
  >
  > Nếu chọn (a), QRP-T15 chỉ chạy sau khi change giới hạn PIN đã áp trên staging. QRP-T01 không phụ thuộc câu này.
- Bản tóm tắt AI gửi trong chat ngày 06/12/2026 (13:20 UTC), là câu Linh trả lời trực tiếp, nguyên văn:

  > **Q-QRP-02:** làm change giới hạn số lần thử sai PIN trước (tôi khuyến nghị), hay chấp nhận rủi ro bằng văn bản. Câu này chặn QRP-T15.
- Linh trả lời ở lượt 7. Phần Linh chốt:
  - Giới hạn 10 lần nhập sai PIN.
  - Có cảnh báo nếu quá 5 lần sai.
  - Nhập sai lần thứ 10 thì chặn 15 phút.
  - Trong 15 phút đó người dùng không đăng nhập passcode được, dù refresh trang hoặc xóa dữ liệu trên web.
  - Phần này lưu lại làm phase riêng.
- Ghi ở change riêng [`add-employee-pin-attempt-limit`](../add-employee-pin-attempt-limit/proposal.md). Change đó mới có proposal; các câu hỏi chi tiết ghi ở đó. Vị trí của change trong `docs/roadmap.md` chờ Linh chốt.
- Phần AI đề xuất, chờ Linh xác nhận: Linh nêu cụ thể cách giới hạn và không chọn chấp nhận rủi ro bằng văn bản, nên AI xếp thứ tự theo điều kiện của phương án (a):
  - QRP-T01 đến QRP-T14 không phụ thuộc change giới hạn PIN.
  - QRP-T15 chỉ chạy sau khi phần server của change giới hạn PIN đã áp trên staging.
  - QRP-T16 chỉ merge và phát hành khi giới hạn PIN đã có hiệu lực theo định nghĩa dưới đây.

  Câu "lưu lại làm phase riêng" cũng có thể hiểu là để sau. Nếu Linh muốn làm QR trước rồi mới làm giới hạn PIN, QRP-T15 và QRP-T16 sẽ chạy khi PIN chưa có giới hạn, và cần chấp nhận rủi ro theo phương án (b). Khi đó, trước khi giao triển khai, AI sửa mọi chỗ đang ghi thứ tự đề xuất trong cả hai change, tìm theo DEC-QRP-13, tên change `add-employee-pin-attempt-limit` và cụm "giới hạn thử sai PIN". Các chỗ đã biết ngày 08/12/2026: proposal của change này (DEC-QRP-03, What Changes, Impact, DEC-QRP-12 điều kiện 2, mục Phụ thuộc), spec R11, design mục Rủi ro, tasks QRP-T15 và QRP-T16, dòng phạm vi quyền ở đầu testplan, TC-QRP-29 (c), ghi chú QRP-R11 ở traceability, và proposal của change giới hạn PIN (Why, mục Phụ thuộc, DEC-PIN-02). Sau đó AI chạy lại review.
- Định nghĩa dùng chung cho change này: "giới hạn thử sai PIN có hiệu lực" nghĩa là phần đếm và chặn phía server đã áp trên database staging, dùng chung cho bản Preview và domain chính. Phần giao diện (cảnh báo, giờ hết chặn) phải có trên domain chính trước QRP-T16, hoặc được phát hành cùng lượt với QRP-T16.

## Câu hỏi phải chốt

Còn một câu hỏi có điều kiện. Ngoài ra, ở QRP-T00 Linh duyệt từng mục của DEC-QRP-11, cách hiểu "test ổn" ở DEC-QRP-12 và thứ tự so với change giới hạn PIN ở DEC-QRP-13, trước khi giao triển khai.

- **Q-QRP-01 (có điều kiện):** nếu QRP-T01 cho thấy magic link không dùng được với tài khoản quán, chọn cách cấp phiên nào? Chỉ hỏi khi spike thất bại, kèm kết quả đo.

Q-QRP-02 và Q-QRP-03 đã được Linh trả lời ngày 07/12/2026. Nguyên văn hai câu hỏi và câu trả lời ghi ở DEC-QRP-13 và DEC-QRP-12.

Duyệt bộ spec và giao triển khai vẫn là quyết định của Linh. Việc duyệt spec không tự cho phép phát hành hay đổi dữ liệu staging ngoài quán thử.

## Ngoài phạm vi

- Danh sách máy đã ghép và thu hồi từng máy. Mọi máy dùng chung tài khoản quán, và bỏ ghép chỉ đăng xuất trên máy đó ([authRepo.ts dòng 53–57](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/adapters/supabase/authRepo.ts#L53-L57)).
- Giới hạn thử sai PIN nhân viên. Làm ở change riêng [`add-employee-pin-attempt-limit`](../add-employee-pin-attempt-limit/proposal.md) (DEC-QRP-13).
- Nút hủy mã đang hiện.
- Trình quét QR bằng camera trong app (`getUserMedia`, `BarcodeDetector`).
- Hiện hoặc trả Store Key qua QR; nút sao chép link; dán ảnh Ctrl+V; QR trong email.
- Dùng mã QR để đổi quán khi máy đang ghép quán khác.
- Đổi định dạng Store Key, luồng đổi key hoặc quên key.

## Phụ thuộc

- Edge Function `owner-provisioning` và cổng `/api/owner-otp` đang chạy với khóa ingress, như luồng quên key ([ownerRecoveryPort.ts dòng 17–22](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/adapters/supabase/ownerRecoveryPort.ts#L17-L22), [handler.ts dòng 149–159](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/functions/owner-provisioning/handler.ts#L149-L159)).
- Cột `stores.key_generation` và bảng `private.store_key_rotations` của SQL đổi key ([owner-store-key-rotation.sql dòng 4–35](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/owner-store-key-rotation.sql#L4-L35)).
- Hàm kiểm phiên nhân viên `private.permission_current_employee` ở bản đang có hiệu lực ([owner-provisioning-readiness.sql dòng 4–44](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/owner-provisioning-readiness.sql#L4-L44)). Hàm quyền `private.configured_employee_permissions`, được dùng theo cách của `permission_read_guard` ([permission-read.sql dòng 5–13](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/permission-read.sql#L5-L13)).
- Một quán thử trên staging để chạy QRP-T01 và kiểm tích hợp, theo quy ước chỉ dùng quán thử.
- Change [`add-employee-pin-attempt-limit`](../add-employee-pin-attempt-limit/proposal.md) cho QRP-T15 và QRP-T16 (DEC-QRP-13).
- Workflow [frontend-release.yml](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/.github/workflows/frontend-release.yml) và script [project-public-demo.mjs](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/scripts/project-public-demo.mjs) cho QRP-T16. Workflow cần Linh duyệt environment `production`.
- Hai thư viện npm: `qrcode-generator` 2.0.4 (không kéo theo gói nào, 555.539 byte khi giải nén) và `jsqr` 1.4.0 (không kéo theo gói nào, 279.741 byte), tra trên npm registry ngày 06/12/2026.
