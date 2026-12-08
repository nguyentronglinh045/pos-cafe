# Ghép điện thoại vào quán bằng mã QR

Ngày 06/12/2026, Linh đề xuất cho điện thoại vào quán bằng cách quét mã QR thay cho gõ Store Key. Lý do: gõ lại key trên điện thoại khó và mất thời gian. Sau trao đổi, Linh chốt hướng sau:

- Mã QR hiện trong Cài đặt của máy tính đã ghép quán, cho người có quyền `settings.manage`.
- Điện thoại quét mã là vào quán, không cần nhập và không biết Store Key.
- Mỗi mã sống 5 phút, ai quét cũng được trong thời gian đó.

Linh chọn cách dùng nhiều lần để giảm khối lượng code và tải server. AI đã đề xuất mã dùng một lần nhưng không được chọn.

Linh bổ sung các yêu cầu sau:

- Nhập ảnh mã QR trên màn ghép, dùng được cả trên máy tính và điện thoại. Nhập xong thì ghép luôn.
- Có nút sao chép ảnh và nút tải ảnh. Không có nút sao chép link, không có dán bằng Ctrl+V.
- Địa chỉ trên thanh trình duyệt vẫn là web chính. QR trỏ về domain chính `pos-cafe-azure.vercel.app`; token nằm sau `#` và được xóa khỏi thanh địa chỉ.
- Quét mã và nhập ảnh chỉ dùng được ở màn ghép. Máy đã ghép quán phải gỡ ghép trước.

Linh cũng nhận sáu gợi ý bổ sung và cách cấp phiên bằng magic link, bằng câu "Nhận, mở OpenSpec":

1. Giờ hết hạn tính theo server.
2. Tự làm mới có giới hạn.
3. Đổi key làm mất hiệu lực mã; quán tạm ngưng không ghép được.
4. Có cờ bật tắt và bản mock.
5. Gợi ý mở bằng Chrome/Safari khi đang ở trong trình duyệt nhúng của ứng dụng.
6. Giới hạn tần suất theo IP và dọn mã hết hạn.

Ngày 07/12/2026, Linh trả lời tiếp:

- Đưa tính năng lên domain chính luôn nếu kiểm ổn (DEC-QRP-12).
- DEC-QRP-11 cần nêu rõ hơn.
- Giới hạn 10 lần nhập sai PIN: có cảnh báo nếu quá 5 lần sai, nhập sai lần thứ 10 thì chặn 15 phút. Trong 15 phút đó không đăng nhập passcode được, dù refresh trang hay xóa dữ liệu web. Phần này lưu làm phase riêng (DEC-QRP-13).

## Đặc tả

Change [`add-qr-device-pairing`](../../../openspec/changes/add-qr-device-pairing/proposal.md) gồm đủ bảy artifact. Đối chiếu code tại `main@29852a5`, docs nền tại `971a1ca`.

- [Proposal](../../../openspec/changes/add-qr-device-pairing/proposal.md): quyết định DEC-QRP-01 đến DEC-QRP-10 (06/12/2026), DEC-QRP-12 và DEC-QRP-13 (07/12/2026), đề xuất DEC-QRP-11 chờ Linh chốt, câu hỏi có điều kiện Q-QRP-01, phạm vi ngoài.
- [Spec](../../../openspec/changes/add-qr-device-pairing/specs/store-onboarding/spec.md): QRP-R1 đến QRP-R11.
- [Use case](../../../openspec/changes/add-qr-device-pairing/usecases.md): UC-QRP-01 đến UC-QRP-05.
- [Thiết kế](../../../openspec/changes/add-qr-device-pairing/design.md): bảng, RPC, action Edge Function, hợp đồng cổng, port, mã lỗi.
- [Kế hoạch kiểm thử](../../../openspec/changes/add-qr-device-pairing/testplan.md): TC-QRP-01 đến TC-QRP-29.
- [Truy vết](../../../openspec/changes/add-qr-device-pairing/traceability.md).
- [Các bước thực hiện](../../../openspec/changes/add-qr-device-pairing/tasks.md): QRP-T00 đến QRP-T16.
- Change mới [`add-employee-pin-attempt-limit`](../../../openspec/changes/add-employee-pin-attempt-limit/proposal.md): mới có proposal, ghi DEC-PIN-01, DEC-PIN-02, ràng buộc cho bước viết đặc tả và bảy câu hỏi chờ Linh.

Tài liệu nền đã đọc: [chuẩn spec](../../../openspec/SPEC-STANDARD.md), [quy trình](../README.md), `docs/requirements.md` (FR-02, NFR-02), baseline `openspec/specs/store-onboarding/spec.md`.

Cách cấp phiên cho điện thoại dùng magic link do server tạo (DEC-QRP-10). Cách này còn phụ thuộc lần thử trên staging (QRP-T01). Nếu thử không đạt, AI phải hỏi lại Linh theo Q-QRP-01 trước khi làm tiếp.

## Trạng thái

