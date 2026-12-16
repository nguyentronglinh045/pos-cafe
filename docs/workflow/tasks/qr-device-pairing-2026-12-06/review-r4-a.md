# Review QRP-REV-A — add-qr-device-pairing / vòng spec 4

Lưu nguyên văn báo cáo của subagent reviewer ngày 06/12/2026. AI điều phối chỉ khôi phục các ký tự bị mã hóa khi chuyển (`&amp;`) và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

- **Vai trò:** subagent không tham gia tạo nội dung đang review.
- **Phạm vi và tiêu chí được giao:**
  - Phạm vi giữ như các vòng trước: nghiệp vụ, toàn vẹn dữ liệu, nhất quán giữa các artifact, và các khẳng định về code.
  - Việc của vòng này:
    - kiểm phần thay đổi từ vòng 3 sang vòng 4: B-21 (bước 3 kiểm `session_id` còn trong `auth.sessions`, kèm phương án dự phòng), B-22, B-23, và cách xử lý A-28, A-29, A-30;
    - kiểm `review-r3-a.md` có đúng nguyên văn không;
    - đối chiếu lại nguồn của DEC-QRP-07 mục 1.
  - Quy ước chặn: lỗi đúng sai, mâu thuẫn giữa các artifact, lệch yêu cầu của chủ dự án và khẳng định sai về code đều chặn. Cải tiến thuần túy không chặn.

**Candidate đã kiểm**
- Repo docs `D:/Workspace/pos-cafe-de-tai-docs-local`, HEAD `971a1caf42005684b277c6e719ddfa9ee29b6904`. Các file candidate chưa commit.
- Code `D:/Workspace/pos-cafe/.claude/worktrees/store-key-qr-login-35294f`, HEAD `29852a5ee910795e1203d6bbbf9c98214fa4d918`, worktree sạch.
- Manifest SHA-256 dưới đây đo lại lúc kết thúc, 06/12/2026 19:57:42, bằng `sha256sum -c` từ gốc repo docs. Cả 14 file đều OK.

| SHA-256 | File |
|---|---|
| `fb81ca97ec66997b6c0ce89e6ac02b1f2153feabfaed90a6fbf180583f26c446` | `docs/workflow/tasks/qr-device-pairing-2026-12-06.md` |
| `5f21d47db712e9de984c9cc43c8fbc11c1a9273c61414f3f55a2f63be8037037` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r1-a.md` |
| `605056133f3724c84152f70de7cea7ffa98bb5cd9c1b01ad8633f1040964dbae` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r1-b.md` |
| `1886910735dddae087115508ab049818dc1b848f2a03ff2fb30c16f83968b026` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r2-a.md` |
| `b14c6ce31fb3e8c93f26fb328d5d1234b61d6bdf65755b967bbf3acc5afe4361` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r2-b.md` |
| `d567ac026c96b2acb33889ac6fc4386207787b90846013abe6c627aeadf3cdd9` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r3-a.md` |
| `4c84cdbb60aac1691b28f904ee898246688ee4a2a2b65a35b0bc5c9250b14ab3` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r3-b.md` |
| `cc0c893c102ef4a3c10d502d8f49a6394f24b5a0064aa88fd0925d253f432761` | `openspec/changes/add-qr-device-pairing/design.md` |
| `f24c52a2520448be0515795664f9c0ec359c8c08f91b40f304892a2b0edbc863` | `openspec/changes/add-qr-device-pairing/proposal.md` |
| `3628d958292c70737ceacf1d30487f118b04968f3243d88f51ce62a17b28d316` | `openspec/changes/add-qr-device-pairing/tasks.md` |
| `38e3d10d2aa919d455b6cd658a9520e4e29df46b30b83359124315849724a474` | `openspec/changes/add-qr-device-pairing/testplan.md` |
| `da298b3cdd09091cdf1924058d1ca1c15a42aab493c06b56af828deceddb4d35` | `openspec/changes/add-qr-device-pairing/traceability.md` |
| `c475f35ba1b0b17c6c4d855fe43d145aa8946d7205b79779ee9beeef8ded2f02` | `openspec/changes/add-qr-device-pairing/usecases.md` |
| `78b69e8d3c330c469c96adc6d30eaac9bba5b6d3a30ec3380690e0d94500c37a` | `openspec/changes/add-qr-device-pairing/specs/store-onboarding/spec.md` |

