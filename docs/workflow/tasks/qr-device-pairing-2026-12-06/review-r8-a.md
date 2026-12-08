# Báo cáo review — vòng spec 8 — reviewer A

Lưu nguyên văn báo cáo của subagent reviewer ngày 07/12/2026. AI điều phối chỉ thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: APPROVE.** Bảy finding vòng 7 của reviewer A (A-35 đến A-41) đều đã đóng. Vòng này có ba ghi chú mới, A-42 đến A-44, đều không chặn.

- **Vai trò:** reviewer A (QRP-REV-A), subagent không tham gia tạo nội dung đang review.
- **Phạm vi:** phần sửa theo bảng "Finding vòng 7" trong hồ sơ task, và ảnh hưởng của phần sửa tới các phần còn lại.
- **Tiêu chí:** nghiệp vụ, toàn vẹn dữ liệu, nhất quán giữa các artifact, khẳng định về code.
- **Ràng buộc đã giữ:**
  - Chỉ đọc. Không sửa file nào của repo, không gọi mạng, không chạm Supabase hay staging.
  - Không đụng `trace_out.txt` ở gốc docs và `docs/workflow/tasks/README.md`.
  - `trace_check.py` chạy với thư mục làm việc là scratchpad.

## Candidate và hash

- **Manifest:** `qrp-candidate-r8.sha256`, gồm 23 file, đường dẫn tương đối tính từ `D:/Workspace/pos-cafe-de-tai-docs-local`.
- **Kết quả đo hash:**
  - Lúc bắt đầu (07/12/2026 08:47:13), chạy `sha256sum -c` từ gốc docs: 23/23 OK.
  - Bản chụp `qrp-r8/` khớp manifest 23/23.
  - So với vòng 7, `usecases.md` và báo cáo vòng 1–6 giữ nguyên hash.
- **Trạng thái hai worktree:**
  - Docs worktree ở HEAD `971a1caf42005684b277c6e719ddfa9ee29b6904`, `git status` vẫn như vòng 7.
  - Code worktree ở `29852a5`, sạch.

| SHA-256 | File |
|---|---|
| `297df2e4585a53329fa6e0f990973ad9eb98ea40f92dd5e07557e1c9e29158aa` | `docs/workflow/tasks/qr-device-pairing-2026-12-06.md` |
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
| `397f8e86b79379bde805aede23de732c755b6d133507160c13f0864f1c3e99db` | `.../review-r7-a.md` |
| `1873fe45a52cd23056e7877c5b9a28fb50aa1ee897df178455d472c24365e6ff` | `.../review-r7-b.md` |
| `4082da655a6125f78c95446d7b44c684bf44b9b7d31ce93ed3fe33b81505dc24` | `openspec/changes/add-employee-pin-attempt-limit/proposal.md` |
| `cfa62259f39f5bae0efa9fba365021c141a1241f3d51a29974f6ce85e0badd08` | `openspec/changes/add-qr-device-pairing/design.md` |
| `41f890e0b7e64d6fa74e87ddf3d05ab34363d3fcd654f95f34110150b4ba0118` | `.../proposal.md` |
| `bd81377252cf39bcbc2402cf67f4ad0569ec64c3996108b26074596d4de0670e` | `.../specs/store-onboarding/spec.md` |
| `b43c9c0f8e006c67191ce02df5c381f1a387fa633b2189872dabd7059d776e2b` | `.../tasks.md` |
| `d60629a7c2936691b157c2fe7677306859b3e28893e810a3a16ddd1c6b2481dc` | `.../testplan.md` |
| `7b402f2789ca4782abc094490d5ad65dbfafd5e692280b8ee09dff50a571ce82` | `.../traceability.md` |
| `37ef8109e0b1cf57e1a8e494ca50442f7b62f8c9073fa9deaa2869775b3926a3` | `.../usecases.md` |

## Nguồn đã đọc

- **Diff và báo cáo vòng trước:**
  - Toàn bộ `r7r8.diff` (950 dòng).
  - `review-r7-b.md`, phần B-29 đến B-34.
  - Bảng "Finding vòng 7" trong hồ sơ task.
- **Transcript phiên chính:**
  - Tin nhắn AI gửi Linh lúc 06/12/2026 13:20:28 UTC, có các câu hỏi Q-QRP-02 và Q-QRP-03 mà Linh trả lời.
  - Câu trả lời của Linh ở dòng 2958.
