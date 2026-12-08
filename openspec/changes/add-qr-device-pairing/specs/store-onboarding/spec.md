## ADDED Requirements

### Requirement: QRP-R1 — Hiện mã ghép trong Cài đặt

Mục Cài đặt SHALL có phần "Ghép điện thoại bằng QR" chỉ cho phiên nhân viên đã mở khóa trên máy đã ghép và có quyền hiệu lực `settings.manage`. Server MUST kiểm lại mỗi lần tạo mã, kể cả khi lời gọi đi thẳng vào RPC:
- phiên nhân viên;
- quyền `settings.manage` theo quyền hiệu lực, không theo vai trò;
- trạng thái hoạt động của quán;
- phiên quán của thiết bị vẫn còn trong Auth, tức chưa bị thu hồi khi đổi Store Key;
- quán không có lượt đổi key đang chạy.

Server SHALL báo `AUTH_REQUIRED` khi access token không có `session_id` hợp lệ, hoặc phiên Auth đó không còn tồn tại cho đúng tài khoản quán. Đổi Store Key đổi mật khẩu tài khoản quán và xóa mọi phiên của tài khoản, nên token của phiên cấp trước lần đổi key, kể cả token vừa làm mới, MUST NOT tạo được mã. Khi quán có lượt đổi key đang chạy, server SHALL báo `PAIRING_ROTATION_PENDING`. Server SHALL kiểm lượt đổi key đang chạy trước khi kiểm phiên Auth, nên máy có phiên đã bị xóa trong lúc lượt đổi key chưa áp xong SHALL nhận `PAIRING_ROTATION_PENDING`, không nhận `AUTH_REQUIRED`.

Mỗi mã SHALL gồm 32 byte ngẫu nhiên, chỉ được lưu dưới dạng SHA-256, gắn với quán và thế hệ Store Key hiện tại. Mã SHALL sống đúng 300 giây kể từ lúc server cấp, và trong thời gian đó dùng được cho nhiều thiết bị. Phần hiển thị SHALL gồm:
- mã QR;
- dòng "Hết hạn lúc HH:MM" và thời gian còn lại, tính theo giờ server và hiển thị theo múi giờ của quán;
- cảnh báo "Ai có mã này trong 5 phút đều ghép được máy vào quán. Không đăng ảnh mã ở nơi công khai."

#### Scenario: Quản lý được cấp quyền mở phần ghép điện thoại
- **WHEN** quản lý có `settings.manage` được cấp thêm mở Cài đặt rồi chọn "Ghép điện thoại bằng QR"
- **THEN** máy hiện mã QR, cảnh báo, giờ hết hạn bằng giờ cấp của server cộng 5 phút, và đồng hồ đếm ngược

#### Scenario: Gọi thẳng RPC khi thiếu quyền
- **WHEN** phiên quản lý chỉ có quyền mặc định của vai trò, không có `settings.manage`, gọi trực tiếp RPC tạo mã
- **THEN** server từ chối với `FORBIDDEN` và không tạo bản ghi mã nào

#### Scenario: Máy có phiên cũ tạo mã khi lượt đổi key chưa áp xong
- **WHEN** lượt đổi Store Key đã đổi mật khẩu tài khoản quán nhưng chưa áp xong, và quản lý trên máy có phiên quán cấp trước lần đổi đó tạo mã
- **THEN** server trả `PAIRING_ROTATION_PENDING`, không tạo bản ghi mã, và panel hiện "Lượt đổi Store Key đang được xử lý. Tạm thời chưa tạo được mã QR."

### Requirement: QRP-R2 — Tự làm mới có giới hạn

Khi mã hết hạn, phần ghép điện thoại SHALL ẩn mã đã hết hạn và xử lý theo hai trường hợp:
- Tab đang hiển thị: nếu lần thao tác gần nhất trong Cài đặt cách lúc đó chưa tới 30 phút thì tự lấy mã mới.
- Tab bị ẩn: máy MUST NOT gọi tạo mã khi tab còn ẩn. Khi tab hiển thị lại, nếu lần thao tác gần nhất cách lúc đó chưa tới 30 phút thì tự lấy mã mới.

Khi lần thao tác gần nhất đã cách từ 30 phút trở lên, máy SHALL dừng làm mới và hiện nút "Hiện mã mới". Đóng phần ghép hoặc Cài đặt MUST NOT gửi yêu cầu hủy mã; mã cũ tự hết hạn.

