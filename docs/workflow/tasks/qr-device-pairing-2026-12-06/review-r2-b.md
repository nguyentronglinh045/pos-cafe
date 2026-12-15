# Review QRP-REV-B — add-qr-device-pairing / vòng spec 2

Lưu nguyên văn báo cáo của subagent reviewer ngày 06/12/2026. AI điều phối chỉ khôi phục các ký tự bị mã hóa khi chuyển (`&lt;`, `&gt;`, `&amp;`) và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

- **Vai trò:** subagent không tham gia tạo nội dung đang review.
- **Phạm vi:** giữ như vòng 1: bảo mật, phân quyền, kiểm thử, ranh giới quyền, khẳng định về code. Vòng này còn kiểm phần thay đổi của reviewer A nằm trong phạm vi đó.
- **Candidate đã kiểm:** docs `971a1caf42005684b277c6e719ddfa9ee29b6904`, các file chưa commit.
  - Cả 10 file khớp manifest. Đo lại lúc kết thúc review, hash không đổi: hồ sơ task `209d3126…`, `review-r1-a.md` `5f21d47d…`, `review-r1-b.md` `60505613…`, design `c7191bcd…`, proposal `b6cdbee7…`, spec `2974c5c3…`, tasks `41988d96…`, testplan `4cccba6f…`, traceability `a47af9e1…`, usecases `3bb36525…`.
  - Worktree code: HEAD = `29852a5ee910795e1203d6bbbf9c98214fa4d918`, `git status --short` trả 0 dòng.
- **Bản chép báo cáo vòng 1** (`review-r1-b.md`): **đúng nguyên văn.** So với bản gốc reviewer giữ ở `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\rev-b-r1-original.md`:
  - phần thân từ dòng 5 của bản lưu trùng byte với bản gốc từ dòng 2;
  - tiêu đề giữ nguyên, không có ký tự CR;
  - chỉ thêm dòng ghi chú ở dòng 3 (AI điều phối chỉ khôi phục `&lt;`, `&gt;`, `&amp;`) và các dòng trống.
- **Nguồn tự đọc:**
  - Đủ 7 artifact, hồ sơ task và bảng "Xử lý review".
  - Đối chiếu lại code:
    - `api/owner-otp.js:1-20`;
    - `scripts/project-preview.mjs:140-152` và `scripts/project-preview.test.mjs:92-159, 484-495`;
    - `handler.ts:145-159, 408-427`;
    - `rotation.ts:40-81`;
    - `owner-provisioning-readiness.sql:1-45`;
    - `owner-store-key-rotation.sql:4-61, 160-200, 336-360`;
    - `014_write_identity_and_ledger.sql:8-10, 160-171, 217-220`;
    - `scripts/idempotency-native-atomicity.mjs:18-22, 61-64`;
    - `StoreKeyRotationPanel.tsx:9-14, 165, 181-184, 205-260, 305-310`;
    - `useRotatedStorePairing.ts`;
    - `useAppStore.ts:1-12`;
    - `PasscodeScreen.tsx:131-140`;
    - `permissionErrors.ts:1-20`, `writeErrors.ts:1-12`.
- **Kiểm tra tự thực hiện:**
  - Đo `sha256sum` hai lần.
  - Dùng `git rev-parse` và `git status` ở hai worktree.
  - So nguyên văn bản chép vòng 1.
  - Tự tính lại từng bước TC-QRP-17 theo design.
  - Không chạy test, không tự chạy `openspec validate`, không gọi mạng, không chạm staging.
- **Chưa kiểm:**
  - Hành vi GoTrue: `iat` ghi bằng giây nguyên; `admin.updateUserById` đổi mật khẩu có thu hồi refresh token không; magic link token có bị lượt sau thay không. Các điểm này nêu theo hiểu biết của reviewer.
  - Khả năng giả `x-vercel-forwarded-for`.
  - Không đọc `review-r1-a.md`. Phần thay đổi của A chỉ được kiểm qua nội dung candidate.