**Nguồn tự đọc**
- Diff đầy đủ giữa snapshot `qrp-r3` và `qrp-r4` của 7 file change và của hồ sơ task, gồm mục "Finding vòng 3".
- `review-r3-b.md`: B-18, B-19, B-21, B-22, B-23 và verdict.
- Hồ sơ T08 `docs/workflow/tasks/g01-g10-t08-session-review-2026-11-24.md`, đọc bằng `git show HEAD:` vì repo docs dùng sparse checkout. Các dòng 40, 63, 67, 81–110.
- Transcript phiên chính, dòng 372: phần AI trình bày sau lượt 4.
- Code ở commit 29852a5:
  - `supabase/functions/owner-provisioning/rotation.ts` dòng 70–80;
  - `supabase/functions/owner-provisioning/index.ts` dòng 55–62;
  - `tests/contracts/t08-auth-order.ci.mjs` dòng 72–82;
  - `tests/contracts/ownerProvisioning.setup.local.mjs` dòng 28–38;
  - `supabase/candidate/owner-store-key-rotation.sql` dòng 52–61, 228, 274–295, 338.

**Kiểm tra tự thực hiện**
1. **Hash.**
   - `sha256sum -c` với manifest 14 file cho kết quả OK, cả lúc bắt đầu và lúc kết thúc.
   - Snapshot `qrp-r4` giống từng byte với 10 file hiện tại (`cmp`).
   - Snapshot `qrp-r3` khớp hash vòng 3.
2. **Nguyên văn `review-r3-a.md`.**
   - Tôi trích báo cáo vòng 3 từ transcript subagent của chính mình, rồi so `diff` với file đã lưu.
   - File đã lưu chỉ thêm dòng ghi chú lưu trữ ở dòng 3, một dòng trống, và ký tự xuống dòng ở cuối file.
   - Bản thô `rev-r3-a.raw.md` khác bản gốc ở đúng ba chỗ bị mã hóa thành `&lt;`, `&amp;lt;`, `&amp;gt;` (dòng 62, 102, 119). File đã lưu đã khôi phục cả ba, đúng như ghi chú khai.
3. **Nguồn của DEC-QRP-07 mục 1.**
   - Tôi tự đọc transcript phiên chính, dòng 372 (06/12/2026 05:07:31Z). Văn bản ở đó trùng với đoạn điều phối viên trích.
   - Câu "Domain này được gán lúc build bản phát hành…" ở proposal.md dòng 117 trùng nguyên văn.
   - Câu "Bản thử và máy local dùng domain đang mở" chỉ bỏ chữ "thì".
   - Câu "Lý do: trình duyệt lưu trạng thái ghép riêng cho từng domain" là bản rút gọn đúng ý của đoạn "Việc này quan trọng vì…".
   - Điểm "Chưa kiểm" của vòng 3 vì vậy đã đóng.
4. **Khẳng định về code của B-21.**
   - Pha `dispatch` gọi `changePassword` (rotation.ts dòng 76), hàm này gọi `auth.admin.updateUserById(storeId, { password })` (index.ts dòng 59).
   - Test hợp đồng kiểm `typeof data.session_id === "string"` (t08-auth-order.ci.mjs dòng 78).
   - Harness hiện chỉ dựng `auth.users` (ownerProvisioning.setup.local.mjs dòng 34–35).
   - `resolved_at` được ghi khi dispatch chuyển sang `confirmed` (rotation.sql dòng 279; ràng buộc ở dòng 57).
   - Không có SQL nào trong `supabase/` đọc `auth.sessions`. Chỉ có hai script kiểm đếm dòng (`scripts/permission-pin-*-preservation.mjs`). Vì vậy quyền đọc của hàm `security definer` đúng là còn phải xác nhận ở QRP-T01.
5. **Khẳng định về bằng chứng của B-21.**
   - Hồ sơ T08 dòng 108 ghi: trên `v2.198.0`, đổi mật khẩu và xóa toàn bộ phiên chạy cùng giao dịch.
   - Dòng 100 ghi: refresh của hai phiên cũ trả `refresh_token_not_found`.
   - Dòng 104 ghi "0 dòng `auth.sessions` cho #0033". Xem A-32 về thời điểm của quan sát này.
