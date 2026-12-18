# Báo cáo review — vòng spec 7 — reviewer A

Lưu nguyên văn báo cáo của subagent reviewer ngày 07/12/2026. AI điều phối chỉ thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

- **Vai trò:** reviewer A (QRP-REV-A). Tôi là subagent không tham gia tạo nội dung đang review.
- **Phạm vi:**
  - phần thay đổi so với vòng 6;
  - proposal mới `add-employee-pin-attempt-limit`;
  - ảnh hưởng của hai phần trên tới các phần còn lại.
- **Tiêu chí:** nghiệp vụ, toàn vẹn dữ liệu, nhất quán giữa các artifact, khẳng định về code.
- **Ràng buộc đã giữ:**
  - Chỉ đọc. Không sửa file nào của repo, không gọi mạng, không chạm Supabase hay staging.
  - Không đụng `trace_out.txt` ở gốc docs và `docs/workflow/tasks/README.md`.
  - `trace_check.py` chạy với cwd là scratchpad.

## Candidate và hash

- **Manifest:** `qrp-candidate-r7.sha256`, gồm 21 file, đường dẫn tính từ `D:/Workspace/pos-cafe-de-tai-docs-local`.
- **Kết quả đo:** `sha256sum -c` chạy từ gốc docs cho 21/21 OK cả lúc bắt đầu lẫn lúc kết thúc. Snapshot `qrp-r7/` khớp manifest.
- **Docs worktree:** HEAD `971a1caf42005684b277c6e719ddfa9ee29b6904`, trạng thái không đổi trong suốt lượt review:
  - `M docs/workflow/tasks/README.md`;
  - untracked: hồ sơ task và thư mục của nó, hai thư mục change, `trace_out.txt`.
- **Code worktree:** `29852a5ee910795e1203d6bbbf9c98214fa4d918`, sạch.

| SHA-256 | File |
|---|---|
| `1bafd5d55a07b2734a3a71088c7aec4ac951090b0fedbb26ab841cd11cc1d235` | `docs/workflow/tasks/qr-device-pairing-2026-12-06.md` |
| `5f21d47db712e9de984c9cc43c8fbc11c1a9273c61414f3f55a2f63be8037037` | `docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r1-a.md` |
| `605056133f3724c84152f70de7cea7ffa98bb5cd9c1b01ad8633f1040964dbae` | `.../review-r1-b.md` |
| `1886910735dddae087115508ab049818dc1b848f2a03ff2fb30c16f83968b026` | `.../review-r2-a.md` |
| `b14c6ce31fb3e8c93f26fb328d5d1234b61d6bdf65755b967bbf3acc5afe4361` | `.../review-r2-b.md` |
| `d567ac026c96b2acb33889ac6fc4386207787b90846013abe6c627aeadf3cdd9` | `.../review-r3-a.md` |
| `4c84cdbb60aac1691b28f904ee898246688ee4a2a2b65a35b0bc5c9250b14ab3` | `.../review-r3-b.md` |
| `64e7bd4ad8154d3014286a4efc51d089f429a5ef10a150bca0d4052e693a5f60` | `.../review-r4-a.md` |
| `39fcc8cc38adaf028678452dec899c061bc9581ab793ceb443e446d040293828` | `.../review-r4-b.md` |
| `61be547c33dc57712307b9d3af8f3b6be996a0e0edf536c6746e0a7c561a8ac5` | `.../review-r5-a.md` |
| `dbe53bcc869003fb5266e3c61b94ba401f6b777113a1a380df138114a3f6356f` | `.../review-r5-b.md` |
| `71f3ee884c05beeba590a7bb2cfe6b7346137d0b82b5a97a9204a52d8580dc42` | `.../review-r6-a.md` |
| `7a9cff2053a2e0fd5a19a61b121992a517c3156be67ad54fb26a1f300dcdbc20` | `.../review-r6-b.md` |
| `fbf414dbae6f0f24ab78b26c8881642dc7af8a5b1fdf2986ab015eda843ef42c` | `openspec/changes/add-employee-pin-attempt-limit/proposal.md` |
| `4854a5460f85e58127248e2ffe7985e815295d468690953ae3c3d5be57f92230` | `openspec/changes/add-qr-device-pairing/design.md` |
| `ddd9c84f9359c8827956f1c280aa2348496cfa5a11817341a2d34140268f58c8` | `.../proposal.md` |
| `2f9588421462a9250e93742414b1f5c3e1396b141fae526c2fcf010277ffaf33` | `.../tasks.md` |
| `05a32398ff385d0f9458511483a2fc5be184b350f3fb333e65b3a6cad74ee0b5` | `.../testplan.md` |
| `dfc2aea225acee7a60ea485dd8585d885a38c8bc6aaa2b3694e700bb8f315285` | `.../traceability.md` |
| `37ef8109e0b1cf57e1a8e494ca50442f7b62f8c9073fa9deaa2869775b3926a3` | `.../usecases.md` |
| `f2e0b4327524a06694697c5b0e48ef08a59c0168970e748a28e130c3984a68b1` | `.../specs/store-onboarding/spec.md` |