- **Code tại commit `29852a5`:**

| File | Dòng đã đọc |
|---|---|
| `api/owner-otp.js` | 36–100 |
| `supabase/functions/owner-provisioning/index.ts` | 116–125 |
| `supabase/candidate/permission-identity.sql` | 126–158, 536–545 |
| `supabase/candidate/permission-administration.sql` | 312–322 |
| `supabase/migrations/016_activate_write_protocol.sql` | 258–280 |
| `scripts/permission-activation-steps.mjs` | 30–52 |
| `scripts/permission-activation-bundle.mjs` | 1–15 |
| `scripts/project-public-demo.mjs` | 9 và 125–131 |
| `scripts/project-release.mjs` | phần `verify` |
| `.github/workflows/frontend-release.yml` | 45 và 62 |
| `ci/release-policy.json` | 17–28 và 73–78 |

## Các kiểm tra đã làm

1. **Báo cáo vòng 7 của tôi được lưu nguyên văn.** Tôi trích lại báo cáo từ transcript của subagent rồi so với `review-r7-a.md`. Hai bản chỉ khác ở dòng ghi chú điều phối (dòng 3) và ký tự xuống dòng cuối file.
2. **Nguyên văn Q-QRP-02 và Q-QRP-03.** Bảy dòng trích trong DEC-QRP-12 và DEC-QRP-13 trùng từng chữ với proposal vòng 6, dòng 185–192. Khác biệt duy nhất là dòng mở đầu câu hỏi không còn dấu gạch đầu dòng, vì đã chuyển thành khối trích dẫn. Nhãn của phần trích xem A-42.
3. **Đối chiếu code:**
   - Scenario mới của R11 liệt kê sáu action. Danh sách này khớp sáu action bị chặn trên bản demo ở `api/owner-otp.js` dòng 44–50 và 76.
   - Hai action đang mở trên demo, `requestCreateStoreOtp` và `requestRotateStoreKeyOtp`, không nằm trong điều kiện chặn ở dòng 76. Mong đợi của TC-27 (e2), (e3) đúng với code.
   - Edge Function đọc cờ lúc nạp module (index.ts dòng 119–123).
   - Workflow phát hành chạy `project-release.mjs verify` ở dòng 45 và 62.
   - Các dòng ghim hash trong `ci/release-policy.json` (19–20, 27, 75–76) khớp danh sách ở đầu `tasks.md`. Các file test mà QRP-T04, T05 và T16 sửa không bị ghim.
   - Guard chạy trực tiếp của `project-public-demo.mjs` nằm ở dòng 129–131, đúng như QRP-T16 dẫn.
   - Chuỗi khóa `permission_identity_lock` → `permission_store_mutex` → `pg_advisory_xact_lock` đúng như proposal PIN mô tả.
4. **Lệnh kiểm:**
   - `openspec validate add-qr-device-pairing --strict`: hợp lệ.
   - `trace_check.py`: OK.
   - Không còn chỗ nào trong tasks, design hay testplan nhắc Q-QRP-02 hoặc Q-QRP-03 như câu hỏi đang mở.

## Trạng thái finding vòng 7 của reviewer A

| Finding | Kết luận | Căn cứ |
|---|---|---|
| A-35 (chặn) | **Đóng** | Xem mục "Chi tiết A-35" bên dưới |
| A-36 (chặn) | **Đóng** | Xem mục "Chi tiết A-36" bên dưới |
| A-37 | **Đóng** | Định nghĩa "có hiệu lực" nằm một chỗ ở DEC-QRP-13: phần đếm và chặn phía server đã áp trên database staging dùng chung, còn giao diện có trên domain chính trước QRP-T16 hoặc cùng lượt. Proposal dòng 27 và 52, R11 dòng 156, design mục Rủi ro, T15, T16, DEC-PIN-02, TC-29 (c) và traceability đều dùng hoặc trỏ về định nghĩa này. TC-29 (c) nay chỉ khẳng định bộ đếm và cảnh báo; phần chặn 15 phút dựa vào biên bản của change PIN. Còn một chỗ sót nhỏ ở testplan dòng 22 (A-44) |
| A-38 | **Đóng** | Design ở mục Cổng ghi điều kiện cấu hình, dẫn index.ts dòng 116 và handler.ts dòng 149–159. T16 có điều kiện merge: Linh xác nhận hai khóa ingress cùng giá trị, không ghi giá trị ra đâu |
| A-39 | **Đóng** | Hồ sơ dòng 63 ghi cổng review spec đạt trên candidate vòng 6 và phải đạt lại. "Bước tiếp theo" mở đầu bằng việc hai reviewer `APPROVE` |
| A-40 | **Đóng** | Proposal PIN thêm câu 7, có hai phương án và khuyến nghị (a) kèm lý do. Câu này dẫn đúng PasscodeScreen.tsx dòng 77–81. Mục "Ràng buộc" trỏ tới câu 7 |
| A-41 | **Đóng** | Mục 11.6 thêm lối ghép lại bằng mã QR, khớp usecases.md dòng 47. Mục 11.7 ghi rõ cùng 11.6 cụ thể hóa DEC-QRP-09 mục 3 |

