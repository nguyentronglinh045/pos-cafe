# Review QRP-REV-A — add-qr-device-pairing / vòng spec 5

Lưu nguyên văn báo cáo của subagent reviewer ngày 06/12/2026. AI điều phối chỉ khôi phục các ký tự bị mã hóa khi chuyển (`&amp;`) và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

- **Vai trò:** subagent không tham gia tạo nội dung đang review.
- **Phạm vi và tiêu chí được giao:**
  - Phạm vi giữ như các vòng trước: nghiệp vụ, toàn vẹn dữ liệu, nhất quán giữa các artifact, và các khẳng định về code.
  - Việc của vòng này:
    - kiểm A-31, A-32, A-33 đã đóng chưa;
    - kiểm phần thay đổi theo B-25, B-26 và ghi chú B-22, trong phạm vi nhất quán, khẳng định về code và truy vết;
    - kiểm `review-r4-a.md` có đúng nguyên văn không;
    - tìm mâu thuẫn mới do bản sửa gây ra.
  - Quy ước chặn: lỗi đúng sai, mâu thuẫn giữa các artifact, lệch yêu cầu của chủ dự án và khẳng định sai về code đều chặn. Cải tiến thuần túy không chặn.

**Candidate đã kiểm**
- Repo docs `D:/Workspace/pos-cafe-de-tai-docs-local`, HEAD `971a1caf42005684b277c6e719ddfa9ee29b6904`. Các file candidate chưa commit.
- Code `D:/Workspace/pos-cafe/.claude/worktrees/store-key-qr-login-35294f`, HEAD `29852a5ee910795e1203d6bbbf9c98214fa4d918`, worktree sạch.
- Manifest SHA-256 gồm 16 file, ở `C:/Users/nguye/AppData/Local/Temp/claude/s/992633370098/scratchpad/qrp-candidate-r5.sha256`. Tôi đo lại lúc kết thúc, 06/12/2026 20:11:37, bằng `sha256sum -c` từ gốc repo docs. Cả 16 file đều OK.

| SHA-256 | File |
|---|---|
| `00b6b3bbb15e4117b8747ee8ea1dff7e7b58089693c329643056be144b8ea16b` | `docs/workflow/tasks/qr-device-pairing-2026-12-06.md` |
| `5f21d47db712e9de984c9cc43c8fbc11c1a9273c61414f3f55a2f63be8037037` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r1-a.md` |
| `605056133f3724c84152f70de7cea7ffa98bb5cd9c1b01ad8633f1040964dbae` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r1-b.md` |
| `1886910735dddae087115508ab049818dc1b848f2a03ff2fb30c16f83968b026` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r2-a.md` |
| `b14c6ce31fb3e8c93f26fb328d5d1234b61d6bdf65755b967bbf3acc5afe4361` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r2-b.md` |
| `d567ac026c96b2acb33889ac6fc4386207787b90846013abe6c627aeadf3cdd9` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r3-a.md` |
| `4c84cdbb60aac1691b28f904ee898246688ee4a2a2b65a35b0bc5c9250b14ab3` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r3-b.md` |
| `64e7bd4ad8154d3014286a4efc51d089f429a5ef10a150bca0d4052e693a5f60` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r4-a.md` |
| `39fcc8cc38adaf028678452dec899c061bc9581ab793ceb443e446d040293828` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r4-b.md` |
| `9ac5abaf663b30643122dd60625ad0b09dbeba5ce626833beb5c64e1ffb42158` | `openspec/changes/add-qr-device-pairing/design.md` |
| `b992eec514c836a0a2779e0814a77418615e0b153cf864c81618e1aad9f2f3c3` | `openspec/changes/add-qr-device-pairing/proposal.md` |
| `2ba9b9f583f7122689413c334c91df1f663b1724b87e126883fd0d6e015e1873` | `openspec/changes/add-qr-device-pairing/tasks.md` |
| `e95eadd3831e39cd8e3e900baeef01ed328d030c43d7091d9f0090f32cdfb45d` | `openspec/changes/add-qr-device-pairing/testplan.md` |
| `eae63586872fe526dfcdaf04fdff80732f42c3fc7da622596b988a0d326198cc` | `openspec/changes/add-qr-device-pairing/traceability.md` |
| `723e295f912b769b9f34b5b27cfcfa1f80f2c9dd2a756b005b63eb268bd3a18f` | `openspec/changes/add-qr-device-pairing/usecases.md` |
| `a429cdfcad68e3474bd4e33079b7a438497f5531ca358eea1531d7a20089ba3b` | `openspec/changes/add-qr-device-pairing/specs/store-onboarding/spec.md` |

