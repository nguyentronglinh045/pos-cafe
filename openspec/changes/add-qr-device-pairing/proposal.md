# Ghép điện thoại vào quán bằng mã QR

Trạng thái ngày 16/12/2026: **đặc tả đã duyệt; vòng review code QRP-T14 đạt ngày 16/12/2026; code vào `main` qua PR #89 và PR #90; QRP-T15 trên staging và Preview xong ngày 16/12/2026, trừ TC-QRP-19 chuyển sang sau phát hành (DEC-QRP-22); phát hành lên domain chính ngày 16/12/2026 ở commit `b895844` (QRP-T16); TC-QRP-29 và TC-QRP-19 trên máy thật chưa chạy**. Ngày 15/12/2026 Linh chốt thêm DEC-QRP-17 từ vòng review code thứ nhất, DEC-QRP-18 về UI audit, PostgreSQL cục bộ và các việc chờ, DEC-QRP-19 đổi cảnh báo trong panel QR thành lưu ý chung, DEC-QRP-20 về cách chạy spike QRP-T01, ngày 16/12/2026 DEC-QRP-21 đưa code QR vào `main` trước QRP-T15, cùng ngày DEC-QRP-22 chạy TC-QRP-19 trên domain chính sau khi phát hành, và DEC-QRP-23 để AI chạy workflow phát hành, Linh duyệt. Ngày 20/12/2026, sau hai lỗi Linh ghi nhận trên domain chính, DEC-QRP-24 đưa `jsqr` vào gói tải ban đầu và DEC-QRP-25 giữ panel mã QR khi app kiểm lại quyền (QRP-T17); cùng ngày DEC-QRP-26 thêm nút "Chụp mã QR" trên màn cảm ứng (QRP-T18); ngày 21/12/2026 DEC-QRP-27 gỡ nút này vì ảnh chụp không đọc được mã (QRP-T19). Spike QRP-T01 chạy ngày 15/12/2026 và đạt. Linh chốt hướng và các quyết định qua trao đổi với Claude Code ngày 06/12/2026. Ngày 07/12/2026 Linh trả lời Q-QRP-02, Q-QRP-03 và yêu cầu viết rõ hơn DEC-QRP-11. Ngày 12/12/2026 Linh trả lời mười hai câu chốt của QRP-T00 (DEC-QRP-14), và cùng ngày xác nhận năm điểm AI cụ thể hóa khi ghi các câu trả lời đó. Ngày 14/12/2026 Linh duyệt bộ spec ở QRP-T00 (DEC-QRP-15). Hiện trạng mã được đối chiếu ở `main@29852a5`. Bộ đủ bảy phần: [spec](specs/store-onboarding/spec.md), [use case](usecases.md), [thiết kế](design.md), [ca kiểm thử](testplan.md), [truy vết](traceability.md), [các bước](tasks.md). Bàn giao và kết quả review ở [hồ sơ task](../../../docs/workflow/tasks/qr-device-pairing-2026-12-06.md).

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
- Server đổi token lấy phiên đăng nhập của quán mà không trả Store Key. Edge Function tạo phiên, kiểm lại quán không có lượt đổi Store Key nào xen vào, rồi mới trả phiên cho điện thoại. Đổi Store Key làm mọi mã còn hạn mất hiệu lực. Server giới hạn số lần đổi mã theo IP.
- Tính năng bật trước trên bản Preview để kiểm. Khi kiểm trên staging và máy thật đạt, tính năng được phát hành lên domain chính `pos-cafe-azure.vercel.app` (DEC-QRP-12). Giới hạn thử sai PIN làm ở change riêng, sau change này; Linh chấp nhận rủi ro trong khoảng chờ ngày 12/12/2026 (DEC-QRP-13).
- Định dạng key, cách kiểm key và cách đổi key giữ nguyên. Luồng nhập Store Key giữ các nút như hiện nay, thêm một điểm: bấm "Quay lại" hoặc "Chưa có quán? Tạo quán mới" khi lượt ghép chưa có kết quả thì app gỡ ngay phiên mà trang đó đã ghi, không cho trang hiện tại ghi phiên hay phát sự kiện phiên sang tab khác, rồi tải lại trang, để lượt bị bỏ không chạy nền (QRP-R5). Linh chọn giữ các nút ngày 12/12/2026; cách gỡ phiên và tải lại do AI đề xuất, Linh xác nhận cùng ngày (DEC-QRP-14). Trước bước phát hành, phần này chỉ chạy khi bật cờ `VITE_QR_PAIRING`; từ QRP-T16 cờ được gỡ nên luôn chạy (DEC-QRP-17).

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
  - Cờ `VITE_QR_PAIRING` và `VITE_PUBLIC_APP_ORIGIN` trong `runtimePorts.ts` và `scripts/project-preview.mjs`. Bản Preview bật cờ từ QRP-T04. QRP-T16 gỡ cờ khỏi mã và đặt origin chính cho bản demo công khai (DEC-QRP-17).
- **Server (`main`):**
  - SQL ứng viên mới gồm bảng mã ghép, bảng đếm theo IP và ba RPC: tạo mã, đổi mã, kiểm lại quán trước khi trả phiên.
  - Edge Function `owner-provisioning` có thêm action `redeemPairingCode` sau cờ. Action tạo phiên bằng magic link phía server và chỉ trả phiên khi bước kiểm lại đạt.
  - Cổng Vercel `api/owner-otp.js` cho action này đi qua trên bản Preview, có hợp đồng phản hồi riêng. Bản demo công khai bị chặn tới QRP-T16.
- **Phát hành:** change này gồm bước phát hành lên domain chính `pos-cafe-azure.vercel.app` ở QRP-T16, theo DEC-QRP-12. Domain này là bản demo công khai và dùng database staging. Bước phát hành chỉ làm sau khi QRP-T15 đạt. Theo DEC-QRP-13, bước này không chờ giới hạn thử sai PIN. Workflow phát hành "Frontend public demo (manual)" do AI chạy và Linh tự duyệt environment `production` (DEC-QRP-23).
- **Thư viện mới:** `qrcode-generator` để tạo mã, `jsqr` để đọc ảnh. Trước khi cài phải báo dung lượng theo quy tắc máy.
- **Không đổi:** RLS các bảng hiện có, realtime, định dạng Store Key, luồng đổi key và luồng quên key.

## Quyết định đã chốt

DEC-QRP-01 đến DEC-QRP-10 do Linh chốt ngày 06/12/2026 trong phiên trao đổi với Claude Code. Các lượt trả lời của Linh được đánh số theo thứ tự trong phiên: lượt 1 đến 6 ngày 06/12/2026, lượt 7 ngày 07/12/2026, lượt 8 và lượt 9 ngày 12/12/2026. DEC-QRP-12 và DEC-QRP-13 ghi câu trả lời của Linh ở lượt 7 và lượt 8. DEC-QRP-11 là các thông số và ràng buộc AI đề xuất thêm khi viết spec; Linh chốt từng mục ở lượt 8. DEC-QRP-14 ghi nguyên văn lượt 8, năm điểm AI cụ thể hóa khi ghi lượt 8, và câu xác nhận năm điểm đó của Linh ở lượt 9.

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

    Người có ảnh mã có thể ghép máy rồi thử PIN không giới hạn, kể cả PIN chủ quán. Mã QR làm bước ghép máy dễ hơn gõ key, nên khoảng trống này nặng hơn trước. Linh yêu cầu làm giới hạn thử sai PIN thành phase riêng (DEC-QRP-13). Ngày 12/12/2026 Linh chọn làm change QR trước, phase giới hạn PIN làm sau, nên khoảng trống này còn trên bản Preview và domain chính tới khi phase đó có hiệu lực.

    Cập nhật 22/12/2026: từ ngày 20/12/2026 server chặn đăng nhập bằng PIN của một nhân viên 10 phút sau 10 lần nhập sai liên tiếp ([biên bản](../../../docs/workflow/tasks/employee-pin-attempt-limit-2026-12-20/nghiem-thu.md)), nên không còn thử PIN được không giới hạn. Người thử chậm vẫn có thêm 10 lượt sau mỗi lần chặn.
- Lợi ích: máy tính không cần hỏi trạng thái mã. Server chỉ tạo mã khi mở phần ghép, khi mã đang hiện hết hạn mà đủ điều kiện làm mới, hoặc khi bấm "Hiện mã mới" hay "Thử lại".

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
  - **(3)** Server lấy mã đăng nhập dùng một lần qua admin API `generateLink` rồi đổi mã đó lấy phiên. Bản ngày 06/12/2026 để điện thoại gọi `verifyOtp({ token_hash })`; từ ngày 12/12/2026 bước này chạy ở Edge Function, xem dòng cách làm cụ thể bên dưới.