#### Scenario: Màn hình bỏ quên ở quầy
- **WHEN** mã hết hạn lúc đã đủ 30 phút không có thao tác trong Cài đặt
- **THEN** máy không gọi tạo mã nữa, chỉ hiện "Mã đã hết hạn và tạm dừng làm mới." cùng nút "Hiện mã mới"

### Requirement: QRP-R3 — Sao chép và tải ảnh mã

Phần ghép điện thoại SHALL có nút "Sao chép ảnh" và "Tải ảnh" cho mã đang hiện. Ảnh SHALL là PNG gồm:
- mã QR;
- tên quán;
- dòng "Hết hạn lúc HH:MM DD/MM/YYYY";
- một dòng hướng dẫn.

Ảnh MUST NOT chứa Store Key. Không sao chép được thì máy SHALL báo và giữ nút "Tải ảnh". Phần này MUST NOT có nút hay thao tác sao chép link.

#### Scenario: Trình duyệt không cho ghi ảnh vào clipboard
- **WHEN** quản lý bấm "Sao chép ảnh" trên trình duyệt không hỗ trợ ghi ảnh vào clipboard
- **THEN** máy hiện "Không sao chép được ảnh. Hãy bấm Tải ảnh." và nút "Tải ảnh" vẫn tải được file PNG

### Requirement: QRP-R4 — Link mã giữ địa chỉ web chính

Nội dung QR SHALL là link `<origin chính>/#pair-token=<token>`. Origin chính lấy từ cấu hình build `VITE_PUBLIC_APP_ORIGIN`; nếu không có cấu hình thì dùng origin đang mở. Build của bản demo công khai SHALL đặt cấu hình này là `https://pos-cafe-azure.vercel.app` khi bật tính năng (QRP-R11). Script build của bản Preview MUST NOT đặt cấu hình này.

App SHALL đọc fragment `pair-token` khi tải trang và mỗi khi fragment đổi trong trang đang mở. Mỗi lần đọc, app SHALL xóa phần `#…` khỏi thanh địa chỉ bằng `history.replaceState` trước khi gửi yêu cầu đổi mã, kể cả khi token sai hoặc tính năng đang tắt.

Token MUST NOT được ghi vào localStorage, sessionStorage hay log của app và server. Luồng QR MUST NOT:
- thêm đường dẫn mới;
- chuyển hướng sang domain Supabase;
- sửa Site URL hay Redirect URLs của Supabase Auth.

Luồng nhập Store Key và Store Key của quán MUST giữ nguyên.

#### Scenario: Thanh địa chỉ sau khi mở link mã
- **WHEN** điện thoại mở `<origin chính>/#pair-token=<token>`
- **THEN** thanh địa chỉ trở về `<origin chính>/` trước yêu cầu đổi mã đầu tiên, và Store Key của quán không đổi

### Requirement: QRP-R5 — Ghép máy chưa ghép bằng link mã

Trên máy mà kết quả phiên quán là chưa ghép, link mã hợp lệ SHALL đưa người dùng tới màn ghép thiết bị, hiện "Đang ghép máy bằng mã QR…" và tự đổi token lấy phiên đăng nhập của quán. Mỗi máy SHALL chỉ có một lượt đổi mã chạy tại một thời điểm.

Phản hồi của server MUST NOT chứa Store Key hay phần bí mật của key. Server MUST cấp phiên đúng tài khoản Auth của quán đã tạo mã. Sau khi có phiên, app SHALL kiểm số quán của phiên trùng số quán server trả về, rồi chuyển sang màn chọn nhân viên và nhập PIN như sau khi ghép bằng key.

Token có trong fragment nhưng sai định dạng SHALL cho ra `PAIRING_CODE_INVALID` mà không có yêu cầu mạng.

#### Scenario: Nhân viên quét mã bằng camera điện thoại
- **WHEN** điện thoại chưa ghép quét mã còn hạn của quán A bằng camera hệ thống
- **THEN** điện thoại vào màn nhập PIN của quán A, hiện "Đã ghép thiết bị", và không có màn nào hiện Store Key

### Requirement: QRP-R6 — Nhập ảnh mã trên màn ghép

Màn ghép thiết bị SHALL có nút "Nhập ảnh mã QR". Nút chỉ bật khi kết quả phiên quán là chưa ghép. Người dùng chọn một ảnh PNG, JPEG, WebP, GIF hoặc BMP tối đa 10 MB và 40 triệu điểm ảnh. Số điểm ảnh MUST được kiểm từ header của file trước khi giải mã ảnh.

