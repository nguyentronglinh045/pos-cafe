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

Ngày 12/12/2026, sau vòng review 20, Linh trả lời mười hai câu chốt AI liệt kê (DEC-QRP-14) và yêu cầu cập nhật spec trước, chưa push. Tóm tắt:

- Chấp nhận các mục 11.1 đến 11.7 của DEC-QRP-11. Trường hợp ngưỡng theo IP chặn nhầm nhiều quán dùng chung mạng được Linh coi là cực hiếm và bỏ qua.
- Đồng ý chặn tạo và đổi mã khi quán đang đổi Store Key, kèm yêu cầu xác định chính xác thế nào là quán đang đổi Store Key.
- Bỏ mục 11.8: mã chỉ tạo một lần và đợi tới khi hết hạn, vì người dùng có thể đã lưu ảnh mã.
- Giữ các nút của luồng Store Key như hiện nay, nhưng tránh để lượt ghép chạy nền; nếu cần thì tải lại trang tự động. Linh dặn điểm này cần cân nhắc kĩ hơn.
- Làm change QR trước. Giới hạn thử sai PIN làm sau, chỉ cần ghi lại và không quên.
- AI kiểm trước. Các thành viên khác kiểm tay sau khi qua vòng AI và bản đã triển khai.

## Đặc tả

Change [`add-qr-device-pairing`](../../../openspec/changes/add-qr-device-pairing/proposal.md) gồm đủ bảy artifact. Đối chiếu code tại `main@29852a5`, docs nền tại `971a1ca`.

- [Proposal](../../../openspec/changes/add-qr-device-pairing/proposal.md): quyết định DEC-QRP-01 đến DEC-QRP-10 (06/12/2026), DEC-QRP-12 và DEC-QRP-13 (07/12/2026), DEC-QRP-11 do AI đề xuất và Linh chốt ngày 12/12/2026, DEC-QRP-14 (mười hai câu chốt ngày 12/12/2026), câu hỏi có điều kiện Q-QRP-01, phạm vi ngoài.
- [Spec](../../../openspec/changes/add-qr-device-pairing/specs/store-onboarding/spec.md): QRP-R1 đến QRP-R11.
- [Use case](../../../openspec/changes/add-qr-device-pairing/usecases.md): UC-QRP-01 đến UC-QRP-05.
- [Thiết kế](../../../openspec/changes/add-qr-device-pairing/design.md): bảng, RPC, action Edge Function, hợp đồng cổng, port, mã lỗi.
- [Kế hoạch kiểm thử](../../../openspec/changes/add-qr-device-pairing/testplan.md): TC-QRP-01 đến TC-QRP-29.
- [Truy vết](../../../openspec/changes/add-qr-device-pairing/traceability.md).
- [Các bước thực hiện](../../../openspec/changes/add-qr-device-pairing/tasks.md): QRP-T00 đến QRP-T16.
- Change mới [`add-employee-pin-attempt-limit`](../../../openspec/changes/archive/2026-12-22-add-employee-pin-attempt-limit/proposal.md): mới có proposal, ghi DEC-PIN-01, DEC-PIN-02, ràng buộc cho bước viết đặc tả và chín câu hỏi chờ Linh (câu 8 và 9 thêm ngày 08/12/2026). Linh chọn làm change này sau change QR ngày 12/12/2026. (Cập nhật 22/12/2026: đã triển khai, nghiệm thu và archive.)

Tài liệu nền đã đọc: [chuẩn spec](../../../openspec/SPEC-STANDARD.md), [quy trình](../README.md), `docs/requirements.md` (FR-02, NFR-02), baseline `openspec/specs/store-onboarding/spec.md`.

Cách cấp phiên cho điện thoại dùng magic link do server tạo (DEC-QRP-10). Từ ngày 12/12/2026, Edge Function tự đổi magic link lấy phiên và kiểm lại quán trước khi trả phiên; Linh xác nhận cách làm này cùng ngày. Cách cấp phiên còn phụ thuộc lần thử trên staging (QRP-T01); QRP-T01 đạt ngày 15/12/2026 ([biên bản spike](qr-device-pairing-2026-12-06/spike-qrp-t01.md)). Nếu thử không đạt, AI phải hỏi lại Linh theo Q-QRP-01 trước khi làm tiếp.

## Trạng thái

- Bộ spec đã được Linh duyệt ngày 14/12/2026 (DEC-QRP-15). Code bắt đầu cùng ngày ở một phiên Claude Code riêng, trên nhánh `feat/qr-device-pairing-20261214`. Vòng review code QRP-T14 đạt ngày 16/12/2026 (vòng 2). Code QR vào `main` cùng ngày qua PR #89 (DEC-QRP-21). QRP-T15: bước 1 (áp SQL), bước 2 (triển khai Edge Function), bước 3 (bật cờ QR trên Edge) và bước 4 (Preview từ `a7844fe`, cờ đã có hiệu lực) xong ngày 16/12/2026; TC-QRP-04, TC-QRP-21 và TC-QRP-09 (a), (d) đạt cùng ngày; luồng đổi Store Key đã bật cho ca 09 rồi tắt lại ([biên bản QRP-T15](qr-device-pairing-2026-12-06/qrp-t15-staging.md)). Theo DEC-QRP-22, TC-QRP-19 chuyển sang chạy trên domain chính sau phát hành. QRP-T16: PR #90 merge (`b895844`) và phát hành lên domain chính ngày 16/12/2026, kiểm sau phát hành đạt, khóa ingress trùng; TC-QRP-29 và TC-QRP-19 chưa chạy; [phiếu test trên domain chính](qr-device-pairing-2026-12-06/qrp-t16-production.md).
- Tính năng này không thuộc bảng G01–G10. Ngày 12/12/2026 Linh chọn làm change này trước change giới hạn PIN; `docs/roadmap.md` có mục ghi thứ tự hai change.
- `openspec validate add-qr-device-pairing --strict` đạt ở mọi candidate, từ vòng 1 tới vòng 40 (vòng 32 trên `30dc428`, vòng 33 trên bản sửa `160372c`, `acd23bd` chỉ đổi hồ sơ; vòng 34 trên `4296a2f`, vòng 35 trên `3a76f87`; vòng 36 trên `98ee285`; vòng 37 trên `e26ec7b`, vòng 38 trên `acc3302`; vòng 39 trên `f5866bb`; vòng 40 trên `50052c1`). Change `add-employee-pin-attempt-limit` mới có proposal nên chưa qua được lệnh này (thiếu delta spec), giống các change chỉ có proposal khác.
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
  - Ngày 08/12/2026, theo yêu cầu của Linh, AI rà lại toàn bộ spec để tìm sai sót, trường hợp biên và luồng chết trước khi code. AI sửa theo bảng "Rà trường hợp biên ngày 08/12/2026" và sửa luôn A-45. Artifact đổi nên **cổng review spec QRP-T14 phải đạt lại ở vòng 10**.
  - Vòng 10: reviewer B `APPROVE`, kèm năm ghi chú không chặn B-38 đến B-42. Reviewer A `CHANGES_REQUESTED` với hai finding chặn: A-46 (câu báo ở màn tạo quán gọi nút "Quay lại" mà màn được khôi phục không có, và dòng tạo quán của bảng điều phối đứng trước dòng tạm ngưng và dòng đã ghép) và A-47 (câu dẫn code về cách dùng `Asia/Saigon` sai). Còn bảy ghi chú không chặn A-48 đến A-54. AI sửa theo bảng "Finding vòng 10" và gửi vòng 11 chỉ kiểm phần sửa.
  - Vòng 11: reviewer A `APPROVE`, kèm bốn ghi chú không chặn A-55 đến A-58. Reviewer B `CHANGES_REQUESTED` với một finding chặn B-43: mất mạng ngay sau `verifyOtp` mở màn yêu cầu cập nhật, không ra `PAIRING_UNAVAILABLE` như design ghi, và ca kiểm không bác bỏ được hiện thực sai. B còn hai ghi chú không chặn B-44, B-45. Lượt review của B bị ngắt giữa chừng do giới hạn sử dụng và chạy tiếp trên cùng candidate. AI sửa theo bảng "Finding vòng 11" và gửi vòng 12 chỉ kiểm phần sửa.
  - Vòng 12: cả hai reviewer `CHANGES_REQUESTED`. Reviewer A có một finding chặn A-59: bảng mã lỗi của design còn quy lỗi đọc phiên quán sau `verifyOtp`, kể cả lỗi mạng, về `PAIRING_UNAVAILABLE`. Reviewer B có một finding chặn B-46, reviewer A nêu cùng vấn đề ở A-61: lời gọi tạo mã bị treo làm panel trống, không còn nút nào, vì chưa có thời gian chờ. Còn lại là ghi chú không chặn. Khi sửa B-46, AI tìm thêm cùng loại lỗi ở yêu cầu đổi mã (E-15). AI sửa theo bảng "Finding vòng 12" và gửi vòng 13 chỉ kiểm phần sửa.
  - Vòng 13: cả hai reviewer `CHANGES_REQUESTED`. Cả hai nêu cùng một finding chặn (A-64, B-50): hạn 20 giây của lời gọi tạo mã chưa bao bước supabase-js lấy và làm mới access token, nên panel vẫn có thể kẹt. Reviewer B còn một finding chặn B-51: mục Rủi ro ghi sai rằng luồng Store Key hiện có cũng tắt "Quay lại" trong lúc chờ, nên change bỏ mất lối ra khi mạng treo. Còn lại là ghi chú không chặn. Hai lượt review bị ngắt giữa chừng do giới hạn sử dụng và chạy tiếp trên cùng candidate. AI sửa theo bảng "Finding vòng 13" và gửi vòng 14 chỉ kiểm phần sửa.
  - Vòng 14: reviewer A `APPROVE`, kèm ba ghi chú không chặn về lượt ghép bị bỏ sau 30 giây. Reviewer B `CHANGES_REQUESTED` với một finding chặn B-55: lượt ghép bị bỏ mà trang vẫn chạy thì lượt cũ chạy nền có thể đè trạng thái hoặc đăng xuất phiên của lượt sau, và spec chưa giới hạn nó. AI đổi cách thoát thành nút "Tải lại ứng dụng" theo bảng "Finding vòng 14" và gửi vòng 15 chỉ kiểm phần sửa.
  - Vòng 15: cả hai reviewer `CHANGES_REQUESTED`; cả hai xác nhận nút "Tải lại ứng dụng" đóng được trường hợp lượt chạy nền. Reviewer A chặn ở A-69: spec R4 và proposal vẫn ghi luồng nhập Store Key giữ nguyên, trái với thay đổi trong lượt ghép bằng key. Reviewer B chặn ở B-56: TC-07 (f4) chưa bắt được bản không ẩn nút khi lượt lỗi, hay bản chỉ đổi màn mà không tải lại trang. AI sửa theo bảng "Finding vòng 15" và gửi vòng 16 chỉ kiểm phần sửa.
  - Vòng 16: cả hai reviewer `CHANGES_REQUESTED` vì cùng một chỗ (A-69 còn mở, B-58): proposal và câu tóm tắt ở R4 bỏ sót việc tắt ô Store Key trong lượt ghép bằng key. Reviewer B thêm hai ghi chú không chặn về ca kiểm. AI sửa theo bảng "Finding vòng 16" và gửi vòng 17 chỉ kiểm phần sửa.
  - Vòng 17: cả hai reviewer `APPROVE`, không còn finding chặn. Mỗi reviewer còn hai ghi chú không chặn về câu chữ ca kiểm, điểm điều khiển mock và lỗi bộ đọc ảnh. AI sửa theo bảng "Finding vòng 17" và gửi vòng 18 để xác nhận phần sửa không làm đổi kết luận.
  - Vòng 18: cả hai reviewer `CHANGES_REQUESTED` vì cùng một chỗ (A-73, B-63): câu giải thích mới ở TC-07 (f4-f) gán sai câu lỗi "Store Key không đúng." cho trường hợp key sai của adapter Supabase. Ca kiểm vẫn đúng; reviewer B ghi sẽ giữ APPROVE nếu sửa câu này, reviewer A chỉ chặn ở câu này. AI sửa theo bảng "Finding vòng 18" và gửi vòng 19 để xác nhận.
  - Vòng 19: cả hai reviewer `APPROVE`. Cả hai cùng ghi một chỗ không chặn (A-75, B-64): link tới `throwIfError` ở TC-07 (f4-f) trỏ dòng 27 thay vì dòng 28. Reviewer A thêm một ghi chú về câu chữ ở hồ sơ (A-76). AI sửa theo bảng "Finding vòng 19" và gửi vòng 20 để xác nhận.
  - Vòng 20, chỉ kiểm phần sửa theo bảng "Finding vòng 19": cả hai reviewer `APPROVE` trên cùng candidate, manifest bốn mươi bảy file, không có finding mới. **Cổng review spec QRP-T14 đạt lại trên candidate vòng 20.**
  - Sau vòng 20, AI chỉ ghi kết quả review vào hồ sơ này và thêm hai file báo cáo vòng 20. Các artifact của hai change giữ nguyên hash trong manifest vòng 20.
  - Ngày 12/12/2026, Linh trả lời mười hai câu chốt (DEC-QRP-14). AI sửa spec theo bảng "Thay đổi vòng 21". Khi đối chiếu code để trả lời câu hỏi về cách xác định quán đang đổi Store Key, AI tìm thấy một lỗi của chính bản spec: design ghi khe giữa bước đổi mã và bước cấp phiên chỉ vài trăm mili giây, nhưng điện thoại giữ được token đăng nhập tới hết hạn OTP, nên phiên tạo muộn có thể sống qua lượt đổi key. AI đổi cách cấp phiên để đóng khe này. Artifact đổi nên **cổng review spec QRP-T14 phải đạt lại từ vòng 21**.
  - Vòng 21: cả hai reviewer `CHANGES_REQUESTED`. Reviewer A chặn ở A-78: bước dọn ở trang mới có thể gỡ phiên mà tab khác ghép sau đó, và ảnh hưởng này chưa có trong các điểm chờ Linh xác nhận. Reviewer B chặn ở B-65, bước kiểm thế hệ key chưa có ca kiểm bắt được hiện thực truyền null, và ở B-66, chưa định nghĩa khi bước dọn lỗi trong hàm ghép. Cả hai xác nhận lập luận đóng khe giữa đổi mã và cấp phiên đúng với code. AI đổi cách bỏ lượt ghép sang gỡ phiên ngay lúc bấm, sửa theo bảng "Finding vòng 21", rồi gửi vòng 22.
  - Vòng 22: reviewer A `APPROVE` kèm ba ghi chú không chặn; reviewer B `CHANGES_REQUESTED`, chặn ở B-71: lớp bọc chặn storage nhưng trang cũ vẫn phát sự kiện đăng nhập và đăng xuất sang tab khác qua BroadcastChannel, nên tab khác vẫn có thể bị đưa về màn ghép. Các finding A-77 đến A-79 và B-65 đến B-70 đã đóng. AI sửa theo bảng "Finding vòng 22", rồi gửi vòng 23.
  - Vòng 23: cả hai reviewer `APPROVE`, không còn finding chặn. Các finding vòng 22 đã đóng; B-72 được reviewer B chấp nhận giải trình. Hai reviewer ghi năm ghi chú không chặn về câu chữ R5 và DEC-QRP-14, tập W khi không đọc được claim, lượt bằng mã nhận token sau lúc bấm và cách đếm tin của ca kiểm. AI sửa theo bảng "Finding vòng 23" và gửi vòng 24 để xác nhận.
  - Vòng 24, chỉ kiểm phần sửa theo bảng "Finding vòng 23": cả hai reviewer `APPROVE` trên cùng candidate, manifest năm mươi sáu file. Năm mục của bảng vòng 23 đã đóng. Hai reviewer ghi ba ghi chú mới, đều không chặn (bảng "Ghi chú vòng 24"). Cả hai lượt review bị ngắt vì giới hạn sử dụng, rồi chạy tiếp trên cùng candidate. **Cổng review spec QRP-T14 đạt lại trên candidate vòng 24.**
  - Sau vòng 24, AI chỉ ghi kết quả review vào hồ sơ này và thêm hai file báo cáo vòng 24. Các artifact của hai change giữ nguyên hash trong manifest vòng 24. Ba ghi chú không chặn của vòng 24 chưa được sửa vào artifact.
  - Ngày 12/12/2026, Linh yêu cầu ghi rõ ba ghi chú của vòng 24 vào spec, vì spec là đầu vào của code, là yêu cầu và ràng buộc kết quả của code. AI sửa theo bảng "Ghi chú vòng 24"; vòng 25 kiểm phần sửa này.
  - Cùng ngày, Linh hỏi năm điểm AI cụ thể hóa ở cuối DEC-QRP-14 có cần Linh quyết định không. AI giải thích lại từng điểm kèm khuyến nghị đồng ý, và Linh trả lời "Đồng ý cả 5". AI ghi xác nhận này theo bảng "Ghi xác nhận năm điểm"; vòng 25 kiểm cả phần này.
  - Vòng 25: cả hai reviewer `CHANGES_REQUESTED`. A-86 và A-87 đã đóng; cách sửa B-76 trong design đúng với auth-js 2.108.1. Cả hai reviewer chặn ở cùng một chỗ (A-88, B-78): design ghi Linh xác nhận cả giới hạn khi hai tab ghép hai quán cùng lúc, nằm ngoài năm điểm. Reviewer B chặn thêm ở B-77: ca (f5-i) thiếu điểm chờ trước lúc bấm nên không bác bỏ được hiện thực sai, và design nói quá điều ca này kiểm được. AI sửa theo bảng "Finding vòng 25" và gửi vòng 26.
  - Vòng 26, chỉ kiểm phần sửa theo bảng "Finding vòng 25": cả hai reviewer `APPROVE` trên cùng candidate, manifest năm mươi tám file; mọi mục của bảng vòng 25 đã đóng. Hai reviewer ghi ba ghi chú không chặn về ca kiểm (f5-f), việc đọc lại khóa mặc định của auth-js và câu chữ "bộ spec Linh duyệt". Linh đã yêu cầu ghi rõ ba ghi chú vòng 24 vào spec vì spec là đầu vào của code; AI áp dụng cùng cách cho các ghi chú vòng 26, sửa theo bảng "Finding vòng 26" và gửi vòng 27 để xác nhận.
  - Vòng 27, chỉ kiểm phần sửa theo bảng "Finding vòng 26": cả hai reviewer `APPROVE` trên cùng candidate, manifest sáu mươi file; ba mục của bảng vòng 26 đã đóng. Reviewer B không có finding mới. Reviewer A ghi A-92, không chặn: hồ sơ ghi như thể Linh yêu cầu ghi rõ cả các ghi chú vòng 26 vào spec, trong khi yêu cầu của Linh chỉ nói về ba ghi chú vòng 24. **Cổng review spec QRP-T14 đạt lại trên candidate vòng 27.**
  - Sau vòng 27, AI ghi kết quả review vào hồ sơ này, thêm hai file báo cáo vòng 27, và sửa hai câu của hồ sơ theo câu đề xuất của reviewer A ở A-92 (bảng "Ghi chú vòng 27"). Không chạy thêm vòng review vì chỉ hồ sơ thay đổi. Các artifact của hai change giữ nguyên hash trong manifest vòng 27.
  - Ngày 14/12/2026 Linh duyệt bộ spec (DEC-QRP-15). AI ghi việc duyệt vào proposal, design, tasks, `docs/roadmap.md`, chỉ mục hồ sơ và hồ sơ này; chỉ đổi dòng trạng thái và câu ghi người chấp nhận, thêm DEC-QRP-15, quy tắc đối chiếu lại mã và bước hỏi lại Linh trước khi ghi lên staging; không đổi yêu cầu, thiết kế hay ca kiểm. Vòng 28 và 29 chỉ kiểm phần ghi này, do reviewer A (nghiệp vụ và đối chiếu lời Linh) làm, vì không có thay đổi kỹ thuật.
  - Vòng 28: reviewer A `CHANGES_REQUESTED` với hai finding chặn (A-93, A-94) và hai ghi chú (A-95, A-96); AI sửa theo bảng "Finding vòng 28" và gửi vòng 29.
  - Vòng 29: reviewer A `APPROVE`; bốn mục vòng 28 đã đóng. Hai ghi chú không chặn (A-97, A-98) về câu chữ: AI sửa theo đúng câu reviewer đề xuất, không chạy thêm vòng vì không đổi nội dung (bảng "Ghi chú vòng 29"). Cùng lúc, AI đổi "chưa có kết quả" ở dòng trạng thái đầu mục thành "chưa xong", vì phiên code đã có commit đầu tiên trên nhánh `feat/qr-device-pairing-20261214`.
  - Ngày 14/12/2026 Linh chọn PGlite trước cho QRP-T03. AI ghi DEC-QRP-16, thêm một dòng ở mục Môi trường của QRP-T03 và sửa mục Việc chờ Linh. Vòng 30 chỉ do reviewer A kiểm phần ghi này.
  - Vòng 30: reviewer A `CHANGES_REQUESTED` với một finding chặn (A-99) và hai ghi chú (A-100, A-101); AI sửa theo bảng "Finding vòng 30" và gửi vòng 31.
  - Vòng 31: reviewer A `APPROVE`; ba mục vòng 30 đã đóng. Hai ghi chú không chặn (A-102, A-103) chỉ ở hồ sơ: AI sửa theo câu reviewer đề xuất, không chạy thêm vòng (bảng "Ghi chú vòng 31").
  - Vòng 32: reviewer A `CHANGES_REQUESTED` với hai finding chặn (A-104, A-105) và năm ghi chú (A-106 đến A-110) cho phần ghi DEC-QRP-17; AI sửa theo bảng "Finding vòng 32" ở `160372c` và gửi vòng 33.
  - Vòng 33: reviewer A `APPROVE`; bảy mục vòng 32 đã đóng. Hai ghi chú không chặn (A-111, A-112) chỉ ở hồ sơ: AI sửa theo câu reviewer đề xuất, không chạy thêm vòng (bảng "Ghi chú vòng 33").
  - Vòng 34: reviewer A `CHANGES_REQUESTED` với một finding chặn (A-114) và bốn ghi chú (A-113, A-115 đến A-117) cho phần ghi DEC-QRP-18; AI sửa ở `3a76f87` và gửi vòng 35.
  - Vòng 35: reviewer A `APPROVE`; năm mục vòng 34 đã đóng. Ba ghi chú không chặn (A-118 đến A-120) chỉ ở hồ sơ: AI sửa theo câu reviewer đề xuất, không chạy thêm vòng (bảng "Ghi chú vòng 35").
  - Ngày 15/12/2026 Linh chọn đổi cảnh báo trong panel QR thành lưu ý chung, giữ khung vàng (DEC-QRP-19); code ở `dc8d936` và `142b005`. Vòng 36: reviewer A `APPROVE` cho phần ghi này, ba ghi chú không chặn (A-121 đến A-123); AI sửa theo câu reviewer đề xuất, không chạy thêm vòng (bảng "Ghi chú vòng 36").
  - Tiến độ code đọc từ git ngày 14/12/2026: nhánh `feat/qr-device-pairing-20261214` có commit cho QRP-T01 (script spike, chưa chạy), QRP-T02, QRP-T03 (test hợp đồng SQL chưa chạy), QRP-T04, QRP-T05 và QRP-T06. QRP-T05 và QRP-T06 được làm trước khi QRP-T01 thành công và trước khi ca SQL nào của QRP-T03 chạy, khác điều kiện bắt đầu của QRP-T05 và QRP-T06; AI đã báo Linh và phiên code. Phần này chưa được tính đạt. Ngày 15/12/2026 QRP-T01 đạt; điều kiện QRP-T01 của QRP-T05, QRP-T06 đã đủ.
  - Ngày 15/12/2026, vòng AI review code QRP-T14 thứ nhất (candidate `4a06005`) có hai điểm cần Linh quyết định. Linh chọn dòng tiêu đề ảnh "Ghép máy vào quán <tên quán>" (CA-01). Về CA-03, Linh trả lời "ok giữ thiết kế hiện tại, ghi spec CA-01 và CA-03" sau tin AI mời Linh chốt phương án gọn để ghi vào spec; AI hiểu là Linh chấp nhận phương án hai bước (gỡ cờ `VITE_QR_PAIRING` ở QRP-T16, giữ cờ Edge làm phanh khẩn cấp). AI ghi DEC-QRP-17 và sửa proposal, QRP-R3, QRP-R11, usecases, design, TC-QRP-05, TC-QRP-23, traceability, QRP-T07 và QRP-T16. Vòng spec 32 kiểm phần ghi này.
  - Ngày 16/12/2026, vòng AI review code QRP-T14 thứ hai trên candidate `9ff0289`: reviewer A và reviewer B đều `APPROVE`, mọi finding vòng 1 đã đóng, năm ghi chú không chặn (CA-07 đến CA-09, CB-08, CB-09). AI sửa phần code ở `7faa83f` và phần spec trên nhánh docs theo câu reviewer đề xuất, không chạy thêm vòng code. Báo cáo cả hai vòng và bảng xử lý ở mục "Review code QRP-T14".
