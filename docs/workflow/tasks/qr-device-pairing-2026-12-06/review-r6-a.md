# Review QRP-REV-A — add-qr-device-pairing / vòng spec 6

Lưu nguyên văn báo cáo của subagent reviewer ngày 06/12/2026. AI điều phối chỉ khôi phục các ký tự bị mã hóa khi chuyển (`&amp;`) và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

- **Vai trò:** subagent không tham gia tạo nội dung đang review.
- **Phạm vi và tiêu chí được giao:**
  - Phạm vi giữ như các vòng trước: nghiệp vụ, toàn vẹn dữ liệu, nhất quán giữa các artifact, và các khẳng định về code.
  - Vòng này chỉ kiểm phần thay đổi so với vòng 5:
    - A-34 đã đóng chưa;
    - B-27 và ghi chú B-24, trong phạm vi nhất quán và khẳng định về code;
    - `review-r5-a.md` có đúng nguyên văn không;
    - cột xác nhận của bảng vòng 4 có khớp các báo cáo vòng 5 không.
  - Quy ước chặn: lỗi đúng sai, mâu thuẫn giữa các artifact, lệch yêu cầu của chủ dự án và khẳng định sai về code đều chặn. Cải tiến thuần túy không chặn.

**Candidate đã kiểm**
- Repo docs `D:/Workspace/pos-cafe-de-tai-docs-local`, HEAD `971a1caf42005684b277c6e719ddfa9ee29b6904`. Các file candidate chưa commit.
- Code `D:/Workspace/pos-cafe/.claude/worktrees/store-key-qr-login-35294f`, HEAD `29852a5ee910795e1203d6bbbf9c98214fa4d918`, worktree sạch.
- Manifest SHA-256 gồm 18 file, ở `C:/Users/nguye/AppData/Local/Temp/claude/s/992633370098/scratchpad/qrp-candidate-r6.sha256`. Tôi đo lại lúc kết thúc, 06/12/2026 20:17:25, bằng `sha256sum -c` từ gốc repo docs. Cả 18 file đều OK.

| SHA-256 | File |
|---|---|
| `cf1fa9c2ce0e2a9295fcf2f93206a7170ed26db4372b3bf39a2f9b672bc5db2a` | `docs/workflow/tasks/qr-device-pairing-2026-12-06.md` |
| `5f21d47db712e9de984c9cc43c8fbc11c1a9273c61414f3f55a2f63be8037037` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r1-a.md` |
| `605056133f3724c84152f70de7cea7ffa98bb5cd9c1b01ad8633f1040964dbae` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r1-b.md` |
| `1886910735dddae087115508ab049818dc1b848f2a03ff2fb30c16f83968b026` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r2-a.md` |
| `b14c6ce31fb3e8c93f26fb328d5d1234b61d6bdf65755b967bbf3acc5afe4361` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r2-b.md` |
| `d567ac026c96b2acb33889ac6fc4386207787b90846013abe6c627aeadf3cdd9` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r3-a.md` |
| `4c84cdbb60aac1691b28f904ee898246688ee4a2a2b65a35b0bc5c9250b14ab3` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r3-b.md` |
| `64e7bd4ad8154d3014286a4efc51d089f429a5ef10a150bca0d4052e693a5f60` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r4-a.md` |
| `39fcc8cc38adaf028678452dec899c061bc9581ab793ceb443e446d040293828` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r4-b.md` |
| `61be547c33dc57712307b9d3af8f3b6be996a0e0edf536c6746e0a7c561a8ac5` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r5-a.md` |
| `dbe53bcc869003fb5266e3c61b94ba401f6b777113a1a380df138114a3f6356f` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r5-b.md` |
| `3138df53db7e9b14057fdf4f1886cdfd089db98e283eef336cbaf72bcd6723ac` | `openspec/changes/add-qr-device-pairing/design.md` |
| `b992eec514c836a0a2779e0814a77418615e0b153cf864c81618e1aad9f2f3c3` | `openspec/changes/add-qr-device-pairing/proposal.md` |
| `2ba9b9f583f7122689413c334c91df1f663b1724b87e126883fd0d6e015e1873` | `openspec/changes/add-qr-device-pairing/tasks.md` |
| `d60eab7122f47a8b30447d62779bb76bb1d88e7c3703a3cb6d99e6f840bd422e` | `openspec/changes/add-qr-device-pairing/testplan.md` |
| `eae63586872fe526dfcdaf04fdff80732f42c3fc7da622596b988a0d326198cc` | `openspec/changes/add-qr-device-pairing/traceability.md` |
| `bf5e31db54470afb204327de27a6d0703ae9b1ef5559ffb3d3de8f35cf71df14` | `openspec/changes/add-qr-device-pairing/usecases.md` |
| `a429cdfcad68e3474bd4e33079b7a438497f5531ca358eea1531d7a20089ba3b` | `openspec/changes/add-qr-device-pairing/specs/store-onboarding/spec.md` |

