# Review QRP-REV-B — add-qr-device-pairing / vòng spec 4

Lưu nguyên văn báo cáo của subagent reviewer ngày 06/12/2026. AI điều phối chỉ khôi phục các ký tự bị mã hóa khi chuyển (`&lt;`, `&gt;`, `&amp;`) và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

- **Vai trò:** reviewer độc lập QRP-REV-B. Tôi không tham gia viết bộ tài liệu này. Tôi chỉ đọc: không sửa file nào của repo, không gọi mạng, không chạm Supabase hay staging.
- **Phạm vi:** giữ như các vòng trước, gồm bảo mật và mô hình đe dọa, phân quyền, kiểm thử, ranh giới quyền, và các khẳng định về code tại `main@29852a5`. Vòng này kiểm:
  - B-21, B-22, B-23;
  - phần thay đổi do A-28, A-29, A-30 gây ra trong phạm vi B;
  - cách sửa B-21 và phương án dự phòng;
  - bảng "Finding vòng 3" trong hồ sơ.
- **Candidate đã kiểm:** docs worktree `D:/Workspace/pos-cafe-de-tai-docs-local` tại HEAD `971a1caf42005684b277c6e719ddfa9ee29b6904`, các file chưa commit. Code worktree ở `29852a5`, sạch. Tôi đo SHA-256 lúc bắt đầu và đo lại lúc kết thúc; hai lần đều khớp manifest:
  - `docs/workflow/tasks/qr-device-pairing-2026-12-06.md`: `fb81ca97ec66997b6c0ce89e6ac02b1f2153feabfaed90a6fbf180583f26c446`
  - `review-r1-a.md`: `5f21d47db712e9de984c9cc43c8fbc11c1a9273c61414f3f55a2f63be8037037`
  - `review-r1-b.md`: `605056133f3724c84152f70de7cea7ffa98bb5cd9c1b01ad8633f1040964dbae`
  - `review-r2-a.md`: `1886910735dddae087115508ab049818dc1b848f2a03ff2fb30c16f83968b026`
  - `review-r2-b.md`: `b14c6ce31fb3e8c93f26fb328d5d1234b61d6bdf65755b967bbf3acc5afe4361`
  - `review-r3-a.md`: `d567ac026c96b2acb33889ac6fc4386207787b90846013abe6c627aeadf3cdd9`
  - `review-r3-b.md`: `4c84cdbb60aac1691b28f904ee898246688ee4a2a2b65a35b0bc5c9250b14ab3`
  - `design.md`: `cc0c893c102ef4a3c10d502d8f49a6394f24b5a0064aa88fd0925d253f432761`
  - `proposal.md`: `f24c52a2520448be0515795664f9c0ec359c8c08f91b40f304892a2b0edbc863`
  - `tasks.md`: `3628d958292c70737ceacf1d30487f118b04968f3243d88f51ce62a17b28d316`
  - `testplan.md`: `38e3d10d2aa919d455b6cd658a9520e4e29df46b30b83359124315849724a474`
  - `traceability.md`: `da298b3cdd09091cdf1924058d1ca1c15a42aab493c06b56af828deceddb4d35`
  - `usecases.md`: `c475f35ba1b0b17c6c4d855fe43d145aa8946d7205b79779ee9beeef8ded2f02`
  - `specs/store-onboarding/spec.md`: `78b69e8d3c330c469c96adc6d30eaac9bba5b6d3a30ec3380690e0d94500c37a`
- **Nguyên văn báo cáo vòng 3:** `review-r3-b.md` khớp bản thô `rev-r3-b.raw.md`.
  - Cách so: giải mã `&lt;`, `&gt;`, `&amp;` một lần ở bản thô, bỏ dòng trống và dòng ghi chú của AI điều phối (dòng 2–3 bản lưu), rồi so từng byte. Hai bản giống nhau.
  - Khác biệt duy nhất: bản lưu có thêm ký tự xuống dòng ở cuối.
  - Các chỗ mã hóa hai lớp được khôi phục đúng. Tiêu đề không đổi. Không có ký tự CR.
  - Ghi chú của AI điều phối mô tả đúng việc đã làm.
