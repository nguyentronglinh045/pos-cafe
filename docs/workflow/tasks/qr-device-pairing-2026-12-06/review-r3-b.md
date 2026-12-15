# Review QRP-REV-B — add-qr-device-pairing / vòng spec 3

Lưu nguyên văn báo cáo của subagent reviewer ngày 06/12/2026. AI điều phối chỉ khôi phục các ký tự bị mã hóa khi chuyển (`&lt;`, `&gt;`, `&amp;`) và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

- **Vai trò:** subagent không tham gia tạo nội dung đang review.
- **Phạm vi:** giữ như vòng 1 và vòng 2: bảo mật, phân quyền, kiểm thử, ranh giới quyền, khẳng định về code. Vòng này kiểm B-18, B-19, B-20, bốn ghi chú không chặn, phần thay đổi do A-17 đến A-27 gây ra trong phạm vi B, và năm lựa chọn tác giả tự làm.
- **Candidate đã kiểm:** docs `971a1caf42005684b277c6e719ddfa9ee29b6904`, các file chưa commit.
  - Cả 12 file khớp manifest lúc bắt đầu.
  - **Đo lại lúc kết thúc review, hash không đổi:** hồ sơ task `7d87f4f2…`, `review-r1-a.md` `5f21d47d…`, `review-r1-b.md` `60505613…`, `review-r2-a.md` `18869107…`, `review-r2-b.md` `b14c6ce3…`, design `413c4827…`, proposal `b7ff40b8…`, tasks `a72e6121…`, testplan `7927414b…`, traceability `14f2bf54…`, usecases `686c4492…`, spec `a73b6343…`.
  - Hai bản chụp `qrp-r2/` và `qrp-r3/` khớp đúng hash của vòng 2 và vòng 3.
  - Worktree code: HEAD `29852a5`, `git status --short` trả 0 dòng.
- **Bản chép báo cáo vòng 2** (`review-r2-b.md`): **đúng nguyên văn.**
  - Cách so: giải mã `&lt;`, `&gt;`, `&amp;` một lần trên `rev-r2-b.raw.md`, bỏ dòng 2–3 của bản lưu (dòng trống và dòng ghi chú), rồi so từng dòng.
  - Kết quả: hai bản trùng nhau. Khác biệt duy nhất là bản lưu có ký tự xuống dòng ở cuối file.
  - Tiêu đề giữ nguyên, không có ký tự CR.
  - Những chỗ bản trích thô mã hóa hai lần (ví dụ `&amp;lt;` trong câu nói về việc khôi phục ký tự) đều được khôi phục đúng một lần.
  - Cột "Reviewer xác nhận ở vòng 2" trong bảng Finding vòng 1 của hồ sơ khớp báo cáo vòng 2 của B.
- **Nguồn tự đọc:**
  - Diff đủ 8 file giữa `qrp-r2/` và `qrp-r3/`; bảng "Finding vòng 2" của hồ sơ.
  - `docs/limitations.md:32-34`.
  - `docs/workflow/tasks/g01-g10-t08-session-review-2026-11-24.md:40, 63, 79-130`, đọc bằng `git show` vì sparse checkout không có file trên đĩa.
  - Code:
    - `api/owner-otp.js:26-135`;
    - `owner-store-key-rotation.sql:47-61, 228-229, 253-300, 318-358`;
    - `rotation.ts:1-81`, `handler.ts:337-346, 408-427`;
    - `App.tsx:56-82, 104-108, 122-140`;
    - `StoreKeyRotationPanel.tsx:290-295`;
    - `useRotatedStorePairing.ts`;
    - `tests/contracts/ownerProvisioning.setup.local.mjs:33-34`;
    - `scripts/project-preview.mjs:141-150`, `scripts/project-preview.test.mjs:92-159`.
- **Kiểm tra tự thực hiện:**
  - `sha256sum` 12 file, đo lúc đầu và lúc cuối.
  - `git rev-parse` và `git status` ở hai worktree.
  - So nguyên văn bản chép vòng 2.
  - Tự tính lại TC-09(c1)–(c4) theo điều kiện mới.
  - Đi lại thứ tự pha của lượt đổi key trong SQL và Edge.
  - Không chạy test, không tự chạy `openspec validate`, không gọi mạng, không chạm staging.
