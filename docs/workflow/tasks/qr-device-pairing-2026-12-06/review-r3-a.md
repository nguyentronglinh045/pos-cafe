# Review QRP-REV-A — add-qr-device-pairing / vòng spec 3

Lưu nguyên văn báo cáo của subagent reviewer ngày 06/12/2026. AI điều phối chỉ khôi phục các ký tự bị mã hóa khi chuyển (`&lt;`, `&gt;`, `&amp;`) và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

- **Vai trò:** subagent không tham gia tạo nội dung đang review.
- **Phạm vi và tiêu chí được giao:**
  - Phạm vi giữ như vòng 1–2: nghiệp vụ, toàn vẹn dữ liệu, nhất quán giữa các artifact, và các khẳng định về code.
  - Việc của vòng này:
    - kiểm lại A-17 đến A-27 và ghi chú A-14, tìm lỗi mới do bản sửa gây ra;
    - kiểm `review-r2-a.md` có đúng nguyên văn không;
    - kiểm độ nhất quán của các thay đổi theo B-18, B-19, B-20;
    - đánh giá các lựa chọn (a) đến (e) của tác giả.
  - Quy ước chặn: lỗi đúng sai, mâu thuẫn giữa các artifact, lệch yêu cầu của chủ dự án và khẳng định sai về code đều chặn. Cải tiến thuần túy không chặn.

**Candidate đã kiểm**
- Repo docs `D:/Workspace/pos-cafe-de-tai-docs-local`, HEAD `971a1caf42005684b277c6e719ddfa9ee29b6904`. Các file candidate chưa commit.
- Code `D:/Workspace/pos-cafe/.claude/worktrees/store-key-qr-login-35294f`, HEAD `29852a5ee910795e1203d6bbbf9c98214fa4d918`, worktree sạch.
- Manifest SHA-256 dưới đây đo lại lúc kết thúc, 06/12/2026 15:26:33, bằng `sha256sum -c` từ gốc repo docs. Cả 12 file đều OK.

| SHA-256 | File |
|---|---|
| `7d87f4f2a7e5ced74f197c6c5bd9e11873d3f7a78a5fbe1f5face7bb6bac5bc8` | `docs/workflow/tasks/qr-device-pairing-2026-12-06.md` |
| `5f21d47db712e9de984c9cc43c8fbc11c1a9273c61414f3f55a2f63be8037037` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r1-a.md` |
| `605056133f3724c84152f70de7cea7ffa98bb5cd9c1b01ad8633f1040964dbae` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r1-b.md` |
| `1886910735dddae087115508ab049818dc1b848f2a03ff2fb30c16f83968b026` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r2-a.md` |
| `b14c6ce31fb3e8c93f26fb328d5d1234b61d6bdf65755b967bbf3acc5afe4361` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r2-b.md` |
| `413c482720f7a14334be000462a1b70ffd1448573c35ce7fd5a0fa410e3ac300` | `openspec/changes/add-qr-device-pairing/design.md` |
| `b7ff40b8475bf51ca0ae76780caf7e8a6ed66e0a4fdf54badba44cfd76f058e5` | `openspec/changes/add-qr-device-pairing/proposal.md` |
| `a72e61211641b9adee474f92489ce700b8901e1e63e86b3a4442eb383678d243` | `openspec/changes/add-qr-device-pairing/tasks.md` |
| `7927414b3a9802771823e50c7b7c96f647cfee62b4398c1fce22f1740a45c5d4` | `openspec/changes/add-qr-device-pairing/testplan.md` |
| `14f2bf54d79192bd48f889c8dea95b5abf3b1ca804fb9624f4d3ad622df5c959` | `openspec/changes/add-qr-device-pairing/traceability.md` |
| `686c4492dcfabff8a697b0a776698de5094e427c05b46af43ddbfebe299a38c1` | `openspec/changes/add-qr-device-pairing/usecases.md` |
| `a73b63435d057bfd6e23a9b8a2e0fdc842d22b5a6626029644a78e74c70d719f` | `openspec/changes/add-qr-device-pairing/specs/store-onboarding/spec.md` |