## Nguồn đã đọc

- **Diff vòng 6 sang vòng 7** (`diff -r qrp-r6 qrp-r7`):
  - File mới: `review-r6-a.md`, `review-r6-b.md` và thư mục `add-employee-pin-attempt-limit`.
  - File đổi: hồ sơ task và bảy artifact của change QR.
- **Toàn văn proposal PIN mới.**
- **Câu trả lời của Linh**, đọc nguyên văn trong transcript phiên chính:
  - vị trí: dòng 2958, 07/12/2026 01:10:14 UTC;
  - sau tin này không còn tin nào khác của Linh.
- **`docs/workflow/README.md` tại HEAD, dòng 70–72:** quy tắc ghi quyết định.
- **Code tại `29852a5`:**
  - `api/owner-otp.js` dòng 10–16 và 60–100;
  - `scripts/project-public-demo.mjs` dòng 9, 56–61, 85;
  - `.github/workflows/frontend-release.yml` dòng 1, 50, 68;
  - `supabase/functions/owner-provisioning/index.ts` dòng 116 và `handler.ts` dòng 149–159;
  - `supabase/candidate/owner-provisioning-suspension.sql` dòng 100–135;
  - `supabase/candidate/permission-identity.sql` dòng 226–236, 264–286, 360–368;
  - `supabase/migrations/003`, `011`, `014` ở các dòng proposal PIN dẫn;
  - `scripts/owner-provisioning-bundle.mjs` dòng 1–12;
  - `src/app/drawers/admin/StoreKeyRotationPanel.tsx` dòng 20–30;
  - `src/app/screens/PasscodeScreen.tsx` dòng 68–90;
  - `src/core/permissionErrors.ts`.
- **Spec gốc:** `openspec/specs/employee-session/spec.md` dòng 12–45.

## Các kiểm tra đã làm

1. **Lời Linh trong DEC-QRP-12 và DEC-QRP-13.**
   - Câu trích ở proposal.md dòng 213 và năm ý ở dòng 229–234 khớp nguyên văn transcript.
   - Tin của Linh còn một ý thứ tư về dọn file tạm. Đây là việc vận hành, nên không ghi vào spec là đúng.
   - DEC-QRP-12 ánh xạ câu "sẽ đưa lên domain chính luôn nếu test ổn" sang phương án (b) của Q-QRP-03. Ánh xạ này hợp lý, vì "luôn" là đưa việc phát hành vào change này.
   - Cách hiểu "test ổn" được ghi đúng là đề xuất của AI, chờ Linh xác nhận ở QRP-T00.
   - Phần thứ tự của DEC-QRP-13 có vấn đề, xem A-35.