6. **Tính tay các ca TC-QRP-09 (c1)–(c5) theo bước 3 mới.**
   - P1 đã bị xóa, nên (c1) và (c2) trả `AUTH_REQUIRED`.
   - P2 còn, nên (c3) thành công.
   - (c4) thiếu `session_id`, nên `AUTH_REQUIRED`.
   - (c5) có `session_id` của quán B nhưng `user_id` ≠ `auth.uid()` của quán A, nên `AUTH_REQUIRED`.
   - Cả năm khớp design.md dòng 79.
7. **Validate.** `openspec validate add-qr-device-pairing --strict` trả "Change 'add-qr-device-pairing' is valid".
8. **Truy vết.** `trace_check.py` chạy trong scratchpad, file kết quả cũng ghi vào scratchpad. Kết quả OK, 0 chỗ lệch.
9. **Git.**
   - Repo docs có thêm file untracked `trace_out.txt` ở gốc repo, nội dung "OK", mtime 19:52:32.
   - File này không do tôi tạo. Lần chạy duy nhất của tôi trước vòng này (15:24) ghi vào scratchpad, và `git status` lúc 15:26 chưa có file này.
   - File nằm ngoài manifest. Tôi không xóa hay sửa.

**Chưa kiểm**
- Chưa chạy code hay test nào, vì chưa có hiện thực.
- Chưa kiểm trên staging: claim `session_id` của token cấp qua magic link, và quyền `select` trên `auth.sessions`. Cả hai chờ QRP-T01.
- Không đọc mã nguồn Supabase Auth `v2.198.0`. Tôi dựa vào hồ sơ T08 dòng 108.
- Mức đủ về bảo mật của B-21, B-22 và B-23 do reviewer B kết luận.
- `docs/workflow/tasks/README.md` đang sửa nhưng nằm ngoài manifest, tôi không review.

**Ghi nhận về vòng 3.** Khi đóng A-17 ở vòng 3, tôi đã nhận cách neo vào `applied_at` mà không xét trường hợp người tấn công tự chọn lúc làm mới token. B-21 của reviewer B đúng, và đó là chỗ tôi bỏ sót.

**Bảng finding**