**Nguồn tự đọc**
- `diff -r` giữa snapshot `qrp-r5` và `qrp-r6`.
  - Chỉ bốn file khác: design.md, testplan.md, usecases.md và hồ sơ task.
  - Có thêm hai file mới, `review-r5-a.md` và `review-r5-b.md`.
  - Tôi đọc toàn bộ diff của bốn file.
- `review-r5-b.md`: các dòng B-24 đến B-27 và verdict.
- Code ở commit 29852a5:
  - `supabase/candidate/owner-store-key-rotation.sql` dòng 342–358;
  - `supabase/candidate/permission-read.sql` dòng 40–46;
  - `supabase/candidate/owner-provisioning-suspension.sql` dòng 59–63;
  - `supabase/candidate/owner-provisioning-readiness.sql` dòng 4–44.
- Design của candidate:
  - dòng 74: exception `P0401` được bắt và trả `permission_failure`;
  - dòng 255–258: ánh xạ trong adapter.

**Kiểm tra tự thực hiện**
1. **Hash.**
   - `sha256sum -c` với manifest 18 file cho kết quả OK, cả lúc bắt đầu và lúc kết thúc.
   - Snapshot `qrp-r6` khớp manifest.
   - 12 file không có trong danh sách khác của `diff -r` giữ nguyên hash vòng 5.
2. **Nguyên văn `review-r5-a.md`.**
   - Tôi trích báo cáo vòng 5 từ transcript subagent của chính mình, rồi so `diff` với file đã lưu.
   - File đã lưu chỉ thêm dòng ghi chú lưu trữ ở dòng 3, một dòng trống, và ký tự xuống dòng ở cuối file.
   - Bản thô `rev-r5-a.raw.md` khác bản gốc ở đúng một dòng bị mã hóa `&amp;` (dòng 57). File đã lưu đã khôi phục dòng này, đúng như ghi chú khai.
3. **Khẳng định HTTP 200 ở TC-09 (d).**
   - design.md dòng 74 quy định exception `P0401` được bắt và trả `private.permission_failure(code)`, như permission-read.sql dòng 45.
   - `permission_failure` trả jsonb `{ok:false, error:{code,…}}` (owner-provisioning-suspension.sql dòng 59–63).
   - Vậy `AUTH_REQUIRED` ở bước 4 tới client dưới dạng HTTP 200 có body mang mã lỗi.
   - HTTP 401 chỉ xuất hiện khi PostgREST từ chối JWT trước khi hàm chạy, ví dụ token hết hạn.
   - Adapter của app gộp HTTP 401 thành `AUTH_REQUIRED` (design.md dòng 258). Vì vậy yêu cầu script đọc status và body thô, không dùng bảng đổi mã lỗi của app, là đúng và cần thiết.
4. **Ghi chú B-24.** Pha `publish` chỉ chèn dòng vào `private.mail_dispatches` với `queued_at` (rotation.sql dòng 352–353), không gửi thư trực tiếp. Câu "xếp hàng mail gửi chủ" ở design.md dòng 81 đúng với code.
5. **Cột xác nhận của bảng vòng 4 trong hồ sơ task.**
   - Phần của A khớp báo cáo vòng 5 của tôi: A-31, A-32, A-33 "đóng"; B-25, B-26, ghi chú B-22 "nhất quán".
   - Phần của B khớp `review-r5-b.md` (B-24, B-25, B-26, B-22, B-23 đều "Đã sửa, xác nhận"; hai ghi chú nhỏ của B-25 "không cần sửa").
   - Dòng B-25 (ghi chú) trong bảng vòng 5 ghi đúng là giữ nguyên, theo đánh giá của B.