- **Nguồn tự đọc:**
  - Candidate vòng 4. Tôi so bằng `diff` giữa snapshot vòng 3 và vòng 4 cho cả 8 file đổi nội dung.
  - Hồ sơ T08 `g01-g10-t08-session-review-2026-11-24.md`, đọc bằng `git show HEAD:`.
  - Code tại `29852a5`:
    - `supabase/functions/owner-provisioning/rotation.ts:68-82`;
    - `supabase/functions/owner-provisioning/index.ts:50-91`;
    - `tests/contracts/t08-auth-order.ci.mjs:66-90`;
    - `supabase/candidate/owner-store-key-rotation.sql:7-61, 228-229, 266-312`;
    - `tests/contracts/ownerProvisioning.setup.local.mjs:28-44`;
    - `src/app/screens/PasscodeScreen.tsx:80-150`;
    - `src/adapters/supabase/authRepo.ts:36-67`;
    - `src/features/session/sessionFlow.ts:59-62`;
    - `package-lock.json:1128-1131`.
- **Kiểm tra tự thực hiện:**
  - Đo hash hai lần.
  - So nguyên văn báo cáo vòng 3.
  - Đối chiếu từng liên kết code mới trong candidate.
  - Tìm bằng `git grep` các chỗ dùng `auth.jwt()`, `auth.sessions`, `request.jwt.claims` và `auth.users`.
  - Tự lần theo từng ca TC-09 (c1)–(c5) với các hiện thực sai giả định.
  - Tự phân tích tranh chấp giữa RPC tạo mã và luồng đổi key.
- **Chưa kiểm:**
  - Không chạy test hay `openspec validate`, vì không có `node_modules` và không gọi mạng.
  - Chưa xác định được quyền thật của chủ sở hữu hàm trên `auth.sessions` ở staging, cũng như RLS của bảng này.
  - Không đọc source Auth `v2.198.0`; tôi dựa vào hồ sơ T08.
  - Hành vi `signOut` của auth-js 2.108.1 khi phiên đã bị xóa là theo hiểu biết của tôi, chưa đọc source.
  - `docs/workflow/tasks/README.md` (đang sửa) và `trace_out.txt` (chưa theo dõi, ở gốc docs worktree) không thuộc manifest. Tôi không đọc hai file này.
- **Đánh giá cách sửa B-21:**
  - **Phương án chính đạt.**
    - Bước 3 kiểm `session_id` còn trong `auth.sessions` với `user_id = auth.uid()`, thiếu claim thì `AUTH_REQUIRED` (design.md:79; spec.md:9, 12).
    - Chuỗi dẫn chứng đúng code: pha dispatch gọi `changePassword` (rotation.ts:76), hàm này là `auth.admin.updateUserById` (index.ts:59). Hồ sơ T08 ghi trên `v2.198.0` việc đổi mật khẩu và xóa toàn bộ phiên chạy cùng giao dịch.
    - Phiên probe tự đăng xuất (index.ts:87), nên sau dispatch không còn phiên sống nào của tài khoản quán.
    - Token làm mới ngay trước lúc đổi mật khẩu mang `session_id` đã bị xóa nên bị chặn, bất kể giây nào. Máy ghép lại có phiên mới nên qua. Cách này không phụ thuộc đồng hồ.
    - Tranh chấp với lượt `applied` đồng thời: bước 1 khóa dòng quán `for share` (design.md:77). Lượt advance cập nhật `stores.key_generation` phải chờ, nên mã sinh ra trong lúc đó mang thế hệ cũ và hết dùng được sau `applied`.
  - **QRP-T01 chặn đúng thứ tự.** T01 xác nhận claim và quyền đọc trước QRP-T03 (tasks.md:30, 43; testplan.md:442-443). Kênh chạy và độ đủ của phép kiểm quyền xem B-25.
  - **Phương án dự phòng đặc tả đúng ở mức spec** (design.md:87).
    - `resolved_at` được ghi ở cùng câu lệnh cho cả dispatch lẫn probe xác nhận (owner-store-key-rotation.sql:276-279). Thời điểm này luôn sau khi `updateUserById` trả về.
    - Với `iat` nguyên giây và điều kiện `<=`, mọi token cấp trước lúc đổi mật khẩu bị chặn khi hai đồng hồ khớp nhau.
    - Lượt kẹt sau dispatch không có `confirmed` thì bước 4 chặn.
    - Rủi ro lệch đồng hồ và chặn nhầm trong cùng giây đã được ghi. Yêu cầu sửa spec và ca kiểm, rồi review lại trước QRP-T03, là đủ.
    - TC-09 (c3) sẽ bị chặn dưới phương án này, đúng với việc phải viết lại ca kiểm.
  - **TC-09 (c1)–(c5) bác bỏ được các hiện thực sai** (testplan.md:133-138, 147-148). Tôi tự lần theo từng trường hợp:
    - so `iat` với giây chứa `applied_at`: (c2) qua, trái mong đợi;
    - chỉ kiểm "tài khoản có phiên sống bất kỳ": (c1), (c2) qua vì P2 còn sống;
    - bỏ điều kiện `user_id = auth.uid()`: (c5) qua;
    - bỏ qua JWT thiếu claim: (c4) qua.
