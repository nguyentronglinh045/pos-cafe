# Review QRP-REV-B — add-qr-device-pairing / vòng spec 5

Lưu nguyên văn báo cáo của subagent reviewer ngày 06/12/2026. AI điều phối chỉ khôi phục các ký tự bị mã hóa khi chuyển (`&lt;`, `&gt;`, `&amp;`) và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

- **Vai trò:** reviewer độc lập QRP-REV-B. Tôi không tham gia viết bộ tài liệu này. Tôi chỉ đọc: không sửa file nào của repo, không gọi mạng, không chạm Supabase hay staging.
- **Phạm vi:** giữ như các vòng trước, gồm bảo mật và mô hình đe dọa, phân quyền, kiểm thử, ranh giới quyền, và các khẳng định về code tại `main@29852a5`. Vòng này kiểm:
  - B-24, B-25, B-26 và các ghi chú còn lại của B-22, B-23;
  - bảo mật của thứ tự mới, tức kiểm lượt `pending` trước khi kiểm phiên;
  - nguyên văn báo cáo vòng 4;
  - lỗi mới do bản sửa gây ra.
- **Candidate đã kiểm:** docs worktree `D:/Workspace/pos-cafe-de-tai-docs-local` tại HEAD `971a1caf42005684b277c6e719ddfa9ee29b6904`, các file chưa commit. Code worktree ở `29852a5`, sạch. Tôi chạy `sha256sum -c` theo manifest `qrp-candidate-r5.sha256` lúc bắt đầu và lúc kết thúc; cả 16 file đều OK ở hai lần:
  - `docs/workflow/tasks/qr-device-pairing-2026-12-06.md`: `00b6b3bbb15e4117b8747ee8ea1dff7e7b58089693c329643056be144b8ea16b`
  - `review-r1-a.md`: `5f21d47db712e9de984c9cc43c8fbc11c1a9273c61414f3f55a2f63be8037037`
  - `review-r1-b.md`: `605056133f3724c84152f70de7cea7ffa98bb5cd9c1b01ad8633f1040964dbae`
  - `review-r2-a.md`: `1886910735dddae087115508ab049818dc1b848f2a03ff2fb30c16f83968b026`
  - `review-r2-b.md`: `b14c6ce31fb3e8c93f26fb328d5d1234b61d6bdf65755b967bbf3acc5afe4361`
  - `review-r3-a.md`: `d567ac026c96b2acb33889ac6fc4386207787b90846013abe6c627aeadf3cdd9`
  - `review-r3-b.md`: `4c84cdbb60aac1691b28f904ee898246688ee4a2a2b65a35b0bc5c9250b14ab3`
  - `review-r4-a.md`: `64e7bd4ad8154d3014286a4efc51d089f429a5ef10a150bca0d4052e693a5f60`
  - `review-r4-b.md`: `39fcc8cc38adaf028678452dec899c061bc9581ab793ceb443e446d040293828`
  - `design.md`: `9ac5abaf663b30643122dd60625ad0b09dbeba5ce626833beb5c64e1ffb42158`
  - `proposal.md`: `b992eec514c836a0a2779e0814a77418615e0b153cf864c81618e1aad9f2f3c3`
  - `tasks.md`: `2ba9b9f583f7122689413c334c91df1f663b1724b87e126883fd0d6e015e1873`
  - `testplan.md`: `e95eadd3831e39cd8e3e900baeef01ed328d030c43d7091d9f0090f32cdfb45d`
  - `traceability.md`: `eae63586872fe526dfcdaf04fdff80732f42c3fc7da622596b988a0d326198cc`
  - `usecases.md`: `723e295f912b769b9f34b5b27cfcfa1f80f2c9dd2a756b005b63eb268bd3a18f`
  - `specs/store-onboarding/spec.md`: `a429cdfcad68e3474bd4e33079b7a438497f5531ca358eea1531d7a20089ba3b`