- **Phần thay đổi của reviewer A, trong phạm vi B:**
  - **Đọc token khi có `hashchange`** (design.md:153-160, spec.md:55): đạt.
    - Mỗi lần đọc đều `replaceState` trước khi xử lý. Cờ tắt thì không lưu gì.
    - Token chỉ nằm trong bộ nhớ: `useAppStore` dùng `create` của zustand, không có middleware lưu trữ.
    - Không mở thêm bề mặt tấn công đáng kể, vì trang khác vẫn điều hướng được tab tới link mã bằng điều hướng thường.
  - **Luồng nhập ảnh kiểm lại phiên quán** (design.md:10, tasks.md:105, TC-14(d)(e)): đạt.
  - **`write_clock`:** đạt. Hàm có thật (014:9-10) và harness thay được (`idempotency-native-atomicity.mjs:20`, khôi phục ở :63).
  - **Chặn khi có lượt đổi key `pending`:** đạt (TC-09(b)).
  - **Khóa ngoại ghép** `(store_id, issued_by)` (design.md:55): đạt, cùng mẫu với `employee_sessions` (014:162-170).
  - **Claim `iat`:** đúng hướng nhưng chưa đúng hẳn mục đích. `iat` là giờ cấp access token, không phải giờ đăng nhập. Quy tắc dựa vào một giả định chưa ghi và sai ở biên cùng giây. Xem B-18.
- **Cách xử lý B-01: đủ để đóng ở mức spec.**
  - Hệ quả đã ghi đúng và đủ.
  - Có cổng chặn trước QRP-T15 và trước phát hành, và không ai chấp nhận rủi ro thay Linh.
  - Cổng đặt trước T15 là đúng chỗ: bật cờ Edge trên staging dùng chung là bật phía server cho mọi quán trên staging, kể cả quán tạo từ bản demo (api/owner-otp.js:4-5).
  - Câu trả lời (a) hay (b) là quyết định của Linh, ngoài quyền reviewer.