| Finding | Chặn / không chặn và lý do | Vị trí + bằng chứng | Tác động | Cách kiểm lại | Trạng thái |
|---|---|---|---|---|---|
| B-21 (phần thuộc phạm vi A) | Của B | spec.md dòng 9–12; design.md dòng 24, 79–89, 144–145, 299; usecases.md dòng 42; proposal.md dòng 171; testplan.md dòng 133–138, 147–148, 442–443; tasks.md dòng 30, 43, 67; traceability.md dòng 21. Mọi artifact cùng một quy tắc: thiếu `session_id`, hoặc không có dòng `auth.sessions` khớp `id` và `user_id`, thì `AUTH_REQUIRED`. Khẳng định về code và bằng chứng khớp nguồn (kiểm tra 4, 5). Phương án dự phòng neo vào `resolved_at` của dispatch `confirmed` mới nhất, có điều kiện kích hoạt rõ (QRP-T01) và yêu cầu chạy lại review | Đóng được lỗ token làm mới ngay trước lúc đổi mật khẩu. Máy vừa ghép lại không bị chặn nhầm. Hết phụ thuộc vào lệch đồng hồ | Đọc lại các vị trí đã nêu | Nhất quán về nghiệp vụ. Bản sửa sinh A-31 |
| **A-31** Lượt đổi key `pending` sau pha `dispatch` trả `AUTH_REQUIRED`, trái R1 và TC-09 (b) | **Chặn.** Mâu thuẫn giữa spec, design và ca kiểm, do chính bản sửa B-21 gây ra | spec.md dòng 12: "Khi quán có lượt đổi key đang chạy, server SHALL báo `PAIRING_ROTATION_PENDING`". design.md dòng 79 (bước 3, kiểm phiên) đứng trước dòng 90 (bước 4, `pending`). Đổi mật khẩu ở `dispatch` xóa mọi phiên (design.md dòng 81; T08 dòng 108), mà lượt đổi vẫn `pending` tới khi publish (rotation.sql dòng 228, 356). Vậy sau `dispatch`, mọi máy có phiên từ trước đều dừng ở bước 3 và nhận `AUTH_REQUIRED`. Bước 4 chỉ còn với tới được ở khoảng trước `dispatch`, hoặc với phiên sinh trong khe ở design.md dòng 300. TC-09 (b) đặt trạng thái "đã qua pha `dispatch`, chưa `applied`" (testplan.md dòng 132) mà vẫn mong `PAIRING_ROTATION_PENDING` (dòng 146). Trong khi đó TC-09 (c) lại mô hình hóa việc đổi mật khẩu là xóa phiên (dòng 133). Ở vòng 3 bước 3 neo vào lượt `applied` trước đó, nên máy cũ đi qua và nhận `PENDING`; hành vi này đổi theo bản sửa | (1) Chỗ R1 yêu cầu `PENDING`, design lại cho ra `AUTH_REQUIRED`. (2) Muốn TC-09 (b) đạt, harness phải giữ phiên người gọi, tức kiểm một trạng thái không xảy ra thật; trạng thái thật thì không có ca nào kiểm. (3) Khi lượt đổi kẹt sau `dispatch` tới lúc người vận hành xử lý (design.md dòng 301; limitations.md dòng 32), người dùng thấy "Vui lòng ghép lại" và hướng dẫn mới ở A-30 (gỡ ghép rồi ghép bằng key mới hoặc mã QR). Nhưng lúc đó key mới chưa phát hành, key cũ đã hỏng, và không máy nào tạo được mã. Đây đúng là kiểu câu báo sai hướng mà A-24 đã sửa | **Khuyến nghị:** đưa kiểm `pending` lên trước kiểm phiên (bước 4 lên trước bước 3). Thứ tự này không làm yếu B-21: đang `pending` thì không cấp mã; sang `applied` thì bước kiểm phiên chặn phiên cũ. Sửa thêm TC-09 (b): phiên của người gọi đã bị xóa, vẫn mong `PAIRING_ROTATION_PENDING`. **Cách khác:** giữ thứ tự, nhưng thu hẹp R1, design.md dòng 237 và 301, usecases.md dòng 44, proposal.md dòng 172 về "trước `dispatch`"; thêm ca `AUTH_REQUIRED` sau `dispatch`; sửa câu hướng dẫn ở A-30 cho trường hợp này | Mới, chặn |
| B-22 (phần nhất quán) | Của B | design.md dòng 32: JPEG duyệt segment, bỏ qua APPn; GIF lấy giá trị lớn hơn giữa khung logic và biên khung đầu; BMP nhận header 12 và 40 byte, lấy trị tuyệt đối chiều cao. TC-13 (l)–(o) ở testplan.md dòng 223–231; tasks.md dòng 59; traceability.md dòng 31. (m) là 48 triệu, (n) là 8000 × 6000 = 48 triệu, (o) là 400 triệu, đều trên 40 triệu nên kỳ vọng `UNREADABLE` và 0 lời gọi `createImageBitmap` là đúng. QRP-T11 vẫn nhận toàn bộ TC-13 ở mức giao diện | Ca kiểm khớp đặc tả | Như trên | Nhất quán |
| B-23 (phần nhất quán) | Của B | testplan.md dòng 24; TC-09 (d) ở dòng 140–142 và 149; tasks.md dòng 212 | Thống nhất với cách làm của QRP-T01 | Như trên | Nhất quán, trừ A-33 |
| A-28 Ranh giới 2048 ký tự | Không chặn ở vòng 3 | design.md dòng 32: kiểm độ dài trên chuỗi thô trước khi phân tích URL; link hợp lệ không có query. tasks.md dòng 57 bỏ ca 2048 và kiểm bằng spy. TC-13 (k) ở testplan.md dòng 222 và 231 | Quy tắc độ dài kiểm được riêng | Như trên | **Đã đóng** |
| A-29 Câu giả định lệch đồng hồ | Không chặn ở vòng 3 | Phương án chính không còn so mốc giờ (design.md dòng 81). Phương án dự phòng ghi rõ còn phụ thuộc lệch đồng hồ và có thể chặn nhầm trong cùng giây (dòng 87). Mục Rủi ro viết lại ở dòng 299 | Không còn giả định thiếu chính xác | Như trên | **Đã đóng** |
| A-30 Lối ghép lại thủ công | Không chặn ở vòng 3 | design.md dòng 260; usecases.md dòng 47. Dẫn PasscodeScreen.tsx dòng 91–99, 141–146, đúng với code | Câu "Vui lòng ghép lại" làm theo được, trừ trường hợp ở A-31 | Như trên | **Đã đóng.** Câu hướng dẫn cần chỉnh theo cách sửa A-31 |
| A-32 Câu dẫn bằng chứng 12.10 ghép hai quan sát khác thời điểm | **Không chặn.** Kết luận chính vẫn có căn cứ (T08 dòng 108 theo mã nguồn, dòng 100 theo staging), và TC-09 (d) kiểm lại trực tiếp | design.md dòng 81 viết "Phép kiểm 12.10 trên staging thấy refresh của phiên cũ trả `refresh_token_not_found` và không còn dòng `auth.sessions` của quán thử". Theo T08 dòng 104, "0 dòng `auth.sessions`" được đo ở bước hậu kiểm, sau khi đặt lại mật khẩu và logout cục bộ, không phải ngay sau lần đổi mật khẩu | Người đọc có thể hiểu 12.10 đã quan sát trực tiếp việc xóa dòng phiên. Bước 3 đặt toàn bộ an toàn lên việc xóa dòng này, nên câu dẫn cần chính xác | Sửa câu: việc xóa phiên theo mã nguồn `v2.198.0` (T08 dòng 108); staging thấy refresh bị từ chối (dòng 100); số 0 dòng là đo ở cuối phép kiểm (dòng 104). Có thể thêm vào TC-09 (d) một truy vấn chỉ đọc đếm dòng `auth.sessions` theo `session_id` của D1 | Mới, không chặn |
| A-33 Điều kiện dọn sau ca staging còn chữ "ghi lại Store Key mới" | **Không chặn.** Dòng 24 đã nêu đúng nơi giữ key | testplan.md dòng 28: "ghi lại Store Key mới nếu ca có đổi key". Dòng 24 của cùng mục: "Không ghi Store Key … vào biên bản, hồ sơ, commit hay chat. Linh giữ key mới … trong trình quản lý mật khẩu". B-23 đã chỉ đúng dòng này (review-r3-b.md dòng 85) | Người chạy có thể hiểu là chép key vào biên bản | Sửa thành "Linh lưu Store Key mới vào trình quản lý mật khẩu nếu ca có đổi key" | Mới, không chặn; mức đủ do B kết luận |

