# Thiết kế ghép điện thoại bằng mã QR

Đối chiếu mã ở `main@29852a5ee910795e1203d6bbbf9c98214fa4d918` và docs `971a1ca` ngày 06/12/2026. Mọi dòng mã dưới đây là hiện trạng tại commit đó. Phần "Phương án" là thiết kế đề xuất, chưa có code. Bản ngày 12/12/2026 sửa theo câu trả lời của Linh ở DEC-QRP-14.

## Đối chiếu với main

| Điểm vào hoặc hành vi trên main | Phương án |
|---|---|
| [authRepo.ts dòng 21–36](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/adapters/supabase/authRepo.ts#L21-L36): ghép bằng `signInWithPassword(store{N}@store.pos.local, secret)`, rồi kiểm `storeNo` của phiên. | Giữ nguyên. Luồng QR nhận access token và refresh token do Edge Function cấp, gọi `setSession`, sau đó dùng lại đúng bước kiểm `getStoreSession()` và `storeNo` ([dòng 69–90](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/adapters/supabase/authRepo.ts#L69-L90)). |
| [client.ts dòng 41–60](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/adapters/supabase/client.ts#L41-L60): client Supabase lưu phiên bằng storage mặc định (`persistSession: true`, không đặt `storage` hay `storageKey`). [ports/index.ts dòng 46–51](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/ports/index.ts#L46-L51): `IAuthRepo` có `pairStore`, `unpairStore`, `getStoreSession`, `onStoreSessionLost`. | Client truyền lớp bọc storage, giữ khóa lưu phiên mặc định. `IAuthRepo` thêm `beginPairingAttempt()` và `abandonPairingAttempt()`. Xem mục Client. |
| [sessionFlow.ts dòng 37–41](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/features/session/sessionFlow.ts#L37-L41) và [useSessionFlow.ts dòng 40–52](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/features/session/useSessionFlow.ts#L40-L52): `pairStoreForSession` và mutation làm mới query phiên quán và nhân viên. | Thêm `pairStoreByCodeForSession(ports, token)` và mutation tương ứng. Hàm mới gọi `getStoreSession()` ngay trước khi đổi mã; đã có phiên quán thì báo `PAIRING_ALREADY_PAIRED`. Cả hai hàm dùng chung `assertCompatibilityCurrent`, `requirePairedSession` và việc làm mới query. Không hàm nào gỡ phiên trước khi ghép; việc bỏ lượt ghép xem mục Client. |
| [StorePairingScreen.tsx dòng 32–49, 77–107](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/screens/StorePairingScreen.tsx#L32-L107): ô key, nút "Ghép thiết bị", thành công thì báo "Đã ghép thiết bị" và chuyển `passcode`. Màn này không kiểm phiên quán. | Thêm nút "Nhập ảnh mã QR" (`data-testid="pairing-import-button"`, input `pairing-import-input`) và vùng trạng thái `pairing-status`. Nút chỉ bật khi query phiên quán đã trả kết quả chưa ghép. Thành công dùng cùng thông báo và cùng màn tiếp theo. Từ ngày 20/12/2026, trên màn cảm ứng màn này hiện thêm nút "Chụp mã QR" (`pairing-capture-button`, input `pairing-capture-input`), bật và tắt cùng nút "Nhập ảnh mã QR" (DEC-QRP-26). Trong một lượt ghép, bằng key, link hay ảnh, kể cả lúc đang đọc ảnh, màn tắt nút "Ghép thiết bị" và "Nhập ảnh mã QR", và Enter trong ô key không bắt đầu lượt mới. Hiện nay lượt ghép bằng key đã chặn hai lối này qua `loading` ([dòng 33, 51, 83, 96](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/screens/StorePairingScreen.tsx#L33-L96)). Ô key, "Quay lại" và "Chưa có quán? Tạo quán mới" giữ như hiện nay, chỉ tắt khi `rePairingStore` ([dòng 58, 84, 105](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/screens/StorePairingScreen.tsx#L58-L105)). Bấm "Quay lại" hoặc "Tạo quán mới" khi lượt chưa có kết quả thì bỏ lượt bằng cách tải lại trang, xem mục Client. Khi bật cờ, dòng hướng dẫn ở [dòng 72](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/screens/StorePairingScreen.tsx#L72) đổi thành "Nhập Store Key do quản lý cung cấp, hoặc quét mã QR trong Cài đặt của máy đã ghép." Câu này dài hơn câu cũ, còn khung chữ ở dòng 70 hiện ép một dòng và cắt phần thừa bằng “…”, nên khi bật cờ dòng này phải được xuống dòng. Câu phụ của nút "Đã có quán" ở màn chào ([LandingScreen.tsx dòng 31–32](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/screens/LandingScreen.tsx#L31-L32)) đổi thành "Nhập Store Key hoặc ảnh mã QR để ghép máy vào quán hiện có." Thông báo chung của `AUTH_REQUIRED` ([uiError.ts dòng 32](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/features/integration/uiError.ts#L32)) giữ nguyên. |
| [LandingScreen.tsx dòng 24–28](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/screens/LandingScreen.tsx#L24-L28): nút "Đã có quán" chuyển sang màn ghép, kể cả khi query phiên quán chưa xong. | Không sửa điều hướng, vì vậy màn ghép tự kiểm phiên quán như trên. Khi bật cờ, câu phụ của nút "Đã có quán" ở dòng 31–32 đổi như dòng trên. |
| [App.tsx dòng 56–72](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/App.tsx#L56-L72) và [dòng 84–97](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/App.tsx#L84-L97): chuyển `landing`/`passcode` theo kết quả phiên quán. Phiên `paired` chỉ đưa app sang `passcode` khi đang ở `landing` (dòng 65); đang ở `storePairing` thì app đứng lại. `rePairingStore` chặn việc chuyển. Dòng 57 khôi phục luồng tạo quán. Lỗi query phiên quán đã có toast và đưa về `landing` (dòng 75–81). Quán tạm ngưng thì hiện màn riêng, chỉ có nút "Kiểm tra lại" và không có lối gỡ ghép. | Thêm bước điều phối token theo bảng ở mục Client. Không đổi điều hướng hiện có. Khi bật cờ, thông báo mất phiên ở [dòng 132](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/App.tsx#L132) đổi thành "Phiên ghép thiết bị đã mất hiệu lực. Hãy dùng Store Key hiện hành hoặc mã QR mới để ghép lại." |
| [useAppStore.ts dòng 60, 82–91](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/useAppStore.ts#L60-L91): `rePairingStore` chỉ có trong bộ nhớ, bật khi app đang chạy. | Nhánh "đang ghép lại" chỉ xảy ra khi fragment đổi trong trang đang mở. Vì vậy app phải nghe `hashchange`. |
| [GeneralSettingsDrawer.tsx dòng 33–56, 261](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/drawers/admin/GeneralSettingsDrawer.tsx#L33-L56): danh sách mục, mục đổi key chỉ cho chủ quán, cả drawer dùng `usePermission("settings.manage")`. Nút mục có `data-testid="settings-section-${key}"`. | Thêm mục `pairing` cho mọi người có `settings.manage`, nút mục là `settings-section-pairing`. Panel mới `PairingQrPanel`. |
| [StoreKeyRotationPanel.tsx dòng 9–14, 181–184](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/drawers/admin/StoreKeyRotationPanel.tsx#L9-L14): câu thông báo cho lỗi phiên trong Cài đặt; bù lệch giờ bằng `serverNow − Date.now()`. | Dùng lại đúng các câu này cho `AUTH_REQUIRED`, `EMPLOYEE_SESSION_REQUIRED`, `PIN_CHANGE_REQUIRED`. Dùng cùng cách bù lệch giờ. |
| [ownerRecoveryPort.ts dòng 17–22](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/adapters/supabase/ownerRecoveryPort.ts#L17-L22): luồng quên key ẩn danh gửi `POST /api/owner-otp`, `credentials: "same-origin"`, `redirect: "error"`, có timeout. | Đổi mã đi qua cùng cổng với action `redeemPairingCode` và cùng các tùy chọn fetch. |
| [api/owner-otp.js dòng 39–41, 67–82, 84–86, 107–130](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/api/owner-otp.js#L39-L130): danh sách action; dựng lại body cho luồng quên key; chặn một số action trên demo (dòng 76); ký IP bằng HMAC; chỉ chuyển tiếp các dạng thành công đã biết. Mã lỗi đã biết đi qua với HTTP 400/409/503 ở action ẩn danh, thêm 401/403 ở action có phiên quán (dòng 124); luồng quên key chỉ cho HTTP 400 với hai mã (dòng 107–110). Mọi trường hợp khác thành `A_SEND_UNAVAILABLE`. | Thêm nhánh riêng cho `redeemPairingCode` theo hợp đồng ở mục Cổng. |
| [handler.ts dòng 38–47, 149–159](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/functions/owner-provisioning/handler.ts#L38-L159) và [config.toml dòng 3–5](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/config.toml#L3-L5): tập mã lỗi được trả; `verifyIngress` kiểm chữ ký HMAC, định dạng IP và độ lệch giờ 30 giây; function không bắt JWT nên Internet gọi thẳng được. | Thêm các mã `PAIRING_*` vào tập lỗi. Action mới bắt buộc qua `verifyIngress`. |
| [index.ts dòng 16–23](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/functions/owner-provisioning/index.ts#L16-L23): client `service_role` không có timeout; `boundedFetch` 12 giây có sẵn. | Lời gọi Auth admin của action mới dùng client `service_role` có `global: { fetch: boundedFetch }`. |
| [index.ts dòng 40, 62–90](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/functions/owner-provisioning/index.ts#L40-L90): `verifyPassword` tạo client riêng bằng `SUPABASE_ANON_KEY` với `persistSession: false`, `autoRefreshToken: false`, `detectSessionInUrl: false` và `boundedFetch`, đăng nhập phía server, kiểm phiên quán, rồi thu hồi phiên bằng `auth.admin.signOut(jwt, "local")` (dòng 87). | Action mới dùng cùng cách tạo client riêng để gọi `verifyOtp` phía server và để thu hồi phiên khi bước kiểm lại không đạt. |
| [owner-provisioning-readiness.sql dòng 4–44](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/owner-provisioning-readiness.sql#L4-L44): bản có hiệu lực của `private.permission_current_employee`, theo thứ tự áp ở [owner-provisioning-bundle.mjs dòng 6–8](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/scripts/owner-provisioning-bundle.mjs#L6-L8). Hàm khóa dòng quán `for share`, báo `AUTH_REQUIRED`, `STORE_SUSPENDED`, `EMPLOYEE_SESSION_REQUIRED`, `PIN_CHANGE_REQUIRED`, `EMPLOYEE_ROLE_UNAVAILABLE`, `INITIAL_SEED_NOT_READY` bằng exception mã `P0401`. | RPC tạo mã gọi hàm này. Không thêm đường kiểm phiên riêng. |
| [permission-read.sql dòng 5–13, 45](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/permission-read.sql#L5-L45): `permission_read_guard` kiểm quyền bằng `configured_employee_permissions` và báo `FORBIDDEN`. RPC bắt `P0401` rồi trả `private.permission_failure(sqlerrm)`. | Kiểm quyền và trả lỗi theo đúng cách này. |
| [014_write_identity_and_ledger.sql dòng 9–10, 162–170, 219](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/migrations/014_write_identity_and_ledger.sql#L9-L219): `private.write_clock()`, được harness test thay để tiêm giờ; khóa ngoại ghép `(store_id, employee_id)`; token 32 byte mã hóa base64url. | Dùng `write_clock()`, khóa ngoại ghép và cách sinh token này. |
| [owner-store-key-rotation.sql dòng 4–35, 332, 342–358](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/owner-store-key-rotation.sql#L4-L35): `stores.key_generation`; bảng `private.store_key_rotations` có `status` `pending`/`applied`/`completed` và `applied_at` lấy từ `clock_timestamp()`, chính xác tới micro giây. Mật khẩu Auth đổi ở pha `dispatch`, còn `key_generation` chỉ tăng khi lượt đổi chuyển sang `applied`. Mỗi quán có tối đa một lượt `pending` hoặc `applied` ([dòng 41–42](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/owner-store-key-rotation.sql#L41-L42)). Mọi bước chuyển gọi `private.owner_rotation_lock_store`, hàm lấy khóa tư vấn `store-authority:<quán>` và khóa `for update` trên dòng quán ([dòng 114–119](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/owner-store-key-rotation.sql#L114-L119)): `owner_begin_store_key_rotation`, `owner_claim_store_key_rotation`, `owner_report_store_key_rotation`, `owner_advance_store_key_rotation` ([dòng 137, 215, 266, 331](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/owner-store-key-rotation.sql#L137-L331)). Luồng quên key coi quán đang đổi key khi có dòng `pending` ([owner-store-key-forgot.sql dòng 87, 140](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/owner-store-key-forgot.sql#L87-L140)). | Mã lưu thế hệ lúc cấp. Quán "đang đổi key" khi có dòng `pending`, đọc trong lúc giữ khóa `for share` dòng quán, nên lần đọc đứng trước hoặc sau trọn một bước chuyển. Có lượt đổi `pending` thì không tạo mã, không đổi mã và không trả phiên. Phiên quán không còn trong `auth.sessions` thì không tạo được mã; đổi key xóa mọi phiên của tài khoản quán. |
| [runtimePorts.ts dòng 103–125](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/runtimePorts.ts#L103-L125) và [project-preview.mjs dòng 140–152](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/scripts/project-preview.mjs#L140-L152): tính năng chủ quán bật bằng biến `VITE_*` lúc build. `previewBuildEnvironment` nhận hai chế độ: Preview, và bản demo công khai (production có bộ biến demo hợp lệ, `publicDemoClientKey` khác `null`). Production thiếu bộ biến demo thì ném lỗi `BUILD` (dòng 142). | QRP-T04 thêm `VITE_QR_PAIRING=1` ở chế độ Preview và thêm biến `VITE_PUBLIC_APP_ORIGIN`, chưa đặt biến này ở chế độ nào; Preview dùng origin đang mở. QRP-T16 gỡ cờ `VITE_QR_PAIRING` khỏi mã (DEC-QRP-17) và đặt cho chế độ demo `VITE_PUBLIC_APP_ORIGIN=https://pos-cafe-azure.vercel.app`, theo DEC-QRP-07 và DEC-QRP-12. Giá trị này phải trùng domain khai ở [project-public-demo.mjs dòng 9](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/scripts/project-public-demo.mjs#L9); test của QRP-T16 so hai giá trị. |
| [vercel.json](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/vercel.json): mọi đường dẫn ngoài `/api/` trả `index.html`. | Không sửa. Token nằm trong fragment của `/`. |

## Ranh giới Ports and Adapters

| Tầng | Thành phần mới | Ràng buộc |
|---|---|---|
| `src/core` | `pairingLink.ts`: hàm thuần `buildPairingLink(origin, token)`, `parsePairingLink(text, allowedOrigins)` trả token hoặc `PAIRING_IMAGE_NOT_POS`. Hàm kiểm độ dài trên chuỗi thô trước khi phân tích URL: dài hơn 2048 ký tự thì trả `PAIRING_IMAGE_NOT_POS` ngay. Link hợp lệ chỉ gồm origin, đường dẫn `/` và fragment `pair-token`, không có query. `readPairingFragment(hash)`, kiểm token `^[A-Za-z0-9_-]{43}$`. Hàm tính giờ hết hạn có bù lệch. `imageDimensions.ts`: `readImageDimensions(bytes)` đọc rộng và cao từ header, không giải mã ảnh; không đọc được thì trả `null`. PNG đọc IHDR. JPEG duyệt segment theo trường độ dài, không dò byte, bỏ qua APPn (gồm ảnh thu nhỏ EXIF) và lấy SOF đầu tiên ở mức ngoài cùng; SOF là marker `C0`–`CF` trừ `C4` (DHT), `C8` (JPG) và `CC` (DAC). GIF lấy giá trị lớn hơn giữa khung logic và biên của khung ảnh đầu (`left + width`, `top + height`). WebP đọc VP8, VP8L hoặc VP8X. BMP nhận cả header 12 byte (kích thước 16 bit) và header từ 40 byte, lấy trị tuyệt đối của chiều cao; rộng ≤ 0 hoặc cao bằng 0 thì trả `null`. Định dạng nhận theo chữ ký đầu file, không theo MIME: PNG `89 50 4E 47 0D 0A 1A 0A`, JPEG `FF D8 FF`, GIF `GIF87a` hoặc `GIF89a`, WebP `RIFF` với `WEBP` ở byte 8–11, BMP `BM`. Không khớp thì trả `null` | Không import Supabase, React hay thư viện QR. Có unit test |
| `src/ports` | `devicePairing.ts`: `IDevicePairingPort` gồm `issueCode(options?: { signal?: AbortSignal }): Promise<IssuedPairingCode>` và `redeemCode(token): Promise<{ storeNo: number }>`. `IssuedPairingCode = { token, expiresAt, serverNow }` | Thêm `devicePairing?` vào `AppPorts`. `IAuthRepo` thêm `beginPairingAttempt(): void` và `abandonPairingAttempt(): void`, cả hai đồng bộ, dùng khi bắt đầu và khi bỏ lượt ghép. Không có cờ hay thư viện |
| `src/adapters/supabase` | `devicePairingPort.ts`. `issueCode` gọi RPC `permission_issue_pairing_code` với `.abortSignal(controller.signal)`. Hạn 20 giây tính cho cả lời gọi, kể cả bước supabase-js lấy access token và làm mới phiên trước khi fetch: một `setTimeout` 20 giây gọi `controller.abort()` rồi báo `PAIRING_UNAVAILABLE`, chạy đua với lời gọi bằng `Promise.race`, như `createEmailChangePort` ở [ownershipTransferPort.ts dòng 84–102](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/adapters/supabase/ownershipTransferPort.ts#L84-L102); kết quả về muộn bị bỏ. Signal do panel truyền vào bị hủy thì adapter cũng hủy `controller`. `redeemCode` làm lần lượt: dừng ngay mà không gửi yêu cầu nếu lớp bọc storage đã bỏ lượt (mục Client; thêm ngày 15/12/2026 theo CB-01 của vòng review code thứ nhất), `clearEmployeeCredential`, POST `/api/owner-otp` với hạn 20 giây bằng `AbortController` và `setTimeout`, theo cách truyền signal của [ownerRecoveryPort.ts dòng 18–21](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/adapters/supabase/ownerRecoveryPort.ts#L18-L21), chờ `client.auth.initialize()`, dừng nếu lớp bọc storage đã bỏ lượt (mục Client), gọi ngay `setSession({ access_token: accessToken, refresh_token: refreshToken })`, `getStoreSession`, kiểm `storeNo`. `setSession` lỗi thì adapter đăng xuất cục bộ theo cách của `signOutLocally` rồi báo `PAIRING_UNAVAILABLE`, không tự thử lại. `getStoreSession` lỗi hoặc lệch `storeNo` thì đăng xuất cục bộ theo cách của `signOutLocally`, xem mục Ánh xạ trong adapter. Hai thời gian chờ 20 giây là lựa chọn của AI, Linh đồng ý ngày 12/12/2026 | Ánh xạ lỗi theo bảng ở mục Mã lỗi mới và mục Ánh xạ trong adapter |
| `src/adapters/mock` | Port mock: mã trong bộ nhớ theo quán, đồng hồ tiêm được, hủy lời gọi khi signal bị hủy, `redeemCode` đặt trạng thái ghép như `pairStore` mock, `beginPairingAttempt` và `abandonPairingAttempt` chỉ ghi nhật ký vì trạng thái mock nằm trong bộ nhớ và mất khi tải lại trang, có điểm điều khiển chỉ dành cho test, chỉ bật trên dev server, để giữ hoặc trả kết quả theo giờ giả và ghi nhật ký lời gọi (QRP-T04) | Cho phép test hết hạn, đổi key, quá giới hạn mà không chờ thật |
| `src/app` | `PairingQrPanel`, nút nhập ảnh, hàm vẽ ảnh PNG, bộ nhận token, nhận diện trình duyệt nhúng | `qrcode-generator` chỉ dùng ở đây. `jsqr` import tĩnh, nằm trong gói tải ban đầu (DEC-QRP-24) |

Test kiểm ranh giới kiến trúc hiện có phải tiếp tục đạt: `domain`, `core` và `ports` không import adapter hay thư viện QR.

## Dữ liệu và SQL

SQL ứng viên mới `supabase/candidate/store-pairing-code.sql`, áp sau SQL đổi key và bộ `owner-provisioning`. Thứ tự áp và cách triển khai theo quy ước candidate hiện có. Task QRP-T03 xác định file kê thứ tự.

```sql
create table private.store_pairing_codes (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  token_hash bytea not null unique check (octet_length(token_hash) = 32),
  key_generation bigint not null check (key_generation >= 0),
  issued_by uuid not null,
  issued_at timestamptz not null,
  expires_at timestamptz not null,
  redeem_count integer not null default 0 check (redeem_count >= 0),
  last_redeemed_at timestamptz,
  foreign key (store_id, issued_by) references public.employees(store_id, id) on delete cascade,
  check (expires_at = issued_at + interval '300 seconds')
);
create index store_pairing_codes_store_exp_idx on private.store_pairing_codes(store_id, expires_at);

create table private.store_pairing_attempts (
  id bigint generated always as identity primary key,
  source_net inet not null check (
    (family(source_net) = 4 and masklen(source_net) = 32) or
    (family(source_net) = 6 and masklen(source_net) = 64 and source_net = network(source_net))
  ),
  attempted_at timestamptz not null
);
create index store_pairing_attempts_net_idx on private.store_pairing_attempts(source_net, attempted_at);
create index store_pairing_attempts_at_idx on private.store_pairing_attempts(attempted_at);
```

- Bật RLS cho cả hai bảng và `revoke all` khỏi `public`, `anon`, `authenticated`, `service_role`. Chỉ hàm `security definer` được đọc và ghi.
- RPC tạo mã và RPC đổi mã đọc `now := private.write_clock()` một lần ở đầu và dùng giá trị này cho mọi so sánh và mọi cột giờ. RPC kiểm lại không so giờ.
- Cả ba RPC để `volatile`, như mặc định của PL/pgSQL. Mỗi câu lệnh trong hàm dùng snapshot mới, nên câu đọc lượt đổi key chạy sau bước khóa dòng quán thấy lượt vừa commit trong lúc chờ khóa.
- Lỗi dạng exception `P0401` được bắt và trả `private.permission_failure(code)`, như [permission-read.sql dòng 45](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/permission-read.sql#L45).

**`public.permission_issue_pairing_code() returns jsonb`**, `security definer`, chỉ `grant execute` cho `authenticated`:
1. `e := private.permission_current_employee(true)`. Hàm này khóa dòng quán `for share` và có thể báo sáu mã ở bảng đối chiếu.
2. Không có `settings.manage` trong `private.configured_employee_permissions(e.role, e.permission_overrides)` thì báo `FORBIDDEN`.
3. Quán có lượt đổi key `pending` thì báo `PAIRING_ROTATION_PENDING`.

   Bước này đứng trước bước kiểm phiên. Pha `dispatch` đổi mật khẩu và xóa mọi phiên của tài khoản quán, nhưng lượt đổi vẫn `pending` tới pha `publish`. Key mới chỉ được lưu cho quán và xếp hàng mail gửi chủ ở pha `publish`, cùng lúc lượt đổi chuyển sang `applied` ([owner-store-key-rotation.sql dòng 342–358](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/owner-store-key-rotation.sql#L342-L358)). Nếu kiểm phiên trước, máy có phiên cũ nhận `AUTH_REQUIRED` với câu "Vui lòng ghép lại" trong lúc key cũ đã hỏng, key mới chưa phát hành và không máy nào tạo được mã. Thứ tự này chỉ đổi mã lỗi trả về và không nới bước 4: lượt còn `pending` thì không cấp mã; sau `applied` thì bước 4 chặn phiên cũ.
4. Phiên quán của access token phải còn trong Auth. Đọc claim `session_id` từ `current_setting('request.jwt.claims', true)`, theo cách candidate hiện có, gồm cả bắt lỗi khi chuỗi claim không phải JSON ([permission-compatibility-prepare.sql dòng 41](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/permission-compatibility-prepare.sql#L41)). Repo chưa dùng `auth.jwt()` và harness chưa có hàm này. Báo `AUTH_REQUIRED` khi JWT không có `session_id`, hoặc không có dòng `auth.sessions` với `id::text = session_id` và `user_id = auth.uid()`. So bằng text để claim không phải UUID trả `AUTH_REQUIRED`, không gây lỗi ép kiểu `22P02`.

   Lượt đổi key đổi mật khẩu tài khoản quán ở pha `dispatch` bằng `auth.admin.updateUserById` ([rotation.ts dòng 76](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/functions/owner-provisioning/rotation.ts#L76), [index.ts dòng 59](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/functions/owner-provisioning/index.ts#L59)). Theo mã nguồn Auth `v2.198.0`, bước đổi mật khẩu và việc xóa toàn bộ phiên của tài khoản chạy trong cùng giao dịch ([hồ sơ T08](../../../docs/workflow/tasks/g01-g10-t08-session-review-2026-11-24.md), dòng 108). Vì vậy mọi access token của phiên cấp trước lần đổi key đều không qua bước này, kể cả token vừa làm mới ngay trước lúc đổi mật khẩu. Máy ghép lại bằng key mới có phiên mới nên qua được. Bước này không so mốc giờ, nên không phụ thuộc việc làm tròn giây hay độ lệch đồng hồ giữa Auth và database. Về bằng chứng trên staging: phép kiểm 12.10 thấy refresh của hai phiên cũ trả `refresh_token_not_found` (dòng 100). Số 0 dòng `auth.sessions` của quán thử ở dòng 104 được đo ở bước hậu kiểm cuối phép kiểm, sau khi đặt lại mật khẩu và đăng xuất cục bộ, nên chưa phải quan sát trực tiếp ngay sau lần đổi mật khẩu. TC-QRP-09 (d) đếm lại dòng phiên ngay sau lượt đổi key.

   Hai điều phải xác nhận trước khi viết RPC (QRP-T01). QRP-T01 xác nhận cả hai ngày 15/12/2026, xem [biên bản spike](../../../docs/workflow/tasks/qr-device-pairing-2026-12-06/spike-qrp-t01.md):
   - access token có claim `session_id`. Test hợp đồng hiện có đã kiểm claim này ([t08-auth-order.ci.mjs dòng 78](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/tests/contracts/t08-auth-order.ci.mjs#L78));
   - vai trò chủ sở hữu các hàm `security definer` của dự án đọc được dòng của `auth.sessions` ở staging. Linh chạy truy vấn chỉ đọc trong SQL Editor của staging: lấy vai trò qua `pg_proc.proowner` của `public.permission_get_store_session`, rồi kiểm `has_schema_privilege(vai trò, 'auth', 'usage')`, `has_table_privilege(vai trò, 'auth.sessions', 'select')`, `rolbypassrls` của vai trò và `relrowsecurity` của `auth.sessions`. Harness test hợp đồng chạy bằng vai trò đủ quyền nên không bắt được lỗi quyền này.

   Nếu vai trò đó không đọc được dòng của `auth.sessions` (thiếu quyền, hoặc bảng bật RLS mà vai trò không bỏ qua RLS), dùng phương án dự phòng: báo `AUTH_REQUIRED` khi JWT thiếu `iat`, hoặc khi `to_timestamp(iat) <= date_trunc('second', resolved_at)` của lượt `dispatch` ở trạng thái `confirmed` gần nhất ([owner-store-key-rotation.sql dòng 279](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/owner-store-key-rotation.sql#L279)). Phương án này có thể chặn nhầm máy ghép lại trong cùng giây và còn phụ thuộc lệch đồng hồ. Khi chuyển sang phương án dự phòng phải sửa spec, ca kiểm và chạy lại review phần này trước QRP-T03.

   Theo quyết định 42, access token đã cấp vẫn được chấp nhận tới khi hết hạn; trong khoảng đó máy cũ dùng POS được nhưng không tạo được mã. Các RPC khác không thêm kiểm tra này.
5. Xóa mã của quán có `expires_at <= now`.
6. Sinh token 32 byte base64url. Chèn `sha256(token)`, `key_generation` hiện tại, `issued_by = e.id`, `issued_at = now`.
7. Trả `{ ok: true, data: { token, expiresAt, serverNow } }`.

**`public.pairing_redeem_code(p_token_hash bytea, p_source_ip inet) returns jsonb`**, `security definer`, chỉ `grant execute` cho `service_role`:
1. Tính `net`: địa chỉ thuộc `::ffff:0:0/96` (IPv4 ánh xạ) được đổi về IPv4 trước. IPv4 giữ nguyên /32, IPv6 còn lại lấy `network(set_masklen(p_source_ip, 64))`. Nếu không đổi, mọi IPv4 ở dạng ánh xạ rơi vào cùng mạng `::/64` và dùng chung một bộ đếm. Lấy khóa tư vấn theo `net`.
2. Xóa bản ghi đếm có `attempted_at < now − 1 giờ`.
3. Đếm bản ghi của `net` có `attempted_at > now − 10 phút`. Đủ 30 thì trả `PAIRING_RATE_LIMITED`, không ghi thêm và không tra mã.
4. Ghi một bản ghi đếm với `attempted_at = now`.
5. Tìm mã theo hash. Không thấy thì trả `PAIRING_CODE_INVALID`.
6. Khóa dòng quán `for share`, rồi khóa dòng mã `for update`. Khóa dòng quán trước để cùng thứ tự với luồng đổi key.
7. Trả `PAIRING_CODE_INVALID` khi gặp một trong ba trường hợp:
   - `expires_at <= now`;
   - `key_generation` khác `stores.key_generation`;
   - quán có lượt đổi key `pending`.
8. Quán khác `active` thì trả `PAIRING_STORE_SUSPENDED`.
9. Tăng `redeem_count`, đặt `last_redeemed_at = now`, trả `{ ok: true, data: { storeId, storeNo, keyGeneration } }`. `keyGeneration` là `stores.key_generation` đã so ở bước 7; Edge dùng giá trị này cho bước kiểm lại.

Thứ tự trong hàm đổi mã bảo đảm yêu cầu bị giới hạn không lộ việc mã có tồn tại hay không.

**`public.pairing_confirm_session(p_store uuid, p_key_generation bigint) returns jsonb`**, `security definer`, chỉ `grant execute` cho `service_role`. Edge Function gọi hàm này sau khi đã tạo phiên và trước khi trả phiên cho điện thoại. Hàm không ghi gì.
1. `p_store` hoặc `p_key_generation` là null thì trả `PAIRING_CODE_INVALID`. Khóa dòng quán `for share`. Không có quán thì trả `PAIRING_CODE_INVALID`.
2. Trả `PAIRING_CODE_INVALID` khi quán có lượt đổi key `pending`, hoặc `stores.key_generation` khác `p_key_generation`.
3. Quán khác `active` thì trả `PAIRING_STORE_SUSPENDED`.
4. Trả `{ ok: true }`.

Vì sao cần hàm này. Pha `dispatch` đổi mật khẩu và xóa các phiên đang có của tài khoản quán, nhưng không chặn phiên tạo sau đó. RPC đổi mã chỉ chặn lượt đổi key đã bắt đầu trước lúc đổi mã. Lượt bắt đầu sau lúc đổi mã có thể chạy pha `dispatch` trước khi phiên được tạo, và phiên đó sống qua lượt đổi key. Bản ngày 06/12/2026 ghi khe này chỉ vài trăm mili giây và không xử lý; ghi như vậy là sai, vì điện thoại có thể giữ `token_hash` tới hết hạn OTP rồi mới gọi `verifyOtp`. Từ ngày 12/12/2026 phiên được tạo ở Edge rồi kiểm lại bằng hàm này:
- Phiên chỉ sống qua một lượt đổi key khi được tạo sau pha `dispatch` của lượt đó.
- Nếu lượt đó đã áp trước bước đổi mã, mã mang thế hệ key mới, nên phiên là phiên cấp sau lượt đổi key, như khi ghép bằng key mới.
- Nếu không, lượt đó bắt đầu sau bước đổi mã, vì bước đổi mã từ chối khi có lượt `pending`. Lúc kiểm lại, lượt đó hoặc còn `pending`, hoặc đã áp và `key_generation` đã tăng. Cả hai trường hợp trả `PAIRING_CODE_INVALID`, và Edge thu hồi phiên.
- Lượt đổi key bắt đầu sau bước kiểm lại thì pha `dispatch` của nó xóa phiên này như mọi phiên khác.

Khóa `for share` xếp lần đọc này trước hoặc sau trọn một bước chuyển của lượt đổi key, vì mọi bước chuyển giữ khóa `for update` trên cùng dòng quán tới hết giao dịch.

- Không đổi RLS, policy hay cột của bảng hiện có. Không dùng realtime.
- **Hoàn tác:** trước QRP-T16, tắt hai cờ là đủ để ngừng tính năng. Từ QRP-T16, cờ phía app đã gỡ (DEC-QRP-17); tắt cờ Edge chặn việc đổi mã lấy phiên, còn gỡ hẳn thì revert. Gỡ hẳn thì `drop function` ba RPC và hai hàm phụ `private.pairing_epoch_ms`, `private.pairing_source_net`, rồi `drop table` hai bảng. Dữ liệu mất đi chỉ là mã ngắn hạn và bản ghi đếm.

## Edge Function

Action `redeemPairingCode` trong `owner-provisioning`:
- Chỉ chạy khi `POS_CAFE_QR_PAIRING_ENABLED=1`, nếu không thì trả `PAIRING_UNAVAILABLE`. Bật cờ mà thiếu `SUPABASE_ANON_KEY` thì phần ghép QR tự tắt (trả `PAIRING_UNAVAILABLE`, ghi một dòng lỗi không chứa giá trị bí mật) thay vì làm lỗi lúc nạp module; các action khác không bị phần ghép QR làm hỏng. Cấu hình đổi Store Key vẫn lỗi lúc nạp module khi thiếu biến này, như trước change. AI chọn cách này ngày 15/12/2026 theo CB-03 của vòng review code thứ nhất. Chưa có ca kiểm tự động, vì `index.ts` là entry Deno.
- Các bước:
  1. Đọc body có giới hạn kích thước như các action khác.
  2. `verifyIngress` lấy IP. Kết quả `null` thì trả `PAIRING_UNAVAILABLE` mà không gọi database. Trường hợp này gồm thiếu header, chữ ký sai, lệch giờ quá 30 giây, chữ ký tính trên body khác và IP bị sửa sau khi ký.
  3. Body chỉ được có `action` và `token`; có khóa khác thì trả `PAIRING_CODE_INVALID`. Bước này chạy sau `verifyIngress` (CB-04 của vòng review code thứ nhất), nên request không ký mà có khóa thừa nhận `PAIRING_UNAVAILABLE`. Kiểm `token` khớp `^[A-Za-z0-9_-]{43}$`; sai thì trả `PAIRING_CODE_INVALID` mà không gọi database.
  4. Gọi `pairing_redeem_code` với `sha256(token)` và IP. Thành công thì nhận `storeId`, `storeNo` và `keyGeneration`, rồi kiểm: `storeId` là chuỗi UUID, `storeNo` là số nguyên dương, `keyGeneration` là số nguyên không âm. Sai thì trả `PAIRING_UNAVAILABLE`, không gọi `generateLink`. `keyGeneration` có thể là 0 ở quán chưa đổi key lần nào.
  5. Thành công thì gọi `generateLink({ type: "magiclink", email: "store" + storeNo + "@store.pos.local" })` bằng client `service_role` có `boundedFetch`.
  6. Kiểm kết quả: `data.user.id === storeId` và `data.properties.verification_type === "magiclink"`. Sai thì trả `PAIRING_UNAVAILABLE`.
  7. Tạo client riêng bằng `SUPABASE_ANON_KEY` như `verifyPassword`: `persistSession: false`, `autoRefreshToken: false`, `detectSessionInUrl: false`, `global: { fetch: boundedFetch }`. Gọi `verifyOtp({ type, token_hash: properties.hashed_token })`, với `type: "magiclink"` (QRP-T01, 15/12/2026). Lỗi hoặc không có phiên thì làm lại bước 5 đến 7 đúng một lần; lần thứ hai vẫn lỗi thì trả `PAIRING_UNAVAILABLE`. Lỗi có HTTP status 429 thì không làm lại mà trả `PAIRING_UNAVAILABLE` ngay. Lý do thử lại: token chưa dùng có thể bị lượt `generateLink` sau thay (TC-QRP-25 (b)), và các lượt chạy chồng nhau có thể làm một lượt lỗi (TC-QRP-25 (c)).
  8. Kiểm phiên: `user.id === storeId`, có `access_token` và `refresh_token`. Sai thì thu hồi phiên theo bước 10 rồi trả `PAIRING_UNAVAILABLE`.
  9. Gọi `pairing_confirm_session(storeId, keyGeneration)` bằng client `service_role`. Kết quả `PAIRING_CODE_INVALID` hoặc `PAIRING_STORE_SUSPENDED` thì thu hồi phiên rồi trả đúng mã đó. Lỗi, timeout hoặc mã lạ thì thu hồi phiên rồi trả `PAIRING_UNAVAILABLE`.
  10. Thu hồi phiên bằng `auth.admin.signOut(access_token, "local")` của client riêng, như dòng 87 của `index.ts`. Thu hồi lỗi thì vẫn trả mã lỗi của bước gọi nó và không trả token. Phiên đó còn trong Auth nhưng không ai giữ token, xem mục Rủi ro.
  11. Trả `{ ok: true, data: { accessToken, refreshToken, storeNo } }`.

- Mã lỗi và HTTP status:

  | Mã | HTTP |
  |---|---|
  | `PAIRING_CODE_INVALID` | 400 |
  | `PAIRING_STORE_SUSPENDED` | 403 |
  | `PAIRING_RATE_LIMITED` | 429 |
  | `PAIRING_UNAVAILABLE` | 503 |

- Lỗi Auth, timeout 12 giây hoặc exception bất kỳ trong action đều trả `PAIRING_UNAVAILABLE`; nếu phiên đã được tạo thì thu hồi trước theo bước 10. Thêm bốn mã vào tập `errors`.
- Phản hồi có `Cache-Control: no-store`.
- Không ghi token, `hashed_token`, access token, refresh token, email hay `action_link` vào log.
- Không gửi email. Không dùng `action_link`.
- `hashed_token` do Auth cấp dùng được một lần, theo hạn OTP của dự án. Edge dùng nó ngay trong cùng lời gọi; giá trị này không rời Edge Function.
- Tổng thời gian của action có thể vượt hạn 15 giây của cổng khi nhiều lời gọi cùng chậm. Khi đó cổng trả `PAIRING_UNAVAILABLE`; phiên Edge đã tạo, nếu có, không tới tay ai.
- `verifyOtp` chạy từ Edge Function, nên giới hạn tần suất verify của Auth có thể tính theo địa chỉ của Edge và dùng chung cho mọi quán. QRP-T01 ghi cấu hình giới hạn này.
- QRP-T01 xác nhận trước khi viết action. Mọi mục dưới đây đã xác nhận ngày 15/12/2026, xem [biên bản spike](../../../docs/workflow/tasks/qr-device-pairing-2026-12-06/spike-qrp-t01.md):
  - kiểu `type` mà `verifyOtp` chấp nhận;
  - `verifyOtp` trên client không lưu phiên trả đủ `access_token` và `refresh_token`; cặp token này dùng được với `setSession` trên một client khác và làm mới được;
  - `admin.signOut(access_token, "local")` chỉ thu hồi đúng phiên đó;
  - định dạng thật của refresh token, để chốt mẫu ở cổng;
  - cấu hình giới hạn tần suất verify của Auth;
  - định dạng thật của `hashed_token`;
  - việc lần gọi `generateLink` sau có làm token chưa dùng của lần trước mất hiệu lực hay không;
  - access token cấp qua magic link có claim `session_id`, và phiên đó có trong `auth.sessions`;
  - vai trò chủ sở hữu hàm `security definer` đọc được dòng của `auth.sessions`, kiểm bằng các truy vấn chỉ đọc ở bước 4 của RPC tạo mã.

## Cổng `/api/owner-otp`

Nhánh `redeemPairingCode` tách khỏi các action hiện có:

| Điều kiện | Phản hồi của cổng | Gọi Edge Function |
|---|---|---|
| `token` không phải chuỗi hoặc dài hơn 64 ký tự | 400 `{ ok: false, code: "PAIRING_CODE_INVALID" }` | Không |
| Có khóa demo công khai (`publicDemoClientKey(env)` khác `null`), trước QRP-T16 | 503 `{ ok: false, code: "PAIRING_UNAVAILABLE" }` | Không |
| Môi trường Preview không hợp lệ, thiếu IP hoặc khóa ingress, theo cùng điều kiện các action khác | 503 `PAIRING_UNAVAILABLE` | Không |
| Hợp lệ | Body gửi đi được dựng lại là `{"action":"redeemPairingCode","token":<token>}`. Không gửi `authorization` hay `x-pos-employee-token` | Có |
| Edge trả 200, `ok: true`, `data.accessToken` gồm ba phần base64url ngăn bằng dấu chấm và dài tối đa 4096 ký tự, `data.refreshToken` khớp `^[A-Za-z0-9_-]{8,512}$`, và `data.storeNo` là số nguyên dương | 200 `{ ok: true, data: { accessToken, refreshToken, storeNo } }`, chỉ ba trường này | — |
| Edge trả đúng một trong bốn cặp mã và HTTP của bảng ở mục Edge Function | Cùng HTTP, `{ ok: false, code }` | — |
| Mọi phản hồi khác, JSON hỏng, exception, timeout 15 giây | 503 `PAIRING_UNAVAILABLE` | — |

QRP-T01 đo ngày 15/12/2026: refresh token dài 12 ký tự base64url, nên giữ mẫu `^[A-Za-z0-9_-]{8,512}$`. Nhánh này không ghi body của phản hồi vào log và đặt `Cache-Control: no-store`.

Từ QRP-T16, dòng chặn bản demo được bỏ:
- Bản demo đi theo dòng "Hợp lệ" với khóa ingress `POS_PUBLIC_DEMO_OTP_INGRESS_KEY` và `apikey` của bản demo, giống các action demo đang có ([api/owner-otp.js dòng 73–75](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/api/owner-otp.js#L73-L75)).
- Thiếu IP hoặc khóa ingress demo sai độ dài vẫn trả 503 `PAIRING_UNAVAILABLE`, không gọi Edge Function.
- Danh sách action bị chặn trên bản demo ở dòng 76 giữ nguyên.
- Điều kiện cấu hình: Edge Function chỉ kiểm chữ ký bằng một khóa `POS_CAFE_OTP_INGRESS_KEY` ([index.ts dòng 116](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/functions/owner-provisioning/index.ts#L116), [handler.ts dòng 149–159](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/functions/owner-provisioning/handler.ts#L149-L159)). Vì vậy `POS_PUBLIC_DEMO_OTP_INGRESS_KEY` của bản demo phải cùng giá trị với khóa đó. Các action demo đang chạy, như yêu cầu OTP tạo quán, cũng dựa vào điều kiện này. Spec không kiểm được giá trị secret. Linh xác nhận hai secret được đặt từ cùng một giá trị và không ghi giá trị ra đâu. Nếu hai khóa lệch, TC-QRP-29 (b) lỗi và đi theo cách lùi lại ở mục Rủi ro.

## Client

**Bộ nhận token.** Module `pairingLinkInbox` trong `src/app`:
- Đọc `window.location.hash` một lần khi module được nạp, trước khi render. Vì vậy React StrictMode không làm đọc hai lần.
- Nghe `hashchange` trong suốt vòng đời app.
- Mỗi lần thấy fragment có `pair-token`, gọi `history.replaceState(null, "", pathname + search)` ngay, kể cả khi token sai hoặc cờ tắt.
- Kết quả đọc được đặt vào app store, chỉ trong bộ nhớ, ở một trong hai dạng:
  - token hợp lệ;
  - đánh dấu "sai định dạng", khi token sai mẫu hoặc fragment có tham số khác.

Cờ tắt thì không đặt gì.

**Điều phối.** Khi có token hoặc dấu sai định dạng trong bộ nhớ, `App` xét bảng dưới **từ trên xuống** và làm theo dòng đầu tiên khớp. Xử lý xong thì xóa khỏi bộ nhớ. Mỗi trường hợp chỉ hiện một thông báo.

| Thứ tự | Trạng thái | Hành động |
|---|---|---|
| 1 | `rePairingStore` đang bật | Bỏ, báo `PAIRING_ALREADY_PAIRED`. Không chen vào luồng ghép lại |
| 2 | Query phiên quán chưa xong | Chờ |
| 3 | Query phiên quán lỗi | Bỏ, không báo thêm. App đã hiện lỗi của query hoặc màn cập nhật (App.tsx dòng 75–81) |
| 4 | Quán của máy đang tạm ngưng (màn tạm ngưng) | Bỏ, không báo. Màn tạm ngưng giữ nguyên |
| 5 | Đã có phiên quán | Bỏ, báo `PAIRING_ALREADY_PAIRED`. Giữ màn, quán và nhân viên hiện tại |
| 6 | Chưa ghép, tab đang ở màn tạo quán (`screen === "createStore"`), kể cả khi màn này vừa được khôi phục | Bỏ, báo "Tab này đang ở màn tạo quán nên chưa dùng được mã QR. Hãy rời màn tạo quán rồi quét lại mã, hoặc mở mã trong tab mới." Giữ màn tạo quán |
| 7 | Chưa ghép, dấu sai định dạng | Chuyển `storePairing`, báo `PAIRING_CODE_INVALID`, không gọi mạng |
| 8 | Chưa ghép, token hợp lệ, đang có lượt ghép khác bằng key, link hoặc ảnh, kể cả lúc đang đọc ảnh | Bỏ token mới, không báo |
| 9 | Chưa ghép, token hợp lệ | Chuyển `storePairing`, chạy `pairStoreByCodeForSession` |

Bảng chỉ được xét sau khi effect khôi phục luồng tạo quán ([App.tsx dòng 56–58](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/App.tsx#L56-L58)) đã chạy, để token đọc lúc tải trang không đi qua dòng 7 đến 9 trước khi màn tạo quán được khôi phục.

Dòng 6 áp cho mọi lúc tab ở màn tạo quán, vì chuyển sang màn ghép giữa chừng sẽ bỏ dở lượt tạo quán. Câu báo không gọi tên nút nào, vì màn tạo quán được khôi phục là bước kết quả, không có nút "Quay lại", chỉ có lối rời màn khác; còn bản build không bật tạo quán chỉ có trang giới thiệu. Lượt tạo quán chưa có kết quả cuối vẫn được giữ trong sessionStorage sau khi rời màn, nên tải lại đúng tab đó sẽ khôi phục màn tạo quán lần nữa. Vì vậy câu báo gợi ý mở mã trong tab mới.

Dòng 6 đứng sau dòng 4 và 5 vì effect khôi phục đặt `createStore` mà không xét trạng thái ghép, còn màn tạm ngưng được vẽ trước khi xét màn hiện tại ([App.tsx dòng 84–97](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/App.tsx#L84-L97)). Máy đã ghép hoặc quán tạm ngưng vì vậy vẫn theo dòng 4 và 5.

Dòng 1 đứng trước dòng 2 vì luồng ghép lại gọi `queryClient.clear()` ([useRotatedStorePairing.ts dòng 19–20](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/useRotatedStorePairing.ts#L19-L20)). Nếu xét query trước, token có thể chờ rồi bị đem đi đổi khi ghép lại thất bại.

- Mỗi tab chỉ có một lượt ghép chạy tại một thời điểm, dùng chung cho ghép bằng key, link và ảnh. Trạng thái lượt ghép nằm trong bộ nhớ của tab, không chia sẻ giữa các tab. Lượt bắt đầu khi bấm "Ghép thiết bị", khi chạy dòng 9, hoặc khi đã chọn xong file ảnh, và kết thúc khi có kết quả, kể cả mọi lỗi ở bước tải thư viện, đọc file hay giải mã ảnh. Trong lượt, màn ghép tắt các điều khiển nêu ở bảng đối chiếu.
- **Bỏ lượt ghép.** Hiện nay, bấm "Quay lại" hoặc "Tạo quán mới" khi lượt ghép bằng key chưa xong thì lượt vẫn chạy nền: thành công thì mutation làm mới query phiên quán ([useSessionFlow.ts dòng 44–52](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/features/session/useSessionFlow.ts#L44-L52)), và nếu app đang ở màn chào thì chuyển sang màn nhập PIN ([App.tsx dòng 65](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/App.tsx#L65)). Linh chọn giữ các nút này và yêu cầu tránh chạy nền (DEC-QRP-14 mục 6). Cách làm:
  1. **Lớp bọc storage.** `createSupabaseBrowserClient` truyền `auth.storage` là một lớp bọc `localStorage` và giữ nguyên khóa lưu phiên mặc định của supabase-js, nên máy đã ghép không mất phiên khi cập nhật. Trình duyệt không cho dùng `localStorage` thì lớp bọc dùng bộ nhớ của trang, như mặc định của supabase-js. Lớp bọc có hai thao tác đồng bộ:
     - `markAttemptStart()`: từ lần gọi đầu tiên trong trang, lớp bọc bắt đầu ghi nhận. Mỗi khi `setItem` của trang ghi khóa phiên mà storage chưa có phiên, hoặc phiên mới có claim `session_id` khác phiên đang lưu, lớp bọc thêm `session_id` của phiên mới vào tập W của trang. Lần làm mới phiên giữ nguyên `session_id`, nên không thêm gì. Phiên mới không đọc được claim thì lớp bọc luôn thêm giá trị rỗng vào W; storage trống không được coi là phiên có claim rỗng.
     - `abandonAttempt()`: đọc phiên đang lưu thẳng từ storage gốc. Có phiên mà `session_id` thuộc W, kể cả giá trị rỗng khi không đọc được claim, thì xóa khóa phiên khỏi storage gốc, không qua supabase-js. Sau đó, với trang này, lớp bọc coi storage là trống: `getItem` trả `null`, `setItem` và `removeItem` không làm gì.
  2. `SupabaseAuthRepo.beginPairingAttempt()` gọi `markAttemptStart()`. `SupabaseAuthRepo.abandonPairingAttempt()` gọi `abandonAttempt()` rồi `void client.auth.dispose()`. Trong auth-js 2.108.1, bản `package-lock.json` khóa ở `29852a5`, `dispose()` dừng tự làm mới phiên, đóng BroadcastChannel và gỡ mọi subscriber của `onAuthStateChange`. Phần chạy trước lúc đóng kênh không chờ mạng, nên kênh đóng trước khi phản hồi nào của lượt cũ được xử lý. Nếu bấm khi `initialize()` còn chờ, khối `finally` của `_initialize` chạy sau `dispose()`, gắn lại listener `visibilitychange` và chạy lại tự làm mới. Việc này vô hại: lớp bọc trả `null`, nên lượt tự làm mới không thấy phiên, không gửi yêu cầu và không phát sự kiện, và trang tải lại ngay sau đó. App gọi `beginPairingAttempt()` khi lượt ghép bắt đầu, cùng lúc tắt các nút, cho cả key, link và ảnh.
  3. Bấm một trong hai nút khi có lượt ghép chưa có kết quả: app gọi `abandonPairingAttempt()`, đánh dấu lượt đã bỏ, ghi `sessionStorage["pos-cafe:pairing-target"]` là `landing` hoặc `createStore` theo nút đã bấm, hiện lớp che toàn màn hình, rồi gọi `window.location.reload()` như `CompatibilityUpdateGate` ([App.tsx dòng 25–30](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/App.tsx#L25-L30)). Lớp che nằm trên `Toaster` ([AppProviders.tsx dòng 59–68](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/AppProviders.tsx#L59-L68)), có câu "Đang tải lại…" và đúng một nút "Tải lại" gọi lại `window.location.reload()`, cho trường hợp tải lại treo hoặc bị dừng, kể cả trong trình duyệt nhúng không hiện nút tải lại. Lượt đã bỏ không gửi thêm yêu cầu ghép hay yêu cầu nhận phiên nào: đọc xong ảnh thì không gọi `redeemCode`; cổng trả cặp token sau lúc bấm thì `redeemCode` dừng, không gọi `setSession`. `setSession` của auth-js chờ `initializePromise` rồi mới gửi `GET /auth/v1/user`, và bước khôi phục phiên lúc khởi tạo client có thể gọi mạng để làm mới phiên đang lưu. Vì vậy `redeemCode` chờ `client.auth.initialize()` xong rồi mới kiểm lượt đã bỏ, và gọi `setSession` ngay sau bước kiểm. Với auth-js 2.108.1 không cấu hình `lock`, từ bước kiểm tới lúc gửi `GET /auth/v1/user` chỉ còn microtask, nên lần bấm không chen vào giữa được; TC-QRP-07 (f5-f) kiểm từ lúc `initialize()` xong, qua bước kiểm lượt đã bỏ và lời gọi `setSession`, tới lúc gửi `GET /auth/v1/user` không qua macrotask nào; (f5-i) kiểm bước chờ khởi tạo đứng trước bước kiểm lượt đã bỏ. Khi nâng phiên bản auth-js, hai ca này phải đạt lại, và phải đọc lại giá trị mặc định của `lock` trong `GoTrueClient`: bản 2.108.1 chỉ dùng khóa khi `settings.lock` được truyền. jsdom không có `navigator.locks`, nên hai ca không thấy được bước chờ khóa mà trình duyệt thật có thể có. Kết quả về sau của lượt bị bỏ qua: không hiện toast, không chuyển màn, không làm mới query. Không hỏi lại. Ghi sessionStorage lỗi thì vẫn tải lại.
  4. Trang cũ còn chạy tới khi trình duyệt tải xong trang mới, có thể nhiều phút nếu mạng treo. Phản hồi của lượt cũ về trong lúc này không ghi được phiên và không phát sự kiện nào sang tab khác. supabase-js của trang cũ thấy storage trống nên không gửi yêu cầu mới nào mang phiên đang lưu, kể cả yêu cầu đăng xuất. Phiên mà trang đã ghi trước lúc bấm có `session_id` thuộc W nên đã bị xóa, kể cả khi tab khác đã làm mới phiên đó. Phiên do tab khác ghép không thuộc W, nên không bị xóa. Lớp che giữ người dùng khỏi thao tác trên trang cũ. Tải lại trang dừng mọi bước của lượt phía trình duyệt, kể cả lúc đang tải bộ đọc mã hoặc đọc ảnh. Link mã đã bị xóa khỏi địa chỉ ngay khi đọc, nên trang mới không có token.
  5. Trang mới không gỡ phiên nào. Module đọc màn đích một lần khi nạp, như bộ nhận token, rồi xóa khỏi sessionStorage. Lần đọc phiên quán đầu tiên trả chưa ghép mà app còn ở màn chào thì app mở màn đích: `landing` giữ màn chào, `createStore` mở màn tạo quán. Kết quả là đã ghép hoặc lỗi, hoặc người dùng đã rời màn chào, thì app bỏ màn đích và theo điều hướng hiện có.
  6. Bấm hai nút khi không có lượt ghép nào chạy, kể cả ngay sau khi lượt vừa lỗi, thì chuyển màn như hiện nay, không tải lại.
  7. Trước QRP-T16, các bước 1–6 chỉ chạy khi build có `VITE_QR_PAIRING=1`. Tắt cờ thì luồng nhập Store Key giữ đúng hành vi trước change này, kể cả lỗi lượt cũ chạy nền nêu ở đầu mục. Từ QRP-T16, cờ được gỡ khỏi mã nên các bước này luôn chạy (DEC-QRP-17).

  Lý do tải lại thay vì hủy lượt trong trang: `signInWithPassword`, `setSession` và `getStoreSession` đi qua supabase-js, không nhận signal, nên không hủy được từ ngoài. Lượt cũ chạy nền có thể ghi, kiểm hoặc đăng xuất phiên của lượt sau. Bản ngày 08/12/2026 tắt các nút và thêm nút "Tải lại ứng dụng" sau 30 giây; Linh không chọn cách đó.

  Lý do gỡ phiên ngay lúc bấm: bản đầu của vòng 21 để trang mới gỡ phiên theo một dấu trong sessionStorage. AI review vòng 21 chỉ ra hai chỗ hở của cách đó: trang mới có thể chỉ tải xong sau nhiều phút, lúc tab khác đã ghép, nên bước gỡ làm tab kia mất phiên; và bước gỡ cần gọi mạng nên có thể lỗi đúng lúc bắt đầu lượt ghép mới. Gỡ lúc bấm không cần gọi mạng. Bản vòng 22 gỡ mọi phiên có `session_id` khác phiên lúc lượt bắt đầu, nên vẫn gỡ phiên mà tab khác ghép trong lúc lượt treo; AI review vòng 22 đề xuất chỉ gỡ phiên do chính trang ghi, và AI chọn cách đó. Cũng ở vòng 22, AI review chỉ ra trang cũ vẫn phát sự kiện phiên sang tab khác qua BroadcastChannel, nên bước bỏ lượt gọi thêm `dispose()`. Cách làm này do AI đề xuất ngày 12/12/2026, Linh xác nhận cùng ngày (điểm 2 cuối DEC-QRP-14).
- Client không tự chạy lại lượt đổi mã. Edge Function tự lấy lại token đăng nhập một lần khi `verifyOtp` lỗi (mục Edge Function). `setSession` lỗi thì adapter báo `PAIRING_UNAVAILABLE`; người dùng quét lại mã.

**Panel Cài đặt.** `PairingQrPanel` có:
- QR `pairing-qr-image` vẽ bằng canvas từ `qrcode-generator`, mức sửa lỗi M, lề 4 ô, tối thiểu 240 × 240 CSS px;
- `pairing-expires-at`, `pairing-countdown` và lưu ý `pairing-warning` (khung vàng, hiện ở mọi trạng thái của panel; DEC-QRP-19);
- dòng hướng dẫn `pairing-instructions` "Quét bằng camera điện thoại, hoặc mở POS Cafe → Đã có quán → Nhập ảnh mã QR.";
- nút `pairing-copy-image`, `pairing-download-image`, `pairing-show-new`;
- vùng `pairing-panel-status`.

Giờ hiển thị theo múi giờ cấu hình của quán, như báo cáo ([permission-read.sql dòng 15–16](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/candidate/permission-read.sql#L15-L16)).
- Giờ phút lấy phần nguyên và bỏ giây, nên giờ hiện có thể sớm hơn giờ hết hạn thật tới 59 giây, không bao giờ muộn hơn.
- Panel chỉ gọi tạo mã khi cài đặt quán, gồm tên và múi giờ, đã tải xong.
- Múi giờ rỗng đã được đọc thành `Asia/Saigon` khi đọc cài đặt quán, nhưng mapper chỉ thay giá trị rỗng, không kiểm chuỗi không hợp lệ ([mappers.ts dòng 92](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/adapters/supabase/mappers.ts#L92)). Panel tự kiểm múi giờ bằng `Intl.DateTimeFormat`; không hợp lệ thì dùng `Asia/Saigon`. Đây là lựa chọn của AI, Linh đồng ý ngày 12/12/2026; nơi khác trong app rơi về UTC khi gặp múi giờ lỗi ([historyHelpers.ts dòng 31–46](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/features/pos/historyHelpers.ts#L31-L46)).

Cách làm mới và lưu giờ:
- Thao tác gần nhất là pointerdown hoặc keydown trong drawer Cài đặt.
- Mã đang hiện giữ nguyên tới giờ hết hạn theo giờ server, tức 300 giây sau giờ cấp. Panel không lấy mã mới trước mốc này. Lý do: Linh chốt ngày 12/12/2026 rằng mã chỉ nên tạo một lần và đợi tới khi hết hạn, vì người dùng có thể đã lưu ảnh mã trước đó (DEC-QRP-11 mục 11.8).
- Panel ở một trong năm trạng thái: đang hiện mã, đang chờ lời gọi, chờ tab hiện lại (mã đã hết hạn lúc tab bị ẩn), đã dừng làm mới (đang hiện "Hiện mã mới"), và lỗi (đang hiện "Thử lại").
- Lúc mã đang hiện hết hạn, panel ẩn mã. Tab đang hiển thị (`document.visibilityState === "visible"`): lần thao tác gần nhất cách lúc đó chưa tới 30 phút thì lấy mã mới; nếu không thì chuyển sang đã dừng làm mới, hiện "Mã đã hết hạn và tạm dừng làm mới." cùng nút "Hiện mã mới". Tab bị ẩn: chỉ ẩn mã và chuyển sang chờ tab hiện lại.
- Lúc tab hiện lại ở trạng thái chờ tab hiện lại: lần thao tác gần nhất cách lúc đó chưa tới 30 phút thì lấy mã mới ngay; nếu không thì chuyển sang đã dừng làm mới. Tab hiện lại ở trạng thái khác thì không gửi lời gọi.
- Ở trạng thái đã dừng làm mới và trạng thái lỗi, thao tác mới hay việc tab hiện lại đều không gửi lời gọi; chỉ nút "Hiện mã mới" hoặc "Thử lại" gửi.
- Người quét ở những giây cuối có thể tới server sau giờ hết hạn và nhận `PAIRING_CODE_INVALID`; khi đó quét lại mã mới. Linh chấp nhận giới hạn này khi bỏ mục 11.8.
- Lời gọi tạo mã lỗi thì panel ẩn QR, hiện thông báo theo mục Mã lỗi mới và chuyển sang trạng thái lỗi, không tự gọi lại.
- Panel có tối đa một lời gọi tạo mã chưa bị hủy tại một thời điểm. Lời gọi trả mã thì hiện mã đó; lời gọi lỗi thì xử lý như trên.
- Lời gọi tạo mã có hạn 20 giây ở adapter, tính cho cả lời gọi như mục Ranh giới; hết hạn thì adapter báo `PAIRING_UNAVAILABLE` và panel xử lý như lời gọi lỗi, có nút "Thử lại". Đây là lựa chọn của AI, Linh đồng ý ngày 12/12/2026.
- Khi chưa có mã để hiện mà đang chờ lời gọi, gồm lần mở đầu, lúc làm mới sau giờ hết hạn, và sau khi bấm "Hiện mã mới" hoặc "Thử lại", `pairing-panel-status` hiện "Đang tạo mã QR…".
- Đóng panel thì hủy lời gọi đang chạy qua signal truyền vào `issueCode` và bỏ kết quả của nó; mở lại thì tạo mã như lần mở đầu, không dùng lại lời gọi cũ. Lời gọi bị hủy có thể đã được server chạy xong; mã đó còn hiệu lực tới hết 300 giây nhưng không ai thấy token, vì token không được hiện hay lưu.
- Panel lưu `expiresAt` và độ lệch giờ của mã đang hiện. Không lưu token sau khi đóng panel.
- App kiểm lại quyền (cửa sổ lấy lại focus, tab hiện lại, có mạng lại) không tính là đóng panel. Trong lúc trạng thái quyền chưa về `verified`, drawer giữ panel gắn nếu bundle quyền gần nhất vẫn có `settings.manage`, ẩn panel và hiện "Đang kiểm tra lại quyền."; panel giữ mã, đếm ngược và các hẹn giờ của nó. Lần làm mới quyền bỏ `settings.manage` thì drawer đóng panel. Key của panel gồm `generation` của phiên quyền (DEC-QRP-25).

**Ảnh PNG.** Canvas 720 × 960 px, nền trắng, chữ đen, font của app. QR chiếm ít nhất 480 × 480 px với 4 ô lề trắng.
- Chỉ vẽ chữ sau `document.fonts.ready`. Xuất bằng `canvas.toBlob("image/png")`.
- Dòng đầu là “Ghép máy vào quán <tên quán>” theo UC-QRP-02 (DEC-QRP-17). Dòng này xuống dòng theo độ rộng ảnh, tối đa 2 dòng; phần dư thay bằng “…”.
- Tên file `ghep-may-quan-<số quán>-<HHmm giờ hết hạn theo giờ quán>.png`. Số quán được thêm số 0 ở đầu cho đủ ít nhất 4 chữ số, ví dụ `0012`; quán số 12345 giữ `12345`.
- Sao chép: `navigator.clipboard.write([new ClipboardItem({ "image/png": blobPromise })])`, gọi đồng bộ trong sự kiện bấm để Safari chấp nhận. Không có `ClipboardItem` hoặc lời gọi bị từ chối thì hiện "Không sao chép được ảnh. Hãy bấm Tải ảnh."
- Tải: `<a download>` với URL đối tượng, thu hồi sau khi bấm.

**Nhập ảnh.** `<input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/bmp">`.
1. Kiểm `file.size` trước khi đọc.
2. Xác định định dạng theo chữ ký ở đầu file như `readImageDimensions`, không theo `file.type`. Lý do: ảnh nhận qua ứng dụng nhắn tin có thể có `file.type` rỗng hoặc sai. Thuộc tính `accept` vẫn liệt kê đúng năm kiểu như trên, vì việc chuyển ảnh HEIC sang JPEG trên iPhone dựa vào thuộc tính này (xem đoạn HEIC bên dưới). Nó chỉ là gợi ý cho hộp chọn ảnh, không thay bước kiểm chữ ký.
3. Đọc byte của file và gọi `readImageDimensions`. Không đọc được kích thước, hoặc `width × height` lớn hơn 40.000.000, thì báo `PAIRING_IMAGE_UNREADABLE` và **không giải mã ảnh**. Lý do: một PNG một màu dưới 10 MB có thể khai 20000 × 20000 điểm ảnh, giải mã cần khoảng 1,6 GB và làm sập tab, nhất là trên Safari iOS.
4. `createImageBitmap`. Ảnh nhiều khung chỉ đọc khung đầu.
5. Vẽ lên canvas, cạnh dài tối đa 1600 px.
6. `jsQR(imageData.data, w, h)`.
7. `parsePairingLink` với `allowedOrigins = [VITE_PUBLIC_APP_ORIGIN, location.origin]`, bỏ giá trị rỗng.

Ảnh HEIC trên iPhone thường được trình duyệt chuyển sang JPEG khi chọn qua `accept` ảnh. Việc này cần kiểm trên máy thật (TC-QRP-19).

**Chụp mã (DEC-QRP-26).** Hook `useCoarsePointer` (`src/app/useCoarsePointer.ts`) theo dõi `matchMedia("(pointer: coarse)")` bằng `useSyncExternalStore`; không có `matchMedia` thì coi là máy dùng chuột. Khi khớp, màn ghép hiện nút "Chụp mã QR" và ô `<input type="file" capture="environment">` cùng `accept` với ô nhập ảnh. Hai ô dùng chung một hàm xử lý file, nên ảnh chụp đi qua đúng bảy bước trên. Trang không gọi `getUserMedia` và không xin quyền camera. Trình duyệt không hỗ trợ `capture` thì mở hộp chọn như nút nhập ảnh.

`jsQR` chỉ trả một mã. Ảnh có nhiều mã QR mà mã đọc được không phải mã ghép thì báo `PAIRING_IMAGE_NOT_POS`.

Từ ngày 20/12/2026, `jsqr` nằm trong gói tải ban đầu (DEC-QRP-24): trước đó nó nằm ở chunk riêng, và tab mở từ trước một lượt deploy xin chunk tên cũ thì nhận `index.html` từ rewrite của Vercel, gây lỗi `Failed to load module script` trên domain chính. Nhánh dưới đây được giữ để phòng, nhưng trên trình duyệt không còn đường nào dẫn tới. Bộ đọc không nạp được thì báo `PAIRING_IMAGE_READER_UNAVAILABLE` và kết thúc lượt ghép. Thử lại trong cùng trang có thể vẫn lỗi, ví dụ khi chunk cũ không còn trên server, nên câu báo hướng người dùng tải lại trang. Lỗi này kết thúc lượt ghép; người dùng tải lại bằng nút của trình duyệt. Change này không thêm nút tải lại riêng, vì app luôn chạy trong tab trình duyệt và luồng này hiếm gặp. Đây là lựa chọn của AI ngày 09/12/2026 khi xử lý góp ý của AI review vòng 17; Linh đồng ý ngày 12/12/2026.

**Trình duyệt nhúng.** Regex trên `navigator.userAgent`: `/Zalo|FBAN|FBAV|FB_IAB|Messenger|Instagram/i`. Chỉ ảnh hưởng gợi ý sau khi ghép.

## Mã lỗi mới

Thêm vào `AppErrorCode` ([appError.ts dòng 4–19](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/core/appError.ts#L4-L19)).

| Mã | Nơi phát sinh | Thông báo |
|---|---|---|
| `PAIRING_CODE_INVALID` | Server: token không tồn tại, hết hạn, key đã đổi hoặc đang đổi, kể cả lượt đổi key bắt đầu sau bước đổi mã mà trước bước kiểm lại. Client hoặc server: token sai định dạng | "Mã QR đã hết hạn hoặc không còn hiệu lực. Nhờ quản lý mở mã mới trong Cài đặt." |
| `PAIRING_STORE_SUSPENDED` | Server: quán tạm ngưng, khi tạo mã (ánh xạ từ `STORE_SUSPENDED`), khi đổi mã hoặc ở bước kiểm lại | "Quán đang tạm ngưng nên chưa ghép được máy." |
| `PAIRING_RATE_LIMITED` | Server: IP đã có 30 yêu cầu trong 10 phút | "Thử quá nhiều lần. Vui lòng đợi vài phút rồi quét lại." |
| `PAIRING_UNAVAILABLE` | Server hoặc client: cờ tắt, thiếu hoặc sai IP đã ký, lỗi Auth, mạng, timeout, `verifyOtp` ở Edge lỗi hai lần, bước kiểm lại ở Edge lỗi, `setSession` lỗi, đọc phiên quán lỗi vì lý do khác sau `setSession` (lỗi ở bước kiểm hợp đồng, kể cả lỗi mạng, giữ `WRITE_PROTOCOL_UNSUPPORTED`, xem mục Ánh xạ trong adapter), `storeNo` lệch, hoặc mã lỗi lạ | Màn ghép: "Chưa ghép được máy lúc này. Hãy quét lại mã QR hoặc nhập lại ảnh mã." Câu không mời thử lại, vì token đã bị xóa khỏi thanh địa chỉ và bộ nhớ, và màn ghép không có nút thử lại cho mã. Panel Cài đặt: "Chưa tạo được mã QR. Vui lòng thử lại." |
| `PAIRING_ROTATION_PENDING` | Server, chỉ khi tạo mã: quán có lượt đổi Store Key `pending`, xét trước bước kiểm phiên nên máy có phiên đã bị xóa ở pha `dispatch` cũng nhận mã này. Lượt này có thể kéo dài tới khi người vận hành xử lý nếu đối soát lỗi sáu lần ([limitations.md, mục Kết quả Auth chưa rõ](../../../docs/limitations.md)) | "Lượt đổi Store Key đang được xử lý. Tạm thời chưa tạo được mã QR." Phần đầu lấy theo [StoreKeyRotationPanel.tsx dòng 293](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/drawers/admin/StoreKeyRotationPanel.tsx#L293). Panel không tự thử lại |
| `PAIRING_IMAGE_TOO_LARGE` | Client: file lớn hơn 10.485.760 byte | "Ảnh lớn hơn 10 MB. Hãy chọn ảnh nhỏ hơn." |
| `PAIRING_IMAGE_UNREADABLE` | Client: chữ ký đầu file không thuộc định dạng nào được nhận, ảnh hỏng, header không đọc được, quá 40 triệu điểm ảnh, không có QR | "Không đọc được mã QR trong ảnh. Hãy chọn ảnh rõ hơn và chụp đủ cả mã." |
| `PAIRING_IMAGE_READER_UNAVAILABLE` | Client: không tải được thư viện đọc ảnh | "Chưa tải được bộ đọc ảnh. Hãy kiểm tra mạng rồi tải lại trang để thử lại." |
| `PAIRING_IMAGE_NOT_POS` | Client: QR không phải link mã ghép hợp lệ, hoặc nội dung dài hơn 2048 ký tự | "Ảnh này không chứa mã ghép POS Cafe." |
| `PAIRING_ALREADY_PAIRED` | Client: máy đã có phiên quán hoặc đang ghép lại | "Máy này đã ghép với một quán. Muốn dùng mã QR, hãy bấm “Gỡ ghép thiết bị này” ở màn nhập PIN rồi quét lại." |

**Mã đã có, dùng khi tạo mã trong Cài đặt.** Câu thông báo lấy theo ngữ cảnh Cài đặt.

| Mã | Nguồn câu | Thông báo |
|---|---|---|
| `FORBIDDEN` | [writeErrors.ts dòng 8](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/core/writeErrors.ts#L8) | "Bạn không có quyền thực hiện thao tác này." |
| `AUTH_REQUIRED` | [StoreKeyRotationPanel.tsx dòng 10](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/drawers/admin/StoreKeyRotationPanel.tsx#L10) | "Phiên ghép thiết bị không còn hợp lệ. Vui lòng ghép lại." |
| `EMPLOYEE_SESSION_REQUIRED` | StoreKeyRotationPanel.tsx dòng 11 | "Phiên nhân viên không còn hợp lệ. Vui lòng đăng nhập lại." |
| `PIN_CHANGE_REQUIRED` | StoreKeyRotationPanel.tsx dòng 12 | "Bạn cần đổi PIN trước khi sử dụng quán." |
| `EMPLOYEE_ROLE_UNAVAILABLE` | [permissionErrors.ts dòng 6](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/core/permissionErrors.ts#L6) | "Vai trò này chưa được hỗ trợ trên ứng dụng." |
| `INITIAL_SEED_NOT_READY` | [permissionErrors.ts dòng 18](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/core/permissionErrors.ts#L18) | "Quán đang chuẩn bị dữ liệu mẫu." |

**Ánh xạ trong adapter.**
- `issueCode`:
  - `STORE_SUSPENDED` thành `PAIRING_STORE_SUSPENDED`.
  - Giữ `PAIRING_ROTATION_PENDING`.
  - Lỗi PostgREST HTTP 401 hoặc SQLSTATE `42501`, khi máy không còn phiên quán và gọi bằng vai trò `anon`, thành `AUTH_REQUIRED`.
  - Mã ngoài hai bảng trên, lỗi mạng và timeout thành `PAIRING_UNAVAILABLE`.
- Với `AUTH_REQUIRED`, panel chỉ hiện câu thông báo và không tự gỡ ghép máy, khác panel đổi key ([StoreKeyRotationPanel.tsx dòng 165](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/drawers/admin/StoreKeyRotationPanel.tsx#L165)). Lý do: `requireStorePairing` chỉ chạy cho chủ quán, còn panel này mở cho mọi người có `settings.manage`. Máy có phiên cũ về màn ghép khi phiên hết hạn, qua luồng mất phiên hiện có ([App.tsx dòng 124–138](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/App.tsx#L124-L138)). Muốn ghép lại ngay, người dùng khóa máy về màn nhập PIN, bấm "Gỡ ghép thiết bị này" ([PasscodeScreen.tsx dòng 91–99, 141–146](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/screens/PasscodeScreen.tsx#L91-L146)) rồi ghép bằng key mới hoặc mã QR từ máy khác.
- `redeemCode`:
  - Giữ bốn mã `PAIRING_CODE_INVALID`, `PAIRING_STORE_SUSPENDED`, `PAIRING_RATE_LIMITED`, `PAIRING_UNAVAILABLE`, và `WRITE_PROTOCOL_UNSUPPORTED` khi phát sinh ở bước đọc phiên quán.
  - Mọi mã khác, kể cả `A_SEND_UNAVAILABLE` và `A_REQUEST_INVALID`, thành `PAIRING_UNAVAILABLE`.
  - `setSession` lỗi: đăng xuất cục bộ theo cách của `signOutLocally` rồi báo `PAIRING_UNAVAILABLE`.
  - `setSession` đã thành công mà `getStoreSession` ném lỗi hoặc trả phiên lệch `storeNo`: đăng xuất cục bộ theo cách của `signOutLocally` ([authRepo.ts dòng 53–67](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/adapters/supabase/authRepo.ts#L53-L67)), để cố gắng không giữ phiên mà app chưa kiểm số quán. Sau đó:
    - Lỗi `WRITE_PROTOCOL_UNSUPPORTED` từ `requirePermissionContract`: adapter giữ nguyên mã này; màn ghép gọi `requireCompatibilityUpdate` như [App.tsx dòng 77](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/App.tsx#L77) để mở màn yêu cầu cập nhật ứng dụng. Nếu gộp vào `PAIRING_UNAVAILABLE`, người dùng bị bảo quét lại mãi, vì máy chưa ghép không bao giờ gọi kiểm hợp đồng. `requirePermissionContract` đổi mọi lỗi của `permission_get_contract` thành mã này, kể cả lỗi mạng ([authRepo.ts dòng 15–18](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/adapters/supabase/authRepo.ts#L15-L18)), vì postgrest-js trả lỗi fetch trong `error` chứ không ném. Vì vậy mất mạng ngay sau `setSession` cũng mở màn yêu cầu cập nhật, không hiện câu của `PAIRING_UNAVAILABLE`. Lối ra là nút "Tải lại ứng dụng"; chốt cập nhật chỉ nằm trong bộ nhớ nên tải lại là hết. Nếu lời gọi đăng xuất cũng lỗi vì mất mạng, phiên vẫn nằm trong bộ nhớ trình duyệt. Phiên này thuộc đúng quán đã tạo mã, nên sau khi tải lại có mạng, app vào màn nhập PIN của quán đó; đăng xuất đạt thì app về màn chào. Đây là giới hạn sẵn có, ghi ở mục Rủi ro.
    - Lỗi khác hoặc `storeNo` lệch, ví dụ kiểm hợp đồng đạt nhưng `permission_get_store_session` lỗi mạng: adapter báo `PAIRING_UNAVAILABLE`, và mutation làm mới query phiên quán để app theo trạng thái thật. Nếu lời gọi đăng xuất cũng lỗi, phiên của đúng quán đã tạo mã còn lại. Màn ghép đứng yên như hiện trạng (App.tsx dòng 65); khi mạng có lại, bấm "Quay lại" về màn chào thì app chuyển sang màn nhập PIN của quán đó. Lúc làm mới query mà trình duyệt đã phát sự kiện `offline`, query tạm dừng tới khi có sự kiện `online`, vì TanStack Query mặc định `networkMode: "online"` cho query và theo dõi hai sự kiện này qua `onlineManager`. Nếu trình duyệt vẫn báo có mạng mà lời gọi lỗi, query lỗi theo đường hiện có ([App.tsx dòng 75–81](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/App.tsx#L75-L81)): lỗi ở bước kiểm hợp đồng mở màn yêu cầu cập nhật như nhánh trên, lỗi khác hiện toast và đưa về màn chào.
  - Luồng key hiện có không đăng xuất khi `getStoreSession` ném lỗi ([authRepo.ts dòng 30–35](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/adapters/supabase/authRepo.ts#L30-L35)); change này không sửa luồng key.

## Phương án đã cân nhắc và lý do loại

| Phương án | Lý do loại |
|---|---|
| QR tĩnh chứa Store Key | Ảnh mã thành mật khẩu sống tới lần đổi key, và người dùng đọc được key. Trái DEC-QRP-01 |
| Mã dùng một lần, tự đổi sau mỗi máy | AI khuyến nghị ban đầu. Linh không chọn vì cần thêm code hỏi trạng thái và tải server (DEC-QRP-03) |
| Ghép ngược chiều, máy chủ quán duyệt | Cần camera hoặc gõ mã ở máy chủ quán, cần trạng thái chờ duyệt |
| Server trả key cho client tự đăng nhập | Key tới điện thoại. Trái DEC-QRP-05 |
| Server giải mã key, đăng nhập rồi trả phiên | Phải giải mã key và phụ thuộc bản mã hóa của từng quán. Chỉ giữ làm phương án dự phòng, phải hỏi lại theo Q-QRP-01 |
| Đường dẫn mới `/pair?token=` | Query string được gửi lên Vercel và có thể vào log. Fragment không rời trình duyệt và không cần đường dẫn mới |
| Chỉ đọc token lúc tải trang | Mở link trong tab đang mở chỉ đổi fragment, không tải lại trang. Token sẽ nằm lại trên thanh địa chỉ và nhánh "đang ghép lại" không bao giờ xảy ra |
| Tạo mã qua Edge Function | Thêm một lượt gọi server. RPC permission đã có đủ phiên, quyền và trạng thái quán |
| Edge Function riêng cho ghép QR | Phải thêm cấu hình, khóa và triển khai. Action trong function có sẵn dùng lại ingress và `service_role` |
| Trình quét camera trong app | Cần quyền camera, và `BarcodeDetector` không có trên Safari iOS. Camera hệ thống và nhập ảnh đã đủ |
| Một mã sống cho mỗi quán, mã mới thay mã cũ | Hai máy tính mở panel cùng lúc sẽ thay mã của nhau, ảnh vừa gửi cũng mất hiệu lực |
| Thư viện `qrcode` | Kéo theo `yargs`, `pngjs`, `dijkstrajs` chỉ phục vụ dòng lệnh. `qrcode-generator` không kéo theo gói nào |
| Điện thoại tự gọi `verifyOtp` bằng `token_hash` do server trả (bản ngày 06/12/2026) | Điện thoại giữ được `token_hash` tới hết hạn OTP và có thể tạo phiên sau khi lượt đổi key đã đổi mật khẩu; phiên đó sống qua lượt đổi key. Thay bằng Edge tạo phiên và kiểm lại, ngày 12/12/2026 |
| Chỉ chặn từ lúc lượt đổi key qua pha `dispatch` | Kết quả của lời gọi Auth ở pha này có thể chưa rõ tới khi đối soát xong ([limitations.md](../../../docs/limitations.md)). Chặn theo trạng thái `pending` bắt đầu từ trước pha `dispatch`, chặt hơn và không phụ thuộc kết quả Auth |
| Làm mới khi mã còn 30 giây (mục 11.8) | Linh bỏ ngày 12/12/2026: mã chỉ nên tạo một lần và đợi tới khi hết hạn |
| Tắt "Quay lại" và "Tạo quán mới" trong lượt ghép, hiện nút "Tải lại ứng dụng" sau 30 giây | Linh chọn giữ các nút như hiện nay, ngày 12/12/2026 |
| Bỏ lượt ghép mà không tải lại trang | Bước supabase-js đang chạy không hủy được; lượt cũ chạy nền có thể ghi hoặc đăng xuất phiên của lượt sau |

## Rủi ro và giới hạn

- **Magic link với tài khoản quán (QRP-T01 đã kiểm ngày 15/12/2026).** QRP-T01 xác nhận trên staging:
  - `generateLink` và `verifyOtp` chạy với email `.local`;
  - hạn của `token_hash` và giới hạn tần suất của Auth;
  - việc token chưa dùng bị lượt sau thay hay không;
  - `verifyOtp` chạy phía server trả cặp token dùng được với `setSession` ở điện thoại.
- **Token đăng nhập ngắn hạn.**
  - Theo hiểu biết hiện có về Supabase Auth, chưa kiểm: `hashed_token` suy từ email và mã OTP, nên số khả năng của một token chưa dùng bằng số mã OTP. QRP-T01 đo ngày 15/12/2026: staging đặt độ dài OTP 8 chữ số, tức khoảng 10^8 khả năng; `hashed_token` dài 56 ký tự hex.
  - Token chưa dùng sống theo hạn OTP của dự án, đo được 3600 giây trên staging. Change này không đổi cấu hình Auth.

  Từ ngày 12/12/2026 token này không rời Edge Function và được dùng ngay trong cùng lời gọi.
- **Mã dùng nhiều lần, PIN chưa giới hạn thử.** Xem đánh đổi ở DEC-QRP-03:
  - Mã có thể hiện liên tục khoảng 35 phút sau lần thao tác cuối.
  - Không hủy mã sớm được trừ khi đổi key.
  - Người có ảnh mã ghép được máy rồi thử PIN không giới hạn.

  Linh yêu cầu làm giới hạn thử sai PIN thành phase riêng (DEC-QRP-13). Ngày 12/12/2026 Linh chọn làm change này trước, giới hạn thử sai PIN làm sau, và chấp nhận rủi ro này trên Preview và domain chính tới khi change giới hạn PIN có hiệu lực.
- **Đổi key và phiên cũ.** Đổi key không đăng xuất ngay máy đang dùng. Máy đó dùng tiếp tới khi phiên hết hạn, rồi phải ghép lại ([StoreKeyRotationPanel.tsx dòng 307–309](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/drawers/admin/StoreKeyRotationPanel.tsx#L307-L309)). Trong khoảng đó máy này không tạo được mã QR (bước 4 của RPC tạo mã). Bước 4 dựa vào việc đổi mật khẩu xóa mọi phiên của tài khoản quán. Điều này theo mã nguồn Auth `v2.198.0`; phép kiểm 12.10 trên staging mới thấy refresh của phiên cũ bị từ chối. TC-QRP-09 (d) kiểm lại cả việc xóa dòng phiên. Nếu (d) cho thấy máy cũ vẫn tạo được mã, hoặc máy vừa ghép lại bị `AUTH_REQUIRED`, dừng QRP-T15 và báo Linh.
- **Khe giữa đổi mã và cấp phiên.** Lượt đổi key có thể bắt đầu và đổi mật khẩu sau khi RPC đổi mã đã commit nhưng trước khi phiên được tạo. Phiên tạo sau pha `dispatch` sống qua lượt đổi key. Bản ngày 06/12/2026 ghi khe này chỉ vài trăm mili giây và không xử lý; ghi như vậy là sai, vì điện thoại có thể giữ `token_hash` tới hết hạn OTP. Từ ngày 12/12/2026, Edge Function tạo phiên rồi kiểm lại bằng `pairing_confirm_session` trước khi trả phiên, xem mục Dữ liệu và SQL. Sau bước kiểm lại, lượt đổi key mới có pha `dispatch` chạy khi phiên đã có, nên xóa phiên đó như mọi phiên khác.
- **Lượt đổi key kéo dài.** Trong lúc có lượt `pending`, mọi máy không tạo được mã (`PAIRING_ROTATION_PENDING`), kể cả máy có phiên đã bị xóa ở pha `dispatch`, và điện thoại không đổi được mã hay nhận phiên. Lượt này có thể giữ `pending` tới khi người vận hành xử lý.
- **Máy của quán tạm ngưng không có lối gỡ ghép.** Màn tạm ngưng chỉ có nút "Kiểm tra lại" (App.tsx dòng 84–97). Mở link mã trên máy này thì token bị bỏ không báo, và máy không thể chuyển sang quán khác bằng QR cho tới khi quán hoạt động lại. Change này không thêm lối gỡ ghép ở màn tạm ngưng.
- **Chưa thu hồi được từng máy.** Mọi máy dùng chung tài khoản quán.
- **Nhiều tab cùng ghép.** Lượt ghép chỉ khóa trong một tab, còn các tab dùng chung phiên Supabase lưu trên trình duyệt. Hai tab ghép hai quán khác nhau cùng lúc có thể cho hai kết quả. Nếu hai lượt trùng lúc kiểm số quán, một tab báo lỗi dù key hoặc mã đúng, và tab kia mất phiên ([App.tsx dòng 124–138](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/App.tsx#L124-L138)). Nếu không trùng, cả hai tab đều báo thành công, và phiên lưu trên trình duyệt là của quán ghép sau. Tab ghép trước không nhận `SIGNED_OUT`; [client.ts dòng 56–60](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/adapters/supabase/client.ts#L56-L60) chỉ xóa token nhân viên khi số quán của phiên đổi, và giao diện của tab đó chuyển theo quán ghép sau khi query phiên quán làm mới. Mỗi lượt chỉ báo thành công khi phiên lúc kiểm đúng số quán; sau đó mọi tab dùng phiên ghép sau cùng. Không lộ dữ liệu cho người không có key hoặc mã, vì cùng một người đã nhập cả hai. Bỏ lượt ghép ở một tab chỉ gỡ phiên mà chính trang đó đã ghi, nên phiên do tab khác ghép, trước hay trong lúc lượt chạy, được giữ. Lượt ghép bằng key ghi đè phiên đang lưu như hiện nay, nên khi lượt đó đã ghi phiên trước lúc bấm, các tab khác lúc đó cũng đang dùng phiên của lượt và mất phiên theo; phiên bị xóa thẳng khỏi storage nên các tab đó không nhận sự kiện đăng xuất, gặp lỗi ở lần gọi kế tiếp và phải ghép lại. Trang cũ đóng BroadcastChannel ngay lúc bấm, nên phản hồi về muộn của lượt cũ không phát sự kiện sang tab khác. Nếu đúng lúc bấm, trang cũ đang làm mới một phiên do tab khác ghép, auth-js bỏ kết quả làm mới, vì lần đọc storage sau khi gọi mạng trả rỗng (commit guard của `_callRefreshToken` trong auth-js 2.108.1). Storage khi đó giữ refresh token mà Auth đã thay, nên tab dùng phiên đó có thể phải ghép lại ở lần làm mới sau. Muốn giữ kết quả làm mới thì trang cũ phải đọc thấy phiên của tab khác, và khi đó trang cũ lại gửi được yêu cầu mang phiên đó, kể cả yêu cầu đăng xuất; change này không làm vậy. Change này chấp nhận các giới hạn trên. Các giới hạn của việc bỏ lượt ghép, từ câu "Bỏ lượt ghép ở một tab" trở đi, do AI đề xuất và Linh xác nhận ngày 12/12/2026 (điểm 2 cuối DEC-QRP-14). Giới hạn khi hai tab ghép hai quán cùng lúc, ở phần đầu mục, do AI đề xuất, và Linh duyệt cùng bộ spec ngày 14/12/2026 (DEC-QRP-15 trong proposal).
- **Lỗi mạng ở bước kiểm hợp đồng.** `requirePermissionContract` đổi mọi lỗi của `permission_get_contract`, kể cả lỗi mạng, thành `WRITE_PROTOCOL_UNSUPPORTED` ([authRepo.ts dòng 15–18](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/adapters/supabase/authRepo.ts#L15-L18)). Mất mạng ngay sau `setSession` vì vậy mở màn yêu cầu cập nhật thay vì báo `PAIRING_UNAVAILABLE`; lối ra là "Tải lại ứng dụng". Luồng Store Key và lúc khởi động app có cùng hành vi ([App.tsx dòng 75–77](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/App.tsx#L75-L77)). Change này không sửa: AI giữ nguyên theo đề xuất của AI review vòng 11, Linh đồng ý ngày 12/12/2026. Muốn lỗi mạng ở đây hiện `PAIRING_UNAVAILABLE` thì phải sửa `requirePermissionContract` để phân biệt lỗi fetch; việc này ảnh hưởng toàn app nên cần Linh quyết riêng.
- **Lượt ghép chờ lâu ở bước nhận phiên.** POST `/api/owner-otp` có thời gian chờ 20 giây, nhưng `setSession` và `getStoreSession` đi qua supabase-js, không nhận signal, và fetch chung của client không có thời gian chờ ([client.ts dòng 41–47](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/adapters/supabase/client.ts#L41-L47)). Mạng treo đúng ở bước này thì lượt ghép có thể không kết thúc. Luồng Store Key hiện có cũng không có thời gian chờ cho `signInWithPassword`. Lối ra là "Quay lại" hoặc "Chưa có quán? Tạo quán mới": app gỡ phiên mà lượt cũ đã ghi, chặn trang ghi tiếp rồi tải lại, xem mục Client. Yêu cầu đã tới server vẫn tính vào giới hạn đổi mã; mã còn hạn thì người dùng quét lại để thử tiếp. App không có service worker, nên tải lại khi mạng vẫn treo thì trình duyệt hiện trang lỗi của chính nó hoặc tải mãi, tới khi có mạng và người dùng tải lại lần nữa; trong lúc tải mãi, trang cũ giữ lớp che, và nút "Tải lại" trên lớp che cho người dùng thử lại, kể cả trong trình duyệt nhúng không hiện nút tải lại. Màn yêu cầu cập nhật hiện có cũng vậy. Không ghi được màn đích vào sessionStorage thì trang mới ở màn chào thay cho màn tạo quán; việc gỡ phiên không phụ thuộc sessionStorage. Trình duyệt không cho dùng `localStorage` thì phiên chỉ nằm trong bộ nhớ của trang cũ và mất khi tải lại. Change này không thêm thời gian chờ chung cho client Supabase.
- **Phiên không ai giữ.** Edge có thể đã tạo phiên mà không trả được: cổng hết hạn 15 giây, điện thoại đã tải lại trang, hoặc thu hồi phiên ở bước 10 lỗi. Phiên của lượt ghép bị bỏ, bằng key hay mã, cũng không được thu hồi trên server, dù phiên đó đã được ghi vào trình duyệt rồi bị gỡ hay chưa từng được ghi, ví dụ cặp token của lượt bằng mã chưa được dùng khi bấm, hoặc phản hồi đăng nhập của lượt về sau lúc bấm. Các phiên này còn trong `auth.sessions` nhưng không ai có token: Edge, cổng và app không ghi token, còn token trong bộ nhớ của trang cũ mất khi trang tải lại. Phiên bị xóa ở lần đổi key kế tiếp của quán. Đổi mã thành công mà phản hồi không tới điện thoại vẫn tăng `redeem_count`.
- **Giới hạn tần suất verify của Auth.** Mọi `verifyOtp` chạy từ Edge Function, nên nếu Auth đếm theo địa chỉ gửi thì mọi quán dùng chung một bộ đếm. Vượt ngưỡng thì Edge trả `PAIRING_UNAVAILABLE` và không thử lại. Người giữ một mã còn hạn, gửi yêu cầu từ nhiều IP hoặc nhiều mạng IPv6 /64, có thể làm cạn bộ đếm này; khi đó QR không ghép được ở mọi quán tới khi bộ đếm hồi, còn luồng Store Key không bị ảnh hưởng. Giới hạn theo IP ở RPC đổi mã chỉ làm chậm việc này. QRP-T01 đo ngày 15/12/2026: token verifications 30 lượt mỗi 5 phút cho mỗi IP, nên nếu Auth đếm theo IP của Edge thì cả hệ thống có khoảng 30 lượt ghép mỗi 5 phút, chưa tính lượt thử lại. Đổi cấu hình Auth là việc riêng của Linh, ngoài change này.
- **Nhiều máy đổi cùng một mã cùng lúc.** Mỗi lượt đổi mã gọi `generateLink` cho cùng email của quán. QRP-T01 cho thấy lượt `generateLink` sau làm token chưa dùng của lượt trước mất hiệu lực (TC-QRP-25 (b)), và các lượt chạy chồng nhau có thể làm một lượt lỗi (TC-QRP-25 (c)). Khi hai hoặc ba điện thoại quét cùng mã trong cùng một giây, một máy có thể lỗi cả sau lần thử lại ở bước 7 và nhận `PAIRING_UNAVAILABLE`; người dùng quét lại. Test Edge dùng Auth giả nên không kiểm được việc này; TC-QRP-19 ghi lại kết quả trên staging. AI ghi ngày 16/12/2026 theo CA-08 của vòng review code thứ hai.
- **Token còn dấu vết ngoài app.** `replaceState` không xóa mục đã vào lịch sử hay dữ liệu đồng bộ của trình duyệt. Token còn có thể nằm ở:
  - app quét QR;
  - trình duyệt nhúng;
  - lịch sử clipboard;
  - file PNG đã tải.

  Hạn 5 phút giới hạn tác hại. TC-QRP-21 chỉ kiểm phần do app kiểm soát.
- **Bộ nhớ theo từng trình duyệt.** Ghép trong trình duyệt của Zalo không áp sang Chrome hay Safari. Ứng dụng web thêm vào màn hình chính trên iOS cũng có bộ nhớ riêng. Gợi ý QRP-R10 chỉ giảm nhầm lẫn.
- **IP dùng chung và lạm dụng giới hạn.** Giới hạn theo IP nhằm làm chậm việc dò mã hàng loạt, không nhằm chặn một người dùng cụ thể.
  - Nhiều quán sau cùng một NAT hoặc CGNAT có thể cùng chạm ngưỡng.
  - Cổng nhận body không phải JSON, nên trang khác có thể gửi POST thay trình duyệt nạn nhân để đốt lượt của IP đó.
  - Ngưỡng do AI chọn. Ngày 12/12/2026 Linh đồng ý ngưỡng và nhận định trường hợp chặn nhầm là cực hiếm nên bỏ qua; change này không đặt việc đo hay chỉnh ngưỡng.
- **Link của quán lạ.** Máy chưa ghép mở link mã của một quán bất kỳ sẽ vào quán đó mà không hỏi lại. Màn PIN sau khi ghép chỉ hiện số quán, ví dụ "Cửa hàng #0012" ([PasscodeScreen.tsx dòng 133](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/screens/PasscodeScreen.tsx#L133)), không có tên quán. Vì vậy người dùng khó nhận ra mình bị ghép vào quán lạ. Kiểm header `Origin` ở cổng là lựa chọn còn mở, chưa đưa vào change này.
- **Mã đã mất hiệu lực vẫn hiện trên máy khác sau khi đổi key.** Panel không hỏi lại server giữa hai lần làm mới. Sau khi đổi key, máy đang mở panel vẫn hiện mã cũ và đếm ngược tới giờ hết hạn; điện thoại quét mã này nhận `PAIRING_CODE_INVALID`. Lúc mã hết hạn, nếu đủ điều kiện làm mới, máy đó nhận `PAIRING_ROTATION_PENDING` hoặc `AUTH_REQUIRED` và hiện thông báo.
- **App quét QR hoặc trình duyệt nhúng bỏ phần `#…`.** Một số app có thể cắt fragment khi mở link hoặc khi chuyển sang trình duyệt ngoài. Khi đó điện thoại chỉ mở màn chào, không có thông báo. TC-QRP-19 ghi lại hành vi của Zalo. Lối dự phòng là nhập ảnh mã, như dòng hướng dẫn trên panel và trong ảnh.
- **Ảnh mã chỉ nhập được trên origin chính hoặc origin đang mở.** Mỗi lượt deploy Preview có URL riêng, nên ảnh tải ở bản Preview này nhập ở bản Preview khác bị báo `PAIRING_IMAGE_NOT_POS`. Ca kiểm trên Preview dùng một URL cho mọi máy.
- **Phát hành lên domain chính (QRP-T16).** Bản demo công khai mở cho mọi người và dùng database staging. Sau QRP-T16, ai có ảnh mã của một quán trên bản demo đều ghép được máy vào quán đó trong 5 phút. Người đó còn thử được PIN nhân viên không giới hạn tới khi change giới hạn PIN có hiệu lực; Linh chấp nhận rủi ro này ngày 12/12/2026 (DEC-QRP-13). Có hai cách lùi lại:
  - Tắt nhanh, tức phanh khẩn cấp (DEC-QRP-17): Linh đặt `POS_CAFE_QR_PAIRING_ENABLED` của Edge Function trên staging khác `1`. Edge Function đọc cờ khi nạp module, như các cờ hiện có ([index.ts dòng 119–123](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/supabase/functions/owner-provisioning/index.ts#L119-L123)), nên phải kiểm cờ đã có hiệu lực. Linh gọi `redeemPairingCode` bằng một token giả dài 43 ký tự trên cả Preview và domain chính. Mong đợi 503 `PAIRING_UNAVAILABLE`, không phải 400 `PAIRING_CODE_INVALID`. Nếu chưa đúng thì deploy lại function. Ghi kết quả vào biên bản. Khi cờ đã có hiệu lực, mọi lượt đổi mã trả `PAIRING_UNAVAILABLE`; phần hiện mã trong Cài đặt vẫn hiện nhưng điện thoại không ghép được. Trong lúc tắt, người cần ghép máy dùng Store Key.
  - Gỡ hẳn: revert thay đổi của QRP-T16 trên `main`. QRP-T16 cũng gỡ cờ `VITE_QR_PAIRING` (DEC-QRP-17), nên revert đưa cờ và hành vi tắt cờ trở lại. Sau đó Linh chạy lại workflow phát hành với commit mới. Workflow chỉ phát hành đúng commit đang ở đầu `main` ([project-public-demo.mjs dòng 56–61](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/scripts/project-public-demo.mjs#L56-L61)), nên không phát hành lại commit cũ mà không qua `main`. Cách này không tức thời: commit revert phải có lượt CI push trên `main` đạt và qua bước kiểm trước phát hành (`scripts/project-release.mjs verify`) rồi mới phát hành được.
- **Bản Preview có thể bật bảo vệ truy cập của Vercel.** Điện thoại quét mã phải mở được bản Preview. QRP-T15 kiểm điều này trước khi chạy trên máy thật.
- **Dung lượng gói tải.** `jsqr` và `qrcode-generator` nằm trong gói tải ban đầu. Từ DEC-QRP-24, `jsqr` thêm khoảng 48 KB sau gzip vào chunk khởi động; đổi lại không còn chunk nào có thể mất tên sau một lượt deploy. Kích thước thật đo lúc build ở TC-QRP-26.
