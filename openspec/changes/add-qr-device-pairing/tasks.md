# Các bước thực hiện ghép điện thoại bằng mã QR

Trạng thái ngày 07/12/2026: mọi task **chưa làm**. Mỗi task ước lượng tối đa khoảng 2 giờ. Code nằm trên nhánh topic tách từ `main`; tài liệu nằm trên `docs`.

Duyệt spec không tự cho phép áp SQL hay triển khai Edge Function lên staging, cũng không cho phát hành demo. Tính năng bật trên bản Preview từ QRP-T04 và QRP-T05. Phát hành lên domain chính là QRP-T16, theo DEC-QRP-12; Linh giao riêng và tự chạy workflow phát hành.

`ci/release-policy.json` ghim hash của mọi file trong `trustedFiles`. Change này sửa `package.json`, `package-lock.json`, `scripts/project-preview.mjs`, `ui-audit/config.json`, `api/owner-otp.js` và `scripts/project-public-demo.mjs` ([dòng 19–20, 27, 31, 75–76](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/ci/release-policy.json#L19-L76)). Deploy Preview và phát hành dừng ở bước kiểm file khi hash lệch. Mọi task sửa một file có trong `trustedFiles` phải cập nhật hash trong cùng PR; theo kế hoạch hiện tại là QRP-T04, T05, T08, T11, T13, T16. Linh review phần thay đổi hash như một thay đổi về độ tin cậy phát hành.

## QRP-T00 — Linh duyệt bộ spec và giao triển khai
- **Trạng thái:** chờ Linh.
- **Input:** bảy artifact của change này và [hồ sơ task](../../../docs/workflow/tasks/qr-device-pairing-2026-12-06.md).
- **Output:**
  - Quyết định duyệt, hoặc yêu cầu sửa, ghi vào proposal kèm ngày.
  - Linh chốt, sửa hoặc bỏ từng mục 11.1 đến 11.8 của DEC-QRP-11, nhất là 11.6 và 11.7 về đổi key.
  - Linh xác nhận hoặc sửa cách hiểu "test ổn" ở DEC-QRP-12.
  - Linh xác nhận hoặc sửa thứ tự ở DEC-QRP-13: QRP-T15 chờ phần server của change giới hạn PIN áp trên staging; QRP-T16 chờ giới hạn PIN có hiệu lực.
  - Linh xác nhận giữ giới hạn "lỗi mạng ở bước kiểm hợp đồng mở màn yêu cầu cập nhật" (design mục Rủi ro), hoặc giao sửa `requirePermissionContract` thành việc riêng.
  - Linh xác nhận: trong lượt ghép, kể cả bằng Store Key, ô Store Key, "Quay lại" và "Chưa có quán? Tạo quán mới" bị tắt (hiện nay vẫn dùng được trong lúc chờ), và lượt chạy quá 30 giây thì hiện nút "Tải lại ứng dụng" (design mục Client). Hoặc chọn giữ "Quay lại" bấm được như hiện nay; khi đó lượt bị bỏ vẫn chạy nền, nên phải bổ sung quy tắc cho lượt chạy nền vào spec trước khi code.
  - Phạm vi được giao: code cục bộ, áp lên staging, triển khai Preview.
- **Điều kiện bắt đầu:** review độc lập của bộ spec đã `APPROVE` (QRP-T14 vòng spec).
- **Cách kiểm:** không áp dụng.

## QRP-T01 — Thử magic link trên staging
- **Input:** DEC-QRP-10, TC-QRP-25, một quán thử trên staging.
- **Output:**
  - Script spike chạy cục bộ, đọc khóa từ biến môi trường, không ghi khóa vào file hay log.
  - Biên bản spike theo các mục của TC-QRP-25:
    - lệnh đã chạy;
    - kết quả từng ca;
    - kiểu `type` của `verifyOtp`;
    - định dạng `hashed_token`;
    - hạn OTP;
    - việc token bị thay khi gọi liên tiếp;
    - giới hạn tần suất;
    - claim `session_id` của access token và việc vai trò chủ sở hữu hàm đọc được dòng của `auth.sessions`, theo các truy vấn chỉ đọc ở TC-QRP-25;
    - hai ảnh chụp cấu hình Site URL và Redirect URLs;
    - xác nhận không có email gửi đi.
- **Phạm vi và quyền:**
  - Cần Linh cho phép riêng trước khi chạy.
  - **Linh tự chạy script trong terminal của mình với khóa `service_role` của staging.** Không dán khóa vào chat. AI chỉ viết script và đọc kết quả Linh chuyển lại sau khi đã che token.
  - Linh tự đọc cấu hình Auth trên dashboard.
  - Linh tự chạy các truy vấn chỉ đọc về quyền trong SQL Editor của staging. Với cấu hình API mặc định của Supabase, script dùng khóa `service_role` qua REST không đọc được schema `auth`.
  - Chỉ gọi `generateLink` cho email tài khoản của quán thử.
  - Cuối spike chạy `admin.signOut` cho các phiên đã cấp.
- **Không thuộc phần này:** sửa Edge Function, áp SQL.
- **Điều kiện bắt đầu:** QRP-T00 có giao phần staging.
- **Cách kiểm:** TC-QRP-25.
- **Nếu thất bại:** dừng QRP-T05, QRP-T06 và hỏi Linh theo Q-QRP-01, kèm kết quả.
- **Tài liệu cần cập nhật:** hồ sơ task. Nếu kết quả khác giả định thì cập nhật mục Edge Function và Cổng trong design.md trước QRP-T05. Nếu không có `session_id`, hoặc vai trò chủ sở hữu hàm không đọc được dòng của `auth.sessions`, chuyển bước 4 của RPC tạo mã sang phương án dự phòng ở design, sửa spec và ca kiểm, rồi chạy lại review phần này trước QRP-T03.

## QRP-T02 — Hàm thuần cho link mã và mã lỗi
- **Input:** design.md mục Ranh giới, Client và Mã lỗi mới.
- **Output:**
  - `src/core/pairingLink.ts` gồm `buildPairingLink`, `parsePairingLink` (có giới hạn 2048 ký tự), `readPairingFragment`, kiểm token và tính giờ hết hạn có bù lệch.
  - `src/core/imageDimensions.ts` gồm `readImageDimensions`.
  - Mười mã `PAIRING_*` thêm vào `AppErrorCode`, cùng câu thông báo.
  - Unit test.
- **Điều kiện bắt đầu:** QRP-T00.
- **Cách kiểm:** unit test phủ:
  - token 42, 43, 44 ký tự và ký tự `+`;
  - origin khác danh sách;
  - fragment có tham số thừa, kỳ vọng trả dấu "sai định dạng";
  - chuỗi 2049 ký tự trả `PAIRING_IMAGE_NOT_POS` mà không gọi bước phân tích URL, kiểm bằng spy;
  - giờ lệch ±600 giây;
  - TC-QRP-13 (l)–(p) ở mức đơn vị.

  Test ranh giới kiến trúc đạt.

## QRP-T03 — SQL ứng viên
- **Input:** design.md mục Dữ liệu và SQL.
- **Output:**
  - `supabase/candidate/store-pairing-code.sql`: hai bảng, khóa ngoại ghép, RLS, revoke, hai RPC, grant.
  - Bảng giả `auth.sessions` trong harness test hợp đồng, cạnh bảng giả `auth.users` hiện có. Claim của JWT giả đặt qua `request.jwt.claims`; RPC đọc claim theo cách này, không dùng `auth.jwt()`.
  - Mục trong file kê thứ tự áp candidate.
  - Test hợp đồng SQL.
- **Môi trường:**
  - Database cô lập theo `tests/contracts/README.md`: API và DSN loopback, database có tiền tố `pos_cafe_idem_test_`.
  - Không chạy trên staging.
  - Nếu máy chưa có môi trường này, AI báo những gì cần cài, nơi cài, ổ đĩa và dung lượng ước tính, rồi chờ Linh cho phép. Không tự cài Docker, WSL hay distro mới.
- **Điều kiện bắt đầu:** QRP-T00.
- **Cách kiểm:** test SQL cho phần dữ liệu của các ca, dùng giờ tiêm qua `private.write_clock()`:
  - TC-QRP-01, 03 (dọn mã), 07 (b);
  - TC-QRP-08, 09 (a)–(c), 10, 11, 16, 17;
  - TC-QRP-20, 21 (phần bảng mã), 22.
- **Tài liệu cần cập nhật:** `docs/data-model.md` (QRP-T12).

## QRP-T04 — Port, mock và cờ
- **Input:** design.md mục Ranh giới Ports and Adapters.
- **Output:**
  - `src/ports/devicePairing.ts` và `devicePairing?` trong `AppPorts`.
  - Port mock có đồng hồ tiêm được.
  - Điểm điều khiển chỉ dành cho test, chỉ bật khi `import.meta.env.DEV` và chế độ mock, theo mẫu `ownerCreateFixture` ([runtimePorts.ts dòng 114](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/runtimePorts.ts#L114)); bản build, kể cả Preview chế độ mock, không có điểm này. Điểm này gồm kế hoạch giữ hoặc trả kết quả cho `redeemCode` và `pairStore` theo giờ giả, và nhật ký lời gọi ghép. Port mock được dựng lại mỗi lần tải trang ([runtimePorts.ts dòng 70–75](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/runtimePorts.ts#L70-L75)), nên test nạp kế hoạch bằng `page.addInitScript` để kế hoạch có lại sau mỗi lần tải; nhật ký bắt đầu từ 0 trên mỗi trang, và số yêu cầu ghép của TC-QRP-07 (f4) được đọc trên trang mới. Mỗi dòng nhật ký ghi tên hàm và số thứ tự của token trong kế hoạch test, không ghi token thô, đủ để TC-QRP-07 (e), (f3) kiểm yêu cầu mang token nào.
  - `VITE_QR_PAIRING` và `VITE_PUBLIC_APP_ORIGIN` trong `runtimePorts.ts`.
  - Trong `scripts/project-preview.mjs`, chỉ đặt `VITE_QR_PAIRING=1` ở chế độ Preview. **Chưa đặt `VITE_PUBLIC_APP_ORIGIN` ở chế độ nào**; Preview dùng origin đang mở. Chế độ demo được bật ở QRP-T16.
  - Test công cụ build đã có cập nhật theo.
  - Hash mới của `scripts/project-preview.mjs` trong `ci/release-policy.json`.
- **Điều kiện bắt đầu:** QRP-T02.
- **Cách kiểm:**
  - Unit test mock: hết hạn, đổi key, quá giới hạn.
  - TC-QRP-22 (phần mock).
  - TC-QRP-23 (c1)–(c3), với (c2) theo mong đợi trước QRP-T16.
  - Test công cụ build hiện có đạt.

## QRP-T05 — Action Edge Function và cổng
- **Input:** design.md mục Edge Function và Cổng, kết quả QRP-T01.
- **Output:**
  - Action `redeemPairingCode` sau cờ `POS_CAFE_QR_PAIRING_ENABLED`, client Auth admin có `boundedFetch`, bốn mã `PAIRING_*` trong tập `errors`.
  - Nhánh `redeemPairingCode` trong `api/owner-otp.js` theo bảng hợp đồng. Có chặn trên demo; QRP-T16 bỏ chặn.
  - Test đơn vị Edge và cổng theo bộ hiện có.
  - Hash mới của `api/owner-otp.js` trong `ci/release-policy.json`.
- **Điều kiện bắt đầu:** QRP-T01 thành công, QRP-T03.
- **Cách kiểm:**
  - TC-QRP-11 (phần Edge), TC-QRP-12 (phần Edge), TC-QRP-23 (b), TC-QRP-27, với (e1) theo mong đợi trước QRP-T16.
  - Kiểm log không chứa token, `tokenHash`, email hay `action_link`.

## QRP-T06 — Adapter Supabase và luồng phiên
- **Input:** QRP-T04, QRP-T05.
- **Output:**
  - `src/adapters/supabase/devicePairingPort.ts`, gồm việc tự thử lại một lần khi `verifyOtp` lỗi.
  - Hạn 20 giây cho cả lời gọi `issueCode`, kể cả bước lấy access token, và cho POST `/api/owner-otp`, bằng `AbortController` và `setTimeout`; hết hạn thì báo `PAIRING_UNAVAILABLE`. `issueCode` nhận signal từ panel để hủy khi đóng panel.
  - Ánh xạ lỗi theo design.md, gồm HTTP 401 hoặc `42501` thành `AUTH_REQUIRED`.
  - `pairStoreByCodeForSession` kiểm lại phiên quán trước khi đổi mã, cùng mutation làm mới các query như ghép bằng key.
- **Điều kiện bắt đầu:** QRP-T04 và QRP-T05 xong.
- **Cách kiểm:** unit test adapter:
  - thành công;
  - lệch `storeNo`, hoặc đọc phiên quán lỗi sau `verifyOtp`, có `signOut` cục bộ;
  - lỗi mạng;
  - ánh xạ mã lỗi;
  - TC-QRP-07 (c), (d);
  - TC-QRP-12 (d), (h), (h2), (h3), (h4), (i);
  - TC-QRP-18 (f);
  - TC-QRP-14 (e).

## QRP-T07 — Nhận link và màn ghép
- **Input:** UC-QRP-03, UC-QRP-05, QRP-R4, QRP-R5, QRP-R7, QRP-R10.
- **Output:**
  - Module `pairingLinkInbox`: đọc fragment khi tải trang và khi có `hashchange`, xóa fragment ngay.
  - Điều phối trong `App` theo bảng ở design.md, xét đúng thứ tự từ trên xuống và chỉ sau bước khôi phục luồng tạo quán.
  - Một lượt ghép tại một thời điểm, dùng chung cho key, link và ảnh. Trong lượt ghép tắt ô key, "Ghép thiết bị", "Quay lại" và "Chưa có quán? Tạo quán mới". Lượt chạy quá 30 giây thì hiện "Mạng đang chậm. Bạn có thể đợi thêm, hoặc kiểm tra mạng rồi tải lại ứng dụng để thử lại." và nút "Tải lại ứng dụng" (`pairing-reload-button`) gọi `window.location.reload()`; lượt kết thúc thì nút ẩn. Câu mạng chậm và nút suy ra từ trạng thái lượt dùng chung cho key, link và ảnh, không đặt riêng trong từng nhánh.
  - Khi bật cờ, đổi dòng hướng dẫn của màn ghép và cho dòng này xuống dòng, đổi câu phụ của nút "Đã có quán" ở màn chào và thông báo mất phiên.
  - Lượt đổi mã gặp `WRITE_PROTOCOL_UNSUPPORTED` thì mở màn yêu cầu cập nhật ứng dụng.
  - Trạng thái "Đang ghép máy bằng mã QR…" ở `pairing-status`.
  - Hiển thị mọi mã lỗi đổi mã trên màn ghép.
  - Thông báo `PAIRING_ALREADY_PAIRED`.
  - Gợi ý trình duyệt nhúng ở màn PIN.
- **Điều kiện bắt đầu:** QRP-T04 cho bản mock; QRP-T06 cho bản Supabase.
- **Cách kiểm:**
  - TC-QRP-04 (mock), TC-QRP-07 (a), (e), (f1), (f4), TC-QRP-08 (giao diện), TC-QRP-10 (a, giao diện), TC-QRP-11 (phần client), TC-QRP-14, TC-QRP-21 (phần URL, storage và phản hồi mạng trên mock), TC-QRP-23 (a), (d), (e), TC-QRP-24.
  - Hồi quy luồng nhập Store Key ở smoke hiện có.
  - TC-QRP-23 (e) chạy bằng config Playwright riêng có `testDir` riêng và `VITE_QR_PAIRING=1`, tuần tự với smoke mặc định vì cùng cổng; smoke hiện có vẫn chạy với cờ tắt. Nếu thêm script vào `package.json`, cập nhật hash theo đầu file này.

## QRP-T08 — Panel Cài đặt: hiển thị
- **Input:** UC-QRP-01, QRP-R1.
- **Output:**
  - Mục `pairing` cho `settings.manage`, nút mục `settings-section-pairing`.
  - `PairingQrPanel` có `pairing-qr-image`, `pairing-expires-at`, `pairing-countdown`, `pairing-warning`, `pairing-instructions`, `pairing-panel-status`. Giờ theo múi giờ quán, giờ phút bỏ giây; múi giờ không hợp lệ thì dùng `Asia/Saigon`. Chỉ gọi tạo mã khi cài đặt quán đã tải xong.
  - Ánh xạ lỗi tạo mã với câu thông báo theo ngữ cảnh Cài đặt.
- **Cài thư viện:** trước khi cài `qrcode-generator` 2.0.4, báo tên, nơi cài, ổ đĩa và dung lượng: khoảng 0,56 MB giải nén, không kéo theo gói nào. Cập nhật hash của `package.json` và `package-lock.json` trong `ci/release-policy.json` trong cùng PR.
- **Điều kiện bắt đầu:** QRP-T04.
- **Cách kiểm:** TC-QRP-01, 02, 09 (b, giao diện), 10 (b, giao diện), 15, 16 (phần giao diện), 28 (a), (b).

## QRP-T09 — Panel Cài đặt: làm mới và dừng
- **Input:** QRP-R2.
- **Output:** làm mới khi mã còn 30 giây và giữ mã cũ tới hết hạn, theo dõi thao tác và trạng thái hiển thị của tab, nút `pairing-show-new`. Một lời gọi tại một thời điểm, trạng thái lỗi không tự gọi, câu "Đang tạo mã QR…" khi đang chờ mà chưa có mã, hủy lời gọi và bỏ kết quả khi đóng panel.
- **Điều kiện bắt đầu:** QRP-T08.
- **Cách kiểm:** TC-QRP-03 (phần giao diện), TC-QRP-18.

## QRP-T10 — Sao chép và tải ảnh
- **Input:** UC-QRP-02, QRP-R3.
- **Output:**
  - Hàm vẽ PNG 720 × 960 chờ `document.fonts.ready`, QR ít nhất 480 × 480 px.
  - Tên file theo số quán, thêm số 0 cho đủ ít nhất 4 chữ số, và giờ hết hạn của quán. Tên quán tối đa 2 dòng, phần dư thay bằng “…”.
  - Nút `pairing-copy-image` và `pairing-download-image`, thông báo khi không sao chép được.
- **Điều kiện bắt đầu:** QRP-T08.
- **Cách kiểm:**
  - TC-QRP-05 (phần file), TC-QRP-06, TC-QRP-21 (phần chữ trong ảnh PNG).
  - Đọc ngược ảnh bằng bộ đọc ở QRP-T11.
  - Kiểm chữ có dấu bằng mắt trên ảnh xuất ra.

## QRP-T11 — Nhập ảnh trên màn ghép
- **Input:** UC-QRP-04, QRP-R6.
- **Output:**
  - `pairing-import-button` và `pairing-import-input` chỉ trên `store-pairing-screen`. Nút chỉ bật khi query phiên quán trả kết quả chưa ghép.
  - Kiểm dung lượng, định dạng theo chữ ký đầu file và số điểm ảnh theo header trước khi giải mã, thu ảnh về 1600 px.
  - Nút và input tắt trong lượt ghép, dùng chung trạng thái lượt ghép của QRP-T07. Mọi lỗi ở bước tải thư viện, đọc file hay giải mã ảnh kết thúc lượt ghép; lỗi tải `jsqr` báo `PAIRING_IMAGE_READER_UNAVAILABLE`.
  - `jsqr` nạp bằng `import()`.
- **Cài thư viện:** trước khi cài `jsqr` 1.4.0, báo dung lượng: khoảng 0,28 MB giải nén, không kéo theo gói nào. Cập nhật hash của `package.json` và `package-lock.json` trong `ci/release-policy.json` trong cùng PR.
- **Điều kiện bắt đầu:** QRP-T07.
- **Cách kiểm:**
  - TC-QRP-05, 07 (f2), (f3), 13, 14 (d), 26, 28 (c).
  - Build xác nhận `jsqr` ở chunk riêng. Ghi kích thước chunk.

## QRP-T12 — Cập nhật tài liệu nhánh docs
- **Output:**
  - `docs/requirements.md` FR-02 thêm cách ghép bằng mã QR.
  - `docs/features.md`.
  - `docs/screens.md`: màn ghép và Cài đặt.
  - `docs/data-model.md`: hai bảng mới.
  - Mục claim an toàn trong `docs/report-source-map.md`.
  - Hồ sơ task và trạng thái tasks.md này.
- **Điều kiện bắt đầu:** phần code tương ứng đã kiểm cục bộ.
- **Cách kiểm:** đối chiếu từng câu mới với file và dòng trên commit đã kiểm. Kiểm link tương đối.

## QRP-T13 — Kiểm giao diện và hồi quy cục bộ
- **Output:**
  - Trạng thái UI audit cho panel và màn ghép ở 1440 × 900 và 568 × 320, thêm vào `ui-audit/config.json`.
  - Hash mới của `ui-audit/config.json` trong `ci/release-policy.json`.
  - Kết quả `npm test`, smoke liên quan, test SQL.
  - Bảng phân loại finding thật hoặc dương tính giả.
- **Phạm vi:** không chạy `ui-audit:update`.
- **Cách kiểm:** selftest UI audit báo 23 finding và `selftest OK` trước khi chạy audit. Ghi lệnh, exit code, số ca, commit.

## QRP-T14 — Review độc lập và hướng dẫn đọc code
- **Output:**
  - Vòng spec: hai reviewer subagent với trọng tâm khác nhau: (a) nghiệp vụ và nhất quán spec; (b) bảo mật, quyền và kiểm thử. Cả hai phải `APPROVE` trước QRP-T00.
  - Vòng code: lặp lại với candidate code cuối. Phần thay đổi của QRP-T16 được review trước khi Linh merge.
  - Đường đọc code ngắn cho Linh.
- **Cách kiểm:** báo cáo reviewer theo mẫu, bảng xử lý finding lưu trên `docs`.

## QRP-T15 — Tích hợp staging và thiết bị thật
- **Input:** QRP-T03, T05, T13 đã đạt cục bộ.
- **Output:**
  - SQL và Edge Function áp lên staging.
  - Preview bật cờ.
  - Biên bản TC-QRP-04, 09 (a), (d), 19, 21 trên quán thử.
- **Phạm vi và quyền:**
  - Cần Linh giao riêng việc áp lên staging và triển khai Preview.
  - Không phát hành lên domain chính trong task này. Việc đó làm ở QRP-T16.
  - TC-QRP-09 (d) đổi Store Key của quán thử. Linh tự thao tác đổi key, giữ key mới trong trình quản lý mật khẩu, và tự chạy lời gọi cần token thật trong terminal của mình. Không ghi Store Key hay token vào biên bản, hồ sơ, commit hay chat.
- **Điều kiện bắt đầu:**
  - Phần server của change `add-employee-pin-attempt-limit` đã áp trên staging, theo thứ tự AI đề xuất ở DEC-QRP-13 và Linh xác nhận ở QRP-T00.
  - Điện thoại mở được bản Preview, không bị màn đăng nhập của Vercel chặn. Nếu bị chặn thì hỏi Linh cách xử lý, không tự tắt bảo vệ.
- **Cách kiểm:**
  - Theo điều kiện chung cho ca staging trong testplan.
  - Ghi model và phiên bản thiết bị, commit, môi trường, kết quả từng ca. Ca nào chưa chạy thì ghi chưa chạy.
  - Dọn theo testplan.

## QRP-T16 — Phát hành lên domain chính
- **Input:** DEC-QRP-12, biên bản QRP-T15, change `add-employee-pin-attempt-limit`.
- **Output:**
  - Một PR code nhỏ trên nhánh topic:
    - `previewBuildEnvironment` ở chế độ demo đặt `VITE_QR_PAIRING=1` và `VITE_PUBLIC_APP_ORIGIN=https://pos-cafe-azure.vercel.app`. Export hằng `domain` của `scripts/project-public-demo.mjs` (module có guard entry ở [dòng 129–131](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/scripts/project-public-demo.mjs#L129-L131), nên import không chạy phát hành); test so giá trị build với hằng này, không đọc text của file.
    - Cổng `api/owner-otp.js` bỏ dòng chặn `redeemPairingCode` trên bản demo. Danh sách action bị chặn trên demo ở dòng 76 giữ nguyên.
    - Test TC-QRP-23 (c2) và TC-QRP-27 (e1) đổi sang mong đợi từ QRP-T16.
    - Hash mới của `scripts/project-preview.mjs`, `api/owner-otp.js` và `scripts/project-public-demo.mjs` trong `ci/release-policy.json`.
  - Linh merge PR, rồi tự chạy workflow "Frontend public demo (manual)" với commit đầu `main` và tự duyệt environment `production`. AI không chạy workflow và không duyệt.
  - Biên bản TC-QRP-29 trên domain chính: commit đã phát hành, người chạy, ngày, thiết bị và kết quả từng bước.
- **Phạm vi và quyền:**
  - Cần Linh giao riêng việc merge và phát hành. Duyệt QRP-T00 không tự cho phép phát hành.
  - Chỉ dùng quán thử. Không ghi Store Key, mã ghép, PIN hay token vào biên bản, hồ sơ, commit hay chat.
- **Điều kiện bắt đầu:**
  - Vòng code QRP-T14 đã `APPROVE` cho candidate code của QRP-T02 đến QRP-T13.
  - QRP-T15 đạt mọi ca trong biên bản. Ca chưa chạy tính là chưa đạt.
  - Phần server của change `add-employee-pin-attempt-limit` đã áp trên staging, và biên bản kiểm của change đó trên staging đạt, gồm ca chặn 15 phút.
- **Điều kiện merge PR và phát hành:**
  - Review PR này `APPROVE`.
  - Phần giao diện của change giới hạn PIN đã có trên domain chính, hoặc được merge để phát hành cùng lượt.
  - Linh xác nhận khóa ingress của bản demo cùng giá trị với khóa ingress của Edge Function trên staging, theo điều kiện cấu hình ở mục Cổng của design. Không ghi giá trị khóa ra đâu.
  - Linh sẵn sàng phát hành ngay sau khi merge. Không merge PR QRP-T16 khi chưa sẵn sàng phát hành: sau khi PR vào `main`, mọi lượt phát hành sau đó, kể cả vì lý do khác, đều bật QR trên domain chính.
- **Cách kiểm:**
  - TC-QRP-23 (c2) và TC-QRP-27 (e1) theo mong đợi từ QRP-T16. TC-QRP-27 (e2), (e3) đạt: sáu action đang bị chặn trên demo vẫn bị chặn, hai action đang mở vẫn được chuyển tiếp.
  - Bước kiểm sau phát hành có sẵn của script (`verifyPublicSite`) đạt.
  - TC-QRP-29.
- **Lùi lại:** nếu TC-QRP-29 lỗi, Linh tắt nhanh bằng cờ Edge Function hoặc gỡ hẳn bằng revert, theo mục Rủi ro của design. Sau khi tắt nhanh, Linh kiểm cờ đã có hiệu lực theo cách ghi ở design và ghi kết quả vào biên bản. AI ghi lỗi vào hồ sơ task và báo lại trước khi phát hành lần nữa.
- **Tài liệu cần cập nhật:** hồ sơ task và trạng thái tasks.md này.