App SHALL đọc mã trong trình duyệt. Thư viện đọc ảnh MUST chỉ được tải khi người dùng bấm nút. App SHALL chỉ chấp nhận nội dung là link mã ghép có:
- nội dung không dài quá 2048 ký tự;
- origin trùng origin chính hoặc origin đang mở;
- token đúng 43 ký tự base64url.

App MUST NOT mở hay tải bất kỳ link nào đọc được từ ảnh. Token hợp lệ đi cùng đường đổi mã như QRP-R5.

#### Scenario: Ảnh chứa QR của trang khác
- **WHEN** người dùng nhập ảnh có QR trỏ tới `https://example.com/khuyen-mai`
- **THEN** app báo "Ảnh này không chứa mã ghép POS Cafe." và không có yêu cầu mạng nào tới địa chỉ đó

### Requirement: QRP-R7 — Máy đã ghép không dùng mã

Nút nhập ảnh và mọi lối dùng mã ghép MUST chỉ xuất hiện trên màn ghép thiết bị. App SHALL bỏ token sau khi xóa khỏi thanh địa chỉ, MUST NOT gọi server đổi mã, và hiện thông báo khi máy ở một trong hai trạng thái:
- đã có phiên quán, bất kể cùng quán hay quán khác;
- đang ghép lại sau khi đổi Store Key.

Thông báo là "Máy này đã ghép với một quán. Muốn dùng mã QR, hãy bấm “Gỡ ghép thiết bị này” ở màn nhập PIN rồi quét lại." Ngay trước khi gửi yêu cầu đổi mã, app MUST kiểm lại máy chưa có phiên quán.

#### Scenario: Máy đang ghép quán B quét mã của quán A
- **WHEN** điện thoại đang ghép quán B quét mã còn hạn của quán A
- **THEN** điện thoại vẫn ghép quán B, server không nhận yêu cầu đổi mã, và màn hình hiện thông báo cần gỡ ghép

### Requirement: QRP-R8 — Mã hết hiệu lực

Server SHALL từ chối đổi mã khi gặp một trong các trường hợp:
- token không có trong hệ thống;
- giờ server đã tới hoặc qua lúc hết hạn;
- thế hệ key của mã khác `stores.key_generation` hiện tại;
- quán đang có lượt đổi key chưa áp xong;
- token sai định dạng.

Mọi trường hợp trên SHALL trả cùng một mã lỗi `PAIRING_CODE_INVALID`. Mã còn hiệu lực của quán đang tạm ngưng SHALL trả `PAIRING_STORE_SUSPENDED`. Một mã MUST chỉ cấp phiên cho đúng quán đã tạo ra nó.

#### Scenario: Chủ quán đổi Store Key khi mã đang hiện
- **WHEN** lượt đổi Store Key của quán đã ở trạng thái áp xong, rồi một điện thoại quét mã cấp trước lúc đổi, mã còn trong 5 phút
- **THEN** server trả `PAIRING_CODE_INVALID` và điện thoại hiện "Mã QR đã hết hạn hoặc không còn hiệu lực. Nhờ quản lý mở mã mới trong Cài đặt."

### Requirement: QRP-R9 — Giới hạn đổi mã và dọn dữ liệu

Server SHALL đếm yêu cầu đổi mã theo IP do cổng ký và được Edge Function xác minh. IPv4 đếm theo từng địa chỉ, IPv6 theo mạng /64.

Yêu cầu có token đúng định dạng SHALL được ghi một bản ghi đếm trước khi tra mã, trừ khi đã bị giới hạn. Nếu đã có 30 bản ghi trong 10 phút gần nhất, server SHALL trả `PAIRING_RATE_LIMITED` mà không tra mã và không ghi thêm. Cửa sổ 10 phút không tính bản ghi cách đúng 10 phút.

Yêu cầu không có IP đã ký hợp lệ MUST bị từ chối mà không ghi bản ghi đếm. Việc dọn dữ liệu:
- mỗi lần tạo mã, server SHALL xóa các mã đã hết hạn của quán đó;
- mỗi lần ghi bản ghi đếm, server SHALL xóa các bản ghi đếm cũ hơn 1 giờ.