- **Phần thay đổi do A-28, A-29, A-30, trong phạm vi B:**
  - **A-28 đạt.** Hàm kiểm độ dài trên chuỗi thô trước khi phân tích URL, và link hợp lệ không có query (design.md:32). Unit test dùng spy (tasks.md:57). TC-13 (k) có kỳ vọng tương ứng (testplan.md:222, 231). Không ảnh hưởng bảo mật.
  - **A-29 đạt.** Phương án chính không so mốc giờ (design.md:81). Phương án dự phòng ghi rõ còn phụ thuộc lệch đồng hồ (:87). Phần Rủi ro bỏ giả định lệch dưới 1 giây (:299).
  - **A-30 đối chiếu đúng code.**
    - `unpair` ở PasscodeScreen.tsx:91-107 gọi `unpairStore`, hàm này `signOut({ scope: "local" })` (authRepo.ts:38-42, 53-67). Nút nằm ở :141-146.
    - Nút này là hành vi có sẵn trên màn PIN, không mở rộng quyền.
    - Khi phiên đã bị xóa, auth-js 2.108.1 (package-lock.json:1129) bỏ qua lỗi 401/403/404 lúc đăng xuất. Điều này theo hiểu biết của tôi, chưa đọc source.
    - Hướng dẫn này xung đột với tình huống ở B-24.
- **Bảng "Finding vòng 3" và cột xác nhận vòng 3 trong hồ sơ:**
  - Cột "Reviewer xác nhận ở vòng 3" khớp báo cáo vòng 3 của tôi: A-18, A-19, A-20, A-22/B-20, A-23, A-24, A-25, B-19, B-01, B-02, B-11, B-14, và A-17/B-18 chuyển phần còn hở sang B-21.
  - Bảng vòng 3 liệt kê đủ B-21 đến B-23 và A-28 đến A-30, vị trí đúng, trừ một chỗ: vị trí của B-23 bỏ sót testplan.md:28, là dòng chưa sửa.