- Chọn: (3), vì không đụng tới key.
- Điều kiện: task QRP-T01 phải thử thành công trên staging với quán thử, gồm cả các ca ở TC-QRP-25. Nếu thất bại, dừng các phần phụ thuộc và hỏi lại Linh trước khi chọn (2).
- Cách làm cụ thể từ ngày 12/12/2026, do AI đề xuất khi trả lời câu hỏi của Linh về cách xác định quán đang đổi Store Key (DEC-QRP-14 mục 3), Linh xác nhận cùng ngày (điểm 1 cuối DEC-QRP-14): Edge Function gọi `verifyOtp` ngay phía server bằng một client riêng không lưu phiên, kiểm lại quán bằng RPC `pairing_confirm_session`, rồi mới trả access token và refresh token; điện thoại gọi `setSession`. Kiểm lại không đạt thì Edge thu hồi phiên vừa tạo. Lý do: nếu điện thoại tự gọi `verifyOtp` như bản trước, nó có thể giữ `token_hash` tới khi một lượt đổi key đã đổi mật khẩu rồi mới tạo phiên, và phiên đó sống qua lượt đổi key. Chi tiết ở design mục Dữ liệu và SQL, Edge Function và Rủi ro. Phương án vẫn là (3): không đụng tới key.

### DEC-QRP-11 — Thông số và ràng buộc AI đề xuất, Linh chốt ngày 12/12/2026
- Trạng thái: Linh chốt ở lượt 8 ngày 12/12/2026 (DEC-QRP-14 mục 1 đến 5). Đã chấp nhận 11.1 đến 11.7. Bỏ 11.8. Phần AI viết thêm cho 11.7 khi ghi câu trả lời, ghi rõ trong mục đó, được Linh xác nhận cùng ngày ở lượt 9.
- Ngày 07/12/2026 Linh yêu cầu nêu rõ hơn. AI viết lại theo từng mục, mỗi mục ghi nội dung, lý do và điều người dùng thấy. Nội dung kỹ thuật giữ như bản trước, trừ nhóm "Phát hành" đã được thay bằng DEC-QRP-12.
- Mục 11.6 và 11.7 là quyết định hành vi khi đổi Store Key, không nằm trong phần Linh giao AI đề xuất ở lượt 4. Hai mục này chặn một số thao tác của người dùng.
- Mục 11.8 do AI thêm ngày 08/12/2026, khi rà lại các trường hợp biên theo yêu cầu của Linh. Linh bỏ mục này ngày 12/12/2026.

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
- Linh chốt ngày 12/12/2026: "đồng ý khuyến nghị, phần chặn nhầm do nhầm quán tôi nghĩ sẽ cực hiếm gặp nên có thể bỏ qua". AI ghi câu này là chấp nhận rủi ro chặn nhầm khi nhiều quán dùng chung một IP (design mục Rủi ro). Change này không đặt việc đo hay chỉnh ngưỡng.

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
- Định nghĩa chính xác, AI viết thêm ngày 12/12/2026 theo câu hỏi của Linh "làm sao ta xác định được rõ quán đang ở chế độ đổi store key":
  - Quán đang đổi Store Key khi bảng `private.store_key_rotations` có dòng của quán với `status = 'pending'`. Mỗi quán có tối đa một lượt `pending` hoặc `applied` (chỉ mục duy nhất `store_key_rotation_open_idx`).
  - RPC đọc điều kiện này trong lúc giữ khóa `for share` trên dòng quán. Mọi bước chuyển của lượt đổi key (bắt đầu, nhận pha, báo kết quả, áp) đều lấy khóa `for update` trên cùng dòng quán qua `private.owner_rotation_lock_store`, nên lần đọc không rơi vào giữa một bước chuyển. Luồng quên key dùng cùng định nghĩa. Dẫn code ở design mục Đối chiếu.
  - `applied` và `completed` không tính là đang đổi: mật khẩu mới và `key_generation` mới đã có hiệu lực, còn mã cấp trước đó bị chặn vì lệch thế hệ key.
  - Lượt đổi key có thể bắt đầu sau khi điện thoại đã đổi mã. Vì vậy Edge Function kiểm lại bằng RPC `pairing_confirm_session` sau khi tạo phiên: quán có lượt `pending` hoặc `key_generation` đã đổi thì thu hồi phiên vừa tạo và trả `PAIRING_CODE_INVALID` (DEC-QRP-10). Cách làm này do AI đề xuất, Linh xác nhận ngày 12/12/2026.

#### 11.8 — Làm mới khi mã còn 30 giây (đã bỏ)
- Trạng thái: Linh bỏ ngày 12/12/2026: "không cần, mã QR chỉ nên tạo 1 lần và nên đợi cho tới khi hết hạn. vì user hoàn toàn có thể lưu lại ảnh QR trước đó". Panel chỉ lấy mã mới khi mã đang hiện đã hết hạn (QRP-R2). Người quét ở những giây cuối có thể nhận `PAIRING_CODE_INVALID` và quét lại mã mới. Nội dung đề xuất dưới đây giữ để truy vết.
- Nội dung: phần ghép lấy mã mới khi mã đang hiện còn 30 giây theo giờ server, thay vì đợi mã hết hạn. Mã cũ không bị hủy và vẫn dùng được tới hết 300 giây. Điều kiện tab hiển thị và 30 phút không thao tác giữ như QRP-R2.
- Lý do: người quét ở những giây cuối cần vài giây để mở link. Nếu chỉ làm mới khi mã đã hết hạn, lượt quét đó có thể tới server sau giờ hết hạn và bị báo mã không còn hiệu lực, trong khi màn hình đã hiện mã mới. Mỗi giờ panel gọi tạo mã khoảng 13 lần thay vì 12 lần.
- Người dùng thấy: đồng hồ đếm ngược nhảy từ "Còn 0:30" về "Còn 5:00" cùng một mã QR mới. Người vừa quét mã cũ vẫn ghép được. Mỗi lúc có tối đa hai mã của cùng panel còn hiệu lực.

