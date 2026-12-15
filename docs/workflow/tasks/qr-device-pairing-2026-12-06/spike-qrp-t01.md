# Biên bản spike QRP-T01: magic link trên staging

Ngày chạy 15/12/2026, theo TC-QRP-25 của change `add-qr-device-pairing`. Kết luận: **đạt**. Mọi giả định QRP-T01 cần xác nhận đều đúng, nên không phải chuyển sang phương án dự phòng và không hỏi Q-QRP-01.

## Môi trường và cách chạy

- Project Supabase `pos-cafe-permission-staging`, quán thử số 53 (`Quán thử T10 F02 P2`), do Linh chọn.
- Script `scripts/qr-pairing-spike.mjs` và `scripts/qr-pairing-spike.ps1` ở commit `9ff0289` nhánh `feat/qr-device-pairing-20261214`.
- Cách chia việc theo DEC-QRP-20:
  - AI gõ lệnh vào một tab Terminal của app: `powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\qr-pairing-spike.ps1`. Địa chỉ staging và số quán lấy từ file cục bộ `artifacts/qr-spike/cau-hinh.json`, ngoài Git, không chứa khóa.
  - Linh nhấn Enter xác nhận quán 53, rồi dán khóa publishable/anon và khóa secret/service_role vào hai ô nhập ẩn. Màn hình chỉ hiện dấu `*`. AI không thấy khóa.
  - Lúc script dừng sau bước (a), AI chạy câu SQL chỉ đọc trong SQL Editor của staging qua Claude in Chrome. Linh nhấn Enter cho script chạy tiếp.
  - AI đọc cấu hình Auth trên Dashboard qua Claude in Chrome, không mở trang API Keys.
- Script khởi động lúc 15:17:23Z (tên file báo cáo). `runSpike` bắt đầu lúc 15:30:55Z, trước bước store, sau khi Linh nhập xong hai khóa. Các bước (b) đến (f) chạy khoảng 15:37Z, sau khi Linh nhấn Enter.
- Trước khi chạy, trang trạng thái Supabase báo mọi hệ thống hoạt động. Đợt bảo trì báo trên Dashboard trước đó kết thúc lúc 22:15 giờ máy. Ảnh 5 vẫn hiện banner bảo trì của tab SQL Editor mở từ trước.

Báo cáo đầy đủ của script, năm ảnh chụp và ghi chú đọc Dashboard nằm ở thư mục `artifacts/qr-spike/` của worktree code, ngoài Git. Báo cáo không chứa khóa hay token: AI quét chuỗi `sb_secret`, `sb_publishable` và tiền tố JWT `eyJ`, không thấy.

## Kết quả từng ca

| Ca | Kết quả |
|---|---|
| store | Khóa secret qua REST không đọc được `public.stores`: lỗi `42501` (không có quyền). Các so sánh với id quán ghi `null`. Phiên quán đọc qua RPC ở bước (a) vẫn xác nhận đúng quán 53 |
| (a) | `generateLink({ type: "magiclink" })` không lỗi, `verification_type` là `magiclink`. `verifyOtp` với `type: "magiclink"` trên client không lưu phiên cấp được phiên, `user.id` khớp tài khoản của link. Access token gồm ba phần base64url, dài 884 ký tự, có claim `session_id` dạng UUID, sống 3600 giây, `role` là `authenticated`, `aal1`, `amr` là `otp`. Trên một client khác: `setSession` không lỗi; `permission_get_store_session` trả `ok: true` với đúng `storeNo` 53 và `storeId` khớp tài khoản; `refreshSession` không lỗi, giữ nguyên `session_id` và đổi refresh token |
| (b) | Hai lần `generateLink` liên tiếp. Token lần 1 bị từ chối: `403 otp_expired`. Token lần 2 cấp được phiên. Lần gọi sau làm token chưa dùng của lần trước mất hiệu lực |
| (c) | Ba chuỗi `generateLink` rồi `verifyOtp`, bắt đầu cách nhau 300 ms. Chuỗi 0 và 1 cấp được phiên; chuỗi 2, chuỗi bắt đầu muộn nhất, bị `403 otp_expired`. Báo cáo không ghi thời điểm từng `generateLink` hoàn tất nên chưa xác định nguyên nhân |
| (d) | Dùng lại `hashed_token` đã verify ở (a): `403 otp_expired` |
| (f) | `admin.signOut(access token của P1, "local")` không lỗi. Làm mới P1: `400 refresh_token_not_found`. Làm mới P2: được. Chỉ phiên P1 bị thu hồi |
| (e) | Thu hồi 5 phiên còn lại, không phiên nào lỗi. Cả lượt chạy không có phản hồi 429 |

## Các mục TC-QRP-25 yêu cầu ghi