2. **DEC-QRP-11 viết lại thành 11.1 đến 11.7.** So từng dòng với bản vòng 6: nội dung kỹ thuật được giữ, nhóm "Phát hành" được thay bằng DEC-QRP-12. Ba ý thêm mới đều khớp spec:
   - 11.4 "tính cả lần đúng và lần sai" khớp spec.md dòng 132: ghi bản đếm trước khi tra mã.
   - 11.7 "đổi mã trả `PAIRING_CODE_INVALID`" khớp R8, spec.md dòng 119.
   - 11.6 nêu `iat` trong phương án dự phòng, khớp design.md dòng 90.

   Đối chiếu các ví dụ:
   - 11.3: "Hết hạn lúc 15:05" khớp spec.md dòng 16 và testplan.md dòng 39.
   - 11.4: lần thứ 31 và câu "Thử quá nhiều lần…" khớp spec.md dòng 132 và 140, design.md dòng 100 và 242.
   - 11.6: câu báo khớp design.md dòng 255.
   - 11.7: câu báo khớp design.md dòng 244, thứ tự kiểm khớp design.md dòng 79–81.
   - 11.5: ảnh 50 triệu điểm ảnh vượt ngưỡng 40 triệu ở R6.
   - Ví dụ ở 11.6 có một chỗ thiếu, xem A-41.
3. **Nhất quán giữa proposal, spec R4/R11, design, use case, tasks, testplan và traceability.**
   - R4 (dòng 59) và R11 (dòng 154–173) tách đúng hai giai đoạn trước và từ QRP-T16.
   - Bảng cổng của design (dòng 156, 165–169), T04 (dòng 89), T05 (dòng 102, 106), TC-23 (c2) và TC-27 (e) khớp nhau.
   - Thông tin về code đều đúng:
     - `api/owner-otp.js` dòng 73–76: chữ ký và `apikey` của bản demo, danh sách action bị chặn;
     - `project-public-demo.mjs` dòng 9 là domain, dòng 56–61 chỉ phát hành commit ở đầu `main`;
     - `frontend-release.yml` dòng 1 là tên workflow, dòng 50 là `environment: production`.
   - `trace_check.py` báo OK: TC-29 có mặt đủ hai chiều ở R4, R5, R11, UC-01 và UC-03.
   - `openspec validate add-qr-device-pairing --strict` báo hợp lệ.
   - Không còn câu nào coi Q-QRP-02 hay Q-QRP-03 là câu hỏi còn mở. Không còn "chỉ bật trên Preview" ở nghĩa phạm vi cả change; các chỗ còn lại ghi rõ "trước QRP-T16".
   - Còn hai vấn đề: điều kiện bắt đầu QRP-T16 bị vòng (A-36) và cách ghi "giới hạn PIN có hiệu lực" lệch nhau giữa các file (A-37).
4. **Proposal PIN.** Mọi dẫn chứng code đều đúng dòng tại `29852a5`:
   - `permission_start_session` ở suspension.sql dòng 118–127 chỉ trả `INVALID_PIN`;
   - roster ở dòng 109–116;
   - chuỗi khóa OTP ở StoreKeyRotationPanel.tsx dòng 25;
   - so PIN hiện tại ở permission-identity.sql dòng 279;
   - `verify_employee_pin` ở 011 dòng 45–65;
   - `write_clock` ở 014 dòng 9–10;
   - `start_employee_session` ở 014 dòng 211–218.

   Các điểm khác:
   - Không tìm thấy chỗ so PIN nào khác có thể dùng để dò PIN. Các phép so còn lại là kiểm PIN mới trùng PIN cũ ở luồng đổi hoặc đặt lại PIN; mỗi lần dò sai ở đó là đổi luôn PIN.
   - Phép tính trong câu 1 (a) đúng: 10⁶ ÷ 10 × 15 phút = 1,5 triệu phút, khoảng 2,85 năm.
   - Hai requirement ở mục Capabilities có trong spec gốc.
   - Cả sáu câu hỏi đều có khuyến nghị và không câu nào bị chốt thay Linh.
   - Câu 2 (a) hiểu đúng nghĩa chữ "quá 5 lần".
   - Có hai điểm cần sửa: A-35 (dòng 9 và 83–85) và A-40.
5. **Hồ sơ task.**
   - Câu trả lời của Linh được tóm tắt đúng ý.
   - Cột xác nhận của bảng vòng 6 khớp `review-r6-a.md` (A-34 đóng; B-27 và B-24 nhất quán, khẳng định về code đúng) và `review-r6-b.md`.
   - B-28 được ghi đúng là chưa sửa ở vòng 6 và sửa ở vòng 7. Bản sửa ở testplan.md dòng 23 và 146 đúng hướng B đề nghị.
   - `review-r6-a.md` là nguyên văn báo cáo vòng 6 của tôi. Hai khác biệt duy nhất là dòng ghi chú ở đầu file và ký tự xuống dòng cuối file.
   - Trạng thái cổng review chưa cập nhật, xem A-39.