| Finding | Chặn / không chặn và lý do | Vị trí + bằng chứng | Tác động | Cách kiểm lại | Trạng thái |
|---|---|---|---|---|---|
| B-21 | Vòng 3: chặn. Nay đã sửa theo phương án chính | design.md:24, 79, 81, 83-85, 87, 89; spec.md:9, 12; usecases.md:42; proposal.md:171; tasks.md:30, 43, 67; testplan.md:133-138, 140-143, 147-149, 442-443; traceability.md:21. Đối chiếu code: rotation.ts:76, index.ts:59 và :87, t08-auth-order.ci.mjs:78 (claim `session_id`), owner-store-key-rotation.sql:276-279 | Token của phiên cấp trước lúc đổi mật khẩu bị chặn kể cả khi vừa làm mới. Máy vừa ghép lại không bị chặn nhầm. Lỗ hổng do người tấn công tự chọn lúc làm mới token không còn | TC-09 (c1)–(c5) trong harness, TC-09 (d) trên staging, QRP-T01 | Đã sửa, xác nhận. Ghi chú còn lại ở B-25 và B-26 |
| B-22 | Vòng 3: không chặn. Nay đã sửa | design.md:32; testplan.md:223-231, gồm (l) BMP 12 và 40 byte, (m), (n), (o); tasks.md:59; traceability.md:31. 8000 × 6000 = 48 triệu, lớn hơn 40 triệu (design.md:217) | Bộ đọc dò byte gặp SOF ảnh thu nhỏ 160 × 120 trước SOF chính nên trượt (m). Đọc chiều cao có dấu nên trượt (n). Chỉ đọc khung logic nên trượt (o). Còn hai ghi chú không chặn: (1) spec chưa liệt kê marker SOF (C0–CF, trừ C4 DHT, C8, CC). Hiện thực coi C4 là SOF sẽ đọc nhầm kích thước khi DHT đứng trước SOF, và (l) chưa có JPEG progressive (SOF2) hay DHT trước SOF. (2) BMP có rộng ≤ 0 nên trả `null` | Thêm hai mẫu đó vào (l). Ghi rõ tập marker SOF và quy tắc rộng ≤ 0 ở design.md:32 | Đã sửa, xác nhận; còn ghi chú không chặn |
| B-23 | Vòng 3: không chặn. Phần chính đã sửa | Quy tắc mới ở testplan.md:24. TC-09 (d) ở :140, :142, :149; tasks.md:212. Còn lại: testplan.md:28 vẫn ghi "ghi lại Store Key mới nếu ca có đổi key", đúng dòng đã nêu ở vòng 3 (khi đó là :27), và đọc theo nghĩa đen thì trái :24. TC-09 (d) không nói Linh chép token của D1 lúc nào. Sau khi đổi key, SDK trên D1 làm mới thất bại và có thể xóa phiên khỏi bộ nhớ, nên access token, refresh token và token nhân viên phải được chép vào biến môi trường trước bước "Chủ A đổi key" | Key mới có thể bị ghi vào biên bản do hiểu sai dòng 28. Ca (d) có thể không chạy được nếu lấy token quá muộn | Sửa :28 thành "lưu key mới vào trình quản lý mật khẩu của Linh". Thêm thời điểm chép token vào bước đầu của (d) | Đã sửa phần chính; còn 2 ghi chú không chặn |
| B-24 (mới) | **Không chặn.** Cả hai thứ tự đều không tạo mã, nên không lộ quyền. Lỗi mới do bản sửa B-21 gây ra. Nội dung câu báo thuộc phạm vi reviewer A | Bước 3 (design.md:79) đứng trước bước 4 (:90). Dispatch đổi mật khẩu và xóa phiên trong khi lượt đổi vẫn `pending` (sql:228-229, 279); `applied` chỉ có ở :356. Phiên probe tự đăng xuất (index.ts:87). Vì vậy sau dispatch mọi máy hiện có nhận `AUTH_REQUIRED`, trong khi design.md:301, :237, usecases.md:44 và proposal.md:172 ghi "mọi máy … `PAIRING_ROTATION_PENDING`" cho đúng tình huống kéo dài tới khi người vận hành xử lý. Spec.md:12 có hai SHALL chồng nhau mà không quy định mã nào ưu tiên. TC-09 (b) (testplan.md:131) ghi "đã qua pha dispatch" nhưng không nói phiên của JWT còn hay đã xóa, nên không phân biệt được thứ tự. Ở vòng 3, token cũ còn tới được bước 4 | Câu báo sai trong tình huống lượt đổi kẹt sau dispatch. Người dùng làm theo câu `AUTH_REQUIRED` và hướng dẫn A-30 (usecases.md:47, design.md:260) sẽ gỡ ghép máy. Sau đó không ghép lại được: key cũ đã bị đổi, còn key mới chỉ giao khi `applied`. Máy mất POS sớm hơn hạn access token (tối đa 3.600 giây) | Chốt thứ tự và ghi vào spec R1. Khuyến nghị đưa kiểm `pending` lên trước bước 3; cách này vẫn không tạo mã. Nếu giữ thứ tự hiện tại thì sửa design.md:301, :237, usecases.md:44, proposal.md:172, và nói rõ không gỡ ghép khi chưa có key mới. Thêm TC-09 (b2): lượt `pending` sau dispatch, P1 đã xóa, mong đợi theo thứ tự đã chọn. Ghi rõ (b) dùng phiên còn sống. Nên xử lý trước QRP-T03 | Mở |
| B-25 (mới) | **Không chặn.** Kiểm sai thì RPC không tạo mã cho ai, nên không lộ quyền, nhưng chỉ phát hiện muộn | design.md:85, 145; tasks.md:30, 35-36, 43; testplan.md:442-443. Phạm vi T01 chỉ có script dùng khóa `service_role` và cấu hình trên dashboard. Với cấu hình API mặc định của Supabase, khóa này không chạy được `has_table_privilege` hay đọc `auth.sessions` qua REST; tôi chưa kiểm cấu hình staging. T01 chưa nêu vai trò chủ sở hữu hàm. `has_table_privilege` không kiểm quyền `usage` trên schema `auth`, cũng không kiểm RLS có ẩn dòng hay không. Nếu kết luận sai: RPC gặp `42501` và client đổi thành `AUTH_REQUIRED` (design.md:258), hoặc phép `exists` luôn sai. Harness chạy bằng vai trò đủ quyền nên không bắt được; chỉ TC-09 (d) ở QRP-T15 phát hiện. Thêm một điểm: design.md:81 viết 12.10 "không còn dòng `auth.sessions`", nhưng truy vấn 0 dòng trong hồ sơ T08 chạy sau lượt khôi phục mật khẩu, logout `global` của JWT worker và logout cục bộ, nên không tách riêng được tác động của lượt đổi mật khẩu. Bằng chứng trực tiếp là source Auth và `refresh_token_not_found` | Nếu T01 kết luận sai, QRP-T03 đến T13 được viết trên giả định sai, và mọi máy gặp `AUTH_REQUIRED` khi lên staging | T01 nêu kênh: Linh chạy truy vấn chỉ đọc trong SQL Editor của staging. Xác định vai trò qua `pg_proc.proowner` của một RPC `security definer` hiện có. Kiểm `has_schema_privilege(…,'auth','usage')`, `has_table_privilege(…,'auth.sessions','select')`, `rolbypassrls` của vai trò và `relrowsecurity` của bảng. Thêm vào TC-09 (d) truy vấn chỉ đọc đếm dòng `auth.sessions` của quán thử có `created_at < applied_at` (mong đợi 0; không cần token). Sửa câu ở design.md:81 | Mở |
| B-26 (mới) | **Không chặn.** Lỗi sẽ lộ ngay khi chạy test, không cho qua sai; claim lệch dạng chỉ có khi giả JWT, việc này cần khóa ký | design.md:79 dùng `auth.jwt() ->> 'session_id'`. Repo không dùng `auth.jwt()` ở đâu (`git grep` rỗng). Harness chỉ dựng `auth.uid()` (ownerProvisioning.setup.local.mjs:36-39). Candidate đọc claim qua `current_setting('request.jwt.claims', true)` (permission-compatibility-prepare.sql:41). QRP-T03 chỉ thêm bảng giả `auth.sessions` (tasks.md:67). Ngoài ra `auth.sessions.id` là uuid: ép claim không phải UUID sang uuid sẽ gây lỗi `22P02`, không trả `AUTH_REQUIRED` | Test hợp đồng lỗi "function does not exist". Claim lệch dạng trả lỗi chung thay vì mã đã đặc tả | Đọc claim theo cách của candidate hiện có, hoặc thêm stub `auth.jwt()` vào harness ở T03. So `s.id::text = claim` hoặc kiểm mẫu UUID trước. Thêm (c6): `session_id` không phải UUID, mong đợi `AUTH_REQUIRED` | Mở |

