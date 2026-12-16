# Review QRP-REV-A — add-qr-device-pairing / vòng spec 2

Lưu nguyên văn báo cáo của subagent reviewer ngày 06/12/2026. AI điều phối chỉ khôi phục các ký tự bị mã hóa khi chuyển (`&lt;`, `&gt;`) và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

- **Vai trò:** subagent không tham gia tạo nội dung đang review. Tôi chỉ đọc. Tôi không sửa file nào của repo, không gọi mạng và không chạm Supabase hay staging. Tôi chỉ ghi file tạm vào scratchpad của phiên, gồm script đối chiếu và bản trích báo cáo vòng 1.
- **Phạm vi/tiêu chí được giao:**
  - Kiểm lại A-01 đến A-16 trong phạm vi cũ: nghiệp vụ, toàn vẹn dữ liệu, nhất quán spec, khẳng định về code.
  - Tìm lỗi mới do bản sửa gây ra.
  - Kiểm delta do reviewer B gây ra về mặt nhất quán: cổng `/api/owner-otp`, chặn demo, Q-QRP-02, TC-25, TC-27, TC-28.
  - Đánh giá hai lựa chọn tác giả tự làm: (1) điều kiện `iat` trước `applied_at` thì báo `AUTH_REQUIRED`; (2) có lượt đổi key `pending` thì không tạo và không đổi mã.
  - Kiểm `review-r1-a.md` có đúng nguyên văn báo cáo vòng 1 không.
- **Candidate đã kiểm:**
  - Docs `D:/Workspace/pos-cafe-de-tai-docs-local` tại HEAD `971a1caf42005684b277c6e719ddfa9ee29b6904`, các file chưa commit.
  - Code `D:/Workspace/pos-cafe/.claude/worktrees/store-key-qr-login-35294f` tại `29852a5ee910795e1203d6bbbf9c98214fa4d918`, worktree sạch.
  - Tôi tính lại SHA-256 của 10 file và so tự động với 10 hash trong lời giao. Cả 10 khớp: hồ sơ task `209d3126…87a7`, `review-r1-a.md` `5f21d47d…7037`, `review-r1-b.md` `60505613…dbae`, design `c7191bcd…46f3`, proposal `b6cdbee7…06f6`, spec `2974c5c3…1315`, tasks `41988d96…f8c1`, testplan `4cccba6f…3735`, traceability `a47af9e1…e5bf`, usecases `3bb36525…a966`.
- **Nguồn tự đọc:**
  - Toàn văn 7 artifact và hồ sơ task vòng 2.
  - Bản vòng 1 trong `qrp-r1/` để so delta; `review-r1-b.md` phần B-01 đến B-03 và B-14.
  - `docs/limitations.md:32,34`; `docs/workflow/README.md:68–74`.
  - Code:
    - `App.tsx:40–141`, `useRotatedStorePairing.ts`, `StoreKeyRotationPanel.tsx:9–14,266–293`.
    - `api/owner-otp.js` toàn file; `handler.ts:36–48,405–431`; `index.ts:1–80`; `config.toml:1–6`.
    - `owner-provisioning-readiness.sql:1–46`, `owner-provisioning-suspension.sql:105–130`, `permission-read.sql:1–20,45`, `owner-store-key-rotation.sql:7–37,112–200,318–362`.
    - `owner-provisioning-bundle.mjs:1–12`, `project-preview.mjs` (grep, dòng 140–152), `project-public-demo.mjs:1–20`.
    - `017_permission_catalog_bridge.sql:52–57`, `permissionOverrides.test.ts:38–41`.
    - `ownerRecoveryPort.ts:15–24`, `runtimePorts.ts:100–126`, `PasscodeScreen.tsx:89–148`, `LandingScreen.tsx:22–30`.
    - Grep trong `sessionFlow.ts` và `employeeCredential.ts`.