**Nguồn tự đọc**
- Diff đầy đủ giữa snapshot `qrp-r4` và `qrp-r5` của 7 file change và của hồ sơ task, gồm mục "Finding vòng 4" và các cột xác nhận của bảng vòng 3.
- `review-r4-b.md`: B-24, B-25, B-26 và verdict.
- Code ở commit 29852a5:
  - `supabase/candidate/owner-store-key-rotation.sql` dòng 326–362;
  - `supabase/functions/owner-provisioning/rotation.ts` dòng 44–80;
  - `supabase/functions/owner-provisioning/index.ts` dòng 40–90;
  - `supabase/candidate/permission-compatibility-prepare.sql` dòng 36–46;
  - `supabase/candidate/permission-identity.sql` dòng 523–525 và 547;
  - `supabase/candidate/owner-provisioning-suspension.sql` dòng 227–229;
  - `tests/contracts/ownerProvisioning.setup.local.mjs` dòng 34–41.

**Kiểm tra tự thực hiện**
1. **Hash.**
   - `sha256sum -c` với manifest 16 file cho kết quả OK, cả lúc bắt đầu và lúc kết thúc.
   - Snapshot `qrp-r5` khớp manifest.
   - Diff vòng 4 sang vòng 5 dùng snapshot `qrp-r4`, snapshot này đã khớp manifest vòng 4 ở vòng trước.
2. **Nguyên văn `review-r4-a.md`.**
   - Tôi trích báo cáo vòng 4 từ transcript subagent của chính mình, rồi so `diff` với file đã lưu.
   - File đã lưu chỉ thêm dòng ghi chú lưu trữ ở dòng 3, một dòng trống, và ký tự xuống dòng ở cuối file.
   - Bản thô `rev-r4-a.raw.md` khác bản gốc ở đúng một dòng bị mã hóa `&amp;` (dòng 54). File đã lưu đã khôi phục dòng này, đúng như ghi chú khai.
3. **Khẳng định về code của A-31.**
   - Pha `publish` (rotation.sql dòng 342–358) làm các việc sau trong cùng một nhánh `if r.status='pending' and r.run_phase='publish'`:
     - ghi `key_secret_encrypted` và `key_generation` mới cho quán;
     - xếp thư `rotation_store_key`;
     - chuyển lượt đổi sang `applied`.
   - Pha `finish` chỉ gọi RPC database (rotation.ts dòng 47–57), không thu hồi phiên.
   - Phiên tạm của bước `probe` tự đăng xuất `local` (index.ts dòng 85–88).
   - Khẳng định "key mới chỉ được lưu và gửi mail ở pha `publish`" là đúng.
4. **Khẳng định về code của B-26 và B-25.**
   - permission-compatibility-prepare.sql dòng 41–42 đọc `current_setting('request.jwt.claims', true)` và bắt lỗi khi chuỗi không phải JSON.
   - `git grep` không tìm thấy `auth.jwt()` trong `supabase/` và `tests/`.
   - Harness chỉ dựng `auth.uid()`, đọc `request.jwt.claim.sub` hoặc `request.jwt.claims` (dòng 36–38).
   - `public.permission_get_store_session` là hàm `security definer` (permission-identity.sql dòng 523–524; owner-provisioning-suspension.sql dòng 227–228), nên dùng được để lấy vai trò chủ sở hữu.