6. **`openspec validate add-employee-pin-attempt-limit --strict`** báo thiếu delta. Đây là trạng thái đã biết: nhiều change khác cũng mới có proposal, ví dụ `add-employee-time-clock`.

## Chưa kiểm

- Không chạy test hay build.
- Không kiểm cấu hình secret thật trên Vercel, GitHub hay Supabase.
- Không đọc lại các phần không đổi so với vòng 6.
- Mức đủ về bảo mật do reviewer B kết luận.

## Finding

### A-35 — Thứ tự giữa change PIN và QRP-T15/T16 được ghi là lựa chọn của Linh, nhưng thực ra là suy luận của AI và ở chỗ khác vẫn để mở

- **Mức:** chặn. Lỗi này vừa trái quy tắc ghi quyết định, vừa làm các artifact mâu thuẫn nhau về việc thứ tự đã chốt hay chưa.
- **Vị trí:**
  - proposal.md dòng 95;
  - design.md dòng 305;
  - `add-employee-pin-attempt-limit/proposal.md` dòng 9 và 83–85.
  - Đối chiếu với proposal.md dòng 228, 236–239, 243 và 247; tasks.md dòng 14; hồ sơ task dòng 72 và 76.
- **Bằng chứng:**
  - Linh chỉ viết các thông số giới hạn và câu "phần này cần lưu lại làm phase riêng". Linh không nêu thứ tự so với QRP-T15 hay QRP-T16.
  - DEC-QRP-13 (dòng 228) và DEC-PIN-02 (dòng 85) tự ghi đúng: "AI ghi theo phương án (a)".
  - Nhưng ba chỗ khác ghi như Linh đã chọn:
    - proposal.md dòng 95: "Linh chọn … làm trước QRP-T15";
    - design.md dòng 305: "Linh chọn làm … trước QRP-T15";
    - proposal PIN dòng 9: "Linh chọn … làm trước khi kiểm tính năng QR trên staging và trước khi phát hành".
  - Tiêu đề DEC-PIN-02 (dòng 83) gộp phần Linh nói với phần thứ tự do AI suy ra, dưới cùng trạng thái "đã chấp nhận".
  - Các artifact không thống nhất việc thứ tự đã chốt hay chưa:
    - tasks.md dòng 14 và hồ sơ dòng 76 đưa "Thứ tự làm giữa change này và change `add-employee-pin-attempt-limit`" vào việc Linh quyết ở QRP-T00;
    - proposal.md dòng 243 chỉ liệt kê DEC-QRP-11 và "test ổn";
    - hồ sơ dòng 72 chỉ hỏi vị trí trong roadmap.
  - Nguyên văn hai câu Q-QRP-02 và Q-QRP-03 cùng các phương án đã bị xóa: ở vòng 6 là dòng 185–192, ở vòng 7 dòng 247 chỉ còn ghi "đã trả lời". Thế nhưng:
    - DEC-QRP-13 (dòng 236) dựa vào "điều kiện đã ghi ở phương án (a)";
    - DEC-QRP-12 dựa vào "phương án (b)".

    Thư mục change chưa được commit, nên ngoài snapshot của review không còn nơi nào giữ hai câu hỏi đó.
  - `docs/workflow/README.md` dòng 70–72 yêu cầu quyết định quan trọng ghi các phương án đã thực sự cân nhắc. Quyết định AI tự chọn phải ghi đúng người chọn và căn cứ.
  - Chữ "lưu lại" cũng có thể hiểu là để sau. Đi cùng câu "đưa lên domain chính luôn", việc chặn QRP-T15 và QRP-T16 bằng change PIN ảnh hưởng thật tới lịch, nên cần Linh xác nhận.
