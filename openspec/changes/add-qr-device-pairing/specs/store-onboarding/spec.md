## ADDED Requirements

### Requirement: QRP-R1 — Hiện mã ghép trong Cài đặt

Mục Cài đặt SHALL có phần "Ghép điện thoại bằng QR" chỉ cho phiên nhân viên đã mở khóa trên máy đã ghép và có quyền hiệu lực `settings.manage`. Server MUST kiểm lại mỗi lần tạo mã, kể cả khi lời gọi đi thẳng vào RPC:
- phiên nhân viên;
- quyền `settings.manage` theo quyền hiệu lực, không theo vai trò;
- trạng thái hoạt động của quán;
- phiên quán của thiết bị vẫn còn trong Auth, tức chưa bị thu hồi khi đổi Store Key;
- quán không có lượt đổi key đang chạy.

Server SHALL báo `AUTH_REQUIRED` khi access token không có `session_id` hợp lệ, hoặc phiên Auth đó không còn tồn tại cho đúng tài khoản quán. Đổi Store Key đổi mật khẩu tài khoản quán và xóa mọi phiên của tài khoản, nên token của phiên cấp trước lần đổi key, kể cả token vừa làm mới, MUST NOT tạo được mã. Khi quán có lượt đổi key đang chạy, server SHALL báo `PAIRING_ROTATION_PENDING`. Server SHALL kiểm lượt đổi key đang chạy trước khi kiểm phiên Auth, nên máy có phiên đã bị xóa trong lúc lượt đổi key chưa áp xong SHALL nhận `PAIRING_ROTATION_PENDING`, không nhận `AUTH_REQUIRED`.

Quán có lượt đổi key đang chạy khi bảng `private.store_key_rotations` có dòng của quán ở trạng thái `pending`. Server MUST đọc điều kiện này trong lúc giữ khóa dòng quán, là khóa mà mọi bước chuyển của lượt đổi key cũng lấy, ở mọi RPC của tính năng: tạo mã, đổi mã và kiểm lại trước khi trả phiên.

Mỗi mã SHALL gồm 32 byte ngẫu nhiên, chỉ được lưu dưới dạng SHA-256, gắn với quán và thế hệ Store Key hiện tại. Mã SHALL sống đúng 300 giây kể từ lúc server cấp, và trong thời gian đó dùng được cho nhiều thiết bị. Phần hiển thị SHALL gồm:
- mã QR;
- dòng "Hết hạn lúc HH:MM" và thời gian còn lại, tính theo giờ server và hiển thị theo múi giờ của quán;
- lưu ý "Lưu ý: mỗi mã QR dùng được trong 5 phút; ai có mã còn hạn đều ghép được máy vào quán. Không đăng ảnh mã ở nơi công khai.", hiện ở mọi trạng thái của panel, kể cả khi không có mã nào đang hiện;
- dòng hướng dẫn "Quét bằng camera điện thoại, hoặc mở POS Cafe → Đã có quán → Nhập ảnh mã QR.", giống dòng hướng dẫn trong ảnh ở QRP-R3.

#### Scenario: Quản lý được cấp quyền mở phần ghép điện thoại
- **WHEN** quản lý có `settings.manage` được cấp thêm mở Cài đặt rồi chọn "Ghép điện thoại bằng QR"
- **THEN** máy hiện mã QR, lưu ý, giờ hết hạn bằng giờ cấp của server cộng 5 phút, và đồng hồ đếm ngược

#### Scenario: Gọi thẳng RPC khi thiếu quyền
- **WHEN** phiên quản lý chỉ có quyền mặc định của vai trò, không có `settings.manage`, gọi trực tiếp RPC tạo mã
- **THEN** server từ chối với `FORBIDDEN` và không tạo bản ghi mã nào

#### Scenario: Máy có phiên cũ tạo mã khi lượt đổi key chưa áp xong
- **WHEN** lượt đổi Store Key đã đổi mật khẩu tài khoản quán nhưng chưa áp xong, và quản lý trên máy có phiên quán cấp trước lần đổi đó tạo mã
- **THEN** server trả `PAIRING_ROTATION_PENDING`, không tạo bản ghi mã, và panel hiện "Lượt đổi Store Key đang được xử lý. Tạm thời chưa tạo được mã QR."