**Verdict: CHANGES_REQUESTED**

**Lý do verdict và giới hạn**
- **Lý do.**
  - Bản sửa B-21 nhất quán ở mọi artifact. Các khẳng định về code và bằng chứng đều có nguồn, và A-28, A-29, A-30 đã đóng.
  - Nhưng việc đổi bước 3 sinh một mâu thuẫn chặn mới, A-31: trong khoảng sau `dispatch` mà lượt đổi key vẫn `pending`, design cho `AUTH_REQUIRED`, trong khi spec R1 và TC-09 (b) yêu cầu `PAIRING_ROTATION_PENDING`. Hướng dẫn ghép lại ở A-30 cũng không làm được trong khoảng này.
  - Cách sửa khuyến nghị nhỏ: đổi thứ tự hai bước và sửa lại TC-09 (b).
  - A-32 và A-33 không chặn.
- **Giới hạn.**
  - Kết luận chỉ ở mức spec, trong phạm vi nghiệp vụ, toàn vẹn dữ liệu, nhất quán và khẳng định về code. Mức đủ về bảo mật của B-21, B-22 và B-23 do reviewer B kết luận.
  - Claim `session_id` trên token cấp qua magic link và quyền đọc `auth.sessions` chưa kiểm, chờ QRP-T01. Nếu phải dùng phương án dự phòng thì cần review lại phần này.
  - Q-QRP-02, Q-QRP-03 và DEC-QRP-11 vẫn chờ Linh chốt ở QRP-T00.
  - File `trace_out.txt` ở gốc repo docs không thuộc candidate và không do tôi tạo. Người điều phối nên kiểm nguồn gốc file và hỏi Linh trước khi dọn.
- **Hash đo lại lúc kết thúc:** 06/12/2026 19:57:42, cả 14 file khớp manifest ở trên.