- **Nguyên văn báo cáo vòng 4:** `review-r4-b.md` khớp bản thô `rev-r4-b.raw.md`.
  - Cách so: giải mã `&lt;`, `&gt;`, `&amp;` một lần ở bản thô, bỏ dòng trống và dòng ghi chú của AI điều phối (dòng 2–3 bản lưu), rồi so toàn văn. Hai bản giống nhau.
  - Khác biệt duy nhất: bản lưu có thêm ký tự xuống dòng ở cuối.
  - Các ký tự `<=`, `<`, `->>` được khôi phục đúng. Ba chỗ tôi viết nguyên chữ thực thể (`&lt;`, `&gt;`, `&amp;`) được giữ đúng như vậy. Không có ký tự CR.
  - Tôi đối chiếu thêm phần đầu báo cáo, các dòng bảng B-21 đến B-26, dòng verdict và đoạn kết của bản thô với báo cáo tôi đã gửi; các phần này khớp.
- **Nguồn tự đọc:**
  - Candidate vòng 5. Tôi so bằng `diff` giữa snapshot `qrp-r4` và `qrp-r5` cho cả 8 file đổi nội dung.
  - Hồ sơ T08, đọc bằng `git show HEAD:`, các dòng 100–108, 585, 622.
  - Code tại `29852a5`:
    - `supabase/candidate/owner-store-key-rotation.sql:114-140, 204-215, 253-312, 318-375`;
    - `supabase/candidate/permission-compatibility-prepare.sql:36-46`;
    - `supabase/candidate/permission-identity.sql:109, 133, 523-547`;
    - `supabase/candidate/owner-provisioning-suspension.sql:59, 227-230`.
- **Kiểm tra tự thực hiện:**
  - Đo hash hai lần.
  - So nguyên văn báo cáo vòng 4.
  - Đối chiếu từng liên kết code và từng dòng hồ sơ T08 mà candidate mới dẫn.
  - Tìm bằng `grep` các chỗ còn nhắc "bước 3", "bước 4" và `auth.jwt`.
  - Tự lần theo TC-09 (b1), (b2), (c6) và TC-13 (l), (p) với các hiện thực sai giả định.
  - Tự phân tích thứ tự khóa giữa RPC tạo mã và các hàm của luồng đổi key.
- **Chưa kiểm:**
  - Không chạy test hay `openspec validate`, vì không có `node_modules` và không gọi mạng.
  - Quyền và RLS thật trên staging vẫn chưa xác định; QRP-T01 sẽ đo.
  - Không đọc source Auth `v2.198.0` hay auth-js.
  - `trace_out.txt` và `docs/workflow/tasks/README.md` không thuộc candidate; tôi không đọc hai file này.
- **Đánh giá bảo mật của thứ tự mới:** đạt, không mở thêm quyền.
  - Bước 3 mới chỉ từ chối, không có nhánh cấp mã (design.md:79).
  - Bước 1 và 2 vẫn đứng trước, nên muốn tới bước 3 người gọi phải có phiên nhân viên hợp lệ có `settings.manage` của đúng quán. Gọi ẩn danh hoặc từ quán khác không tới được bước 3.
  - Người giữ access token của phiên đã bị xóa nhận `PAIRING_ROTATION_PENDING` thay vì `AUTH_REQUIRED`. Thông tin lộ ra chỉ là "quán đang đổi key", cho một người vốn là thành viên có quyền quản lý của quán. Panel không tự thử lại (design.md:239). Sau `applied`, bước 4 trả `AUTH_REQUIRED` (testplan.md:152, ca (c1), (c2)).
  - Không có khe giữa lúc kiểm và lúc ghi.
    - Bước 1 khóa dòng quán `for share` (permission-identity.sql:133).
    - Mọi hàm đổi trạng thái lượt đổi key đều gọi `owner_rotation_lock_store`, hàm này khóa dòng quán `for update` (sql:114-119): bắt đầu (:137), claim (:215), report (:266), advance (:331). Các hàm này phải chờ RPC commit.
    - Pha dispatch chỉ đổi mật khẩu sau khi claim đã commit với lượt `pending`. Lượt `pending` đó luôn hiện ra ở bước 3.
    - Khẳng định "key mới chỉ được lưu và xếp mail ở pha `publish`, cùng lúc chuyển `applied`" đúng code (sql:342-358). Câu "gửi mail" trong design nên hiểu là xếp hàng mail; khác biệt này không ảnh hưởng kết luận.
  - Phương án dự phòng vẫn nằm ở bước 4 (design.md:90; tasks.md:44), nên thứ tự mới không làm hỏng nó.