### Requirement: QRP-R2 — Tự làm mới có giới hạn

Mã đang hiện SHALL giữ nguyên tới khi hết hạn theo giờ server; phần ghép điện thoại MUST NOT thay mã còn hạn bằng mã mới. Khi mã hết hạn, phần ghép SHALL ẩn mã đó và xử lý theo hai trường hợp:
- Tab đang hiển thị: nếu lần thao tác gần nhất trong Cài đặt cách lúc đó chưa tới 30 phút thì tự lấy mã mới; nếu không thì dừng làm mới và hiện "Mã đã hết hạn và tạm dừng làm mới." cùng nút "Hiện mã mới".
- Tab bị ẩn: máy MUST NOT gọi tạo mã khi tab còn ẩn. Khi tab hiển thị lại, nếu lần thao tác gần nhất cách lúc đó chưa tới 30 phút thì tự lấy mã mới; nếu không thì dừng làm mới và hiện nút "Hiện mã mới".

Khi đã dừng làm mới hoặc đang ở trạng thái lỗi, chỉ nút "Hiện mã mới" hoặc "Thử lại" gửi lời gọi tạo mã; thao tác mới hay việc tab hiển thị lại MUST NOT tự gửi. Đóng phần ghép hoặc Cài đặt MUST NOT gửi yêu cầu hủy mã; mã cũ tự hết hạn.

Phần ghép SHALL có tối đa một lời gọi tạo mã chưa bị hủy tại một thời điểm: lúc mã hết hạn hoặc lúc tab hiển thị lại mà lời gọi trước còn chạy thì máy MUST NOT gửi lời gọi mới, và khi lời gọi đó trả mã thì hiện mã đó. Lời gọi tạo mã không có kết quả trong 20 giây, tính cả bước lấy và làm mới phiên đăng nhập trước khi gửi, thì máy SHALL hủy lời gọi và xử lý như lời gọi lỗi. Lời gọi lỗi thì máy SHALL hiện "Chưa tạo được mã QR. Vui lòng thử lại." kèm nút "Thử lại" và MUST NOT tự gọi lại. Khi chưa có mã để hiện mà đang chờ lời gọi, phần ghép SHALL hiện "Đang tạo mã QR…". Đóng phần ghép SHALL hủy lời gọi đang chạy và bỏ kết quả của nó; mở lại SHALL tạo mã bằng lời gọi mới.

#### Scenario: Mã không bị thay trước giờ hết hạn
- **WHEN** mã cấp lúc 15:00 đang hiện, tab hiển thị và người dùng thao tác trong Cài đặt liên tục
- **THEN** trước 15:05 máy không gọi tạo mã và vẫn hiện đúng mã đó; lúc 15:05 máy ẩn mã đó và lấy mã mới

#### Scenario: Quét mã ở những giây cuối
- **WHEN** điện thoại quét mã khi mã còn vài giây và yêu cầu đổi mã tới server lúc mã đã hết hạn
- **THEN** server trả `PAIRING_CODE_INVALID`, điện thoại hiện câu của mã lỗi này, và người dùng quét lại mã mới trên máy tính

#### Scenario: Màn hình bỏ quên ở quầy
- **WHEN** mã hết hạn lúc đã đủ 30 phút không có thao tác trong Cài đặt
- **THEN** máy không gọi tạo mã nữa, chỉ hiện "Mã đã hết hạn và tạm dừng làm mới." cùng nút "Hiện mã mới"

#### Scenario: Tab hiển thị lại sau giờ hết hạn
- **WHEN** mã hết hạn lúc tab bị ẩn, và tab hiển thị lại khi lần thao tác gần nhất cách chưa tới 30 phút
- **THEN** lúc mã hết hạn máy chỉ ẩn mã và không gọi tạo mã; khi tab hiển thị lại máy lấy mã mới ngay mà không cần bấm nút