- **Chưa kiểm:**
  - Quyền đọc `auth.sessions` của hàm `security definer` trên staging.
  - Giới hạn tần suất refresh token thật của Auth.
  - Cách bộ giải mã GIF của trình duyệt xử lý khung đầu lớn hơn khung logic.
  - Không đọc `review-r1-a.md` và `review-r2-a.md`. Phần thay đổi do A gây ra chỉ được kiểm qua nội dung candidate.
- **Phần thay đổi do A-17 đến A-27, trong phạm vi B:**
  - **A-18:** đạt. Máy đã có phiên quán mà đang ở màn ghép thì nút nhập ảnh vẫn tắt, nên không có lối đổi mã. Khớp App.tsx:65.
  - **A-19 / Q-QRP-03:** đạt. Việc thu hẹp so với DEC-QRP-07 được đưa lên Linh và chặn QRP-T00 (proposal.md:122, 190-193; tasks.md:12). Nhánh (b) ghi rõ phải sửa chặn demo ở cổng và chạy lại review.
  - **A-20:** đối chiếu đúng code: `allowedErrors` ở api/owner-otp.js:124; quên key chỉ 400 với hai mã ở :107-109; chặn demo ở :76.
  - **A-23:** đạt.
    - `rePairingStore` được xét trước query (design.md:175, 184) nên token không bị đem đi đổi sau khi lượt ghép lại thất bại. TC-14(c) có ca kiểm.
    - Query lỗi thì bỏ token, không gọi mạng (TC-14(i)).
  - **A-24:** xem đánh giá (d) bên dưới.
  - **A-25:** đạt.
    - TC-27(g) khớp điều kiện ở api/owner-otp.js:76-80: thiếu `x-vercel-forwarded-for`, khóa ingress khác 32 byte, `POS_PREVIEW_SUPABASE_URL` khác staging.
    - Có giới hạn 2048 ký tự (TC-13(k)) và ca một lượt đổi mã qua `hashchange` (TC-07(e)).
  - **A-21, A-26, A-27:** không ảnh hưởng phạm vi B. TC-15(g) chuyển xuống mức adapter là hợp lý, vì mã đến từ hàm dùng chung (readiness.sql:40).
- **Đánh giá các lựa chọn tác giả tự làm:**
  - **(a) Điều kiện bước 3 neo vào `applied_at`: không chấp nhận như đang viết.** Xem B-21.
    - Dẫn về phép kiểm 12.10 là đúng nguồn: refresh trả `refresh_token_not_found` sau khi admin đổi mật khẩu (session-review:100, 102; limitations.md:34).
    - Cách ước lượng lệch đồng hồ ở QRP-T01 chỉ so Auth với đồng hồ máy chạy script, với độ phân giải 1 giây của `iat`, chứ không so Auth với database. Đây chỉ là phép kiểm thô.
    - Quy tắc dừng QRP-T15 khi TC-09(d) gặp `AUTH_REQUIRED` là hợp lý.
  - **(b) Preview không đặt `VITE_PUBLIC_APP_ORIGIN`: chấp nhận.** Không có tác động bảo mật: `allowedOrigins` thu về chỉ còn `location.origin`. Chỗ lệch so với DEC-QRP-07 đã đưa thành Q-QRP-03, chặn QRP-T00.
  - **(c) `readImageDimensions` trong `src/core`: chấp nhận về hướng.**
    - Đây là hàm thuần trên byte, đúng ranh giới tầng.
    - Header không đọc được thì báo `PAIRING_IMAGE_UNREADABLE`, tức đóng chặt khi không chắc.
    - Còn các trường hợp biên của bộ đọc header, xem B-22.
  - **(d) `PAIRING_ROTATION_PENDING` chỉ ở lối tạo mã: chấp nhận.**
    - Chỉ người đã xác thực và có `settings.manage` biết quán đang có lượt đổi key.
    - Lối đổi mã vẫn trả `PAIRING_CODE_INVALID` (design.md:98-101), nên người cầm mã không biết thêm gì.
  - **(e) `AUTH_REQUIRED` chỉ hiện thông báo, không tự gỡ ghép: chấp nhận.**
    - Không có thao tác phá hủy.
    - `requireStorePairing` dừng sớm với người không phải chủ quán (useRotatedStorePairing.ts:16), nên làm theo panel đổi key sẽ cho kết quả không nhất quán.
    - Máy cũ tự về màn ghép qua `StoreSessionLoss` khi refresh thất bại (App.tsx:124-138).
    - TC-15(d) đã thêm kỳ vọng "không tự gỡ ghép".

