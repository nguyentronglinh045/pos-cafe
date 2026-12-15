# Spike magic link cho ghép điện thoại bằng mã QR (QRP-T01)

Script `qr-pairing-spike.mjs` thử cách cấp phiên bằng magic link trên **staging**, theo ca TC-QRP-25 của change `add-qr-device-pairing`. Khóa `service_role` và khóa anon của staging chỉ do Linh nhập vào ô nhập ẩn của script. Theo DEC-QRP-20, AI có thể gõ lệnh chạy script trong một tab Terminal, chụp ảnh và chạy câu SQL chỉ đọc; Linh nhập khóa. Không dán khóa hay token vào chat, file, commit hay biên bản.

Script không in khóa, access token, refresh token, `hashed_token`, mã OTP, `action_link` hay email. Nó chỉ in độ dài và bộ ký tự của các giá trị đó, các claim cần kiểm và mã lỗi. Riêng `session_id` của phiên ở bước (a) và id tài khoản quán được in ra để chạy truy vấn chỉ đọc bên dưới; hai giá trị này là định danh, không dùng để đăng nhập được.

## Chạy bằng một lệnh

Mở PowerShell ở thư mục gốc repo (đã `npm ci`) và chạy:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\qr-pairing-spike.ps1
```

Script `qr-pairing-spike.ps1`:
- tạo thư mục `artifacts\qr-spike\` (thư mục `artifacts/` không vào Git) để Linh lưu ảnh chụp và để script lưu báo cáo;
- nhắc chụp ảnh 1 nếu thư mục chưa có `1-url-truoc.*` (ảnh lưu dạng `.png` hay `.jpg` đều được);
- hỏi địa chỉ staging, khóa anon và khóa `service_role` (hai khóa nhập ẩn), số quán thử, rồi hỏi gõ `quan-thu-<số quán>` để xác nhận đây là quán thử;
- nếu có file `artifacts\qr-spike\cau-hinh.json` dạng `{"supabaseUrl": "https://<mã project>.supabase.co", "storeNo": <số quán>}`, lấy địa chỉ và số quán từ file đó, chỉ hỏi hai khóa và một lần nhấn Enter để xác nhận quán thử. File này không chứa khóa và không vào Git;
- chạy `qr-pairing-spike.mjs` và ghi mọi dòng in ra vào `artifacts\qr-spike\bao-cao-<thời điểm>.txt`;
- xóa khóa khỏi biến môi trường ở khối `finally`, kể cả khi script lỗi. Lệnh trên chạy trong một tiến trình PowerShell con, nên khóa không còn trong terminal sau khi xong.

Script dừng một lần sau bước (a) và in sẵn một câu SQL đã điền `session_id` và id tài khoản quán. Linh dán câu đó vào SQL Editor của staging, bấm Run, chụp dòng kết quả, rồi nhấn Enter để chạy tiếp.

Chạy trực tiếp `node scripts/qr-pairing-spike.mjs` vẫn được, với các biến môi trường `QRP_SPIKE_SUPABASE_URL`, `QRP_SPIKE_ANON_KEY`, `QRP_SPIKE_SERVICE_ROLE_KEY`, `QRP_SPIKE_STORE_NO`, `QRP_SPIKE_CONFIRM_TEST_STORE`. Thêm `--report <file>` để ghi báo cáo ra file, `--no-pause` để không dừng sau bước (a).

## Ảnh chụp tay trên Supabase Dashboard của staging

Lưu vào `artifacts\qr-spike\`. Ảnh có địa chỉ staging nên không đưa vào repo; biên bản chỉ ghi kết luận đọc từ ảnh.

| Tên file | Lúc chụp | Trang | Cần thấy |
|---|---|---|---|
| `1-url-truoc.png` | Trước khi chạy | Authentication → URL Configuration | Site URL và Redirect URLs |
| `2-url-sau.png` | Sau khi chạy xong | Authentication → URL Configuration | Như ảnh 1 |
| `3-otp.png` | Lúc nào cũng được | Authentication → Sign In / Providers → Email | Email OTP Expiration |
| `4-rate-limit.png` | Lúc nào cũng được | Authentication → Rate Limits | Giới hạn token verifications |
| `5-sql.png` | Lúc script dừng sau bước (a) | SQL Editor | Dòng kết quả của câu SQL script in ra |

Chọn một quán thử trên staging có email chủ gắn thẻ `+`. Không dùng quán thật.

## Các bước script chạy

| Bước | Việc | Mong đợi |
|---|---|---|
| store | Đọc dòng `public.stores` của quán thử bằng khóa `service_role` qua REST | Đọc được. Không đọc được thì các so sánh với id quán ghi `null` |
| (a) | `generateLink({ type: "magiclink" })`, rồi `verifyOtp({ token_hash, type })` trên client không lưu phiên. Lỗi thì thử lại với `type: "email"` bằng link mới. Dùng cặp token nhận được để `setSession` trên client khác, gọi `permission_get_store_session`, rồi `refreshSession` | Có phiên, `user.id` là tài khoản quán, `verification_type` là `magiclink`, access token có claim `session_id`, đọc được phiên quán đúng số quán, làm mới được |
| (b) | Hai lần `generateLink` liên tiếp, rồi `verifyOtp` bằng token lần 1 và lần 2 | Ghi token nào dùng được |
| (c) | Ba lượt `generateLink` rồi `verifyOtp` chạy chồng nhau trong 1 giây | Ghi lượt nào dùng được |
| (d) | Dùng lại `hashed_token` đã verify ở (a) | Bị từ chối |
| (f) | Tạo P1 và P2, `admin.signOut(access token của P1, "local")`, rồi làm mới P1 và P2 | P1 không làm mới được, P2 làm mới được |
| (e) | Cuối script, `admin.signOut(..., "local")` cho mọi phiên đã cấp | `failed` rỗng |

Script không gửi email: `generateLink` của Admin API chỉ trả link. Linh kiểm hộp thư của quán thử sau khi chạy để xác nhận không có email.

## Câu SQL chỉ đọc

Script in câu này với hai giá trị thật thay cho `<session_id>` và `<user_id>`:

```sql
select
  (select count(*) from auth.sessions where id = '<session_id>'::uuid and user_id = '<user_id>'::uuid) as phien,
  r.rolname,
  r.rolbypassrls,
  has_schema_privilege(r.rolname, 'auth', 'usage') as auth_usage,
  has_table_privilege(r.rolname, 'auth.sessions', 'select') as sessions_select,
  (select c.relrowsecurity from pg_class c where c.oid = 'auth.sessions'::regclass) as sessions_rls
from pg_proc p
join pg_roles r on r.oid = p.proowner
where p.oid = 'public.permission_get_store_session()'::regprocedure;
```

Mong đợi một dòng: `phien = 1`, `auth_usage` và `sessions_select` là `true`, và `sessions_rls` là `false` hoặc `rolbypassrls` là `true`. Cột `phien` kiểm phiên ở bước (a) có trong `auth.sessions`; các cột còn lại kiểm quyền của vai trò chủ sở hữu hàm `permission_get_store_session`.

## Báo lại cho AI

Báo AI "xong". AI tự đọc báo cáo và năm ảnh trong `artifacts\qr-spike\`. Linh chỉ cần nói thêm hộp thư quán thử có nhận email nào từ lượt chạy hay không. Báo cáo không có khóa hay token; Linh vẫn có thể mở xem trước.

Nếu bước (a) không có phiên, hoặc phiên không đọc được quán, script ghi `stop`. Khi đó dừng QRP-T05, QRP-T06 và hỏi Linh theo Q-QRP-01 kèm kết quả.

## Kiểm script

`node --test scripts/qr-pairing-spike.test.mjs` chạy script với client giả, kiểm script không in giá trị bí mật nào và thu hồi mọi phiên đã cấp. Test này không gọi mạng.