#### Scenario: Lời gọi làm mới không trả về
- **WHEN** lời gọi tạo mã gửi lúc mã hết hạn không trả về trong 20 giây
- **THEN** máy hiện "Chưa tạo được mã QR. Vui lòng thử lại." kèm nút "Thử lại", và không gửi lời gọi nào khác trước khi người dùng bấm nút

#### Scenario: Lời gọi làm mới lỗi
- **WHEN** lời gọi tạo mã gửi lúc mã hết hạn bị lỗi
- **THEN** máy hiện "Chưa tạo được mã QR. Vui lòng thử lại." kèm nút "Thử lại", và không tự gọi tạo mã lúc tab hiển thị lại

#### Scenario: Kiểm lại quyền khi quay lại cửa sổ
- **WHEN** mã đang hiện, người dùng rời cửa sổ rồi quay lại, và app kiểm lại quyền với server mà quyền `settings.manage` không đổi
- **THEN** trong lúc kiểm, phần ghép ẩn mã và hiện "Đang kiểm tra lại quyền."; kiểm xong, phần ghép hiện lại đúng mã đó với đếm ngược tiếp tục, và máy không gọi tạo mã (DEC-QRP-25)

### Requirement: QRP-R3 — Sao chép và tải ảnh mã

Phần ghép điện thoại SHALL có nút "Sao chép ảnh" và "Tải ảnh" cho mã đang hiện. Ảnh SHALL là PNG gồm:
- dòng "Ghép máy vào quán <tên quán>" (DEC-QRP-17);
- mã QR;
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

Định dạng Store Key, cách kiểm key và Store Key của quán MUST giữ nguyên. Luồng ghép bằng key giữ các nút như hiện nay; bấm "Quay lại" hoặc "Chưa có quán? Tạo quán mới" khi lượt ghép chưa có kết quả thì app xử lý theo QRP-R5.

#### Scenario: Thanh địa chỉ sau khi mở link mã
- **WHEN** điện thoại mở `<origin chính>/#pair-token=<token>`
- **THEN** thanh địa chỉ trở về `<origin chính>/` trước yêu cầu đổi mã đầu tiên, và Store Key của quán không đổi

### Requirement: QRP-R5 — Ghép máy chưa ghép bằng link mã

Trên máy mà kết quả phiên quán là chưa ghép, link mã hợp lệ SHALL đưa người dùng tới màn ghép thiết bị, hiện "Đang ghép máy bằng mã QR…" và tự đổi token lấy phiên đăng nhập của quán. Mỗi tab SHALL chỉ có một lượt ghép chạy tại một thời điểm, dù lượt đó dùng Store Key, link mã hay ảnh mã, kể cả lúc app đang đọc ảnh. Trong lượt ghép, màn ghép SHALL tắt nút "Ghép thiết bị" và nút "Nhập ảnh mã QR", và nhấn Enter trong ô Store Key MUST NOT bắt đầu lượt mới. Ô Store Key, "Quay lại" và "Chưa có quán? Tạo quán mới" SHALL vẫn dùng được như hiện nay. Link mã mở thêm trong lúc này SHALL bị bỏ mà không gửi yêu cầu đổi mã.