**Nguồn tự đọc**
- Bộ change đọc đầy đủ:
  - design.md: đọc toàn bộ.
  - proposal, spec, usecases, traceability, testplan, tasks: đọc diff so với snapshot vòng 2, rồi đọc lại các đoạn liên quan.
- Hồ sơ task, phần "Trạng thái" và "Xử lý review".
- `review-r2-a.md`, `review-r2-b.md` (B-18, B-19, B-20).
- `docs/limitations.md`: dòng 32 và 34.
- Code ở commit 29852a5:
  - `StoreKeyRotationPanel.tsx` dòng 155–167, 170–300;
  - `useRotatedStorePairing.ts` dòng 16;
  - `authRepo.ts` dòng 38–60;
  - `App.tsx` dòng 124–138;
  - `PasscodeScreen.tsx` dòng 91–99, 128–146;
  - `owner-provisioning/handler.ts` dòng 395–430;
  - `owner-store-key-rotation.sql` dòng 13–44, 332–360;
  - `owner-provisioning-readiness.sql` dòng 4–44;
  - `014_write_identity_and_ledger.sql` dòng 170 và 222;
  - `scripts/project-preview.mjs` dòng 24–32, 66, 130–160;
  - `scripts/project-preview.test.mjs` dòng 85–100, 140–160;
  - `api/owner-otp.js` dòng 10–16, 73–78.

**Kiểm tra tự thực hiện**
1. **Hash.** `sha256sum -c` với manifest 12 file cho kết quả OK, cả lúc bắt đầu và lúc kết thúc.
2. **Snapshot.**
   - `cmp` giữa snapshot `qrp-r3` và 8 file hiện tại (7 file change và hồ sơ task): không khác.
   - Snapshot `qrp-r2` khớp manifest vòng 2.
3. **Nguyên văn `review-r2-a.md`.**
   - So `diff` giữa báo cáo vòng 2 tôi trích từ transcript subagent và `review-r2-a.md`.
   - Chỉ khác ở dòng ghi chú lưu trữ (dòng 3) kèm một dòng trống, và một ký tự xuống dòng ở cuối file.
   - Bản thô `rev-r2-a.raw.md` chỉ khác thêm ở `&lt;` và `&gt;` tại dòng 51 và 63, đúng như ghi chú khai.
4. **Validate.** `openspec validate add-qr-device-pairing --strict` trả "Change 'add-qr-device-pairing' is valid".
5. **Truy vết.**
   - Script `trace_check.py` (chỉ đọc) đối chiếu header từng TC với các dòng R và UC trong traceability.
   - Kết quả OK, 0 chỗ lệch.
6. **Kiểm tay số học TC-QRP-09 (c).** `date_trunc('second', T0+30,700)` = T0+30.
   - (c1): `iat` = T0+29 nhỏ hơn T0+30, nên `AUTH_REQUIRED`.
   - (c2): `iat` = T0+30 không nhỏ hơn, nên thành công.
   - (c3): thành công.
   - (c4): JWT thiếu `iat`, nên `AUTH_REQUIRED`.
   - Cả bốn khớp design.md dòng 79–81.
7. **Kiểm thời điểm "Dùng key mới trên máy này".**
   - handler.ts dòng 421–425 chỉ trả `storeKey` sau khi lần `rotationWork` thứ hai trả `applied`.
   - Lúc đó `applied_at` đã ghi bằng `clock_timestamp()` (rotation.sql dòng 332, 356).
   - Vậy máy D2 ở TC-QRP-09 (d) ghép lại sau `applied_at` theo thời gian thực.
8. **Kiểm hai chế độ build loại trừ nhau.**
   - `publicDemoClientKey` bắt buộc `VERCEL_ENV === "production"` (owner-otp.js dòng 11).
   - Vì vậy Preview và bản demo công khai không trùng nhau, khớp design.md dòng 25.
