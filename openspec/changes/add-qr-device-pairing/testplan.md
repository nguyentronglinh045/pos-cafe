# Ca kiểm thử ghép điện thoại bằng mã QR

**Trạng thái.** Kế hoạch ngày 06/12/2026. Ngày 16/12/2026: các ca tự động đã viết và chạy trên `main` (mục "Nơi hiện thực" của từng ca); TC-QRP-25 chạy ở spike QRP-T01; TC-QRP-04, TC-QRP-09 (a), (d) và TC-QRP-21 đạt trên staging ở QRP-T15; TC-QRP-19 và TC-QRP-29 chưa chạy, theo [phiếu test QRP-T16](../../../docs/workflow/tasks/qr-device-pairing-2026-12-06/qrp-t16-production.md). Cột "Nơi hiện thực" điền khi viết test. Kết quả chạy ghi ở biên bản bàn giao, gắn source và môi trường. Kết quả trên mock không thay cho staging hay máy thật.

**Dữ liệu chung.**
- **Quán A:** số quán 12, tên hiển thị "Cà phê Gió", múi giờ `Asia/Ho_Chi_Minh`, `status = active`. Store Key `12-<S_A>`, trong đó `S_A` là chuỗi bí mật 32 ký tự thật của quán (mock dùng một chuỗi 32 ký tự cố định).
- **Quán B:** số quán 13, `active`.
- **Nhân viên quán A:**
  - Chủ A: `owner`.
  - Quản lý A1: `manager`, được cấp thêm `settings.manage`.
  - Quản lý A2: `manager` với quyền mặc định của vai trò, không có `settings.manage`.
  - Thu ngân A: `cashier`.
- **Đồng hồ server:** `T0 = 2026-12-06T08:00:00Z`, tức 15:00 giờ quán.
- **Điều khiển giờ.**
  - Test SQL tiêm giờ bằng cách thay `private.write_clock()` như harness contract hiện có.
  - Mock và test giao diện dùng đồng hồ tiêm được của port mock và đồng hồ giả của trình duyệt.
- **Dò rò Store Key.** Tìm `S_A`, `12-S_A` và `0012-S_A`, không phân biệt hoa thường.
- **Đếm.** Đếm số dòng `private.store_pairing_codes`, `private.store_pairing_attempts` và số yêu cầu mạng trước và sau mỗi ca.

**Điều kiện chung cho ca staging và thiết bị thật** (TC-04, 09, 19, 21 phần staging, 25, 29):
- Chỉ dùng quán thử trên staging có email chủ gắn thẻ `+`. Không dùng quán thật.
- TC-25 chạy theo quyền của QRP-T01. TC-29 chạy theo quyền của QRP-T16, trên domain chính. Các ca còn lại chạy theo quyền của QRP-T15. Không ca nào chờ change giới hạn thử sai PIN, theo DEC-QRP-13.
- Thứ tự người chạy, theo Linh ngày 12/12/2026 (DEC-QRP-14 mục 12): ở mỗi task, ca tự động (đơn vị, thành phần, tích hợp SQL, E2E mock) do AI viết và chạy trước. Ca staging và thiết bị thật chạy sau khi vòng AI đạt và bản đã triển khai lên Preview dùng staging (QRP-T15) hoặc domain chính (QRP-T16). Bước cần secret hoặc token thật do Linh chạy; thao tác trên máy thật do các thành viên khác của nhóm làm.
- Bản Preview build có `VITE_QR_PAIRING=1`, Edge Function có `POS_CAFE_QR_PAIRING_ENABLED=1`. Ghi commit, URL bản Preview đã che, người chạy và ngày. TC-29 dùng bản demo đã phát hành ở QRP-T16 và ghi commit đã phát hành thay cho URL Preview. Mọi máy trong một ca dùng cùng một URL Preview, vì ảnh mã chỉ nhập được trên origin chính hoặc origin đang mở.
- Không ghi Store Key, mã ghép (token trong link mã QR), PIN nhân viên thử, access token, refresh token hay token phiên nhân viên vào biên bản, hồ sơ, commit hay chat. Linh giữ key mới của quán thử trong trình quản lý mật khẩu. Lời gọi cần token thật do Linh chạy trong terminal của mình; AI chỉ đọc kết quả đã che.
- Dọn sau khi chạy:
  - gỡ ghép các máy thử;
  - thu hồi phiên đã cấp;
  - Linh lưu Store Key mới của quán thử vào trình quản lý mật khẩu nếu ca có đổi key, không ghi vào biên bản;
  - để mã và bản ghi đếm tự hết hạn và tự dọn.

## Luồng chính

### TC-QRP-01 — Quản lý được cấp quyền hiện mã
Giao diện + tích hợp · QRP-R1 · UC-QRP-01
- **Tiền điều kiện.** Máy ghép quán A, Quản lý A1 đã nhập PIN, cờ bật, đồng hồ T0.
- **Thực hiện.** Mở Cài đặt, chọn `settings-section-pairing`.
- **Mong đợi.**
  - Có `pairing-qr-image` cỡ ít nhất 240 × 240 CSS px. Đọc QR ra `<origin chính>/#pair-token=<token>` với token 43 ký tự.
  - `pairing-expires-at` = "Hết hạn lúc 15:05", `pairing-countdown` = "Còn 5:00".
  - `pairing-warning` = "Lưu ý: mỗi mã QR dùng được trong 5 phút; ai có mã còn hạn đều ghép được máy vào quán. Không đăng ảnh mã ở nơi công khai." (DEC-QRP-19).
  - `pairing-instructions` = "Quét bằng camera điện thoại, hoặc mở POS Cafe → Đã có quán → Nhập ảnh mã QR."
  - Thêm đúng 1 dòng mã của quán A, với:
    - `issued_by` = Quản lý A1;
    - `expires_at − issued_at` = 300 giây;
    - `key_generation` bằng giá trị hiện tại của quán;
    - `token_hash` = SHA-256 của token.
- **Nơi hiện thực.** Trên `main@b895844`: `src/app/drawers/admin/PairingQrPanel.test.tsx`, `tests/contracts/storePairingCode.local.test.mjs`, `tests/qr-pairing-origin/qr-pairing-origin.spec.ts`, `tests/qr-pairing/qr-pairing-panel.spec.ts`.

### TC-QRP-02 — Ai thấy phần ghép điện thoại
Giao diện · QRP-R1 · UC-QRP-01
- **Thực hiện.** Lần lượt đăng nhập Chủ A, Quản lý A1, Quản lý A2, Thu ngân A và mở Cài đặt nếu được.
- **Mong đợi.**
  - Chủ A và Quản lý A1 thấy `settings-section-pairing`.
  - Quản lý A2 và Thu ngân A không thấy phần này và không có lời gọi RPC tạo mã.
  - Phần quyền phía server kiểm ở TC-QRP-20.
- **Nơi hiện thực.** Trên `main@b895844`: `src/app/drawers/admin/PairingQrPanel.test.tsx`.

### TC-QRP-03 — Tự làm mới và dọn mã hết hạn
Giao diện + mock + tích hợp SQL · QRP-R2, QRP-R8, QRP-R9 · UC-QRP-01
- **Thực hiện.**
  - (a) Mở panel lúc T0 = 15:00:00, có thao tác ở T0+4 phút. Tab đang hiển thị. Tua đồng hồ tới T0+299,999 giây, rồi tới T0+300 giây.
  - (b) Đổi mã cấp lúc T0 ở T0+299 giây, trước khi panel lấy mã mới.
  - (c) Phần SQL: quán A có mã cấp lúc T0 và một mã hết hạn lúc T0−1 giây; quán B có một mã hết hạn. Gọi tạo mã cho quán A lúc T0+100 giây.
- **Mong đợi.**
  - (a) Tới T0+299,999 giây chỉ có lời gọi tạo mã lúc mở panel, và panel vẫn hiện mã cấp lúc T0. Lúc T0+300 giây panel ẩn mã đó và có đúng 1 lời gọi tạo mã mới. Panel hiện token khác token cũ, "Hết hạn lúc 15:10" và "Còn 5:00".
  - (b) Thành công, vì mã chưa tới giờ hết hạn.
  - (c) Sau lời gọi, quán A không còn dòng mã nào có `expires_at ≤` giờ server. Mã cấp lúc T0 vẫn còn. Mã hết hạn của quán B không bị xóa.
- **Nơi hiện thực.** Trên `main@b895844`: `src/app/drawers/admin/PairingQrPanel.test.tsx`, `tests/contracts/storePairingCode.local.test.mjs`.

### TC-QRP-04 — Điện thoại chưa ghép quét mã
E2E mock + tích hợp staging · QRP-R4, QRP-R5 · UC-QRP-03
- **Tiền điều kiện.** Hồ sơ trình duyệt mới, chưa ghép. Mã quán A cấp lúc T0.
- **Thực hiện.** Mở `<origin>/#pair-token=<token>` trong trang mới lúc T0+60 giây.
- **Mong đợi.**
  - Khi yêu cầu `redeemPairingCode` đầu tiên được gửi, `location.href` đã không còn `#`.
  - Màn `store-pairing-screen` hiện "Đang ghép máy bằng mã QR…" ở `pairing-status`. Sau đó có toast "Đã ghép thiết bị" và màn nhập PIN của quán A.
  - Không phản hồi mạng nào chứa chuỗi trong danh sách dò rò Store Key.
  - `redeem_count` tăng 1.
- **Nơi hiện thực.** Trên `main@b895844`: `src/app/qrPairingFlow.test.tsx`, `tests/qr-pairing/qr-pairing-link.spec.ts`. Kết quả phần staging và máy tính đạt ngày 16/12/2026 ở [biên bản QRP-T15](../../../docs/workflow/tasks/qr-device-pairing-2026-12-06/qrp-t15-staging.md).

### TC-QRP-05 — Ghép bằng ảnh tải từ panel
E2E mock · QRP-R3, QRP-R6 · UC-QRP-02, UC-QRP-04
- **Thực hiện.**
  - Trên máy A bấm `pairing-download-image`, lưu file. Trên hồ sơ trình duyệt chưa ghép, chọn file đó ở `pairing-import-input`.
  - Trên mock, lặp lại việc tải ảnh với tên quán dài 120 ký tự, và với một quán số 12345.
- **Mong đợi.**
  - File tên `ghep-may-quan-0012-1505.png`, PNG 720 × 960. Vùng QR trong ảnh ít nhất 480 × 480 px.
  - Ảnh có dòng "Ghép máy vào quán <tên quán>" đúng từng chữ (DEC-QRP-17), dòng "Hết hạn lúc 15:05 06/12/2026" và dòng hướng dẫn.
  - Máy chưa ghép vào màn nhập PIN của quán A.
  - Chọn file ở `pairing-import-input` không tạo request tải script `jsqr` nào: bộ đọc đã có từ lúc tải trang (DEC-QRP-24).
  - Với tên quán 120 ký tự có dấu cách giữa các từ, dòng "Ghép máy vào quán <tên quán>" nằm trong tối đa 2 dòng, dòng đầu bắt đầu bằng "Ghép máy vào quán", dòng thứ hai kết thúc bằng “…”. Quán số 12345 có file `ghep-may-quan-12345-1505.png`.
- **Nơi hiện thực.** Trên `main@b895844`: `src/app/drawers/admin/PairingQrPanel.test.tsx`, `src/app/drawers/admin/pairingQrImage.test.ts`, `src/app/qrPairingFlow.test.tsx`, `src/core/pairingPanelTime.test.ts`, `tests/qr-pairing/qr-pairing-image.spec.ts`, `tests/qr-pairing/qr-pairing-panel.spec.ts`.

### TC-QRP-06 — Sao chép ảnh, không có sao chép link
Giao diện · QRP-R3 · UC-QRP-02
- **Thực hiện.**
  - (a) Chromium có quyền clipboard: bấm `pairing-copy-image`, đọc clipboard.
  - (b) Xóa `window.ClipboardItem` trước khi mở panel, bấm `pairing-copy-image`, rồi bấm `pairing-download-image`.
  - (c) Theo dõi `navigator.clipboard.writeText` và `navigator.clipboard.write` trong suốt (a) và (b).