### Chi tiết A-35

- **Ba câu cũ đã được viết lại:**
  - proposal dòng 95, design dòng 306 và proposal PIN dòng 9 nay đều ghi: "Linh yêu cầu … phase riêng. AI đề xuất … trước QRP-T15; Linh xác nhận ở QRP-T00".
- **DEC-QRP-12 và DEC-QRP-13 tách rõ hai phần:**
  - phần Linh chốt;
  - phần AI cụ thể hóa, chờ Linh xác nhận.
  - Cả hai mục chép nguyên văn câu hỏi.
  - Việc ánh xạ câu trả lời sang phương án (b) và (a) được ghi rõ là cách AI hiểu.
- **DEC-QRP-13 ghi cách hiểu khác của Linh:** câu "lưu lại làm phase riêng" có thể hiểu là để sau. Khi đó cần chấp nhận rủi ro theo phương án (b).
- **Dòng mở đầu mục Quyết định (dòng 58) đã sửa đúng.**
- **Việc của QRP-T00 nay thống nhất ở bốn chỗ:**
  - tasks.md dòng 16;
  - proposal dòng ~258;
  - hồ sơ task, mục "Việc chờ Linh";
  - hồ sơ task, mục "Bước tiếp theo".
- **DEC-PIN-02 tách đúng:**
  - trạng thái "đã chấp nhận" chỉ còn cho việc làm phase riêng;
  - thứ tự được ghi là AI đề xuất.
- **Kết quả rà soát:** không còn chỗ nào ghi phần AI đề xuất như thể Linh đã chốt. Lần rà soát tìm các cụm "Linh chọn", "Linh chốt" và "Linh yêu cầu" trong ba file proposal, design, tasks và hồ sơ task.

### Chi tiết A-36

- **QRP-T16 có hai nhóm điều kiện:**
  - **Điều kiện bắt đầu:**
    - vòng code của QRP-T14 cho T02–T13 đã `APPROVE`;
    - QRP-T15 đạt;
    - phần server của change PIN đã áp trên staging và có biên bản đạt.
  - **Điều kiện merge PR và phát hành:**
    - review PR `APPROVE`;
    - giao diện PIN đã có trên domain chính, hoặc merge cùng lượt;
    - khóa ingress đúng;
    - Linh sẵn sàng phát hành.
- **Đã hết điều kiện vòng.**
- **Các artifact khác nhất quán với hai nhóm này:**
  - DEC-QRP-12 nói ba điều kiện để merge và phát hành. Điều kiện 3 tách review PR khỏi vòng code T02–T13.
  - tasks.md dòng 205: review PR của T16 trước khi merge.
  - R11: điều kiện phát hành.
  - design: điều kiện bắt đầu ở mục Rủi ro.
  - Hồ sơ task, mục "Việc chờ Linh" và "Bước tiếp theo" (bước 5).
- **Điểm mới, hợp lý:** câu "không merge PR khi chưa sẵn sàng phát hành", vì workflow luôn phát hành commit ở đầu `main`.

## Kiểm theo trọng tâm 4: proposal giới hạn PIN

- **Câu 1:**
  - Công thức 1.042/(N+1) ngày đúng: thời điểm trúng sớm nhất trong N biến đều trên [0, 1.042 ngày] có kỳ vọng như vậy. Với N = 10, kết quả khoảng 95 ngày.
  - Câu 1 (b) nói dò song song không nhanh hơn. Điều này đúng: giới hạn chung của quán khống chế tổng số cặp (nhân viên, PIN) thử được.
  - Câu hỏi vẫn để Linh chọn.