9. **Kiểm câu "như test hiện có" ở TC-QRP-23 (c3).**
   - Test dòng 92–96 cho `buildPreview({VERCEL_ENV:'production'})` ném `FRONTEND_PREVIEW_BUILD` với `invoked === false`.
   - Lỗi đó đến từ `check(..., 'BUILD')` trong `previewBuildEnvironment` (dòng 142, `fail` ở dòng 24).
10. **Kiểm thu hồi phiên nhân viên.**
    - Lượt đổi key không thu hồi `employee_sessions`.
    - Phiên nhân viên sống 12 giờ (014 dòng 170).
    - `permission_current_employee` không gắn với `key_generation`.
    - Vậy ca gọi thẳng RPC ở TC-QRP-09 (d) đi tới bước 3 như mong đợi.
11. **Git.** Repo docs chỉ có các file của change (untracked) và `docs/workflow/tasks/README.md` đang sửa. Repo code sạch.

**Chưa kiểm**
- Tôi không có transcript phần AI trình bày sau lượt 4. Mục 1 của DEC-QRP-07 chỉ được đối chiếu với hai câu trích điều phối viên đưa. Hai câu giải thích thêm ("Domain này được gán lúc build bản phát hành…" và "Lý do: trình duyệt lưu trạng thái ghép riêng cho từng domain.") tôi không xác minh được nguồn chữ.
- `docs/workflow/tasks/README.md` đang sửa nhưng nằm ngoài manifest, tôi không review.
- Các giả định trên staging chưa kiểm: hành vi `iat` của Auth, độ lệch đồng hồ, việc thu hồi refresh token và magic link. Chúng chờ QRP-T01 và QRP-T15.
- Chưa có code hay test nào của tính năng để chạy.
- Chưa dựng thử `readImageDimensions` cho từng định dạng ảnh.
- Phần bảo mật của B-18, cụ thể là chọn phương án tối thiểu `date_trunc` thay vì mốc `dispatch` hay `amr`, thuộc phạm vi reviewer B.

**Bảng finding**

