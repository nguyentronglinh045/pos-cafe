Báo cáo reviewer A, vòng spec 37

Báo cáo của subagent reviewer ngày 15/12/2026 được giữ nguyên văn. AI điều phối chỉ bỏ thụt lề khi chuyển, thay đường dẫn tuyệt đối của thư mục nháp bằng `<scratchpad>` và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: CHANGES_REQUESTED**

Reviewer A, vòng spec 37. Mình chỉ đọc commit `e26ec7b` so với `83523ff` trên nhánh `docs-qr-device-pairing-20261206`, đối chiếu với báo cáo thô, năm ảnh, `doc-tu-dashboard.md`, script ở `9ff0289` và transcript. Không sửa, không commit, không fetch hay push.

**Phần đã khớp:**
- **Kết quả từng ca (store, (a), (b), (d), (f), (e)):** khớp từng trường với `bao-cao-20261215-221723.txt`:
  - 42501;
  - magiclink;
  - access token 884 ký tự, 3600 giây, `aal1`, `otp`;
  - `setSession`, `storeNoMatches` và `storeIdMatchesUser` đều true;
  - `refreshSession` giữ `session_id`;
  - `otp_expired`, `refresh_token_not_found`;
  - revoked 5, không có 429.
- **Các mục ghi lại:** `hashed_token` 56 hex, refresh token 12 base64url, OTP 3600 giây và 8 chữ số, rate limit 30, 150, 30 và 2. Kết quả SQL khớp ảnh `5-sql.jpg`. Site URL ở ảnh 1 và ảnh 2 giống nhau.
- **Mốc giờ:** "khoảng 15:37Z" khớp ba nguồn: Linh nhắn "Đã nhấn Enter" lúc 15:37:08Z, log Auth có dòng 22:37:19 đến 22:37:22 giờ máy, file sửa lần cuối lúc 22:37.
- **Code:** đang dùng `pairingVerifyType = "magiclink"` (index.ts:96), khớp kết quả spike.
- **Lời Linh:** ba câu Linh nói khớp transcript (L4758, L5183, L5257). "Đồng ý" ở L5299 là câu trả lời cho hộp hỏi "Cho mình chạy câu SQL chỉ đọc trên staging và mở terminal chạy spike không?".
- **Trang API Keys:** AI không mở trang này. Transcript không có lời gọi tool nào tới `api-keys`.
- **Bí mật:** quét diff không thấy `eyJ`, `sb_secret_…` hay `sb_publishable_…` có giá trị, URL project, `session_id`, `user_id` hay chuỗi dài từ 40 ký tự. Commit cũng không có trailer Co-Authored-By.

**Phát hiện:**

**A-124 (chặn): tiền điều kiện của TC-QRP-25 và một câu trong QRP-T01 vẫn mô tả cách chạy cũ, trong khi bản ghi nói ca đã đạt.**
- **Chỗ lệch:**
  - testplan.md:561–562 vẫn ghi "Linh tự chạy script trong terminal của mình" và "Linh chụp cấu hình Site URL…".
  - testplan.md:583 vẫn ghi "kết quả các truy vấn chỉ đọc về quyền: Linh chạy trong SQL Editor".
  - tasks.md:41, câu thứ hai, vẫn ghi "AI chỉ viết script và đọc kết quả Linh chuyển lại sau khi đã che token".
- **Thực tế lượt chạy:**
  - AI gõ lệnh vào terminal.
  - AI tự đọc file báo cáo; Linh không chuyển kết quả lại.
  - AI chụp cả năm ảnh và chạy câu SQL.
- **Vì sao chặn:** testplan.md:585 ghi "chạy ngày 15/12/2026, đạt" ngay dưới các tiền điều kiện không đúng với lượt chạy. Phần Hệ quả của DEC-QRP-20 (proposal.md:372) chỉ nêu QRP-T01 mục Phạm vi và quyền, không nêu TC-QRP-25. Hệ quả còn ghi câu tasks.md:41 "giữ nguyên ý", nhưng câu thứ hai của dòng đó không còn đúng.
- **Đề xuất:**
  - Thêm vào testplan.md:561–562 và :583 câu "Lượt chạy ngày 15/12/2026 theo DEC-QRP-20: AI gõ lệnh, chụp ảnh và chạy câu SQL chỉ đọc qua Claude in Chrome; Linh nhập khóa."
  - Ở tasks.md:41 thêm "Lượt chạy ngày 15/12/2026: AI đọc trực tiếp báo cáo cục bộ; script không in token nên không cần che."
  - Ở proposal.md:372, bổ sung TC-QRP-25 (tiền điều kiện và mục truy vấn quyền) vào phần Hệ quả.