- **Hướng sửa:**
  1. Viết lại ba câu, ví dụ: "Linh yêu cầu làm giới hạn thử sai PIN thành phase riêng (DEC-QRP-13). AI xếp change đó trước QRP-T15 và trước QRP-T16 theo điều kiện của phương án (a) ở Q-QRP-02; Linh xác nhận ở QRP-T00." Sửa tương tự dòng 9 và tiêu đề DEC-PIN-02 của proposal PIN.
  2. Trong DEC-QRP-13 và DEC-PIN-02, tách hai phần:
     - phần Linh chốt: năm ý về giới hạn và yêu cầu làm phase riêng;
     - phần AI đề xuất, chờ Linh xác nhận: thứ tự so với QRP-T15 và QRP-T16.
  3. Chép lại nguyên văn Q-QRP-02, Q-QRP-03 và các phương án như đã hỏi ngày 06/12/2026 vào mục "Phương án đã cân nhắc" của DEC-QRP-12 và DEC-QRP-13, để người đọc đối chiếu được ánh xạ (a)/(b).
  4. Thống nhất việc của QRP-T00 ở tasks.md dòng 14, proposal.md dòng 243 và hồ sơ dòng 72, 76. Câu đề xuất: "Linh xác nhận hoặc sửa thứ tự ở DEC-QRP-13: QRP-T15 chờ change PIN áp trên staging; QRP-T16 chờ giới hạn PIN có hiệu lực."
  5. Không bắt buộc: các ý 3–4 trong mục Nội dung của DEC-QRP-12 (biến build, cổng, Linh tự chạy workflow) là phần AI cụ thể hóa phương án (b). Nên ghi rõ như vậy.

### A-36 — Điều kiện bắt đầu QRP-T16 đòi review APPROVE cho chính PR mà QRP-T16 tạo ra

- **Mức:** chặn. Điều kiện như đang viết thì không thể đạt được, và đây là một trong ba điều kiện "test ổn" mà Linh được nhờ xác nhận ở QRP-T00.
- **Vị trí:** tasks.md dòng 226 và 235–238; proposal.md dòng 219–222. Đối chiếu tasks.md dòng 201.
- **Bằng chứng:**
  - Output của QRP-T16 là "Một PR code nhỏ trên nhánh topic" (tasks.md dòng 226).
  - Điều kiện bắt đầu cũng của task đó lại là "Review vòng code (QRP-T14) `APPROVE`, gồm cả PR này" (dòng 238).
  - DEC-QRP-12 điều kiện 3 (proposal.md dòng 222) viết "QRP-T16 chỉ bắt đầu khi … Review vòng code của QRP-T14 `APPROVE`, gồm cả phần thay đổi của QRP-T16".
  - Trong khi đó tasks.md dòng 201 ghi đúng trình tự: phần thay đổi của QRP-T16 được review trước khi Linh merge, tức là trong khi làm QRP-T16.
- **Hướng sửa:** tách hai cổng.
  - Điều kiện bắt đầu QRP-T16: vòng code QRP-T14 đã `APPROVE` cho candidate code của QRP-T02 đến QRP-T13.
  - Điều kiện merge và phát hành: review PR của QRP-T16 `APPROVE`.
  - Sửa DEC-QRP-12 điều kiện 3 theo cùng cách.

### A-37 — Điều kiện "giới hạn PIN có hiệu lực" được ghi theo nhiều cách

- **Mức:** không chặn. Trên thực tế kết quả giống nhau, nhưng câu chữ lệch nhau.
- **Vị trí:**
  - spec.md dòng 156; design.md dòng 324; proposal.md dòng 27, 52, 221, 239;
  - tasks.md dòng 237; proposal PIN dòng 85;
  - testplan.md dòng 510; traceability.md dòng 39.
- **Bằng chứng:**
  - Spec R11, design và proposal dòng 27, 52 viết "đã có hiệu lực".
  - DEC-QRP-12 điều kiện 2 và QRP-T16 viết "đã áp trên staging, và phần giao diện của nó đã có trên domain chính hoặc nằm trong cùng lượt phát hành".
  - DEC-QRP-13 dòng 239 cho phép cả giới hạn PIN, không riêng phần giao diện, "nằm trong cùng lượt phát hành".
  - Proposal PIN viết "trước hoặc cùng lượt với QRP-T16".
  - TC-29 (c) ghi là "xác nhận giới hạn đã có hiệu lực", nhưng ca này dừng trước mức bị chặn.
  - Trên thực tế kết quả không đổi:
    - bản demo dùng database staging (design.md dòng 324, proposal.md dòng 52);
    - QRP-T15 đã đòi SQL của change PIN áp trên staging;
    - vì vậy phần kiểm phía server đã chạy trên domain chính trước QRP-T16;
    - chỉ phần giao diện có thể đi cùng lượt phát hành.
  - Dù vậy, câu ở R11 chặt hơn câu ở DEC-QRP-13, và người đọc có thể hiểu là phần server được phép đến sau.