#### Scenario: Yêu cầu thứ 31 trong 10 phút
- **WHEN** cùng một IP đã có 30 yêu cầu đổi mã trong 10 phút và gửi yêu cầu thứ 31 bằng mã còn hạn
- **THEN** server trả `PAIRING_RATE_LIMITED`, điện thoại hiện "Thử quá nhiều lần. Vui lòng đợi vài phút rồi quét lại.", và số lần dùng của mã không tăng

### Requirement: QRP-R10 — Gợi ý khi ghép trong trình duyệt của ứng dụng

Nếu user agent cho thấy đang ở trình duyệt nhúng của Zalo, Facebook, Messenger hoặc Instagram, sau khi ghép thành công app SHALL hiện gợi ý "Bạn đang mở trong ứng dụng khác. Nếu lần sau mở POS Cafe bằng Chrome hoặc Safari, máy sẽ phải ghép lại." Gợi ý MUST NOT chặn hay làm chậm việc ghép.

#### Scenario: Quét mã bằng Zalo
- **WHEN** người dùng quét mã bằng Zalo và ghép thành công trong trình duyệt của Zalo
- **THEN** màn nhập PIN hiện gợi ý trên và vẫn dùng được bình thường

### Requirement: QRP-R11 — Cờ bật tắt, bản mock và phạm vi phát hành

Toàn bộ giao diện và lối xử lý link của tính năng SHALL chỉ bật khi build có `VITE_QR_PAIRING=1`. Khi tắt, link có `#pair-token=` SHALL vẫn được xóa khỏi thanh địa chỉ nhưng MUST NOT tạo yêu cầu mạng.

Action phía server SHALL chỉ chạy khi Edge Function có `POS_CAFE_QR_PAIRING_ENABLED=1`. Script build SHALL bật `VITE_QR_PAIRING` cho bản Preview và MUST NOT đặt `VITE_PUBLIC_APP_ORIGIN` cho bản Preview.

Bản demo công khai trên domain chính SHALL chỉ bật tính năng ở bước phát hành. Bước này chỉ làm sau khi các ca kiểm trên staging và máy thật đạt, và phần đếm và chặn phía server của giới hạn thử sai PIN nhân viên đã áp trên database staging mà bản demo dùng chung. Trước bước phát hành, build demo MUST NOT có `VITE_QR_PAIRING`, và cổng `/api/owner-otp` MUST từ chối `redeemPairingCode` trên bản demo mà không gọi Edge Function. Từ bước phát hành:
- build demo SHALL có `VITE_QR_PAIRING=1` và `VITE_PUBLIC_APP_ORIGIN=https://pos-cafe-azure.vercel.app`;
- cổng SHALL chuyển `redeemPairingCode` của bản demo tới Edge Function bằng khóa ingress và khóa publishable của bản demo, theo cùng hợp đồng phản hồi như bản Preview;
- các action khác đang bị cổng chặn trên bản demo MUST vẫn bị chặn.

Chế độ mock SHALL có port tương đương với đồng hồ tiêm được, để kiểm thử tự động không cần staging.

#### Scenario: Bản build tắt cờ
- **WHEN** bản build không có `VITE_QR_PAIRING=1` mở link có `#pair-token=`
- **THEN** Cài đặt và màn ghép không có phần QR, thanh địa chỉ được làm sạch, và không có yêu cầu `redeemPairingCode`

#### Scenario: Bản demo trước bước phát hành
- **WHEN** bản demo công khai chưa qua bước phát hành nhận một yêu cầu `redeemPairingCode` đúng định dạng
- **THEN** cổng trả 503 `PAIRING_UNAVAILABLE` và không gọi Edge Function

#### Scenario: Mã tạo trên domain chính sau bước phát hành
- **WHEN** bản demo đã qua bước phát hành và quản lý mở phần ghép điện thoại, kể cả khi mở web bằng một địa chỉ khác của cùng bản build
- **THEN** QR chứa `https://pos-cafe-azure.vercel.app/#pair-token=<token>`, và điện thoại chưa ghép quét mã thì vào màn nhập PIN của quán

#### Scenario: Action đang bị chặn trên bản demo vẫn bị chặn
- **WHEN** bản demo, trước hoặc sau bước phát hành, nhận `forgotStoreKey`, `confirmForgotStoreKeyReceipt`, `requestOwnerPinResetOtp`, `requestOwnershipTransferOtp`, `requestCurrentOwnerEmailOtp` hoặc `requestNewOwnerEmailOtp` với body và header hợp lệ
- **THEN** cổng trả 503 `A_SEND_UNAVAILABLE` và không gọi Edge Function