**A-125 (chặn): ca (c) không ghi chuỗi nào lỗi, và nguyên nhân lỗi nêu trong bản ghi không có căn cứ.**
- **Chỗ lệch:** spike-qrp-t01.md:26 viết "một chuỗi bị `403 otp_expired` vì token của nó đã bị lượt chồng lấn thay". Dòng 52 dùng (c) làm bằng chứng rằng lượt `generateLink` sau làm token của lượt trước mất hiệu lực.
- **Báo cáo thô nói gì:** chuỗi `index 2`, chuỗi bắt đầu muộn nhất (600 ms), là chuỗi bị lỗi. Chuỗi 0 và 1 đều được cấp phiên.
- **Vì sao không đủ căn cứ:** không có `generateLink` nào bắt đầu sau chuỗi 2. Script không ghi thời điểm hoàn tất từng `generateLink` (mjs dòng 139–150, 236–241), nên không biết thứ tự ghi token. Có ít nhất hai cách giải thích, và báo cáo không phân biệt được:
  - `generateLink` của chuỗi 1 hoàn tất sau chuỗi 2;
  - `verifyOtp` của chuỗi 1 (540 ms) xóa token vừa ghi của chuỗi 2.
- **Vì sao chặn:** TC-QRP-25 yêu cầu "Ghi rõ token nào verify được" cho (b) và (c).
- **Đề xuất:**
  - Sửa dòng 26 thành: "Chuỗi 0 và 1 cấp được phiên; chuỗi 2, chuỗi bắt đầu muộn nhất, bị `403 otp_expired`. Báo cáo không ghi thời điểm từng `generateLink` hoàn tất nên chưa xác định nguyên nhân."
  - Sửa dòng 52 thành: "(b) cho thấy token chưa dùng bị lượt `generateLink` sau thay; (c) cho thấy các lượt chạy chồng nhau có thể làm một lượt lỗi. Cả hai đều cần bước thử lại."

**A-126 (không chặn): câu về log Auth nói rộng hơn phần AI thực sự đọc.**
- **Chỗ lệch:** dòng 47 viết "Phần log Auth AI đọc được trên Dashboard cho khoảng thời gian chạy chỉ có dòng `request completed` và `Login`".
- **Transcript (L5661, L5685):**
  - AI chỉ thấy 18 dòng, từ 22:37:19 đến 22:37:22 giờ máy, tức các bước (b) đến (f).
  - Không thấy dòng nào của bước (a) lúc 22:30–22:31.
  - Có hai dòng mức WARNING.
- **Đề xuất:** sửa thành "AI đọc được 18 trong 38 dòng log Auth, từ 22:37:19 đến 22:37:22 giờ máy (bước (b) đến (f)), gồm `request completed` (có dòng mức WARNING) và `Login`; không đọc được dòng của bước (a)".

**A-127 (không chặn): mốc giờ, banner bảo trì và số lượt verify.**
- **Mốc giờ:** `startedAt` 15:30:55Z được gán ở đầu `runSpike`, trước bước store (mjs dòng 121), nên không phải lúc bước (a) bắt đầu. Tên file 221723 cho thấy wrapper khởi động lúc 15:17:23Z.
- **Banner bảo trì:** ảnh `5-sql.jpg`, chụp lúc 22:31 giờ máy, vẫn có banner "Scheduled maintenance in progress". Dòng 15 lại ghi trang trạng thái báo mọi hệ thống hoạt động (transcript L5377 lúc 15:17Z xác nhận câu này). Người đọc đối chiếu với ảnh sẽ thấy mâu thuẫn.
- **Số lượt verify:** dòng 38 ghi "khoảng 10 lượt verify". Đếm được đúng 9 lượt `verifyOtp` (1+2+3+1+2) và 3 lượt làm mới.
- **Đề xuất:**
  - Dòng 14: "Script khởi động 15:17:23Z; `runSpike` bắt đầu 15:30:55Z (trước bước store)…".
  - Dòng 15 thêm: "Ảnh 5 vẫn hiện banner bảo trì của tab mở từ trước."
  - Dòng 38: "9 lượt `verifyOtp`, 3 lượt làm mới, không có 429".

**A-128 (không chặn): thiếu một dòng cấu hình giới hạn tần suất có trong ảnh.**
- **Chỗ thiếu:** ảnh `4-rate-limit.jpg` có "Minimum interval per user: 60 seconds", nhưng dòng 37 và `doc-tu-dashboard.md` không ghi.
- **Liên quan tới design:** (b) và (c) gọi `generateLink` cách nhau dưới 1 giây mà không lỗi, nên ở lượt chạy này giới hạn đó không áp cho `generateLink` của Admin API. Design bước 5 và 7 phụ thuộc vào điều này.
- **Đề xuất:** thêm vào dòng 37: "khoảng cách tối thiểu mỗi người dùng 60 giây; (b) và (c) cho thấy giới hạn này không chặn `generateLink` của Admin API trong lượt chạy".