Mã lỗi mới khai trong [design.md](design.md#mã-lỗi-mới).

### DEC-QRP-12 — Phát hành lên domain chính khi kiểm ổn
- Trạng thái: đã chấp nhận. Linh đưa việc phát hành vào change này ở lượt 7 và trả lời "ok" cho cách hiểu "test ổn" ở lượt 8 (DEC-QRP-14 mục 8). Cách làm cụ thể do AI đề xuất, và Linh duyệt cùng bộ spec ngày 14/12/2026 (DEC-QRP-15).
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
  - QRP-T16 đổi build của bản demo công khai: bật `VITE_QR_PAIRING` và đặt `VITE_PUBLIC_APP_ORIGIN=https://pos-cafe-azure.vercel.app`. Ngày 15/12/2026, DEC-QRP-17 đổi phần cờ: QRP-T16 gỡ hẳn cờ `VITE_QR_PAIRING` khỏi mã thay vì bật cờ. Cổng `/api/owner-otp` thôi chặn `redeemPairingCode` trên bản demo. Các action đang bị chặn trên bản demo vẫn bị chặn.
  - Linh tự chạy workflow "Frontend public demo (manual)" và tự duyệt environment `production`. AI không chạy workflow và không duyệt. Ngày 16/12/2026, DEC-QRP-23 đổi phần này: AI chạy workflow, Linh duyệt.
- Cách hiểu "test ổn" do AI đề xuất, Linh xác nhận ngày 12/12/2026. PR của QRP-T16 chỉ được merge, và tính năng chỉ được phát hành, khi đủ các điều kiện:
  1. QRP-T15 đạt mọi ca trong biên bản trên Preview, staging và máy thật. Ca chưa chạy tính là chưa đạt.
  2. Điều kiện về giới hạn thử sai PIN đã bỏ ngày 12/12/2026, vì cùng lượt đó Linh chọn làm change QR trước change giới hạn PIN (DEC-QRP-13). Rủi ro PIN chưa có giới hạn được ghi ở DEC-QRP-13. Giữ số thứ tự để các chỗ dẫn "điều kiện 3" không đổi.
  3. Review PR của QRP-T16 `APPROVE`. Vòng code QRP-T14 cho QRP-T02 đến QRP-T13 phải `APPROVE` từ trước, vì đó là điều kiện bắt đầu QRP-T16.

  Sau khi PR vào `main`, mọi lượt phát hành sau đó đều bật tính năng, nên không merge PR này khi chưa sẵn sàng phát hành. Sau khi phát hành, ca smoke TC-QRP-29 chạy trên domain chính. Ca này lỗi thì Linh tắt tính năng theo cách ghi ở QRP-T16.
- Hệ quả cho tài liệu: sửa nhánh chặn demo của cổng, thêm QRP-T16 và TC-QRP-29, chạy lại review spec từ vòng 7.

### DEC-QRP-13 — Giới hạn thử sai PIN làm phase riêng
- Trạng thái: đã chấp nhận. Ngày 12/12/2026 Linh chọn làm change QR trước, change giới hạn PIN làm sau (DEC-QRP-14 mục 9 và 10).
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
- Ghi ở change riêng [`add-employee-pin-attempt-limit`](../archive/2026-12-22-add-employee-pin-attempt-limit/proposal.md). Change đó mới có proposal; các câu hỏi chi tiết ghi ở đó. Ngày 12/12/2026 Linh trả lời "ok" cho khuyến nghị xếp change đó vào nhóm G10 của `docs/roadmap.md`; vì cùng lượt Linh chọn làm QR trước, change đó đứng sau change QR.
- Phần AI đề xuất ngày 07/12/2026, không được chọn: xếp thứ tự theo phương án (a), tức QRP-T15 chờ phần server của change giới hạn PIN áp trên staging, và QRP-T16 chờ giới hạn PIN có hiệu lực.
- Linh trả lời ở lượt 8, nguyên văn: "ưu tiên làm phần QR này, phần giới hạn pin sẽ làm sau vì nó không quá quan trọng vào lúc này. chỉ cần note lại và không quên là được". AI ghi câu này là phương án (b) của Q-QRP-02, chấp nhận rủi ro bằng văn bản. Linh không theo khuyến nghị (a) của AI.
- Rủi ro được chấp nhận, ghi ngày 12/12/2026. Linh không nêu phạm vi; AI ghi phạm vi theo hệ quả của phương án (b), Linh xác nhận cùng ngày (điểm 5 cuối DEC-QRP-14): từ QRP-T15 trên bản Preview và từ QRP-T16 trên domain chính, ai có ảnh mã còn hạn đều ghép được máy vào quán rồi thử PIN nhân viên không giới hạn, kể cả PIN chủ quán, tới khi change giới hạn PIN có hiệu lực. Phạm vi: mọi quán dùng database staging, gồm quán thử và quán tạo trên bản demo công khai.
- Hệ quả: QRP-T01 đến QRP-T16 không phụ thuộc change giới hạn PIN. AI sửa mọi chỗ ghi thứ tự cũ theo danh sách đã lập ngày 08/12/2026: proposal của change này (DEC-QRP-03, What Changes, Impact, DEC-QRP-12 điều kiện 2, mục Phụ thuộc), spec R11, design mục Rủi ro, tasks QRP-T15 và QRP-T16, dòng phạm vi quyền ở đầu testplan, TC-QRP-29 (c), ghi chú QRP-R11 ở traceability, và proposal của change giới hạn PIN (Why, mục Phụ thuộc, DEC-PIN-02). Sau đó AI chạy lại review.
- Để không quên: change [`add-employee-pin-attempt-limit`](../archive/2026-12-22-add-employee-pin-attempt-limit/proposal.md) giữ trong `openspec/changes/` ở trạng thái chưa làm, có mục trong `docs/roadmap.md`, và được ghi ở mục Việc chờ Linh của hồ sơ task.
- Bản ngày 07/12/2026 có định nghĩa "giới hạn thử sai PIN có hiệu lực" làm điều kiện cho QRP-T15 và QRP-T16. Từ ngày 12/12/2026 change này không dùng định nghĩa đó.
- Cập nhật 22/12/2026: change giới hạn nhập sai PIN đã triển khai, nghiệm thu trên domain demo và archive. Các câu "mới có proposal", "chưa làm" và phần rủi ro được chấp nhận ở trên là trạng thái ngày 12/12/2026.

### DEC-QRP-14 — Mười hai câu chốt ngày 12/12/2026
- Trạng thái: đã chấp nhận. Năm điểm AI cụ thể hóa khi ghi câu trả lời, ghi ở cuối mục, được Linh xác nhận cùng ngày ở lượt 9.
- Nguồn: sau vòng review 20, Linh yêu cầu liệt kê các câu cần chốt cho spec. AI gửi mười hai câu kèm khuyến nghị trong chat ngày 12/12/2026. Cột câu hỏi dưới đây tóm tắt câu AI hỏi, theo đúng thứ tự trong chat; cột trả lời ghi nguyên văn câu của Linh. Linh kết thúc bằng "cập nhật phần thông tin này trước, chưa cần push ngay".

| # | Câu hỏi | Linh trả lời | Ghi ở |
|---|---|---|---|
| 1 | Duyệt gói thông số 11.1 đến 11.5; rủi ro ngưỡng 30 yêu cầu trong 10 phút chặn nhầm các quán dùng chung NAT | "đồng ý khuyến nghị, phần chặn nhầm do nhầm quán tôi nghĩ sẽ cực hiếm gặp nên có thể bỏ qua" | DEC-QRP-11 mục 11.4; design mục Rủi ro |
| 2 | 11.6: máy có phiên cấp trước lần đổi key không tạo được mã | "đồng ý theo khuyến nghị" | DEC-QRP-11 mục 11.6 |
| 3 | 11.7: đang đổi key thì không tạo và không đổi được mã | "đồng ý, nhưng phần này cũng có edge case về code: làm sao ta xác định được rõ quán đang ở chế độ đổi store key. bài toán này cần xác định chính xác vì nó sẽ gây ảnh hưởng nếu xử lý thiếu chính xác" | DEC-QRP-10; DEC-QRP-11 mục 11.7; spec QRP-R1, QRP-R5, QRP-R8 |
| 4 | 11.8: làm mới khi mã còn 30 giây | "không cần, mã QR chỉ nên tạo 1 lần và nên đợi cho tới khi hết hạn. vì user hoàn toàn có thể lưu lại ảnh QR trước đó" | DEC-QRP-11 mục 11.8; spec QRP-R2 |
| 5 | Ba lựa chọn nhỏ của AI: thời gian chờ 20 giây, múi giờ dự phòng `Asia/Saigon`, tải lại bằng nút của trình duyệt khi không tải được bộ đọc ảnh | "đồng ý" | design mục Ranh giới và Client |
| 6 | Luồng Store Key trong lượt ghép: (A) tắt các nút và thêm nút tải lại sau 30 giây; (B) giữ "Quay lại" bấm được như hiện nay | "B, làm như hiện tại. nhưng cũng cần đảm bảo tránh việc chạy ngầm, nếu cần thì bắt buộc reload lại trang (tự động) luôn, nhưng cái này cần cân nhắc kĩ hơn" | spec QRP-R4, QRP-R5; design mục Client |
| 7 | Giữ giới hạn lỗi mạng ở bước kiểm hợp đồng | "đồng ý khuyến nghị" | design mục Rủi ro |
| 8 | "Test ổn" là ba điều kiện để merge và phát hành QRP-T16; điều kiện thứ hai phụ thuộc câu 9 | "ok" | DEC-QRP-12 |
| 9 | Thứ tự so với change giới hạn PIN: (A) phần server của change PIN áp trước QRP-T15; (B) làm QR trước và chấp nhận rủi ro bằng văn bản | "ưu tiên làm phần QR này, phần giới hạn pin sẽ làm sau vì nó không quá quan trọng vào lúc này. chỉ cần note lại và không quên là được" | DEC-QRP-13 |
| 10 | Vị trí của change giới hạn PIN trong roadmap, khuyến nghị nhóm G10 | "ok" | DEC-QRP-13; `docs/roadmap.md` |
| 11 | Phạm vi giao: code cục bộ và QRP-T01 ngay; áp staging và Preview sau khi review code | "ok" | tasks QRP-T00, QRP-T15 |
| 12 | Ai làm các bước thủ công: bước cần secret do Linh làm, ca trên máy thật giao các thành viên kiểm thử | "ưu tiên xử lý bởi AI trước (test first). các thành viên khác sẽ test lại trực tiếp bằng tay sau khi đã qua vòng AI và deploy lên stagin hoặc production" | testplan điều kiện chung; tasks QRP-T15, QRP-T16 |

Năm điểm AI cụ thể hóa. Ngày 12/12/2026, Linh hỏi năm điểm này có cần Linh quyết định không. AI giải thích lại từng điểm kèm khuyến nghị đồng ý, và Linh trả lời "Đồng ý cả 5" (lượt 9):
1. **Mục 3.** Định nghĩa quán đang đổi Store Key ghi ở DEC-QRP-11 mục 11.7. Khi đối chiếu code để trả lời câu này, AI thấy bản spec trước ghi sai rằng khe giữa đổi mã và cấp phiên chỉ vài trăm mili giây: điện thoại giữ được `token_hash` tới hết hạn OTP và có thể tạo phiên sau khi lượt đổi key đã đổi mật khẩu. AI đổi cách cấp phiên: Edge Function tạo phiên, kiểm lại bằng RPC `pairing_confirm_session`, rồi mới trả phiên (DEC-QRP-10).
2. **Mục 6.** Giữ các nút như hiện nay. Bấm "Quay lại" hoặc "Chưa có quán? Tạo quán mới" khi lượt ghép chưa có kết quả thì app làm ngay lúc bấm, không hỏi lại: gỡ khỏi trình duyệt phiên quán mà chính trang đó đã ghi trong lúc ghép, nếu phiên đó còn được lưu; không cho trang hiện tại đọc, ghi hay xóa phiên đăng nhập, hay phát sự kiện phiên sang tab khác; bỏ qua kết quả về sau của lượt; che giao diện bằng một lớp chỉ có nút "Tải lại"; rồi tải lại trang. Trang mới không gỡ phiên nào và mở màn chào hoặc màn tạo quán theo nút đã bấm (spec QRP-R5, design mục Client). AI chọn tải lại tự động vì đây là cách chắc chắn để dừng các bước phía trình duyệt của lượt cũ, kể cả bước supabase-js không nhận signal. AI chọn gỡ phiên ngay lúc bấm, thay vì ở trang mới như bản đầu của vòng 21, để không gỡ nhầm phiên của tab khác và không cần gọi mạng. Câu mạng chậm và nút "Tải lại ứng dụng" sau 30 giây bị bỏ. Ảnh hưởng tới tab khác cùng trình duyệt: phiên do tab khác ghép, trước hay trong lúc lượt chạy, không bị gỡ. Lượt ghép bằng key ghi đè phiên đang lưu như hiện nay, nên nếu lượt đó đã ghi phiên trước lúc bấm thì các tab khác lúc đó cũng đang dùng phiên của lượt và mất phiên theo. Nếu đúng lúc bấm, trang cũ đang làm mới phiên của tab khác, tab kia có thể phải ghép lại ở lần làm mới sau (design mục Rủi ro, "Nhiều tab cùng ghép"). Phiên của lượt bị bỏ, đã ghi vào trình duyệt hay chưa, không được thu hồi trên server; phiên đó còn trong Auth tới lần đổi key kế tiếp của quán nhưng không ai có token (design mục Rủi ro, "Phiên không ai giữ").
3. **Mục 10.** AI hiểu "ok" là đồng ý xếp change giới hạn PIN vào nhóm G10. Vì mục 9 chọn làm QR trước, change đó đứng sau change QR trong `docs/roadmap.md`.
4. **Mục 12.** AI hiểu "test first" là AI kiểm trước: ở mỗi task, ca kiểm tự động do AI viết và chạy trước. Các thành viên khác của nhóm kiểm tay trên máy thật sau khi vòng AI đạt và bản đã triển khai lên Preview dùng staging hoặc lên domain chính. Bước cần secret hoặc token thật vẫn do Linh làm, như đã ghi ở QRP-T01, QRP-T15 và QRP-T16.
5. **Mục 9.** Linh không nêu phạm vi của rủi ro được chấp nhận. AI ghi phạm vi ở DEC-QRP-13: từ QRP-T15 trên bản Preview và từ QRP-T16 trên domain chính, gồm cả PIN chủ quán, cho mọi quán dùng database staging, kể cả quán do người khác tạo trên bản demo công khai. Linh xác nhận phạm vi này ở lượt 9.

### DEC-QRP-15 — Duyệt bộ spec ngày 14/12/2026

- Trạng thái: đã chấp nhận.
- Ngày 14/12/2026, sau khi cổng review spec QRP-T14 đạt ở vòng 27, Linh hỏi còn phần nào cần Linh quyết định. AI liệt kê các việc còn chờ, trong đó có duyệt bộ spec ở QRP-T00. AI nêu rằng duyệt nghĩa là chấp nhận cả các phần AI đề xuất chưa có câu hỏi riêng, ví dụ giới hạn khi hai tab ghép hai quán cùng lúc, và rằng duyệt không cho phép áp lên staging hay phát hành. Linh trả lời "Duyệt, giao code".
- Bộ spec được duyệt là bảy artifact của candidate vòng 27, có ở commit `438099c` của nhánh `docs-qr-device-pairing-20261206`. Phần ghi việc duyệt chỉ đổi dòng trạng thái và câu ghi người chấp nhận, thêm DEC-QRP-15, quy tắc đối chiếu lại mã và bước hỏi lại Linh trước khi ghi lên staging; không đổi yêu cầu, thiết kế hay ca kiểm.
- Phạm vi giao code giữ như DEC-QRP-14 mục 11: code cục bộ và QRP-T01; áp staging và triển khai Preview ở QRP-T15 sau khi vòng code QRP-T14 đạt. Khi liệt kê, AI viết rằng áp staging và phát hành đều cần Linh giao riêng sau; với áp staging và Preview, câu này lệch với mục 11. AI giữ phạm vi của mục 11 và hỏi lại Linh trước bước ghi đầu tiên lên staging ở QRP-T15. QRP-T16 vẫn do Linh giao riêng.
- AI ghi thêm: hiện trạng mã của bộ spec được đối chiếu ở `main@29852a5`. Ngày 14/12/2026 `origin/main` đã ở `6f17840`, với 22 file đã đổi; trong đó spec trích `ci/release-policy.json`, `src/app/drawers/admin/StoreKeyRotationPanel.tsx` và `src/app/screens/OwnerCreateRequestScreen.tsx`, ngoài ra `AGENTS.md` cũng đổi. Khi code trên nhánh tách từ `main` mới, mỗi task đối chiếu lại các file và dòng mà spec trích; khẳng định nào của spec không còn đúng thì dừng phần đó và báo, không tự sửa yêu cầu.

### DEC-QRP-16 — Môi trường PostgreSQL cục bộ cho QRP-T03

- Trạng thái: đã chấp nhận.
- Ngày 14/12/2026, phiên code báo máy chưa có PostgreSQL, Docker hay WSL, và Smart App Control đang bật. Phiên code đưa ba phương án: (a) AI cài PGlite, tức PostgreSQL biên dịch sang WASM chạy trong Node, vào thư mục tạm trên ổ C, khoảng 15–30 MB, không thêm vào `package.json`, nhưng chỉ có một kết nối; (b) Linh tự cài PostgreSQL 16 bằng bộ cài có ký số lên ổ D, khoảng 300–400 MB, chạy được mọi ca; (c) không cài, mọi ca SQL ghi là chưa chạy. AI khuyến nghị (b), vì hai ca kiểm khóa giữa lượt đổi Store Key và lượt ghép, và một ca ba máy cùng đổi một mã, chỉ chạy được trên PostgreSQL thật; AI cũng nêu rằng nếu chọn (a) thì các ca đó vẫn phải chạy trên PostgreSQL thật trước khi vòng code QRP-T14 được tính đạt. Linh trả lời "PGlite trước".
- Hệ quả:
  - Ca SQL dùng một kết nối chạy trên PGlite. Ca nào PGlite không chạy đúng thì ghi chưa chạy kèm lý do, không ghi đạt.
  - TC-QRP-07 (b) và TC-QRP-09 (f1), (f2) cần nhiều kết nối đồng thời, ghi chưa chạy cho tới khi có PostgreSQL thật. Theo khuyến nghị AI đã nêu, vòng code QRP-T14 chưa được tính đạt khi ba ca này chưa chạy. Ba ca này nằm trong phần kiểm của QRP-T03, nên QRP-T03 cũng chưa đạt. AI hiểu theo tin đã gửi Linh, trong đó (a) là để chạy trước các ca còn lại: trong lúc ba ca chờ PostgreSQL thật, điều kiện "QRP-T03" của QRP-T05 được tính khi SQL ứng viên đã có và các ca chạy được trên PGlite đã đạt. Ba ca còn lại vẫn chặn QRP-T03 đạt, vòng code QRP-T14 và QRP-T15. Đây là cách AI hiểu, không phải quyết định riêng của Linh.
  - Harness PGlite là công cụ kiểm cục bộ tạm, không vào `package.json`. Test hợp đồng SQL chính thức vẫn viết cho môi trường ghi ở QRP-T03.
  - AI đề xuất: khi có PostgreSQL thật, chạy toàn bộ test hợp đồng SQL chính thức của QRP-T03, không chỉ ba ca. Biên bản ghi môi trường của từng ca.
  - Linh chưa nêu lúc cài PostgreSQL thật.

### DEC-QRP-17 — Dòng tiêu đề ảnh PNG và cờ `VITE_QR_PAIRING` sau phát hành

- Trạng thái: đã chấp nhận ngày 15/12/2026.
- Nguồn: vòng AI review code QRP-T14 thứ nhất, reviewer A, có hai điểm cần Linh quyết định. AI giải thích từng điểm kèm phương án và khuyến nghị.
- **Dòng tiêu đề ảnh (CA-01).** UC-QRP-02 bước 2 ghi ảnh có dòng "Ghép máy vào quán <tên quán>", còn QRP-R3 và design chỉ ghi "tên quán"; code làm theo QRP-R3. AI nêu phương án A (theo use case) và B (chỉ tên quán), khuyến nghị A vì ảnh được gửi sang máy khác nên cần tự nói rõ công dụng. Linh trả lời "CA-01: theo phương án A".
  - Hệ quả: QRP-R3, design mục Ảnh PNG và TC-QRP-05 ghi dòng "Ghép máy vào quán <tên quán>", tối đa 2 dòng, phần dư thay bằng "…". Code sửa ở commit `5703932` của nhánh `feat/qr-device-pairing-20261214`.
- **Cờ phía app và luồng nhập Store Key (CA-03).** Khi tắt cờ `VITE_QR_PAIRING`, code giữ luồng nhập Store Key như trước change này, không dùng cách bỏ lượt rồi tải lại trang của DEC-QRP-14; QRP-R11 và proposal chưa nói rõ điểm này. Linh nêu: "tôi cần bật luôn QR lên trong production trong tương lai và căn bản là khi làm rồi thì sẽ không tắt tính năng này nữa", rồi giao AI đề xuất phương án ổn nhất. Linh thấy đề xuất ba giai đoạn đầu tiên dài dòng và hỏi "có thể gộp gọn hơn không ?"; AI đề xuất hai bước, kết thúc bằng câu mời Linh chốt phương án gọn để AI ghi vào spec. Sau đó Linh trả lời "ok giữ thiết kế hiện tại, ghi spec CA-01 và CA-03"; AI hiểu câu này là chấp nhận phương án hai bước:
  1. Tới bước phát hành: giữ code hiện tại. Tắt cờ thì luồng nhập Store Key giữ hành vi trước change này, kể cả lỗi lượt cũ chạy nền; bản demo công khai không đổi.
  2. Ở QRP-T16: gỡ cờ `VITE_QR_PAIRING` khỏi mã thay vì bật cờ. Từ đó QR và cách bỏ lượt của luồng nhập Store Key luôn chạy trên mọi bản build. Cùng bước, cổng `/api/owner-otp` thôi chặn `redeemPairingCode` trên bản demo và test được sửa theo.
  - AI cụ thể hóa: sau khi gỡ cờ, chạy lại toàn bộ kiểm cục bộ và một vòng AI review.
  - Cờ Edge `POS_CAFE_QR_PAIRING_ENABLED` giữ lại, chỉ dùng làm phanh khẩn cấp khi có sự cố: tắt cờ thì việc đổi mã lấy phiên trả `PAIRING_UNAVAILABLE`, luồng nhập Store Key không bị ảnh hưởng. Đây là đề xuất của AI nằm trong phương án hai bước.
  - Hệ quả: proposal (What Changes, Impact, DEC-QRP-12), QRP-R11, usecases, design (Bỏ lượt ghép bước 7, Hoàn tác, Rủi ro phát hành), TC-QRP-23 (thêm (f), ghi phạm vi trước và sau QRP-T16), traceability, QRP-T07 và QRP-T16.
- Cùng lượt, Linh hỏi có thể đưa lên production ngay không vì nghĩ change không đổi database, và hỏi phương án cho QR chứa Store Key rồi tự điền vào ô nhập. AI trả lời change có thêm hai bảng và ba hàm SQL, cần deploy Edge Function, và chưa qua QRP-T01, vòng code QRP-T14 hay QRP-T15. AI cũng nêu máy đã ghép không đọc được Store Key hiện tại, và QR chứa key bỏ mất hai điểm đã chọn: người quét không biết key và mã hết hạn sau 5 phút. Linh chọn giữ thiết kế hiện tại.

### DEC-QRP-18 — UI audit, PostgreSQL cục bộ và các việc chờ ngày 15/12/2026

- Trạng thái: đã chấp nhận ngày 15/12/2026. Phần PostgreSQL chốt cùng ngày: Linh chọn chạy ba ca trên CI.
- Nguồn: Linh hỏi còn việc gì cần chốt. AI nêu năm việc kèm phương án và khuyến nghị: chạy spike QRP-T01 ngay; PostgreSQL thật cho ba ca SQL nhiều kết nối; cách thêm UI audit cho QR; push nhánh tài liệu và mở PR vào `docs`; dọn dữ liệu tạm. Linh trả lời "tôi đồng ý với đề xuất của bạn", kèm hai lưu ý: AI chủ động cài PostgreSQL vào `D:/Workspace`, ngang cấp dự án, để Linh gỡ được sau; và ưu tiên các test AI chạy được trước, ví dụ tạo ảnh QR và nhập ảnh.
- **Spike QRP-T01.** Linh đồng ý phương án AI khuyến nghị: Linh chạy spike ngay, trước vòng review code thứ hai.
- **UI audit (QRP-T13), phương án A.** Cấu hình chung đặt `VITE_QR_PAIRING=1` cho mọi trạng thái, thêm các màn QR, giữ ba khung sẵn có. AI chọn hai trạng thái mới: `pairing-qr-panel` (panel QR trong Cài đặt) và `store-pairing-link-invalid` (màn ghép báo lỗi link). Hệ quả:
  - Không kiểm khung 568 × 320 bằng UI audit; TC-QRP-19 vẫn kiểm tay màn ngang này trên máy thật.
  - Giao diện khi tắt cờ không còn được UI audit. Sau QRP-T16 không còn chế độ này (DEC-QRP-17); tới QRP-T16, giao diện tắt cờ trên bản demo chỉ còn smoke mặc định và TC-QRP-23 (a) kiểm. Lần UI audit cuối với cờ tắt đạt 114/114 cặp, chạy ngày 14/12/2026 ở QRP-T13 của phiên code.
- **PostgreSQL cục bộ.** Khuyến nghị của AI là Linh tự cài PostgreSQL 16; lưu ý của Linh đổi người cài sang AI, cài vào `D:/Workspace`. AI tìm thấy bộ zip PostgreSQL 16.15 chính thức của EDB đã có trên máy (có pgAdmin 4 và StackBuilder) và chép phần binary thành `D:/Workspace/postgresql-16`, không tải thêm.
  - Smart App Control của Windows chặn `initdb`, `pg_ctl`, `psql` và `plpgsql.dll` của bộ này (log CodeIntegrity, event 3077 và 3118). Các file đó không ký số; `postgres.exe` cũng không ký số nhưng chạy được, nên không ký số không tự quyết định file có bị chặn hay không.
  - Server khởi động được nhưng không nạp được PL/pgSQL, nên bộ test hợp đồng SQL không chạy được.
  - AI chưa kiểm bộ cài `.exe` của EDB. Câu "bộ cài có ký số" trong khuyến nghị trước đó của AI là chưa kiểm.
  - Lúc ghi DEC này, ba ca TC-QRP-07 (b), TC-QRP-09 (f1), (f2) vẫn chờ; DEC-QRP-16 giữ nguyên. AI không tắt Smart App Control. AI hỏi Linh cách xử lý kèm phương án và khuyến nghị: thử bộ cài `.exe` của EDB sau khi kiểm chữ ký các file nó cài ra, hoặc chạy ba ca trên CI có PostgreSQL 16.
- Push nhánh tài liệu và mở PR vào `docs` do AI làm.
- Dọn dữ liệu tạm: AI chuyển vào Thùng rác `pglite/data-mutant`, `cov/` và `vitest-full.txt` trong thư mục scratchpad của phiên; giữ `pglite/data` và `pglite/node_modules`.
- CB-03 nằm trong danh sách việc AI tự làm đã nêu cùng lượt; AI chọn đề xuất thứ nhất của reviewer B (ghi ở design, mục Edge Function).
  - **Kết quả.** Ngày 15/12/2026 Linh chọn chạy ba ca trên CI (DEC-QRP-18). Workflow `.github/workflows/qr-pairing-sql.yml` dựng container `postgres:16.15-bookworm` dùng xong bỏ trên runner GitHub, không dùng DB hosted hay secret. Lần chạy [49541847696](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49541847696) trên commit `a1b1f8e` của nhánh `feat/qr-device-pairing-20261214`: `node --test` 18/18 đạt, gồm TC-QRP-07 (b), TC-QRP-09 (f1), (f2); lần chạy 49539930359 trên `cd0def4` cũng 18/18. AI đã nêu trước khi Linh chọn rằng cách này cần push nhánh code và nối ba ca vào CI. AI không sửa phase `permission-pg16` của CI nhẹ vì phase đó là hồ sơ quyền có hash và số ca cố định; workflow mới chạy khi push nhánh `feat/qr-device-pairing-*` và khi PR đổi SQL, migration hoặc test hợp đồng liên quan. Cùng commit `a1b1f8e`, POS light CI lần [49541847679](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49541847679) đạt đủ 18 phase. Lần đầu trên `cd0def4` lỗi ở phase `ui-tools` vì `ui-audit/runtime.test.mjs` ghim danh sách trạng thái; AI sửa ở `a1b1f8e`.

### DEC-QRP-19 — Cảnh báo trong panel QR đổi thành lưu ý chung

- Trạng thái: đã chấp nhận ngày 15/12/2026.
- Nguồn: khi tự thử luồng QR trên mock, AI thấy panel đã tạm dừng làm mới, không còn mã nào hiện, mà vẫn hiện cảnh báo "Ai có mã này trong 5 phút đều ghép được máy vào quán. Không đăng ảnh mã ở nơi công khai.". Câu này nhắc tới "mã này" nên không còn đúng lúc đó; spec chưa nói rõ trường hợp này. Linh yêu cầu đổi cảnh báo thành lưu ý để không bị bắt bẻ câu chữ hay cách hiển thị.
- AI nêu ba cách: lưu ý chung luôn hiện với khung trung tính; lưu ý chung giữ khung vàng; giữ câu cũ và ẩn khi không có mã. Linh chọn **lưu ý chung, giữ khung vàng**.
- Câu mới do AI đưa ra khi hỏi; Linh chọn phương án kèm câu này: "Lưu ý: mỗi mã QR dùng được trong 5 phút; ai có mã còn hạn đều ghép được máy vào quán. Không đăng ảnh mã ở nơi công khai." Câu này hiện ở mọi trạng thái của panel: đang có mã, đang tạo mã, lỗi, tạm dừng. `data-testid` giữ là `pairing-warning`. Ảnh PNG không có câu này nên không đổi. AI hiểu "lưu ý chung" là hiện ở mọi trạng thái của panel, như phương án thứ nhất và trái với phương án thứ ba.
- Hệ quả: QRP-R1 và scenario của nó, UC-QRP-01 bước 4 và bảng đầu ra, design mục Panel Cài đặt, TC-QRP-01, TC-QRP-18 (a), (d1), (g), traceability của QRP-R1.
- Code đổi ở commit `dc8d936`; phép kiểm lưu ý khi đang tạo mã và khi lỗi thêm ở `142b005`, nhánh `feat/qr-device-pairing-20261214`.

### DEC-QRP-20 — Cách chia việc khi chạy spike QRP-T01

- Trạng thái: đã chấp nhận ngày 15/12/2026.
- Nguồn: sau khi AI viết script chạy spike bằng một lệnh, Linh hỏi: "bạn có thể mở chrome và lấy các thông tin cần thiết từ supabase không? tát nhiên những cái quan trọng thì tự tay tôi sẽ lấy ?". Linh chọn quán thử số 53 và yêu cầu điền sẵn các thông tin có thể điền. Sau đó Linh hỏi: "sao bạn không mở phần test đó lên chrome rồi bạn chạy luôn nhỉ".
- AI trả lời AI không được xem hay nhập khóa, theo luật an toàn của AI và theo QRP-T01 ("AI không thấy khóa `service_role`"), và đề xuất cách chia việc. AI hỏi: "Cho mình chạy câu SQL chỉ đọc trên staging và mở terminal chạy spike không?". Linh trả lời: "Đồng ý".
- Trình tự:
  - Theo câu hỏi đầu của Linh (khoảng 14:10Z), AI đọc cấu hình Auth trên Dashboard của staging qua Claude in Chrome lúc 14:25–14:27Z: Site URL, Redirect URLs, hạn OTP, giới hạn tần suất, danh sách quán. AI không mở trang API Keys.
  - Sau câu "Đồng ý" (khoảng 15:16Z):
    - AI gõ lệnh chạy spike vào một tab Terminal của app. Địa chỉ staging và số quán nằm trong file cục bộ ngoài Git, không chứa khóa.
    - Linh xác nhận quán và dán hai khóa vào ô nhập ẩn. AI không thấy khóa.
    - AI chạy câu SQL chỉ đọc của TC-QRP-25 trong SQL Editor của staging qua Claude in Chrome.
    - Sau khi script chạy xong, AI đọc lại URL Configuration và log Auth qua Claude in Chrome.
  - Phương án Linh đồng ý có bước Linh báo hộp thư quán 53 có email mới hay không. Bước này bỏ, vì email của tài khoản quán có đuôi `.local`, không có hộp thư để kiểm; biên bản ghi bằng chứng thay thế và giới hạn.
- Hệ quả: QRP-T01 mục Phạm vi và quyền, và TC-QRP-25 (tiền điều kiện và mục truy vấn quyền). Các câu "Linh tự đọc cấu hình Auth trên dashboard" và "Linh tự chạy các truy vấn chỉ đọc" thay bằng trình tự trên cho lượt chạy ngày 15/12/2026. Câu "Linh tự chạy script trong terminal của mình với khóa `service_role`" giữ nguyên ý khóa chỉ do Linh nhập; câu kế tiếp về việc Linh chuyển kết quả đã che token có thêm ghi chú cho lượt chạy này. Kết quả ở [biên bản spike](../../../docs/workflow/tasks/qr-device-pairing-2026-12-06/spike-qrp-t01.md).

### DEC-QRP-21 — Đưa code QR vào `main` trước QRP-T15

- Vấn đề AI tìm thấy ngày 16/12/2026, khi chuẩn bị QRP-T15: workflow "Frontend Preview (manual)" chỉ chạy trên `main` và đòi `source_sha` là commit đầu `main` có POS light CI dạng push đạt ([project-preview.mjs dòng 38 và 62](https://github.com/nguyentronglinh045/pos-cafe/blob/6f17840/scripts/project-preview.mjs#L38)). Code QR nằm ở nhánh `feat/qr-device-pairing-20261214`, nên chưa tạo được Preview cho QRP-T15. Spec chưa nói code của QRP-T01 đến QRP-T14 vào `main` lúc nào.
- AI nêu ba hướng: (1) merge code QR vào `main` trước, bản demo vẫn tắt QR; (2) bỏ phần Preview của QRP-T15, khi đó sẽ thiếu TC-QRP-04 và TC-QRP-19 trên máy thật nên QRP-T15 không đạt đủ; (3) sửa workflow Preview cho chạy từ nhánh riêng, AI không khuyến nghị vì nới cổng phát hành. Linh chọn: "Merge code vào main".
- Cách làm:
  - AI mở PR từ nhánh `feat/qr-device-pairing-20261214` vào `main`, gồm code đã qua vòng code QRP-T14 và các commit sửa sau đó. Linh merge sau khi CI của PR đạt (AGENTS.md của `main`). AI không merge; khi hỏi, AI đã nêu "Bạn là người merge PR".
  - Sau khi merge, bản demo công khai vẫn chưa có QR. Lý do theo code hiện tại: build của bản demo chạy với `VERCEL_ENV=production` nên không đặt `VITE_QR_PAIRING` (`scripts/project-preview.mjs`, test `project-preview.test.mjs` kiểm build demo không có cờ này); cổng `/api/owner-otp` trả `PAIRING_UNAVAILABLE` cho `redeemPairingCode` trên bản demo (TC-QRP-27 (e1)); cờ Edge `POS_CAFE_QR_PAIRING_ENABLED` đang tắt. QRP-T15 bật cờ này trên staging, và Edge Function dùng chung với bản demo, nên từ lúc đó bản demo dựa vào hai lớp chặn còn lại: build không có cờ và cổng chặn `redeemPairingCode`. Bản Preview tạo từ `main` sau khi merge thì bật QR, đúng QRP-T15.
  - QRP-T15 tạo Preview từ commit đầu `main` sau khi merge, theo workflow hiện có.
  - QRP-T16 vẫn là một PR riêng gỡ cờ `VITE_QR_PAIRING`, đặt origin cho bản demo và bỏ dòng chặn ở cổng. Câu "sau khi PR vào `main`, mọi lượt phát hành sau đó đều bật QR" ở DEC-QRP-12 và QRP-T16 nói về PR của QRP-T16, không nói về PR của DEC-QRP-21.
- Hệ quả: QRP-T15 thêm điều kiện bắt đầu và bước Preview từ `main`; hồ sơ thêm việc chờ Linh merge PR. Sau khi merge, mọi lượt phát hành demo vì lý do khác sẽ mang code QR ở trạng thái tắt.

### DEC-QRP-22 — Chạy TC-QRP-19 trên domain chính sau khi phát hành

- Trạng thái: đã chấp nhận ngày 16/12/2026.
- Bối cảnh: ngày 16/12/2026 QRP-T15 đã chạy trên Preview các ca TC-QRP-04, 21, 09 (a), (d) và đạt; TC-QRP-19 trên điện thoại thật chưa chạy. Linh hỏi có thể phát hành lên production chưa, để các thành viên test trực tiếp trên production. AI trả lời: code trên `main` vẫn chặn QR ở bản demo nên cần PR QRP-T16 trước; QRP-T16 đòi QRP-T15 đạt mọi ca; khuyến nghị chạy TC-QRP-19 trên Preview song song với PR QRP-T16, và nêu rủi ro nếu chạy thẳng trên production.
- Linh hỏi: "việc preview này theo lý thuyết thì ta có làm qua vừa nãy rồi đúng không? vậy thì đúng ra là ta nên deploy ra product chứ nhỉ? hay vẫn có case buộc phải test ?". AI giải thích các ca trên Preview chạy bằng trình duyệt máy tính; TC-QRP-19 kiểm điều chỉ điện thoại thật cho thấy (camera và Zalo có giữ phần `#pair-token=` không, ảnh HEIC, màn ngang, nhiều máy quét cùng lúc).
- Linh chốt: "bạn vẫn deploy lên production giúp tôi (cho phép sử dụng tính năng quét QR này), ta sẽ test trên máy thật luôn và ghi lại các kết quả thì ổn không? các case bạn sẽ là người đưa ra và tôi sẽ đưa lại kết quả ?". AI trả lời ổn với điều kiện vẫn làm PR QRP-T16 và ghi quyết định này.
- Cách làm:
  - QRP-T15 kết thúc với TC-QRP-04, 21, 09 (a), (d) đạt trên Preview; TC-QRP-19 không chạy trên Preview.
  - QRP-T16 bắt đầu không chờ TC-QRP-19. Điều kiện "QRP-T15 đạt mọi ca trong biên bản" áp cho các ca đã chạy ở QRP-T15.
  - Sau khi phát hành, TC-QRP-19 chạy trên domain chính cùng TC-QRP-29, trên quán thử. AI soạn danh sách bước; các thành viên nhóm làm trên máy thật; Linh gửi lại kết quả; AI ghi biên bản.
  - Mọi mong đợi và cách xử lý của TC-QRP-19 giữ nguyên, gồm điểm Linh chọn chấp nhận hay dừng nếu chỉ Zalo bỏ phần `#…`.
- Rủi ro Linh chấp nhận: nếu camera hệ thống hoặc Zalo làm mất phần `#pair-token=`, lỗi xuất hiện trên domain chính trước khi nhóm biết. Bản demo chỉ dùng quán thử trên staging. Cách tắt nhanh giữ như QRP-T16 mục Lùi lại: gỡ cờ Edge `POS_CAFE_QR_PAIRING_ENABLED` hoặc revert.
- Hệ quả: QRP-T15 (output, cách kiểm), QRP-T16 (điều kiện bắt đầu, cách kiểm), TC-QRP-19 (nơi chạy).

### DEC-QRP-23 — AI chạy workflow phát hành, Linh duyệt `production`

- Trạng thái: đã chấp nhận ngày 16/12/2026.
- Nguồn: sau khi AI mở PR QRP-T16 (#90), AI hỏi ai chạy workflow phát hành sau khi merge, với hai lựa chọn "Tôi tự chạy" và "AI chạy, tôi duyệt". Linh trả lời: "AI chạy, tôi duyệt".
- Cách làm:
  - Linh vẫn merge PR QRP-T16 và xác nhận khóa ingress của bản demo trùng khóa của Edge Function trên staging, theo điều kiện merge của QRP-T16.
  - Sau khi POS light CI dạng push trên commit merge đạt, AI chạy workflow "Frontend public demo (manual)" với `source_sha` là commit đầu `main`, cùng `ci_run_id` và `ci_attempt` của lượt CI đó.
  - Linh tự duyệt environment `production`. AI không duyệt thay.
  - AI đọc kết quả workflow và chạy bước kiểm sau phát hành, rồi báo Linh trước khi nhóm test theo phiếu.
- Hệ quả: proposal mục Impact (Phát hành) và DEC-QRP-12 phần cách làm; tasks phần mở đầu và QRP-T16 (Output). Câu "AI không chạy workflow và không duyệt" đổi thành "AI chạy workflow, Linh duyệt".

### DEC-QRP-24 — Đưa `jsqr` vào gói tải ban đầu

- Trạng thái: đã chấp nhận ngày 20/12/2026.
- Nguồn: Linh ghi nhận trên domain chính (bản `8cd7595`) rằng máy bàn không nhập được ảnh mã QR, console báo `Failed to load module script: Expected a JavaScript-or-Wasm module script but the server responded with a MIME type of "text/html"`. AI tìm nguyên nhân và nêu hai hướng: gộp `jsqr` vào gói tải ban đầu, hoặc giữ cách nạp khi bấm nút và chỉ thêm nút tải lại trang. Linh chọn "Gộp jsqr, sửa spec".
- Nguyên nhân: `jsqr` nằm ở chunk riêng, và chunk này import từ chunk khởi động nên tên của nó đổi sau mỗi lượt deploy. Tab mở từ trước lượt deploy gần nhất xin chunk tên cũ; rewrite của `vercel.json` trả `index.html` (200, `text/html`) cho file không tồn tại, nên trình duyệt từ chối và app báo `PAIRING_IMAGE_READER_UNAVAILABLE`. Máy POS thường mở tab nhiều ngày, nên lỗi này không hiếm như design giả định ngày 09/12/2026. Đây là chunk tải riêng duy nhất của app.
- Cách làm:
  - `src/app/pairingImageReader.ts` import tĩnh `jsqr`. Build không còn chunk `jsQR-*.js`; chunk khởi động tăng khoảng 48 KB sau gzip (đo trên bản mock: 467,6 KB lên 515,5 KB).
  - QRP-R6 bỏ ràng buộc "thư viện đọc ảnh chỉ được tải khi bấm nút". Mã lỗi `PAIRING_IMAGE_READER_UNAVAILABLE` và nhánh xử lý của nó được giữ để phòng, nhưng trên trình duyệt không còn đường nào dẫn tới.
  - Test ranh giới TC-QRP-26 đổi sang yêu cầu import tĩnh, cấm `import("jsqr")`. Các ca E2E từng giữ hoặc chặn request chunk `jsqr` (TC-QRP-07 (f3), (f4-c), (f4-f)) giữ lượt ghép ở bước đọc ảnh bằng cách giữ `createImageBitmap`, hoặc dùng ảnh không đọc được.
- Hệ quả: spec QRP-R6; design mục Ranh giới, Nhập ảnh và Rủi ro; usecases UC-QRP-04; testplan TC-QRP-05, TC-QRP-07, TC-QRP-13 (r), TC-QRP-26; truy vết QRP-R6; tasks QRP-T17.

### DEC-QRP-25 — Kiểm lại quyền không đóng panel mã QR

- Trạng thái: đã chấp nhận ngày 20/12/2026.
- Nguồn: Linh ghi nhận trên domain chính rằng khi đang hiện mã, rời cửa sổ rồi quay lại thì app hiện phần kiểm tra quyền, sau đó tự tạo mã mới và đếm lại 5 phút. Linh đề xuất có thể làm nút "Tạo mã QR" và nhờ AI chọn phương án. Linh giao AI sửa trước lỗi tự kiểm được và bảo đảm được, phần còn lại để AI tự quyết.
- Nguyên nhân: `PermissionLifecycle` gọi `resume()` ở mọi sự kiện `focus`, `visibilitychange` và `online`, đặt trạng thái quyền về `unverified` trước khi hỏi lại server. Trong lúc đó `usePermission("settings.manage")` trả `false`, drawer Cài đặt hiện nhánh "Không có quyền" và tháo panel. Khi quyền về `verified`, panel gắn lại và gọi tạo mã như lần mở đầu. Mã cũ vẫn còn hạn trên server, nên mỗi lần quay lại cửa sổ sinh thêm một mã sống 5 phút, trái QRP-R2.
- Cách làm (AI chọn):
  - Drawer giữ panel gắn trong lúc kiểm lại quyền nếu bundle quyền gần nhất vẫn có `settings.manage`; panel bị ẩn, drawer hiện "Đang kiểm tra lại quyền." cho tới khi quyền về `verified`. Lần làm mới quyền bỏ `settings.manage` thì drawer đóng panel như trước. Key của panel gồm `generation` của phiên quyền, nên đổi người đăng nhập thì panel bắt đầu lại.
  - Không thêm nút "Tạo mã QR": nút này chỉ bớt lời gọi lúc mở panel, không giữ được mã khi panel bị tháo. Không lưu mã ra ngoài panel, vì design không lưu token sau khi đóng panel.
  - Không đổi hành vi hạ quyền khi cửa sổ lấy lại focus của `PermissionLifecycle`; việc đó thuộc phạm vi phân quyền.
- Hệ quả: spec QRP-R2 (thêm scenario); design mục Cách làm mới; testplan TC-QRP-18 (i); truy vết QRP-R2; tasks QRP-T17.

### DEC-QRP-26 — Nút "Chụp mã QR" trên màn cảm ứng

- Trạng thái: đã chấp nhận ngày 20/12/2026; **bị thay bởi DEC-QRP-27 ngày 21/12/2026**, nút đã gỡ. Nội dung dưới đây giữ để đối chiếu.
- Nguồn: Linh ghi nhận trên domain chính rằng web trên điện thoại không dùng được camera để nhập mã, và người dùng điện thoại thường muốn chụp hơn chọn ảnh. AI nêu hai hướng: (A) thêm nút "Chụp mã QR" mở camera của máy qua thuộc tính `capture` của ô chọn file, ảnh chụp đi qua bộ đọc của QRP-R6; (B) quét trực tiếp trong trang bằng `getUserMedia` và `jsqr`. AI khuyến nghị A; Linh chọn "Làm phương án A".
- Nguyên nhân: nút "Nhập ảnh mã QR" chỉ có `accept`, không có `capture`. Giả thuyết chưa kiểm trên máy thật: Chrome Android bản mới mở trình chọn ảnh của hệ thống, trình này không có lối chụp ảnh.
- Cách làm:
  - Khi `matchMedia("(pointer: coarse)")` khớp, tức con trỏ chính là màn cảm ứng, màn ghép hiện thêm nút "Chụp mã QR" (`pairing-capture-button`) phía trên nút "Nhập ảnh mã QR". Nút mở ô chọn file riêng (`pairing-capture-input`) có `capture="environment"` và cùng `accept` với ô nhập ảnh. Máy dùng chuột hoặc bàn di chuột không thấy nút này. Cách nhận biết màn cảm ứng do AI chọn.
  - Ảnh chụp đi cùng đường với ảnh chọn: cùng lượt ghép, cùng giới hạn 10 MB và 40 triệu điểm ảnh, cùng thông báo lỗi. Nút bật và tắt cùng lúc với nút "Nhập ảnh mã QR".
  - Giữ nút "Nhập ảnh mã QR" trên mọi máy, để điện thoại vẫn nhập được ảnh nhận qua Zalo.
  - Không làm trình quét trong trang (phương án B); mục Ngoài phạm vi giữ nguyên. Trang không xin quyền camera, vì camera do hệ điều hành mở.
- Giới hạn: trình duyệt có thể bỏ qua `capture` và mở hộp chọn như cũ. Ảnh chụp ở chế độ độ phân giải cao (khoảng 50 MP trở lên) vượt giới hạn 40 triệu điểm ảnh hoặc 10 MB và bị báo lỗi như ảnh chọn. Hai điểm này cần kiểm trên điện thoại thật (TC-QRP-30 (d)).
- Hệ quả: spec QRP-R6 (thêm scenario); design mục Đối chiếu với main và Nhập ảnh; usecases UC-QRP-04; testplan TC-QRP-30; truy vết QRP-R6; tasks QRP-T18.

### DEC-QRP-27 — Gỡ nút "Chụp mã QR"

- Trạng thái: đã chấp nhận ngày 21/12/2026. Thay DEC-QRP-26.
- Nguồn: bản có nút "Chụp mã QR" lên domain chính ngày 21/12/2026 (`af4c40e`). Linh test trên điện thoại: nút mở được camera, nhưng ảnh chụp không đọc được mã QR; quét mã tạo trên web bằng app camera của điện thoại rồi mở link thì ghép được (UC-QRP-03). AI nêu hai mức sửa: đổi bộ đọc ảnh (`zxing-wasm` hoặc `BarcodeDetector`), hoặc làm trình quét trong trang bằng `getUserMedia`, và đề xuất thử đổi bộ đọc trên ảnh chụp thật trước, gỡ nút nếu không đọc được. Linh chọn: "bỏ nút quét mã QR, lý do là thời gian không đủ cho xử lý phần này".
- Nguyên nhân ảnh chụp không đọc được: chưa xác định. Mô phỏng của AI bằng ảnh 12 MP tự tạo (nhiễu, vân sọc màn hình) cho thấy `jsqr` ở cỡ 1600 px dễ hỏng, nhưng chưa đối chiếu với ảnh chụp thật.
- Cách làm:
  - Hoàn tác PR #131: bỏ `src/app/useCoarsePointer.ts`, nút `pairing-capture-button`, ô `capture="environment"` và test TC-QRP-30. `src/` và `tests/` trở về như `main@f166067`.
  - Giữ nút "Nhập ảnh mã QR" trên mọi máy và bộ đọc `jsqr` như DEC-QRP-24.
  - Điện thoại ghép bằng app camera của máy (UC-QRP-03), Store Key, hoặc nhập ảnh có sẵn.
- Hệ quả: spec QRP-R6 (bỏ yêu cầu và scenario chụp mã); design mục Đối chiếu với main và Nhập ảnh; usecases UC-QRP-04; testplan TC-QRP-30 ghi đã bỏ; truy vết QRP-R6; mục Ngoài phạm vi; tasks QRP-T18, QRP-T19.

## Câu hỏi phải chốt

Còn một câu hỏi có điều kiện. Năm điểm AI cụ thể hóa ở cuối DEC-QRP-14 đã được Linh xác nhận ngày 12/12/2026. Linh duyệt bộ spec ở QRP-T00 ngày 14/12/2026 (DEC-QRP-15).

- **Q-QRP-01 (có điều kiện):** nếu QRP-T01 cho thấy magic link không dùng được với tài khoản quán, chọn cách cấp phiên nào? Chỉ hỏi khi spike thất bại, kèm kết quả đo.

Q-QRP-02 và Q-QRP-03 đã được Linh trả lời ngày 07/12/2026. Nguyên văn hai câu hỏi và câu trả lời ghi ở DEC-QRP-13 và DEC-QRP-12. Mười hai câu chốt ngày 12/12/2026 ghi ở DEC-QRP-14.

Việc duyệt spec ngày 14/12/2026 không tự cho phép phát hành hay đổi dữ liệu staging ngoài quán thử.

## Ngoài phạm vi

- Danh sách máy đã ghép và thu hồi từng máy. Mọi máy dùng chung tài khoản quán, và bỏ ghép chỉ đăng xuất trên máy đó ([authRepo.ts dòng 53–57](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/adapters/supabase/authRepo.ts#L53-L57)).
- Giới hạn thử sai PIN nhân viên. Làm ở change riêng [`add-employee-pin-attempt-limit`](../archive/2026-12-22-add-employee-pin-attempt-limit/proposal.md), sau change này (DEC-QRP-13).
- Nút hủy mã đang hiện.
- Trình quét QR bằng camera trong app (`getUserMedia`, `BarcodeDetector`).
- Nút chụp ảnh mã trong web (`capture`) và đổi bộ đọc ảnh sang `zxing-wasm` hoặc `BarcodeDetector`. Đã thử nút chụp ở DEC-QRP-26 rồi gỡ ở DEC-QRP-27.
- Hiện hoặc trả Store Key qua QR; nút sao chép link; dán ảnh Ctrl+V; QR trong email.
- Dùng mã QR để đổi quán khi máy đang ghép quán khác.
- Đổi định dạng Store Key, luồng đổi key hoặc quên key.

## Phụ thuộc

- Edge Function `owner-provisioning` và cổng `/api/owner-otp` đang chạy với khóa ingress, như luồng quên key ([ownerRecoveryPort.ts dòng 17–22](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/adapters/supabase/ownerRecoveryPort.ts#L17-L22), [handler.ts dòng 149–159](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/functions/owner-provisioning/handler.ts#L149-L159)).
- Cột `stores.key_generation` và bảng `private.store_key_rotations` của SQL đổi key ([owner-store-key-rotation.sql dòng 4–35](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/owner-store-key-rotation.sql#L4-L35)).
- Hàm kiểm phiên nhân viên `private.permission_current_employee` ở bản đang có hiệu lực ([owner-provisioning-readiness.sql dòng 4–44](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/owner-provisioning-readiness.sql#L4-L44)). Hàm quyền `private.configured_employee_permissions`, được dùng theo cách của `permission_read_guard` ([permission-read.sql dòng 5–13](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/permission-read.sql#L5-L13)).
- Một quán thử trên staging để chạy QRP-T01 và kiểm tích hợp, theo quy ước chỉ dùng quán thử.
- Biến `SUPABASE_ANON_KEY` của Edge Function, đã dùng cho client riêng của `verifyPassword` ([index.ts dòng 40, 62–90](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/functions/owner-provisioning/index.ts#L40-L90)).
- Không phụ thuộc change [`add-employee-pin-attempt-limit`](../archive/2026-12-22-add-employee-pin-attempt-limit/proposal.md); change đó làm sau change này (DEC-QRP-13).
- Workflow [frontend-release.yml](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/.github/workflows/frontend-release.yml) và script [project-public-demo.mjs](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/scripts/project-public-demo.mjs) cho QRP-T16. Workflow cần Linh duyệt environment `production`.
- Hai thư viện npm: `qrcode-generator` 2.0.4 (không kéo theo gói nào, 555.539 byte khi giải nén) và `jsqr` 1.4.0 (không kéo theo gói nào, 279.741 byte), tra trên npm registry ngày 06/12/2026.