- **Bảng "Finding vòng 4" và cột xác nhận vòng 3 trong hồ sơ:**
  - Cột B ở bảng vòng 3 khớp báo cáo vòng 4 của tôi: B-21 đã sửa; B-22 và B-23 còn ghi chú; A-28, A-29 đạt; A-30 đúng code nhưng xung đột với B-24.
  - Vị trí của B-23 đã bổ sung dòng 28.
  - Bảng vòng 4 ghi đủ vị trí của các thay đổi, đúng với diff.

| Finding | Chặn / không chặn và lý do | Vị trí + bằng chứng | Tác động | Cách kiểm lại | Trạng thái |
|---|---|---|---|---|---|
| B-24 | Vòng 4: không chặn (A xếp chặn ở A-31). Nay đã sửa | Bước 3 kiểm `pending`, bước 4 kiểm phiên (design.md:79, 81, 82). Spec R1 ghi rõ thứ tự (spec.md:12) và thêm scenario (spec.md:27-29). Cũng đã cập nhật design.md:239, 303; usecases.md:42, 44; proposal.md:172; traceability.md:22. TC-09 (b1), (b2) ở testplan.md:132-134, mong đợi ở :151 | Máy có phiên bị xóa trong lúc lượt đổi chưa áp xong nhận câu "đang xử lý", không còn bị dẫn tới gỡ ghép khi chưa có key mới. Hướng dẫn A-30 chỉ còn hiện khi `AUTH_REQUIRED`, tức sau `applied`, lúc đã có key mới. Hiện thực giữ thứ tự cũ trả `AUTH_REQUIRED` ở (b1) nên trượt ca | TC-09 (b1), (b2) | Đã sửa, xác nhận |
| B-25 | Vòng 4: không chặn. Nay đã sửa | Kênh và truy vấn chỉ đọc ở design.md:88, 147; tasks.md:30, 37, 44; testplan.md:449. `permission_get_store_session` là hàm `security definer` không tham số (permission-identity.sql:523-524), nên tra `proowner` cho kết quả duy nhất. Điều kiện chuyển sang dự phòng gồm cả trường hợp RLS ẩn dòng (design.md:90). Design ghi rõ harness không bắt được lỗi quyền (:88). Câu dẫn 12.10 đã tách nguồn đúng dòng của hồ sơ T08: :108 là source, :100 là refresh bị từ chối, :104 là 0 dòng ở bước hậu kiểm (design.md:84). TC-09 (d) thêm phép đếm dòng (testplan.md:147, 154) | Lỗi quyền hay RLS được phát hiện ở QRP-T01, trước khi viết RPC. Hai ghi chú nhỏ, không cần sửa: (1) câu ở design.md:84 không nhắc lượt logout `global` của JWT worker (hồ sơ T08 dòng 103), nhưng kết luận "chưa phải quan sát trực tiếp" vẫn đúng; (2) phép kiểm giả định RPC mới có cùng chủ sở hữu với `permission_get_store_session`, và phần D2 của TC-09 (d) sẽ bắt nếu giả định này sai | QRP-T01, TC-25, TC-09 (d) | Đã sửa, xác nhận |
| B-26 | Vòng 4: không chặn. Nay đã sửa | Đọc claim qua `current_setting('request.jwt.claims', true)`, bắt lỗi khi chuỗi không phải JSON, đúng như permission-compatibility-prepare.sql:41-42 (design.md:82). So `id::text = session_id`. Harness đặt claim qua `request.jwt.claims` (tasks.md:68; testplan.md:135). Thêm (c6) ở testplan.md:141, mong đợi ở :152. Spec dùng cụm "`session_id` hợp lệ" (spec.md:12; usecases.md:42) | Claim không phải UUID trả `AUTH_REQUIRED`. Hiện thực ép kiểu `::uuid` gây lỗi `22P02` nên trượt (c6). Repo không có `auth.jwt()`; tôi đã kiểm lại bằng `git grep` | TC-09 (c6) | Đã sửa, xác nhận |
| B-22 (ghi chú) | Không chặn. Nay đã sửa | Tập marker SOF (`C0`–`CF`, trừ `C4`, `C8`, `CC`) và quy tắc "rộng ≤ 0 hoặc cao bằng 0 thì `null`" ở design.md:32. TC-13 (l) thêm JPEG progressive có DHT trước SOF (testplan.md:228); thêm (p) BMP rộng 0 (:232, 234-236, 239); tasks.md:60; traceability.md:31 | Hiện thực coi `C4` là SOF sẽ đọc payload DHT thành kích thước sai, nên trượt (l). Hiện thực chỉ đọc `C0` trả `null` cho ảnh progressive, cũng trượt (l). Bỏ quy tắc rộng 0 thì trượt (p) | TC-13 (l), (p) ở mức đơn vị | Đã sửa, xác nhận |
| B-23 (ghi chú) | Không chặn. Nay đã sửa | testplan.md:28 đổi thành lưu key vào trình quản lý mật khẩu, không ghi vào biên bản. TC-09 (d) thêm bước chép token vào biến môi trường trước khi Chủ A đổi key (testplan.md:144) | Hết mâu thuẫn với testplan.md:24. Ca (d) lấy được token trước khi SDK trên D1 xóa phiên | Đọc lại TC-09 (d) khi viết biên bản QRP-T15 | Đã sửa, xác nhận |
| B-27 (mới) | **Không chặn.** Ca (d) vẫn được bảo vệ bởi phép đếm dòng mới và các ca harness (c1)–(c6), nên một kết quả sai ở đây không che được hiện thực sai | Token của D1 được chép trước bước Chủ A đổi key (testplan.md:144) và dùng sau `applied` (:146). Giữa hai lúc là lượt đổi key qua OTP email (design.md:302), có thể mất vài phút. Theo hiểu biết của tôi, chưa kiểm: SDK chỉ làm mới access token khi còn khoảng 90 giây, nên token đang lưu có thể còn rất ít thời hạn. Nếu token hết hạn, PostgREST trả HTTP 401 thay vì RPC trả HTTP 200 với mã `AUTH_REQUIRED` (`permission_failure` trả jsonb, permission-identity.sql:109). Mong đợi ở :154 chỉ ghi "trả `AUTH_REQUIRED`". Client của app lại đổi HTTP 401 thành `AUTH_REQUIRED` (design.md:260) | Nếu script dùng cách đổi mã lỗi của app, hoặc người đọc biên bản gộp HTTP 401 với `AUTH_REQUIRED`, ca (d) có thể ghi đạt mà bước 4 chưa từng chạy trên staging | Ghi rõ mong đợi của (d): HTTP 200, body của RPC có mã `AUTH_REQUIRED`. HTTP 401 nghĩa là ca chưa đạt và phải chạy lại. Script giải mã `exp` tại chỗ, chỉ ghi số giây còn lại, không ghi token. Yêu cầu token còn ít nhất 10 phút lúc chép. Script không dùng bảng đổi mã lỗi của app | Mở |