| Finding | Chặn / không chặn và lý do | Vị trí + bằng chứng | Tác động | Cách kiểm lại | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| B-18 | Vòng 2: chặn. Phần đã nêu ở vòng 2 nay đã sửa; phần an toàn còn hở chuyển sang B-21 | Điều kiện mới ở design.md:79-85. JWT thiếu `iat` bị chặn. Giả định thu hồi refresh token đã ghi, dẫn 12.10 và quyết định 42, cùng giả định lệch đồng hồ (design.md:294-296). TC-09(c1)–(c4) ở testplan.md:133-136, 145-146; bước staging (d) ở :137-141, 147. QRP-T01 đo `iat` (tasks.md:30, 43). Tự tính với `applied_at` = T0+30,7: (c1) 29 < 30 bị chặn; (c2) 30 không nhỏ hơn 30 nên qua; (c3) qua; (c4) bị chặn | Máy chủ quán vừa ghép lại trong cùng giây không còn bị chặn nhầm. Hiện thực dùng `applied_at > to_timestamp(iat)`, dùng `<=`, hoặc bỏ qua JWT thiếu `iat` đều trượt ca kiểm | Xem B-21 | Đã sửa một phần; phần còn lại ở B-21 |
| B-19 | Vòng 2: không chặn. Nay đã sửa | Kiểm số điểm ảnh từ header trước khi giải mã, không đọc được thì không giải mã (design.md:212-213; spec.md:84). Có `readImageDimensions` ở `src/core` (design.md:32; tasks.md:49). TC-13(i), (j), (l), với 0 lời gọi `createImageBitmap` (testplan.md:218-225) | Ảnh PNG khai 20000 × 20000 bị từ chối trước khi giải mã. Hiện thực giải mã trước rồi mới kiểm sẽ trượt ca (i) | Trường hợp biên của bộ đọc header ở B-22 | Đã sửa, xác nhận |
| B-20 | Vòng 2: không chặn. Nay đã sửa | TC-23(c1)–(c3) ở testplan.md:393-402 khớp `previewBuildEnvironment` (project-preview.mjs:141-150) và `publicDemoClientKey` (api/owner-otp.js:10-15). (c2) dùng đúng bộ biến demo của project-preview.test.mjs:149-159. (c3) ném `BUILD` như project-preview.mjs:142. Việc không đặt `VITE_PUBLIC_APP_ORIGIN` khác gợi ý (1) của B-20; xem đánh giá (b) | Bản build demo thật đã có ca kiểm. Không còn ca mâu thuẫn với code | — | Đã sửa, xác nhận |
| B-01 (ghi chú) | Không chặn | tasks.md:213: "Nếu chọn (a), change giới hạn thử sai PIN đã áp trên staging"; câu tương ứng trong Q-QRP-02 của proposal | — | — | Đã sửa, xác nhận |
| B-02 (ghi chú) | Không chặn | TC-27(c) ở testplan.md:454 thêm `storeNo` = `0`, `"12"`, `1.5` và `tokenHash` có ký tự ngoài mẫu | — | — | Đã sửa, xác nhận |
| B-11 (ghi chú) | Không chặn | design.md:313: màn PIN chỉ hiện "Cửa hàng #0012", khớp PasscodeScreen.tsx:133. Kiểm `Origin` ghi là lựa chọn còn mở | — | — | Đã sửa, xác nhận |
| B-14 (ghi chú) | Không chặn | design.md:297 ghi khe giữa lúc RPC đổi mã commit và lúc cấp phiên, chấp nhận không xử lý | — | — | Đã sửa, xác nhận |
| B-21 | **Chặn.** Lỗ hổng thật ở chính chốt chặn của bước 3. Spec R1 mới chuẩn hóa định nghĩa có lỗ, và TC-09(c2) coi việc cho qua là đúng | **Điều kiện:** `to_timestamp(iat) < date_trunc('second', applied_at)` (design.md:81). spec.md:12 định nghĩa "cấp trước lần đổi key" theo đầu giây của `applied_at`. TC-09(c2) mong đợi thành công (testplan.md:134, 146). **Thứ tự trong code:** đổi mật khẩu ở pha dispatch (rotation.ts:76), ghi `resolved_at` (owner-store-key-rotation.sql:279), lượt chạy kế tiếp đi thẳng `publish` vì dispatch đã `confirmed` (sql:228-229), `applied_at = clock_timestamp()` (sql:332, 356). Cả chuỗi chạy trong cùng một yêu cầu (handler.ts:423-424), nên từ lúc đổi mật khẩu tới `applied_at` thường chỉ vài trăm mili giây (ước lượng, chưa đo). **JWT cũ:** một refresh hoàn tất trước khi phiên bị xóa vẫn cấp được JWT (session-review:110), và JWT cũ vẫn gọi được RPC sau đổi key (:100; quyết định 42 ở limitations.md:34). **Phiên nhân viên:** SQL đổi key không thu hồi phiên nhân viên; chỉ có lượt đọc ở rotation-otp.sql:72-83 | **Người tấn công cần:** một máy đã ghép và một phiên nhân viên có `settings.manage`. Ví dụ: người cũ chưa bị tắt tài khoản, hoặc máy bị mất kèm PIN dò được vì B-01. **Cách làm:** làm mới token liên tục. **Kết quả:** nếu lần làm mới cuối trước dispatch rơi vào cùng giây với `applied_at`, token đó qua bước 3 cho tới `exp` (3.600 giây). Trong thời gian đó người này tạo được mã cho thế hệ key mới và ghép máy mới. Máy mới có refresh token mới nên sống qua lượt đổi key, đúng điều bước 3 được đặt ra để chặn. **Câu sai trong design:** lỗ này còn ngay cả khi cả hai giả định ở design.md:295-296 đúng, nên câu "Phiên bị chặn là phiên cấp trước lần đổi key" (design.md:83) không đúng. **Về vòng 2:** reviewer từng ghi `date_trunc('second', applied_at)` là "mức tối thiểu"; phân tích đó chưa tính việc người tấn công tự chọn lúc làm mới token | **Khuyến nghị: kiểm phiên còn tồn tại thay cho so `iat`.** Claim `session_id` phải có trong `auth.sessions`; thiếu claim thì `AUTH_REQUIRED`. Đổi mật khẩu xóa mọi phiên trong cùng giao dịch (session-review:108), nên mọi token của phiên cũ đều bị chặn, kể cả token vừa làm mới. Cách này không phụ thuộc làm tròn giây hay lệch đồng hồ, và máy vừa ghép lại không bị chặn nhầm. Cần QRP-T01 hoặc QRP-T03 xác nhận hàm `security definer` đọc được `auth.sessions` trên staging, và thêm bảng giả vào harness (hiện chỉ dựng `auth.users`, ví dụ ownerProvisioning.setup.local.mjs:33-34). **Phương án dự phòng nếu giữ so `iat`:** neo vào `resolved_at` của lượt dispatch `confirmed`, chặn khi `iat` ≤ giây chứa mốc đó, chấp nhận chặn nhầm hiếm và để TC-09(d) theo dõi. **Sửa tài liệu theo cách đã chọn:** spec.md:12, design.md:79-85, DEC-QRP-11. **TC-09(c):** thêm ca token cấp trước lúc đổi mật khẩu nhưng cùng giây với `applied_at`, mong đợi `AUTH_REQUIRED`; sửa kỳ vọng của (c2) | Mở |
| B-22 | **Không chặn.** DoS trên chính máy người nhập ảnh, cùng loại với B-13 và B-19 | TC-13(l) (testplan.md:221) chỉ có "một ảnh mẫu nhỏ cho mỗi định dạng". design.md:32 ghi GIF đọc "logical screen". **JPEG:** dò byte tìm SOF sẽ gặp SOF của ảnh thu nhỏ trong EXIF APP1 trước SOF của ảnh chính. **BMP:** chiều cao âm khi ảnh lưu từ trên xuống, nên tích rộng × cao âm vẫn nhỏ hơn 40 triệu. **GIF:** theo hiểu biết của reviewer, chưa kiểm, một số bộ giải mã nới khung logic theo khung ảnh đầu | Một bộ đọc header viết sơ sài vẫn đạt TC-13 nhưng để lọt ảnh rất lớn tới bước giải mã | **Đặc tả:** JPEG duyệt segment theo độ dài, không dò byte. BMP lấy trị tuyệt đối của chiều cao và nhận cả header 16 bit. GIF lấy giá trị lớn hơn giữa khung logic và biên của khung ảnh đầu. **Ca kiểm thêm:** JPEG có ảnh thu nhỏ EXIF nhỏ và SOF chính lớn; BMP `height < 0`; GIF khung logic 1 × 1 nhưng khung đầu 20000 × 20000. Mỗi ca kỳ vọng `PAIRING_IMAGE_UNREADABLE` và 0 lời gọi `createImageBitmap` | Mở |
| B-23 | **Không chặn.** Chỉ chạm quán thử. Có sẵn mẫu cách làm ở QRP-T01 | TC-09(d) yêu cầu "ghi lại access token và token phiên nhân viên của D1" rồi gọi thẳng RPC (testplan.md:138, 140), nhưng không ghi ai chạy và ghi ở đâu. Điều kiện chung có "ghi lại Store Key mới" (:27). tasks.md:211: "Linh tự thao tác đổi key và ghi lại key mới" | Store Key mới của quán thử, sống tới lần đổi key kế tiếp, hoặc các token có thể lọt vào biên bản commit trên `docs` hoặc vào transcript của AI | **Ghi vào điều kiện chung và QRP-T15:** không ghi Store Key, access token hay token phiên nhân viên vào biên bản, hồ sơ hay chat; Linh giữ key mới trong trình quản lý mật khẩu. **TC-09(d):** lời gọi thẳng RPC do Linh chạy trong terminal của mình như QRP-T01; AI chỉ đọc kết quả đã che | Mở |