6. **Validate.** `openspec validate add-qr-device-pairing --strict` trả "Change 'add-qr-device-pairing' is valid".
7. **Truy vết.** `trace_check.py` chạy trong scratchpad. Kết quả OK, 0 chỗ lệch.
8. **Git.** `trace_out.txt` và `docs/workflow/tasks/README.md` nằm ngoài candidate. Tôi không đụng tới.

**Chưa kiểm**
- Phần không đổi so với vòng 5 không đọc lại, theo phạm vi được giao.
- Chưa chạy code hay test, chưa chạm staging.
- Mức đủ về bảo mật của B-27 do reviewer B kết luận.

**Bảng finding**

| Finding | Chặn / không chặn và lý do | Vị trí + bằng chứng | Tác động | Cách kiểm lại | Trạng thái |
|---|---|---|---|---|---|
| A-34 Bước 2 của UC-01 còn câu chữ của cách so mốc giờ | Không chặn ở vòng 5 | usecases.md dòng 23 nay là "Server kiểm phiên nhân viên, quyền, trạng thái quán, lượt đổi key đang chạy, rồi phiên Auth của máy còn tồn tại". Không còn cụm "lần đổi key gần nhất". Thứ tự giữa lượt `pending` và phiên Auth khớp spec.md dòng 12 và design.md dòng 79–82. Ba mục đầu (phiên nhân viên, quyền, trạng thái quán) là cách liệt kê cũ. Trong code, trạng thái quán được kiểm trong bước 1, trước phiên nhân viên (readiness.sql dòng 8–21), còn quyền ở bước 2. Đây là hành vi sẵn có của `permission_current_employee`, change này không định nghĩa thứ tự đó, và bảng ngoại lệ của UC-01 đã khai đủ mã. Tôi không xếp thành finding | Câu tóm tắt không còn trái thứ tự đã chốt | Đọc usecases.md dòng 23 | **Đã đóng** |
| B-27 (phần nhất quán và khẳng định về code) | Của B | testplan.md dòng 144: token còn ít nhất 10 phút lúc chép; script giải mã `exp` và chỉ in số giây còn lại. Dòng 146: gọi RPC qua HTTP, đọc status và body thô. Dòng 154: mong đợi HTTP 200 với body có `AUTH_REQUIRED`; HTTP 401 là ca chưa đạt, phải chạy lại. Khớp design.md dòng 74 và 258 (kiểm tra 3) | Ca staging (d) không còn ghi đạt nhầm khi bước 4 chưa chạy | Đọc lại các vị trí đã nêu | Nhất quán; khẳng định về code đúng |
| B-24 ghi chú, câu về mail ở pha `publish` | Của B | design.md dòng 81, khớp rotation.sql dòng 352–353 (kiểm tra 4) | Câu dẫn code chính xác | Như trên | Nhất quán; khẳng định về code đúng |

**Verdict: APPROVE**

**Lý do verdict và giới hạn**
- **Lý do.**
  - A-34 đã đóng.
  - Thay đổi theo B-27 và ghi chú B-24 nhất quán với design, và các khẳng định về code đều đúng.
  - `review-r5-a.md` đúng nguyên văn.
  - Cột xác nhận của bảng vòng 4 khớp các báo cáo vòng 5.
  - Phần thay đổi không sinh mâu thuẫn mới.
- **Giới hạn.**
  - Kết luận chỉ cho phần thay đổi so với vòng 5, ở mức spec và trong phạm vi được giao.
  - Phương án chính của bước 4 vẫn phụ thuộc claim `session_id` và quyền đọc dòng `auth.sessions` trên staging. Hai điều này chờ QRP-T01.
  - Q-QRP-02, Q-QRP-03 và DEC-QRP-11 vẫn chờ Linh chốt ở QRP-T00. APPROVE này không cho phép áp SQL, triển khai hay phát hành.
- **Hash đo lại lúc kết thúc:** 06/12/2026 20:17:25, cả 18 file khớp manifest ở trên.