| Finding | Chặn / không chặn và lý do | Vị trí + bằng chứng | Tác động | Cách kiểm lại | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| B-01 | Vòng 1 chặn. Vòng 2 không còn chặn ở mức spec | DEC-QRP-03 (proposal.md:86-94) ghi đủ: mã hiện khoảng 35 phút, không hủy sớm được, PIN không giới hạn thử (suspension.sql:118-127), roster đọc được (:109-116). Rủi ro ở design.md:275-280. Q-QRP-02 ở proposal.md:183-185. Ranh giới phát hành ở proposal.md:51, 198. Điều kiện T15 ở tasks.md:205-206 và testplan.md:22 | Rủi ro vẫn còn trong sản phẩm cho tới khi Linh chọn (a) hoặc (b). Spec không còn ghi sai hệ quả và không có bước nào chạm staging hay phát hành trước câu trả lời. Câu chữ T15 chỉ ghi "đã trả lời", chưa ghi rằng nếu chọn (a) thì change PIN phải áp xong trước | Ghi ngày và lựa chọn của Linh vào proposal. Không chặn: sửa điều kiện T15 thành "Linh đã trả lời Q-QRP-02; nếu chọn (a) thì change giới hạn PIN đã áp trên staging" | Đã sửa, xác nhận ở mức spec. Q-QRP-02 chờ Linh |
| B-02 | Vòng 1 chặn. Nay đã sửa | Bảng hợp đồng cổng ở design.md:135-149. Ánh xạ `A_SEND_UNAVAILABLE` ở :243-245. TC-27 ở testplan.md:419-436: (a) `deepEqual` khi Edge trả trường lạ, (b) bốn cặp mã và HTTP, (c) cặp lệch, mã lạ, JSON hỏng, exception, (d) dựng lại body và bỏ header. tasks.md:93, 97 | Bác bỏ được cổng chuyển nguyên body, làm rơi 429 hoặc chuyển body của client. Còn trống: `storeNo` sai kiểu chưa có ca, nhưng client sẽ thấy lệch số quán và đăng xuất | Không chặn: thêm vào TC-27(c) `storeNo` = 0, `"12"`, 1.5 và `tokenHash` có ký tự ngoài mẫu | Đã sửa, xác nhận |
| B-03 | Vòng 1 chặn. Nay đã sửa | Cờ chỉ cho Preview không có khóa demo: design.md:25, :142; proposal.md:172-175; tasks.md:81; spec.md:147. TC-27(e) ở testplan.md:426, 433 ghi "khóa demo công khai hợp lệ", khớp `publicDemoClientKey` (api/owner-otp.js:10-15) | Cổng chặn `redeemPairingCode` trên demo, đó là chốt chặn thật. TC-23(c) ghi chế độ build chưa khớp code, xem B-20 | Xem B-20 | Đã sửa, xác nhận |
| B-04 | Vòng 1 chặn. Nay đã sửa | TC-12 (c1)–(c5) ở testplan.md:172-176, mong đợi 0 lời gọi RPC và 0 bản ghi đếm ở :188. Edge chạy `verifyIngress` trước khi kiểm token và trước database (design.md:110). Code so độ lệch theo mili giây `> 30_000` (handler.ts:153), nên ca lệch 30,001 giây đúng là bị từ chối | Hiện thực bỏ qua bước kiểm HMAC hoặc độ lệch giờ sẽ trượt ca kiểm | Không cần thêm | Đã sửa, xác nhận |
| B-05 | Vòng 1 chặn. Nay đã sửa | RPC trả `storeId` (design.md:97). Edge kiểm `user.id` và `verification_type` (:113-114). Client chỉ cho một lượt đổi mã và tự thử lại đúng một lần (:175-177). Entropy và hạn token ghi ở :270-274. TC-25 (a)–(e) ở testplan.md:392-396. TC-07(c)(d) | Spike đã đo được các giả định của DEC-QRP-10. Kết quả thật còn chờ QRP-T01 | T01 cập nhật design nếu kết quả khác giả định (tasks.md:41) | Đã sửa, xác nhận ở mức spec |
| B-06 | Vòng 1 chặn. Nay đã sửa | Fixture A1 và A2 ở testplan.md:10-11. TC-20 (b)–(f) ở :323-327, mong đợi ở :332-335. TC-01 dùng A1. Mã `PIN_CHANGE_REQUIRED` đến từ hàm dùng chung. Tham số `true` là `p_lock`, nhánh kiểm đổi PIN luôn chạy (readiness.sql:22-23) | Hiện thực kiểm theo vai trò sẽ trượt ca (d) hoặc (e) của TC-20 | Không cần thêm | Đã sửa, xác nhận |
| B-07 | Vòng 1 chặn. Nay đã sửa | design.md:21 trỏ readiness.sql:4-44, có đủ sáu mã. Đã đối chiếu từng mã ở :8, 16, 20, 23, 26, 40. Ánh xạ 401/`42501` ở design.md:241. usecases.md:35-44; traceability.md:54-59; TC-15 (d)–(g) ở testplan.md:238-241, 247-250 | Không còn mã thiếu câu thông báo hay thiếu ca kiểm | Không cần thêm | Đã sửa, xác nhận |
| B-08 | Vòng 1 chặn. Nay đã sửa | proposal.md:7-9 ghi 32 ký tự và hai dạng tiền tố. Dò rò `S_A`, `12-S_A`, `0012-S_A` không phân biệt hoa thường (testplan.md:6, 17). usecases.md:97 | Key bị lộ ở bất kỳ dạng nào đều làm trượt TC-21 | Không cần thêm | Đã sửa, xác nhận |
| B-09 | Vòng 1 chặn. Nay đã sửa | Cửa sổ đếm và nguồn giờ ở design.md:73, 87-88. TC-16 ở testplan.md:259-262. TC-17 ở :268-285. Tự tính lại: bước 2 đếm 29, ghi rồi thành công; bước 3 đếm 30 thì chặn; bước 4 cửa sổ từ T0−0,001 s vẫn còn 30; bước 5 cửa sổ từ T0 còn 29 nên được xử lý | Hiện thực chặn từ yêu cầu thứ 30, hoặc dùng `>=` cho cửa sổ, đều trượt ca kiểm. Giờ tiêm được thật qua `write_clock` | Không cần thêm | Đã sửa, xác nhận |
| B-10 | Vòng 1 chặn. Nay đã sửa | tasks.md:31-36: Linh tự chạy script, AI không thấy khóa, Linh tự đọc dashboard, chỉ gọi cho email quán thử, cuối spike chạy `admin.signOut`. Tiền điều kiện TC-25 ở testplan.md:387-390, bước (e) ở :396 | Khóa `service_role` không đi qua chat hay transcript | Không cần thêm | Đã sửa, xác nhận |
| B-11 | Không chặn | IPv6 gộp theo /64 (design.md:86, :62-65). Rủi ro ghi ở :291-295. Không làm kiểm `Origin` hay content-type mà ghi thành rủi ro. design.md:295 viết "Màn PIN sau khi ghép là nơi người dùng thấy mình đang ở quán nào", nhưng màn PIN chỉ hiện "Cửa hàng #0012" (PasscodeScreen.tsx:133), không có tên quán | Người dùng chỉ thấy số quán, nên khó nhận ra mình đã bị ghép vào quán lạ | Sửa câu ở design.md:295 thành "số quán". Kiểm Origin vẫn là lựa chọn mở | Đã xử lý bằng ghi rủi ro; còn một câu cần chỉnh |
| B-12 | Không chặn | spec.md:55 ghi "trước khi gửi yêu cầu đổi mã", khớp TC-04. Rủi ro ở design.md:283-289. Phạm vi TC-21 ở testplan.md:353 | Không còn mâu thuẫn câu chữ | — | Đã sửa, xác nhận |
| B-13 | Không chặn | Đã có ngưỡng 40 triệu điểm ảnh và ca GIF (design.md:203; TC-13(g)(h) ở testplan.md:203-204), nhưng bước kiểm nằm sau bước giải mã | Xem B-19 | Xem B-19 | Đã sửa một phần |
| B-14 | Không chặn | Có lượt đổi key `pending` thì không cấp và không đổi được mã (design.md:80, 95). Đổi mã khóa `for share` dòng quán (:91). TC-09(b) ở testplan.md:129, 133. Còn khe chưa ghi: pha dispatch có thể đổi mật khẩu và đăng xuất mọi phiên sau khi RPC đổi mã commit nhưng trước `generateLink` hoặc `verifyOtp` (design.md:112-115). Phiên cấp ngay sau đó sống qua lượt đổi key | Cửa sổ chỉ vài trăm ms và chỉ chủ quán kích hoạt được đổi key, nên rất khó khai thác | Ghi khe này vào mục Rủi ro | Đã sửa, xác nhận; còn ghi chú |
| B-15 | Không chặn | design.md:20, 113, 125 | — | — | Đã sửa, xác nhận |
| B-16 | Không chặn | Điều kiện chung cho ca staging ở testplan.md:20-28. Môi trường và việc xin phép cài đặt cho T03 ở tasks.md:64-67 | — | — | Đã sửa, xác nhận |
| B-17 | Không chặn | traceability.md:10, 15, 20, 27. Câu thông báo `AUTH_REQUIRED` lấy từ StoreKeyRotationPanel.tsx:10 (design.md:232). Đã đối chiếu cả :11-12, permissionErrors.ts:6, :18 và writeErrors.ts:8 | — | — | Đã sửa, xác nhận |
| B-18 | **Chặn.** Hai lý do: TC-09(c) không bác bỏ được hiện thực sai ở biên, và chính quy tắc trong design vi phạm QRP-R1 ở biên đó (phạm vi race khi đổi key) | **Quy tắc:** design.md:79 chặn khi `applied_at > to_timestamp(iat)`. QRP-R1 (spec.md:9) chỉ chặn phiên cấp *trước* lần đổi key. **Biên cùng giây:** `iat` tính bằng giây nguyên (theo hiểu biết của reviewer về GoTrue), còn `applied_at` có phần micro giây (owner-store-key-rotation.sql:356). Edge trả key ngay khi lượt đổi key sang `applied` (handler.ts:423-425). Client gỡ ghép rồi đăng nhập lại ngay (useRotatedStorePairing.ts:21-23). **Giả định an toàn:** `iat` đổi sau mỗi lần refresh. Quy tắc chỉ chặn được máy cũ nếu refresh token đã bị thu hồi khi `admin.updateUserById` đổi mật khẩu ở pha dispatch (rotation.ts:76, index.ts:59). design.md:79 không ghi giả định này. TC-09(c) (testplan.md:130, 134) dựng JWT giả; phần staging chỉ chạy (a) (:135). **Thiếu `iat`:** `to_timestamp(null)` cho kết quả null, nên RPC cho qua | Ngay sau khi đổi key, đúng lúc chủ quán cần ghép lại mọi máy bằng QR, máy chủ quán có khả năng cao rơi vào cùng giây với `applied_at` (ước lượng, chưa đo). Khi đó máy nhận "Phiên ghép thiết bị không còn hợp lệ. Vui lòng ghép lại." cho tới lần refresh kế tiếp, tối đa 1 giờ. Panel đổi key hiện gỡ ghép máy khi gặp `AUTH_REQUIRED` (StoreKeyRotationPanel.tsx:165). Nếu panel QR làm theo, chủ quán phải gõ lại key 32 ký tự. Nếu giả định thu hồi refresh token sai, máy giữ phiên cũ chỉ cần refresh là qua bước 3, và không ca nào phát hiện | **Điều kiện:** chặn khi `iat` thiếu, hoặc khi `iat` không muộn hơn giây chứa `resolved_at` của lượt dispatch `confirmed` (owner-store-key-rotation.sql:47-58). Tối thiểu dùng `to_timestamp(iat) < date_trunc('second', applied_at)`. Có thể dùng `amr[].timestamp` (giờ đăng nhập, giữ nguyên qua refresh), cũng phải xử lý làm tròn. **Giả định:** ghi vào bước 3 và mục Rủi ro; đây là cùng giả định với `session_warning_until` (sql:357) và với câu ở StoreKeyRotationPanel.tsx:307-309. **TC-09(c):** thêm ba ca: token cấp sau mốc trong cùng giây thì thành công; `iat` trước mốc thì `AUTH_REQUIRED`; JWT thiếu `iat` thì `AUTH_REQUIRED`. **Staging:** thêm vào TC-09 một phiên tạo trước lượt đổi key; sau `applied`, refresh của phiên đó thất bại và access token còn hạn nhận `AUTH_REQUIRED`; máy chủ quán vừa tự ghép lại tạo được mã ngay | Mở |
| B-19 | **Không chặn.** Đây là DoS trên chính máy người nhập ảnh, như B-13 | design.md:202-203: bước 3 gọi `createImageBitmap`, giải mã toàn bộ ảnh; bước 4 mới so ngưỡng 40 triệu điểm ảnh. TC-13(g) (testplan.md:203, 207) chỉ kiểm "không vẽ lên canvas" | Ngưỡng điểm ảnh không giới hạn được bộ nhớ. Một PNG một màu dưới 10 MB có thể khai 20000 × 20000 điểm ảnh; giải mã cần khoảng 1,6 GB và làm sập tab, nhất là trên Safari iOS. TC-13(g) vẫn đạt với hiện thực này vì ảnh 48 triệu điểm ảnh giải mã được trên máy bàn | Đọc kích thước từ header ảnh (IHDR của PNG, SOF của JPEG, logical screen của GIF, VP8/VP8L/VP8X của WebP, header BMP) trước khi giải mã. Thêm ca: PNG dưới 10 MB khai 20000 × 20000 thì báo `PAIRING_IMAGE_UNREADABLE` và có 0 lời gọi `createImageBitmap` | Mở |
| B-20 | **Không chặn.** Ranh giới phát hành đã khóa đúng (design.md:25, tasks.md:81) và chốt chặn thật ở cổng đã có ca đúng (TC-27(e)) | TC-23(c) (testplan.md:369, 373) liệt kê ba chế độ "Preview không có khóa demo, Preview có khóa demo, Production". `publicDemoClientKey` chỉ trả khóa khi `VERCEL_ENV=production` và có đủ bộ biến demo (api/owner-otp.js:10-15). Vì vậy "Preview có khóa demo" thực chất là Preview thường, và hiện thực đúng theo mẫu `env.VERCEL_ENV==='preview'&&!demoKey` (project-preview.mjs:150) sẽ bật cờ ở chế độ này. "Production" thiếu bộ biến demo thì hàm ném `BUILD` (project-preview.mjs:142; test hiện có ở project-preview.test.mjs:93-96) | Hiện thực đúng sẽ trượt ca, nên người viết test dễ "sửa" sai, chẳng hạn xét biến thô `POS_PUBLIC_DEMO_CLIENT_KEY`. Nếu hiểu "Production" theo nghĩa chữ, bản build demo thật không được kiểm `VITE_QR_PAIRING` | Ghi lại ba chế độ: (1) Preview với cấu hình hợp lệ thì có `VITE_QR_PAIRING=1` và `VITE_PUBLIC_APP_ORIGIN`; (2) bản demo công khai, dùng đúng bộ biến ở project-preview.test.mjs:149-159, thì không có hai biến này; (3) production thiếu bộ biến demo thì ném `BUILD` | Mở |