- **Kiểm tra tự thực hiện:**
  - `git rev-parse HEAD` ở cả hai worktree cho kết quả như trên.
  - `sha256sum` 10 file đều khớp.
  - `openspec validate add-qr-device-pairing --strict` báo "Change 'add-qr-device-pairing' is valid".
  - **Nguyên văn `review-r1-a.md`:** tôi trích báo cáo vòng 1 từ transcript của chính phiên này rồi `diff` với file. Thân báo cáo trùng hoàn toàn. Khác biệt duy nhất là 3 dòng thêm sau tiêu đề (dòng trống, câu ghi chú lưu trữ, dòng trống) và ký tự xuống dòng ở cuối file. Kết luận: file **đúng nguyên văn**, câu ghi chú lưu trữ tả đúng phần đã thêm.
  - Script đối chiếu R/UC trong dòng tiêu đề từng TC với hai bảng truy vết: không lệch.
  - Grep phần sót của vòng 1: không còn regex dạng `\d{4}-…`, `settings-pairing-section`, "chỉ tạo mã khi hết hạn" hay "luôn trỏ". `pos-cafe-azure` không còn trong candidate; bản vòng 1 có ở spec:36–37, tasks:53, usecases:111.
  - Tôi tính tay lại TC-17 bước 1–8 và TC-18 (a), (a').
  - Kiểm lại các khẳng định B thêm vào cho Q-QRP-02:
    - Định nghĩa cuối của `permission_start_session` là `suspension.sql:118`, không đếm lần sai. Ngoài nó chỉ còn bản gốc ở `permission-identity.sql:226`.
    - PIN theo mẫu `^[0-9]{6}$`.
    - Danh sách nhân viên ở dòng 109–116.
- **Chưa kiểm:**
  - Không chạy test hay build.
  - Chưa xác nhận trên Auth thật rằng `iat` là số giây nguyên và do đồng hồ của Auth cấp; QRP-T01 phải xác nhận.
  - Chưa thử trên trình duyệt hành vi của `hashchange` và `queryClient.clear()`.
  - Không đánh giá các finding B-xx đã đóng hay chưa, và không đánh giá bảo mật sâu (khe TOCTOU quanh `generateLink`, entropy). Phần này thuộc reviewer B.
  - Không đọc `docs/workflow/tasks/README.md` (+2 dòng chỉ mục).

| Finding | Chặn / không chặn và lý do | Vị trí + bằng chứng | Tác động | Cách kiểm lại | Trạng thái |
|---|---|---|---|---|---|
| A-01 Store Key mô tả sai, mẫu dò rò sai | Chặn ở vòng 1, nay đóng | proposal.md:7–9 tả đúng 32 ký tự, có hoặc không đệm số quán (handler.ts:137–147, 235, 425). testplan.md:6,17 dò `S_A`, `12-S_A`, `0012-S_A`, không phân biệt hoa thường. usecases.md:97,152 | — | Grep đã chạy | Đã sửa, xác nhận |
| A-02 Phiên cũ sau đổi key vẫn tạo mã | Chặn ở vòng 1, nay đóng phần nghiệp vụ | design.md:79 (bước 3), :281 (Rủi ro đã sửa câu); spec.md:9; usecases.md:12,42; TC-09(c), TC-15(d). Tiền đề "phiên cũ không làm mới được" có ở limitations.md:34 | Điều kiện so giờ sai ở biên | Xem A-17 | Đã sửa theo hướng (a); sinh lỗi mới A-17 |
| A-03 Token chỉ đọc lúc khởi động | Chặn ở vòng 1, nay đóng | spec.md:55,74; design.md:153–177, 257; usecases.md:118,210,222 (ghi đúng việc mất phiên nhân viên khi tải lại, khớp employeeCredential.ts:3); TC-11 (:158–165); TC-14(a)–(c) dựng được nhờ `hashchange` | Thứ tự xét trong bảng điều phối còn mơ hồ | Xem A-23 | Đã sửa, xác nhận |
| A-04 Lối nhập ảnh không chặn máy đã ghép | Chặn ở vòng 1, nay đóng | spec.md:82,100; design.md:10–12; usecases.md:164,179,188; TC-14(d),(e) | Một kỳ vọng phụ của TC-14(d) sai | Xem A-18 | Đã sửa; sinh lỗi mới A-18 |
| A-05 Mốc thời gian mâu thuẫn | Chặn ở vòng 1, nay đóng | "Chưa tới 30 phút" đã thống nhất (spec.md:29,34; usecases.md:26; design.md:189; TC-18). TC-13 tách kỳ vọng theo ca (:206–208). Cửa sổ `> now − 10 phút` (spec.md:125; proposal.md:165). Hai RPC đọc `write_clock()` (design.md:73); TC-16 có biên 299,999/300,000. TC-17 bước 1–8 tính tay đều khớp | — | — | Đã sửa, xác nhận |
| A-06 R9 trái design | Chặn ở vòng 1, nay đóng | spec.md:125–127 khớp design.md:85–89,110–111; TC-11 (:163–164); TC-12 (:188) | — | — | Đã sửa, xác nhận |
| A-07 Truy vết khai phủ sai | Chặn ở vòng 1, nay đóng | TC-06(b),(c) (:89–95); TC-28; tiêu đề TC-03 (:57); traceability.md:10,15,20–28; tasks.md:70. Script đối chiếu không thấy lệch | Vế mới của R5 chưa có ca | Xem A-25 | Đã sửa, xác nhận |
| A-08 UC-01 thiếu mã lỗi | Chặn ở vòng 1, nay đóng | design.md:21 trỏ đúng bản có hiệu lực (readiness.sql:4–44, thứ tự áp trong bundle.mjs:6–8). usecases.md:37–44. Câu thông báo khớp StoreKeyRotationPanel.tsx:10–12, permissionErrors.ts:6,18, writeErrors.ts:8 | — | — | Đã sửa, xác nhận |
| A-09 Sai nguồn của DEC-QRP-10 | Chặn ở vòng 1, nay đóng | proposal.md:143–146 ghi lượt 6. Số lượt 1–6 ở các DEC khớp nguyên văn lời giao vòng 1 | — | — | Đã sửa, xác nhận |
| A-10 Tên data-testid | Không chặn, nay đóng | `settings-section-pairing` có ở design.md:15, usecases.md:18, testplan.md:35,51, tasks.md:133 | — | — | Đã sửa |
| A-11 Khóa ngoại và khóa dòng | Không chặn, nay đóng | design.md:55, 91 | — | — | Đã sửa |
| A-12 Hợp đồng cổng thiếu | Không chặn, nay đóng | design.md:135–149; TC-27; tasks.md:93 | Câu tả hiện trạng cổng còn sai | Xem A-20 | Đã sửa; sinh lỗi mới A-20 |
| A-13 Dẫn nguồn và câu chữ | Không chặn, đóng phần dẫn nguồn | proposal.md:15,76,95; design.md:18,22. Riêng DEC-QRP-07 được "sửa" bằng cách đổi nội dung quyết định Linh đã nhận | — | Xem A-19 | Đã sửa; sinh lỗi mới A-19 |
| A-14 Chi tiết UX | Không chặn, nay đóng | spec.md:15; design.md:167–171,185,195; usecases.md:81,223; TC-05 (:79) | Còn một điểm: máy của quán tạm ngưng không có lối gỡ ghép (App.tsx:84–97), nên việc bỏ token im lặng ở usecases.md:225 là ngõ cụt. Nên ghi thành giới hạn | — | Đã sửa; còn ghi chú không chặn |
| A-15 Task chưa nhận hết TC | Không chặn, sửa một phần | tasks.md:106,127,138 | Còn sót TC-07(a), TC-21, TC-22 | Xem A-25 | Sửa một phần |
| A-16 Hồ sơ task thiếu mục bàn giao | Không chặn, nay đóng | qr-device-pairing-2026-12-06.md:43–58 | — | — | Đã sửa |
| A-17 Điều kiện "phiên cấp trước lần đổi key" so hai mốc khác độ chính xác | Chặn: lỗi đúng-sai trong điều kiện mới thêm cho A-02, và TC không bắt được | design.md:79 so `applied_at > to_timestamp(iat)`. `applied_at` lấy từ `clock_timestamp()`, chính xác tới micro giây (owner-store-key-rotation.sql:332,356). `iat` của access token Auth là số giây nguyên, do đồng hồ của Auth cấp chứ không phải đồng hồ DB (cần QRP-T01 xác nhận). Edge trả key ngay khi lượt đổi chuyển `applied` (handler.ts:424–426). Nút "Dùng key mới trên máy này" ghép lại ngay khi bấm (StoreKeyRotationPanel.tsx:280; useRotatedStorePairing.ts:21–23). TC-09(c) chỉ thử `iat` trước hoặc sau rõ ràng (testplan.md:130,134) | Máy vừa ghép lại bằng key mới trong cùng giây với `applied_at`, hoặc khi đồng hồ Auth chậm hơn DB, bị báo "Phiên ghép thiết bị không còn hợp lệ. Vui lòng ghép lại." tới lần làm mới token (TTL 3.600 s). E2E tự bấm nút ngay rất dễ rơi vào trường hợp này | So cùng độ chính xác, ví dụ `to_timestamp(iat) < date_trunc('second', applied_at)`, hoặc so với mốc Auth xác nhận đổi mật khẩu. Thêm ca biên vào TC-09(c): `applied_at = T+0,7 s` và `iat = T` thì tạo được mã; `iat = T−1` thì `AUTH_REQUIRED`. Ghi giả định lệch giờ giữa Auth và DB vào Rủi ro, đo ở QRP-T01 | Mở |
| A-18 TC-14(d) khẳng định sai hành vi hiện tại của App | Chặn: khẳng định sai về code; kỳ vọng sẽ không đạt và không task nào nhận sửa | testplan.md:226 ghi "Query trả phiên quán B thì app rời màn ghép như hiện nay". Thực tế App.tsx:65 chỉ chuyển sang `passcode` khi `screen === "landing"`; máy đã ghép đang ở `storePairing` thì đứng lại. design.md:12–13 cũng không đổi điều hướng này | Test fail, hoặc implementer tự thêm điều hướng ngoài design | Chọn một: (1) sửa kỳ vọng thành "vẫn ở màn ghép, nút nhập ảnh tắt, không gọi đổi mã"; (2) thêm điều hướng `storePairing → passcode` khi đã có phiên quán vào bảng đối chiếu main, QRP-T07 và TC | Mở |
| A-19 DEC-QRP-07 không còn ghi đúng phương án Linh đã nhận; việc thu hẹp phát hành chưa thành câu hỏi | Chặn: sai so với quyết định chủ dự án đã nhận, và ghi căn cứ ủy quyền không đúng (workflow README:73) | Ghi chú ngữ cảnh trong lời giao vòng 1: AI đã giải thích "link không đổi" là QR trỏ về `pos-cafe-azure.vercel.app`, và Linh nhận ở lượt 5. Bản vòng 1 có domain này. Ở vòng 2: DEC-QRP-07 mục 1 thành "origin chính đã cấu hình cho bản build; không cấu hình thì origin đang mở" (proposal.md:117) nhưng vẫn ghi là phương án Linh xác nhận (:115). tasks.md:81 ghi "Không đặt origin của bản demo"; proposal.md:51,198 không bật trên demo; :180 ghi "Không còn câu hỏi chặn phần đặc tả". Domain chính (project-public-demo.mjs:9) không còn ở đâu trong bộ. Nhãn "AI tự chọn trong phạm vi Linh ủy quyền" (proposal.md:57,154) phủ cả mục Phát hành và hai ràng buộc đổi key (:169–175), trong khi lượt 4 chỉ giao AI phương án giữ link web chính | Linh duyệt QRP-T00 có thể hiểu mình nhận đúng phương án cũ, trong khi change này không đưa QR lên domain chính | Giữ DEC-QRP-07 đúng như đã trình bày ở lượt 5 (domain chính). Ghi riêng chỗ change này lệch và lý do (B-03). Thêm câu hỏi cho Linh, ví dụ Q-QRP-03: "chỉ bật Preview trong change này, domain chính để task phát hành", hoặc thành mục bắt buộc trả lời ở QRP-T00. Đổi nhãn ở :57 và tiêu đề DEC-QRP-11 cho các mục hành vi và phạm vi thành "AI đề xuất, chờ Linh chốt". Không yêu cầu bỏ giới hạn Preview, vì nó khớp cách cổng đang chặn action nhạy cảm trên demo (owner-otp.js:76) | Mở |
| A-20 Câu tả hiện trạng cổng sai tập HTTP | Chặn: khẳng định sai về code (chỉ cần sửa một cụm từ) | design.md:18 ghi "lỗi chỉ đi qua với HTTP 400/409/503". Thực tế owner-otp.js:124 cho thêm 401 và 403 với action có xác thực quán; luồng quên key chỉ cho 400 với hai mã (:107–110). Câu này lặp lại cách diễn đạt chưa chính xác ở A-12 vòng 1 của chính tôi | Trích sai nếu dùng design làm nguồn báo cáo | Sửa thành "400/409/503 với action ẩn danh; thêm 401/403 với action có phiên quán; quên key chỉ 400" | Mở |
| A-21 R2 trái design, UC và TC-18(b) khi tab bị ẩn | Chặn: mâu thuẫn giữa các artifact. Lỗi có từ vòng 1, tôi đã bỏ sót | spec.md:31: không thỏa điều kiện thì "dừng làm mới, ẩn mã đã hết hạn và hiện nút 'Hiện mã mới'". Nhưng design.md:190, usecases.md:29 và TC-18(b) (testplan.md:293,298) tự làm mới khi tab hiện lại, không cần bấm nút | Làm theo R2 thì TC-18(b) fail, và ngược lại | Tách R2 thành hai trường hợp: tab ẩn thì ẩn mã và tự làm mới khi tab hiện lại nếu chưa đủ 30 phút; đủ 30 phút thì dừng và hiện nút | Mở |
| A-22 TC-23(c) đặt tên chế độ build không khớp code | Chặn: TC không kiểm được điều traceability khai | testplan.md:369 dùng ba chế độ "Preview không khóa demo, Preview có khóa demo, Production"; :373 kỳ vọng chỉ chế độ đầu có cờ. `publicDemoClientKey` chỉ khác `null` khi `VERCEL_ENV=production` (owner-otp.js:10–15), nên "Preview có khóa demo" thực chất vẫn là Preview không khóa demo, và theo design.md:25 sẽ có cờ. Production không khóa demo thì `previewBuildEnvironment` ném `BUILD` (project-preview.mjs:142). Bản demo công khai thật (production + khóa demo hợp lệ) không được gọi tên, trong khi traceability.md:28 dựa vào TC-23(c) để khai đã kiểm chặn demo | Ca fail với code làm đúng design, hoặc đạt mà không kiểm bản demo | Đổi thành ba chế độ: Preview; production có khóa demo hợp lệ (không có cờ); production không khóa demo (lỗi `BUILD`) | Mở |
| A-23 Bảng điều phối token chưa nêu thứ tự xét | Không chặn: implementer có thể xếp đúng, nhưng xếp theo thứ tự hiện tại của bảng thì có nhánh trái R7 | design.md:165–174 đặt dòng "Query chưa xong → Chờ" trước dòng `rePairingStore`. Khi ghép lại sau đổi key, app gọi `queryClient.clear()` (useRotatedStorePairing.ts:19–20). Nếu ghép lại thất bại (:37–40), token đang chờ sẽ bị đem đi đổi, trái spec.md:96–98 và TC-14(c). Dòng "Query lỗi → báo `PAIRING_UNAVAILABLE`" chồng với toast lỗi sẵn có (App.tsx:75–81) | Lối đổi mã có thể chạy khi app đang ghép lại; một lỗi hiện hai thông báo | Ghi rõ bảng xét từ trên xuống theo thứ tự: khôi phục tạo quán, `rePairingStore`, query chưa xong, query lỗi, tạm ngưng, đã ghép, các dòng còn lại. Mỗi lỗi chỉ hiện một thông báo | Mở |
| A-24 Lựa chọn (2): lượt đổi key `pending` có thể kéo dài, câu báo hướng dẫn sai | Không chặn: UX và thông tin cho Linh duyệt | Sau 6 lần lỗi cùng pha, lượt đổi key giữ `pending` tới khi người vận hành xử lý (limitations.md:32; `operator_alerted_at` ở owner-store-key-rotation.sql:196,335). Suốt thời gian đó panel báo "Chưa tạo được mã QR. Vui lòng thử lại." kèm nút "Thử lại" (usecases.md:44; design.md:221), nhưng thử lại không có tác dụng. DEC-QRP-11 (proposal.md:169–172) không nêu thời lượng này | Người quản lý không biết vì sao không tạo được mã | Dùng mã lỗi và câu riêng, ví dụ theo câu sẵn có "Lượt đổi Store Key đang được xử lý." (StoreKeyRotationPanel.tsx:293). Ghi thời lượng có thể kéo dài vào DEC-QRP-11 | Mở |
| A-25 Còn khoảng trống trong phủ kiểm | Không chặn | (a) Vế mới của R5 "mỗi máy chỉ một lượt đổi mã" (spec.md:70; design.md:173,176; usecases.md:131) chưa có ca nào. (b) TC-07(a), phần cục bộ của TC-21 và phần mock của TC-22 không nằm trong "Cách kiểm" của task nào (tasks.md:70–72,112,201). (c) Dòng cổng "Preview không hợp lệ, thiếu IP hoặc khóa" (design.md:143) không có trong TC-27. (d) Giới hạn URL 2048 ký tự (usecases.md:169) không có trong design hay TC | Có thể không được viết test | Thêm biến thể TC-14: hai link liên tiếp, đúng 1 yêu cầu đổi mã. Giao phần còn thiếu cho T03, T04, T07. Thêm ca vào TC-27. Đưa giới hạn 2048 vào `parsePairingLink` và TC-13, hoặc bỏ | Mở |
| A-26 TC-15(e),(g) tả đường giao diện không tới được | Không chặn: ánh xạ lỗi vẫn kiểm được ở adapter | Phiên `required_pin_change` làm App hiện `RequiredPinChangeScreen` thay cho AppShell (App.tsx:102–103). Quán chưa xong dữ liệu ban đầu bị `ServerInitialSeedGate` chặn (App.tsx:107). Vì vậy không mở được Cài đặt như testplan.md:239,241 tả | Ca giao diện không dựng được | Ghi (e) là `pin_change_required` được bật trong lúc panel đang mở; ghi (g) là ca mức adapter hoặc mock | Mở |
| A-27 Câu chữ Q-QRP-02 về phạm vi chặn | Không chặn | proposal.md:183 viết "Trước khi thử trên staging", trong khi testplan.md:22 cho TC-25 chạy trên staging ở QRP-T01 mà không cần Q-QRP-02 | Dễ hiểu nhầm là QRP-T01 cũng bị chặn | Sửa thành "trước QRP-T15" | Mở |

- **Verdict:** CHANGES_REQUESTED
- **Lý do verdict và giới hạn:**
  - **Kết quả theo finding vòng 1:**
    - Đã sửa và xác nhận, không sinh lỗi: A-01, A-03, A-05 đến A-11, A-16.
    - Đã sửa đúng ý nhưng bản sửa sinh lỗi mới: A-02 (sinh A-17), A-04 (A-18), A-12 (A-20), A-13 (A-19).
    - A-14 đã sửa, còn ghi chú không chặn. A-15 sửa một phần, phần còn lại không chặn.
    - Không có finding vòng 1 nào bị kết luận "không phải lỗi".
  - **Lý do chưa APPROVE:** còn 6 finding chặn mới (A-17 đến A-22). Phần lớn chỉ cần sửa câu chữ hoặc thêm ca biên. A-19 cần đưa thêm một câu hỏi cho Linh.
  - **Đánh giá lựa chọn (1):** không vượt quyền của Linh. Đây là phương án (a) tôi nêu ở A-02 vòng 1. Nó khớp câu Linh đã thấy ở luồng đổi key: "Mọi máy, kể cả máy này, sẽ phải ghép lại" (StoreKeyRotationPanel.tsx:307–309). Nó cũng được ghi đúng trạng thái "đề xuất", chờ QRP-T00 (proposal.md:155; tasks.md:12). Điều kiện: phải sửa A-17.
  - **Đánh giá lựa chọn (2):** không vượt quyền, với cùng điều kiện là ghi trạng thái "đề xuất". Nó khớp quy tắc sẵn có rằng thao tác nhạy cảm phải chờ khi có lượt đổi key `pending` (limitations.md:32). Nhưng Linh cần được biết lượt `pending` có thể kéo dài (A-24).
  - **Điểm chung của hai lựa chọn:** nhãn "trong phạm vi Linh ủy quyền" ở proposal.md:57 không đúng cho (1), (2) và mục Phát hành. Đây là quyết định hành vi hoặc phạm vi mà Linh chưa ủy quyền, nên phải ghi là đề xuất chờ Linh chốt (thuộc A-19).
  - **Delta do reviewer B gây ra:** hợp đồng cổng, TC-25, TC-27, TC-28 và Q-QRP-02 nhất quán với design, và các khẳng định về code đã được kiểm. Ngoại lệ là A-20, A-22 và cách ghi phạm vi phát hành ở A-19.
  - **Giới hạn của lượt review này:**
    - A-17 dựa trên giả định `iat` là giây nguyên do Auth cấp; giả định này chưa đo.
    - A-23 suy từ ngữ nghĩa của React Query, chưa chạy thử.
    - Không chạy test.
    - Không review phần bảo mật thuộc reviewer B.