- **Mong đợi.**
  - (a) Clipboard có 1 mục `image/png`. Đọc QR trong ảnh ra đúng link đang hiện. Màn hình báo "Đã sao chép ảnh mã QR."
  - (b) Hiện "Không sao chép được ảnh. Hãy bấm Tải ảnh." Bấm tải vẫn tải được file PNG.
  - (c) Không có lời gọi `writeText`. Mọi lời gọi `write` chỉ chứa `image/png`.
  - Panel không có nút hay mục menu nào có chữ "link" hoặc "liên kết".
- **Nơi hiện thực.** Trên `main@b895844`: `src/app/drawers/admin/PairingQrPanel.test.tsx`, `tests/qr-pairing/qr-pairing-panel.spec.ts`.

### TC-QRP-07 — Một mã cho nhiều máy
Tích hợp SQL + mock + đơn vị Edge + thành phần + E2E mock · QRP-R1, QRP-R4, QRP-R5 · UC-QRP-03
- **Thực hiện.**
  - (a) Ba hồ sơ trình duyệt chưa ghép, ba IP khác nhau, đổi cùng một token lúc T0+10, T0+20, T0+30 giây.
  - (b) Phần SQL: ba lời gọi đổi cùng một token chạy song song trong ba kết nối.
  - (c) Đơn vị Edge: mock `pairing_redeem_code` trả `storeNo` = 7 và `keyGeneration` = 3. `verifyOtp` của client riêng lỗi ở lần đầu và thành công ở lần sau.
  - (d) Đơn vị Edge: `verifyOtp` lỗi cả hai lần.
  - (e) E2E mock: máy chưa ghép mở link mã quán A. Trong lúc lượt đổi mã đầu chưa xong, đổi `location.hash` sang một link mã hợp lệ khác.
  - (f) E2E mock, máy chưa ghép đang ở màn ghép:
    - (f1) nhập Store Key đúng của quán B rồi bấm "Ghép thiết bị". Trong lúc lượt ghép bằng key chưa xong, đổi `location.hash` sang link mã hợp lệ của quán A;
    - (f2) mở link mã quán A. Trong lúc lượt đổi mã chưa xong, kiểm trạng thái các điều khiển của màn ghép, rồi gõ Store Key đúng của quán B vào ô key và nhấn Enter;
    - (f3) chọn ảnh mã quán A ở `pairing-import-input`. Trong lúc app đang đọc ảnh, đổi `location.hash` sang một link mã hợp lệ khác.
    - (f4) bỏ lượt ghép, bảy biến thể. Ở (f4-a), (f4-b), (f4-c), (f4-g), đặt `window.__qrpBeforeReload = true` trước khi bấm nút: (f4-a) mở link mã quán A, mock giữ lượt đổi mã không trả về, bấm "Quay lại"; (f4-b) nhập Store Key quán B rồi bấm "Ghép thiết bị", mock giữ `pairStore` không trả về, bấm "Chưa có quán? Tạo quán mới"; (f4-c) chọn ảnh mã quán A trong lúc `createImageBitmap` của trang bị giữ không trả về, tức lượt đang ở bước đọc ảnh, bấm "Quay lại"; (f4-d) mở link mã quán A, mock trả `PAIRING_UNAVAILABLE`, sau đó bấm "Quay lại"; (f4-e) nhập Store Key quán B rồi bấm "Ghép thiết bị", mock `pairStore` báo `AppError("AUTH_REQUIRED", "Phiên cửa hàng không hợp lệ.")`, giống adapter Supabase khi đăng nhập bằng key thất bại: `throwIfError(error, "AUTH_REQUIRED")` ở [authRepo.ts dòng 28](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/adapters/supabase/authRepo.ts#L28) dùng câu mặc định của `AUTH_REQUIRED` ([errors.ts dòng 8, 59](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/adapters/supabase/errors.ts#L8-L59)), sau đó bấm "Chưa có quán? Tạo quán mới"; (f4-f) chọn một ảnh không có mã QR, chờ báo `PAIRING_IMAGE_UNREADABLE`, sau đó bấm "Quay lại"; (f4-g) như (f4-b), và `page.addInitScript` làm `sessionStorage.setItem` ném lỗi.
  - (f5) Thành phần, Vitest với jsdom: client Supabase thật tạo bằng `createSupabaseBrowserClient` với fetch giả lập, `SupabaseAuthRepo` thật, `localStorage` của jsdom. Phiên ngoài là phiên do tab khác ghi: test ghi thẳng vào `localStorage` dưới khóa mặc định `sb-<project-ref>-auth-token` tính từ URL của test theo công thức của supabase-js. Trừ (f5-i), sau khi tạo client test chờ `client.auth.initialize()` xong rồi mới mở kênh nghe, đăng ký subscriber và ghi phiên ngoài, để bước khôi phục phiên lúc khởi tạo client không phát thêm tin vào phần trước lúc bấm. Trước mỗi ca, test mở một `BroadcastChannel` cùng tên với khóa đó để nghe, và đăng ký một subscriber `onAuthStateChange` trên client. Tin qua kênh được giao không đồng bộ, nên ngay trước khi gọi `abandonPairingAttempt()`, test chờ tới khi kênh nghe nhận đủ số tin mà phần trước lúc bấm phát ra rồi chốt mốc đếm; sau bước cuối của ca, test chờ 100 ms rồi mới kiểm.
    - (f5-a) Storage trống. Gọi `beginPairingAttempt()`, rồi `pairStore` bằng key quán A. Fetch giả lập trả phiên cho `POST /auth/v1/token?grant_type=password` và giữ lời gọi `permission_get_store_session` không trả về. Gọi `abandonPairingAttempt()`, rồi cho lời gọi đang giữ trả phiên quán A.
    - (f5-b) Ghi phiên ngoài P của quán B. Gọi `beginPairingAttempt()`, rồi `pairStore` bằng key quán C; fetch giả lập giữ `POST /auth/v1/token?grant_type=password`. Gọi `abandonPairingAttempt()`, rồi cho lời gọi đang giữ trả phiên của quán C.
    - (f5-c) Ghi phiên ngoài P. Gọi `beginPairingAttempt()`, rồi `client.auth.refreshSession()`; fetch giả lập trả cặp token mới mang cùng `session_id` với P. Sau đó gọi `abandonPairingAttempt()`.
    - (f5-d) Storage trống. Gọi `beginPairingAttempt()`, rồi `pairStore` bằng key quán A; fetch giả lập trả phiên cho `POST /auth/v1/token?grant_type=password` và giữ `permission_get_store_session`. Sau đó ghi phiên ngoài của quán C, như tab khác vừa ghép xong. Gọi `abandonPairingAttempt()`.
    - (f5-e) Ghi phiên ngoài P. Không gọi `beginPairingAttempt()`. Gọi `abandonPairingAttempt()`.
    - (f5-f) Storage trống. Test bọc `client.auth.initialize` bằng spy: spy gọi hàm gốc, gắn vào promise trả về một bước `.then` đặt `setTimeout(0)`, rồi trả chính promise đó. Gọi `beginPairingAttempt()`, rồi `redeemCode` của `devicePairingPort`; cổng giả trả cặp token, access token có `exp` sau giờ hiện tại của test ít nhất 1 giờ; fetch giả lập giữ `GET /auth/v1/user` của `setSession`. Gọi `abandonPairingAttempt()`, rồi cho `GET /auth/v1/user` trả người dùng của quán A.
    - (f5-g) Như (f5-d), nhưng thay cho phiên của quán C, test ghi thẳng phiên của lượt với cặp token mới cùng `session_id`, như tab khác vừa làm mới phiên đó. Gọi `abandonPairingAttempt()`.
    - (f5-h) Như (f5-f), nhưng cổng giả giữ phản hồi qua lúc bấm: gọi `abandonPairingAttempt()` rồi mới cho cổng trả cặp token.
    - (f5-i) Trước khi tạo client, ghi phiên ngoài P đã hết hạn (`expires_at` ở quá khứ). Tạo client và không chờ `initialize()`; fetch giả lập giữ `POST /auth/v1/token?grant_type=refresh_token` của bước khôi phục phiên. Gọi `beginPairingAttempt()`, rồi `redeemCode`; cổng giả trả ngay cặp token, access token có `exp` sau giờ hiện tại của test ít nhất 1 giờ. Sau khi fetch giả lập của cổng trả về, test chờ 100 ms để `redeemCode` đọc xong phản hồi, rồi mới gọi `abandonPairingAttempt()`. Lần làm mới vẫn bị giữ trong lúc chờ. Sau đó cho lần làm mới đang giữ trả cặp token mới mang cùng `session_id` với P.
  - (f6) Thành phần: màn ghép và `App` với port mock có nhật ký lời gọi, hàm tải lại giả lập tiêm vào như `CompatibilityUpdateGate`.
    - (f6-a) Lần lượt bắt đầu ba lượt ghép: bằng key, bằng link và bằng ảnh. Lượt bằng key và link bị port mock giữ không trả về; lượt bằng ảnh bị giữ ở bước tải bộ đọc ảnh. Trong mỗi lượt, bấm "Quay lại", rồi cho bước đang giữ trả về thành công; ở lượt bằng ảnh, bộ đọc ảnh tải xong và đọc ra token hợp lệ.
    - (f6-b) Không có lượt nào chạy: bấm "Quay lại", rồi ở một lần render khác bấm "Chưa có quán? Tạo quán mới".
    - (f6-c) sessionStorage có `pos-cafe:pairing-target` là `createStore`. Render `App`; mock giữ lần đọc phiên quán đầu tiên. Người dùng bấm "Đã có quán" để sang màn ghép, rồi lần đọc trả chưa ghép.
  - (g) Đơn vị Edge: `pairing_redeem_code` trả `ok: true` với dữ liệu sai, bốn biến thể: thiếu `keyGeneration`; `keyGeneration` là `null`; `keyGeneration` là chuỗi `"3"`; `storeId` không phải UUID.
  - (h) Đơn vị Edge: `pairing_redeem_code` trả `keyGeneration` = 0, và `verifyOtp` thành công ngay lần đầu.
  - (i) Đơn vị Edge: `verifyOtp` lần đầu lỗi với HTTP status 429.
- **Mong đợi.**
  - (a) Cả ba vào quán A. `redeem_count` = 3.
  - (b) Cả ba trả `ok: true`. `redeem_count` = 3.
  - (c) Đúng 1 lời gọi `pairing_redeem_code`, 2 lời gọi `generateLink`, 2 lời gọi `verifyOtp` và 1 lời gọi `pairing_confirm_session`. Lời gọi `pairing_confirm_session` mang đúng `storeId` và `keyGeneration` = 3 mà `pairing_redeem_code` trả. Phản hồi `ok: true` có `accessToken`, `refreshToken` và `storeNo` = 7.
  - (d) Đúng 2 lời gọi `generateLink`, 2 lời gọi `verifyOtp` và 0 lời gọi `pairing_confirm_session`. Phản hồi `PAIRING_UNAVAILABLE`, không có token.
  - (e) Có đúng 1 yêu cầu `redeemPairingCode`, mang token đầu. Thanh địa chỉ sạch sau cả hai lần đổi fragment. Máy vào quán A.
  - (f1) 0 yêu cầu `redeemPairingCode`. Máy vào quán B bằng key. Thanh địa chỉ sạch.
  - (f2) Nút "Ghép thiết bị" và `pairing-import-button` bị tắt. Ô Store Key, "Quay lại" và "Chưa có quán? Tạo quán mới" vẫn bật. Nhấn Enter không gọi `pairStore`, và có đúng 1 yêu cầu `redeemPairingCode`.
  - (f3) Có đúng 1 yêu cầu `redeemPairingCode`, mang token đọc từ ảnh. Thanh địa chỉ sạch.
  - (f4) Ở (f4-a), (f4-b), (f4-c), (f4-g): không có hộp thoại hỏi lại; có sự kiện `load` mới và `window.__qrpBeforeReload` không còn, tức trang đã tải lại. Địa chỉ không có `#`. Trang mới không gửi yêu cầu ghép nào, không hiện "Đã ghép thiết bị" và không mở màn nhập PIN. Ở (f4-a), (f4-c), (f4-g) app hiện màn chào; ở (f4-b) app hiện màn tạo quán. Ở (f4-a), (f4-b), (f4-c), (f4-g), nhật ký mock của trang mới không có `unpairStore`, và sau khi màn đích hiện, sessionStorage không còn `pos-cafe:pairing-target`. Ở (f4-d), (f4-e), (f4-f): lượt ghép đã kết thúc trước khi bấm, nên không tải lại trang (`window.__qrpBeforeReload` vẫn còn nếu đặt) và không ghi màn đích. "Ghép thiết bị" và `pairing-import-button` bật lại sau lỗi. Ở (f4-d), trước khi bấm, `pairing-status` hiện câu lỗi của `PAIRING_UNAVAILABLE`; bấm thì app hiện màn chào. Ở (f4-e), câu lỗi của luồng key hiện ở helperText của ô "Store Key" như hiện nay, qua `toToastError` ([StorePairingScreen.tsx dòng 45–47, 85](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/screens/StorePairingScreen.tsx#L45-L85)); bấm thì app hiện màn tạo quán. Ở (f4-f), `pairing-status` hiện câu lỗi của `PAIRING_IMAGE_READER_UNAVAILABLE`; bấm thì app hiện màn chào.
  - (f5-a) Ngay sau `abandonPairingAttempt()`, `localStorage` không còn khóa phiên. Cuối ca vẫn không còn khóa phiên.
  - (f5-b) Cuối ca, giá trị khóa phiên trong `localStorage` giống hệt P. Không có `POST /auth/v1/logout`.
  - (f5-c) Cuối ca, `localStorage` giữ phiên P với cặp token sau lần làm mới.
  - (f5-d) Cuối ca, giá trị khóa phiên giống hệt phiên của quán C mà test đã ghi.
  - (f5-e) `localStorage` giữ nguyên P.
  - (f5-f) Spy được gọi đúng 1 lần. Khi callback `setTimeout(0)` do spy đặt chạy, fetch giả lập đã nhận `GET /auth/v1/user`. Ngay sau `abandonPairingAttempt()` và cuối ca, `localStorage` không có khóa phiên. Không có `POST /auth/v1/logout`.
  - (f5-g) Ngay sau `abandonPairingAttempt()`, `localStorage` không còn khóa phiên.
  - (f5-h) 0 lời gọi `GET /auth/v1/user`. `localStorage` không có khóa phiên. Không có `POST /auth/v1/logout`.
  - (f5-i) Sau lúc bấm, fetch giả lập không nhận yêu cầu nào tới `/auth/v1/` ngoài lần làm mới đang giữ: 0 lời gọi `GET /auth/v1/user`, không có `POST /auth/v1/token` mới, không có `POST /auth/v1/logout`. Giá trị khóa phiên trong `localStorage` giống hệt P.
  - (f5) Ở mọi ca, `abandonPairingAttempt()` không gửi yêu cầu mạng nào. Sau lời gọi đó: `client.auth.getSession()` trả phiên rỗng; số tin kênh nghe nhận không tăng so với mốc đã chốt; subscriber đã đăng ký không được gọi lần nào; mọi lần supabase-js gọi `setItem` hay `removeItem` không làm đổi `localStorage`.
  - (f6-a) Ở mỗi lượt, `beginPairingAttempt` được gọi đúng 1 lần, trước mọi bước khác của lượt (`pairStore`, `redeemCode` hoặc tải bộ đọc ảnh). Khi bấm, `abandonPairingAttempt` được gọi đúng 1 lần, trước hàm tải lại; sessionStorage có `pos-cafe:pairing-target` là `landing`; hàm tải lại được gọi đúng 1 lần. Lớp che "Đang tải lại…" hiện, có z-index lớn hơn container của `Toaster`, và chỉ có một nút "Tải lại"; bấm nút này gọi hàm tải lại thêm 1 lần. Sau khi bước đang giữ trả về: không có "Đã ghép thiết bị" và màn hình không đổi; ở lượt bằng ảnh, 0 lời gọi `redeemCode`.
  - (f6-b) Không gọi `abandonPairingAttempt` hay hàm tải lại; app chuyển màn như hiện nay.
  - (f6-c) App ở màn ghép, không mở màn tạo quán. sessionStorage không còn `pos-cafe:pairing-target`.
  - (g) 0 lời gọi `generateLink`. Phản hồi `PAIRING_UNAVAILABLE`, không có token.
  - (h) 1 lời gọi `generateLink`, 1 lời gọi `verifyOtp`; lời gọi `pairing_confirm_session` mang `keyGeneration` = 0. Phản hồi `ok: true`.
  - (i) 1 lời gọi `generateLink`, 1 lời gọi `verifyOtp`, 0 lời gọi `pairing_confirm_session`. Phản hồi `PAIRING_UNAVAILABLE`, không có token.
  - Việc Auth có thay token khi nhiều máy quét cùng lúc hay không được đo ở TC-QRP-25.
- **Nơi hiện thực.** Trên `main@b895844`: `scripts/qr-pairing-edge.test.mjs`, `src/adapters/supabase/pairingAttemptStorage.test.ts`, `src/app/qrPairingFlow.test.tsx`, `tests/contracts/storePairingCode.local.test.mjs`, `tests/qr-pairing/qr-pairing-image.spec.ts`, `tests/qr-pairing/qr-pairing-link.spec.ts`.

## Luồng ngoại lệ

### TC-QRP-08 — Mã đã quá hạn
Tích hợp SQL + E2E mock · QRP-R2, QRP-R8 · UC-QRP-03
- **Thực hiện.** Đổi mã cấp lúc T0 vào lúc T0+301 giây.
- **Mong đợi.**
  - Phản hồi `PAIRING_CODE_INVALID`.
  - Màn hiện "Mã QR đã hết hạn hoặc không còn hiệu lực. Nhờ quản lý mở mã mới trong Cài đặt."
  - Ô `store-key-input` và nút `pairing-import-button` vẫn dùng được.
  - `redeem_count` không đổi.
- **Nơi hiện thực.** Trên `main@b895844`: `src/app/qrPairingFlow.test.tsx`, `tests/contracts/storePairingCode.local.test.mjs`, `tests/qr-pairing/qr-pairing-link.spec.ts`.

### TC-QRP-09 — Đổi Store Key
Tích hợp SQL + staging · QRP-R1, QRP-R5, QRP-R8 · UC-QRP-01, UC-QRP-03
- **Thực hiện.**
  - (a) Cấp mã lúc T0. Lượt đổi key chuyển sang `applied` lúc T0+30 giây. Đổi mã lúc T0+60 giây.
  - (b) Cấp mã lúc T0. Tạo lượt đổi key `pending`. Harness dùng bảng giả `auth.sessions` như ở (c). Đổi mã, rồi gọi RPC tạo mã trong hai trạng thái:
    - (b1) lượt đổi đã qua pha `dispatch`, chưa `applied`; phiên của người gọi đã bị xóa khỏi `auth.sessions`, như sau khi đổi mật khẩu;
    - (b2) lượt đổi chưa qua pha `dispatch`; phiên của người gọi còn trong `auth.sessions`.
  - (c) Harness có bảng giả `auth.sessions`. Lượt đổi key có `resolved_at` = T0+30,200 giây và `applied_at` = T0+30,700 giây. Phiên P1 tạo trước lúc đổi và bị xóa khỏi `auth.sessions` lúc T0+30,200 giây, như khi đổi mật khẩu. Phiên P2 tạo sau `applied_at`. Gọi RPC tạo mã bằng JWT giả lần lượt với các claim dưới đây, đặt qua `request.jwt.claims` như harness hiện có:
    - (c1) `session_id` = P1, `iat` = T0+29 giây;
    - (c2) `session_id` = P1, `iat` = T0+30 giây: token làm mới ngay trước lúc đổi mật khẩu, cùng giây với `applied_at`;
    - (c3) `session_id` = P2, `iat` = T0+30 giây: máy ghép lại trong cùng giây với `applied_at`;
    - (c4) JWT không có `session_id`;
    - (c5) `session_id` là phiên còn sống của tài khoản quán B, `sub` là quán A;
    - (c6) `session_id` là chuỗi không phải UUID, ví dụ `khong-phai-uuid`.
  - (d) Staging, quán thử, trong QRP-T15:
    - máy D1 ghép bằng key trước khi đổi key; Quản lý A1 nhập PIN trên D1;
    - trước khi Chủ A đổi key, Linh chép access token, refresh token và token phiên nhân viên của D1 vào biến môi trường của terminal. Sau khi đổi key, SDK trên D1 làm mới thất bại và có thể xóa phiên khỏi bộ nhớ, nên không lấy token sau bước này. Lúc chép, access token phải còn ít nhất 10 phút; script giải mã `exp` tại chỗ và chỉ in số giây còn lại, không in token;
    - Chủ A đổi key trên máy D2, rồi bấm "Dùng key mới trên máy này" ngay khi thấy key mới;
    - sau `applied`, Linh chạy script trong terminal của mình: thử làm mới phiên của D1, rồi gọi thẳng RPC tạo mã qua HTTP bằng access token còn hạn và token phiên nhân viên của D1. Script đọc HTTP status và body thô, không dùng bảng đổi mã lỗi của app, và chỉ in HTTP status, trường `ok` và mã lỗi. Nếu tạo mã hoặc làm mới phiên thành công trái mong đợi, script chỉ in "có mã mới" hoặc "làm mới thành công", không in `data.token`, access token hay refresh token. Token chỉ nằm trong biến môi trường của lượt chạy, không ghi ra file hay chat;
    - Linh chạy truy vấn chỉ đọc trong SQL Editor của staging, đếm dòng `auth.sessions` của tài khoản quán thử có `created_at` trước `applied_at` của lượt đổi. Truy vấn không cần token;
    - Chủ A nhập PIN trên D2 và tạo mã ngay qua panel.
    - Lượt chạy ngày 16/12/2026: Linh chọn để script Playwright điều khiển D1 giữ ba token trên trong bộ nhớ thay cho biến môi trường terminal; script đóng D1 ngay sau khi đọc token, không in hay ghi token. Xem [biên bản QRP-T15](../../../docs/workflow/tasks/qr-device-pairing-2026-12-06/qrp-t15-staging.md).
  - (e) Phần SQL, gọi `pairing_confirm_session` bằng vai trò `service_role`. Không ca nào ghi dòng nào.
    - (e1) quán A `active`, không có lượt đổi key, `p_key_generation` bằng thế hệ hiện tại;
    - (e2) quán A có lượt đổi key `pending`;
    - (e3) lượt đổi key đã `applied`, `p_key_generation` là thế hệ trước lượt đổi;
    - (e4) lượt đổi key đã `completed`, `p_key_generation` bằng thế hệ hiện tại;
    - (e5) quán A tạm ngưng, không có lượt đổi key;
    - (e6) `p_store` không tồn tại;
    - (e7) gọi bằng vai trò `authenticated` và `anon`;
    - (e8) quán A `active`, không có lượt đổi key, `p_key_generation` là null;
    - (e9) lượt đổi key đã `applied`, chưa `completed`, `p_key_generation` bằng thế hệ hiện tại.
  - (f) Phần SQL, hai kết nối, dùng harness của [ownerStoreKeyRotation.local.test.mjs](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/tests/contracts/ownerStoreKeyRotation.local.test.mjs) để gọi `private.owner_begin_store_key_rotation`:
    - (f1) kết nối 1 mở giao dịch, bắt đầu lượt đổi key cho quán A và chưa commit. Kết nối 2 gọi `pairing_confirm_session` cho quán A. Sau đó kết nối 1 commit;
    - (f2) kết nối 1 mở giao dịch, gọi `pairing_confirm_session` cho quán A và chưa commit. Kết nối 2 bắt đầu lượt đổi key cho quán A. Sau đó kết nối 1 commit.
  - (g) Phần SQL: lượt đổi key của quán A đã `applied`, chưa `completed`. Cấp mã với thế hệ hiện tại, rồi đổi mã.
- **Mong đợi.**
  - (a) `PAIRING_CODE_INVALID`, không có phiên mới. Key mới vẫn ghép được bằng ô nhập.
  - (b) Đổi mã trả `PAIRING_CODE_INVALID`. Ở cả (b1) và (b2), tạo mã trả `PAIRING_ROTATION_PENDING`, không trả `AUTH_REQUIRED`; panel hiện "Lượt đổi Store Key đang được xử lý. Tạm thời chưa tạo được mã QR." Không có dòng mã mới, `redeem_count` không đổi.
  - (c1), (c2), (c4), (c5), (c6) `AUTH_REQUIRED`, không có dòng mã mới. (c6) không gây lỗi ép kiểu `22P02`.
  - (c3) thành công, có 1 dòng mã với thế hệ key mới.
  - (d) Làm mới phiên D1 thất bại. Số dòng `auth.sessions` của quán thử tạo trước `applied_at` là 0. RPC tạo mã bằng token của D1 trả HTTP 200 với body có mã `AUTH_REQUIRED`, không có dòng mã mới. HTTP 401 nghĩa là access token đã hết hạn trước khi tới bước kiểm phiên: ca chưa đạt và phải chạy lại. D2 tạo được mã, không gặp `AUTH_REQUIRED`. Biên bản chỉ ghi mã kết quả và HTTP status, không ghi token.
  - (e1), (e4), (e9) `{ ok: true }`. (e2), (e3), (e6), (e8) `PAIRING_CODE_INVALID`. (e5) `PAIRING_STORE_SUSPENDED`. (e7) bị từ chối quyền execute. Số dòng `store_pairing_codes`, `store_pairing_attempts` và `store_key_rotations` không đổi.
  - (f1) Lời gọi của kết nối 2 chờ tới khi kết nối 1 commit, rồi trả `PAIRING_CODE_INVALID`.
  - (f2) Lượt đổi key của kết nối 2 chờ tới khi kết nối 1 commit. Kết nối 1 nhận `{ ok: true }`.
  - (g) Đổi mã trả `ok: true` với `keyGeneration` bằng thế hệ hiện tại.
  - Phần staging chạy (a) và (d), trên quán thử.
- **Nơi hiện thực.** Trên `main@b895844`: `tests/contracts/storePairingCode.local.test.mjs`. Kết quả (a), (d) trên staging đạt ngày 16/12/2026 ở [biên bản QRP-T15](../../../docs/workflow/tasks/qr-device-pairing-2026-12-06/qrp-t15-staging.md).

### TC-QRP-10 — Quán tạm ngưng
Tích hợp SQL + giao diện · QRP-R1, QRP-R8 · UC-QRP-01, UC-QRP-03
- **Thực hiện.**
  - (a) Cấp mã lúc T0, chuyển quán A sang `suspended`, đổi mã lúc T0+60 giây.
  - (b) Gọi RPC tạo mã khi quán đang `suspended`.
  - (c) Cấp mã lúc T0, chuyển quán A sang `suspended`, đổi mã lúc T0+301 giây.
- **Mong đợi.**
  - (a) Trả `PAIRING_STORE_SUSPENDED`, điện thoại hiện "Quán đang tạm ngưng nên chưa ghép được máy."
  - (b) RPC báo `STORE_SUSPENDED`, client ánh xạ sang `PAIRING_STORE_SUSPENDED` và hiện cùng câu, không có dòng mã mới.
  - (c) Trả `PAIRING_CODE_INVALID`: mã hết hạn được kiểm trước trạng thái quán.
- **Nơi hiện thực.** Trên `main@b895844`: `src/app/drawers/admin/PairingQrPanel.test.tsx`, `src/app/qrPairingFlow.test.tsx`, `tests/contracts/storePairingCode.local.test.mjs`.

### TC-QRP-11 — Token sai hoặc không tồn tại
Đơn vị Edge + tích hợp SQL + E2E mock · QRP-R5, QRP-R8, QRP-R9 · UC-QRP-03
- **Dữ liệu.**
  - Gửi tới Edge Function với IP đã ký hợp lệ:
    - `"abc"` (3 ký tự);
    - một chuỗi 44 ký tự;
    - một chuỗi 43 ký tự có dấu `+`;
    - một token 43 ký tự hợp lệ chưa từng cấp.
  - Mở trên máy chưa ghép:
    - `/#pair-token=abc`;
    - `/#pair-token=<token hợp lệ>&x=1`.
- **Mong đợi.**
  - Bốn yêu cầu Edge đều trả HTTP 400 `PAIRING_CODE_INVALID`.
  - Ba token sai định dạng không tạo lời gọi RPC và không tạo bản ghi đếm.
  - Token chưa cấp tạo đúng 1 bản ghi đếm.
  - Hai link trên máy chưa ghép: thanh địa chỉ sạch, màn ghép hiện câu của `PAIRING_CODE_INVALID`, 0 yêu cầu `redeemPairingCode`.
- **Nơi hiện thực.** Trên `main@b895844`: `scripts/qr-pairing-edge.test.mjs`, `src/app/qrPairingFlow.test.tsx`, `tests/contracts/storePairingCode.local.test.mjs`, `tests/qr-pairing/qr-pairing-link.spec.ts`.

### TC-QRP-12 — Lỗi ingress, lỗi cấp phiên và lệch số quán
Đơn vị Edge + đơn vị adapter + thành phần · QRP-R5, QRP-R8, QRP-R9, QRP-R11 · UC-QRP-03
- **Thực hiện.**
  - Ingress, mỗi ca dùng token hợp lệ còn hạn:
    - (c1) thiếu cả ba header ingress;
    - (c2) IP hợp lệ nhưng chữ ký sai;
    - (c3) `x-pos-cafe-time` lệch 30.001 giây;
    - (c4) chữ ký tính trên body khác;
    - (c5) IP bị sửa sau khi ký.
  - Cấp phiên:
    - (a) giả lập `generateLink` lỗi;
    - (b) giả lập timeout 12 giây;
    - (f) `generateLink` trả `user.id` khác `storeId`;
    - (g) `generateLink` trả `verification_type` khác `magiclink`.
    - (j) `verifyOtp` ở Edge trả phiên có `user.id` khác `storeId`.
    - (k) `pairing_confirm_session` trả `PAIRING_CODE_INVALID`.
    - (k2) `pairing_confirm_session` trả `PAIRING_STORE_SUSPENDED`.
    - (l) `pairing_confirm_session` lỗi hoặc quá thời gian chờ.
    - (m) Như (k), và `admin.signOut` cũng lỗi.
  - Client:
    - (d) `setSession` thành công nhưng phiên có `storeNo` = 13 trong khi server trả 12.
    - (h) `SupabaseAuthRepo` thật với fetch giả lập: `setSession` thành công, `permission_get_contract` đạt, `permission_get_store_session` lỗi mạng.
    - (h2) Như (h), và yêu cầu đăng xuất `/logout` cũng lỗi mạng. Lúc mutation làm mới query phiên quán thì mạng đã có lại. Sau đó người dùng bấm "Quay lại".
    - (h3) `setSession` thành công nhưng `permission_get_contract` trả phiên bản hợp đồng khác, nên `getStoreSession` ném `WRITE_PROTOCOL_UNSUPPORTED`.
    - (h4) `SupabaseAuthRepo` thật với fetch giả lập: `setSession` thành công, `permission_get_contract` lỗi mạng, yêu cầu đăng xuất `/logout` cũng lỗi mạng. Sau đó dựng lại app như sau khi bấm "Tải lại ứng dụng" của màn yêu cầu cập nhật: mạng đã có lại, đặt lại các store trong bộ nhớ (`useAppStore`, `usePermissionSession`) và tạo `QueryClient` mới, giữ nguyên localStorage và sessionStorage.
    - (i) Đơn vị adapter, đồng hồ giả: POST `/api/owner-otp` không bao giờ trả về.
    - (n) `SupabaseAuthRepo` thật với fetch giả lập: cổng trả cặp token, `GET /auth/v1/user` của `setSession` lỗi mạng. Access token giả có `exp` sau giờ của đồng hồ giả ít nhất 1 giờ, để `setSession` đi qua `GET /auth/v1/user` thay vì làm mới phiên.
  - Cờ:
    - (e) cờ server tắt.
- **Mong đợi.**
  - Mọi trường hợp, trừ (h3), (h4), (k), (k2) và (m), trả `PAIRING_UNAVAILABLE`, điện thoại hiện "Chưa ghép được máy lúc này. Hãy quét lại mã QR hoặc nhập lại ảnh mã."
  - (c1)–(c5) và (e): 0 lời gọi RPC, 0 bản ghi đếm.
  - (a), (b), (f), (g): đúng 1 lời gọi `pairing_redeem_code`, 0 lời gọi `verifyOtp` và `pairing_confirm_session`. Không trả token nào.
  - (j): đúng 1 lời gọi `admin.signOut(access_token, "local")` cho phiên đó, 0 lời gọi `pairing_confirm_session`. Không trả token nào.
  - (k): HTTP 400 `PAIRING_CODE_INVALID`; (k2): HTTP 403 `PAIRING_STORE_SUSPENDED`. Cả hai có đúng 1 lời gọi `admin.signOut(access_token, "local")` trước khi trả và không trả token. Điện thoại hiện câu của mã lỗi đó, 0 lời gọi `setSession`.
  - (l): đúng 1 lời gọi `admin.signOut`, không trả token.
  - (m): vẫn trả HTTP 400 `PAIRING_CODE_INVALID`, không trả token.
  - (n): storage không có phiên, 0 lời gọi `permission_get_store_session`.
  - (d), (h), (n) gọi đăng xuất cục bộ trước khi báo, và cuối ca không còn phiên.
  - (h2) Vẫn báo `PAIRING_UNAVAILABLE` đúng câu. Query phiên quán được làm mới và trả phiên quán A. Màn ghép đứng yên; sau khi bấm "Quay lại", app vào màn nhập PIN của quán A. Không có màn nào kẹt mà không có lối ra.
  - (h3) Có đăng xuất cục bộ, adapter giữ mã `WRITE_PROTOCOL_UNSUPPORTED`, app mở màn yêu cầu cập nhật ứng dụng và không hiện câu "Hãy quét lại mã QR…".
  - (h4) Có gọi đăng xuất cục bộ. Adapter trả `WRITE_PROTOCOL_UNSUPPORTED`, app mở màn yêu cầu cập nhật ứng dụng và không hiện câu "Hãy quét lại mã QR…". Sau khi dựng lại app, màn yêu cầu cập nhật không còn và app vào màn nhập PIN của quán A.
  - (i) Lúc 19 999 ms request chưa bị hủy. Lúc 20 000 ms request bị hủy qua signal và adapter báo `PAIRING_UNAVAILABLE`. 0 lời gọi `setSession`, adapter không tự chạy lại lượt đổi mã, không có phiên.
  - Log của Edge và của cổng không chứa token ghép, `hashed_token`, access token, refresh token, email hay `action_link`.
- **Nơi hiện thực.** Trên `main@b895844`: `scripts/qr-pairing-edge.test.mjs`, `src/adapters/supabase/devicePairingPort.test.ts`.

### TC-QRP-13 — Ảnh không dùng được
Giao diện · QRP-R6 · UC-QRP-04
- **Dữ liệu.**
  - (a) PNG 10.485.761 byte.
  - (b) File PDF đổi đuôi `.png`.
  - (c) Ảnh phong cảnh không có QR.
  - (d) QR chứa `https://example.com/khuyen-mai`.
  - (e) QR chứa link mã ghép nhưng origin là một domain preview khác origin chính và origin đang mở.
  - (f) PNG đúng 10.485.760 byte chứa mã còn hạn của quán A.
  - (g) PNG 8000 × 6000 điểm ảnh (48 triệu), dưới 10 MB.
  - (h) GIF nhiều khung, khung đầu chứa mã còn hạn của quán A.
  - (i) PNG một màu dưới 10 MB, header IHDR khai 20000 × 20000 điểm ảnh.
  - (j) PNG có chữ ký PNG đúng nhưng header IHDR bị cắt cụt.
  - (k) QR chứa link mã ghép đúng origin và token, thêm phần đệm vào cuối chuỗi cho đủ 2049 ký tự.
  - (l) Đơn vị `readImageDimensions`: một ảnh mẫu nhỏ cho mỗi định dạng PNG, JPEG baseline, JPEG progressive (SOF2) có bảng DHT đứng trước SOF, GIF, WebP (VP8, VP8L, VP8X), BMP header 40 byte và BMP header 12 byte.
  - (m) JPEG dưới 10 MB có ảnh thu nhỏ EXIF 160 × 120 trong APP1, còn SOF của ảnh chính khai 8000 × 6000.
  - (n) BMP header 40 byte khai rộng 8000, cao −6000 (lưu từ trên xuống).
  - (o) GIF khung logic 1 × 1, khung ảnh đầu khai 20000 × 20000.
  - (p) BMP header 40 byte khai rộng 0.
  - (q) PNG chứa mã còn hạn của quán A, đối tượng `File` có `type` rỗng.
  - (r) Ảnh (f), nhưng bộ đọc ảnh bị giả lập không nạp được. Chỉ chạy ở test thành phần (Vitest), vì từ DEC-QRP-24 `jsqr` nằm trong gói tải ban đầu và trình duyệt không còn request riêng để chặn.
- **Mong đợi.**
  - (a) `PAIRING_IMAGE_TOO_LARGE`. (b), (c), (g), (i), (j), (m), (n), (o), (p) `PAIRING_IMAGE_UNREADABLE`. (d), (e), (k) `PAIRING_IMAGE_NOT_POS`.
  - (a)–(e), (g), (i)–(k), (m)–(p): hiện đúng câu ở design.md, không có yêu cầu `redeemPairingCode`, không có yêu cầu nào tới `example.com`.
  - (g), (i), (j), (m), (n), (o), (p): 0 lời gọi `createImageBitmap`.
  - (k): bước phân tích URL không được gọi (kiểm bằng spy).
  - (f), (h), (q): được đọc và có đúng 1 yêu cầu `redeemPairingCode`.
  - (r) `PAIRING_IMAGE_READER_UNAVAILABLE`, "Chưa tải được bộ đọc ảnh. Hãy kiểm tra mạng rồi tải lại trang để thử lại." 0 yêu cầu `redeemPairingCode`. Lượt ghép kết thúc: "Ghép thiết bị" và `pairing-import-button` bật lại; ô Store Key và "Quay lại" vẫn bật, như suốt lượt ghép.
  - (l) Trả đúng rộng và cao của từng ảnh mẫu, không giải mã ảnh. (p) ở mức đơn vị: `readImageDimensions` trả `null`.
- **Nơi hiện thực.** Trên `main@b895844`: `src/app/pairingImageReader.test.ts`, `src/app/qrPairingFlow.test.tsx`, `src/core/imageDimensions.test.ts`, `src/core/pairingLink.test.ts`, `tests/qr-pairing/qr-pairing-image.spec.ts`.

### TC-QRP-14 — Máy đã ghép gặp mã
E2E mock + đơn vị · QRP-R4, QRP-R5, QRP-R7 · UC-QRP-03, UC-QRP-04, UC-QRP-05
- **Thực hiện.**
  - (a) Máy ghép quán B, đang ở màn PIN. Mở link mã còn hạn của quán A trong trang mới.
  - (b) Máy ghép quán A, nhân viên đang trong POS. Đổi `location.hash` sang link mã quán A trong cùng trang.
  - (c) Máy đang `rePairingStore` sau khi đổi key, query phiên quán vừa bị xóa và chưa có kết quả. Đổi `location.hash` sang link mã trong cùng trang, rồi cho lượt ghép lại thất bại.
  - (d) Máy ghép quán B, đang ở màn chào. Bấm `go-store-pairing` trước khi query phiên quán trả kết quả, rồi thử nhập ảnh mã quán A.
  - (e) Đơn vị: `pairStoreByCodeForSession` khi `getStoreSession()` trả phiên quán B.
  - (f) Máy ghép quán B, mở `/#pair-token=abc`.
  - (g) Quán của máy đang tạm ngưng, mở link mã quán A.
  - (h1) Máy chưa ghép đang ở bước đầu của màn tạo quán, mở từ màn chào. Đổi `location.hash` sang link mã quán A trong cùng trang. Sau đó bấm "Quay lại" rồi đổi `location.hash` sang link đó lần nữa.
  - (h2) Máy chưa ghép, sessionStorage của tab có lượt tạo quán dở dang. Tải trang bằng link mã quán A. Sau đó rời màn tạo quán bằng "Trang đầu" rồi đổi `location.hash` sang link đó lần nữa.
  - (h3) Quán của máy đang tạm ngưng, sessionStorage của tab có lượt tạo quán dở dang. Tải trang bằng link mã quán A.
  - (h4) Máy ghép quán B, sessionStorage của tab có lượt tạo quán dở dang. Tải trang bằng link mã quán A.
  - (i) Máy chưa ghép, query phiên quán trả lỗi mạng, mở link mã quán A.
- **Mong đợi.**
  - Mọi ca: thanh địa chỉ sạch, quán đang ghép không đổi. 0 yêu cầu `redeemPairingCode`, trừ lần mở link sau khi rời màn tạo quán ở (h1), (h2).
  - (a), (b), (c), (f), (h4) hiện "Máy này đã ghép với một quán. Muốn dùng mã QR, hãy bấm “Gỡ ghép thiết bị này” ở màn nhập PIN rồi quét lại."
  - (b) Nhân viên đang đăng nhập và màn POS giữ nguyên.
  - (c) Thông báo hiện ngay, không chờ query. Sau khi lượt ghép lại thất bại vẫn 0 yêu cầu `redeemPairingCode`.
  - (d) `pairing-import-button` bị tắt tới khi query xong. Query trả phiên quán B thì nút vẫn tắt và màn ghép giữ nguyên; app không tự chuyển màn, giống hiện trạng (App.tsx dòng 65).
  - (e) Báo `PAIRING_ALREADY_PAIRED`, port `redeemCode` không được gọi.
  - (g), (h3) không hiện thông báo, màn hiện tại giữ nguyên.
  - (h1), (h2) màn tạo quán giữ nguyên và hiện "Tab này đang ở màn tạo quán nên chưa dùng được mã QR. Hãy rời màn tạo quán rồi quét lại mã, hoặc mở mã trong tab mới." (h2) màn tạo quán được khôi phục, và token không được đem đi đổi trước bước khôi phục. Ở (h1), (h2), lần mở link sau khi rời màn tạo quán có đúng 1 yêu cầu `redeemPairingCode` và máy vào quán A.
  - (i) Chỉ có toast lỗi sẵn có của query, không có thêm thông báo của luồng mã.
  - Ngoài `store-pairing-screen`, không màn nào có `pairing-import-button`.
- **Nơi hiện thực.** Trên `main@b895844`: `src/app/qrPairingFlow.test.tsx`, `src/features/session/sessionFlow.test.ts`.

### TC-QRP-15 — Lỗi khi tạo mã trên máy tính
Giao diện + tích hợp mock · QRP-R1 · UC-QRP-01
- **Thực hiện.**
  - (a) Thu hồi `settings.manage` của Quản lý A1 khi panel đang mở rồi chờ làm mới.
  - (b) Cho phiên nhân viên hết hạn.
  - (c) Ngắt mạng khi tạo mã.
  - (d) Xóa phiên quán của máy rồi chờ làm mới. Lời gọi RPC đi bằng vai trò `anon` và nhận HTTP 401 hoặc SQLSTATE `42501`.
  - (e) Panel của Chủ A đang mở. Fixture phía server chuyển phiên nhân viên đó sang `required_pin_change`, rồi chờ làm mới. Màn bắt buộc đổi PIN chỉ hiện khi app biết trạng thái này, nên ca bắt đầu từ lúc panel đang mở.
  - (f) Tắt vai trò `manager` trong danh mục quyền rồi để Quản lý A1 tạo mã.
  - (g) Mức adapter hoặc mock: RPC trả `INITIAL_SEED_NOT_READY`. Không dựng qua giao diện, vì quán chưa xong dữ liệu ban đầu bị `ServerInitialSeedGate` chặn trước khi mở được Cài đặt (App.tsx dòng 107).
  - (h) Server trả một mã lỗi lạ.
- **Mong đợi.**
  - (a) `FORBIDDEN`, "Bạn không có quyền thực hiện thao tác này."
  - (b) `EMPLOYEE_SESSION_REQUIRED`, "Phiên nhân viên không còn hợp lệ. Vui lòng đăng nhập lại."
  - (c), (h) `PAIRING_UNAVAILABLE`, "Chưa tạo được mã QR. Vui lòng thử lại." kèm nút "Thử lại".
  - (d) `AUTH_REQUIRED`, "Phiên ghép thiết bị không còn hợp lệ. Vui lòng ghép lại." Panel không tự gỡ ghép máy.
  - (e) `PIN_CHANGE_REQUIRED`, "Bạn cần đổi PIN trước khi sử dụng quán."
  - (f) `EMPLOYEE_ROLE_UNAVAILABLE`, "Vai trò này chưa được hỗ trợ trên ứng dụng."
  - (g) Adapter giữ `INITIAL_SEED_NOT_READY`; panel mock hiện "Quán đang chuẩn bị dữ liệu mẫu."
  - Không trường hợp nào còn hiện QR hay tạo dòng mã.
- **Nơi hiện thực.** Trên `main@b895844`: `src/app/drawers/admin/PairingQrPanel.test.tsx`.

## Giá trị biên

### TC-QRP-16 — Ngưỡng 300 giây và giờ máy lệch
Tích hợp SQL + giao diện · QRP-R1, QRP-R8 · UC-QRP-01, UC-QRP-03
- **Thực hiện.**
  - Tiêm giờ `private.write_clock()`: cấp mã lúc T0, đổi mã lúc T0+299,999 giây và lúc T0+300,000 giây.
  - Đặt đồng hồ trình duyệt chậm 600 giây so với server rồi mở panel.
  - Đơn vị: hàm định dạng giờ của panel với múi giờ quán `Mars/Base`.
- **Mong đợi.**
  - Lần 299,999 giây thành công. Lần 300,000 giây trả `PAIRING_CODE_INVALID`.
  - Panel vẫn hiện "Hết hạn lúc 15:05" và "Còn 5:00".
  - Với `Mars/Base`, hàm không ném lỗi và định dạng theo `Asia/Saigon`.
- **Nơi hiện thực.** Trên `main@b895844`: `src/app/drawers/admin/PairingQrPanel.test.tsx`, `src/core/pairingPanelTime.test.ts`.

### TC-QRP-17 — Ngưỡng 30 yêu cầu trong 10 phút
Tích hợp SQL · QRP-R9 · UC-QRP-03
- **Thực hiện.** Tiêm giờ `private.write_clock()`. Mã M của quán A cấp lúc T0 và còn hạn trong suốt ca.
  1. Từ IP `203.0.113.7`, yêu cầu thứ 1 đến thứ 29 dùng token đúng định dạng chưa cấp, lúc T0+0 đến T0+28 giây.
  2. Yêu cầu thứ 30 dùng mã M lúc T0+29 giây.
  3. Yêu cầu thứ 31 dùng mã M lúc T0+30 giây.
  4. Yêu cầu dùng mã M lúc T0+599,999 giây.
  5. Yêu cầu dùng token chưa cấp lúc T0+600,000 giây.
  6. Yêu cầu từ `198.51.100.9` lúc T0+30 giây.
  7. IPv6: hai yêu cầu từ `2001:db8::1` và `2001:db8::2`, một yêu cầu từ `2001:db8:0:1::1`.
  8. Dọn: có sẵn bản ghi đếm lúc T0−3601 giây và T0−3599 giây, rồi ghi một yêu cầu bất kỳ lúc T0.
  9. IPv4 dạng ánh xạ, lúc T0+30 giây: một yêu cầu từ `::ffff:192.0.2.10`, một yêu cầu từ `192.0.2.10`, một yêu cầu từ `::ffff:192.0.2.11`.
- **Mong đợi.**
  - Bước 1: mỗi yêu cầu trả `PAIRING_CODE_INVALID`.
  - Bước 2: thành công, `redeem_count` = 1. Có 30 bản ghi đếm cho IP.
  - Bước 3: `PAIRING_RATE_LIMITED`, hiện "Thử quá nhiều lần. Vui lòng đợi vài phút rồi quét lại.". `redeem_count` vẫn là 1, số bản ghi đếm vẫn là 30.
  - Bước 4: `PAIRING_RATE_LIMITED`, vì bản ghi lúc T0 vẫn trong cửa sổ.
  - Bước 5: được xử lý và trả `PAIRING_CODE_INVALID`, vì bản ghi lúc T0 đã ra khỏi cửa sổ.
  - Bước 6: được xử lý.
  - Bước 7: hai địa chỉ đầu dùng chung một bộ đếm mạng `2001:db8::/64`. Địa chỉ thứ ba có bộ đếm riêng.
  - Bước 8: bản ghi T0−3601 giây bị xóa, bản ghi T0−3599 giây còn.
  - Bước 9: `::ffff:192.0.2.10` và `192.0.2.10` dùng chung bộ đếm của `192.0.2.10`, có 2 bản ghi. `::ffff:192.0.2.11` có bộ đếm riêng với 1 bản ghi, không dùng chung với `::ffff:192.0.2.10` dù hai địa chỉ cùng mạng IPv6 /64.
- **Nơi hiện thực.** Trên `main@b895844`: `tests/contracts/storePairingCode.local.test.mjs`.

### TC-QRP-18 — Dừng làm mới
Giao diện + mock + đơn vị adapter · QRP-R2 · UC-QRP-01

Mock cấp mã ngay khi được gọi, trừ ca (e), (f'), (g), (g'). Khi tab hiển thị suốt ca và có làm mới, mã thứ k (k từ 0) được cấp lúc T0 + 300k giây và hết hạn lúc T0 + 300(k+1) giây.
- **Thực hiện.**
  - (a) Mở panel lúc T0, thao tác cuối lúc T0, không thao tác thêm. Tab hiển thị suốt ca. Tua đồng hồ tới T0+40 phút.
  - (a') Như (a) nhưng thao tác cuối lúc T0+0,001 giây. Xét mốc T0+1800 giây.
  - (a'') Như (a), thêm một thao tác lúc T0+31:00, sau khi đã dừng làm mới.
  - (b) Thao tác cuối lúc T0+3 phút. Ẩn tab lúc T0+4 phút, hiện lại lúc T0+7 phút.
  - (b') Thao tác cuối lúc T0+3 phút. Ẩn tab lúc T0+4 phút, hiện lại lúc T0+40 phút.
  - (b'') Thao tác cuối lúc T0+3 phút. Ẩn tab lúc T0+4 phút, hiện lại lúc T0+285 giây, khi mã cấp lúc T0 còn 15 giây.
  - (c) Đóng panel lúc T0+1 phút.
  - (d1) Thao tác cuối lúc T0+3 phút. Tab hiển thị suốt ca. Lời gọi làm mới lúc T0+300 giây gặp lỗi mạng. Thêm một thao tác lúc T0+320 giây.
  - (d2) Như (d1), nhưng ẩn tab lúc T0+310 giây và hiện lại lúc T0+330 giây.
  - (e) Thao tác cuối lúc T0+3 phút. Tab hiển thị. Mock giữ lời gọi làm mới lúc T0+300 giây tới T0+303 giây mới trả mã. Ẩn tab lúc T0+301 giây và hiện lại lúc T0+302 giây.
  - (f) Đơn vị adapter Supabase, đồng hồ giả của vitest, ba biến thể: (f-a) fetch của RPC `permission_issue_pairing_code` không bao giờ trả về; (f-b) `auth.getSession` không bao giờ trả về, như khi làm mới phiên bị treo; (f-c) `auth.getSession` trả về sau 25 giây.
  - (f') Thao tác cuối lúc T0+3 phút. Tab hiển thị suốt ca. Mock giữ lời gọi làm mới lúc T0+300 giây rồi trả `PAIRING_UNAVAILABLE` lúc T0+320 giây, như adapter khi hết thời gian chờ.
  - (g) Mock giữ lời gọi tạo mã đầu tiên. Mở panel lúc T0, đóng panel lúc T0+5 giây, mock trả mã lúc T0+8 giây, mở lại panel lúc T0+10 giây.
  - (g') Mock giữ lời gọi tạo mã đầu tiên tới T0+8 giây và cho lời gọi thứ hai trả mã lúc T0+9 giây. Mở panel lúc T0, đóng lúc T0+5 giây, mở lại lúc T0+6 giây.
  - (h) Thao tác mỗi 10 giây từ T0 tới T0+290 giây. Ẩn tab lúc T0+100 giây và hiện lại lúc T0+110 giây.
  - (i) Kiểm lại quyền (DEC-QRP-25), hai biến thể: (i-a) drawer Cài đặt thật trên runtime mock, mở panel lúc T0, đặt trạng thái quyền `unverified` rồi `verified` lúc T0+60 giây; (i-b) E2E trên dev server mock, mở panel, tua 60 giây, bắn sự kiện `focus` của `window` và `visibilitychange` của `document`. Thêm (i-c): đặt trạng thái `unavailable`, rồi áp bundle quyền không còn `settings.manage` và trạng thái `verified`.
- **Mong đợi.**
  - (a) Có 5 lời gọi làm mới, lúc T0+300k giây với k từ 1 đến 5, tức từ T0+5:00 đến T0+25:00. Lúc T0+30:00, khi mã cấp lúc T0+25:00 hết hạn và đã đủ 30 phút không thao tác, không có lời gọi; màn ẩn mã, hiện "Mã đã hết hạn và tạm dừng làm mới." và `pairing-show-new`, `pairing-warning` vẫn hiện lưu ý (DEC-QRP-19). Bấm nút thì có 1 lời gọi.
  - (a') Lúc T0+1800 giây có 1 lời gọi làm mới, vì lần thao tác cuối cách chưa tới 30 phút.
  - (a'') Thao tác lúc T0+31:00 không tạo lời gọi. Tới T0+40 phút có 0 lời gọi sau mốc T0+30:00, và màn vẫn hiện `pairing-show-new`.
  - (b) Không có lời gọi khi tab ẩn. Mã cấp lúc T0 bị ẩn lúc T0+5 phút. Có 1 lời gọi khi tab hiện lại, không cần bấm nút.
  - (b') Không có lời gọi khi tab ẩn và khi tab hiện lại. Màn hiện `pairing-show-new`.
  - (b'') Lúc tab hiện lại không có lời gọi và mã cấp lúc T0 vẫn hiện. Lúc T0+300 giây có 1 lời gọi.
  - (c) 0 lời gọi hủy, mã cũ vẫn đổi được tới T0+299,999 giây. Sau khi đóng panel có 0 lời gọi tạo mã.
  - (d1) Lúc T0+300 giây panel ẩn mã cấp lúc T0. Sau lời gọi lỗi, panel hiện "Chưa tạo được mã QR. Vui lòng thử lại." kèm nút "Thử lại", `pairing-warning` vẫn hiện lưu ý (DEC-QRP-19), và không tự gọi lại: từ sau lời gọi lỗi tới T0+340 giây, kể cả lúc thao tác ở T0+320 giây, có 0 lời gọi. Bấm "Thử lại" thì có 1 lời gọi.
  - (d2) Như (d1); lúc tab hiện lại lúc T0+330 giây cũng có 0 lời gọi.
  - (e) Lúc T0+300 giây mã cấp lúc T0 bị ẩn và `pairing-panel-status` hiện "Đang tạo mã QR…". Lúc tab hiện lại không có lời gọi thứ hai. Lúc T0+303 giây panel hiện mã do lời gọi đó trả về. Từ T0+300 tới T0+303 giây chỉ có 1 lời gọi.
  - (f) Cả ba biến thể: lúc 19 999 ms `issueCode` chưa có kết quả; lúc 20 000 ms `issueCode` báo `PAIRING_UNAVAILABLE` và signal truyền vào `.abortSignal` đã bị hủy. Ở (f-c), fetch RPC gửi sau mốc 20 giây, nếu có, mang signal đã hủy, và kết quả về muộn không được dùng.
  - (f') Từ T0+300 tới T0+320 giây chỉ có 1 lời gọi, panel không hiện mã cấp lúc T0 và `pairing-panel-status` hiện "Đang tạo mã QR…". Lúc T0+320 giây panel hiện "Chưa tạo được mã QR. Vui lòng thử lại." kèm nút "Thử lại". Tới T0+340 giây có 0 lời gọi. Bấm "Thử lại" thì có 1 lời gọi.
  - (g) Từ T0 tới T0+5 giây panel hiện "Đang tạo mã QR…" và `pairing-warning` vẫn hiện lưu ý (DEC-QRP-19). Mã trả lúc T0+8 giây không được hiện ở đâu. Mở lại lúc T0+10 giây có 1 lời gọi tạo mã mới, và panel hiện mã của lời gọi đó.
  - (g') Lúc T0+5 giây signal của lời gọi đầu bị hủy. Mở lại có đúng 1 lời gọi mới lúc T0+6 giây. Từ T0+6 tới T0+9 giây chỉ có một lời gọi chưa bị hủy. Panel chỉ hiện mã của lời gọi mới; kết quả của lời gọi đầu, nếu mock vẫn trả lúc T0+8 giây, không được hiện.
  - (h) Từ T0 tới T0+299,999 giây chỉ có lời gọi tạo mã lúc mở panel, kể cả lúc tab hiện lại, và panel hiện cùng một token. Lúc T0+300 giây có 1 lời gọi.
  - (i) (i-a), (i-b): trong lúc kiểm, panel bị ẩn và drawer hiện "Đang kiểm tra lại quyền.", không hiện "Không có quyền". Kiểm xong, panel hiện lại cùng mã, cùng giờ hết hạn, đếm ngược tiếp tục (không về 5:00), và chỉ có 1 lời gọi tạo mã từ lúc mở panel. (i-c): lúc `unavailable` panel bị ẩn; sau khi áp bundle mất quyền, drawer hiện "Không có quyền", panel bị tháo và không có lời gọi tạo mã nào thêm.
- **Nơi hiện thực.** Trên `main@b895844`: `src/adapters/supabase/devicePairingPort.test.ts`, `src/app/drawers/admin/PairingQrPanel.test.tsx`. Ca (i) thêm ngày 20/12/2026 ở `src/app/drawers/admin/PairingQrPanel.test.tsx` và `tests/qr-pairing/qr-pairing-panel.spec.ts` (QRP-T17).

## Quyền, bảo mật và thiết bị thật

### TC-QRP-19 — Thiết bị thật
Thủ công trên Preview + staging, quán thử; theo DEC-QRP-22 chạy trên domain chính sau QRP-T16 · QRP-R5, QRP-R6, QRP-R10 · UC-QRP-03, UC-QRP-04
- **Tiền điều kiện.** Điều kiện chung cho ca staging. Điện thoại mở được bản Preview mà không gặp màn đăng nhập của Vercel.
- **Thực hiện.**
  - Quét mã hiện trên máy tính bằng camera iPhone (Safari) và Android (Chrome).
  - Quét bằng Zalo. Ghi lại Zalo có mở link kèm phần `#pair-token=` hay không, tức màn ghép có hiện "Đang ghép máy bằng mã QR…" hay không.
  - Gửi ảnh tải về qua Zalo, lưu ảnh trên iPhone (HEIC nếu máy lưu như vậy) và nhập ảnh.
  - Lặp lại thao tác ở màn ngang 568 × 320.
  - Hai hoặc ba điện thoại quét cùng một mã trong khoảng 1 giây (design, Rủi ro "Nhiều máy đổi cùng một mã cùng lúc").
- **Mong đợi.**
  - Ba cách quét đều vào màn nhập PIN quán thử. Zalo có gợi ý QRP-R10.
  - Khi nhiều máy quét cùng lúc: ghi số máy vào được màn nhập PIN. Máy nhận `PAIRING_UNAVAILABLE` thì quét lại và ghi kết quả lần quét lại. Phần này để ghi nhận: máy phải quét lại vẫn tính đạt; quét lại vẫn lỗi thì AI báo Linh trước khi tính TC-QRP-19 đạt.
  - Camera hệ thống bỏ phần `#…` thì ca chưa đạt.
  - Nếu chỉ Zalo mở màn chào vì bỏ phần `#…`, còn camera iPhone, camera Android và lối nhập ảnh trên cùng máy đều đạt, AI ghi vào biên bản và hỏi Linh chọn: chấp nhận thành giới hạn đã biết, ghi vào design mục Rủi ro và proposal kèm ngày; hoặc dừng QRP-T15. Phần Zalo chỉ tính đạt sau khi Linh chọn chấp nhận.
  - Ảnh lưu từ Zalo trên iPhone nhập thành công. Nếu app báo `PAIRING_IMAGE_UNREADABLE`, ca chưa đạt; ghi định dạng file nhận được vào biên bản.
  - Thao tác chính không cần cuộn ngang.
  - Ghi model máy, phiên bản hệ điều hành và trình duyệt vào biên bản.
- **Nơi hiện thực.** Biên bản thủ công, chưa chạy.

### TC-QRP-30 — Chụp mã QR trên màn cảm ứng (đã bỏ)
Thành phần, E2E mock, thiết bị thật · QRP-R6 · UC-QRP-04 · DEC-QRP-26
- **Trạng thái.** Bỏ ngày 21/12/2026 theo DEC-QRP-27, cùng với nút. (a)–(c) đạt ngày 20/12/2026 rồi bị gỡ khỏi code; (d) chạy tay trên domain chính ngày 21/12/2026: nút mở được camera nhưng ảnh chụp không đọc được mã. Số ca không dùng lại. Nội dung dưới đây giữ để đối chiếu.
- **Thực hiện.**
  - (a) Mở màn ghép trên máy dùng chuột, rồi đổi kết quả `matchMedia("(pointer: coarse)")` sang khớp.
  - (b) Trên màn cảm ứng, chọn ảnh mã còn hạn qua ô `pairing-capture-input`.
  - (c) E2E: context Chromium có `hasTouch` và `isMobile`, bấm "Chụp mã QR", nạp ảnh mã còn hạn vào hộp chọn file.
  - (d) Thiết bị thật: trên iPhone (Safari) và Android (Chrome), bấm "Chụp mã QR" và chụp mã đang hiện trên máy tính; chụp thêm một lần ở chế độ độ phân giải cao nhất của máy nếu có.
- **Mong đợi.**
  - (a) Máy dùng chuột không có nút "Chụp mã QR"; khi truy vấn khớp, nút hiện mà không cần tải lại trang, ô của nút có `capture="environment"` và cùng `accept` với ô nhập ảnh. Nút "Nhập ảnh mã QR" vẫn còn.
  - (b), (c) Đổi mã đúng một lần và vào màn nhập PIN. Ở (c), máy dùng chuột trong cùng lượt chạy không có nút.
  - (d) Nút mở camera sau, không mở hộp chọn ảnh; ảnh chụp vào màn nhập PIN. Ảnh độ phân giải cao bị báo lỗi thì ghi model máy, kích thước và dung lượng ảnh vào biên bản; Linh chọn có đổi giới hạn hay không.
- **Nơi hiện thực.** Không còn trong code từ QRP-T19.

### TC-QRP-20 — Gọi thẳng tầng dữ liệu
Tích hợp SQL · QRP-R1, QRP-R5, QRP-R9 · UC-QRP-01, UC-QRP-03
- **Thực hiện.**
  - (a) `anon` gọi `permission_issue_pairing_code`.
  - (b) JWT quán A không có header phiên nhân viên gọi RPC đó.
  - (c) Thu ngân A gọi RPC đó.
  - (d) Quản lý A2 gọi RPC đó.
  - (e) Quản lý A1 gọi RPC đó.
  - (f) JWT quán A kèm token phiên nhân viên của quán B gọi RPC đó.
  - (g) `anon` và `authenticated` gọi `pairing_redeem_code`.
  - (h) `anon` và `authenticated` `select` từ hai bảng `private`.
- **Mong đợi.**
  - (a), (g), (h) bị từ chối quyền thực thi hoặc truy cập.
  - (b), (f) `EMPLOYEE_SESSION_REQUIRED`.
  - (c), (d) `FORBIDDEN`.
  - (e) Thành công, đúng 1 dòng mã với `issued_by` = Quản lý A1.
  - Ngoài (e), không có dòng mã hay bản ghi đếm mới.
- **Nơi hiện thực.** Trên `main@b895844`: `tests/contracts/storePairingCode.local.test.mjs`.

### TC-QRP-21 — Không lộ và không đổi Store Key
Tích hợp + E2E mock + staging · QRP-R3, QRP-R4, QRP-R5 · UC-QRP-02, UC-QRP-03
- **Thực hiện.** Sau TC-QRP-04 và TC-QRP-05, đọc:
  - bảng mã;
  - mọi phản hồi mạng của luồng;
  - `localStorage` và `sessionStorage`;
  - log Edge Function của lượt chạy (phần staging);
  - chữ trong ảnh PNG.

  Sau đó ghép một máy khác bằng Store Key cũ.
- **Mong đợi.**
  - Bảng chỉ có `token_hash` 32 byte, khác `sha256` của key.
  - Không nơi nào có chuỗi trong danh sách dò rò Store Key.
  - Sau khi dùng, token không còn trong URL, storage hay log.
  - Store Key cũ vẫn ghép được. `key_generation` không đổi.
  - Phạm vi: chỉ các nơi do app và server kiểm soát. Lịch sử trình duyệt, app quét QR và clipboard của hệ điều hành nằm ngoài ca này (xem Rủi ro trong design.md).
- **Nơi hiện thực.** Trên `main@b895844`: `src/app/drawers/admin/pairingQrImage.test.ts`, `tests/qr-pairing/qr-pairing-link.spec.ts`. Kết quả phần staging và máy tính đạt ngày 16/12/2026 ở [biên bản QRP-T15](../../../docs/workflow/tasks/qr-device-pairing-2026-12-06/qrp-t15-staging.md).

### TC-QRP-22 — Cô lập giữa các quán
Tích hợp SQL + mock · QRP-R5, QRP-R8 · UC-QRP-03
- **Thực hiện.** Cấp mã từ phiên quán A và quán B, rồi đổi cả hai mã.
- **Mong đợi.**
  - Mỗi dòng mã có `store_id` đúng quán đã cấp.
  - Mã A chỉ trả `storeId` của quán A, `storeNo` 12 và phiên quán A. Mã B chỉ trả quán B, 13 và phiên quán B.
- **Nơi hiện thực.** Trên `main@b895844`: `src/adapters/mock/devicePairingPort.test.ts`, `tests/contracts/storePairingCode.local.test.mjs`.

### TC-QRP-23 — Cờ tắt và phạm vi build
E2E mock + thành phần + đơn vị Edge + đơn vị script build · QRP-R11 · UC-QRP-03
- **Phạm vi.** Ca (a) và (f) chỉ áp dụng trước QRP-T16. Từ QRP-T16, cờ `VITE_QR_PAIRING` được gỡ khỏi mã (DEC-QRP-17): bỏ (a), (f) và phần mong đợi về cờ của (c1), (c2); (d) và (e) chạy không cần đặt cờ.
- **Thực hiện.**
  - (a) Build không có `VITE_QR_PAIRING=1`, mở link mã. Mở Cài đặt, màn chào và màn ghép, rồi giả lập mất phiên ghép như (d).
  - (b) Edge Function không có `POS_CAFE_QR_PAIRING_ENABLED=1`.
  - (c) Gọi `previewBuildEnvironment` ở ba chế độ:
    - (c1) Preview với cấu hình Preview hợp lệ;
    - (c2) bản demo công khai, dùng đúng bộ biến của test hiện có ([project-preview.test.mjs dòng 149–159](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/scripts/project-preview.test.mjs#L149-L159));
    - (c3) production thiếu bộ biến demo.
  - (d) Test thành phần, build có `VITE_QR_PAIRING=1`. Port mock được gắn thêm `onStoreSessionLost` như [permissionUi.test.tsx dòng 19–22](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/permissionUi.test.tsx#L19-L22), vì port mock hiện chưa có hàm này. Mở màn chào và màn ghép. Sau đó ghép quán A rồi giả lập mất phiên ghép theo luồng hiện có ([App.tsx dòng 124–138](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/App.tsx#L124-L138)).
  - (e) E2E mock bằng một config Playwright riêng như [playwright.owner-create.config.ts](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/playwright.owner-create.config.ts): `testDir` riêng ngoài `tests/smoke`, dùng lại `smokeWebServer` và thêm `VITE_QR_PAIRING=1` vào env. Config này dùng cùng cổng 5175 với smoke mặc định (`strictPort`, `reuseExistingServer: false`) nên chạy tuần tự. Khung 375 × 812 đặt bằng `page.setViewportSize`. Mở màn ghép. Smoke hiện có vẫn chạy với cờ tắt.
  - (f) Trước QRP-T16, test thành phần với cờ tắt: `pairStore` của port mock chờ một promise chưa trả. Nhập Store Key, bấm "Ghép thiết bị", rồi bấm "Quay lại"; lặp lại với "Chưa có quán? Tạo quán mới".
- **Mong đợi.**
  - (a) Thanh địa chỉ sạch, 0 yêu cầu `redeemPairingCode`. Không có `settings-section-pairing` và `pairing-import-button`. Dòng hướng dẫn của màn ghép, câu phụ của nút "Đã có quán" và thông báo mất phiên giữ câu hiện có.
  - (b) Trả `PAIRING_UNAVAILABLE`.
  - (c1) Có `VITE_QR_PAIRING=1`, không có `VITE_PUBLIC_APP_ORIGIN`.
  - (c2) Trước QRP-T16: không có `VITE_QR_PAIRING` và `VITE_PUBLIC_APP_ORIGIN`. Từ QRP-T16: có `VITE_PUBLIC_APP_ORIGIN=https://pos-cafe-azure.vercel.app`; cờ `VITE_QR_PAIRING` đã gỡ khỏi mã (DEC-QRP-17), giá trị trùng domain khai ở `scripts/project-public-demo.mjs`.
  - (c3) Ném lỗi `BUILD`, như test hiện có ở [project-preview.test.mjs dòng 92–96](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/scripts/project-preview.test.mjs#L92-L96).
  - (d) Màn chào: câu phụ của nút "Đã có quán" là "Nhập Store Key hoặc ảnh mã QR để ghép máy vào quán hiện có." Màn ghép hiện "Nhập Store Key do quản lý cung cấp, hoặc quét mã QR trong Cài đặt của máy đã ghép." Khi mất phiên, thông báo là "Phiên ghép thiết bị đã mất hiệu lực. Hãy dùng Store Key hiện hành hoặc mã QR mới để ghép lại."
  - (e) Dòng hướng dẫn hiện đủ câu, không bị cắt bằng “…”: phần tử chữ có `scrollWidth` không lớn hơn `clientWidth`. Ca này thay cho phép đo trên jsdom, vì jsdom không tính bố cục.
  - (f) Không gọi `abandonPairingAttempt` và không tải lại trang; app sang màn chào hoặc màn tạo quán ngay, không có lớp "Đang tải lại…", như trước change này (DEC-QRP-17).
- **Nơi hiện thực.** Trên `main@b895844`: `scripts/project-preview.test.mjs`, `scripts/qr-pairing-edge.test.mjs`, `src/app/qrPairingFlow.test.tsx`, `tests/qr-pairing/qr-pairing-link.spec.ts`. Theo DEC-QRP-17, PR #90 (QRP-T16) bỏ (a), (f) cùng cờ `VITE_QR_PAIRING`.

### TC-QRP-24 — Gợi ý trình duyệt nhúng
Giao diện · QRP-R10 · UC-QRP-03
- **Dữ liệu.** User agent chứa `Zalo`, user agent chứa `FBAV`, và user agent Chrome Android thường.
- **Mong đợi.**
  - Hai user agent đầu ghép thành công và màn PIN hiện "Bạn đang mở trong ứng dụng khác. Nếu lần sau mở POS Cafe bằng Chrome hoặc Safari, máy sẽ phải ghép lại."
  - User agent thứ ba không hiện câu này.
  - Thời điểm tới màn PIN không chờ thêm thao tác.
- **Nơi hiện thực.** Trên `main@b895844`: `src/app/qrPairingFlow.test.tsx`.

### TC-QRP-25 — Thử magic link trên staging
Tích hợp staging, quán thử · QRP-R4, QRP-R5 · UC-QRP-03
- **Tiền điều kiện.**
  - Quyền của QRP-T01.
  - Linh tự chạy script trong terminal của mình; AI không thấy khóa `service_role`.
  - Linh chụp cấu hình Site URL và Redirect URLs trên dashboard trước khi chạy.
  - Lượt chạy ngày 15/12/2026 theo DEC-QRP-20: AI gõ lệnh, chụp ảnh và chạy câu SQL chỉ đọc qua Claude in Chrome; Linh nhập khóa.
- **Thực hiện.** Chỉ gọi `generateLink` cho email tài khoản của quán thử. Không gọi cho email không tồn tại.
  - (a) Gọi `generateLink({ type: "magiclink" })` một lần, rồi `verifyOtp` bằng `hashed_token` trên client không lưu phiên, cấu hình như client riêng của Edge. Dùng cặp access token và refresh token nhận được để gọi `setSession` trên một client khác, đọc `permission_get_store_session`, rồi gọi `refreshSession` trên client đó.
  - (b) Gọi `generateLink` hai lần liên tiếp, rồi `verifyOtp` lần lượt bằng token của lần 1 và lần 2.
  - (c) Ba lượt `generateLink` rồi `verifyOtp` chạy chồng nhau trong 1 giây.
  - (d) Dùng lại `hashed_token` đã verify thành công.
  - (f) Tạo hai phiên P1 và P2 như (a). Gọi `admin.signOut(access token của P1, "local")` bằng client không lưu phiên, rồi thử làm mới P1 và P2.
  - (e) Cuối spike, chạy `admin.signOut` cho mọi phiên đã cấp. Chụp lại cấu hình Site URL và Redirect URLs.
- **Mong đợi.**
  - (a) Có phiên với `user.id` = id quán thử, `storeNo` đúng. `properties.verification_type` = `magiclink`. `setSession` trên client khác thành công, đọc được phiên quán, và `refreshSession` thành công.
  - (b), (c) Ghi rõ token nào verify được. Nếu token cũ bị thay, ghi để xác nhận cách thử lại một lần trong Edge Function ở design.
  - (f) P1 không làm mới được. P2 làm mới được.
  - (d) Bị từ chối.
  - Không có email gửi đi. Site URL và Redirect URLs không đổi giữa hai lần chụp.
  - Ghi:
    - kiểu `type` mà `verifyOtp` chấp nhận;
    - định dạng `hashed_token`;
    - định dạng refresh token, gồm độ dài và bộ ký tự, không ghi giá trị;
    - hạn OTP của dự án;
    - giới hạn tần suất quan sát được, và cấu hình giới hạn tần suất verify của Auth trên dashboard;
    - access token ở (a) có claim `session_id`, và phiên đó có trong `auth.sessions`;
    - kết quả các truy vấn chỉ đọc về quyền (lượt chạy ngày 15/12/2026: AI chạy qua Claude in Chrome theo DEC-QRP-20): Linh chạy trong SQL Editor của staging, lấy vai trò qua `pg_proc.proowner` của `public.permission_get_store_session`, rồi kiểm `has_schema_privilege(vai trò, 'auth', 'usage')`, `has_table_privilege(vai trò, 'auth.sessions', 'select')`, `rolbypassrls` của vai trò và `relrowsecurity` của `auth.sessions`;
    - lỗi nếu có.
- **Nơi hiện thực.** [Biên bản spike](../../../docs/workflow/tasks/qr-device-pairing-2026-12-06/spike-qrp-t01.md), chạy ngày 15/12/2026, đạt.

### TC-QRP-26 — Ranh giới kiến trúc và gói tải
Đơn vị + build · QRP-R6, QRP-R11 · không có use case
- **Thực hiện.** Chạy test ranh giới kiến trúc hiện có, `npm run build`, đọc danh sách chunk.
- **Mong đợi.**
  - `src/domain`, `src/core`, `src/ports` không import `qrcode-generator`, `jsqr` hay adapter.
  - `jsqr` được import tĩnh, không qua `import()`; build không có chunk `jsQR-*.js` (DEC-QRP-24).
  - Ghi kích thước chunk khởi động.
- **Nơi hiện thực.** `src/architectureBoundaries.test.ts`. Kết quả build ngày 20/12/2026 ở [hồ sơ task](../../../docs/workflow/tasks/qr-device-pairing-2026-12-06.md), mục QRP-T17.

### TC-QRP-27 — Hợp đồng cổng `/api/owner-otp`
Đơn vị cổng · QRP-R5, QRP-R9, QRP-R11 · UC-QRP-03
- **Thực hiện.** Dùng `fetchImpl` giả như bộ test cổng hiện có.
  - (a) Edge trả 200 `{ ok: true, data: { accessToken, refreshToken, storeNo: 12, tokenHash: "...", email_otp: "...", action_link: "..." }, extra: 1 }`, với `accessToken` gồm ba phần base64url và `refreshToken` đúng mẫu.
  - (b) Edge trả lần lượt bốn cặp: 400 `PAIRING_CODE_INVALID`, 403 `PAIRING_STORE_SUSPENDED`, 429 `PAIRING_RATE_LIMITED`, 503 `PAIRING_UNAVAILABLE`.
  - (c) Edge trả 409 `PAIRING_CODE_INVALID`, 400 `A_REQUEST_INVALID`, 200 thiếu `accessToken`, 200 thiếu `refreshToken`, 200 với `storeNo` lần lượt là `0`, `"12"`, `1.5`, 200 với `accessToken` chỉ có hai phần, 200 với `accessToken` ba phần mà một phần rỗng, 200 với `accessToken` ba phần chứa ký tự ngoài base64url như `+`, 200 với `accessToken` dài 4097 ký tự, 200 với `refreshToken` có ký tự ngoài mẫu, JSON hỏng, và ném exception.
  - (d) Client gửi `{ action: "redeemPairingCode", token, extra: "x" }` kèm header `authorization` và `x-pos-employee-token`.
  - (e) Môi trường có khóa demo công khai hợp lệ:
    - (e1) client gửi `redeemPairingCode` như (d), Edge trả như (a); lặp lại khi thiếu `x-vercel-forwarded-for` và khi khóa ingress demo sai độ dài;
    - (e2) gửi lần lượt bốn action đang bị chặn trên demo: `requestOwnerPinResetOtp`, `requestOwnershipTransferOtp`, `requestCurrentOwnerEmailOtp`, `requestNewOwnerEmailOtp`. Mỗi request phải hợp lệ để chỉ nhánh chặn demo trả 503: cùng env và cùng `x-vercel-forwarded-for` như (e3); action cần quyền quán có `authorization` dạng `Bearer` JWT; action cần phiên nhân viên có thêm `x-pos-employee-token` 43 ký tự. Đối chứng: gửi đúng bốn request đó với env Preview hợp lệ. Trước ngày 16/12/2026, nhóm này có thêm `forgotStoreKey` và `confirmForgotStoreKeyReceipt` (sáu action);
    - (e3) gửi `requestCreateStoreOtp`, `requestRotateStoreKeyOtp`, `forgotStoreKey` có `receiptProtocol: 1` và `confirmForgotStoreKeyReceipt` có `receipt` đúng mẫu, đều hợp lệ. Hai action quên Store Key chuyển từ (e2) sang (e3) ngày 16/12/2026, theo quyết định của Linh bật quên Store Key trên bản demo.
  - (f) `token` dài 65 ký tự, và `token` là số.
  - (g) Môi trường Preview không hợp lệ theo cùng điều kiện các action khác: thiếu `x-vercel-forwarded-for`, khóa ingress sai độ dài, `POS_PREVIEW_SUPABASE_URL` khác staging.
- **Mong đợi.**
  - (a) Cổng trả 200 có header `Cache-Control: no-store`, phản hồi `deepEqual` `{ ok: true, data: { accessToken, refreshToken, storeNo: 12 } }`. Console của cổng không chứa giá trị `accessToken` hay `refreshToken`.
  - (b) Mỗi cặp được chuyển đúng HTTP và mã.
  - (c) Mọi trường hợp thành 503 `PAIRING_UNAVAILABLE`.
  - (d) Body gửi tới Edge đúng là `{"action":"redeemPairingCode","token":<token>}`. Không có header `authorization` hay `x-pos-employee-token`.
  - (e1) Trước QRP-T16: mọi trường hợp trả 503 `PAIRING_UNAVAILABLE`, 0 lời gọi `fetchImpl`. Từ QRP-T16:
    - môi trường hợp lệ: 1 lời gọi `fetchImpl`, header `apikey` là khóa demo, chữ ký HMAC tính bằng `POS_PUBLIC_DEMO_OTP_INGRESS_KEY`, body như (d), phản hồi như (a);
    - thiếu IP hoặc khóa ingress demo sai độ dài: 503 `PAIRING_UNAVAILABLE`, 0 lời gọi `fetchImpl`.
  - (e2) Ở cả hai giai đoạn, mỗi action trả 503 với `code` là `A_SEND_UNAVAILABLE`, và 0 lời gọi `fetchImpl`. Phép đối chứng trên env Preview: mỗi action có đúng 1 lời gọi `fetchImpl`, chứng minh request hợp lệ.
  - (e3) Ở cả hai giai đoạn, mỗi action có đúng 1 lời gọi `fetchImpl`, với header `apikey` là khóa demo.
  - (f) 400 `PAIRING_CODE_INVALID`, 0 lời gọi `fetchImpl`.
  - (g) Mỗi trường hợp trả 503 `PAIRING_UNAVAILABLE`, 0 lời gọi `fetchImpl`.
- **Nơi hiện thực.** Trên `main@b895844`: `scripts/qr-pairing-gateway.test.mjs`. Danh sách (e2), (e3) mới nằm ở PR #91 (nhánh `feat/forgot-store-key-demo-20261216`); PR này cũng cho `scripts/owner-otp-gateway.test.mjs` kiểm body, chữ ký, `apikey` và header receipt của cặp quên Store Key trên cả Preview và bản demo.

### TC-QRP-28 — Origin trong mã
Giao diện + đơn vị core · QRP-R4, QRP-R6 · UC-QRP-01, UC-QRP-04
- **Thực hiện.**
  - (a) Build có `VITE_PUBLIC_APP_ORIGIN=https://pos.example.test`, mở app ở `http://localhost:4173`, mở panel và đọc QR.
  - (b) Build không có biến này, làm như (a).
  - (c) Trên build (a), nhập ảnh QR có origin `https://pos.example.test`, rồi ảnh QR có origin `http://localhost:4173`.
- **Mong đợi.**
  - (a) QR chứa `https://pos.example.test/#pair-token=<token>`.
  - (b) QR chứa `http://localhost:4173/#pair-token=<token>`.
  - (c) Cả hai ảnh đều được chấp nhận và có 1 yêu cầu `redeemPairingCode` mỗi ảnh.
- **Nơi hiện thực.** Trên `main@b895844`: `src/app/pairingImageReader.test.ts`, `src/app/qrPairingFlow.test.tsx`, `tests/qr-pairing-origin/qr-pairing-origin.spec.ts`, `tests/qr-pairing/qr-pairing-panel.spec.ts`.

### TC-QRP-29 — Smoke trên domain chính sau phát hành
Tích hợp domain chính, quán thử, thiết bị thật · QRP-R4, QRP-R5, QRP-R11 · UC-QRP-01, UC-QRP-03
- **Tiền điều kiện.**
  - Điều kiện chung cho ca staging. Quyền của QRP-T16.
  - Linh đã phát hành commit của QRP-T16 lên `https://pos-cafe-azure.vercel.app`.
  - Máy tính ghép quán thử trên domain chính, chủ quán thử đã nhập PIN. Điện thoại chưa ghép quán nào trên domain chính.
- **Thực hiện.**
  - (a) Mở phần ghép điện thoại trên máy tính. Đọc nội dung QR bằng app quét không tự mở link.
  - (b) Quét mã bằng camera của điện thoại và mở link.
  - Ca này không kiểm giới hạn thử sai PIN. Change giới hạn PIN làm sau change này, và Linh chấp nhận rủi ro trong khoảng chờ ngày 12/12/2026 (DEC-QRP-13).
- **Mong đợi.**
  - (a) QR chứa `https://pos-cafe-azure.vercel.app/#pair-token=<token>` với token 43 ký tự. Biên bản che token.
  - (b) Điện thoại vào màn nhập PIN của quán thử mà không gõ Store Key. Thanh địa chỉ là `https://pos-cafe-azure.vercel.app/`.
- **Dọn.** Gỡ ghép các máy thử, theo điều kiện chung.
- **Nơi hiện thực.** Biên bản QRP-T16 ([phiếu test](../../../docs/workflow/tasks/qr-device-pairing-2026-12-06/qrp-t16-production.md)), chưa chạy.