5. **Tính tay theo thứ tự bước mới.**
   - (b1): phiên đã xóa và lượt đổi đang `pending`. Bước 3 dừng trước, trả `PAIRING_ROTATION_PENDING`.
   - (b2): phiên còn, lượt đổi đang `pending`. Trả `PAIRING_ROTATION_PENDING`.
   - (c1)–(c6): không có lượt `pending`, nên đi tới bước 4.
     - (c1), (c2): P1 đã xóa, nên `AUTH_REQUIRED`.
     - (c3): P2 còn, nên thành công.
     - (c4): thiếu `session_id`, nên `AUTH_REQUIRED`.
     - (c5): `user_id` không khớp, nên `AUTH_REQUIRED`.
     - (c6): so bằng `id::text` nên không khớp dòng nào và không gây lỗi ép kiểu, trả `AUTH_REQUIRED`.
   - Cả hai nhóm khớp design.md dòng 79–82 và kỳ vọng ở testplan.md dòng 151–153.
6. **Tham chiếu bước.** Không còn chỗ nào gọi bước kiểm phiên là "bước 3": design.md dòng 147 và 301, tasks.md dòng 44 đều đã ghi bước 4.
7. **Validate.** `openspec validate add-qr-device-pairing --strict` trả "Change 'add-qr-device-pairing' is valid".
8. **Truy vết.** `trace_check.py` chạy trong scratchpad, file kết quả cũng ghi vào scratchpad. Kết quả OK, 0 chỗ lệch.
9. **Git.** Ngoài candidate, repo docs còn `trace_out.txt` và `docs/workflow/tasks/README.md`. Cả hai ngoài phạm vi theo thông báo của điều phối viên. Tôi không đụng tới.

**Chưa kiểm**
- Chưa chạy code hay test nào, vì chưa có hiện thực.
- Chưa kiểm trên staging: claim `session_id`, quyền đọc `auth.sessions`, trạng thái RLS. Các mục này chờ QRP-T01 và QRP-T15.
- Mức đủ về bảo mật của B-24 đến B-26 và của ghi chú B-22 do reviewer B kết luận.
- Không đọc lại mã nguồn Supabase Auth hay đặc tả JPEG. Tập marker SOF (`C0`–`CF` trừ `C4`, `C8`, `CC`) khớp hiểu biết của tôi, chưa đối chiếu tài liệu gốc.

**Bảng finding**