- **Câu 5:**
  - Kết luận đúng: hai hàm cũ không còn gọi được sau khi kích hoạt quyền, và lối tự đổi PIN cần phiên của chính nhân viên.
  - Khuyến nghị có lý do, có phương án khác, không chốt thay Linh.
  - Cách dẫn chứng chưa chính xác, xem A-43.
- **Câu 7:** có hai phương án và khuyến nghị, không chốt thay Linh.
- **Mục "Ràng buộc cho bước viết đặc tả":**
  - Đây là ràng buộc kỹ thuật rút từ code, không phải quyết định nghiệp vụ.
  - Riêng việc có đếm lần nhập PIN sai định dạng hay không được để mở đúng chỗ.
  - Các dòng dẫn chứng đều đúng: suspension.sql dòng 123, 124, 127; permission-identity.sql dòng 129–134.
  - Câu "raise thì rollback làm mất lần tăng bộ đếm" đúng.
- **DEC-PIN-01 và DEC-PIN-02:** ghi đúng người chốt.

## Finding mới

### A-42 — Nguyên văn câu hỏi được trích từ proposal, trong khi Linh trả lời trực tiếp bản tóm tắt trong chat

- **Mức:** không chặn.
- **Vị trí:** proposal.md, DEC-QRP-12 (dòng ~214) và DEC-QRP-13 (dòng ~235), dòng "Câu hỏi AI đã hỏi ngày 06/12/2026, nguyên văn:".
- **Bằng chứng:**
  - Đoạn trích đúng từng chữ với proposal vòng 6, dòng 185–192.
  - Linh trả lời tin nhắn chat lúc 06/12/2026 13:20:28 UTC. Tin nhắn đó hỏi bằng lời khác:
    - "Q-QRP-03: chỉ bật tính năng trên bản Preview (tôi khuyến nghị) hay đưa luôn domain chính vào change này."
    - "Q-QRP-02: làm change giới hạn số lần thử sai PIN trước (tôi khuyến nghị), hay chấp nhận rủi ro bằng văn bản. Câu này chặn QRP-T15."
  - Hai câu chat này củng cố cách AI ánh xạ:
    - Linh dùng lại đúng chữ "luôn".
    - Chat nói rõ Q-QRP-02 chặn QRP-T15.
  - Nhãn hiện tại có thể khiến người đọc hiểu đoạn trích là lời đã hỏi trong chat.
- **Hướng sửa:**
  - Đổi nhãn thành "Câu hỏi trong proposal bản ngày 06/12/2026, nguyên văn".
  - Thêm câu hỏi dạng tóm tắt trong chat mà Linh trả lời trực tiếp, ghi ngày và giờ.

### A-43 — Câu 5 của proposal PIN dẫn chứng việc thu quyền chưa chính xác

- **Mức:** không chặn. Kết luận vẫn đúng, và proposal đã ghi bước viết đặc tả sẽ kiểm lại trên staging.
- **Vị trí:** proposal PIN dòng 74–75.
- **Bằng chứng:**
  - **016 dòng 262–267:** chỉ thu quyền `verify_employee_pin`. Ngay sau đó:
    - dòng 269–275 cấp lại quyền `start_employee_session` cho `authenticated`;
    - dòng 278 cấp quyền cho `anon`.
  - **permission-administration.sql dòng 318:** thu quyền của cả hai hàm khỏi `public`, `anon`, `authenticated` và `service_role`. File này áp ngay sau `permission-identity.sql` theo `permission-activation-bundle.mjs` dòng 7–8.
  - **`permission-activation-steps.mjs` dòng 41–46:** còn xóa hẳn `verify_employee_pin`.
  - Như vậy kết luận chỉ đúng khi gói kích hoạt quyền đã áp. Người đọc chỉ xem dòng 016 được dẫn sẽ hiểu sai về `start_employee_session`.
  - Câu "Ngoài đăng nhập, chỉ còn `permission_change_own_pin` so PIN hiện tại" rộng hơn thực tế. Các lệnh kiểm trùng PIN cũ cũng so với PIN hiện tại, nhưng không dùng để dò được, vì một lần đoán sai là đổi luôn PIN. Các lệnh đó nằm ở:
    - suspension.sql dòng 201;
    - permission-administration.sql dòng 185;
    - owner-forgot-pin.sql dòng 202.