- **Hướng sửa:**
  - Định nghĩa một lần: "có hiệu lực" nghĩa là phần đếm và chặn phía server đã áp trên database staging, dùng chung cho Preview và domain chính; phần giao diện có thể phát hành cùng lượt với QRP-T16.
  - Dùng đúng câu đó ở R11, design, proposal dòng 27, 52, 239, QRP-T16 và DEC-PIN-02.
  - Ghi lại phạm vi của TC-29 (c): ca này chỉ xác nhận server có đếm lần sai và cảnh báo có hiện trên domain chính. Ngưỡng chặn 15 phút được kiểm trong change PIN.

### A-38 — Đường đi của bản demo cần khóa ingress demo trùng với khóa của Edge, nhưng điều này chưa được ghi

- **Mức:** không chặn. Design không viết sai, vì các action demo hiện có cũng dựa vào cấu hình này.
- **Vị trí:** design.md dòng 165–169; tasks.md dòng 235–241; testplan TC-27 (e).
- **Bằng chứng:**
  - Cổng ký request của bản demo bằng `POS_PUBLIC_DEMO_OTP_INGRESS_KEY` (`api/owner-otp.js` dòng 74).
  - Edge chỉ nạp `POS_CAFE_OTP_INGRESS_KEY` (`index.ts` dòng 116) và kiểm HMAC bằng đúng một khóa đó (`handler.ts` dòng 149–159).
  - Khóa demo được lấy từ secret của GitHub (`frontend-release.yml` dòng 68) và đưa vào Vercel (`project-public-demo.mjs` dòng 85).
  - Như vậy đổi mã trên bản demo chỉ chạy được khi hai secret có cùng giá trị.
  - TC-27 (e) giả lập `fetchImpl` nên không phát hiện được hai khóa lệch nhau. Phép kiểm đầu cuối đầu tiên là TC-29 (b), chạy sau khi đã phát hành.
- **Hướng sửa:**
  - Thêm vào design dòng 165–169 và điều kiện của QRP-T16 một điều kiện cấu hình: khóa ingress demo phải cùng giá trị với `POS_CAFE_OTP_INGRESS_KEY` của Edge trên staging.
  - Linh kiểm ở phần cài đặt secret và không ghi giá trị ra đâu.
  - Nếu hai khóa lệch, TC-29 (b) lỗi và đi theo đường lùi lại đã ghi.

### A-39 — Hồ sơ task vẫn ghi cổng review spec đã đạt, và "Bước tiếp theo" thiếu bước review vòng 7

- **Mức:** không chặn.
- **Vị trí:** hồ sơ task dòng 63, 65, 75–79. Đối chiếu tasks.md dòng 16.
- **Bằng chứng:**
  - Dòng 63 in đậm "Cổng review spec QRP-T14 đạt."
  - Dòng 65 ghi vòng 7 đã sửa cả bảy artifact.
  - QRP-T00 chỉ bắt đầu khi review spec đã `APPROVE` (tasks.md dòng 16).
  - Thế nhưng "Bước tiếp theo" mở đầu bằng "Linh duyệt QRP-T00", không có bước chờ hai reviewer `APPROVE` vòng 7.
  - Các phần khác của hồ sơ đúng (kiểm tra 5).
- **Hướng sửa:**
  - Sửa dòng 63 thành: "Cổng review spec QRP-T14 đạt trên candidate vòng 6. Vòng 7 đổi artifact nên cổng phải đạt lại."
  - Thêm bước đầu tiên: cả hai reviewer `APPROVE` vòng 7 trên cùng candidate cuối.

### A-40 — Proposal PIN chưa nói tới khoảng thời gian giữa lúc áp SQL lên staging và lúc giao diện mới lên domain chính