- Bộ spec là bản nháp, **chưa code**, chưa phát hành.
- Tính năng này không thuộc kế hoạch G01–G10. Thứ tự làm do Linh quyết định khi duyệt QRP-T00.
- `openspec validate add-qr-device-pairing --strict` đạt ở cả chín candidate. Change `add-employee-pin-attempt-limit` mới có proposal nên chưa qua được lệnh này (thiếu delta spec), giống các change chỉ có proposal khác.
- Review độc lập vòng spec (QRP-T14):
  - Vòng 1: cả hai reviewer `CHANGES_REQUESTED`.
  - Vòng 2: cả hai vẫn `CHANGES_REQUESTED`. Mọi finding chặn của vòng 1 đã đóng ở mức spec, nhưng bản sửa sinh finding chặn mới: reviewer A có A-17 đến A-22, reviewer B có B-18.
  - Vòng 3: reviewer A `APPROVE`, kèm ba ghi chú không chặn A-28 đến A-30. Reviewer B `CHANGES_REQUESTED` với một finding chặn B-21: so `iat` với giây chứa `applied_at` vẫn để lọt token làm mới ngay trước lúc đổi mật khẩu.
  - Vòng 4: reviewer B `APPROVE`, B-21 đã đóng, kèm ba ghi chú không chặn B-24 đến B-26. Reviewer A `CHANGES_REQUESTED` với một finding chặn A-31 do chính bản sửa B-21 gây ra: bước kiểm phiên đứng trước bước kiểm lượt đổi key `pending`, nên sau pha `dispatch` máy có phiên cũ nhận `AUTH_REQUIRED` thay vì `PAIRING_ROTATION_PENDING`. Reviewer B nêu cùng vấn đề ở B-24, xếp không chặn.
  - Đã sửa theo bảng vòng 4 bên dưới: RPC tạo mã kiểm lượt đổi key `pending` trước khi kiểm phiên.
  - Vòng 5: cả hai reviewer `APPROVE` trên cùng candidate. Còn hai ghi chú không chặn: A-34 (câu chữ ở bước 2 của UC-01) và B-27 (mong đợi của TC-09 (d) chưa tách HTTP 401 khỏi `AUTH_REQUIRED`).
  - Đã sửa hai ghi chú theo bảng vòng 5 bên dưới.
  - Vòng 6, chỉ kiểm phần thay đổi: cả hai reviewer `APPROVE` trên cùng candidate cuối, manifest mười tám file. **Cổng review spec QRP-T14 đạt trên candidate vòng 6.** Vòng 7 đổi artifact nên cổng phải đạt lại.
  - Sau vòng 6, AI chỉ ghi kết quả review vào hồ sơ này và thêm hai file báo cáo vòng 6. Bảy artifact của change giữ nguyên hash trong manifest vòng 6.
  - Còn một ghi chú không chặn, B-28: script của TC-09 (d) chưa giới hạn đầu ra, nên trong nhánh lỗi có thể in mã ghép hoặc token mới. Đã sửa ở vòng 7.
  - Vòng 7, theo câu trả lời của Linh ngày 07/12/2026: AI thêm bước phát hành lên domain chính (QRP-T16, TC-QRP-29), ghi DEC-QRP-12 và DEC-QRP-13, viết lại DEC-QRP-11 thành bảy mục, tạo proposal của change giới hạn PIN và sửa B-28. Chi tiết ở bảng "Thay đổi vòng 7". Hai reviewer kiểm phần thay đổi.
  - Vòng 7: cả hai reviewer `CHANGES_REQUESTED`. Reviewer A có hai finding chặn: A-35 (thứ tự giữa change giới hạn PIN và QRP-T15, QRP-T16 bị ghi như Linh đã chọn) và A-36 (điều kiện bắt đầu QRP-T16 đòi review chính PR của task đó). Reviewer B có một finding chặn: B-29 (ca kiểm không bắt được việc mở nhầm các action đang bị chặn trên demo). Còn lại là ghi chú không chặn. AI sửa theo bảng "Finding vòng 7" và gửi vòng 8.
  - Vòng 8, chỉ kiểm phần sửa theo bảng "Finding vòng 7": cả hai reviewer `APPROVE` trên manifest hai mươi ba file; mọi finding chặn của vòng 7 đã đóng. Còn sáu ghi chú không chặn: A-42 đến A-44, B-35 đến B-37. AI sửa theo bảng "Finding vòng 8" và gửi vòng 9 chỉ kiểm phần sửa.
  - Vòng 9, chỉ kiểm phần sửa theo bảng "Finding vòng 8": cả hai reviewer `APPROVE` trên cùng candidate, manifest hai mươi lăm file; sáu ghi chú vòng 8 đã đóng. **Cổng review spec QRP-T14 đạt trên candidate vòng 9.** Còn một ghi chú không chặn, A-45: danh sách chỗ phải sửa ở DEC-QRP-13 thiếu bốn vị trí. Danh sách này chỉ dùng khi Linh đổi thứ tự ở QRP-T00; khi đó AI bổ sung các vị trí đó và chạy lại review, như DEC-QRP-13 đã ghi.
  - Sau vòng 9, AI chỉ ghi kết quả review vào hồ sơ này và thêm hai file báo cáo vòng 9. Các artifact của hai change giữ nguyên hash trong manifest vòng 9.
- Duyệt spec không đồng nghĩa với cho phép áp SQL hay triển khai Edge Function lên staging. Nó cũng không cho phép phát hành demo. Mỗi việc cần Linh giao riêng. Phát hành lên domain chính là QRP-T16.

**Việc chờ Linh.**
- **DEC-QRP-11:** duyệt, sửa hoặc bỏ từng mục 11.1 đến 11.7. Mục 11.6 và 11.7 là quyết định hành vi khi đổi Store Key.
- **DEC-QRP-12:** xác nhận cách hiểu "test ổn" là ba điều kiện để merge và phát hành QRP-T16, cùng cách làm AI cụ thể hóa.
- **DEC-QRP-13:** xác nhận hoặc sửa thứ tự AI đề xuất: QRP-T15 chờ phần server của change giới hạn PIN áp trên staging; QRP-T16 chờ giới hạn PIN có hiệu lực. Chốt vị trí của change `add-employee-pin-attempt-limit` trong `docs/roadmap.md`. Bảy câu hỏi trong proposal của change đó trả lời khi giao làm.
- **Q-QRP-01** chỉ hỏi nếu QRP-T01 thất bại.

**Bước tiếp theo.**
1. Linh duyệt QRP-T00: DEC-QRP-11, cách hiểu "test ổn" ở DEC-QRP-12, thứ tự ở DEC-QRP-13.
2. Sau đó mới tới QRP-T01 nếu Linh giao phần staging.
3. Trước QRP-T15: phần server của change giới hạn PIN đã áp trên staging, nếu Linh giữ thứ tự AI đề xuất.
4. QRP-T16 khi đủ ba điều kiện ở DEC-QRP-12 và Linh giao việc merge và phát hành.

## Xử lý review

Báo cáo nguyên văn:
- Vòng 1: [reviewer A, nghiệp vụ và nhất quán](qr-device-pairing-2026-12-06/review-r1-a.md), [reviewer B, bảo mật, quyền và kiểm thử](qr-device-pairing-2026-12-06/review-r1-b.md). Candidate là manifest SHA-256 của tám file, ghi trong hai báo cáo.
- Vòng 2: [reviewer A](qr-device-pairing-2026-12-06/review-r2-a.md), [reviewer B](qr-device-pairing-2026-12-06/review-r2-b.md). Candidate là manifest SHA-256 của mười file, ghi trong hai báo cáo.
- Vòng 3: [reviewer A](qr-device-pairing-2026-12-06/review-r3-a.md), [reviewer B](qr-device-pairing-2026-12-06/review-r3-b.md). Candidate là manifest SHA-256 của mười hai file, ghi trong hai báo cáo.
- Vòng 4: [reviewer A](qr-device-pairing-2026-12-06/review-r4-a.md), [reviewer B](qr-device-pairing-2026-12-06/review-r4-b.md). Candidate là manifest SHA-256 của mười bốn file, ghi trong hai báo cáo.
- Vòng 5: [reviewer A](qr-device-pairing-2026-12-06/review-r5-a.md), [reviewer B](qr-device-pairing-2026-12-06/review-r5-b.md). Candidate là manifest SHA-256 của mười sáu file, ghi trong hai báo cáo.
- Vòng 6: [reviewer A](qr-device-pairing-2026-12-06/review-r6-a.md), [reviewer B](qr-device-pairing-2026-12-06/review-r6-b.md). Chỉ kiểm phần thay đổi so với vòng 5. Candidate là manifest SHA-256 của mười tám file, ghi trong hai báo cáo.
- Vòng 7: [reviewer A](qr-device-pairing-2026-12-06/review-r7-a.md), [reviewer B](qr-device-pairing-2026-12-06/review-r7-b.md). Kiểm phần thay đổi theo câu trả lời của Linh ngày 07/12/2026. Candidate là manifest SHA-256 của hai mươi mốt file, ghi trong hai báo cáo.
- Vòng 8: [reviewer A](qr-device-pairing-2026-12-06/review-r8-a.md), [reviewer B](qr-device-pairing-2026-12-06/review-r8-b.md). Chỉ kiểm phần sửa theo bảng "Finding vòng 7". Candidate là manifest SHA-256 của hai mươi ba file, ghi trong hai báo cáo.
- Vòng 9: [reviewer A](qr-device-pairing-2026-12-06/review-r9-a.md), [reviewer B](qr-device-pairing-2026-12-06/review-r9-b.md). Chỉ kiểm phần sửa theo bảng "Finding vòng 8". Candidate là manifest SHA-256 của hai mươi lăm file, ghi trong hai báo cáo.