Bấm "Quay lại" hoặc "Chưa có quán? Tạo quán mới" khi lượt ghép chưa có kết quả SHALL bỏ lượt đó ngay, không hỏi lại. Lúc bấm, trước khi tải lại trang, app MUST gỡ khỏi trình duyệt phiên quán mà trang hiện tại đã tạo và ghi vào trình duyệt kể từ lượt ghép đầu tiên của trang, nếu phiên đó còn được lưu, kể cả khi tab khác đã làm mới phiên đó. Phiên mà tab khác tạo bằng lượt ghép của tab đó MUST NOT bị gỡ. Sau bước gỡ đó, trang hiện tại MUST NOT ghi phiên mới hay xóa phiên nào trên trình duyệt, MUST NOT phát sự kiện phiên sang tab khác, và MUST NOT gửi yêu cầu mới nào mang phiên đang lưu. Lượt bị bỏ MUST NOT gửi thêm yêu cầu ghép hay yêu cầu nhận phiên nào, ví dụ lượt bằng ảnh đọc xong ảnh thì không gửi yêu cầu đổi mã, và lượt bằng mã chưa dùng cặp token trước lúc bấm thì không dùng cặp token đó sau lúc bấm, dù cặp token về trước hay sau lúc bấm; kết quả về sau của lượt MUST NOT hiện thông báo, chuyển màn hay để lại phiên quán trên trình duyệt. App ghi màn đích vào sessionStorage của tab, che toàn bộ giao diện của trang hiện tại, kể cả thông báo, bằng một lớp chỉ có nút tải lại, rồi tải lại trang. Trang mới MUST NOT gỡ phiên nào. Nếu lần đọc phiên quán đầu tiên của trang mới trả chưa ghép và app còn ở màn chào, app SHALL mở màn đích: màn chào hoặc màn tạo quán, theo nút đã bấm. Không ghi được màn đích thì trang mới ở màn chào. Giới hạn của cách làm này, gồm lần làm mới phiên đang chạy đúng lúc bấm, ghi ở design mục Rủi ro. Bấm hai nút này khi không có lượt ghép nào chạy SHALL chuyển màn như hiện nay, không tải lại trang.

Phản hồi của server MUST NOT chứa Store Key hay phần bí mật của key. Server MUST cấp phiên đúng tài khoản Auth của quán đã tạo mã. Token đăng nhập dùng một lần do Auth cấp MUST NOT rời Edge Function: server SHALL tự đổi token đó lấy phiên, rồi kiểm lại theo QRP-R1 rằng quán không có lượt đổi key đang chạy, thế hệ key vẫn bằng thế hệ đọc lúc đổi mã, và quán còn hoạt động. Kiểm lại không đạt thì server MUST thu hồi phiên vừa tạo, MUST NOT trả token phiên, và trả `PAIRING_CODE_INVALID` hoặc `PAIRING_STORE_SUSPENDED` theo QRP-R8. Sau khi nhận phiên, app SHALL kiểm số quán của phiên trùng số quán server trả về, rồi chuyển sang màn chọn nhân viên và nhập PIN như sau khi ghép bằng key.

Token có trong fragment nhưng sai định dạng SHALL cho ra `PAIRING_CODE_INVALID` mà không có yêu cầu mạng.

Ngoại lệ: khi máy chưa ghép và tab đang ở màn tạo quán, kể cả khi màn này vừa được khôi phục sau lúc tải lại trang, app SHALL bỏ token, giữ màn tạo quán và hiện "Tab này đang ở màn tạo quán nên chưa dùng được mã QR. Hãy rời màn tạo quán rồi quét lại mã, hoặc mở mã trong tab mới." App MUST NOT gửi yêu cầu đổi mã trong trường hợp này.

#### Scenario: Nhân viên quét mã bằng camera điện thoại
- **WHEN** điện thoại chưa ghép quét mã còn hạn của quán A bằng camera hệ thống
- **THEN** điện thoại vào màn nhập PIN của quán A, hiện "Đã ghép thiết bị", và không có màn nào hiện Store Key

#### Scenario: Mở link mã khi đang ghép bằng Store Key
- **WHEN** máy chưa ghép đang chờ kết quả ghép bằng Store Key và link mã còn hạn được mở trong cùng tab
- **THEN** app bỏ token, không gửi yêu cầu đổi mã, và lượt ghép bằng key chạy tiếp như cũ

#### Scenario: Mạng treo trong lượt ghép
- **WHEN** lượt ghép bằng link mã chưa có kết quả vì mạng treo, và người dùng bấm "Quay lại"
- **THEN** trang tải lại không có token trong địa chỉ, app hiện màn chào, không hiện "Đã ghép thiết bị", và kết quả của lượt cũ không đưa máy vào màn nhập PIN