- **Verdict: APPROVE**
- **Lý do verdict và giới hạn:**
  - B-24 (cùng vấn đề A-31), B-25 và B-26 đã đóng theo đúng khuyến nghị. Các ghi chú của B-22 và B-23 cũng đã đóng.
  - Thứ tự mới chỉ đổi mã từ chối trong lúc lượt đổi key còn `pending`, không cấp thêm mã. Nhờ khóa dòng quán, không có khe giữa lúc kiểm và lúc ghi.
  - Không còn finding chặn trong phạm vi B. Chỉ còn B-27, không chặn, nên sửa trước khi viết biên bản QRP-T15.
  - Giới hạn:
    - Không chạy test hay `openspec validate`.
    - Quyền và RLS của `auth.sessions` trên staging chưa xác định cho tới khi QRP-T01 chạy.
    - Cách auth-js làm mới token theo hiểu biết của tôi, chưa đọc source.
    - Mọi kết luận về code đến từ việc đọc source tại `29852a5`.
  - Hash đo lại lúc kết thúc: `sha256sum -c` cho cả 16 file trong `qrp-candidate-r5.sha256` đều OK, khớp danh sách ở trên. Docs worktree vẫn ở HEAD `971a1caf42005684b277c6e719ddfa9ee29b6904`; code worktree ở `29852a5`, không có thay đổi.