- Duyệt spec không đồng nghĩa với cho phép áp SQL hay triển khai Edge Function lên staging. Nó cũng không cho phép phát hành demo. Ngày 12/12/2026 Linh giao phạm vi (DEC-QRP-14 mục 11): code cục bộ và QRP-T01 sau khi duyệt spec; áp staging và triển khai Preview sau khi vòng code đạt; trước bước ghi đầu tiên lên staging, AI hỏi lại Linh và phải được Linh đồng ý (DEC-QRP-15). Phát hành lên domain chính là QRP-T16 và cần Linh giao riêng.

**Linh đã xác nhận ngày 12/12/2026.** Năm điểm AI cụ thể hóa ở cuối DEC-QRP-14. Linh hỏi năm điểm này có cần Linh quyết định không; AI giải thích lại từng điểm kèm khuyến nghị đồng ý, và Linh trả lời "Đồng ý cả 5":
- Edge Function tạo phiên, kiểm lại quán bằng RPC `pairing_confirm_session` rồi mới trả phiên; điện thoại gọi `setSession`. Lý do: định nghĩa quán đang đổi Store Key ở DEC-QRP-11 mục 11.7 chỉ đủ khi phiên không thể được tạo sau bước kiểm.
- Bấm "Quay lại" hoặc "Chưa có quán? Tạo quán mới" khi lượt ghép chưa xong thì app gỡ ngay phiên mà trang đó đã ghi, không cho trang ghi tiếp hay phát sự kiện phiên sang tab khác, che giao diện bằng lớp có nút "Tải lại", rồi tải lại trang, không hỏi. Phiên do tab khác ghép được giữ. Rủi ro còn lại: lần làm mới phiên của tab khác đang chạy đúng lúc bấm bị bỏ, và tab kia có thể phải ghép lại. Câu mạng chậm và nút "Tải lại ứng dụng" sau 30 giây bị bỏ.
- Change giới hạn PIN thuộc nhóm G10, đứng sau change QR.
- Thứ tự kiểm: AI chạy ca tự động trước; các thành viên khác kiểm tay trên máy thật sau khi bản đã triển khai; bước cần secret hoặc token thật do Linh làm.
- Phạm vi rủi ro được chấp nhận ở DEC-QRP-13 do AI ghi theo phương án (b), vì Linh không nêu phạm vi: từ QRP-T15 trên bản Preview và từ QRP-T16 trên domain chính, cho mọi quán dùng database staging, gồm cả PIN chủ quán.

**Linh duyệt bộ spec ngày 14/12/2026.** Linh hỏi còn phần nào cần Linh quyết định. AI liệt kê các việc còn chờ, trong đó có duyệt bộ spec ở QRP-T00, và nêu rằng duyệt nghĩa là chấp nhận cả các phần AI đề xuất chưa có câu hỏi riêng. Linh trả lời "Duyệt, giao code". Bộ được duyệt là candidate vòng 27, ở commit `438099c`. Ghi ở DEC-QRP-15 và QRP-T00, kèm một câu AI viết lệch với DEC-QRP-14 mục 11 về việc áp staging.