#### Scenario: Lượt cũ đã ghi phiên trước khi bấm nút
- **WHEN** lượt ghép bằng key đã ghi phiên quán vào trình duyệt nhưng chưa kiểm xong số quán, và người dùng bấm "Chưa có quán? Tạo quán mới"
- **THEN** app gỡ phiên đó trước khi tải lại; trang mới mở màn tạo quán; máy không vào màn nhập PIN

#### Scenario: Phản hồi về sau khi bấm nút
- **WHEN** người dùng bấm "Quay lại" trong lượt ghép bằng link mã, và phản hồi thành công của lượt đó về trước khi trang cũ dừng hẳn
- **THEN** phiên trong phản hồi không được ghi vào trình duyệt, và trang mới hiện màn chào

#### Scenario: Phản hồi của lượt treo về sau khi bấm nút
- **WHEN** tab B đã ghép quán và đang bán hàng; lượt ghép bằng key ở tab A treo vì mạng nên chưa ghi phiên; người dùng bấm "Quay lại" ở tab A; rồi mạng có lại và phản hồi thành công của lượt đó về trước khi trang mới của tab A tải xong
- **THEN** phiên của tab B vẫn còn trên trình duyệt; tab B không nhận sự kiện phiên nào, không mất phiên nhân viên và dùng tiếp như trước

#### Scenario: Tab khác ghép trong lúc lượt treo
- **WHEN** lượt ghép ở tab A treo vì mạng; trong lúc đó người dùng mở tab B và ghép quán; sau đó người dùng quay lại tab A và bấm "Quay lại"
- **THEN** phiên của tab B không bị gỡ, và tab B dùng tiếp như trước

#### Scenario: Lượt đổi key bắt đầu giữa lúc đổi mã và lúc trả phiên
- **WHEN** điện thoại đã đổi mã thành công, rồi một lượt đổi Store Key của quán bắt đầu trước khi server kiểm lại
- **THEN** server thu hồi phiên vừa tạo, trả `PAIRING_CODE_INVALID` không kèm token phiên, và điện thoại hiện "Mã QR đã hết hạn hoặc không còn hiệu lực. Nhờ quản lý mở mã mới trong Cài đặt."

### Requirement: QRP-R6 — Nhập ảnh mã trên màn ghép

Màn ghép thiết bị SHALL có nút "Nhập ảnh mã QR". Nút chỉ bật khi kết quả phiên quán là chưa ghép. Người dùng chọn một ảnh PNG, JPEG, WebP, GIF hoặc BMP tối đa 10 MB và 40 triệu điểm ảnh. Định dạng ảnh SHALL được xác định theo chữ ký ở đầu file, không theo kiểu MIME trình duyệt báo. Số điểm ảnh MUST được kiểm từ header của file trước khi giải mã ảnh.

App SHALL đọc mã trong trình duyệt. Thư viện đọc ảnh SHALL nằm trong gói tải ban đầu của app, không tách thành phần tải riêng, để tab mở từ trước một lượt phát hành mới vẫn đọc được ảnh (DEC-QRP-24). App SHALL chỉ chấp nhận nội dung là link mã ghép có:
- nội dung không dài quá 2048 ký tự;
- origin trùng origin chính hoặc origin đang mở;
- token đúng 43 ký tự base64url.

App MUST NOT mở hay tải bất kỳ link nào đọc được từ ảnh. Token hợp lệ đi cùng đường đổi mã như QRP-R5. Mọi lỗi ở bước tải thư viện, đọc file hay giải mã ảnh SHALL kết thúc lượt ghép. Lỗi tải thư viện đọc ảnh SHALL được báo riêng, không báo là ảnh không đọc được.

Trên máy có con trỏ chính là màn cảm ứng, màn ghép SHALL có thêm nút "Chụp mã QR" mở camera sau của máy để chụp ảnh mã (DEC-QRP-26). Ảnh chụp SHALL đi cùng đường, cùng giới hạn và cùng thông báo lỗi với ảnh chọn. Nút "Nhập ảnh mã QR" SHALL vẫn có trên mọi máy. Máy dùng chuột MUST NOT hiện nút "Chụp mã QR".