**A-129 (không chặn): design còn các câu phụ thuộc kết quả spike mà chưa cập nhật.**
- **Các câu cũ:**
  - :89–90: "Hai điều phải xác nhận trước khi viết RPC (QRP-T01)" và "Linh chạy truy vấn chỉ đọc".
  - :144: "với `type` theo kết quả QRP-T01".
  - :165–172: danh sách "QRP-T01 xác nhận trước khi viết action".
  - :191: "QRP-T01 có thể thu hẹp hoặc chỉnh mẫu `refreshToken`", chưa chốt giữ `{8,512}` (cổng `api/owner-otp.js:24`).
  - :369: tiêu đề "Magic link với tài khoản quán chưa được kiểm".
  - :374: "Theo hiểu biết hiện có…, chưa kiểm".
  - :378: "QRP-T01 ghi hạn OTP thực tế".
- **Đề xuất:**
  - Đổi :144 thành "`type: "magiclink"` (QRP-T01, 15/12/2026)".
  - Thêm sau :89 và :166: "QRP-T01 xác nhận ngày 15/12/2026, xem biên bản spike".
  - Ở :191 ghi "Giữ `^[A-Za-z0-9_-]{8,512}$`; refresh token đo được 12 ký tự base64url".
  - Đổi tiêu đề :369 thành "Magic link với tài khoản quán (QRP-T01 đã kiểm ngày 15/12/2026)".
  - Ở :374 bỏ "chưa kiểm", chỉ giữ cho phần suy luận về cách tạo `hashed_token`.
  - Bỏ câu ở :378.

**A-130 (không chặn): hồ sơ task còn dòng cũ.**
- **Các dòng:**
  - :57 "Cách cấp phiên còn phụ thuộc lần thử trên staging (QRP-T01)".
  - :116 "QRP-T05 và QRP-T06… Phần này chưa được tính đạt" (chưa ghi rằng QRP-T01 đã đạt ngày 15/12).
  - :138 "1a. Linh chạy spike QRP-T01…" chưa đánh dấu xong.
  - :140 "cùng QRP-T01 do Linh chạy".
- **Đề xuất:**
  - :57 thêm "QRP-T01 đạt ngày 15/12/2026 (biên bản spike)".
  - :116 thêm "Ngày 15/12/2026 QRP-T01 đạt; điều kiện QRP-T01 của QRP-T05, QRP-T06 đã đủ".
  - :138 sửa thành "1a. Spike QRP-T01 xong ngày 15/12/2026, đạt (DEC-QRP-20)".
  - :140 bỏ "do Linh chạy".

**A-131 (không chặn): DEC-QRP-20 cần ghi chính xác hơn trình tự và phạm vi.**
- **Lời trích:** câu trích ở proposal.md:365 bỏ dấu " ?" ở cuối lời Linh (L4758 kết thúc bằng "tự tay tôi sẽ lấy ?").
- **Trình tự:** proposal.md:368 xếp việc AI đọc Dashboard chung với các việc sau "Đồng ý". Thực tế AI đọc Dashboard lúc 14:25–14:27Z, sau câu hỏi của Linh lúc 14:10Z, trước câu "Đồng ý" lúc 15:16Z.
- **Phạm vi thiếu:**
  - Phương án Linh đồng ý (L5275) có bước 6 "Bạn chỉ cần báo hộp thư quán 53 có email mới hay không". DEC không ghi bước này bị bỏ và vì sao.
  - Danh sách việc đọc Dashboard không có việc đọc log Auth sau khi chạy.
- **Việc dọn còn lại:** truy vấn "Untitled query" tự lưu và tab SQL Editor còn mở chưa nằm trong "Việc chờ Linh".
- **Đề xuất:**
  - Giữ nguyên " ?" trong câu trích.
  - Tách thành "AI đọc Dashboard lúc 14:25–14:27Z theo câu hỏi của Linh lúc 14:10Z" và "Sau 'Đồng ý': …".
  - Thêm "log Auth" vào danh sách.
  - Thêm "Bước kiểm hộp thư quán 53 bỏ vì email `.local` không có hộp thư".
  - Thêm vào hồ sơ một dòng việc chờ Linh: "xóa truy vấn 'Untitled query' trong mục PRIVATE và đóng tab SQL Editor nếu muốn".

**Lệnh đã chạy (chỉ đọc):**
- `git show e26ec7b:<file>`: biên bản spike, design, testplan, hồ sơ.
- `git diff --word-diff 83523ff e26ec7b`.
- `git diff 83523ff e26ec7b | grep -iE "eyJ|sb_secret_…|ineckiash|uuid|[A-Za-z0-9_-]{40,}|@store"`.
- `git show -s e26ec7b`.
- `git show 9ff0289:scripts/qr-pairing-spike.mjs` và `.ps1`.
- `grep` mã trong worktree code.
- `cat` báo cáo thô và `doc-tu-dashboard.md`, `ls -la artifacts/qr-spike`.
- Read năm ảnh.
- Script `python -I` đọc transcript, lưu tạm ở `<scratchpad>/review/r37-*.py`.

**Giới hạn:**
- Không truy cập staging hay Dashboard. Mọi số liệu đều đối chiếu qua báo cáo thô, ảnh và transcript.
- Không chạy lại spike.
- Không kiểm được nguyên nhân thật của lỗi ở ca (c).
- Không xác minh Auth đếm giới hạn theo IP nào khi lời gọi đi từ Edge.