- **Kiểu `type` mà `verifyOtp` chấp nhận:** `magiclink`. Script không phải thử `email`.
- **Định dạng `hashed_token`:** 56 ký tự hex chữ thường.
- **Định dạng refresh token:** 12 ký tự base64url, cả lúc cấp và sau khi làm mới. Mẫu ở cổng `^[A-Za-z0-9_-]{8,512}$` nhận được định dạng này. Không ghi giá trị.
- **Hạn OTP của dự án:** Email OTP expiration 3600 giây. Độ dài OTP email 8 chữ số. Magic link và email OTP đang bật.
- **Cấu hình giới hạn tần suất của Auth:** token verifications 30 lượt mỗi 5 phút cho mỗi IP; token refreshes 150 lượt mỗi 5 phút cho mỗi IP; sign-ups and sign-ins 30 lượt mỗi 5 phút cho mỗi IP; gửi email 2 email mỗi giờ; khoảng cách tối thiểu mỗi người dùng (Minimum interval per user) 60 giây. (b) và (c) gọi `generateLink` cách nhau dưới 1 giây mà không lỗi, nên trong lượt chạy này khoảng cách 60 giây không chặn `generateLink` của Admin API.
- **Giới hạn tần suất quan sát được:** spike dùng 9 lượt `verifyOtp` và 3 lượt làm mới, không gặp 429.
- **Claim `session_id` và dòng `auth.sessions`:** access token ở (a) có `session_id`. Câu SQL chỉ đọc (ảnh `5-sql.jpg`) cho kết quả:

  | phien | rolname | rolbypassrls | auth_usage | sessions_select | sessions_rls |
  |---|---|---|---|---|---|
  | 1 | postgres | true | true | true | true |

  Phiên ở (a) có trong `auth.sessions`. Hàm `permission_get_store_session` thuộc vai trò `postgres`. Vai trò này có quyền `usage` trên schema `auth` và quyền `select` trên `auth.sessions`. Bảng bật RLS nhưng vai trò có `rolbypassrls`, nên đọc được dòng. Bước 4 của RPC tạo mã giữ cách làm chính, không chuyển sang phương án dự phòng.
- **Site URL và Redirect URLs:** trước khi chạy (ảnh `1-url-truoc.jpg`) và sau khi chạy (ảnh `2-url-sau.jpg`) đều là Site URL `http://localhost:3000` và không có Redirect URL nào. Không đổi.
- **Email:** script không gọi API gửi email; `generateLink` của Admin API chỉ trả link. Email của tài khoản quán là `store53@store.pos.local`, đuôi `.local` không nhận thư, nên không có hộp thư để kiểm. AI đọc được 18 trong 38 dòng log Auth, từ 22:37:19 đến 22:37:22 giờ máy (bước (b) đến (f)), gồm `request completed` (có hai dòng mức WARNING) và `Login`; không đọc được dòng của bước (a). Giới hạn: danh sách log hiện từng phần.
- **Lỗi:** chỉ có các lỗi mong đợi ở (b), (c), (d), (f) và lỗi quyền `42501` ở bước store.

## Đối chiếu với design

- Bước 7 của action đổi mã (thử lại bước 5 đến 7 đúng một lần khi `verifyOtp` lỗi) là cần: (b) cho thấy token chưa dùng bị lượt `generateLink` sau thay; (c) cho thấy các lượt chạy chồng nhau có thể làm một lượt lỗi.
- Mục Rủi ro "Token đăng nhập ngắn hạn" ước lượng mã OTP 6 chữ số. Staging đặt độ dài 8 chữ số. Câu này cập nhật theo số đo.
- Mục Rủi ro "Giới hạn tần suất verify của Auth": cấu hình đo được là 30 lượt mỗi 5 phút cho mỗi IP. Mọi lượt ghép đi qua Edge Function, nên nếu Auth đếm theo IP của Edge thì cả hệ thống có khoảng 30 lượt ghép mỗi 5 phút, chưa tính lượt thử lại. Đổi cấu hình Auth là việc riêng của Linh, ngoài change này.
- Việc khóa secret qua REST không đọc được `public.stores` không ảnh hưởng design: Edge Function đọc dữ liệu quán qua RPC `pairing_redeem_code`, không đọc bảng trực tiếp.

## Thay đổi phụ trên staging

- Supabase tự lưu câu SQL AI chạy thành truy vấn riêng "Untitled query" trong mục PRIVATE của SQL Editor. Truy vấn này không đổi dữ liệu. Tab SQL Editor còn mở trong Chrome của Linh vì trang hỏi xác nhận trước khi rời.
- Trong lúc đọc Dashboard trước khi chạy, AI bấm nhầm nút "New table" trong Table Editor. AI bấm Cancel rồi "Discard changes", không bảng nào được tạo.