#### Scenario: Ảnh chứa QR của trang khác
- **WHEN** người dùng nhập ảnh có QR trỏ tới `https://example.com/khuyen-mai`
- **THEN** app báo "Ảnh này không chứa mã ghép POS Cafe." và không có yêu cầu mạng nào tới địa chỉ đó

#### Scenario: Chụp mã bằng điện thoại
- **WHEN** người dùng điện thoại chưa ghép bấm "Chụp mã QR" và chụp mã còn hạn đang hiện trên máy tính
- **THEN** app đọc ảnh chụp như ảnh chọn và điện thoại vào màn nhập PIN của quán

#### Scenario: Ảnh nhận qua ứng dụng nhắn tin không có kiểu MIME
- **WHEN** người dùng chọn một ảnh PNG chứa mã còn hạn mà trình duyệt báo kiểu MIME rỗng
- **THEN** app vẫn đọc được mã và ghép máy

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
- quán đang có lượt đổi key chưa áp xong, kể cả lượt bắt đầu sau khi đổi mã mà trước khi server trả phiên (QRP-R5);
- token sai định dạng.

Mọi trường hợp trên SHALL trả cùng một mã lỗi `PAIRING_CODE_INVALID`. Mã còn hiệu lực của quán đang tạm ngưng SHALL trả `PAIRING_STORE_SUSPENDED`, kể cả khi quán chuyển sang tạm ngưng sau khi đổi mã mà trước khi server trả phiên. Một mã MUST chỉ cấp phiên cho đúng quán đã tạo ra nó.

#### Scenario: Chủ quán đổi Store Key khi mã đang hiện
- **WHEN** lượt đổi Store Key của quán đã ở trạng thái áp xong, rồi một điện thoại quét mã cấp trước lúc đổi, mã còn trong 5 phút
- **THEN** server trả `PAIRING_CODE_INVALID` và điện thoại hiện "Mã QR đã hết hạn hoặc không còn hiệu lực. Nhờ quản lý mở mã mới trong Cài đặt."

### Requirement: QRP-R9 — Giới hạn đổi mã và dọn dữ liệu

Server SHALL đếm yêu cầu đổi mã theo IP do cổng ký và được Edge Function xác minh. IPv4 đếm theo từng địa chỉ, kể cả IPv4 ghi ở dạng IPv6 ánh xạ (`::ffff:a.b.c.d`). IPv6 khác đếm theo mạng /64.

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

Trước bước phát hành, toàn bộ giao diện, lối xử lý link và cách bỏ lượt ghép của luồng nhập Store Key (QRP-R5) SHALL chỉ bật khi build có `VITE_QR_PAIRING=1`. Khi tắt cờ, luồng nhập Store Key SHALL giữ hành vi trước change này: không dùng lượt ghép chung, không gỡ phiên và tải lại trang khi bấm "Quay lại" hoặc "Chưa có quán? Tạo quán mới" (DEC-QRP-17). Khi tắt, link có `#pair-token=` SHALL vẫn được xóa khỏi thanh địa chỉ nhưng MUST NOT tạo yêu cầu mạng. Khi bật, dòng hướng dẫn của màn ghép, câu phụ của nút "Đã có quán" ở màn chào và thông báo khi máy mất phiên ghép SHALL nhắc thêm cách dùng mã QR, và dòng hướng dẫn của màn ghép SHALL hiện đủ câu, không bị cắt; khi tắt, ba câu này giữ như hiện nay.

Action phía server SHALL chỉ chạy khi Edge Function có `POS_CAFE_QR_PAIRING_ENABLED=1`. Từ bước phát hành, biến này chỉ dùng làm phanh khẩn cấp khi có sự cố: tắt biến thì việc đổi mã lấy phiên trả `PAIRING_UNAVAILABLE`, còn luồng nhập Store Key MUST NOT bị ảnh hưởng. Trước bước phát hành, script build SHALL bật `VITE_QR_PAIRING` cho bản Preview. Script build MUST NOT đặt `VITE_PUBLIC_APP_ORIGIN` cho bản Preview.

