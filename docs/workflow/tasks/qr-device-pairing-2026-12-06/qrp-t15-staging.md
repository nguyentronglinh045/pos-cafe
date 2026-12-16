# Biên bản QRP-T15 trên staging

Change `add-qr-device-pairing`, task QRP-T15. Biên bản ghi từng bước ghi lên staging theo thứ tự. Không ghi Store Key, mã ghép, PIN, token hay khóa.

## Bước 1: áp `store-pairing-code.sql`

- **Ngày:** 16/12/2026.
- **Đồng ý của Linh:** AI hỏi "Cho mình áp store-pairing-code.sql lên staging qua SQL Editor trong Chrome?". Linh trả lời "đồng ý nhưng hãy cẩn thận code. cần rà soát cẩn thận tránh sai sót".
- **Nguồn:** `supabase/candidate/store-pairing-code.sql` ở commit `main` `a7844fe` (merge [PR #89](https://github.com/nguyentronglinh045/pos-cafe/pull/89)), blob `bfe20633be036929797c35a6bfa0d15378a6e42d`, 167 dòng. POS light CI dạng push trên `a7844fe` đạt (lần chạy 49715379516).
- **Nơi áp:** project staging `pos-cafe-permission-staging`, PostgreSQL 17.11, SQL Editor của Supabase Dashboard qua Claude in Chrome, vai trò `postgres`. AI chạy.

### Rà trước khi áp

1. **AI đọc toàn bộ file.** File chỉ có `create`, không có `create or replace`, `alter` hay `drop` trên đối tượng có sẵn; nằm trong một giao dịch `begin`/`commit`.
2. **Kiểm tiền đề trên staging, chỉ đọc**, tất cả đạt:
   - Hai bảng và năm hàm mới chưa có.
   - Có `private.store_key_rotations` với cột `status` và ràng buộc có `'pending'`.
   - `public.stores` có `key_generation` (bigint), `store_no`, `status` (`private.store_status`).
   - `public.employees` có ràng buộc unique `(store_id, id)`, không deferrable.
   - Có đủ các hàm phụ thuộc với đúng chữ ký: `private.write_clock()` (thân `select clock_timestamp()`), `private.permission_current_employee(boolean)` (gọi `owner_session_for_seed`, lỗi dùng `P0401`), `private.configured_employee_permissions(text,jsonb)`, `private.permission_failure(text,text)`, `private.owner_error(text,timestamptz)`, `extensions.gen_random_bytes`, `extensions.digest`, `auth.sessions`.
   - `postgres` có quyền REFERENCES trên `stores`, `employees`, SELECT trên `auth.sessions`, EXECUTE trên `auth.uid()` và hai hàm `extensions`.
   - Event trigger `pgrst_ddl_watch` và `pgrst_drop_watch` đang bật, nên PostgREST tự nạp lại schema khi commit.
   - Không có default ACL toàn cục cấp cho vai trò API. Default ACL của schema `public` cấp hàm mới cho `anon`, `authenticated`, `service_role`; file đã `revoke` tường minh.
   - Gate hợp đồng quyền đang ở chế độ strict; client đã gửi header hợp đồng cho mọi lời gọi `/rest/v1/`.
   - Ngay trước khi áp: không phiên nào giữ khóa trên `stores` hay `employees`, không giao dịch nào mở quá 1 phút.
3. **AI review độc lập:** một subagent reviewer đọc file, repo và kết quả kiểm, kết luận `SAFE TO APPLY`, bảy ghi chú không chặn. Xem [báo cáo](review-sql-qrp-t15.md).

| Ghi chú | Nội dung | Xử lý |
|---|---|---|
| B-01 | Khóa ngoại lấy khóa SHARE ROW EXCLUSIVE ngắn trên `stores`, `employees`; file không đặt `lock_timeout` | Kiểm không có phiên giữ khóa ngay trước khi áp; dán thêm `set lock_timeout = '5s';` trước file trong editor (không đổi file) |
| B-02 | Quyền phụ thuộc thứ tự create/revoke và default ACL | Hậu kiểm: quyền đúng như thiết kế |
| B-03 | PostgREST nạp lại schema | Event trigger lo; không chạy thêm `notify` |
| B-04 | PG16 (CI) khác PG17 (staging) | Không thấy khác biệt ảnh hưởng; hậu kiểm gọi thử hai hàm thuần |
| B-05 | Còn vài phép kiểm phụ thuộc nên chạy | Đã chạy, đạt (mục 2 ở trên) |
| B-06 | Hook pre-request và các bước kiểm có liệt kê hàm | Không gãy; không sửa |
| B-07 | Comment trong file và README ghi "ba hàm", thực tế năm hàm (ba RPC, hai hàm phụ) | design.md sửa ngay; comment SQL và README sửa ở PR code sau, vì file SQL đã áp đúng blob đã review |

### Áp

- Nội dung dán vào editor là `set lock_timeout = '5s';` cộng file nguyên vẹn. AI so SHA-256 phần file trong editor với file trên `main` ngay trong trình duyệt: khớp.
- Supabase hiện cảnh báo "destructive operations" do chuỗi `delete from` trong thân hàm và lệnh `revoke`; reviewer đã dự kiến ở B-01. AI xác nhận chạy.
- Kết quả: `Success. No rows returned`.

### Hậu kiểm, chỉ đọc

Truy vấn theo B-07 của báo cáo review, 64 dòng, AI so với giá trị mong đợi ngay trong trình duyệt; không dòng nào lệch:
- Năm hàm có, chủ sở hữu `postgres`, `search_path=pg_catalog`; ba hàm `public` là security definer.
- MD5 thân năm hàm khớp với thân hàm trong file trên `main`.
- Quyền EXECUTE: chỉ `authenticated` với `permission_issue_pairing_code`; chỉ `service_role` với `pairing_redeem_code` và `pairing_confirm_session`; hai hàm `private` không cấp cho ai ngoài chủ sở hữu.
- Hai bảng có, bật RLS, 0 policy, 0 dòng, không cấp quyền cho ai ngoài chủ sở hữu; không vai trò API nào có quyền nào trên bảng. Sequence của `store_pairing_attempts` cũng không cấp cho ai.
- Hai khóa ngoại `ON DELETE CASCADE` tới `stores(id)` và `employees(store_id, id)`.
- Hàm thuần: `pairing_epoch_ms('2026-12-16 00:00:00+00')` = 1797379200000; `pairing_source_net` cho IPv4, IPv4 ánh xạ trong IPv6 và IPv6 ra `/32`, `/32`, `/64` đúng mong đợi.

### Hoàn tác

Tắt cờ Edge trước, rồi chạy lúc vắng request (script ở cuối [báo cáo review](review-sql-qrp-t15.md)): `drop function` năm hàm, `drop table` hai bảng, không `cascade`, có `lock_timeout`, sau đó `notify pgrst, 'reload schema'`.

### Giới hạn

- Chưa gọi thử RPC qua PostgREST hay Edge Function; bước 2 (triển khai Edge với cờ QR tắt) và bước kiểm endpoint sẽ kiểm.
- CI chạy file này trên PostgreSQL 16.15; trên staging 17.11 chỉ kiểm bằng hậu kiểm ở trên.
- Supabase tự lưu truy vấn của tab SQL Editor vào mục PRIVATE ("Untitled query"). Các truy vấn không chứa khóa hay token.

## Bước tiếp theo

2. Triển khai Edge Function `owner-provisioning` từ `a7844fe` với `POS_CAFE_QR_PAIRING_ENABLED` chưa đặt, rồi kiểm các endpoint cũ. Hỏi Linh trước.
3. Bật cờ Edge. 4. Tạo Preview. 5. Chạy các ca TC-QRP-04, 09 (a), (d), 19, 21.