- **Verdict: CHANGES_REQUESTED**
- **Lý do verdict và giới hạn:**
  - Đã đóng:
    - B-19, B-20 và bốn ghi chú không chặn (B-01, B-02, B-11, B-14).
    - Phần chặn nhầm cùng giây của B-18.
    - Bốn lựa chọn (b), (c), (d), (e) được chấp nhận.
    - Phần thay đổi do A-17 đến A-27 không làm hỏng điều gì trong phạm vi B.
  - Còn 1 finding chặn, **B-21**: lựa chọn (a) neo vào `applied_at` để lọt access token cấp trước lúc đổi mật khẩu nhưng cùng giây với `applied_at`, và người tấn công tự chọn được lúc làm mới token. Cách sửa khuyến nghị (kiểm `session_id` còn trong `auth.sessions`) bỏ được cả lỗ này lẫn giả định lệch đồng hồ, nhưng cần xác nhận quyền đọc `auth.sessions` trên staging.
  - Không chặn: B-22 (trường hợp biên của bộ đọc header ảnh) và B-23 (cách giữ bí mật trong biên bản staging).
  - Ước lượng khoảng thời gian giữa dispatch và `applied_at` đến từ việc đọc code, chưa đo. Hành vi GIF trong B-22 theo hiểu biết của reviewer. Không chạy test nào. Mọi kết luận về code đến từ việc đọc source tại `29852a5`.