- **Verdict: CHANGES_REQUESTED**
- **Lý do verdict và giới hạn:**
  - Cả 10 finding chặn của vòng 1 (B-01 đến B-10) đã sửa ở mức spec. B-01 đóng ở mức spec; câu trả lời Q-QRP-02 thuộc quyền Linh.
  - Còn 1 finding chặn mới, **B-18**, phát sinh từ bản sửa về claim `iat`. Sửa chỉ cần ba việc: đổi điều kiện so sánh, ghi giả định, thêm ca biên và một bước kiểm trên staging. Không phải đổi quyết định của Linh.
  - Các điểm không chặn:
    - finding mới B-19, B-20;
    - ghi chú câu chữ T15 trong B-01;
    - thêm ca `storeNo` sai kiểu trong B-02;
    - câu về màn PIN trong B-11;
    - khe TOCTOU sau RPC đổi mã trong B-14.
  - Nhận định về GoTrue trong B-18 và B-14 dựa trên hiểu biết của reviewer, chưa kiểm trên staging: `iat` bằng giây nguyên, đổi mật khẩu bằng admin API thu hồi refresh token, magic link token chưa dùng không bị xóa khi đăng xuất. B-18 vẫn đứng ngay cả khi giả định thu hồi đúng, vì phần biên cùng giây không phụ thuộc giả định đó.
  - Không chạy test nào. Mọi kết luận về code đến từ việc đọc source tại `29852a5`.