- **Verdict: APPROVE**
- **Lý do verdict và giới hạn:**
  - Finding chặn duy nhất của vòng 3, B-21, đã được sửa theo phương án kiểm phiên Auth còn tồn tại. Chuỗi dẫn chứng khớp code tại `29852a5`. TC-09 (c1)–(c5) bác bỏ được các hiện thực sai chính. Phương án dự phòng đúng ở mức spec, và bộ tài liệu bắt buộc review lại trước QRP-T03 nếu phải chuyển sang nó.
  - Không còn finding chặn. Mọi tình huống đã phân tích đều không tạo mã, nên không có cách nào để máy cũ tạo được mã.
  - Còn các mục không chặn:
    - B-24: thứ tự bước 3/4 làm sai câu báo và hướng dẫn ghép lại trong lượt đổi kẹt. Nên chốt trước QRP-T03; nội dung câu báo do reviewer A quyết.
    - B-25: kênh và độ đủ của phép kiểm quyền ở QRP-T01.
    - B-26: stub `auth.jwt()` và cách ép kiểu claim.
    - Ghi chú còn lại của B-22 (tập marker SOF, BMP rộng ≤ 0) và B-23 (testplan.md:28, thời điểm chép token trong TC-09 (d)).
  - Giới hạn:
    - Không chạy test hay `openspec validate`.
    - Quyền đọc `auth.sessions` và RLS trên staging chưa xác định.
    - Hành vi Auth dựa vào hồ sơ T08; hành vi auth-js theo hiểu biết của tôi, chưa đọc source.
    - Mọi kết luận về code đến từ việc đọc source tại `29852a5`.
  - Hash đo lại lúc kết thúc khớp toàn bộ 14 giá trị ở trên. Docs worktree vẫn ở HEAD `971a1caf42005684b277c6e719ddfa9ee29b6904`; code worktree ở `29852a5`, không có thay đổi.