### Finding vòng 1

| Finding | Thay đổi hoặc giải trình | Vị trí trong candidate vòng 2 | Reviewer xác nhận ở vòng 2 |
|---|---|---|---|
| A-01, B-08 Store Key ghi sai, mẫu dò rò key sai | Sửa mô tả key: số quán, dấu gạch, 32 ký tự bí mật, có và không đệm số quán. Dò rò bằng chuỗi bí mật thật `S_A`, `12-S_A`, `0012-S_A`, không phân biệt hoa thường | proposal Why; testplan Dữ liệu chung, TC-04, TC-21; UC-02, UC-03 | A, B xác nhận |
| A-02 Máy có phiên cũ sau đổi key vẫn tạo được mã | Chọn hướng (a): RPC tạo mã báo `AUTH_REQUIRED` khi `iat` của JWT trước `applied_at` gần nhất. Ghi vào DEC-QRP-11 để Linh duyệt ở QRP-T00. Sửa câu về đổi key trong Rủi ro | design RPC tạo mã bước 3, Rủi ro; spec R1; UC-01; TC-09 (c), TC-15 | A: đóng phần nghiệp vụ; bản sửa sinh A-17 |
| A-03 Chỉ đọc token lúc khởi động | Đọc cả khi tải trang và khi `hashchange`. Định nghĩa xử lý link sai định dạng hoặc thừa tham số. Viết lại TC-14 theo trang mới và cùng trang | spec R4, R5; design Client; UC-03, UC-05; TC-11, TC-14 | A xác nhận; B xác nhận phần `hashchange` |
| A-04 Lối nhập ảnh không chặn máy đã ghép | Nút chỉ bật khi query phiên quán trả chưa ghép; `pairStoreByCodeForSession` kiểm lại phiên trước khi đổi mã | spec R6, R7; design đối chiếu main; UC-04; TC-14 (d), (e) | A: đóng; bản sửa sinh A-18. B xác nhận |
| A-05 Mốc thời gian mâu thuẫn | Chốt "chưa tới 30 phút" và viết lại TC-18. TC-13 tách kỳ vọng theo ca. Cửa sổ đếm `attempted_at > now − 10 phút`. Hai RPC dùng `private.write_clock()` | spec R2, R9; design SQL; TC-13, 16, 17, 18 | A xác nhận |
| A-06 R9 trái design | R9 chỉ ghi yêu cầu có token đúng định dạng, có IP đã ký và chưa bị giới hạn | spec R9; design SQL; TC-11, 12, 17 | A xác nhận |
| A-07, B-17 Truy vết khai phủ sai | Thêm ca sao chép thất bại và không có sao chép link (TC-06), origin (TC-28 mới), hợp đồng cổng (TC-27 mới). Sửa header TC-03 và các dòng R4, R9. Đưa dọn mã vào test SQL | testplan; traceability; tasks T03 | A, B xác nhận |
| A-08, B-07 Thiếu mã lỗi, dẫn sai hàm kiểm phiên | Trỏ về bản có hiệu lực ở readiness.sql. Thêm `PIN_CHANGE_REQUIRED`, `EMPLOYEE_ROLE_UNAVAILABLE`, `INITIAL_SEED_NOT_READY` kèm câu có sẵn. Ánh xạ HTTP 401/`42501` thành `AUTH_REQUIRED`. Câu `AUTH_REQUIRED` theo ngữ cảnh Cài đặt | design đối chiếu main, Mã lỗi; UC-01; TC-15; traceability | A, B xác nhận |
| A-09 Sai nguồn của DEC-QRP-10 | Ghi nguồn chấp nhận là lượt 6 "Nhận, mở OpenSpec", đánh số các lượt | proposal DEC-QRP-10 | A xác nhận |
| A-10 Tên data-testid | Dùng `settings-section-pairing` theo quy ước sinh tự động | design, testplan, tasks | A xác nhận |
| A-11 Khóa ngoại và khóa dòng | Khóa ngoại ghép `(store_id, issued_by)`; RPC đổi mã khóa dòng quán `for share` trước dòng mã | design SQL | A xác nhận; B xác nhận khóa ngoại |
| A-12, B-02 Hợp đồng cổng thiếu | Thêm bảng hợp đồng cổng: dựng lại body, không chuyển header phiên, dạng thành công chỉ hai trường, cặp mã–HTTP, mọi trường hợp khác thành `PAIRING_UNAVAILABLE`. Thêm TC-27 | design Edge Function, Cổng; TC-27; tasks T05 | B xác nhận, gợi ý thêm ca `storeNo` sai kiểu. A: đóng; bản sửa sinh A-20 |
| A-13 Dẫn nguồn và câu chữ | Sửa dòng dẫn `owner-otp.js`, `permission-read.sql`, `GeneralSettingsDrawer.tsx`; câu "chỉ tạo mã khi hết hạn"; DEC-QRP-07 mục 1; thêm thư gửi key khi đổi key | proposal; design | A: đóng phần dẫn nguồn; DEC-QRP-07 sinh A-19 |
| A-14 Chi tiết UX | Giờ theo múi giờ quán; tên file theo giờ hết hạn (`1505`). Quán tạm ngưng và khôi phục tạo quán thì bỏ token không báo. Query lỗi thì báo `PAIRING_UNAVAILABLE`. Cảnh báo vào R1 và TC-01. QR trong ảnh ≥ 480 px vào design và TC-05. Gỡ ghép về màn chào | spec R1; design Client; UC-02, UC-05; TC-01, 05, 14 | A: đóng, còn ghi chú máy quán tạm ngưng không có lối gỡ ghép |
| A-15 Task chưa nhận hết TC | Giao lại phần giao diện của TC-08, TC-10 cho T07, T08; thêm điều kiện bắt đầu cho T06 | tasks | A: sửa một phần, phần còn lại ở A-25 |
| A-16 Hồ sơ thiếu mục bàn giao | Thêm trạng thái review, bước tiếp theo, tài liệu nền, kết quả validate | hồ sơ này | A xác nhận |
| B-01 PIN chưa giới hạn thử | Ghi đúng hệ quả vào DEC-QRP-03 và Rủi ro: mã có thể hiện liên tục khoảng 35 phút, không hủy sớm được trừ khi đổi key, PIN thử không giới hạn. Thêm Q-QRP-02 cho Linh, chặn QRP-T15 và phát hành | proposal DEC-QRP-03, Q-QRP-02; design Rủi ro; tasks T15 | B: không còn chặn ở mức spec, còn ghi chú câu chữ QRP-T15. Q-QRP-02 chờ Linh |
| B-03 Ranh giới demo công khai | Cổng từ chối `redeemPairingCode` khi có khóa demo; `VITE_QR_PAIRING` chỉ cho Preview không có khóa demo; T04 không đặt origin demo. Scenario R4 dùng origin chính chung | spec R4, R11; design; tasks T04; TC-23 (c), TC-27 (e) | B xác nhận; TC-23 (c) chuyển sang B-20 |
| B-04 Ca kiểm ingress yếu | Thêm năm ca ingress (c1)–(c5), mỗi ca 0 RPC và 0 bản ghi đếm | TC-12 | B xác nhận |
| B-05 Spike chưa bác bỏ giả định | RPC trả `storeId`; Edge kiểm `user.id` và `verification_type`. Mỗi máy chỉ một lượt đổi mã; thử lại một lần khi `verifyOtp` lỗi. Mở rộng TC-25: gọi hai lần, gọi chồng nhau, dùng lại token, ghi hạn OTP, không gọi email không tồn tại. Ghi entropy và hạn token vào Rủi ro | design SQL, Edge, Client, Rủi ro; TC-07, 12, 25 | B xác nhận ở mức spec; kết quả thật chờ QRP-T01 |
| B-06 Ca kiểm quyền theo vai trò | Fixture A2 là quản lý với quyền mặc định. TC-01 dùng A1. TC-20 thêm A1 thành công, A2 `FORBIDDEN`, token nhân viên quán khác. TC-15 thêm `PIN_CHANGE_REQUIRED` | testplan | B xác nhận |
| B-09 Biên 30/31 và giờ | Viết lại TC-17 với yêu cầu 1–29, 30, 31 và mốc 599,999/600,000 giây; tiêm giờ qua `write_clock` | TC-16, TC-17; design SQL | B xác nhận |
| B-10 Kênh trao khóa `service_role` | Linh tự chạy script trong terminal của mình, AI không thấy khóa; Linh đọc cấu hình Auth trên dashboard; `admin.signOut` cuối spike; chỉ email quán thử | tasks T01; TC-25 | B xác nhận |
| B-11 Cải thiện giới hạn | Nhận gộp IPv6 theo /64. Ghi CGNAT, POST từ trang khác và link của quán lạ vào Rủi ro, không đổi cổng chung | design SQL, Rủi ro; TC-17 bước 7 | B: đã xử lý bằng ghi rủi ro; còn câu về màn PIN |
| B-12 Dấu vết token ngoài app | Thống nhất R4 và TC-04 ở mốc "trước yêu cầu đổi mã đầu tiên"; ghi phạm vi TC-21 và rủi ro lịch sử, clipboard, app quét | spec R4; TC-04, TC-21; design Rủi ro | B xác nhận |
| B-13 Ảnh quá nhiều điểm ảnh | Giới hạn 40 triệu điểm ảnh, chỉ đọc khung đầu; thêm TC-13 (g), (h) | spec R6; design Nhập ảnh; TC-13 | B: sửa một phần, phần còn lại ở B-19 |
| B-14 Khe giữa dispatch và applied | Có lượt đổi key `pending` thì không đổi và không tạo được mã; khóa dòng quán `for share` | spec R8; design SQL; TC-09 (b) | B xác nhận; còn ghi chú khe giữa đổi mã và cấp phiên |
| B-15 Timeout và tập lỗi Edge | Client Auth admin dùng `boundedFetch`; thêm `PAIRING_*` vào `errors`; exception trong action trả `PAIRING_UNAVAILABLE` | design Edge Function | B xác nhận |
| B-16 Điều kiện ca staging, môi trường T03 | Thêm điều kiện chung cho ca staging (quyền, build, người chạy, dọn); T03 nêu môi trường cô lập và cách xin phép cài | testplan; tasks T03, T15 | B xác nhận |