| Finding | Chặn / không chặn và lý do | Vị trí + bằng chứng | Tác động | Cách kiểm lại | Trạng thái |
|---|---|---|---|---|---|
| A-31 Lượt `pending` sau `dispatch` trả `AUTH_REQUIRED` | Từng chặn | design.md dòng 79–81: kiểm `pending` ở bước 3, kèm lý do dẫn rotation.sql dòng 342–358 (kiểm tra 3). Dòng 82: kiểm phiên ở bước 4. spec.md dòng 12 ghi rõ thứ tự ưu tiên; scenario mới ở dòng 26–29. usecases.md dòng 42 giới hạn `AUTH_REQUIRED` vào lượt đổi đã áp xong; dòng 44 thêm phiên đã bị xóa. proposal.md dòng 172; design.md dòng 239 và 303. TC-09 (b1), (b2) ở testplan.md dòng 132–134 và 151; traceability.md dòng 22 | Trong lúc lượt đổi kẹt, người dùng nhận câu đúng nguyên nhân. Câu "Vui lòng ghép lại" và hướng dẫn A-30 chỉ còn hiện sau khi key mới đã phát hành. Không nới chốt chặn: lượt còn `pending` thì không cấp mã, sang `applied` thì bước 4 chặn phiên cũ | Đọc lại các vị trí đã nêu | **Đã đóng** |
| A-32 Câu dẫn bằng chứng 12.10 | Không chặn ở vòng 4 | design.md dòng 84 tách ba nguồn: mã nguồn `v2.198.0` (T08 dòng 108), refresh bị từ chối (dòng 100), số 0 dòng đo ở bước hậu kiểm (dòng 104). design.md dòng 301 sửa theo. TC-09 (d) thêm truy vấn chỉ đọc đếm phiên tạo trước `applied_at` (testplan.md dòng 147), kỳ vọng 0 (dòng 154) | Bằng chứng ghi đúng thời điểm; việc xóa dòng phiên có ca kiểm trực tiếp trên staging | Như trên | **Đã đóng** |
| A-33 Dòng 28 của testplan | Không chặn ở vòng 4 | testplan.md dòng 28 nay là "Linh lưu Store Key mới của quán thử vào trình quản lý mật khẩu… không ghi vào biên bản", thống nhất với dòng 24. TC-09 (d) thêm thời điểm chép token của D1, trước khi đổi key (dòng 144) | Không còn câu tự mâu thuẫn | Như trên | **Đã đóng** |
| B-25 (phần nhất quán) | Của B | design.md dòng 88 và 90; design.md dòng 147; TC-25 ở testplan.md dòng 449; tasks.md dòng 30, 37, 44. Năm truy vấn giống nhau ở cả bốn nơi. Điều kiện chuyển sang phương án dự phòng gồm cả trường hợp RLS ẩn dòng. Khẳng định về `permission_get_store_session` đúng (kiểm tra 4) | Ba artifact cùng một kênh kiểm | Như trên | Nhất quán |
| B-26 (phần nhất quán) | Của B | design.md dòng 82; spec.md dòng 12 ("`session_id` hợp lệ"); usecases.md dòng 42; TC-09 (c6) ở testplan.md dòng 141 và 152; tasks.md dòng 68; traceability.md dòng 21. Dẫn code đúng (kiểm tra 4) | Harness và RPC đọc claim cùng một cách | Như trên | Nhất quán |
| B-22 ghi chú (phần nhất quán) | Của B | design.md dòng 32 (tập marker SOF; BMP rộng ≤ 0 hoặc cao bằng 0 thì trả `null`); TC-13 (l), (p) ở testplan.md dòng 228–239; tasks.md dòng 60; traceability.md dòng 31. Ca (p) có kỳ vọng ở cả mức giao diện (`UNREADABLE`, 0 lời gọi `createImageBitmap`) và mức đơn vị (`null`) | Ca kiểm khớp đặc tả | Như trên | Nhất quán |
| A-34 UC-01 bước 2 còn câu chữ của cách so mốc giờ | **Không chặn.** Đây là câu tóm tắt luồng chính, không định nghĩa quy tắc. Quy tắc và thứ tự đã ghi đúng ở spec R1, design và bảng ngoại lệ của UC-01 | usecases.md dòng 23, không đổi từ vòng 4: "Server kiểm phiên, quyền, trạng thái quán, lần đổi key gần nhất và lượt đổi key đang chạy". "Lần đổi key gần nhất" là cách diễn đạt từ thời so `iat` với `applied_at`, và câu liệt kê nó trước lượt `pending`, ngược với thứ tự đã chốt ở spec.md dòng 12 | Người đọc UC-01 có thể hiểu sai thứ tự hoặc nghĩ RPC vẫn so mốc giờ | Sửa thành "…trạng thái quán, lượt đổi key đang chạy, rồi phiên Auth của máy còn tồn tại" | Mới, không chặn |

**Verdict: APPROVE**

**Lý do verdict và giới hạn**
- **Lý do.**
  - Finding chặn A-31 đã đóng. Thứ tự mới được ghi nhất quán ở spec R1 (kèm scenario), design, UC-01, proposal, TC-09 (b1), (b2) và truy vết. Khẳng định về code dùng làm căn cứ đã được đối chiếu và đúng.
  - A-32 và A-33 đã đóng.
  - Các thay đổi theo B-25, B-26 và ghi chú B-22 nhất quán giữa các artifact. Các dẫn chứng code đúng.
  - Bản sửa không sinh mâu thuẫn chặn mới. A-34 là một câu chữ còn sót, không chặn.
- **Giới hạn.**
  - Kết luận chỉ ở mức spec, trong phạm vi nghiệp vụ, toàn vẹn dữ liệu, nhất quán và khẳng định về code. Mức đủ về bảo mật do reviewer B kết luận.
  - Phương án chính của bước 4 còn phụ thuộc hai điều chưa kiểm trên staging: claim `session_id`, và quyền đọc dòng `auth.sessions`. Cả hai sẽ được kiểm ở QRP-T01. Nếu phải dùng phương án dự phòng thì cần sửa spec, ca kiểm và review lại phần này trước QRP-T03.
  - Q-QRP-02, Q-QRP-03 và DEC-QRP-11 vẫn chờ Linh chốt ở QRP-T00. APPROVE này không cho phép áp SQL, triển khai hay phát hành.
- **Hash đo lại lúc kết thúc:** 06/12/2026 20:11:37, cả 16 file khớp manifest ở trên.
