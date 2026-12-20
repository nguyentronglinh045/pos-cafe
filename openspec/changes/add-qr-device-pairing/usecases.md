# Use case ghép điện thoại bằng mã QR

Ký hiệu: QRP-R là requirement trong [spec](specs/store-onboarding/spec.md). Mã lỗi khai ở [design.md](design.md#mã-lỗi-mới). Thông báo trong ngoặc kép là câu chữ sẽ hiện trên giao diện. "Giờ server" là giờ máy tính đã bù lệch theo `serverNow` của server, như luồng đổi key đang làm ([StoreKeyRotationPanel.tsx dòng 181–184](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/drawers/admin/StoreKeyRotationPanel.tsx#L181-L184)). Giờ hiển thị theo múi giờ cấu hình của quán.

## UC-QRP-01 — Quản lý hiện mã QR trong Cài đặt

**Tác nhân.** Chủ quán, hoặc nhân viên được cấp `settings.manage`, dùng máy tính đã ghép. Bị ảnh hưởng: người sẽ ghép điện thoại.

**Mục tiêu.** Có một mã trên màn hình để điện thoại khác quét vào quán.

**Tiền điều kiện.**
- Máy đã ghép quán A bằng phiên quán cấp sau lần đổi Store Key gần nhất. Quán A đang hoạt động và không có lượt đổi key đang chạy.
- Nhân viên đã nhập PIN, phiên nhân viên ở trạng thái thường, quyền `settings.manage` còn hiệu lực.
- Trước QRP-T16, build có `VITE_QR_PAIRING=1`; từ QRP-T16 cờ đã gỡ khỏi mã (DEC-QRP-17).

| Đầu vào | Kiểu và ràng buộc | Ví dụ |
|---|---|---|
| Thao tác mở phần | Chọn mục "Ghép điện thoại bằng QR" (`settings-section-pairing`) trong Cài đặt | 1 lần bấm |
| Phản hồi tạo mã | `token`: chuỗi đúng 43 ký tự `[A-Za-z0-9_-]`. `expiresAt`, `serverNow`: thời điểm ISO 8601 có múi giờ, `expiresAt − issuedAt = 300` giây | `"Qm9...Xw"`, `2026-12-06T08:05:00Z` |

**Luồng chính.**
1. Nhân viên mở Cài đặt và chọn "Ghép điện thoại bằng QR".
2. Máy gọi RPC tạo mã. Server kiểm phiên nhân viên, quyền, trạng thái quán, lượt đổi key đang chạy, rồi phiên Auth của máy còn tồn tại. Sau đó server xóa mã hết hạn của quán rồi tạo mã mới.
3. Máy vẽ QR của link `<origin chính>/#pair-token=<token>`, kèm "Hết hạn lúc HH:MM" và "Còn m:ss" theo giờ server.
4. Máy hiện lưu ý "Lưu ý: mỗi mã QR dùng được trong 5 phút; ai có mã còn hạn đều ghép được máy vào quán. Không đăng ảnh mã ở nơi công khai." (DEC-QRP-19) và dòng hướng dẫn "Quét bằng camera điện thoại, hoặc mở POS Cafe → Đã có quán → Nhập ảnh mã QR." Lưu ý hiện ở mọi trạng thái của panel, kể cả khi không có mã nào đang hiện.
5. Máy giữ nguyên mã đang hiện tới giờ hết hạn theo giờ server. Lúc mã hết hạn, máy ẩn mã đó; nếu tab đang hiển thị và lần thao tác gần nhất trong Cài đặt cách lúc đó chưa tới 30 phút, máy quay lại bước 2.

**Luồng thay thế.**
- **Tab bị ẩn lúc mã hết hạn:** máy không gọi server khi tab còn ẩn và chỉ ẩn mã. Khi tab hiển thị lại, nếu lần thao tác gần nhất cách lúc đó chưa tới 30 phút thì máy tự quay lại bước 2; nếu đã đủ 30 phút thì máy hiện "Mã đã hết hạn và tạm dừng làm mới." cùng nút "Hiện mã mới". Tab hiển thị lại khi mã còn hạn thì máy không làm gì.
- **Đã đủ 30 phút không thao tác lúc mã hết hạn:** máy ẩn mã và hiện "Mã đã hết hạn và tạm dừng làm mới." cùng nút "Hiện mã mới". Sau đó thao tác mới hay việc tab hiển thị lại đều không tự lấy mã; bấm nút thì tính lại từ bước 2.
- **Lời gọi tạo mã hoặc làm mới chưa trả về:** mỗi lúc chỉ có một lời gọi chưa bị hủy. Mốc nào tới trong lúc lời gọi còn chạy thì máy không gửi thêm. Khi chưa có mã để hiện mà đang chờ, panel hiện "Đang tạo mã QR…". Lời gọi trả mã thì máy hiện mã đó; không trả về trong 20 giây thì máy xử lý như lời gọi lỗi.
- **Lời gọi làm mới lỗi:** máy xử lý như lỗi tạo mã ở bảng dưới, và không tự gọi lại lúc tab hiển thị lại. Chỉ nút "Thử lại" gửi lời gọi mới.
- **Quét mã ở những giây cuối:** yêu cầu đổi mã tới server lúc mã đã hết hạn thì điện thoại nhận `PAIRING_CODE_INVALID` (UC-QRP-03); người dùng quét lại mã mới. Linh chấp nhận giới hạn này khi bỏ mục 11.8 ngày 12/12/2026.
- **Cài đặt quán chưa tải xong:** máy chờ có tên quán và múi giờ rồi mới làm bước 2. Múi giờ không hợp lệ thì panel dùng `Asia/Saigon`; đây là lựa chọn của AI, cùng giá trị mà app dùng khi múi giờ rỗng, Linh đồng ý ngày 12/12/2026.
- **Đóng phần ghép hoặc Cài đặt:** không gọi server, mã cũ tự hết hạn. Lời gọi đang chạy bị hủy và kết quả của nó bị bỏ; mở lại thì máy làm lại từ bước 2 bằng lời gọi mới.

**Luồng ngoại lệ.**

| Mã lỗi | Khi nào | Thông báo |
|---|---|---|
| `FORBIDDEN` | Mất quyền `settings.manage` hoặc gọi RPC khi thiếu quyền | "Bạn không có quyền thực hiện thao tác này." |
| `EMPLOYEE_SESSION_REQUIRED` | Phiên nhân viên hết hạn, bị thu hồi hoặc thuộc quán khác | "Phiên nhân viên không còn hợp lệ. Vui lòng đăng nhập lại." |
| `PIN_CHANGE_REQUIRED` | Phiên nhân viên đang ở trạng thái bắt buộc đổi PIN | "Bạn cần đổi PIN trước khi sử dụng quán." |
| `EMPLOYEE_ROLE_UNAVAILABLE` | Vai trò của nhân viên đã bị tắt | "Vai trò này chưa được hỗ trợ trên ứng dụng." |
| `INITIAL_SEED_NOT_READY` | Quán chưa chuẩn bị xong dữ liệu ban đầu | "Quán đang chuẩn bị dữ liệu mẫu." |
| `AUTH_REQUIRED` | Máy mất phiên quán, hoặc phiên quán cấp trước lần đổi Store Key gần nhất: access token không có `session_id` hợp lệ, hoặc phiên Auth đó đã bị xóa khi đổi key và lượt đổi key đó đã áp xong | "Phiên ghép thiết bị không còn hợp lệ. Vui lòng ghép lại." |
| `PAIRING_STORE_SUSPENDED` | Quán đang tạm ngưng | "Quán đang tạm ngưng nên chưa ghép được máy." |
| `PAIRING_ROTATION_PENDING` | Quán đang có lượt đổi Store Key chưa áp xong, kể cả khi phiên của máy đã bị xóa lúc lượt này đổi mật khẩu. Lượt này có thể kéo dài tới khi người vận hành xử lý | "Lượt đổi Store Key đang được xử lý. Tạm thời chưa tạo được mã QR." |
| `PAIRING_UNAVAILABLE` | Mạng, lời gọi không trả về trong 20 giây, mã lỗi lạ hoặc phản hồi sai hợp đồng | "Chưa tạo được mã QR. Vui lòng thử lại." kèm nút "Thử lại" |

Mọi nhánh ngoại lệ đều không hiện QR và không tạo mã. Với `AUTH_REQUIRED`, panel chỉ hiện thông báo và không tự gỡ ghép máy. Muốn ghép lại ngay, người dùng khóa máy, bấm "Gỡ ghép thiết bị này" ở màn nhập PIN rồi ghép bằng key mới hoặc mã QR từ máy khác.

| Đầu ra | Nội dung |
|---|---|
| Giao diện | QR ≥ 240 × 240 CSS px, giờ hết hạn, đếm ngược, lưu ý, dòng hướng dẫn, nút "Sao chép ảnh", "Tải ảnh" |
| Dữ liệu | Thêm 1 dòng `private.store_pairing_codes` (hash, quán, thế hệ key, người tạo, giờ cấp, giờ hết hạn); các mã đã hết hạn của quán bị xóa |
| Không có | Store Key, lệnh hủy mã, ghi log chứa token |

**Tiêu chí chấp nhận.**
- Chỉ người có quyền hiệu lực `settings.manage` thấy và tạo được mã, không phụ thuộc vai trò. Gọi thẳng RPC khi thiếu quyền thì bị từ chối.
- Giờ hết hạn đúng bằng giờ cấp cộng 5 phút theo server, kể cả khi đồng hồ máy lệch 10 phút.
- Mã được làm mới đúng điều kiện tab hiển thị và dưới 30 phút không thao tác.
- Mã đang hiện không bị thay trước giờ hết hạn; mã mới chỉ được lấy sau khi mã cũ hết hạn.

**Truy vết.** QRP-R1, QRP-R2, QRP-R4, QRP-R8, QRP-R9, QRP-R11.

## UC-QRP-02 — Gửi ảnh mã sang máy khác

**Tác nhân.** Người đang xem mã ở UC-QRP-01. Bị ảnh hưởng: người nhận ảnh.

**Mục tiêu.** Gửi mã cho người không đứng cạnh máy tính, kể cả người không rành chụp màn hình.

**Tiền điều kiện.** UC-QRP-01 đang hiện một mã còn hạn.

| Đầu vào | Kiểu và ràng buộc | Ví dụ |
|---|---|---|
| Nút | "Sao chép ảnh" hoặc "Tải ảnh" | "Tải ảnh" |
| Tên quán | Chuỗi tên hiển thị, tối đa 120 ký tự, lấy từ cài đặt quán. Ảnh vẽ dòng “Ghép máy vào quán <tên quán>” tối đa 2 dòng, phần dư thay bằng “…” | "Cà phê Gió" |

**Luồng chính.**
1. Người dùng bấm "Tải ảnh".
2. Máy vẽ ảnh PNG, chờ font tải xong rồi mới vẽ chữ tiếng Việt. Ảnh gồm:
   - "Ghép máy vào quán <tên quán>";
   - mã QR;
   - "Hết hạn lúc HH:MM DD/MM/YYYY";
   - "Quét bằng camera điện thoại, hoặc mở POS Cafe → Đã có quán → Nhập ảnh mã QR."
3. Máy tải file `ghep-may-quan-<số quán>-<HHmm giờ hết hạn>.png`. Số quán được thêm số 0 ở đầu cho đủ ít nhất 4 chữ số.

**Luồng thay thế.**
- **Bấm "Sao chép ảnh":** máy ghi ảnh vào clipboard và hiện "Đã sao chép ảnh mã QR."
- **Trình duyệt không cho ghi ảnh vào clipboard:** máy hiện "Không sao chép được ảnh. Hãy bấm Tải ảnh." Nút "Tải ảnh" vẫn dùng được. Đây là luồng thay thế, không phải lỗi nghiệp vụ, nên không có mã lỗi.

**Luồng ngoại lệ.** Ảnh luôn vẽ theo mã đang hiện lúc bấm nút. Nếu mã hết hạn trong lúc vẽ, ảnh vẫn dùng mã đó và in giờ hết hạn của mã đó. Khi mã đang hiện đã hết hạn mà chưa có mã mới, máy tắt hai nút. Không có mã lỗi riêng.

| Đầu ra | Nội dung |
|---|---|
| File hoặc clipboard | PNG 720 × 960 px; QR chiếm ít nhất 480 × 480 px với 4 ô lề trắng |
| Không có | Store Key, phần bí mật của key, link Supabase, nút hay thao tác sao chép link |

**Tiêu chí chấp nhận.**
- Ảnh đọc ngược bằng chính bộ đọc của UC-QRP-04 cho ra đúng link.
- Chữ có dấu hiển thị đúng.
- Không có phần bí mật của Store Key của quán, so không phân biệt hoa thường.

**Truy vết.** QRP-R3.

## UC-QRP-03 — Điện thoại chưa ghép quét mã bằng camera

**Tác nhân.** Nhân viên cầm điện thoại chưa ghép quán. Bị ảnh hưởng: quán A, vì có thêm một thiết bị.

**Mục tiêu.** Vào màn nhập PIN của quán mà không gõ Store Key.

**Tiền điều kiện.**
- Điện thoại không có phiên quán và không đang ghép lại sau khi đổi key.
- Mã của quán A còn hạn.
- Cổng `/api/owner-otp` và action phía server đang bật trên bản đang dùng: bản Preview, hoặc bản demo trên domain chính từ QRP-T16.

| Đầu vào | Kiểu và ràng buộc | Ví dụ |
|---|---|---|
| Link | `<origin chính>/#pair-token=<token>`. `token` đúng 43 ký tự `[A-Za-z0-9_-]`, không có tham số khác trong fragment | `<origin chính>/#pair-token=Qm9...Xw` |
| IP nguồn | Do cổng Vercel ký, Edge Function xác minh, không lấy từ client | `203.0.113.7` |

**Luồng chính.**
1. Camera hệ thống mở link trong trình duyệt. Trình duyệt tải trang mới, hoặc chỉ đổi fragment nếu dùng lại tab đang mở POS Cafe.
2. App đọc token rồi xóa `#…` khỏi thanh địa chỉ.
3. App chờ kết quả phiên quán. Máy chưa ghép thì app chuyển sang màn ghép và hiện "Đang ghép máy bằng mã QR…".
4. App kiểm lại máy chưa có phiên quán, rồi gửi `{ action: "redeemPairingCode", token }` tới `/api/owner-otp`.
5. Server kiểm IP đã ký và giới hạn. Server tìm mã theo hash, kiểm hạn, thế hệ key, lượt đổi key đang chạy và trạng thái quán, rồi tăng số lần dùng.
6. Server lấy token đăng nhập dùng một lần cho đúng tài khoản Auth của quán và đổi ngay thành phiên. Server kiểm lại quán không có lượt đổi key đang chạy, thế hệ key không đổi so với bước 5 và quán còn hoạt động, rồi trả `{ accessToken, refreshToken, storeNo }`. Phản hồi không chứa key; token đăng nhập dùng một lần không rời server.
7. App gọi `setSession` bằng cặp token, đọc phiên quán và kiểm `storeNo` trùng. Sau đó app hiện "Đã ghép thiết bị" và chuyển sang màn chọn nhân viên.

**Luồng thay thế.**
- **Mở link trong trình duyệt của Zalo, Facebook, Messenger hoặc Instagram:** sau bước 7, màn PIN hiện gợi ý ở QRP-R10. Việc ghép không bị chặn.
- **Máy đã ghép:** chuyển sang UC-QRP-05.
- **Trước QRP-T16, build tắt cờ:** app chỉ làm bước 2, không gửi yêu cầu nào.
- **Server chưa đổi được token đăng nhập ở lần đầu:** server tự lấy token mới và thử lại đúng một lần trong bước 6. App không gửi lại yêu cầu.
- **Lượt đổi Store Key bắt đầu sau bước 5:** nếu lượt đó đã bắt đầu lúc server kiểm lại ở bước 6, server thu hồi phiên vừa tạo và trả `PAIRING_CODE_INVALID`. Nếu lượt đó bắt đầu sau bước kiểm lại, lượt đổi key xóa phiên của máy như mọi máy đã ghép khác; máy dùng tiếp tới khi phiên hết hạn rồi phải ghép lại.
- **Đang có một lượt ghép khác trong tab**, bằng Store Key, link mã hoặc ảnh mã, kể cả lúc đang đọc ảnh: link mới bị bỏ, không có thông báo. Trong lượt ghép, nút "Ghép thiết bị" và "Nhập ảnh mã QR" bị tắt; ô Store Key, "Quay lại" và "Chưa có quán? Tạo quán mới" vẫn dùng được.
- **Bấm "Quay lại" hoặc "Chưa có quán? Tạo quán mới" khi lượt ghép chưa có kết quả**, ví dụ khi mạng treo (trước QRP-T16 chỉ khi bật cờ; tắt cờ thì luồng Store Key chuyển màn như trước change này, DEC-QRP-17): app gỡ phiên quán mà trang đã ghi trong lúc ghép, không cho trang hiện tại ghi phiên hay phát sự kiện phiên sang tab khác, che giao diện bằng một lớp có nút "Tải lại", rồi tải lại trang ngay, không hỏi lại. Kết quả về muộn của lượt cũ bị bỏ qua: không có thông báo, không chuyển màn. Trang mới mở màn chào hoặc màn tạo quán, theo nút đã bấm, và không vào màn nhập PIN. Phiên do tab khác ghép, trước hay trong lúc lượt chạy, không bị gỡ. Muốn ghép tiếp, người dùng quét lại mã còn hạn.
- **Tab đang ở màn tạo quán**, kể cả khi màn này vừa được khôi phục sau lúc tải lại trang, và máy chưa ghép: app bỏ token, giữ màn tạo quán và hiện "Tab này đang ở màn tạo quán nên chưa dùng được mã QR. Hãy rời màn tạo quán rồi quét lại mã, hoặc mở mã trong tab mới." Không có yêu cầu đổi mã. Đây là luồng thay thế nên không có mã lỗi.
- **Query phiên quán lỗi:** app bỏ token và chỉ hiện lỗi sẵn có của query, không thêm thông báo.

**Luồng ngoại lệ.**

| Mã lỗi | Khi nào | Thông báo |
|---|---|---|
| `PAIRING_CODE_INVALID` | Token sai định dạng hoặc có tham số thừa (không gửi yêu cầu), không tồn tại, đã tới giờ hết hạn, key đã đổi hoặc đang đổi, kể cả lượt đổi key bắt đầu trước khi server kiểm lại ở bước 6 | "Mã QR đã hết hạn hoặc không còn hiệu lực. Nhờ quản lý mở mã mới trong Cài đặt." |
| `PAIRING_STORE_SUSPENDED` | Quán của mã đang tạm ngưng, kể cả khi quán chuyển sang tạm ngưng trước khi server kiểm lại ở bước 6 | "Quán đang tạm ngưng nên chưa ghép được máy." |
| `PAIRING_RATE_LIMITED` | IP đã có 30 yêu cầu trong 10 phút | "Thử quá nhiều lần. Vui lòng đợi vài phút rồi quét lại." |
| `WRITE_PROTOCOL_UNSUPPORTED` (mã có sẵn) | Sau khi `setSession` thành công, bước kiểm hợp đồng khi đọc phiên quán lỗi: bản app cũ hơn hợp đồng server, hoặc lỗi mạng ở bước này (giới hạn sẵn có của `requirePermissionContract`). App cố gắng đăng xuất phiên vừa nhận | Mở màn yêu cầu cập nhật ứng dụng như luồng hiện có; lối ra là nút "Tải lại ứng dụng". Nếu đăng xuất cũng lỗi vì mất mạng, sau khi tải lại có mạng app vào màn nhập PIN của đúng quán đã tạo mã |
| `PAIRING_UNAVAILABLE` | Mạng, yêu cầu đổi mã không trả về trong 20 giây, IP đã ký không hợp lệ, server không đổi được token đăng nhập sau hai lần, bước kiểm lại của server lỗi, `setSession` lỗi, đọc phiên quán lỗi vì lý do khác sau khi `setSession` thành công hoặc `storeNo` không khớp (ba trường hợp này app cố gắng đăng xuất phiên vừa nhận trước khi báo; nếu đăng xuất cũng lỗi vì mất mạng thì phiên còn lại là của đúng quán đã tạo mã, và khi mạng có lại, bấm "Quay lại" sẽ vào màn nhập PIN của quán đó), mã lỗi lạ | "Chưa ghép được máy lúc này. Hãy quét lại mã QR hoặc nhập lại ảnh mã." |

Ngay sau mọi lỗi, trừ `WRITE_PROTOCOL_UNSUPPORTED`, màn ghép vẫn mở. Ô nhập Store Key và nút "Nhập ảnh mã QR" vẫn dùng được. Nếu lần làm mới query phiên quán sau đó lỗi thì app theo đường hiện có: lỗi ở bước kiểm hợp đồng mở màn yêu cầu cập nhật, lỗi khác hiện toast và về màn chào (design mục Ánh xạ trong adapter).

| Đầu ra | Nội dung |
|---|---|
| Thiết bị | Phiên Supabase của tài khoản quán A được lưu như khi ghép bằng key. Màn hiện tại là màn chọn nhân viên |
| Dữ liệu | Thêm 1 bản ghi đếm cho IP. `redeem_count` của mã tăng 1, `last_redeemed_at` được cập nhật |
| Không có | Store Key trong phản hồi; token trong URL, localStorage, sessionStorage hay log |

**Tiêu chí chấp nhận.**
- Từ lúc quét tới màn PIN không có bước nhập nào.
- Phản hồi mạng không chứa phần bí mật của key.
- Thanh địa chỉ sạch trước yêu cầu đổi mã đầu tiên.
- Mã quán A không bao giờ cho phiên quán B.

**Truy vết.** QRP-R4, QRP-R5, QRP-R8, QRP-R9, QRP-R10, QRP-R11.

## UC-QRP-04 — Ghép bằng ảnh mã QR

**Tác nhân.** Người dùng máy tính hoặc điện thoại chưa ghép, có ảnh mã nhận qua Zalo hoặc kênh khác.

**Mục tiêu.** Ghép máy từ ảnh mà không cần camera quét.

**Tiền điều kiện.** Máy đang ở màn ghép thiết bị, query phiên quán đã trả kết quả chưa ghép; trước QRP-T16 build bật cờ.

| Đầu vào | Kiểu và ràng buộc | Ví dụ |
|---|---|---|
| File ảnh | 1 file PNG, JPEG, WebP, GIF hoặc BMP, nhận theo chữ ký ở đầu file, không theo MIME trình duyệt báo (MIME có thể rỗng); dung lượng 1 byte đến 10.485.760 byte; tối đa 40.000.000 điểm ảnh | `ghep-may-quan-0012-1505.png` |
| Nội dung đọc được | Chuỗi URL tối đa 2048 ký tự. Origin phải trùng origin chính hoặc origin đang mở. Fragment đúng `pair-token=<43 ký tự base64url>` | như UC-QRP-03 |

**Luồng chính.**
1. Người dùng bấm "Nhập ảnh mã QR" và chọn ảnh. Trên màn cảm ứng, người dùng có thể bấm "Chụp mã QR" để mở camera sau và chụp mã đang hiện trên máy khác (DEC-QRP-26); ảnh chụp đi tiếp từ bước 2 như ảnh chọn.
2. App hiện "Đang đọc mã…" và đọc ảnh bằng thư viện đọc ảnh đã có trong gói tải ban đầu (DEC-QRP-24).
3. App xác định định dạng theo chữ ký ở đầu file và đọc kích thước ảnh từ header, chưa giải mã ảnh. Kích thước hợp lệ thì app giải mã, thu ảnh về cạnh dài tối đa 1600 px rồi đọc QR.
4. App kiểm origin và token, rồi làm từ bước 4 của UC-QRP-03.

**Luồng thay thế.**
- **Người dùng hủy hộp chọn ảnh:** màn ghép giữ nguyên, không có thông báo.
- **Query phiên quán chưa xong:** nút tắt.
- **Đang có một lượt ghép khác**, ví dụ đang ghép bằng Store Key: nút tắt.
- **Bấm "Quay lại" hoặc "Chưa có quán? Tạo quán mới" khi lượt ghép bằng ảnh chưa có kết quả**, kể cả lúc đang đọc ảnh: app bỏ lượt và tải lại trang như UC-QRP-03. Lượt chưa tới bước đổi mã thì chưa ghi phiên nào; app đọc xong ảnh sau lúc bấm thì không gửi yêu cầu đổi mã.
- **Lỗi ở bước tải thư viện, đọc file hay giải mã ảnh:** lượt ghép kết thúc, nút "Ghép thiết bị" và "Nhập ảnh mã QR" bật lại.
- **Ảnh có nhiều mã QR:** bộ đọc chỉ lấy một mã. Nếu mã lấy được không phải mã ghép thì app báo `PAIRING_IMAGE_NOT_POS`; người dùng cắt ảnh chỉ còn mã ghép rồi nhập lại.
- **Máy có phiên quán trong lúc đang ở màn ghép**, ví dụ vừa ghép bằng key ở tab khác: nút tắt và màn ghép giữ nguyên. App không tự chuyển màn, giống hiện trạng ([App.tsx dòng 65](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/App.tsx#L65)).

**Luồng ngoại lệ.**

| Mã lỗi | Khi nào | Thông báo |
|---|---|---|
| `PAIRING_IMAGE_TOO_LARGE` | File lớn hơn 10.485.760 byte | "Ảnh lớn hơn 10 MB. Hãy chọn ảnh nhỏ hơn." |
| `PAIRING_IMAGE_UNREADABLE` | Chữ ký đầu file không thuộc định dạng nào trong danh sách, ảnh hỏng, header không đọc được, quá 40 triệu điểm ảnh theo header, hoặc không tìm thấy QR | "Không đọc được mã QR trong ảnh. Hãy chọn ảnh rõ hơn và chụp đủ cả mã." |
| `PAIRING_IMAGE_READER_UNAVAILABLE` | Không nạp được thư viện đọc ảnh. Từ DEC-QRP-24 thư viện nằm trong gói tải ban đầu, nên đây chỉ còn là nhánh phòng | "Chưa tải được bộ đọc ảnh. Hãy kiểm tra mạng rồi tải lại trang để thử lại." |
| `PAIRING_IMAGE_NOT_POS` | Có QR nhưng không phải link mã ghép hợp lệ của POS Cafe, kể cả link mã của origin khác như một bản Preview khác, hoặc nội dung dài quá 2048 ký tự | "Ảnh này không chứa mã ghép POS Cafe." |
| `PAIRING_ALREADY_PAIRED` | Lúc kiểm lại ở bước 4 của UC-QRP-03, máy đã có phiên quán | Như UC-QRP-05 |
| Các mã của UC-QRP-03 | Như UC-QRP-03 | Như UC-QRP-03 |

| Đầu ra | Nội dung |
|---|---|
| Thành công | Như UC-QRP-03 |
| Thất bại ở bước đọc ảnh | Không có yêu cầu mạng nào, không mở link nào |

**Tiêu chí chấp nhận.**
- Ảnh tải từ UC-QRP-02 ghép được trên máy tính và điện thoại.
- Ảnh có QR lạ không tạo yêu cầu tới địa chỉ trong QR.
- Thư viện đọc ảnh nằm trong gói tải ban đầu, nên tab mở từ trước một lượt phát hành mới vẫn đọc được ảnh (DEC-QRP-24).
- Máy đã ghép không đổi quán qua lối nhập ảnh.

**Truy vết.** QRP-R5, QRP-R6, QRP-R7, QRP-R11.

## UC-QRP-05 — Máy đã ghép gặp mã QR

**Tác nhân.** Người dùng thiết bị đang có phiên quán B, có thể trùng quán A.

**Mục tiêu.** Biết vì sao mã không được dùng và cách làm tiếp.

**Tiền điều kiện.** Thiết bị đã có phiên quán. Hoặc thiết bị đang ghép lại sau khi đổi Store Key (`rePairingStore`); trạng thái này chỉ có khi app đang chạy, nên chỉ gặp khi link mở trong tab đang mở.

| Đầu vào | Kiểu và ràng buộc | Ví dụ |
|---|---|---|
| Link | Như UC-QRP-03, có thể là mã còn hạn của bất kỳ quán nào, kể cả token sai định dạng | mã quán A |

**Luồng chính.**
1. App đọc rồi xóa `#…` khỏi thanh địa chỉ.
2. App thấy đã có phiên quán hoặc đang ghép lại, và bỏ token.
3. App hiện thông báo `PAIRING_ALREADY_PAIRED`, giữ nguyên màn hiện tại và quán hiện tại.

**Luồng thay thế.**
- **Link mở trong tab đang mở, nhân viên đang đăng nhập:** nhân viên vẫn đăng nhập. Nếu trình duyệt tải lại trang thì phiên nhân viên không còn, vì phiên này không được lưu qua lần tải lại, và máy về màn nhập PIN như thường.
- **Người dùng muốn dùng mã:** bấm "Gỡ ghép thiết bị này" ở màn nhập PIN ([PasscodeScreen.tsx dòng 91–100, 144–146](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/app/screens/PasscodeScreen.tsx#L91-L146)). Máy về màn chào. Quét lại hoặc mở lại link khi mã còn hạn thì app tự chuyển sang màn ghép.
- **Quán của máy đang tạm ngưng:** app bỏ token, không hiện thông báo, màn tạm ngưng giữ nguyên. Màn này chỉ có nút "Kiểm tra lại", không có lối gỡ ghép, nên máy chưa dùng được mã cho tới khi quán hoạt động lại. Đây là giới hạn đã ghi ở design.

**Luồng ngoại lệ.**

| Mã lỗi | Khi nào | Thông báo |
|---|---|---|
| `PAIRING_ALREADY_PAIRED` | Đã có phiên quán hoặc đang ghép lại, trừ trường hợp quán tạm ngưng ở trên | "Máy này đã ghép với một quán. Muốn dùng mã QR, hãy bấm “Gỡ ghép thiết bị này” ở màn nhập PIN rồi quét lại." |

| Đầu ra | Nội dung |
|---|---|
| Thiết bị | Vẫn là phiên quán B. Nhân viên đang đăng nhập (nếu có, trong cùng trang) vẫn giữ nguyên |
| Mạng | 0 yêu cầu `redeemPairingCode` |

**Tiêu chí chấp nhận.**
- Không có lối nào dùng mã khi đã ghép, kể cả lối nhập ảnh.
- Không đổi quán ngầm.
- Màn PIN, màn POS và Cài đặt không có nút nhập ảnh.

**Truy vết.** QRP-R4, QRP-R7.