### Finding vòng 2

| Finding | Thay đổi hoặc giải trình | Vị trí trong candidate vòng 3 | Reviewer xác nhận ở vòng 3 |
|---|---|---|---|
| A-17, B-18 So `iat` với `applied_at` khác độ chính xác; JWT thiếu `iat` lọt qua; giả định thu hồi refresh token chưa ghi | Đổi điều kiện thành `to_timestamp(iat) < date_trunc('second', applied_at)`; JWT không có `iat` thì `AUTH_REQUIRED`. Ghi giả định thu hồi refresh token, dẫn phép kiểm 12.10 ở limitations.md, và giả định lệch giờ giữa Auth và database. QRP-T01 ghi `iat` và độ lệch. TC-09 thêm (c1)–(c4) và bước staging (d) | design RPC tạo mã bước 3, Edge Function, Rủi ro; spec R1; UC-01; TC-09, TC-25; tasks T01, T15; proposal DEC-QRP-11 | A: đóng, ghi chú A-29. B: đóng phần chặn nhầm cùng giây; phần còn hở chuyển sang B-21 |
| A-18 TC-14 (d) khẳng định sai hành vi App | Chọn giữ điều hướng hiện có: nút tắt, màn ghép giữ nguyên, app không tự chuyển màn. Ghi hiện trạng App.tsx dòng 65 vào bảng đối chiếu | design đối chiếu main; UC-04; TC-14 (d) | A: đóng. B: đạt |
| A-19 DEC-QRP-07 không còn đúng phương án Linh đã nhận | Khôi phục DEC-QRP-07 mục 1 đúng như AI trình bày sau lượt 4: QR luôn trỏ về `pos-cafe-azure.vercel.app`. Ghi riêng chỗ change lệch và lý do. Thêm Q-QRP-03 chặn QRP-T00. Đổi nhãn DEC-QRP-11 thành "AI đề xuất, chờ Linh chốt" | proposal Impact, Quyết định đã chốt, DEC-QRP-07, DEC-QRP-11, Câu hỏi, Ngoài phạm vi; design Rủi ro; tasks T00, T15 | A: đóng. B: đạt |
| A-20 Tập HTTP của cổng ghi sai | Sửa thành 400/409/503 ở action ẩn danh, thêm 401/403 ở action có phiên quán, quên key chỉ 400 với hai mã | design đối chiếu main | A: đóng. B: khớp code |
| A-21 R2 trái design và TC-18 (b) khi tab bị ẩn | Tách R2 thành hai trường hợp: tab ẩn thì không gọi server, tab hiện lại thì tự làm mới nếu chưa tới 30 phút. Thêm TC-18 (b') | spec R2; design Panel; UC-01; TC-18 | A: đóng |
| A-22, B-20 TC-23 (c) gọi tên chế độ build không khớp code | Ba chế độ theo `previewBuildEnvironment`: Preview, bản demo công khai theo bộ biến của test hiện có, production thiếu bộ biến demo. Preview không đặt `VITE_PUBLIC_APP_ORIGIN` để dùng origin đang mở theo DEC-QRP-07; khác gợi ý của B-20 về biến này | design đối chiếu main; spec R11; TC-23 (c1)–(c3); tasks T04 | A: đóng; chấp nhận việc Preview không đặt `VITE_PUBLIC_APP_ORIGIN`. B: xác nhận |
| A-23 Bảng điều phối chưa nêu thứ tự | Đánh số thứ tự, xét từ trên xuống, `rePairingStore` trước query chưa xong. Query lỗi thì không báo thêm. Thêm TC-14 (c) mở rộng và (i) | design Client; UC-03; TC-14; tasks T07 | A: đóng. B: đạt |
| A-24 Lượt đổi key `pending` kéo dài, câu báo sai hướng | Thêm mã `PAIRING_ROTATION_PENDING` với câu theo StoreKeyRotationPanel.tsx dòng 293, không tự thử lại. Ghi thời lượng có thể kéo dài vào DEC-QRP-11 và Rủi ro | design Mã lỗi, Rủi ro; spec R1; UC-01; TC-09 (b); traceability; proposal DEC-QRP-11 | A: đóng. B: chấp nhận mã chỉ ở lối tạo mã |
| A-25 Khoảng trống phủ kiểm | (a) TC-07 (e) cho một lượt mỗi máy. (b) Giao TC-07 (a) cho T07; TC-21 phần cục bộ cho T03, T07, T10; TC-22 phần mock cho T04. (c) TC-27 (g) cho môi trường Preview không hợp lệ. (d) Đưa giới hạn 2048 ký tự vào `parsePairingLink` và TC-13 (k) | testplan; traceability; tasks; design Ranh giới | A: đóng, ghi chú A-28. B: đạt |
| A-26 TC-15 (e), (g) không dựng được qua giao diện | (e) chuyển sang `required_pin_change` khi panel đang mở; (g) chạy ở mức adapter hoặc mock | TC-15 | A: đóng |
| A-27 Câu chữ Q-QRP-02 | Sửa thành "trước QRP-T15"; ghi QRP-T01 không phụ thuộc câu này | proposal Q-QRP-02 | A: đóng |
| A-14 (ghi chú) Máy quán tạm ngưng không có lối gỡ ghép | Ghi thành giới hạn, không thêm lối gỡ ghép | design Rủi ro; UC-05 | A: đóng |
| B-19 Kiểm điểm ảnh sau khi đã giải mã | Đọc kích thước từ header (PNG, JPEG, GIF, WebP, BMP) trước `createImageBitmap`; thêm `readImageDimensions` ở `src/core`. Thêm TC-13 (i), (j), (l) và kỳ vọng 0 lời gọi `createImageBitmap` | design Ranh giới, Nhập ảnh; spec R6; UC-04; TC-13; tasks T02, T11 | B: xác nhận; trường hợp biên ở B-22 |
| B-01 (ghi chú) Điều kiện QRP-T15 | Nếu Linh chọn Q-QRP-02 (a), change giới hạn PIN phải áp trên staging trước QRP-T15 | proposal Q-QRP-02; tasks T15 | B: xác nhận |
| B-02 (ghi chú) `storeNo` sai kiểu | TC-27 (c) thêm `storeNo` là `0`, `"12"`, `1.5` và `tokenHash` có ký tự ngoài mẫu | TC-27 | B: xác nhận |
| B-11 (ghi chú) Màn PIN chỉ hiện số quán | Sửa câu Rủi ro: màn PIN chỉ hiện "Cửa hàng #0012", không có tên quán | design Rủi ro | B: xác nhận |
| B-14 (ghi chú) Khe giữa RPC đổi mã và cấp phiên | Ghi vào Rủi ro, không xử lý trong change này | design Rủi ro | B: xác nhận |

### Finding vòng 3

| Finding | Thay đổi hoặc giải trình | Vị trí trong candidate vòng 4 | Reviewer xác nhận |
|---|---|---|---|
| B-21 So `iat` với giây chứa `applied_at` để lọt token làm mới ngay trước lúc đổi mật khẩu | Theo khuyến nghị của B: RPC tạo mã báo `AUTH_REQUIRED` khi JWT không có `session_id` hoặc phiên không còn trong `auth.sessions` cho đúng tài khoản quán. Dẫn nguồn: đổi mật khẩu xóa mọi phiên trong cùng giao dịch (hồ sơ T08, phép kiểm 12.10). QRP-T01 xác nhận claim `session_id` và quyền đọc `auth.sessions`; không có quyền thì dùng phương án dự phòng neo `resolved_at` và chạy lại review. TC-09 (c) viết lại thành (c1)–(c5), gồm token làm mới cùng giây với `applied_at`. Harness thêm bảng giả `auth.sessions` | design bước 3, Edge Function, Rủi ro, đối chiếu main; spec R1; UC-01; proposal DEC-QRP-11; TC-09, TC-25; tasks T01, T03; traceability | A: nhất quán ở mọi artifact. B: đã sửa, xác nhận. Bản sửa sinh A-31/B-24, xử lý ở vòng 4 |
| B-22 Trường hợp biên của bộ đọc header ảnh | Đặc tả cách đọc từng định dạng: JPEG duyệt segment theo độ dài, bỏ qua APPn; GIF lấy giá trị lớn hơn giữa khung logic và biên khung đầu; BMP nhận header 12 byte và lấy trị tuyệt đối chiều cao. Thêm TC-13 (m), (n), (o) | design Ranh giới; TC-13; tasks T02 | A: nhất quán. B: đã sửa, xác nhận; còn ghi chú không chặn về tập marker SOF và BMP rộng ≤ 0, xử lý ở vòng 4 |
| B-23 Bí mật trong biên bản staging | Điều kiện chung cho ca staging và QRP-T15: không ghi Store Key hay token vào biên bản, hồ sơ, commit hay chat; Linh giữ key mới trong trình quản lý mật khẩu; lời gọi cần token thật do Linh chạy trong terminal của mình | testplan Điều kiện chung, TC-09 (d); tasks T15. Bỏ sót dòng 28 của testplan, B nêu ở vòng 4 | A: nhất quán, trừ A-33. B: phần chính xác nhận; còn dòng 28 và thời điểm chép token ở TC-09 (d), xử lý ở vòng 4 |
| A-28 Ranh giới 2048 ký tự không kiểm được riêng | Kiểm độ dài trên chuỗi thô trước khi phân tích URL. Link hợp lệ không có query. Unit test và TC-13 (k) kiểm bằng spy rằng bước phân tích URL không được gọi; bỏ ca 2048 | design Ranh giới; TC-13 (k); tasks T02 | A: đóng. B: đạt |
| A-29 Câu giả định lệch đồng hồ dưới 1 giây | Không còn áp dụng cho phương án chính vì bước 3 không so mốc giờ. Phương án dự phòng ghi rõ còn phụ thuộc lệch đồng hồ | design bước 3, Rủi ro | A: đóng. B: đạt |
| A-30 Thông báo `AUTH_REQUIRED` chưa nêu lối ghép lại thủ công | Thêm lối khóa máy, bấm "Gỡ ghép thiết bị này" ở màn nhập PIN rồi ghép bằng key mới hoặc mã QR | design Mã lỗi; UC-01 | A: đóng; câu hướng dẫn chỉnh theo A-31. B: đúng code, xung đột với B-24 |

### Finding vòng 4

| Finding | Thay đổi hoặc giải trình | Vị trí trong candidate vòng 5 | Reviewer xác nhận |
|---|---|---|---|
| A-31, B-24 Lượt đổi key `pending` sau pha `dispatch` trả `AUTH_REQUIRED`, trái R1 và TC-09 (b); câu "Vui lòng ghép lại" không làm theo được | Theo khuyến nghị chung của A và B: kiểm lượt `pending` ở bước 3, kiểm phiên chuyển xuống bước 4. AI đọc lại code: key mới chỉ được lưu và gửi mail ở pha `publish`, cùng lúc lượt đổi sang `applied` (owner-store-key-rotation.sql dòng 342–358). Thứ tự này chỉ đổi mã lỗi trả về, không cấp thêm mã. Spec R1 ghi thứ tự và thêm scenario. TC-09 (b) tách thành (b1) phiên người gọi đã bị xóa sau `dispatch` và (b2) phiên còn trước `dispatch`; cả hai mong `PAIRING_ROTATION_PENDING` | design bước 3, 4, Mã lỗi, Rủi ro; spec R1; UC-01; proposal DEC-QRP-11; TC-09 (b); traceability | A: đóng. B: đã sửa, xác nhận; thứ tự mới không mở thêm quyền |
| A-32, B-25 (phần câu dẫn) Câu dẫn phép kiểm 12.10 ghép hai quan sát khác thời điểm | Tách: việc xóa phiên theo mã nguồn Auth `v2.198.0` (hồ sơ T08 dòng 108); staging thấy refresh bị từ chối (dòng 100); 0 dòng `auth.sessions` đo ở bước hậu kiểm (dòng 104). TC-09 (d) thêm truy vấn chỉ đọc trong SQL Editor đếm dòng `auth.sessions` của quán thử tạo trước `applied_at`, theo cách B đề xuất, không cần token | design bước 4, Rủi ro; TC-09 (d) | A: đóng. B: tách nguồn đúng dòng của hồ sơ T08, xác nhận |
| A-33, B-23 (ghi chú) Dòng 28 của testplan còn "ghi lại Store Key mới"; TC-09 (d) chưa nói lúc nào chép token của D1 | Dòng 28 sửa thành Linh lưu key mới của quán thử vào trình quản lý mật khẩu, không ghi vào biên bản. TC-09 (d) thêm bước Linh chép access token, refresh token và token phiên nhân viên của D1 vào biến môi trường trước khi đổi key | testplan Điều kiện chung, TC-09 (d) | A: đóng. B: đã sửa, xác nhận |
| B-25 Kênh và độ đủ của phép kiểm quyền ở QRP-T01 | Linh chạy truy vấn chỉ đọc trong SQL Editor của staging: lấy vai trò qua `pg_proc.proowner` của `public.permission_get_store_session`, rồi kiểm `has_schema_privilege` cho schema `auth`, `has_table_privilege` cho `auth.sessions`, `rolbypassrls` và `relrowsecurity`. Ghi rõ harness không bắt được lỗi quyền này. Điều kiện chuyển sang phương án dự phòng gồm cả trường hợp RLS ẩn dòng | design bước 4, Edge Function; TC-25; tasks T01 | A: nhất quán. B: đã sửa, xác nhận; hai ghi chú nhỏ không cần sửa |
| B-26 Repo và harness không có `auth.jwt()`; ép claim không phải UUID sang uuid gây lỗi `22P02` | Đọc claim qua `current_setting('request.jwt.claims', true)` như permission-compatibility-prepare.sql dòng 41, so `id::text = session_id`. Thêm TC-09 (c6): `session_id` không phải UUID, mong `AUTH_REQUIRED`. Harness đặt claim qua `request.jwt.claims` | design bước 4; spec R1; UC-01; TC-09 (c); tasks T03; traceability | A: nhất quán. B: đã sửa, xác nhận |
| B-22 (ghi chú) Chưa liệt kê marker SOF; BMP rộng ≤ 0 | Design ghi SOF là marker `C0`–`CF` trừ `C4`, `C8`, `CC`; BMP rộng ≤ 0 hoặc cao bằng 0 thì trả `null`. TC-13 (l) thêm JPEG progressive có DHT đứng trước SOF; thêm (p) BMP rộng 0 | design Ranh giới; TC-13 (l), (p); tasks T02; traceability | A: nhất quán. B: đã sửa, xác nhận |

### Finding vòng 5

| Finding | Thay đổi hoặc giải trình | Vị trí trong candidate vòng 6 | Reviewer xác nhận |
|---|---|---|---|
| A-34 Bước 2 của UC-01 còn cụm "lần đổi key gần nhất" và liệt kê theo thứ tự cũ | Sửa thành "Server kiểm phiên nhân viên, quyền, trạng thái quán, lượt đổi key đang chạy, rồi phiên Auth của máy còn tồn tại" | UC-01 bước 2 | A: đóng. B: đạt trong phạm vi B |
| B-27 TC-09 (d) có thể ghi đạt khi PostgREST trả HTTP 401 vì access token đã hết hạn | Mong đợi của (d) ghi rõ HTTP 200 với body có mã `AUTH_REQUIRED`; HTTP 401 là ca chưa đạt và phải chạy lại. Lúc chép, access token còn ít nhất 10 phút; script giải mã `exp` tại chỗ và chỉ in số giây còn lại. Script đọc HTTP status và body thô, không dùng bảng đổi mã lỗi của app | TC-09 (d) | A: nhất quán, khẳng định về code đúng. B: đã sửa, xác nhận |
| B-24 (ghi chú) Pha `publish` xếp hàng mail chứ không gửi trực tiếp | Sửa câu ở bước 3 của RPC tạo mã | design bước 3 | A: đúng code. B: đã sửa, xác nhận |
| B-25 (ghi chú) Câu dẫn 12.10 không nhắc lượt logout `global` của JWT worker; phép kiểm quyền giả định RPC mới có cùng chủ sở hữu với `permission_get_store_session` | Giữ nguyên, theo đánh giá của B là không cần sửa. Phần D2 của TC-09 (d) bắt trường hợp giả định chủ sở hữu sai | Không đổi | B: không cần sửa (vòng 5) |

### Finding vòng 6

| Finding | Thay đổi hoặc giải trình | Vị trí | Reviewer xác nhận |
|---|---|---|---|
| B-28 Script của TC-09 (d) chưa giới hạn đầu ra; nếu tạo mã hoặc làm mới phiên thành công trái mong đợi, body thô chứa mã ghép hoặc token mới | Chưa sửa trong candidate cuối. Hướng sửa theo B: thêm "mã ghép" vào danh sách không ghi ở điều kiện chung của testplan; script chỉ in HTTP status, trường `ok` và mã lỗi; khi thành công trái mong đợi chỉ in "có mã mới" hoặc "làm mới thành công". Phải sửa và review lại phần thay đổi trước khi viết script ở QRP-T15 | Sửa ở vòng 7, xem bảng "Thay đổi vòng 7" | B: đóng ở vòng 7 |

### Thay đổi vòng 7

Nguồn là câu trả lời của Linh ngày 07/12/2026 và ghi chú B-28 của vòng 6.

| Nguồn | Thay đổi | Vị trí trong candidate vòng 7 | Reviewer xác nhận |
|---|---|---|---|
| Linh trả lời Q-QRP-03: đưa lên domain chính luôn nếu test ổn | DEC-QRP-12. Thêm QRP-T16 với ba điều kiện bắt đầu và hai cách lùi lại. R11 và R4 tách hai giai đoạn: trước và từ bước phát hành. Bảng cổng và Rủi ro của design theo hai giai đoạn. TC-23 (c2), TC-27 (e) có mong đợi riêng cho hai giai đoạn. Thêm TC-29 smoke trên domain chính | proposal What Changes, Impact, DEC-QRP-07, DEC-QRP-12, Phụ thuộc; spec R4, R11; design đối chiếu main, Cổng, Rủi ro; UC-03; tasks đầu file, T00, T04, T05, T14, T15, T16; testplan điều kiện chung, TC-23, TC-27, TC-29; traceability | A, B: đóng ở vòng 8, xem Finding vòng 7 |
| Linh trả lời Q-QRP-02: giới hạn 10 lần sai PIN, làm phase riêng | DEC-QRP-13. Proposal mới `add-employee-pin-attempt-limit`. QRP-T15 chờ change này áp trên staging; QRP-T16 chờ giới hạn PIN có hiệu lực trên domain chính | proposal DEC-QRP-03, DEC-QRP-13, Ngoài phạm vi; design Rủi ro; tasks T15, T16; testplan điều kiện chung; proposal của change mới | A, B: đóng ở vòng 8, xem Finding vòng 7 |
| Linh: DEC-QRP-11 cần nêu rõ hơn | Viết lại thành mục 11.1 đến 11.7, mỗi mục có nội dung, lý do và điều người dùng thấy. Bỏ nhóm "Phát hành" vì DEC-QRP-12 thay thế | proposal DEC-QRP-11; tasks T00 | A, B: đóng ở vòng 8, xem Finding vòng 7 |
| B-28 (vòng 6) | Thêm "mã ghép" vào danh sách không ghi ở điều kiện chung. Script của TC-09 (d) chỉ in HTTP status, trường `ok` và mã lỗi; khi thành công trái mong đợi chỉ in "có mã mới" hoặc "làm mới thành công" | testplan điều kiện chung, TC-09 (d) | B: đóng |

### Finding vòng 7

| Finding | Thay đổi hoặc giải trình | Vị trí trong candidate vòng 8 | Reviewer xác nhận |
|---|---|---|---|
| A-35 (chặn) Thứ tự giữa change giới hạn PIN và QRP-T15, QRP-T16 bị ghi như Linh đã chọn ở ba chỗ; QRP-T00 còn để mở; nguyên văn Q-QRP-02, Q-QRP-03 đã bị xóa | Sửa ba câu thành "Linh yêu cầu làm phase riêng; AI đề xuất thứ tự; Linh xác nhận ở QRP-T00". DEC-QRP-12, DEC-QRP-13 và DEC-PIN-02 tách phần Linh chốt với phần AI cụ thể hóa, chép lại nguyên văn hai câu hỏi và phương án. Thống nhất việc của QRP-T00 ở proposal, tasks và hồ sơ. Ghi cách hiểu khác của "lưu lại làm phase riêng" | proposal DEC-QRP-03, mở đầu Quyết định, DEC-QRP-12, DEC-QRP-13, Câu hỏi phải chốt; design Rủi ro; tasks T00, T15; proposal PIN Why, DEC-PIN-02; hồ sơ Việc chờ Linh, Bước tiếp theo | A: đóng ở vòng 8 |
| A-36 (chặn), B-32 Điều kiện bắt đầu QRP-T16 đòi review chính PR của task; cổng thật là lúc merge | Tách hai nhóm: điều kiện bắt đầu (vòng code QRP-T14 cho T02–T13 `APPROVE`, T15 đạt, phần server của change PIN áp trên staging và biên bản đạt); điều kiện merge và phát hành (review PR `APPROVE`, giao diện PIN có trên domain chính hoặc cùng lượt, khóa ingress, sẵn sàng phát hành). Ghi rõ không merge PR khi chưa sẵn sàng phát hành | proposal DEC-QRP-12; tasks T16 | A, B: đóng ở vòng 8 |
| B-29 (chặn) Ca kiểm không bắt được việc mở nhầm sáu action đang bị chặn trên demo | TC-27 tách (e1) redeem hai giai đoạn, (e2) sáu action vẫn trả 503 `A_SEND_UNAVAILABLE` và 0 lời gọi, (e3) hai action đang mở vẫn được chuyển tiếp. Thêm scenario vào R11. T16 trỏ tới TC-27 (e2), (e3) | spec R11; testplan TC-27; tasks T05, T16; traceability ghi chú R11 | B: đóng ở vòng 8; còn ghi chú B-36 |
| A-37 "Giới hạn PIN có hiệu lực" ghi theo nhiều cách | Định nghĩa một lần ở DEC-QRP-13: phần server đã áp trên database staging dùng chung; giao diện có trên domain chính trước hoặc cùng lượt QRP-T16. Các chỗ khác trỏ về định nghĩa này | proposal What Changes, Impact, DEC-QRP-12, DEC-QRP-13; spec R11; design Rủi ro; tasks T15, T16 | A: đóng ở vòng 8; còn ghi chú A-44 |
| A-38 Khóa ingress demo phải trùng khóa của Edge | Thêm điều kiện cấu hình vào mục Cổng của design và điều kiện merge của T16; Linh xác nhận, không ghi giá trị | design Cổng; tasks T16 | A: đóng ở vòng 8 |
| A-39 Hồ sơ vẫn ghi cổng review đạt; thiếu bước review vòng 7 | Ghi cổng đạt trên candidate vòng 6 và phải đạt lại; thêm bước hai reviewer `APPROVE` vào đầu Bước tiếp theo | hồ sơ Trạng thái, Bước tiếp theo | A: đóng ở vòng 8 |
| A-40, B-34 (phần thứ tự) Khoảng giữa lúc áp SQL và lúc giao diện mới lên domain chính | Thêm câu hỏi 7 vào proposal PIN, khuyến nghị phát hành giao diện trước | proposal PIN câu 7, Ràng buộc | A, B: đóng ở vòng 8 |
| A-41 Ví dụ ở 11.6 chỉ nói ghép lại bằng key mới; 11.7 mất liên kết với DEC-QRP-09 | Thêm "hoặc bằng mã QR từ một máy đã ghép sau lần đổi key"; 11.7 ghi cùng 11.6 cụ thể hóa DEC-QRP-09 mục 3 | proposal 11.6, 11.7 | A: đóng ở vòng 8 |
| B-30 File đã ghim hash trong `ci/release-policy.json` | Thêm đoạn chung ở đầu tasks và từng mục ở T04, T05, T08, T11, T16. T16 export hằng `domain` để test so | tasks đầu file, T04, T05, T08, T11, T16 | B: đóng một phần ở vòng 8; phần còn lại là B-35 |
| B-31 Tắt nhanh bằng cờ Edge thiếu bước xác nhận | Design ghi cách kiểm bằng token giả 43 ký tự: mong đợi 503 `PAIRING_UNAVAILABLE`, chưa đúng thì deploy lại; gỡ hẳn không tức thời. T16 nhắc bước kiểm | design Rủi ro; tasks T16 | B: đóng ở vòng 8 |
| B-33 TC-29 (c) khẳng định quá mức; danh sách cấm ghi thiếu PIN | (c) chỉ xác nhận bộ đếm và cảnh báo; phần chặn dựa vào biên bản change PIN. Thêm PIN nhân viên thử vào danh sách cấm ghi | testplan điều kiện chung, TC-29; traceability; tasks T16 | B: đóng ở vòng 8 |
| B-34 Proposal PIN cần dữ kiện từ code | Câu 1 thêm trường hợp dò song song N nhân viên. Câu 5 ghi hai hàm cũ đã bị thu quyền và chỉ còn lối tự đổi PIN. Thêm mục Ràng buộc cho bước viết đặc tả: khóa và đếm trong cùng transaction, trả lỗi không raise, PIN sai định dạng | proposal PIN câu 1, câu 5, Ràng buộc | B: đóng ở vòng 8; còn ghi chú A-43, B-37 |

### Finding vòng 8

Cả hai reviewer `APPROVE` ở vòng 8. Các ghi chú dưới đây đều không chặn; AI sửa và gửi vòng 9 chỉ kiểm phần sửa.

| Finding | Thay đổi hoặc giải trình | Vị trí trong candidate vòng 9 | Reviewer xác nhận |
|---|---|---|---|
| A-42 Nhãn "Câu hỏi AI đã hỏi" trỏ tới bản trong proposal, trong khi Linh trả lời trực tiếp bản tóm tắt trong chat | Đổi nhãn thành "Câu hỏi trong proposal bản ngày 06/12/2026". Thêm nguyên văn câu hỏi tóm tắt trong chat ngày 06/12/2026 (13:20 UTC) mà Linh trả lời trực tiếp | proposal DEC-QRP-12, DEC-QRP-13 | A: đóng ở vòng 9 |
| A-43, B-37 Câu 5 của proposal PIN dẫn chứng việc thu quyền chưa chính xác; lối tự đổi PIN chỉ dành cho chủ quán; gửi lại cùng `requestId` không so PIN | Ghi riêng từng hàm: `verify_employee_pin` thu quyền ở 016 dòng 264–268 và bị xóa khi kích hoạt quyền; `start_employee_session` vẫn được cấp quyền ở 016 dòng 269–278, chỉ bị thu ở permission-administration.sql dòng 315–321. Ghi lối tự đổi PIN chỉ dành cho chủ quán và các lệnh kiểm trùng PIN cũ không dùng để dò được. Thêm ràng buộc không đếm lần gửi lại cùng `requestId` | proposal PIN câu 5, Ràng buộc | A, B: đóng ở vòng 9 |
| A-44 Còn câu chưa theo định nghĩa chung; chưa ghi việc phải sửa nếu Linh đổi thứ tự | testplan ghi "phần server" theo DEC-QRP-13; hồ sơ ghi Linh yêu cầu phase riêng, AI ghi thành change; DEC-QRP-13 liệt kê các chỗ phải sửa nếu Linh làm QR trước | proposal DEC-QRP-13; testplan phạm vi quyền; hồ sơ dòng Rủi ro | A: đóng ở vòng 9; còn ghi chú A-45 |
| B-35 QRP-T13 sửa `ui-audit/config.json` đã ghim hash nhưng không có trong danh sách cập nhật hash | Đoạn đầu tasks đổi thành quy tắc chung cho mọi file trong `trustedFiles`, thêm `ui-audit/config.json` và T13; T13 thêm Output hash mới | tasks đầu file, T13 | B: đóng ở vòng 9 |
| B-36 Mã 503 `A_SEND_UNAVAILABLE` ở TC-27 (e2) còn đến từ lý do khác | Ghi cụ thể request hợp lệ cho từng loại action và thêm phép đối chứng trên env Preview có đúng 1 lời gọi `fetchImpl` | testplan TC-27 (e2) | B: đóng ở vòng 9 |

### Finding vòng 9

Cả hai reviewer `APPROVE` ở vòng 9. Ghi chú dưới đây không chặn và không sửa trong candidate cuối.

| Finding | Thay đổi hoặc giải trình | Vị trí trong candidate vòng 9 | Reviewer xác nhận |
|---|---|---|---|
| A-45 Danh sách "chỗ phải sửa nếu Linh làm QR trước" ở DEC-QRP-13 còn thiếu bốn vị trí: DEC-QRP-03, mục Phụ thuộc của proposal, ghi chú R11 trong traceability, và proposal PIN (Why, dòng phụ thuộc, DEC-PIN-02) | Chưa sửa trong candidate cuối. Danh sách chỉ dùng khi Linh đổi thứ tự ở QRP-T00. Khi đó AI sửa mọi chỗ dẫn DEC-QRP-13 hoặc nêu thứ tự so với change giới hạn PIN, gồm bốn vị trí này, rồi chạy lại review | proposal DEC-QRP-13 | Còn mở, không chặn |

Rủi ro ghi nhận khi đọc code: chưa thấy giới hạn số lần nhập sai PIN nhân viên. Việc này nằm ngoài phạm vi change. Ngày 07/12/2026 Linh yêu cầu làm phase riêng; AI ghi thành change `add-employee-pin-attempt-limit` (DEC-QRP-13).