**Việc chờ Linh.**
- **Merge PR code QR vào `main` (DEC-QRP-21):** xong. AI mở [PR #89](https://github.com/nguyentronglinh045/pos-cafe/pull/89) ngày 16/12/2026 sau vòng spec 40; Linh merge cùng ngày, commit `a7844fe`. POS light CI dạng push trên `a7844fe` đạt (lần chạy 49715379516). Bản demo vẫn tắt QR.
- **QRP-T16:** đã phát hành ngày 16/12/2026. Nhóm chạy TC-QRP-29 và TC-QRP-19 theo phiếu test, Linh gửi kết quả để AI ghi biên bản; quán 53 ghép bằng Store Key mới.
- **Luồng đổi Store Key trên staging đang tắt** (thiếu secret TTL, có từ trước; ghi chú E-09). TC-QRP-09 (d) cần luồng này; AI hỏi Linh trước ca đó.
- **Đăng xuất Supabase CLI** (`npx supabase@3.6.0 logout`) khi xong các bước Edge của QRP-T15.
- **Dọn sau spike QRP-T01:** nếu muốn, xóa truy vấn "Untitled query" mà Supabase tự lưu trong mục PRIVATE của SQL Editor staging, và đóng tab SQL Editor còn mở trong Chrome. Truy vấn này không đổi dữ liệu.
- **Push nhánh `docs-qr-device-pairing-20261206` và mở PR vào `docs`:** Linh đồng ý ngày 15/12/2026 (DEC-QRP-18); AI push và mở PR, Linh merge sau khi đọc.
- **PostgreSQL thật cho ba ca cần nhiều kết nối:** xong ngày 15/12/2026. Smart App Control chặn PostgreSQL cục bộ, Linh chọn chạy trên CI; workflow `qr-pairing-sql.yml` chạy 18/18 đạt trên PostgreSQL 16.15, gồm TC-QRP-07 (b), TC-QRP-09 (f1), (f2) (DEC-QRP-18, lần chạy 49541847696). Thư mục `D:/Workspace/postgresql-16` không còn cần cho task; Linh gỡ khi muốn.
- **Spike QRP-T01 và phần làm trước:** xong ngày 15/12/2026, đạt, trên quán thử 53. Cách chia việc theo DEC-QRP-20: Linh nhập khóa, AI chạy lệnh, câu SQL chỉ đọc và đọc Dashboard qua Claude in Chrome. Xem [biên bản spike](qr-device-pairing-2026-12-06/spike-qrp-t01.md). Câu hỏi ngày 14/12/2026 về việc làm phần Supabase trước khi spike chạy không còn cần trả lời.
- **Change `add-employee-pin-attempt-limit`:** làm sau change QR, có mục trong `docs/roadmap.md`. Chín câu hỏi trong proposal của change đó trả lời khi giao làm. Rủi ro trong khoảng chờ đã ghi ở DEC-QRP-13. (Cập nhật 22/12/2026: đã triển khai, nghiệm thu và archive.)
- **Q-QRP-01** chỉ hỏi nếu QRP-T01 thất bại.

**Bước tiếp theo.**
1. Cổng review spec QRP-T14 đạt lại ở vòng 27; vòng spec cho DEC-QRP-17 (vòng 32, 33) `APPROVE`; vòng spec cho DEC-QRP-18 (vòng 34, 35) `APPROVE`; vòng spec cho DEC-QRP-19 (vòng 36) `APPROVE`; vòng spec cho biên bản spike và DEC-QRP-20 (vòng 37 `CHANGES_REQUESTED`, vòng 38 `APPROVE`). AI đề xuất bước này không chặn vòng code QRP-T14, vì trước QRP-T16 app không phải đổi theo DEC-QRP-17 ngoài dòng tiêu đề ảnh đã làm; test cần thêm trường hợp "Chưa có quán? Tạo quán mới" cho TC-QRP-23 (f).
1a. Spike QRP-T01 xong ngày 15/12/2026, đạt (DEC-QRP-20); vòng spec 37 kiểm biên bản.
2. Linh duyệt bộ spec ở QRP-T00 ngày 14/12/2026.
3. Code cục bộ theo thứ tự trong tasks.md, cùng QRP-T01.
4. Vòng code QRP-T14 đạt ngày 16/12/2026 trên candidate `9ff0289`. `7faa83f` sửa năm ghi chú không chặn theo câu reviewer đề xuất, không review lại. CI trên `7faa83f`: "QR pairing SQL contracts" đạt; "POS light CI" lỗi ở phase `ui-tools` cả hai lần chạy. Chạy lại "POS light CI" trên `9ff0289` (lần đầu đạt) cũng lỗi cùng phase, còn `main@6f17840` chạy lại thì đạt. Theo lựa chọn của Linh ngày 16/12/2026 ("Thêm log chẩn đoán"), AI thêm một workflow tạm chạy riêng các test `ui-tools` trên Linux với reporter in tên test (`ece5880`): 103/103 đạt, và "POS light CI" trên `ece5880` đạt đủ 18 phase. Mốc giờ các lần lỗi (17:22Z, 02:03Z, 02:16Z) và lần đạt (02:3xZ, 03:18Z) cho thấy không theo khung giờ; AI kết luận đây là lỗi chập chờn trong pipeline đầy đủ, chưa tìm được test cụ thể vì runner giữ kín log TAP. AI gỡ workflow tạm ở `df6b50a`; CI trên `df6b50a` đạt cả "POS light CI" và "QR pairing SQL contracts". Nếu lỗi lặp lại thì cần thêm chẩn đoán bên trong `scripts/project-ci.mjs` (file tin cậy), việc này hỏi Linh trước. Ngày 16/12/2026, khi chuẩn bị QRP-T15, AI thấy workflow Preview chỉ chạy từ `main`; Linh chọn đưa code QR vào `main` trước (DEC-QRP-21). Bước kế: Linh merge PR code; QRP-T15 trên staging và Preview, chỉ sau khi AI hỏi lại và Linh đồng ý trước bước ghi đầu tiên (DEC-QRP-15).
4a. QRP-T15 bước 1: Linh đồng ý ngày 16/12/2026; AI rà file, kiểm tiền đề trên staging, cho một subagent review độc lập (`SAFE TO APPLY`, [báo cáo](qr-device-pairing-2026-12-06/review-sql-qrp-t15.md)), áp `store-pairing-code.sql` và hậu kiểm đạt. Xem [biên bản QRP-T15](qr-device-pairing-2026-12-06/qrp-t15-staging.md). 4b. QRP-T15 bước 2: Linh đồng ý và tự chạy lệnh deploy ngày 16/12/2026; subagent review `SAFE TO DEPLOY` ([báo cáo](qr-device-pairing-2026-12-06/review-edge-qrp-t15.md)); 18 probe trước và sau chỉ khác P8 như mong đợi; file trên Dashboard khớp `a7844fe`.
Ghi chú B-07: comment trong file SQL và `scripts/project-preview.README.md` ghi "ba hàm", thực tế năm hàm; đã sửa trong PR #90 (QRP-T16).
5. QRP-T16: Linh giao ngày 16/12/2026. PR #90 gỡ cờ `VITE_QR_PAIRING` và mở cổng demo; Linh merge (`b895844`); AI chạy workflow phát hành, Linh duyệt `production` (DEC-QRP-23). Còn TC-QRP-29 và TC-QRP-19 trên máy thật theo [phiếu test](qr-device-pairing-2026-12-06/qrp-t16-production.md).
6. Sau change QR: change giới hạn thử sai PIN. (Cập nhật 22/12/2026: đã triển khai, nghiệm thu và archive.)

## Xử lý review

Ngày 15/12/2026, theo yêu cầu của Linh, AI gộp lịch sử nhánh `docs-qr-device-pairing-20261206` thành ba commit trước khi merge. Các mã commit của nhánh này nhắc trong hồ sơ, báo cáo review và spec (ví dụ `ada0307`, `30dc428`, `4296a2f`, `e777c49`) thuộc lịch sử cũ, lưu ở tag `archive/docs-qr-device-pairing-20261206`; nội dung các file không đổi khi gộp. Ngày 16/12/2026, cũng theo yêu cầu của Linh, AI gộp lần hai các commit từ `4353f22` đến `d6bf399` thành các commit theo nội dung trước khi merge PR #88. Mã commit cũ của lần này (ví dụ `5fe79e8`, `83523ff`, `188ade6`, `805b112`, và các commit biên bản QRP-T15, QRP-T16 nhắc trong nhật ký) lưu ở tag `archive/docs-qr-device-pairing-20261216`.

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
- Vòng 10: [reviewer A](qr-device-pairing-2026-12-06/review-r10-a.md), [reviewer B](qr-device-pairing-2026-12-06/review-r10-b.md). Kiểm phần sửa theo bảng "Rà trường hợp biên ngày 08/12/2026" và tự tìm thêm trường hợp biên trên toàn bộ spec. Candidate là manifest SHA-256 của hai mươi bảy file, ghi trong hai báo cáo.
- Vòng 11: [reviewer A](qr-device-pairing-2026-12-06/review-r11-a.md), [reviewer B](qr-device-pairing-2026-12-06/review-r11-b.md). Chỉ kiểm phần sửa theo bảng "Finding vòng 10". Candidate là manifest SHA-256 của hai mươi chín file, ghi trong hai báo cáo. Lượt của reviewer B bị ngắt do giới hạn sử dụng và chạy tiếp trên cùng candidate.
- Vòng 12: [reviewer A](qr-device-pairing-2026-12-06/review-r12-a.md), [reviewer B](qr-device-pairing-2026-12-06/review-r12-b.md). Chỉ kiểm phần sửa theo bảng "Finding vòng 11". Candidate là manifest SHA-256 của ba mươi mốt file, ghi trong hai báo cáo.
- Vòng 13: [reviewer A](qr-device-pairing-2026-12-06/review-r13-a.md), [reviewer B](qr-device-pairing-2026-12-06/review-r13-b.md). Chỉ kiểm phần sửa theo bảng "Finding vòng 12". Candidate là manifest SHA-256 của ba mươi ba file, ghi trong hai báo cáo. Cả hai lượt bị ngắt do giới hạn sử dụng và chạy tiếp trên cùng candidate.
- Vòng 14: [reviewer A](qr-device-pairing-2026-12-06/review-r14-a.md), [reviewer B](qr-device-pairing-2026-12-06/review-r14-b.md). Chỉ kiểm phần sửa theo bảng "Finding vòng 13". Candidate là manifest SHA-256 của ba mươi lăm file, ghi trong hai báo cáo.
- Vòng 15: [reviewer A](qr-device-pairing-2026-12-06/review-r15-a.md), [reviewer B](qr-device-pairing-2026-12-06/review-r15-b.md). Chỉ kiểm phần sửa theo bảng "Finding vòng 14". Candidate là manifest SHA-256 của ba mươi bảy file, ghi trong hai báo cáo.
- Vòng 16: [reviewer A](qr-device-pairing-2026-12-06/review-r16-a.md), [reviewer B](qr-device-pairing-2026-12-06/review-r16-b.md). Chỉ kiểm phần sửa theo bảng "Finding vòng 15". Candidate là manifest SHA-256 của ba mươi chín file, ghi trong hai báo cáo.
- Vòng 17: [reviewer A](qr-device-pairing-2026-12-06/review-r17-a.md), [reviewer B](qr-device-pairing-2026-12-06/review-r17-b.md). Chỉ kiểm phần sửa theo bảng "Finding vòng 16". Candidate là manifest SHA-256 của bốn mươi mốt file, ghi trong hai báo cáo.
- Vòng 18: [reviewer A](qr-device-pairing-2026-12-06/review-r18-a.md), [reviewer B](qr-device-pairing-2026-12-06/review-r18-b.md). Chỉ kiểm phần sửa theo bảng "Finding vòng 17". Candidate là manifest SHA-256 của bốn mươi ba file, ghi trong hai báo cáo.
- Vòng 19: [reviewer A](qr-device-pairing-2026-12-06/review-r19-a.md), [reviewer B](qr-device-pairing-2026-12-06/review-r19-b.md). Chỉ kiểm phần sửa theo bảng "Finding vòng 18". Candidate là manifest SHA-256 của bốn mươi lăm file, ghi trong hai báo cáo.
- Vòng 20: [reviewer A](qr-device-pairing-2026-12-06/review-r20-a.md), [reviewer B](qr-device-pairing-2026-12-06/review-r20-b.md). Chỉ kiểm phần sửa theo bảng "Finding vòng 19". Candidate là manifest SHA-256 của bốn mươi bảy file, ghi trong hai báo cáo.
- Vòng 21: [reviewer A](qr-device-pairing-2026-12-06/review-r21-a.md), [reviewer B](qr-device-pairing-2026-12-06/review-r21-b.md). Kiểm toàn bộ phần sửa theo bảng "Thay đổi vòng 21". Candidate là manifest SHA-256 của năm mươi file, ghi trong hai báo cáo. Cả hai lượt review bị ngắt vì giới hạn sử dụng, rồi chạy tiếp trên cùng candidate.
- Vòng 22: [reviewer A](qr-device-pairing-2026-12-06/review-r22-a.md), [reviewer B](qr-device-pairing-2026-12-06/review-r22-b.md). Chỉ kiểm phần sửa theo bảng "Finding vòng 21". Candidate là manifest SHA-256 của năm mươi hai file, ghi trong hai báo cáo.
- Vòng 23: [reviewer A](qr-device-pairing-2026-12-06/review-r23-a.md), [reviewer B](qr-device-pairing-2026-12-06/review-r23-b.md). Chỉ kiểm phần sửa theo bảng "Finding vòng 22". Candidate là manifest SHA-256 của năm mươi bốn file, ghi trong hai báo cáo.
- Vòng 24: [reviewer A](qr-device-pairing-2026-12-06/review-r24-a.md), [reviewer B](qr-device-pairing-2026-12-06/review-r24-b.md). Chỉ kiểm phần sửa theo bảng "Finding vòng 23". Candidate là manifest SHA-256 của năm mươi sáu file, ghi trong hai báo cáo.
- Vòng 25: [reviewer A](qr-device-pairing-2026-12-06/review-r25-a.md), [reviewer B](qr-device-pairing-2026-12-06/review-r25-b.md). Kiểm phần sửa ba ghi chú vòng 24 và phần ghi xác nhận năm điểm. Candidate là manifest SHA-256 của năm mươi sáu file, ghi trong hai báo cáo.
- Vòng 26: [reviewer A](qr-device-pairing-2026-12-06/review-r26-a.md), [reviewer B](qr-device-pairing-2026-12-06/review-r26-b.md). Chỉ kiểm phần sửa theo bảng "Finding vòng 25". Candidate là manifest SHA-256 của năm mươi tám file, ghi trong hai báo cáo.
- Vòng 27: [reviewer A](qr-device-pairing-2026-12-06/review-r27-a.md), [reviewer B](qr-device-pairing-2026-12-06/review-r27-b.md). Chỉ kiểm phần sửa theo bảng "Finding vòng 26". Candidate là manifest SHA-256 của sáu mươi file, ghi trong hai báo cáo.
- Vòng 28: [reviewer A](qr-device-pairing-2026-12-06/review-r28-a.md). Chỉ kiểm phần ghi việc Linh duyệt bộ spec. Candidate là manifest SHA-256 của sáu mươi ba file, ghi trong báo cáo.
- Vòng 29: [reviewer A](qr-device-pairing-2026-12-06/review-r29-a.md). Chỉ kiểm phần sửa theo bảng "Finding vòng 28". Candidate là manifest SHA-256 của sáu mươi tư file, ghi trong báo cáo.
- Vòng 30: [reviewer A](qr-device-pairing-2026-12-06/review-r30-a.md). Chỉ kiểm phần ghi quyết định PGlite. Candidate là manifest SHA-256 của sáu mươi lăm file, ghi trong báo cáo.
- Vòng 31: [reviewer A](qr-device-pairing-2026-12-06/review-r31-a.md). Chỉ kiểm phần sửa theo bảng "Finding vòng 30". Candidate là manifest SHA-256 của sáu mươi sáu file, ghi trong báo cáo.
- Vòng 32: [reviewer A](qr-device-pairing-2026-12-06/review-r32-a.md). Kiểm commit `30dc428` (DEC-QRP-17) so với `1414f24`.
- Vòng 33: [reviewer A](qr-device-pairing-2026-12-06/review-r33-a.md). Chỉ kiểm phần sửa theo bảng "Finding vòng 32", candidate `acd23bd`.
- Vòng 34: [reviewer A](qr-device-pairing-2026-12-06/review-r34-a.md). Kiểm commit `4296a2f` (DEC-QRP-18) so với `fd06112`.
- Vòng 35: [reviewer A](qr-device-pairing-2026-12-06/review-r35-a.md). Chỉ kiểm phần sửa theo bảng "Finding vòng 34", candidate `3a76f87`.
- Vòng 40: [reviewer A](qr-device-pairing-2026-12-06/review-r40-a.md). Kiểm commit cục bộ `50052c1` (DEC-QRP-21) so với `805b112`. Phần sửa theo ghi chú vòng 40 được gộp vào cùng commit trước khi push.
- Vòng 39: [reviewer A](qr-device-pairing-2026-12-06/review-r39-a.md). Kiểm commit cục bộ `f5866bb` (báo cáo review code, sửa spec theo ghi chú vòng code 2) so với `188ade6`. Phần sửa theo ghi chú vòng 39 được gộp vào cùng commit trước khi push.
- Vòng 38: [reviewer A](qr-device-pairing-2026-12-06/review-r38-a.md). Chỉ kiểm phần sửa theo bảng "Finding vòng 37", commit cục bộ `acc3302`. Các commit cục bộ `e26ec7b`, `acc3302` và phần sửa theo ghi chú vòng 38 được gộp thành một commit trước khi push.
- Vòng 37: [reviewer A](qr-device-pairing-2026-12-06/review-r37-a.md). Kiểm commit `e26ec7b` (biên bản spike QRP-T01, DEC-QRP-20) so với `83523ff`, đối chiếu báo cáo thô, ảnh và transcript.
- Vòng 36: [reviewer A](qr-device-pairing-2026-12-06/review-r36-a.md). Kiểm commit `98ee285` (DEC-QRP-19) so với `5fe79e8`, đối chiếu code `dc8d936`. `98ee285` là commit cục bộ; phần sửa theo ghi chú vòng 36 được gộp chung vào commit DEC-QRP-19 trước khi push, nên trên GitHub chỉ có commit đã gộp.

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

### Rà trường hợp biên ngày 08/12/2026

Linh yêu cầu kiểm kỹ lại spec trước khi code để tránh sai sót, trường hợp biên và luồng chết hoặc hiếm gặp. AI rà lại bảy artifact, đối chiếu code tại `main@29852a5`, và sửa các điểm dưới đây. Hai reviewer kiểm ở vòng 10.

| Mục | Trường hợp | Thay đổi | Vị trí | Reviewer xác nhận |
|---|---|---|---|---|
| E-01 | Ghép bằng key và bằng mã chạy chồng nhau: đang ghép bằng key mà mở link mã thì app chạy thêm lượt đổi mã; "Quay lại" và "Tạo quán mới" vẫn bấm được giữa lượt | Một lượt ghép tại một thời điểm cho key, link và ảnh; tắt điều khiển trong lượt | spec R5; UC-03, UC-04; design bảng đối chiếu, bảng điều phối; tasks T07, T11; TC-07 (f) | A, B: đóng ở vòng 10; ghi chú B-41 |
| E-02 | Câu lỗi trên màn ghép mời "thử lại" nhưng không còn gì để thử lại, vì token đã bị xóa | Đổi thành "Chưa ghép được máy lúc này. Hãy quét lại mã QR hoặc nhập lại ảnh mã." | UC-03; design Mã lỗi mới; TC-12 | A, B: đóng ở vòng 10 |
| E-03 | Quét mã ở những giây cuối: lượt đổi mã tới server sau giờ hết hạn và bị báo mã không còn hiệu lực | Làm mới khi mã còn 30 giây; mã cũ dùng được tới hết 300 giây. Thêm mục 11.8, chờ Linh chốt | proposal DEC-QRP-03, DEC-QRP-11; spec R2; UC-01; design Panel; tasks T00, T09; TC-03, TC-18 | A, B: đóng ở vòng 10; ghi chú A-51 |
| E-04 | IP dạng IPv6 ánh xạ IPv4 (`::ffff:a.b.c.d`) bị gom theo /64, nên mọi IPv4 ở dạng này dùng chung một bộ đếm | Đổi về IPv4 trước khi đếm | spec R9; design RPC đổi mã bước 1; proposal 11.4; TC-17 bước 9 | A, B: đóng ở vòng 10 |
| E-05 | Ảnh nhận qua ứng dụng nhắn tin có thể có MIME rỗng hoặc sai nên bị từ chối dù đúng định dạng | Nhận định dạng theo chữ ký đầu file | spec R6; UC-04; design `src/core`, Nhập ảnh; tasks T11; TC-13 (q) | A, B: đóng ở vòng 10 |
| E-06 | Mở link mã khi tab đang ở màn tạo quán mà không phải vừa khôi phục: luồng mã kéo người dùng khỏi lượt tạo quán dở dang. Khi vừa khôi phục: token bị bỏ không báo | Áp cho mọi lúc tab ở màn tạo quán, có thông báo, xét sau bước khôi phục. Sau vòng 10 là dòng 6 của bảng điều phối | spec R5; UC-03, UC-05; design bảng điều phối; tasks T07; TC-14 (h1)–(h4) | B: đóng ở vòng 10. A: còn mở, xem A-46 |
| E-07 | Màn ghép và thông báo mất phiên chỉ nhắc Store Key, nên nhân viên không có key không biết có lối mã QR | Khi bật cờ, hai câu nhắc thêm mã QR | spec R11; design bảng đối chiếu; tasks T07; TC-23 (a), (d) | A, B: đóng ở vòng 10; ghi chú A-48 |
| E-08 | App quét QR hoặc trình duyệt nhúng có thể bỏ phần `#…`; điện thoại chỉ thấy màn chào, không có hướng dẫn | Panel có dòng hướng dẫn giống ảnh; ghi rủi ro; TC-19 ghi hành vi của Zalo | spec R1; UC-01; design Panel, Rủi ro; tasks T08; TC-01, TC-19 | A, B: đóng ở vòng 10; ghi chú A-48, B-39 |
| E-09 | `verifyOtp` thành công nhưng đọc phiên quán lỗi thì máy giữ một phiên chưa được kiểm số quán | Adapter đăng xuất cục bộ rồi báo `PAIRING_UNAVAILABLE` | UC-03; design `src/adapters/supabase`, ánh xạ adapter; tasks T06; TC-12 (h) | A, B: đóng ở vòng 10; ghi chú A-49, B-38 |
| E-10 | Ảnh có nhiều mã QR; ảnh tải ở bản Preview này nhập ở bản Preview khác | Ghi giới hạn; ca trên Preview dùng một URL cho mọi máy | UC-04; design Nhập ảnh, Rủi ro; testplan điều kiện chung | A, B: đóng ở vòng 10 |
| E-11 | Tên quán dài tràn ảnh; số quán từ 10000 trở lên; cài đặt quán chưa tải hoặc múi giờ không hợp lệ; cách làm tròn giờ phút | Tên tối đa 2 dòng; số quán đệm tối thiểu 4 chữ số; chỉ tạo mã khi cài đặt quán đã tải; múi giờ lỗi dùng `Asia/Saigon`; giờ phút bỏ giây | UC-01, UC-02; design Panel, Ảnh PNG; tasks T08, T10; TC-03, TC-05 | A: còn mở, xem A-47. B: đóng, ghi chú B-42 |
| E-12 | Sau khi đổi key, máy khác đang mở panel vẫn hiện mã đã mất hiệu lực tới mốc làm mới | Ghi rủi ro | design Rủi ro | A, B: đóng ở vòng 10 |
| E-13 | Trong lúc tắt nhanh tính năng, panel vẫn hiện mã nhưng điện thoại không ghép được | Ghi lối ghép bằng Store Key | design Rủi ro | A, B: đóng ở vòng 10 |
| E-14 | Proposal giới hạn PIN chưa hỏi việc đặt PIN mới có gỡ chặn không, và phiên đang mở của nhân viên bị chặn | Thêm câu hỏi 8 và 9 kèm khuyến nghị | proposal PIN | A, B: đóng ở vòng 10; ghi chú A-52, B-40 |
| A-45 | Ghi chú vòng 9 | Viết lại danh sách ở DEC-QRP-13: cách tìm và mọi vị trí đã biết, gồm bốn vị trí còn thiếu | proposal DEC-QRP-13 | A, B: đóng ở vòng 10 |

### Finding vòng 10

Reviewer B `APPROVE`, reviewer A `CHANGES_REQUESTED`. AI sửa mọi finding và ghi chú dưới đây, rồi gửi vòng 11 chỉ kiểm phần sửa.

| Finding | Thay đổi hoặc giải trình | Vị trí trong candidate vòng 11 | Reviewer xác nhận |
|---|---|---|---|
| A-46 (chặn) Câu báo ở màn tạo quán gọi nút "Quay lại" mà màn được khôi phục không có; dòng tạo quán đứng trước dòng tạm ngưng và dòng đã ghép, trái UC-05 và QRP-R7 | Câu báo mới không gọi tên nút: "Tab này đang ở màn tạo quán nên chưa dùng được mã QR. Hãy rời màn tạo quán rồi quét lại mã, hoặc mở mã trong tab mới." Dòng tạo quán chuyển xuống dòng 6, sau dòng tạm ngưng và dòng đã ghép, nên chỉ áp cho máy chưa ghép. Design ghi vì sao gợi ý mở mã trong tab mới. TC-14 (h2) rời màn bằng "Trang đầu"; thêm (h3) quán tạm ngưng và (h4) máy đã ghép | spec R5; UC-03; design bảng điều phối; TC-14; traceability R5 | A: đóng ở vòng 11 |
| A-47 (chặn), B-42 Câu "như cách đọc cài đặt quán hiện có" sai, vì mapper chỉ thay giá trị rỗng | Ghi đúng hành vi của mapper. Panel tự kiểm múi giờ bằng `Intl.DateTimeFormat`; dùng `Asia/Saigon` khi không hợp lệ là lựa chọn của AI. Thêm ca đơn vị `Mars/Base` ở TC-16 | design Panel; UC-01; TC-16 | A, B: đóng ở vòng 11 |
| A-48 Câu nhắc mã QR trên màn ghép bị cắt; màn chào chưa nhắc mã QR; nhãn "Ghép thiết bị" trong dòng hướng dẫn không khớp nút "Đã có quán" | Dòng hướng dẫn màn ghép xuống dòng khi bật cờ. Câu phụ nút "Đã có quán" nhắc ảnh mã QR. Dòng hướng dẫn đổi thành "… → Đã có quán → Nhập ảnh mã QR". Thông báo chung của `AUTH_REQUIRED` giữ nguyên. TC-23 (d) kiểm đủ câu ở khung 375 × 812 | spec R1, R11; UC-01, UC-02; design bảng đối chiếu, Panel; tasks T07; TC-01, TC-23; traceability R11 | A: đóng phần nội dung ở vòng 11; phần kiểm còn mở, xem A-55 |
| A-49 Đăng xuất ở E-09 làm máy không tới được màn yêu cầu cập nhật | Giữ mã `WRITE_PROTOCOL_UNSUPPORTED` và mở màn cập nhật; thêm TC-12 (h3) | UC-03; design ánh xạ adapter; tasks T06, T07; TC-12; traceability mã lỗi | A: đóng ở vòng 11. Nhánh mất mạng còn mô tả sai, xem B-43 |
| A-50 Chưa có cách xử lý khi tải thư viện đọc ảnh lỗi; lượt ghép có thể treo | Mọi lỗi ở bước tải thư viện, đọc file hay giải mã ảnh kết thúc lượt ghép. Mã mới `PAIRING_IMAGE_READER_UNAVAILABLE` với câu riêng. Thêm TC-13 (r) | spec R6; UC-04; design Client, Nhập ảnh, Mã lỗi mới; tasks T02, T11; traceability | A: đóng ở vòng 11 |
| A-51 Thao tác giữa mốc làm mới và giờ hết hạn bị bỏ qua; luồng ngoại lệ UC-02 còn theo mô hình cũ | Lúc mã hết hạn, máy xét lại thời gian không thao tác; thêm TC-18 (a'''). UC-02 ghi ảnh dùng mã đang hiện lúc bấm nút | spec R2; UC-01, UC-02; design Panel; TC-18; traceability R2 | A: đóng ở vòng 11; ghi chú mới A-56 |
| A-52 Câu 8 proposal PIN cần nói rõ PIN thật sự đổi | Chỉ gỡ chặn khi lối đặt PIN thật sự ghi PIN mới; kết quả `noop` không gỡ | proposal PIN câu 8 | A: đóng ở vòng 11 |
| A-53 TC-23 (d) chưa chạy được trên mock như đang viết | Ghi là test thành phần, gắn `onStoreSessionLost` vào port mock như permissionUi.test.tsx | TC-23 (d) | A: đóng về câu chữ ở vòng 11; xem A-55 |
| A-54 Bước tiếp theo thiếu bước review | Thêm bước 1: cổng QRP-T14 đạt lại | hồ sơ Bước tiếp theo | A: đóng ở vòng 11 |
| B-38 Đăng xuất cục bộ ở E-09 có thể không xóa phiên khi mất mạng | Đăng xuất theo cách của `signOutLocally`; ghi trạng thái khi đăng xuất cũng lỗi và lối ra bằng "Quay lại"; thêm TC-12 (h2) | design ánh xạ adapter; UC-03; TC-12; tasks T06; traceability R5 | B: đóng phần vòng 10 nêu ở vòng 11; nhánh mất mạng còn mô tả sai, xem B-43 |
| B-39 Tiêu chí đạt của TC-19 có thể khóa QRP-T15 và không bắt được lỗi nhập ảnh trên iPhone | Thêm lối quyết định khi chỉ Zalo bỏ phần `#…`; ảnh lưu từ Zalo trên iPhone phải nhập được; `accept` giữ đúng năm kiểu | TC-19; design Nhập ảnh | B: đóng ở vòng 11 |
| B-40 Câu 8 proposal PIN thiếu lối khôi phục chủ quán của người vận hành | Thêm lối vận hành `permission_recover_owner`; ghi cách tính lối tự đổi PIN | proposal PIN câu 8 | B: đóng ở vòng 11 |
| B-41 "Mỗi máy một lượt ghép" thực chất là mỗi tab | Đổi thành mỗi tab; ghi rủi ro nhiều tab cùng ghép | spec R5; UC-03; design Client, Rủi ro; traceability R5 | B: đóng ở vòng 11; ghi chú mới B-45 |

### Finding vòng 11

Reviewer A `APPROVE`, reviewer B `CHANGES_REQUESTED`. AI sửa finding chặn B-43 và các ghi chú dưới đây, rồi gửi vòng 12 chỉ kiểm phần sửa.

| Finding | Thay đổi hoặc giải trình | Vị trí trong candidate vòng 12 | Reviewer xác nhận |
|---|---|---|---|
| B-43 (chặn) Mất mạng ngay sau `verifyOtp` ra màn yêu cầu cập nhật chứ không ra `PAIRING_UNAVAILABLE`, vì `requirePermissionContract` đổi mọi lỗi, kể cả lỗi mạng, thành `WRITE_PROTOCOL_UNSUPPORTED`; TC-12 (h), (h2) không bác bỏ được hiện thực sai | Design và UC-03 ghi đúng hai nhánh: lỗi ở bước kiểm hợp đồng, kể cả lỗi mạng, mở màn yêu cầu cập nhật với lối ra "Tải lại ứng dụng"; lỗi khác báo `PAIRING_UNAVAILABLE`. Ghi giới hạn sẵn có này vào mục Rủi ro; change không sửa `requirePermissionContract`. TC-12 (h) và (h4) dùng `SupabaseAuthRepo` thật với fetch giả lập; (h2) nêu mạng đã có lại lúc làm mới query; thêm (h4) | design ánh xạ adapter, Rủi ro; UC-03; TC-12; tasks T06; traceability R5 | B: đóng ở vòng 12. A: mục ánh xạ đúng; bảng mã lỗi còn sót, xem A-59 |
| B-44 Tab bị ẩn lúc mã hết hạn: luật xét lại lúc hết hạn và luật tab hiện lại cho hai kết quả | Xét lại lúc hết hạn chỉ áp khi tab đang hiển thị; tab bị ẩn thì chỉ ẩn mã và để luật tab hiện lại quyết định. Thêm kịch bản ở R2 và TC-18 (b''') | spec R2; UC-01; design Panel; TC-18; traceability R2 | A, B: đóng ở vòng 12 |
| B-45 Rủi ro nhiều tab thiếu kết quả cả hai tab cùng báo thành công | Ghi kết quả này; diễn đạt lại thành: mỗi lượt chỉ báo thành công khi phiên lúc kiểm đúng số quán, sau đó mọi tab dùng phiên ghép sau cùng | design Rủi ro | A, B: đóng ở vòng 12 |
| A-55 Phép kiểm "không bị cắt" ở TC-23 (d) luôn đạt trên jsdom | TC-23 (d) chỉ kiểm nội dung chữ. Thêm TC-23 (e): E2E mock ở khung 375 × 812 trên server smoke riêng có cờ bật | TC-23; tasks T07; traceability R11 | A: đóng ở vòng 12. B: cần nêu cách chạy, xem B-47 |
| A-56 Xét lại lúc hết hạn có thể tự gọi lại sau lỗi, hoặc gọi chồng khi lời gọi làm mới còn treo | Tối đa một lời gọi tạo mã hoặc làm mới tại một thời điểm; trạng thái lỗi không tự gọi ở mốc nào, chỉ nút "Thử lại". Thêm kịch bản ở R2; TC-18 (d) kiểm cả lúc hết hạn và lúc tab hiện lại; thêm (e) lời gọi treo | spec R2; UC-01; design Panel; TC-18; traceability R2 | A: đóng phần nội dung ở vòng 12, xem A-60, A-61. B: luật mới sinh luồng chết, xem B-46 |
| A-57 Câu báo `PAIRING_IMAGE_READER_UNAVAILABLE` cho phép thử lại mà không tải lại trang | Đổi câu thành "Chưa tải được bộ đọc ảnh. Hãy kiểm tra mạng rồi tải lại trang để thử lại."; design ghi lý do | design Nhập ảnh, Mã lỗi mới; UC-04; TC-13 (r) | A, B: đóng ở vòng 12 |
| A-58 Dòng LandingScreen trong bảng đối chiếu vẫn ghi "Không sửa" | Ghi không sửa điều hướng, còn câu phụ ở dòng 31–32 đổi khi bật cờ | design bảng đối chiếu | A, B: đóng ở vòng 12 |

### Finding vòng 12

Cả hai reviewer `CHANGES_REQUESTED`. AI sửa hai finding chặn, một lỗi cùng loại AI tự phát hiện và các ghi chú dưới đây, rồi gửi vòng 13 chỉ kiểm phần sửa.

| Finding | Thay đổi hoặc giải trình | Vị trí trong candidate vòng 13 | Reviewer xác nhận |
|---|---|---|---|
| A-59 (chặn) Bảng mã lỗi của design vẫn quy lỗi đọc phiên quán sau `verifyOtp`, kể cả lỗi mạng, về `PAIRING_UNAVAILABLE`, trái mục Ánh xạ trong adapter | Bảng mã lỗi ghi lỗi ở bước kiểm hợp đồng, kể cả lỗi mạng, giữ `WRITE_PROTOCOL_UNSUPPORTED`; dòng module adapter dẫn cả hai mục | design Ranh giới, Mã lỗi mới | A, B: đóng ở vòng 13 |
| B-46 (chặn), A-61 Lời gọi tạo mã hoặc làm mới bị treo làm panel trống, không còn nút; "timeout" không có giá trị và không có ca kiểm | Thời gian chờ 20 giây ở adapter cho RPC tạo mã; hết thì xử lý như lỗi, có nút "Thử lại". Câu "Đang tạo mã QR…" khi đang chờ mà chưa có mã. Đóng panel thì bỏ kết quả lời gọi đang chạy. TC-18 (e) đổi sang lời gọi lúc tab hiện lại để thời gian giữ dưới 20 giây; thêm (f), (f'), (g) | spec R2; UC-01; design Ranh giới, Panel; tasks T06, T09; TC-18; traceability R2 | A, B: đóng phần giao diện ở vòng 13; hạn chờ chưa bao bước lấy access token, xem A-64, B-50 |
| E-15 (AI tự phát hiện khi sửa B-46) Yêu cầu đổi mã POST `/api/owner-otp` không có thời gian chờ ở client; treo thì lượt ghép không kết thúc và mọi nút trên màn ghép bị tắt | Thời gian chờ 20 giây, dài hơn timeout 15 giây của cổng; hết thì `PAIRING_UNAVAILABLE`, không tự chạy lại. `verifyOtp` và `getStoreSession` không nhận signal nên ghi rủi ro, giống luồng Store Key hiện có. Thêm TC-12 (i) | design Ranh giới, Rủi ro; UC-03; tasks T06; TC-12; traceability R5 | A: khớp ở vòng 13. B: đóng phần POST; câu so với luồng Store Key sai, xem B-51 |
| A-60 TC-18 (d) không phân biệt được hiện thực bỏ quên điều kiện trạng thái lỗi, vì lúc mã hết hạn tab đang ẩn | Tách (d1) tab hiển thị suốt ca và (d2) ẩn rồi hiện lại tab | TC-18; traceability R2 | A, B: đóng ở vòng 13 |
| A-62 Câu "Sau mọi lỗi … màn ghép vẫn mở" chưa đúng cho lần làm mới query sau đó | Đổi thành "Ngay sau mọi lỗi …" và nêu đường hiện có khi lần làm mới query lỗi | UC-03 | A, B: đóng ở vòng 13 |
| A-63 Giới hạn "mất mạng ra màn yêu cầu cập nhật" chưa có trong việc chờ Linh | Design ghi AI giữ nguyên theo đề xuất của AI review vòng 11, chờ Linh xác nhận; thêm vào QRP-T00, Việc chờ Linh và Bước tiếp theo | design Rủi ro; tasks T00; hồ sơ Việc chờ Linh, Bước tiếp theo | A, B: đóng ở vòng 13 |
| B-47 TC-23 (e) chưa nêu cách tách server smoke riêng | Ghi config Playwright riêng như `playwright.owner-create.config.ts`, `testDir` riêng, chạy tuần tự vì cùng cổng; nhắc cập nhật hash nếu thêm script | TC-23; tasks T07 | A, B: đóng ở vòng 13 |
| B-48 Dòng module adapter còn ghi `signOut({ scope: "local" })` | Đổi thành đăng xuất cục bộ theo cách của `signOutLocally` | design Ranh giới | A, B: đóng ở vòng 13 |
| B-49 Câu `navigator.onLine` chưa đúng cách TanStack Query theo dõi mạng; TC-12 (h4) chưa nêu đặt lại store trong bộ nhớ | Đổi thành sự kiện `offline` và `online` qua `onlineManager`. (h4) đặt lại `useAppStore`, `usePermissionSession`, tạo `QueryClient` mới, giữ nguyên storage | design Ánh xạ trong adapter; TC-12 | A, B: đóng ở vòng 13 |

### Finding vòng 13

Cả hai reviewer `CHANGES_REQUESTED`. AI sửa hai finding chặn và các ghi chú dưới đây, rồi gửi vòng 14 chỉ kiểm phần sửa.

| Finding | Thay đổi hoặc giải trình | Vị trí trong candidate vòng 14 | Reviewer xác nhận |
|---|---|---|---|
| A-64 (chặn), B-50 (chặn) Hạn 20 giây chỉ gắn vào fetch của RPC, không bao bước supabase-js lấy và làm mới access token trước đó; câu "lời gọi làm mới luôn kết thúc trước khi mã cũ hết hạn" sai; TC-18 (f) không bác bỏ được hiện thực sai | Hạn tính cho cả lời gọi `issueCode` bằng `AbortController`, `setTimeout` và `Promise.race` như `createEmailChangePort`; kết quả về muộn bị bỏ. TC-18 (f) thêm biến thể `auth.getSession` treo và trả về muộn | spec R2; design Ranh giới, Panel; tasks T06; TC-18 | A, B: đóng ở vòng 14 |
| B-51 (chặn) Mục Rủi ro ghi sai rằng luồng Store Key hiện có cũng tắt nút trong lúc chờ; thật ra "Quay lại" vẫn bấm được, nên change bỏ mất lối ra khi mạng treo | Sửa câu rủi ro cho đúng code. Thêm mốc 30 giây: lượt ghép chưa có kết quả thì hiện câu mạng chậm và bật lại "Quay lại" để bỏ lượt; kết quả về muộn không hiện thông báo, thành công thì app theo điều hướng hiện có. Đây là lựa chọn của AI, thêm vào việc chờ Linh. Thêm TC-07 (f4) | spec R5; UC-03; design Client, Rủi ro; tasks T00, T07; TC-07; traceability R5; hồ sơ Việc chờ Linh, Bước tiếp theo | A: đóng ở vòng 14. B: đóng câu rủi ro; cách bỏ lượt khi trang vẫn chạy sinh B-55, xem bảng vòng 14 |
| A-65, B-53 Đóng rồi mở lại panel khi lời gọi cũ còn chạy tạo hai lời gọi cùng lúc; TC-18 (g) không bắt được bản dùng lại lời gọi cũ | Đóng panel thì hủy lời gọi qua signal truyền vào `issueCode`; luật là một lời gọi chưa bị hủy tại một thời điểm; mở lại dùng lời gọi mới. Thêm TC-18 (g') | spec R2; UC-01; design Ranh giới, Panel; tasks T06, T09; TC-18; traceability R2 | A, B: đóng ở vòng 14 |
| B-52 Câu "tối đa hai mã của cùng panel còn hiệu lực" không còn đúng khi lời gọi bị hủy đã được server chạy xong | Đổi thành tối đa hai mã được panel hiện hoặc vừa thay; ghi mã của lời gọi bị hủy còn hiệu lực nhưng không ai thấy token | design Panel | A, B: đóng ở vòng 14 |
| B-54 Đồng hồ giả của vitest không điều khiển được `AbortSignal.timeout` | Dùng `AbortController` và `setTimeout` cho cả hai hạn 20 giây; TC-12 (i) và TC-18 (f) kiểm mốc 19 999 ms và 20 000 ms | design Ranh giới; tasks T06; TC-12; TC-18 | A, B: đóng ở vòng 14 |

### Finding vòng 14

Reviewer A `APPROVE`, reviewer B `CHANGES_REQUESTED`. AI sửa finding chặn và các ghi chú dưới đây, rồi gửi vòng 15 chỉ kiểm phần sửa.

| Finding | Thay đổi hoặc giải trình | Vị trí trong candidate vòng 15 | Reviewer xác nhận |
|---|---|---|---|
| B-55 (chặn), A-66, A-67, A-68 Lượt ghép bị bỏ sau 30 giây vẫn chạy nền: có thể đè trạng thái hoặc đăng xuất phiên của lượt sau, tự chạy lại hoặc gửi yêu cầu đổi mã sau khi đã bỏ, kể cả lượt bằng ảnh đang tải bộ đọc mã; thành công muộn khi người dùng đã quay lại màn ghép thì màn không báo gì; lỗi muộn vẫn mở màn yêu cầu cập nhật | Bỏ cách bỏ lượt mà trang vẫn chạy. "Quay lại" tắt suốt lượt; sau 30 giây màn ghép hiện nút "Tải lại ứng dụng" gọi `window.location.reload()` như `CompatibilityUpdateGate`. Tải lại trang dừng lượt phía trình duyệt nên không còn lượt chạy nền. Ghi rủi ro phiên đã ghi trước lúc tải lại. TC-07 (f4) kiểm lượt bằng link, key, ảnh và lượt kết thúc trước khi bấm. Đây là lựa chọn của AI; việc chờ Linh và QRP-T00 đổi theo | spec R5; UC-03, UC-04; design Client, Rủi ro; tasks T00, T07; TC-07; traceability R5; hồ sơ Việc chờ Linh | A, B: đóng ở vòng 15. A: câu "giữ nguyên" ở spec R4 và proposal chưa sửa theo, xem A-69. B: ca kiểm chưa bắt bản không ẩn nút hoặc không tải lại trang, xem B-56 |
| Ghi chú của A và B: dòng ghi chú điều phối trong hai báo cáo vòng 13 ghi ngày 08/12/2026, còn lượt review kết thúc ngày 09/12/2026 | Sửa ngày trong dòng ghi chú điều phối | review-r13-a.md, review-r13-b.md | A, B: đóng ở vòng 15 |

### Finding vòng 15

Cả hai reviewer `CHANGES_REQUESTED`. AI sửa hai finding chặn và các ghi chú dưới đây, rồi gửi vòng 16 chỉ kiểm phần sửa.

| Finding | Thay đổi hoặc giải trình | Vị trí trong candidate vòng 16 | Reviewer xác nhận |
|---|---|---|---|
| A-69 (chặn) Spec R4 và proposal vẫn ghi luồng nhập Store Key giữ nguyên, trong khi R5, design và QRP-T00 đổi cách màn ghép cư xử trong lượt ghép bằng key | R4 chỉ giữ nguyên định dạng key, cách kiểm key và Store Key của quán, và dẫn sang QRP-R5 cho lượt ghép bằng key. Proposal ghi rõ hai điểm đổi: tắt "Quay lại" và "Chưa có quán? Tạo quán mới" trong lượt, nút tải lại sau 30 giây, chờ Linh ở QRP-T00. QRP-T00 và việc chờ Linh nêu cả hai nút | spec R4; proposal Impact; tasks T00; hồ sơ Việc chờ Linh | A: phần spec R4 đóng ở vòng 16; proposal còn thiếu ô Store Key, xem bảng vòng 16. B: như A, xem B-58 |
| B-56 (chặn) TC-07 (f4) không bắt được bản không ẩn nút khi lượt lỗi sau 30 giây, hay bản chỉ đổi màn về màn chào mà không tải lại trang | Thêm (f4-e): lượt lỗi lúc 31 giây thì nút và câu mạng chậm biến mất, câu lỗi hiện, các điều khiển bật lại. (f4-a), (f4-b), (f4-c) xác nhận tải lại bằng biến đánh dấu trên `window` và sự kiện `load`; (f4-a) cho mock trả thành công lúc 40 giây và kiểm lúc 41 giây app vẫn ở màn chào | TC-07 | A, B: đóng ở vòng 16. B: ca kiểm ẩn nút chỉ phủ lượt bằng link, xem B-59 |
| A-70 Bấm "Tải lại ứng dụng" khi mạng vẫn treo đưa người dùng ra trang lỗi của trình duyệt | Câu báo đổi thành "Mạng đang chậm. Bạn có thể đợi thêm, hoặc kiểm tra mạng rồi tải lại ứng dụng để thử lại."; ghi rủi ro ở design. Không thêm ca kiểm tự động | spec R5; UC-03; design Client, Rủi ro; tasks T07; TC-07 | A, B: đóng ở vòng 16 |
| B-57 UC-03 nói trang mới luôn vào màn nhập PIN khi phiên đã được ghi, trong khi app có thể mở màn tạo quán dở dang, màn tạm ngưng hoặc màn yêu cầu cập nhật | Sửa thành "đi theo điều hướng hiện có, thường là màn nhập PIN", giống design | UC-03 | A, B: đóng ở vòng 16 |

### Finding vòng 16

Cả hai reviewer `CHANGES_REQUESTED`. AI sửa finding chặn và các ghi chú dưới đây, rồi gửi vòng 17 chỉ kiểm phần sửa.

| Finding | Thay đổi hoặc giải trình | Vị trí trong candidate vòng 17 | Reviewer xác nhận |
|---|---|---|---|
| A-69 (còn mở, chặn), B-58 (chặn) Proposal và câu tóm tắt ở spec R4 bỏ sót việc tắt ô Store Key trong lượt ghép bằng key; hiện nay ô này chỉ tắt khi `rePairingStore` | Proposal, câu tóm tắt ở R4, QRP-T00 và việc chờ Linh thêm ô Store Key vào danh sách thay đổi của luồng key | spec R4; proposal Impact; tasks T00; hồ sơ Việc chờ Linh | A, B: đóng ở vòng 17 |
| B-59 TC-07 chỉ kiểm việc ẩn nút khi lượt bằng link lỗi; lượt bằng key và lượt bằng ảnh lỗi sau 30 giây chưa có ca | Thêm (f4-f) lượt key lỗi và (f4-g) lượt ảnh lỗi lúc 31 giây, cùng kỳ vọng như (f4-e). T07 ghi câu mạng chậm và nút suy ra từ trạng thái lượt dùng chung cho key, link và ảnh | tasks T07; TC-07 | A, B: đóng ở vòng 17. A: chỗ hiện câu lỗi của (f4-f) đọc được hai cách, xem A-71, B-62 |
| B-60 Chưa ghi cách test E2E giữ, trả kết quả và đếm lời gọi của mock trong bộ nhớ, nhất là qua lần tải lại trang | QRP-T04 thêm điểm điều khiển chỉ dành cho test ở chế độ mock: kế hoạch giữ hoặc trả kết quả theo giờ giả và nhật ký lời gọi, nạp lại bằng `page.addInitScript` sau mỗi lần tải; design ghi ở dòng mock | design Ranh giới; tasks T04 | A, B: đóng ở vòng 17. B: nên ghi điều kiện bật và nội dung nhật ký, xem B-61 |

### Finding vòng 17

Cả hai reviewer `APPROVE`. AI sửa các ghi chú không chặn dưới đây, rồi gửi vòng 18 để xác nhận.

| Finding | Thay đổi hoặc giải trình | Vị trí trong candidate vòng 18 | Reviewer xác nhận |
|---|---|---|---|
| A-71, B-62 (f4-f) chưa nêu lỗi mock trả về, và câu "như (f4-e)" có thể làm người viết test tìm câu lỗi của lượt key trong `pairing-status` | (f4-f) nêu lỗi mock báo; câu giải thích viết ở vòng này gán sai lỗi cho trường hợp key sai, đã sửa theo góp ý vòng 18, trong candidate vòng 19, xem A-73, B-63; câu lỗi hiện ở helperText của ô "Store Key" như hiện nay, `pairing-status` chỉ cần không còn câu mạng chậm | TC-07 | A, B: đóng ở vòng 18; câu giải thích về adapter Supabase sai, xem A-73, B-63 |
| A-72 Lỗi bộ đọc ảnh bảo người dùng tải lại trang đúng lúc nút "Tải lại ứng dụng" ẩn đi | Giữ hành vi, ghi giới hạn ở design: lỗi này kết thúc lượt nên nút ẩn hoặc chưa từng hiện, người dùng tải lại bằng nút của trình duyệt; luồng hiếm gặp | design mục nhập ảnh | A, B: đóng ở vòng 18. A: chưa ghi người chọn, xem A-74 |
| B-61 Điểm điều khiển mock chưa ghi điều kiện bật, nên có thể có trên bản Preview chế độ mock; nhật ký chưa ghi nội dung, trong khi TC-07 (e), (f3) cần biết yêu cầu mang token nào | QRP-T04 ghi điểm này chỉ bật khi `import.meta.env.DEV` và chế độ mock như `ownerCreateFixture`; nhật ký ghi tên hàm và số thứ tự token trong kế hoạch test, không ghi token thô. Design ghi theo | design Ranh giới; tasks T04 | A, B: đóng ở vòng 18 |

### Finding vòng 18

Cả hai reviewer `CHANGES_REQUESTED` vì cùng một câu giải thích sai về code. AI sửa các mục dưới đây, rồi gửi vòng 19 để xác nhận.

| Finding | Thay đổi hoặc giải trình | Vị trí trong candidate vòng 19 | Reviewer xác nhận |
|---|---|---|---|
| A-73 (chặn), B-63 (chặn) TC-07 (f4-f) gọi "Store Key không đúng." là lỗi của adapter Supabase khi key sai và dẫn authRepo.ts dòng 34; thật ra key sai dừng ở dòng 27–28 với câu "Phiên cửa hàng không hợp lệ.", còn dòng 34 là nhánh phiên lệch số quán | Mock của (f4-f) báo `AppError("AUTH_REQUIRED", "Phiên cửa hàng không hợp lệ.")`, dẫn authRepo.ts dòng 28 và errors.ts dòng 8, 59; candidate vòng 19 ghi nhầm dòng 27, sửa theo A-75, B-64. Kỳ vọng của ca không đổi. Ô tương ứng ở bảng vòng 17 ghi rõ câu cũ sai | TC-07; hồ sơ bảng Finding vòng 17 | A, B: đóng ở vòng 19; số dòng dẫn lệch một dòng, xem A-75, B-64 |
| A-74 Giới hạn mới về lỗi bộ đọc ảnh chưa ghi ai chọn | Ghi đây là lựa chọn của AI ngày 09/12/2026 khi xử lý góp ý của AI review vòng 17 | design mục nhập ảnh | A, B: đóng ở vòng 19 |

### Finding vòng 19

Cả hai reviewer `APPROVE`. AI sửa các ghi chú không chặn dưới đây, rồi gửi vòng 20 để xác nhận.

| Finding | Thay đổi hoặc giải trình | Vị trí trong candidate vòng 20 | Reviewer xác nhận |
|---|---|---|---|
| A-75, B-64 Link tới `throwIfError` ở TC-07 (f4-f) trỏ authRepo.ts dòng 27; tại `29852a5` lệnh này ở dòng 28 vì file bắt đầu bằng một dòng trống | Đổi link thành dòng 28 ở testplan và ở ô tương ứng của bảng vòng 18 | TC-07; hồ sơ bảng Finding vòng 18 | A, B: đóng ở vòng 20 |
| A-76 Hồ sơ ghi "đã sửa ở vòng 18" trong khi bản sửa nằm ở candidate vòng 19, và ghi cả hai reviewer giữ APPROVE trong khi chỉ reviewer B nói vậy | Sửa hai câu: ô ở bảng vòng 17 ghi "theo góp ý vòng 18, trong candidate vòng 19"; tóm tắt vòng 18 ghi đúng lời từng reviewer | hồ sơ Trạng thái, bảng Finding vòng 17 | A, B: đóng ở vòng 20 |

### Thay đổi vòng 21

Theo mười hai câu Linh trả lời ngày 12/12/2026 (DEC-QRP-14). Số ở cột đầu là số câu trong chat.

| Câu | Thay đổi | Vị trí trong candidate vòng 21 |
|---|---|---|
| 1. Thông số 11.1 đến 11.5, ngưỡng theo IP | Ghi Linh chấp nhận và trích lời Linh về trường hợp chặn nhầm. Bỏ câu "cần điều chỉnh nếu đo thấy chặn nhầm" | proposal DEC-QRP-11 mục 11.4; design Rủi ro |
| 2. Mục 11.6 | Ghi Linh chấp nhận | proposal DEC-QRP-11 |
| 3. Mục 11.7 | Định nghĩa quán đang đổi Store Key: có dòng `pending` trong `private.store_key_rotations`, đọc trong lúc giữ khóa dòng quán, là khóa mà mọi bước chuyển của lượt đổi key cũng lấy. Sửa lỗi khe giữa đổi mã và cấp phiên: Edge Function đổi magic link lấy phiên bằng client riêng, kiểm lại bằng RPC mới `pairing_confirm_session`, thu hồi phiên khi không đạt; điện thoại gọi `setSession`; cổng chuyển cặp token thay cho `tokenHash`. Thêm rủi ro phiên không ai giữ và giới hạn verify của Auth | proposal What Changes, Impact, DEC-QRP-10, mục 11.7, Phụ thuộc; spec R1, R5, R8; design Đối chiếu, Ranh giới, Dữ liệu và SQL, Edge Function, Cổng, Client, Mã lỗi, Phương án, Rủi ro; UC-03; TC-07 (c), (d), TC-09 (e), (f), TC-12, TC-25, TC-27; traceability; tasks T01, T03, T05, T06 |
| 4. Mục 11.8 | Bỏ làm mới sớm. Mã đang hiện giữ tới giờ hết hạn rồi mới lấy mã mới. Viết lại R2, quy tắc làm mới ở design, TC-03 và TC-18 trên mốc 300 giây; thêm ca quét mã ở những giây cuối | proposal DEC-QRP-03, mục 11.8; spec R2; design Client, Rủi ro; UC-01; TC-03, TC-08, TC-18; traceability; tasks T09 |
| 5. Ba lựa chọn nhỏ | Ghi Linh đồng ý thời gian chờ 20 giây, múi giờ dự phòng `Asia/Saigon` và việc dùng nút tải lại của trình duyệt khi không tải được bộ đọc ảnh | design Ranh giới, Client; UC-01 |
| 6. Luồng Store Key trong lượt ghép | Giữ các nút như hiện nay; chỉ tắt "Ghép thiết bị" và "Nhập ảnh mã QR", Enter không mở lượt mới. Bấm "Quay lại" hoặc "Tạo quán mới" khi lượt chưa xong thì ghi dấu bỏ lượt và tải lại trang; trang mới gỡ phiên của lượt cũ trước khi đọc phiên quán. Bỏ câu mạng chậm và nút tải lại sau 30 giây | proposal What Changes; spec R4, R5; design Đối chiếu, Client, Rủi ro; UC-03, UC-04; TC-07 (f2), (f4), (f5), TC-12 (h4), TC-13 (r); traceability; tasks T04, T06, T07 |
| 7. Lỗi mạng ở bước kiểm hợp đồng | Ghi Linh đồng ý giữ | design Rủi ro |
| 8. "Test ổn" | Ghi Linh xác nhận. Bỏ điều kiện 2 về giới hạn PIN vì câu 9 | proposal DEC-QRP-12 |
| 9. Thứ tự so với change giới hạn PIN | Ghi phương án (b): làm QR trước, chấp nhận rủi ro bằng văn bản, kèm phạm vi rủi ro, hệ quả và cách không quên. Bỏ điều kiện PIN ở QRP-T15, QRP-T16 và TC-29 (c) | proposal DEC-QRP-03, DEC-QRP-12, DEC-QRP-13, What Changes, Impact, Phụ thuộc; spec R11; design Rủi ro; testplan điều kiện chung, TC-29; traceability R11; tasks T15, T16; proposal change giới hạn PIN |
| 10. Vị trí change giới hạn PIN | Xếp vào nhóm G10, sau change QR | proposal DEC-QRP-13; proposal change giới hạn PIN DEC-PIN-02; `docs/roadmap.md` |
| 11. Phạm vi giao | Ghi phạm vi: code cục bộ và QRP-T01 sau khi duyệt spec; staging và Preview sau khi review code | tasks đầu file, T00, T01, T15 |
| 12. Người kiểm | AI chạy ca tự động trước; các thành viên khác kiểm tay sau khi bản đã triển khai; bước cần secret do Linh | testplan điều kiện chung; tasks T15, T16 |
| Tổng hợp | DEC-QRP-14 ghi nguyên văn mười hai câu trả lời và bốn điểm AI cụ thể hóa chờ Linh xác nhận | proposal DEC-QRP-14, Câu hỏi phải chốt; tasks T00; hồ sơ này |

### Finding vòng 21

Cả hai reviewer `CHANGES_REQUESTED`. AI sửa các mục dưới đây, rồi gửi vòng 22.

| Finding | Thay đổi hoặc giải trình | Vị trí trong candidate vòng 22 | Reviewer xác nhận |
|---|---|---|---|
| A-78 (chặn), B-68 Bước dọn ở trang mới chạy tới khi gỡ được, nên có thể gỡ phiên mà tab khác ghép sau đó, kể cả nhiều phút sau; ảnh hưởng này chưa có trong các điểm chờ Linh xác nhận. Màn đích có thể mở muộn khi người dùng đã sang màn khác | Đổi cách bỏ lượt: gỡ phiên ngay lúc bấm bằng lớp bọc storage của client Supabase, chỉ gỡ phiên có `session_id` khác lúc bắt đầu lượt, rồi coi storage là trống với trang cũ; trang mới không gỡ phiên nào. Màn đích chỉ mở khi app còn ở màn chào. Ghi ảnh hưởng tới tab khác vào điểm 2 của DEC-QRP-14 và mục Rủi ro | proposal What Changes, DEC-QRP-14; spec R5; design Đối chiếu, Ranh giới, Client, Rủi ro; UC-03, UC-04; TC-07 (f4)–(f6); traceability; tasks T00, T04, T06, T07; hồ sơ Việc chờ Linh | A: A-78 đóng ở vòng 22. B: B-68 đóng phần storage và màn đích ở vòng 22; phần sự kiện gửi sang tab khác chuyển sang B-71 |
| B-66 (chặn) Chưa định nghĩa khi bước dọn lỗi trong hàm ghép; hiện thực nuốt lỗi sẽ ghép tiếp rồi bị gỡ ở lần đọc sau | Bỏ bước dọn cần gọi mạng. Gỡ phiên lúc bấm chỉ thao tác trên storage, và hàm ghép không gỡ phiên trước khi ghép | spec R5; design Đối chiếu, Client; tasks T06 | B: đóng ở vòng 22 |
| B-67 Spec ghi không điều kiện rằng máy không vào màn nhập PIN, còn design chấp nhận vào màn nhập PIN khi không ghi được dấu vào sessionStorage | Gỡ phiên không còn phụ thuộc sessionStorage. Không ghi được màn đích thì trang mới ở màn chào | spec R5; design Client, Rủi ro; TC-07 (f4-g) | B: đóng ở vòng 22 |
| B-65 (chặn) Bước kiểm thế hệ key không có ca kiểm bắt được hiện thực truyền null hoặc truyền sai giá trị | RPC kiểm lại trả `PAIRING_CODE_INVALID` khi tham số null. Edge kiểm kiểu của `storeId`, `storeNo`, `keyGeneration` sau bước đổi mã; `keyGeneration` được phép là 0. Thêm TC-09 (e8), TC-07 (g), (h); TC-07 (c) kiểm giá trị truyền cho bước kiểm lại | design RPC kiểm lại, Edge bước 4; TC-07, TC-09; traceability; tasks T03, T05 | B: đóng ở vòng 22 |
| B-69 Bộ đếm verify của Auth dùng chung cho mọi quán; thử lại khi Auth trả 429 làm tốn gấp đôi | Không thử lại khi `verifyOtp` lỗi 429. Ghi rủi ro từ chối dịch vụ chéo quán. Thêm TC-07 (i) | design Edge bước 7, Rủi ro; TC-07 | B: đóng ở vòng 22 |
| B-70 Ba ca kiểm còn lọt hiện thực sai | TC-27 (c) thêm `accessToken` có phần rỗng và có ký tự ngoài base64url. TC-12 (n) ghi `exp` của access token giả. Thêm TC-09 (e9), (g) cho lượt đổi key đã `applied` | TC-09, TC-12, TC-27; traceability; tasks T03 | B: đóng ở vòng 22 |
| A-77 DEC-QRP-13 ghi phạm vi rủi ro như thể Linh đã nêu, trong khi Linh không nêu phạm vi; bảng DEC-QRP-14 chưa ghi điều kiện thứ hai của câu 8 phụ thuộc câu 9 | Ghi rõ AI đặt phạm vi theo phương án (b); thêm điểm 5 "đọc lại phạm vi rủi ro" vào danh sách chờ Linh; thêm vế phụ thuộc câu 9 vào dòng 8 | proposal DEC-QRP-13, DEC-QRP-14, Câu hỏi phải chốt; tasks T00; hồ sơ Việc chờ Linh | A: đóng ở vòng 22 |
| A-79 Hồ sơ tóm tắt câu 6 bỏ ý Linh dặn cần cân nhắc kĩ hơn | Thêm ý này | hồ sơ đầu file | A: đóng ở vòng 22 |

### Finding vòng 22

Reviewer A `APPROVE`, reviewer B `CHANGES_REQUESTED`. AI sửa các mục dưới đây, rồi gửi vòng 23.

| Finding | Thay đổi hoặc giải trình | Vị trí trong candidate vòng 23 | Reviewer xác nhận |
|---|---|---|---|
| B-71 (chặn), A-82 Lớp bọc chặn storage nhưng không chặn BroadcastChannel: phản hồi về muộn của lượt đã bỏ vẫn phát `SIGNED_IN` rồi `SIGNED_OUT`, tab khác mất token nhân viên và bị đưa về màn ghép, trái với R5 và scenario "Tab khác đã ghép từ trước" | `abandonPairingAttempt()` gọi thêm `client.auth.dispose()`, đóng kênh trước khi phản hồi nào được xử lý. Viết lại R5: sau bước gỡ, trang cũ không ghi, không xóa phiên, không phát sự kiện phiên, không gửi yêu cầu mang phiên; kết quả về sau của lượt không hiện thông báo hay chuyển màn; R5 dẫn tới giới hạn ở mục Rủi ro. Scenario đổi thành phản hồi của lượt treo về sau khi bấm. (f5) kiểm kênh nghe nhận 0 tin nhắn và subscriber không được gọi | spec R5; design Client, Rủi ro; proposal DEC-QRP-14 điểm 2; TC-07 (f5); traceability; tasks T06 | A: A-82 đóng ở vòng 23. B: B-71 đóng ở vòng 23 |
| A-80 Lượt treo lâu thì phiên mà tab khác ghép trong lúc đó vẫn bị gỡ | Nhận đề xuất: lớp bọc ghi nhận `session_id` mới mà chính trang ghi; bỏ lượt chỉ gỡ phiên có `session_id` đó. Phiên do tab khác ghép, trước hay trong lúc lượt chạy, được giữ. Thêm scenario "Tab khác ghép trong lúc lượt treo"; (f5-d) đổi mong đợi thành giữ phiên của quán C; thêm (f5-g) cho phiên của lượt đã được tab khác làm mới | spec R5; design Client, Rủi ro; proposal What Changes, DEC-QRP-14 điểm 2; UC-03; TC-07 (f5); traceability; tasks T06; hồ sơ Việc chờ Linh | A: đóng ở vòng 23 |
| B-72 Lần làm mới phiên của tab khác đang chạy đúng lúc bấm bị bỏ, tab kia có thể phải ghép lại | Không theo đề xuất cho ghi khi `session_id` trùng: auth-js 2.108.1 bỏ kết quả làm mới ngay trong commit guard của `_callRefreshToken`, vì lần đọc storage sau khi gọi mạng trả rỗng, nên lệnh ghi không tới lớp bọc. Muốn giữ kết quả thì trang cũ phải đọc thấy phiên của tab khác, và khi đó trang cũ gửi được yêu cầu mang phiên đó, kể cả đăng xuất. Ghi thành giới hạn ở mục Rủi ro; R5 dẫn tới; điểm 2 của DEC-QRP-14 nêu để Linh xác nhận | spec R5; design Rủi ro; proposal DEC-QRP-14 điểm 2; hồ sơ Việc chờ Linh | B: chấp nhận giải trình ở vòng 23 |
| B-73 Lớp che không có nút, tải lại treo thì kẹt; kết quả về muộn vẫn hiện "Đã ghép thiết bị" và có thể nổi trên lớp che | Lớp che nằm trên `Toaster`, có nút "Tải lại". Lượt đã bỏ không gửi thêm yêu cầu ghép; kết quả về sau không hiện toast, không chuyển màn, không làm mới query. (f6-a) kiểm các điểm này | spec R5; design Client, Rủi ro; UC-03, UC-04; TC-07 (f6); traceability; tasks T07 | B: đóng ở vòng 23 |
| A-81 Ba khe ở TC-07 (f5): chưa ghi khóa lưu phiên; chưa ghi thời điểm ghi phiên lưu từ trước; chưa có ca cho đường `setSession` của luồng QR | Phiên ngoài được ghi thẳng vào `localStorage` dưới khóa mặc định tính theo công thức của supabase-js, sau khi tạo client. Thêm (f5-f) cho `redeemCode` với `GET /auth/v1/user` bị giữ qua lúc bấm | TC-07 (f5) | A: đóng ở vòng 23 |

### Finding vòng 23

Cả hai reviewer `APPROVE`. AI sửa các ghi chú không chặn dưới đây, rồi gửi vòng 24 để xác nhận.

| Finding | Thay đổi hoặc giải trình | Vị trí trong candidate vòng 24 | Reviewer xác nhận |
|---|---|---|---|
| A-83 Cụm "chặn … và báo sự kiện phiên sang tab khác" đọc được thành hai việc, ngược với R5 | Đổi thành "không cho … ghi phiên hay phát sự kiện phiên sang tab khác". Điểm 2 của DEC-QRP-14 thêm vế: phiên bị gỡ khỏi trình duyệt không được thu hồi trên server | proposal What Changes, DEC-QRP-14 điểm 2; UC-03; hồ sơ Việc chờ Linh | A, B: đóng ở vòng 24 |
| A-84 R5 dùng chữ "ghi" cho cả phiên của trang và phiên của tab khác, nên ca phiên của trang được tab khác làm mới khớp cả hai vế | Vế đầu: phiên do trang tạo và ghi, kể cả khi tab khác đã làm mới; vế sau: phiên mà tab khác tạo bằng lượt ghép của tab đó | spec R5 | A, B: đóng ở vòng 24 |
| B-74 Quy tắc claim rỗng chưa phân biệt storage trống với phiên có claim rỗng; cơ chế W phụ thuộc claim `session_id` | Ghi rõ storage trống tính là khác, phiên mới không đọc được claim luôn thêm giá trị rỗng vào W, và lúc bỏ lượt giá trị rỗng cũng được so. QRP-T01: token không có `session_id` thì xem lại lớp bọc trước QRP-T06 | design Client bước 1; tasks T01 | A, B: đóng ở vòng 24 |
| B-75 Lượt bằng mã nhận cặp token sau lúc bấm vẫn gọi `setSession`, lệch với câu "không gửi thêm yêu cầu ghép" | `redeemCode` dừng trước `setSession` khi lớp bọc đã bỏ lượt. R5 ghi lượt bị bỏ không gửi yêu cầu nhận phiên. Thêm (f5-h) | spec R5; design Ranh giới, Client; TC-07 (f5-h); traceability; tasks T06 | A, B: đóng ở vòng 24 |
| A-85 Tin BroadcastChannel giao không đồng bộ, nên tin phát trước lúc bấm có thể bị đếm sau lúc bấm | Test chờ kênh nhận đủ tin của phần trước lúc bấm rồi chốt mốc; mong đợi là số tin không tăng so với mốc, kiểm sau khi chờ 100 ms | TC-07 (f5) | A, B: đóng ở vòng 24 |

### Ghi chú vòng 24

Cả hai reviewer `APPROVE`. Ba ghi chú dưới đây không chặn. Ngày 12/12/2026, Linh yêu cầu ghi rõ cả ba vào spec vì spec là đầu vào của code, là yêu cầu và ràng buộc kết quả của code. AI sửa theo hướng đề xuất của reviewer và gửi vòng 25 để xác nhận.

| Ghi chú | Nội dung | Hướng xử lý đề xuất | Trạng thái |
|---|---|---|---|
| A-86 | Ở TC-07 (f5), test ghi phiên ngoài sau khi tạo client, nhưng `initialize()` của auth-js chạy bất đồng bộ. Nếu nó đọc storage sau lúc test ghi, nó phát `SIGNED_IN`, nên số tin trước lúc bấm có thể là 0 hoặc 1 và test có thể treo hoặc chốt mốc sai | Chờ `client.auth.initialize()` xong rồi mới ghi phiên ngoài | AI sửa ở TC-07 (f5), phần thiết lập; A: đóng ở vòng 25. B: đúng với auth-js |
| A-87 | Mục "Phiên không ai giữ" chưa nêu trường hợp app nhận cặp token sau lúc bỏ lượt và không dùng, có từ khi sửa B-75 | Thêm vế này vào design mục Rủi ro; câu ở điểm 2 của DEC-QRP-14 nói chung cho phiên của lượt bị bỏ, đã ghi vào trình duyệt hay chưa | AI sửa ở design mục Rủi ro, "Phiên không ai giữ", và DEC-QRP-14 điểm 2; A: đóng ở vòng 25; danh sách ở design còn hẹp, sửa theo A-90, B-80 |
| B-76 | `setSession` chờ `initialize()` của client. Nếu cổng trả token trước lúc bấm mà `initialize()` chưa xong, `GET /auth/v1/user` có thể được gửi sau lúc bấm, trái với câu "không gửi yêu cầu nhận phiên" của R5. Không có rủi ro bảo mật | Trong `redeemCode`, chờ `client.auth.initialize()` xong rồi mới kiểm cờ bỏ lượt; thêm một biến thể của TC-07 (f5-h) | AI sửa ở design Ranh giới và Client bước 3, spec R5, tasks T06, traceability, thêm TC-07 (f5-i); B: thiết kế đóng ở vòng 25; ca (f5-i) sửa theo B-77 |

### Ghi xác nhận năm điểm

Ngày 12/12/2026, Linh trả lời "Đồng ý cả 5" cho năm điểm AI cụ thể hóa ở cuối DEC-QRP-14. AI đổi các chỗ ghi "chờ Linh xác nhận" của năm điểm này thành đã xác nhận. Việc duyệt bộ spec ở QRP-T00 vẫn chờ Linh.

| Vị trí | Thay đổi |
|---|---|
| proposal: dòng trạng thái đầu file, What Changes, đoạn mở đầu Quyết định đã chốt | Ghi Linh xác nhận năm điểm ngày 12/12/2026; thêm lượt 9 |
| proposal: DEC-QRP-10, DEC-QRP-11 (trạng thái, mục 11.7), DEC-QRP-13 | Cách cấp phiên mới, định nghĩa quán đang đổi key và phạm vi rủi ro ghi là Linh đã xác nhận |
| proposal: DEC-QRP-14 (trạng thái, câu dẫn năm điểm, điểm 5), mục Câu hỏi phải chốt | Ghi câu trả lời "Đồng ý cả 5" ở lượt 9; QRP-T00 còn việc duyệt bộ spec |
| design: đoạn lý do ở mục Client, mục Rủi ro "Nhiều tab cùng ghép" | Ghi Linh xác nhận theo điểm 2 cho cơ chế bỏ lượt và các giới hạn của việc bỏ lượt. Giới hạn khi hai tab ghép hai quán cùng lúc vẫn là đề xuất của AI, nằm trong bộ spec chờ Linh duyệt ở QRP-T00 (sửa ở vòng 26 theo A-88, B-78) |
| tasks QRP-T00 | Trạng thái chờ Linh duyệt bộ spec; tách dòng năm điểm đã xác nhận với dòng còn chờ |
| hồ sơ: mục Đặc tả, Việc chờ Linh, Trạng thái, Bước tiếp theo | Năm điểm chuyển sang mục đã xác nhận; Việc chờ Linh còn duyệt bộ spec |

### Finding vòng 25

| Finding | Thay đổi | Vị trí trong candidate vòng 26 | Reviewer xác nhận |
|---|---|---|---|
| A-88 (chặn), B-78 (chặn) Design ghi Linh xác nhận cả giới hạn khi hai tab ghép hai quán cùng lúc, trong khi điểm 2 chỉ nói về việc bỏ lượt | Tách câu cuối mục "Nhiều tab cùng ghép": giới hạn của việc bỏ lượt do Linh xác nhận theo điểm 2; giới hạn khi hai tab ghép cùng lúc do AI đề xuất, nằm trong bộ spec chờ Linh duyệt ở QRP-T00. Sửa dòng tương ứng ở bảng "Ghi xác nhận năm điểm" | design mục Rủi ro; hồ sơ bảng "Ghi xác nhận năm điểm" | A, B: đóng ở vòng 26 |
| B-77 (chặn), A-89 Ca (f5-i) thiếu điểm chờ trước lúc bấm và chưa chốt access token còn hạn, nên hiện thực kiểm cờ trước khi chờ khởi tạo vẫn đạt; design nói (f5-i) giữ tính chất chỉ còn microtask | (f5-i): access token có `exp` sau giờ của test ít nhất 1 giờ, chờ 100 ms sau khi cổng trả rồi mới bấm, mong đợi không có yêu cầu nào tới `/auth/v1/` sau lúc bấm ngoài lần làm mới đang giữ. (f5-f): spy trên `setSession` đặt `setTimeout(0)`, khi callback chạy fetch giả lập đã nhận `GET /auth/v1/user`. Design ghi (f5-f) kiểm tính chất microtask, (f5-i) kiểm bước chờ khởi tạo | TC-07 (f5-f), (f5-i); design Client bước 3 | A, B: đóng ở vòng 26 |
| B-79 Câu "`dispose()` dừng tự làm mới phiên" chỉ đúng khi `initialize()` đã xong | Thêm câu: bấm khi `initialize()` còn chờ thì tự làm mới chạy lại sau `dispose()`, vô hại vì lớp bọc trả `null` và trang tải lại ngay | design Client bước 2 | A, B: đóng ở vòng 26 |
| A-90, B-80 Mục "Phiên không ai giữ" liệt kê chưa đủ các phiên của lượt bị bỏ | Đổi thành "đã được ghi vào trình duyệt rồi bị gỡ hay chưa từng được ghi", kèm ví dụ | design mục Rủi ro | A, B: đóng ở vòng 26 |
| B-81 Hai chỗ trong hồ sơ ghi lý do của Linh khác nhau | Cả hai chỗ dùng lời Linh: spec là đầu vào của code, là yêu cầu và ràng buộc kết quả của code | hồ sơ Trạng thái, mục "Ghi chú vòng 24" | A, B: đóng ở vòng 26 |

### Finding vòng 26

Cả hai reviewer `APPROVE`. Ba ghi chú dưới đây không chặn. Linh đã yêu cầu ghi rõ ba ghi chú vòng 24 vào spec vì spec là đầu vào của code; AI áp dụng cùng cách cho ba ghi chú này và gửi vòng 27 để xác nhận.

| Finding | Thay đổi | Vị trí trong candidate vòng 27 | Reviewer xác nhận |
|---|---|---|---|
| B-82 Spy trên `setSession` ở (f5-f) không đo đoạn từ bước kiểm lượt đã bỏ tới lời gọi `setSession`, và đạt mà không kiểm gì nếu port giữ sẵn tham chiếu hàm | Spy đặt trên `client.auth.initialize`: gắn `.then` đặt `setTimeout(0)` vào promise trả về; mong đợi thêm spy được gọi đúng 1 lần. Design ghi (f5-f) đo từ lúc `initialize()` xong tới lúc gửi `GET /auth/v1/user` | TC-07 (f5-f); design Client bước 3 | A, B: đóng ở vòng 27 |
| A-91, B-82 jsdom không có `navigator.locks`, nên (f5-f) không bắt được khóa mặc định dùng Web Locks ở bản auth-js sau | Design ghi: khi nâng auth-js, đọc lại giá trị mặc định của `lock` trong `GoTrueClient` | design Client bước 3 | A, B: đóng ở vòng 27 |
| B-83 Cụm "nằm trong bộ spec Linh duyệt ở QRP-T00" có thể đọc thành Linh đã duyệt | Đổi thành "nằm trong bộ spec chờ Linh duyệt ở QRP-T00" ở mọi chỗ, gồm cả DEC-QRP-12 | design mục Rủi ro; proposal DEC-QRP-12; hồ sơ bảng "Ghi xác nhận năm điểm" và "Finding vòng 25" | A, B: đóng ở vòng 27 |

### Ghi chú vòng 27

| Ghi chú | Nội dung | Xử lý |
|---|---|---|
| A-92 | Hồ sơ gắn việc sửa ghi chú vòng 26 với yêu cầu của Linh, trong khi yêu cầu đó chỉ nói về ba ghi chú vòng 24 | AI sửa sau vòng 27 theo câu đề xuất của reviewer A, ở dòng Trạng thái vòng 26 và câu dẫn bảng "Finding vòng 26": Linh yêu cầu cho ba ghi chú vòng 24, AI áp dụng cùng cách cho các ghi chú vòng 26 |

### Finding vòng 28

| Finding | Nội dung | Xử lý | Xác nhận |
|---|---|---|---|
| A-93 (chặn) | Bước hỏi lại Linh trước khi ghi lên staging chỉ có ở DEC-QRP-15, chưa có ở QRP-T15 | Thêm vào điều kiện bắt đầu của QRP-T15, đầu tasks.md, mục phạm vi và Bước tiếp theo 4 của hồ sơ | A: đóng ở vòng 29 |
| A-94 (chặn) | Hồ sơ còn ghi bộ spec là bản nháp | Ghi bộ spec đã được Linh duyệt ngày 14/12/2026; cùng lúc ghi code cục bộ đã bắt đầu ở phiên riêng | A: đóng ở vòng 29 |
| A-95 | Danh sách file đổi trên `main` đọc như đầy đủ | Ghi 22 file đã đổi, nêu riêng ba file spec trích và `AGENTS.md` | A: đóng ở vòng 29 |
| A-96 | Câu "chỉ đổi dòng trạng thái" hẹp hơn phần sửa thật | Ghi đủ các loại thay đổi ở DEC-QRP-15 và hồ sơ | A: đóng ở vòng 29 |

### Ghi chú vòng 29

| Ghi chú | Nội dung | Xử lý |
|---|---|---|
| A-97 | Cụm "trước bước ghi đầu tiên lên staging" lặp hai lần trong mục phạm vi của hồ sơ | AI sửa theo câu reviewer đề xuất |
| A-98 | Dòng trạng thái của proposal chưa ghi code cục bộ đã bắt đầu | AI sửa theo câu reviewer đề xuất: "đặc tả đã duyệt; code cục bộ bắt đầu cùng ngày, chưa phát hành" |

### Finding vòng 30

| Finding | Nội dung | Xử lý | Xác nhận |
|---|---|---|---|
| A-99 (chặn) | "QRP-T03 chưa đạt" chặn QRP-T05 theo chữ, khác điều Linh được nghe khi chọn PGlite trước | Ghi ở DEC-QRP-16, QRP-T03, điều kiện bắt đầu của QRP-T05 và hồ sơ: trong lúc chờ, điều kiện QRP-T03 của QRP-T05 được tính khi SQL ứng viên đã có và các ca chạy được trên PGlite đã đạt; ghi rõ là cách AI hiểu tin đã gửi Linh | A: đóng ở vòng 31 |
| A-100 | Lý do khuyến nghị (b) chỉ nêu hai trong ba ca | Ghi đủ hai ca kiểm khóa và một ca ba máy cùng đổi một mã | A: đóng ở vòng 31 |
| A-101 | Chưa ghi khi có PostgreSQL thật thì chạy lại những gì | Thêm đề xuất của AI: chạy toàn bộ test hợp đồng SQL chính thức của QRP-T03 | A: đóng ở vòng 31 |

### Ghi chú vòng 31

| Ghi chú | Nội dung | Xử lý |
|---|---|---|
| A-102 | Dòng tiến độ code chỉ nêu điều kiện QRP-T01, chưa nêu điều kiện QRP-T03 | AI sửa theo câu reviewer đề xuất |
| A-103 | Việc chờ Linh chưa có câu hỏi về spike QRP-T01 và phần làm trước | AI thêm dòng theo câu reviewer đề xuất |

Rủi ro ghi nhận khi đọc code: chưa thấy giới hạn số lần nhập sai PIN nhân viên. Việc này nằm ngoài phạm vi change. Ngày 07/12/2026 Linh yêu cầu làm phase riêng; AI ghi thành change `add-employee-pin-attempt-limit` (DEC-QRP-13). Ngày 12/12/2026 Linh chọn làm change đó sau change QR và chấp nhận rủi ro trong khoảng chờ.

### Finding vòng 32

Vòng 32 chỉ do reviewer A kiểm commit `30dc428` (DEC-QRP-17), báo cáo ở [review-r32-a.md](qr-device-pairing-2026-12-06/review-r32-a.md). AI sửa ở commit `160372c`.

| Finding | Nội dung | Xử lý | Xác nhận |
|---|---|---|---|
| A-104 (chặn) | QRP-R11 còn bắt bật cờ cho Preview không có mốc, mâu thuẫn với gỡ cờ ở QRP-T16 | Ghi "Trước bước phát hành" cho câu bật cờ Preview, tách câu `VITE_PUBLIC_APP_ORIGIN` | A: đóng ở vòng 33 |
| A-105 (chặn) | TC-QRP-23 (f) E2E với cờ tắt không chạy được vì điểm giữ `pairStore` chỉ có khi bật cờ; chỉ kiểm một nút | (f) thành test thành phần, kiểm cả "Quay lại" và "Chưa có quán? Tạo quán mới", đặt sau (e); ghi chú phạm vi chuyển xuống dưới dòng loại ca; QRP-T07 ghi (f) là test thành phần | A: đóng ở vòng 33 |
| A-106 | DEC-QRP-17 và hồ sơ ghi mức chắc chắn chưa đồng đều; thiếu bước review trong Bước tiếp theo | Hồ sơ ghi là cách AI hiểu câu trả lời của Linh; tách câu chạy lại kiểm thành "AI cụ thể hóa"; trích đúng câu hỏi gộp gọn; thống nhất danh sách hệ quả; thêm bước 7 vào Bước tiếp theo | A: đóng ở vòng 33 |
| A-107 | usecases chưa ghi mốc QRP-T16, dòng ảnh còn nói "tên" | Sửa dòng 14, 78, 135, 139, 175 theo câu reviewer đề xuất | A: đóng ở vòng 33 |
| A-108 | QRP-T16 chưa tính phạm vi gỡ cờ | Thêm DEC-QRP-17 vào Input, bỏ "nhỏ", hash của mọi file `trustedFiles` mà PR sửa | A: đóng ở vòng 33 |
| A-109 | Vế Store Key của scenario phanh khẩn cấp chưa có ca; design còn "như trước khi có tính năng" | Chọn cách 2: traceability ghi vế Store Key không có ca riêng và lý do; design bỏ cụm "như trước khi có tính năng" | A: đóng ở vòng 33 |
| A-110 | TC-QRP-05 có dấu cách cuối có thể làm ca lỗi sai | Ghi tên có dấu cách giữa các từ, bỏ dấu cách cuối | A: đóng ở vòng 33 |

### Ghi chú vòng 33

| Ghi chú | Nội dung | Xử lý |
|---|---|---|
| A-111 | Bước 7 đứng sau bước 6 dù là việc làm ngay; lý do "code không phải đổi" chưa tính test mới của TC-QRP-23 (f) | AI gộp vào bước 1 và sửa lý do theo câu reviewer đề xuất |
| A-112 | Trạng thái hồ sơ chưa có vòng 32, danh sách báo cáo dừng ở vòng 31, câu validate ghi tới vòng 31 | AI thêm dòng vòng 32, 33, liên kết báo cáo; cập nhật câu validate sau khi chạy `openspec validate --strict` đạt trên `30dc428` và bản sửa |

### Finding vòng 34

Vòng 34 chỉ do reviewer A kiểm commit `4296a2f` (DEC-QRP-18).

| Finding | Nội dung | Xử lý | Xác nhận |
|---|---|---|---|
| A-113 | DEC-QRP-18 và hồ sơ thiếu chi tiết: thứ tự spike trước vòng code 2, lưu ý của Linh đổi người cài PostgreSQL, phạm vi dọn, hai trạng thái audit do AI chọn, dòng trạng thái và Bước tiếp theo | Bổ sung đủ theo câu reviewer đề xuất | A: đóng ở vòng 35 |
| A-114 (chặn) | Câu "tải lại bộ chính thức không giúp được" chưa có căn cứ; AI chưa kiểm bộ cài `.exe` và tin khuyến nghị trước đó ghi "bộ cài có ký số" khi chưa kiểm | Bỏ câu kết luận; ghi đúng điều đã kiểm (bộ zip có sẵn, file bị chặn, `postgres.exe` không ký số vẫn chạy) và ghi rõ hai điều chưa kiểm | A: đóng ở vòng 35 |
| A-115 | Câu CB-03 rộng hơn hành vi thật, chưa có ca kiểm, DEC chưa nhắc CB-03 | Sửa câu design theo đề xuất, ghi cấu hình đổi Store Key vẫn lỗi lúc nạp như trước, ghi chưa có ca kiểm tự động; thêm dòng CB-03 vào DEC-QRP-18 | A: đóng ở vòng 35 |
| A-116 | Lý do bỏ audit giao diện tắt cờ bỏ qua khoảng trước QRP-T16 | Ghi tới QRP-T16 chỉ còn smoke mặc định và TC-QRP-23 (a) kiểm; lần audit cuối với cờ tắt đạt 114/114 ngày 14/12/2026 | A: đóng ở vòng 35 |
| A-117 | Việc chờ Linh về PostgreSQL chưa ghi phương án | Ghi hai phương án AI sẽ hỏi ở DEC-QRP-18 và hồ sơ | A: đóng ở vòng 35 |

### Ghi chú vòng 35

| Ghi chú | Nội dung | Xử lý |
|---|---|---|
| A-118 | Câu spike đặt cạnh câu "không chặn vòng code" có thể bị đọc sai | AI tách thành bước 1a riêng |
| A-119 | Hồ sơ còn ngụ ý không ký số là lý do bị chặn, nói chung cho "bộ chính thức" | AI sửa theo câu reviewer đề xuất |
| A-120 | Trạng thái chưa có vòng 34, câu validate ghi tới vòng 33 | AI thêm dòng vòng 34, 35 và liên kết báo cáo; cập nhật câu validate (đã chạy `openspec validate --strict` đạt trước khi commit `4296a2f` và `3a76f87`) |

### Ghi chú vòng 36

| Ghi chú | Nội dung | Xử lý |
|---|---|---|
| A-121 | Hồ sơ chưa ghi DEC-QRP-19 | AI thêm dòng ở mục Trạng thái, Bước tiếp theo và liên kết báo cáo vòng 36 |
| A-122 | Vế "hiện ở mọi trạng thái" mới có ca kiểm cho trạng thái tạm dừng | AI thêm mong đợi vào TC-QRP-18 (d1), (g) và phép kiểm tương ứng trong code `142b005`; ghi vế này ở traceability. Thử đột biến chỉ hiện lưu ý khi có mã thì đúng ba ca (a), (d1), (g) lỗi |
| A-123 | DEC-QRP-19 chưa ghi ai soạn câu chữ, cách AI hiểu lựa chọn và dòng Hệ quả | AI bổ sung theo câu reviewer đề xuất |

### Finding vòng 37

| Finding | Nội dung | Xử lý |
|---|---|---|
| A-124 (chặn) | Tiền điều kiện TC-QRP-25, mục truy vấn quyền và câu "AI chỉ viết script…" ở QRP-T01 vẫn tả cách chạy cũ; Hệ quả của DEC-QRP-20 thiếu TC-QRP-25 | AI thêm ghi chú lượt chạy ngày 15/12/2026 vào testplan và tasks, bổ sung TC-QRP-25 vào Hệ quả |
| A-125 (chặn) | Ca (c) không ghi chuỗi nào lỗi; nguyên nhân lỗi không có căn cứ | AI sửa theo câu reviewer đề xuất: ghi chuỗi 2 lỗi, chưa xác định nguyên nhân; đối chiếu design chỉ dùng (b) làm bằng chứng token bị thay |
| A-126 | Câu về log Auth nói rộng hơn phần đã đọc | AI ghi đúng 18 trong 38 dòng, khoảng giờ, dòng WARNING và việc chưa đọc được dòng của bước (a) |
| A-127 | Mốc giờ, banner bảo trì ở ảnh 5, số lượt verify | AI tách giờ khởi động và giờ `runSpike`, ghi banner của tab cũ, sửa thành 9 lượt `verifyOtp` và 3 lượt làm mới |
| A-128 | Thiếu "Minimum interval per user" 60 giây | AI thêm vào biên bản và ghi chú đọc Dashboard, kèm quan sát ở (b), (c) |
| A-129 | Design còn câu phụ thuộc kết quả spike | AI cập nhật các câu ở mục RPC tạo mã, Edge Function, Cổng và Rủi ro theo đề xuất |
| A-130 | Hồ sơ còn dòng cũ | AI sửa bốn dòng theo đề xuất |
| A-131 | DEC-QRP-20 thiếu trình tự, bước hộp thư bị bỏ, log Auth, việc dọn | AI giữ dấu " ?" trong lời trích, tách trình tự theo giờ, thêm log Auth, ghi lý do bỏ bước hộp thư, thêm việc dọn vào Việc chờ Linh |

### Ghi chú vòng 38

Vòng 38 `APPROVE`, tám finding vòng 37 đều đóng.

| Ghi chú | Nội dung | Xử lý |
|---|---|---|
| A-132 | Lý do thử lại ở design bước 7 vẫn dựa vào cách hiểu cũ về ca (c) | AI sửa theo câu reviewer đề xuất, không chạy thêm vòng |
| A-133 | Câu Hệ quả của DEC-QRP-20 còn gọi theo tên mục cũ | AI sửa thành "trình tự trên", không chạy thêm vòng |

### Review code QRP-T14

Vòng 1 kiểm candidate `4a06005`, ngày 15/12/2026: [reviewer A](qr-device-pairing-2026-12-06/review-code-r1-a.md), [reviewer B](qr-device-pairing-2026-12-06/review-code-r1-b.md), cả hai `CHANGES_REQUESTED`. Báo cáo vòng 1 được đưa lên nhánh docs ngày 16/12/2026, cùng lúc với vòng 2.

| Finding vòng 1 | Xử lý |
|---|---|
| CA-01 (chặn) Ảnh PNG thiếu dòng "Ghép máy vào quán" | Linh chọn làm theo UC-QRP-02 (DEC-QRP-17); code `5703932` |
| CB-01 (chặn), CA-02 Lượt đã bỏ vẫn gửi yêu cầu đổi mã | `redeemCode` dừng trước mọi bước khi lượt đã bỏ; code `5f14f8a`, test trong `devicePairingPort.test.ts` |
| CA-03 Tắt cờ giữ luồng key cũ | Linh giữ thiết kế (DEC-QRP-17); test TC-QRP-23 (f) ở `1d22c40` |
| CA-04 Thiếu ca kiểm | Thêm TC-QRP-14 (b), (h2) nửa sau, (h3), (h4), TC-QRP-07 (f6-a) và TC-QRP-23 (f); code `1d22c40` |
| CA-05, CB-06 Phần dựa vào giả định magic link chưa kiểm | Spike QRP-T01 đạt ngày 15/12/2026 (DEC-QRP-20); vòng 2 đóng; phần 429 thành rủi ro đã ghi ở design (CB-06) |
| CA-06 Hàm giờ trùng | Gom vào `pairingPanelTime.ts`; code `5f14f8a` |
| CB-02 RPC của luồng ghép không có hạn giờ | Client RPC riêng có hạn 12 giây; code `5f14f8a` |
| CB-03 Thiếu `SUPABASE_ANON_KEY` làm sập các action khác | Chỉ tắt phần ghép QR; code `1d22c40` |
| CB-04 Kiểm khóa thừa trước chữ ký ingress | Đổi thứ tự; code `5f14f8a` |
| CB-05 (chặn cổng QRP-T03) Ba ca SQL đồng thời chưa chạy | Workflow PostgreSQL 16.15 trên CI (DEC-QRP-18), 18/18; code `cd0def4` |
| CB-07 Mock kiểm quyền trước quán tạm ngưng | Đổi thứ tự như SQL; code `5f14f8a` |

Vòng 2 kiểm candidate `9ff0289`, ngày 16/12/2026: [reviewer A](qr-device-pairing-2026-12-06/review-code-r2-a.md), [reviewer B](qr-device-pairing-2026-12-06/review-code-r2-b.md), cả hai `APPROVE`. AI sửa năm ghi chú không chặn theo câu reviewer đề xuất, không chạy thêm vòng code.

| Ghi chú vòng 2 | Nội dung | Xử lý |
|---|---|---|
| CA-07 | Test cổng chưa ghim định dạng refresh token đo ở spike | Thêm ca 12 ký tự, biên 8 và 512 được nhận, 7 và 513 thành 503; đổi cận của mẫu làm test đỏ. Code `7faa83f` |
| CA-08 | Nhiều máy đổi cùng mã cùng lúc chưa có ca kiểm và chưa ghi ở Rủi ro | Thêm mục Rủi ro trong design và bước quét cùng lúc trong TC-QRP-19 (QRP-T15) |
| CA-09 | Tài liệu chưa theo kịp sửa của vòng 1 | Design ghi bước dừng trước POST của `redeemCode` và thứ tự kiểm khóa sau `verifyIngress`; QRP-T10 ghi dòng tiêu đề theo DEC-QRP-17; đổi nhãn test (h2) và chú thích verify type ở `7faa83f` |
| CB-08 | Workflow SQL vẫn xanh khi có ca skip hoặc thiếu ca đồng thời | Job đỏ khi skipped hoặc todo khác 0, hoặc thiếu một trong ba ca; thêm hai path. Code `7faa83f` |
| CB-09 | Chú thích mẫu refresh token và README spike đã cũ | Sửa chú thích (cập nhật hash trong `ci/release-policy.json`) và câu đầu README theo DEC-QRP-20. Code `7faa83f` |

### Ghi chú vòng 39

Vòng 39 `APPROVE`, bốn ghi chú không chặn; AI sửa theo câu reviewer đề xuất, không chạy thêm vòng.

| Ghi chú | Nội dung | Xử lý |
|---|---|---|
| A-134 | Ý "Zalo có gợi ý QRP-R10" bị dời sai chỗ; bước quét cùng lúc chưa có tiêu chí; traceability QRP-R1 thiếu TC-QRP-19 | Trả câu Zalo về chỗ cũ, ghi phần quét cùng lúc chỉ để ghi nhận, thêm TC-QRP-19 vào dòng QRP-R1 |
| A-135 | Bảng "Finding vòng 1" ghi chưa chính xác ba chỗ | Sửa dòng CA-04, đổi nhãn "CB-01 (chặn), CA-02", thêm ý 429 ở dòng CA-05, CB-06 |
| A-136 | Dòng trạng thái ở proposal và hồ sơ đã cũ | Sửa theo đề xuất |
| A-137 | Bước 4 chưa nói candidate được duyệt và commit chưa review lại | Ghi candidate `9ff0289`, `7faa83f` không review lại, kết quả CI ngày 16/12/2026 |

### Ghi chú vòng 40

Vòng 40 `APPROVE` cho DEC-QRP-21, ba ghi chú không chặn; AI sửa theo câu reviewer đề xuất, không chạy thêm vòng.

| Ghi chú | Nội dung | Xử lý |
|---|---|---|
| A-138 | Lý do "cờ Edge mặc định tắt" chỉ đúng tới khi QRP-T15 bật cờ | Ghi rõ từ QRP-T15 bản demo dựa vào hai lớp chặn còn lại |
| A-139 | Điều kiện merge ở QRP-T15 đặt sai chỗ; Edge triển khai trước merge có thể lệch `main` | Chỉ bước Preview chờ merge; ghi commit bundle Edge, triển khai lại nếu PR đổi Edge |
| A-140 | Thiếu nguồn điều kiện CI và hệ quả của hướng (2) | Thêm AGENTS.md của `main`, câu AI đã nêu khi hỏi, hệ quả thiếu TC-QRP-04 và TC-QRP-19 |

## QRP-T17 — Sửa lỗi sau phát hành (20/12/2026)

Linh ghi nhận ba lỗi trên domain chính, bản `8cd7595`: (1) web trên điện thoại không dùng được camera; (2) máy bàn không nhập được ảnh mã QR, console báo `Failed to load module script: Expected a JavaScript-or-Wasm module script but the server responded with a MIME type of "text/html"`; (3) khi đang hiện mã, rời cửa sổ rồi quay lại thì app hiện phần kiểm tra quyền, tạo mã mới và đếm lại 5 phút. Linh giao AI tìm nguyên nhân trước, sau đó sửa trước lỗi AI tự kiểm được và bảo đảm được. Với lỗi (2), Linh chọn gộp `jsqr` vào gói tải ban đầu và sửa spec.

| Lỗi | Nguyên nhân | Xử lý |
|---|---|---|
| (3) | `PermissionLifecycle.resume()` đặt quyền về `unverified` ở mọi lần cửa sổ lấy lại focus; drawer Cài đặt coi đó là mất quyền và tháo panel; panel gắn lại thì tạo mã mới | DEC-QRP-25, đã sửa |
| (2) | Chunk `jsqr` đổi tên sau mỗi lượt deploy; tab mở trước đó nhận `index.html` từ rewrite của `vercel.json` | DEC-QRP-24, đã sửa |
| (1) | Trình quét camera trong app nằm ở mục Ngoài phạm vi; nút nhập ảnh không có `capture` | Chưa làm, cần điện thoại thật |

Kết quả kiểm do AI chạy ngày 20/12/2026 trên máy, Vite 8.2.1 và Vitest 4.1.10 của checkout gốc trỏ vào worktree (Windows Application Control chặn binding rolldown của Vite 8.4.4 theo lockfile):
- Lỗi (2) tái hiện trên domain chính (chỉ đọc, không đăng nhập): chunk `jsQR-Cgq6R5FR.js` import từ `./index-CaDY7vWb.js`; một tên chunk không tồn tại trả 200 `text/html`; `import()` tên đó trong trình duyệt cho đúng thông báo console của Linh.
- Thử lượt deploy xen giữa: build hai bản mock khác `VITE_BUILD_SHA` cho cả code cũ và code mới, phục vụ bằng server tĩnh có rewrite như `vercel.json`. Mở màn ghép ở bản a, đổi server sang bản b, rồi nhập ảnh QR lạ. Code cũ: tên chunk `jsqr` đổi giữa hai bản (`jsQR-DHcW6KzO.js`, `jsQR-CpvpKl_z.js`), app báo `PAIRING_IMAGE_READER_UNAVAILABLE` và console có đúng lỗi MIME. Code mới: không có chunk `jsqr`, app đọc được ảnh và báo `PAIRING_IMAGE_NOT_POS`, console không có lỗi.
- Build mock: chunk khởi động 467,61 KB gzip cùng chunk `jsqr` 47,49 KB gzip trước khi sửa; 515,45 KB gzip và không có chunk `jsqr` sau khi sửa.
- Lỗi (3): hai test Vitest mới và test Playwright mới thất bại khi chưa có bản sửa (test Playwright thấy giờ hết hạn đổi từ 12:39 sang 12:40, tức đã tạo mã mới) và đạt khi có bản sửa.
- Vitest 1491/1491 (143 file), `tsc -b`, ESLint các file đã sửa, Playwright `playwright.qr-pairing.config.ts` 21/21 trên Chromium desktop: đạt.
- Chưa kiểm trên staging hay domain chính sau khi sửa; bộ Playwright QR không nằm trong CI.

## QRP-T18 — Nút "Chụp mã QR" trên màn cảm ứng (20/12/2026)

Sau khi PR #129 và PR #130 được merge, Linh hỏi lỗi camera trên điện thoại đã xử lý chưa. AI trả lời chưa, nêu hai phương án: (A) nút "Chụp mã QR" mở camera của máy qua `capture`, (B) quét trong trang bằng `getUserMedia`. AI khuyến nghị A; Linh chọn "Làm phương án A" (DEC-QRP-26).

Kết quả kiểm do AI chạy ngày 20/12/2026 trên máy, bằng Vite và Vitest theo lockfile của worktree:
- TC-QRP-30 (a), (b) bằng Vitest: máy dùng chuột không có nút; đổi `(pointer: coarse)` sang khớp thì nút hiện, ô có `capture="environment"`; ảnh mã đi qua bộ đọc và đổi mã một lần.
- TC-QRP-30 (c) bằng Playwright, context Chromium `hasTouch` và `isMobile` 390 × 844: `(pointer: coarse)` khớp, hộp chọn file mở từ nút có `capture="environment"`, ảnh vào màn nhập PIN; trang dùng chuột không có nút.
- Vitest 1492/1492 (143 file), `tsc -b`, ESLint các file đã sửa, Playwright `playwright.qr-pairing.config.ts` 22/22, build mock: đạt.
- Chưa kiểm trên điện thoại thật: trình duyệt có mở camera hay không, và ảnh độ phân giải cao có vượt giới hạn không (TC-QRP-30 (d)).

## QRP-T19 — Gỡ nút "Chụp mã QR" (21/12/2026)

Bản có nút "Chụp mã QR" lên domain chính ngày 21/12/2026 ở `af4c40e` (Linh duyệt `Production`). Linh test tay:
- Rời cửa sổ rồi quay lại khi đang hiện mã: không còn tạo mã mới (lỗi của QRP-T17 đã hết).
- Nút "Chụp mã QR" mở được camera điện thoại, nhưng ảnh chụp không đọc được mã QR.
- Quét mã tạo trên web bằng app camera của điện thoại rồi mở link: ghép được.

AI đọc lại bộ đọc ảnh và chạy mô phỏng bằng ảnh 12 MP tự tạo trên Chromium: ảnh sạch đọc được ở mọi cỡ; ảnh có nhiễu và vân sọc màn hình không đọc được ở cỡ 1600 px, có ca chỉ đọc được ở 800 px. Mô phỏng không thay được ảnh thật, nên nguyên nhân chưa xác định. AI nêu hai mức sửa (đổi bộ đọc; trình quét trong trang) kèm khối lượng. Linh chọn gỡ nút vì không đủ thời gian (DEC-QRP-27).

Kết quả kiểm do AI chạy ngày 21/12/2026 trên nhánh của PR #138: `tsc -b`, ESLint các file đã sửa, Vitest 1622/1622 (148 file), Playwright `playwright.qr-pairing.config.ts` 21/21 đạt. `src/` và `tests/` trùng với `main@f166067`.
