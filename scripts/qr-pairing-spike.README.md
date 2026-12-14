# Spike magic link cho ghép điện thoại bằng mã QR (QRP-T01)

Script `qr-pairing-spike.mjs` thử cách cấp phiên bằng magic link trên **staging**, theo ca TC-QRP-25 của change `add-qr-device-pairing`. Chỉ Linh chạy script này, trong terminal của Linh, với khóa `service_role` của staging. Không dán khóa hay token vào chat, file, commit hay biên bản.

Script không in khóa, access token, refresh token, `hashed_token`, mã OTP, `action_link` hay email. Nó chỉ in độ dài và bộ ký tự của các giá trị đó, các claim cần kiểm và mã lỗi. Riêng `session_id` của phiên ở bước (a) và id tài khoản quán được in ra để chạy truy vấn chỉ đọc bên dưới; hai giá trị này là định danh, không dùng để đăng nhập được.

## Trước khi chạy

1. Chọn một quán thử trên staging có email chủ gắn thẻ `+`. Không dùng quán thật.
2. Chụp cấu hình **Site URL** và **Redirect URLs** ở Supabase Dashboard → Authentication → URL Configuration.
3. Ghi lại từ Dashboard → Authentication:
   - hạn OTP của email (Email OTP Expiration);
   - giới hạn tần suất verify (Rate Limits, mục token verifications).

## Chạy

Mở PowerShell ở thư mục gốc repo (đã `npm ci`). Nhập khóa bằng ô ẩn để khóa không nằm trong lịch sử lệnh:

```powershell
$env:QRP_SPIKE_SUPABASE_URL = "https://<project-ref staging>.supabase.co"
$env:QRP_SPIKE_ANON_KEY = Read-Host "Khóa publishable/anon của staging"
$s = Read-Host "Khóa service_role của staging" -AsSecureString
$env:QRP_SPIKE_SERVICE_ROLE_KEY = [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($s))
$env:QRP_SPIKE_STORE_NO = "<số quán thử>"
$env:QRP_SPIKE_CONFIRM_TEST_STORE = "quan-thu-<số quán thử>"
node scripts/qr-pairing-spike.mjs
```

Script dừng một lần sau bước (a) để Linh chạy truy vấn `auth.sessions` bên dưới, rồi nhấn Enter để chạy tiếp. Thêm `--no-pause` nếu không muốn dừng.

Sau khi chạy xong, xóa khóa khỏi phiên terminal:

```powershell
Remove-Item Env:QRP_SPIKE_SERVICE_ROLE_KEY, Env:QRP_SPIKE_ANON_KEY; Remove-Variable s
```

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

## Truy vấn chỉ đọc trong SQL Editor của staging

Chạy lúc script dừng sau bước (a), thay hai giá trị script in ra:

```sql
select count(*) as phien
from auth.sessions
where id = '<session_id script in ra>'::uuid
  and user_id = '<user_id script in ra>'::uuid;
```

Mong đợi `phien = 1`.

Quyền của vai trò chủ sở hữu các hàm `security definer` đối với `auth.sessions`:

```sql
select r.rolname,
       r.rolbypassrls,
       has_schema_privilege(r.rolname, 'auth', 'usage') as auth_usage,
       has_table_privilege(r.rolname, 'auth.sessions', 'select') as sessions_select,
       (select c.relrowsecurity from pg_class c where c.oid = 'auth.sessions'::regclass) as sessions_rls
from pg_proc p
join pg_roles r on r.oid = p.proowner
where p.oid = 'public.permission_get_store_session()'::regprocedure;
```

Mong đợi `auth_usage` và `sessions_select` là `true`, và `sessions_rls` là `false` hoặc `rolbypassrls` là `true`.

## Gửi lại cho AI

- Lệnh đã chạy (không có giá trị khóa).
- Toàn bộ dòng `BƯỚC ...` và dòng `BÁO CÁO ...` script in ra. Các dòng này không có token; Linh vẫn đọc lại trước khi gửi.
- Kết quả hai truy vấn SQL.
- Hạn OTP và cấu hình giới hạn verify đọc trên Dashboard.
- Hai ảnh chụp Site URL và Redirect URLs, trước và sau khi chạy.
- Xác nhận hộp thư quán thử không nhận email nào từ lượt chạy.

Nếu bước (a) không có phiên, hoặc phiên không đọc được quán, script ghi `stop`. Khi đó dừng QRP-T05, QRP-T06 và hỏi Linh theo Q-QRP-01 kèm kết quả.

## Kiểm script

`node --test scripts/qr-pairing-spike.test.mjs` chạy script với client giả, kiểm script không in giá trị bí mật nào và thu hồi mọi phiên đã cấp. Test này không gọi mạng.