- **Hướng sửa:** ghi riêng từng hàm.
  - `verify_employee_pin`: bị thu quyền ở 016 dòng 262–267, và bị xóa khi kích hoạt quyền.
  - `start_employee_session`: vẫn được cấp quyền ở 016 dòng 269–278, rồi bị thu quyền ở permission-administration.sql dòng 314–320.
  - Câu thứ hai sửa thành: "chỉ còn `permission_change_own_pin` nhận PIN hiện tại làm bằng chứng; các lệnh kiểm trùng PIN cũ không dùng để dò được vì đoán sai là đổi PIN".

### A-44 — Còn vài câu chưa theo định nghĩa chung và chưa ghi việc phải sửa nếu Linh đổi thứ tự

- **Mức:** không chặn.
- **Vị trí:**
  - testplan.md dòng 22;
  - hồ sơ task dòng 215;
  - DEC-QRP-13.
- **Bằng chứng:**
  - **testplan dòng 22** vẫn viết "sau khi change giới hạn thử sai PIN đã áp trên staging (DEC-QRP-13)". Trong khi đó T15 và định nghĩa ở DEC-QRP-13 nói "phần server".
  - **Hồ sơ task dòng 215** viết "Linh chốt làm thành change riêng `add-employee-pin-attempt-limit`". Linh chỉ nói "phase riêng"; tên change là do AI đặt.
  - **DEC-QRP-13** nêu khả năng Linh chọn làm QR trước nhưng không ghi các chỗ phải sửa khi đó. Các chỗ đó gồm:
    - R11 dòng 156;
    - design, mục Rủi ro;
    - T15;
    - T16;
    - testplan dòng 22;
    - TC-29 (c).
- **Hướng sửa:**
  - testplan dòng 22: đổi thành "sau khi phần server của change giới hạn PIN đã áp trên staging, theo thứ tự ở DEC-QRP-13".
  - Hồ sơ task dòng 215: đổi thành "Linh yêu cầu làm phase riêng; AI ghi thành change `add-employee-pin-attempt-limit`".
  - DEC-QRP-13: thêm một câu liệt kê các chỗ phải sửa nếu Linh đổi thứ tự ở QRP-T00.

## Lý do kết luận và giới hạn

- **Lý do APPROVE:**
  - **A-35:** mục Quyết định không còn ghi phần AI đề xuất như thể Linh đã chốt. Nguyên văn hai câu hỏi đã được khôi phục đúng. Việc của QRP-T00 thống nhất giữa proposal, tasks và hồ sơ.
  - **A-36:** điều kiện bắt đầu và điều kiện merge, phát hành của QRP-T16 đã tách rõ, hết điều kiện vòng, và nhất quán ở mọi artifact.
  - **A-37 đến A-41:** đã xử lý đúng.
  - **Phần sửa theo B-29 đến B-34** không gây mâu thuẫn mới về nghiệp vụ hay khẳng định về code.
  - **A-42 đến A-44** chỉ là ghi chú câu chữ và dẫn chứng.
- **Giới hạn:**
  - Kết luận chỉ ở mức spec, trong phạm vi nghiệp vụ, toàn vẹn dữ liệu, nhất quán và khẳng định về code.
  - Mức đủ về bảo mật của B-29 đến B-34 do reviewer B kết luận.
  - Không kiểm được:
    - giá trị secret thật;
    - việc gói kích hoạt quyền đã áp trên staging chưa;
    - việc instance Edge có nhận cờ mới mà không cần deploy lại hay không.
  - Không chạy test hay build.
  - Các quyết định ở QRP-T00 vẫn chờ Linh:
    - DEC-QRP-11;
    - cách hiểu "test ổn";
    - thứ tự so với change PIN.
- **Hash đo lại lúc kết thúc:**
  - Lúc 07/12/2026 08:51:24, `sha256sum -c` cho 23/23 file OK, khớp danh sách ở trên.
  - Docs worktree vẫn ở HEAD `971a1caf42005684b277c6e719ddfa9ee29b6904`.
  - Code worktree ở `29852a5`, không có thay đổi.