Bản demo công khai trên domain chính SHALL chỉ bật tính năng ở bước phát hành. Bước này chỉ làm sau khi các ca kiểm trên staging và máy thật đạt; bước này không chờ giới hạn thử sai PIN nhân viên, theo DEC-QRP-13. Trước bước phát hành, build demo MUST NOT có `VITE_QR_PAIRING`, và cổng `/api/owner-otp` MUST từ chối `redeemPairingCode` trên bản demo mà không gọi Edge Function. Từ bước phát hành, tính năng không tắt lại bằng cờ phía app (DEC-QRP-17):
- cờ `VITE_QR_PAIRING` SHALL được gỡ khỏi mã; giao diện, lối xử lý link và cách bỏ lượt của luồng nhập Store Key luôn bật trên mọi bản build;
- build demo SHALL có `VITE_PUBLIC_APP_ORIGIN=https://pos-cafe-azure.vercel.app`;
- cổng SHALL chuyển `redeemPairingCode` của bản demo tới Edge Function bằng khóa ingress và khóa publishable của bản demo, theo cùng hợp đồng phản hồi như bản Preview;
- các action khác đang bị cổng chặn trên bản demo MUST vẫn bị chặn, trừ cặp action quên Store Key `forgotStoreKey` và `confirmForgotStoreKeyReceipt`: từ ngày 16/12/2026, theo quyết định của Linh, build demo SHALL có `VITE_FORGOT_STORE_KEY=1` và cổng SHALL chuyển cặp action này tới Edge Function bằng khóa ingress và khóa publishable của bản demo, theo cùng hợp đồng phản hồi như bản Preview.

Chế độ mock SHALL có port tương đương với đồng hồ tiêm được, để kiểm thử tự động không cần staging.

#### Scenario: Bản build tắt cờ
- **WHEN** trước bước phát hành, bản build không có `VITE_QR_PAIRING=1` mở link có `#pair-token=`
- **THEN** Cài đặt và màn ghép không có phần QR, thanh địa chỉ được làm sạch, và không có yêu cầu `redeemPairingCode`

#### Scenario: Luồng nhập Store Key khi tắt cờ
- **WHEN** trước bước phát hành, bản build không có `VITE_QR_PAIRING=1`, người dùng bấm "Ghép" bằng Store Key rồi bấm "Chưa có quán? Tạo quán mới" khi lượt chưa có kết quả
- **THEN** app chuyển màn như trước change này, không gỡ phiên và không tải lại trang

#### Scenario: Phanh khẩn cấp phía server sau phát hành
- **WHEN** sau bước phát hành, Edge Function không có `POS_CAFE_QR_PAIRING_ENABLED=1`, và một máy chưa ghép quét mã còn hạn
- **THEN** máy báo "Chưa ghép được máy lúc này. Hãy quét lại mã QR hoặc nhập lại ảnh mã.", còn máy khác vẫn ghép được bằng Store Key

#### Scenario: Bản demo trước bước phát hành
- **WHEN** bản demo công khai chưa qua bước phát hành nhận một yêu cầu `redeemPairingCode` đúng định dạng
- **THEN** cổng trả 503 `PAIRING_UNAVAILABLE` và không gọi Edge Function

#### Scenario: Mã tạo trên domain chính sau bước phát hành
- **WHEN** bản demo đã qua bước phát hành và quản lý mở phần ghép điện thoại, kể cả khi mở web bằng một địa chỉ khác của cùng bản build
- **THEN** QR chứa `https://pos-cafe-azure.vercel.app/#pair-token=<token>`, và điện thoại chưa ghép quét mã thì vào màn nhập PIN của quán

#### Scenario: Action đang bị chặn trên bản demo vẫn bị chặn
- **WHEN** bản demo, trước hoặc sau bước phát hành, nhận `requestOwnerPinResetOtp`, `requestOwnershipTransferOtp`, `requestCurrentOwnerEmailOtp` hoặc `requestNewOwnerEmailOtp` với body và header hợp lệ
- **THEN** cổng trả 503 `A_SEND_UNAVAILABLE` và không gọi Edge Function