| Finding | Chặn / không chặn và lý do | Vị trí + bằng chứng | Tác động | Cách kiểm lại | Trạng thái |
|---|---|---|---|---|---|
| A-17 `iat` so với `applied_at` | Từng chặn | design.md dòng 79–85; spec.md dòng 12; usecases.md dòng 42; testplan.md dòng 133–147; tasks T01, T15; proposal.md dòng 171. Điều kiện `to_timestamp(iat) < date_trunc('second', applied_at)`. JWT thiếu `iat` thì chặn. (c1)–(c4) đúng số học (kiểm tra 6). Bước 3 đứng trước bước 4, khớp danh sách ở R1. Giả định thu hồi refresh token dẫn đúng limitations.md dòng 34 | Máy có phiên cũ không tạo được mã. Máy vừa ghép lại không bị chặn nhầm khi cùng giây | Đọc lại các vị trí đã nêu | **Đã đóng.** Còn một ghi chú độ chính xác ở A-29 |
| A-18 TC-14 (d) khẳng định sai hành vi App | Từng chặn | design.md dòng 13 khớp App.tsx dòng 65 (đã kiểm ở vòng 2). UC-04 có luồng thay thế mới. TC-QRP-14 (d) giữ màn ghép và tắt nút | Không thêm hành vi điều hướng | Như trên | **Đã đóng**, theo lựa chọn (a) |
| A-19 DEC-QRP-07 lệch phương án Linh đã nhận | Từng chặn | proposal.md dòng 113–122, 155–158, 176–177, 182, 190–192, 205; design.md dòng 314; tasks.md dòng 5, 12–13, 210. Mục 1 có đúng hai câu được trích. Chỗ lệch được ghi riêng kèm lý do. Q-QRP-03 chặn QRP-T00. DEC-QRP-11 ghi "chưa được Linh chốt", đúng quy tắc README dòng 73 | Ghi đúng người quyết định. Chỗ thu hẹp phạm vi phải qua Linh | Đối chiếu transcript lượt 4 nếu cần (xem Chưa kiểm) | **Đã đóng** |
| A-20 Tập HTTP của cổng | Từng chặn | design.md dòng 18: 400/409/503 ở action ẩn danh; thêm 401/403 ở action có phiên quán (owner-otp.js dòng 124); luồng quên key chỉ 400 (dòng 107–110) | Hợp đồng cổng mô tả đúng code | Đọc owner-otp.js dòng 107–130 | **Đã đóng** |
| A-21 R2 khi tab bị ẩn | Từng chặn | spec.md dòng 28–33; design.md dòng 199–200; usecases.md dòng 29; TC-QRP-18 (b') ở testplan.md dòng 316 và 322 | Ba artifact cùng một quy tắc | Như trên | **Đã đóng** |
| A-22 Chế độ build ở TC-23 (c) | Từng chặn | design.md dòng 25; testplan.md dòng 388–403. Khớp `previewBuildEnvironment` dòng 140–153, test dòng 92–96 và 149–159 (kiểm tra 8, 9) | Tên chế độ và kỳ vọng khớp code | Đọc lại các dòng code đã nêu | **Đã đóng** |
| A-23 Thứ tự bảng điều phối | Từng chặn | design.md dòng 170–184: đánh số, xét từ trên xuống, trường hợp đầu tiên khớp thì áp dụng. UC-03 thêm luồng query lỗi. TC-QRP-14 (c) và (i) ở testplan.md dòng 241 và 250 | Không còn trường hợp hai nhánh cùng khớp | Như trên | **Đã đóng** |
| A-24 Lượt đổi key `pending` kéo dài | Không chặn ở vòng 2 | design.md dòng 86, 232, 252, 298; spec.md dòng 12; usecases.md dòng 44; TC-QRP-09 (b) ở testplan.md dòng 131 và 144; tasks T08 (dòng 144). Câu thông báo khớp StoreKeyRotationPanel.tsx dòng 293 | Câu báo đúng nguyên nhân. Không tự thử lại | Như trên | **Đã đóng**, theo lựa chọn (d) |
| A-25 Khoảng trống phủ kiểm | Không chặn | (a) TC-07 (e) ở testplan.md dòng 105 và 111, giao cho T07 (tasks.md dòng 133). (b) tasks.md dòng 76–78, 91, 133, 160. (c) TC-27 (g) ở testplan.md dòng 458 và 466. (d) design.md dòng 32 và 235; spec.md dòng 87; TC-13 (k) | Mỗi phần TC đều có task nhận | Chạy `trace_check.py` | **Đã đóng.** Độ chính xác của ca (k) để ở A-28 |
| A-26 TC-15 (e), (g) | Không chặn | testplan.md dòng 261, 263, 270, 272 | Ca kiểm dựng được | Như trên | **Đã đóng** |
| A-27 Câu chữ Q-QRP-02 | Không chặn | proposal.md dòng 185–189 | Điều kiện của QRP-T15 rõ | Như trên | **Đã đóng** |
| A-14 (ghi chú) Máy quán tạm ngưng không có lối gỡ ghép | Không chặn | design.md dòng 299; UC-05 | Giới hạn đã được ghi | Như trên | **Đã đóng** bằng cách ghi giới hạn |
| A-28 Ranh giới 2048 ký tự không kiểm được riêng | **Không chặn.** Ở mọi nhánh người dùng đều nhận `PAIRING_IMAGE_NOT_POS`, không ảnh hưởng nghiệp vụ hay dữ liệu | design.md dòng 32 chưa định nghĩa link hợp lệ được phép có đường dẫn hay query gì. tasks.md dòng 56 loại link có tham số thừa. Một link hợp lệ chỉ dài khoảng 89 ký tự (`https://pos-cafe-azure.vercel.app/#pair-token=` cộng 43 ký tự). Vì vậy không có chuỗi 2048 ký tự nào hợp lệ. TC-13 (k) (testplan.md dòng 220) không nói phần đệm nằm ở đâu. Unit test "chuỗi 2048 và 2049 ký tự" (tasks.md dòng 57) không ghi kỳ vọng cho ca 2048 | Ca (k) và ca biên 2048/2049 đều đạt, dù bỏ quy tắc độ dài hay giữ, nên không chứng minh được quy tắc này | Nêu rõ việc kiểm độ dài chạy trên chuỗi thô, trước khi phân tích URL. Ở ca 2049 ký tự, kiểm (bằng spy) rằng bước phân tích URL không được gọi. Hoặc bỏ cặp biên 2048/2049 và chỉ giữ "dài hơn 2048 thì `NOT_POS`" | Mới, không chặn |
| A-29 Câu giả định lệch đồng hồ dưới 1 giây | **Không chặn.** Đây là độ chính xác của câu chữ. Hệ quả đã có điều kiện dừng ở QRP-T15 | design.md dòng 296. Gọi `a` là `applied_at`, `t` là lúc ghép lại, `δ` là độ trễ của đồng hồ Auth so với database. Máy không bị chặn khi `floor(t − δ) ≥ floor(a)`. Ví dụ `a` = T0+30,1, `t` = T0+30,3, `δ` = 0,5: khi đó `iat` = T0+29 và máy bị chặn dù `δ` dưới 1 giây. Điều kiện đủ là `δ ≤ t − a`. Trên thực tế, lần ghép lại cần response trả về và người dùng bấm nút (handler.ts dòng 424–425; StoreKeyRotationPanel.tsx dòng 278–281), nên `t − a` thường lớn hơn 1 giây | Có thể báo `AUTH_REQUIRED` nhầm, kéo dài tới 3.600 giây, trên máy vừa ghép lại | Sửa câu thành "độ trễ của Auth nhỏ hơn khoảng thời gian từ lúc áp key tới lúc ghép lại". Giữ ngưỡng 1 giây ở QRP-T01 như cổng kiểm thực tế | Mới, không chặn |
| A-30 Thông báo `AUTH_REQUIRED` chưa nêu lối ghép lại thủ công | **Không chặn.** Đây là cải tiến, lựa chọn (e) vẫn đúng | design.md dòng 255 chỉ nêu đường quay về màn ghép khi phiên hết hạn. Code đã có lối thủ công cho mọi người dùng: nút "Gỡ ghép thiết bị này" trên màn nhập PIN (PasscodeScreen.tsx dòng 91–99 và 141–146) | Câu "Vui lòng ghép lại" làm theo được ngay: khóa máy, gỡ ghép, rồi ghép bằng key mới | Thêm lối này vào design.md dòng 255 hoặc UC-01. Có thể thêm một bước vào TC-QRP-15 (d) | Mới, không chặn |

**`review-r2-a.md`: đúng nguyên văn.**
- Khác biệt duy nhất là những gì ghi chú ở dòng 3 đã khai: dòng ghi chú lưu trữ và các ký tự `<`, `>` được khôi phục.
- Ngoài ra chỉ có một ký tự xuống dòng ở cuối file. Ký tự này không đổi nội dung.

**Nhất quán theo B-18, B-19, B-20**
- **B-18.** Áp dụng thống nhất ở spec R1, design bước 3 và mục Rủi ro, UC-01, TC-QRP-09 (c1)–(c4) và (d), TC-QRP-25, tasks T01 và T15, DEC-QRP-11.
  - Tác giả chọn phương án tối thiểu B nêu (`date_trunc`), không chọn mốc `dispatch` hay `amr`.
  - Về nghiệp vụ, lựa chọn này chấp nhận được vì có ca staging (d) và điều kiện dừng. Mức đủ về bảo mật do reviewer B kết luận.
- **B-19.** Thống nhất ở spec.md dòng 84, design.md dòng 32 và 212, UC-04 bước 3, TC-QRP-13 (g), (i), (j), (l), tasks T02 và T11.
  - Ca (g) có 48 triệu điểm ảnh, vượt 40 triệu, nên bị loại ngay từ header. Kỳ vọng "0 lời gọi `createImageBitmap`" vì thế đúng.
- **B-20.** Thống nhất ở design.md dòng 25, spec R11, TC-QRP-23 (c1)–(c3) và tasks T04.
  - Có một chỗ cố ý khác gợi ý của B: Preview không đặt `VITE_PUBLIC_APP_ORIGIN`.
  - Chỗ khác này đã được ghi ở bảng vòng 2 của hồ sơ task. Đánh giá ở lựa chọn (c).

**Đánh giá các lựa chọn của tác giả**
- **(a) A-18, giữ điều hướng hiện có: chấp nhận.**
  - Không thêm hành vi mới, khớp App.tsx dòng 65 và DEC-QRP-08.
  - Thêm chuyển màn từ storePairing sang passcode sẽ là mở rộng phạm vi mà Linh chưa giao.
- **(b) A-19, khôi phục DEC-QRP-07: chấp nhận.**
  - Hai câu trích khớp nguyên văn điều phối viên đưa.
  - Chỗ thu hẹp phạm vi là lệch so với phương án Linh đã nhận, nên phải chặn QRP-T00 bằng Q-QRP-03. Tác giả đã làm đúng như vậy.
  - Nhãn mới của DEC-QRP-11 đúng quy tắc ghi người quyết định.
- **(c) Preview không đặt `VITE_PUBLIC_APP_ORIGIN`: chấp nhận, và đúng hơn gợi ý của B-20.**
  - DEC-QRP-07 mục 1 ghi "Bản thử và máy local dùng domain đang mở".
  - Nếu đặt origin chính cho Preview, QR sẽ trỏ về bản demo, nơi R11 tắt tính năng và cổng từ chối `redeemPairingCode`. Luồng ghép khi đó hỏng.
  - Nếu đặt chính URL Preview thì trùng với `location.origin`, mà URL Preview lại đổi theo từng lần triển khai.
- **(d) A-24, `PAIRING_ROTATION_PENDING` chỉ ở đường tạo mã: chấp nhận.**
  - Người tạo mã đã xác thực và có `settings.manage`, nên báo trạng thái đổi key cho họ không làm lộ thông tin.
  - Đường đổi mã là ẩn danh, giữ `PAIRING_CODE_INVALID` để không lộ trạng thái nội bộ, nhất quán với R8.
- **(e) `AUTH_REQUIRED` chỉ hiện thông báo: chấp nhận.**
  - `requireStorePairing` chỉ chạy cho chủ quán (useRotatedStorePairing.ts dòng 16). Với quản lý, lời gọi sẽ không làm gì.
  - Mẫu ở StoreKeyRotationPanel.tsx dòng 165 thuộc một panel chỉ dành cho chủ quán, nên không áp sang panel này được.
  - Hành vi này khớp quyết định 42 và câu cảnh báo ở dòng 307–309.
  - Đường mất phiên có thật (authRepo.ts dòng 44–51, App.tsx dòng 124–138). Lối thủ công nêu ở A-30.

**Verdict: APPROVE**

**Lý do verdict và giới hạn**
- **Lý do.**
  - Mọi finding chặn của vòng 2 (A-17 đến A-23) đã đóng ở mức spec, kèm bằng chứng đối chiếu code.
  - A-24 đến A-27 và ghi chú A-14 đã đóng.
  - Bản sửa không sinh finding chặn mới. A-28, A-29 và A-30 là ghi chú không chặn, có thể sửa cùng lúc khi Linh duyệt QRP-T00.
- **Giới hạn.**
  - Kết luận này chỉ ở mức spec, trong phạm vi nghiệp vụ, toàn vẹn dữ liệu, nhất quán và khẳng định về code.
  - Các giả định chỉ staging xác nhận được vẫn chờ QRP-T01 và QRP-T15: thu hồi refresh token, độ lệch đồng hồ Auth, magic link.
  - Q-QRP-02, Q-QRP-03 và các nhóm của DEC-QRP-11 vẫn chờ Linh chốt. APPROVE của reviewer không thay cho việc Linh duyệt ở QRP-T00, và không cho phép áp SQL, triển khai hay phát hành.
  - Nguồn chữ của hai câu giải thích thêm ở DEC-QRP-07 mục 1 chưa xác minh được (xem Chưa kiểm).
- **Hash đo lại lúc kết thúc:** 06/12/2026 15:26:33, cả 12 file khớp manifest ở trên.