- **Mức:** không chặn. Server vẫn chặn đúng, nên đây không phải lỗ bảo mật.
- **Vị trí:** proposal PIN dòng 31–36 (Impact) và dòng 85.
- **Bằng chứng:**
  - DEC-PIN-02 yêu cầu áp SQL lên staging trước QRP-T15, còn giao diện thì "trước hoặc cùng lượt với QRP-T16".
  - Bản demo dùng database staging (design.md dòng 324).
  - Màn PIN hiện tại chỉ có câu báo riêng cho `INVALID_PIN` và `AUTH_REQUIRED`; mọi mã lỗi khác đi qua `toToastError` (PasscodeScreen.tsx dòng 77–81).
  - Vì vậy trong khoảng giữa hai thời điểm, người dùng trên domain chính:
    - bị chặn nhưng chỉ thấy câu báo chung, không thấy giờ hết chặn;
    - không thấy cảnh báo sau 5 lần sai, trong khi Linh yêu cầu có cảnh báo.
- **Hướng sửa:**
  - Thêm vào Impact, hoặc thêm thành câu hỏi kèm khuyến nghị, thứ tự phát hành phần server và phần giao diện. Ví dụ: phát hành giao diện lên domain chính ngay sau khi áp SQL, hoặc chấp nhận khoảng chuyển tiếp với câu báo chung.
  - Linh chốt khi giao làm change PIN.

### A-41 — Ví dụ ở 11.6 nói phải ghép lại "bằng key mới", trong khi UC-01 cho phép cả mã QR

- **Mức:** không chặn.
- **Vị trí:** proposal.md dòng 199 và mục 11.7 (dòng 201–208). Đối chiếu usecases.md dòng 47.
- **Bằng chứng:**
  - Dòng 199: "Muốn hiện mã, máy đó phải gỡ ghép rồi ghép lại bằng key mới."
  - usecases.md dòng 47: "ghép bằng key mới hoặc mã QR từ máy khác".
  - Ở vòng 6, cả hai ràng buộc về đổi key cùng được ghi là "cụ thể hóa DEC-QRP-09 mục 3". Ở vòng 7, mục 11.7 không còn liên kết này.
- **Hướng sửa:**
  - Sửa câu ở 11.6 thành "… gỡ ghép rồi ghép lại bằng key mới, hoặc bằng mã QR từ một máy đã ghép sau lần đổi key".
  - Thêm vào 11.7: "Mục này cùng 11.6 cụ thể hóa DEC-QRP-09 mục 3."

**Verdict: CHANGES_REQUESTED**

## Lý do verdict và giới hạn

- **Lý do:**
  - Phần thay đổi theo câu trả lời của Linh nhìn chung nhất quán:
    - hai giai đoạn trước và từ QRP-T16;
    - bảng cổng;
    - TC-23 (c2), TC-27 (e) và TC-29;
    - traceability;
    - đường lùi lại.
  - DEC-QRP-11 giữ nguyên nội dung kỹ thuật, các ví dụ khớp spec và design.
  - Proposal PIN đúng với code hiện tại, và các câu hỏi không chốt thay Linh.
  - Còn hai finding chặn, đều sửa nhỏ:
    - A-35: thứ tự giữa change PIN và QRP-T15/T16 được ghi là Linh chọn ở ba chỗ, trong khi DEC-QRP-13 ghi là AI suy ra, QRP-T00 còn để mở, và nguyên văn các phương án đã bị xóa;
    - A-36: điều kiện bắt đầu QRP-T16 bị vòng.
  - A-37 đến A-41 không chặn.
- **Giới hạn:**
  - Kết luận chỉ ở mức spec, trong phạm vi nghiệp vụ, toàn vẹn dữ liệu, nhất quán và khẳng định về code.
  - Mức đủ về bảo mật do reviewer B kết luận.
  - Cấu hình secret thật (A-38) không kiểm được từ đây.
  - Q-QRP-01 vẫn có điều kiện, chờ kết quả QRP-T01.
- **Hash đo lại lúc kết thúc:** 07/12/2026 08:38:27, `sha256sum -c` cho 21/21 file OK, khớp danh sách ở trên. Docs worktree vẫn ở HEAD `971a1caf42005684b277c6e719ddfa9ee29b6904`; code worktree ở `29852a5`, không có thay đổi.
