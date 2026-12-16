# Báo cáo review — vòng spec 9 — reviewer A

Lưu nguyên văn báo cáo của subagent reviewer ngày 07/12/2026. AI điều phối chỉ khôi phục các ký tự bị mã hóa khi chuyển (`&lt;`, `&gt;`) và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: APPROVE.** Cả ba ghi chú vòng 8 của reviewer A đã đóng:

- A-42: nhãn câu hỏi trong DEC-QRP-12 và DEC-QRP-13;
- A-43: câu 5 của proposal PIN;
- A-44: các câu còn lệch thứ tự hoặc định nghĩa chung.

Vòng này có một ghi chú mới không chặn, A-45. Danh sách "chỗ phải sửa" ở DEC-QRP-13 còn thiếu vài vị trí.

- **Vai trò:** reviewer A (QRP-REV-A). Tôi là subagent không tham gia tạo nội dung đang review.
- **Phạm vi:** phần sửa theo bảng "Finding vòng 8" và ảnh hưởng của phần sửa tới các phần còn lại.
- **Tiêu chí:** nghiệp vụ, toàn vẹn dữ liệu, nhất quán giữa các artifact, khẳng định về code.
- **Ràng buộc đã giữ:**
  - Chỉ đọc. Không sửa file nào của repo, không gọi mạng, không chạm Supabase hay staging.
  - Không đụng `trace_out.txt` ở gốc docs và `docs/workflow/tasks/README.md`.
  - `trace_check.py` chạy với cwd là scratchpad.

## Candidate và hash

- **Manifest:** `qrp-candidate-r9.sha256`, 25 file, đường dẫn tương đối tính từ `D:/Workspace/pos-cafe-de-tai-docs-local`.
- **Lúc bắt đầu (07/12/2026 08:56:09):** `sha256sum -c` chạy từ gốc docs cho 25/25 OK. Bản chụp `qrp-r9/` cũng khớp manifest, 25/25.
- **Lượt bị ngắt:** lượt review bị ngắt giữa chừng vì giới hạn sử dụng, sau đó tôi tiếp tục trên cùng candidate.
- **So với vòng 8:**
  - 5 file đổi: hồ sơ task, proposal PIN, proposal QR, `tasks.md`, `testplan.md`.
  - 2 file mới: `review-r8-a.md`, `review-r8-b.md`.
  - `design.md`, `spec.md`, `traceability.md` và `usecases.md` giữ nguyên hash.
- **Worktree:**
  - Docs ở HEAD `971a1caf42005684b277c6e719ddfa9ee29b6904`, `git status` không đổi so với các vòng trước.
  - Code ở `29852a5`, sạch.

| SHA-256 | File |
|---|---|
| `7fd127aee5925daa6f8a37530715d32075fdb8856f696c722cf37f78d579d3f7` | `docs/workflow/tasks/qr-device-pairing-2026-12-06.md` |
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
| `5bc4c1ce4f0dc5852a026eb38c60ef8ecf09977db0d983a7f1ffb4725f27d987` | `.../review-r8-a.md` |
| `1f1ac46b3fcb723ddeed3e89a7219de03ecd49deb7f59253e688fb37208c5dd7` | `.../review-r8-b.md` |
| `a3033a481be42307fe9dfc2e8edfd6ac6bab985ed699977472cae022fd4b97e4` | `openspec/changes/add-employee-pin-attempt-limit/proposal.md` |
| `cfa62259f39f5bae0efa9fba365021c141a1241f3d51a29974f6ce85e0badd08` | `openspec/changes/add-qr-device-pairing/design.md` |
| `7684ebc15a833d93a24f6b6acb4aad5fc9a7caf3c79488f298491b4ba309dadb` | `.../proposal.md` |
| `bd81377252cf39bcbc2402cf67f4ad0569ec64c3996108b26074596d4de0670e` | `.../specs/store-onboarding/spec.md` |
| `b8f2f8be420ee4529a533f955f61b60057a2c7ee04c10eed3c2eef6491523ab5` | `.../tasks.md` |
| `594db62af2db10e4f1d77c088d6468fdba2c50cc1eda7781eeb3dffbd26b1797` | `.../testplan.md` |
| `7b402f2789ca4782abc094490d5ad65dbfafd5e692280b8ee09dff50a571ce82` | `.../traceability.md` |
| `37ef8109e0b1cf57e1a8e494ca50442f7b62f8c9073fa9deaa2869775b3926a3` | `.../usecases.md` |

## Nguồn đã đọc

- **Diff:** toàn bộ `r8r9.diff`, 598 dòng.
- **Báo cáo vòng 8 của reviewer B:** phần B-35 đến B-37 trong `review-r8-b.md`.
- **Transcript phiên chính:**
  - các mục từ dòng 2945 đến 2962;
  - toàn văn tin nhắn AI gửi Linh ở dòng 2949, 06/12/2026 13:20:28 UTC.
- **Code tại `29852a5`:**

| File | Dòng đã đọc |
|---|---|
| `supabase/migrations/016_activate_write_protocol.sql` | 264–278 |
| `supabase/candidate/permission-administration.sql` | 315–321 |
| `scripts/permission-activation-bundle.mjs` | 7 |
| `scripts/permission-activation-steps.mjs` | 41–46 |
| `supabase/candidate/permission-identity.sql` | 264–279 và 405–419 |
| `supabase/candidate/owner-provisioning-suspension.sql` | 200–212 |
| `supabase/candidate/owner-forgot-pin.sql` | 200–212 |
| `ci/release-policy.json` | 10 và 31 |

## Các kiểm tra đã làm

1. **Báo cáo vòng 8 của tôi được lưu nguyên văn.**
   - Tôi trích lại báo cáo vòng 8 từ transcript của subagent, rồi so với `review-r8-a.md`.
   - Hai bản chỉ khác ở dòng ghi chú điều phối (dòng 3) và ký tự xuống dòng cuối file.
2. **Đoạn trích chat trong DEC-QRP-12 và DEC-QRP-13 (A-42).**
   - So bằng script, hai dòng trích khớp từng ký tự với tin nhắn ở dòng 2949, sau khi bỏ dấu gạch đầu dòng:
     - Q-QRP-03: 108 ký tự;
     - Q-QRP-02: 134 ký tự.
   - Mốc "06/12/2026 (13:20 UTC)" đúng.
   - Ghi chú "là câu Linh trả lời trực tiếp" cũng đúng:
     - giữa dòng 2949 và câu trả lời của Linh ở dòng 2958 (07/12/2026 01:10:14 UTC) không có tin nhắn nào khác của AI hay của Linh;
     - các mục xen giữa chỉ là bản ghi hệ thống.
   - Câu bổ sung ở DEC-QRP-12, "câu hỏi trong chat cũng dùng chữ 'đưa luôn domain chính vào change này'", đúng với chat.
3. **Câu 5 của proposal PIN (A-43, cùng B-37).** Mọi dòng dẫn chứng đều đúng.
   - 016 dòng 264–268 thu quyền `verify_employee_pin`.
   - 016 dòng 269–278 cấp quyền `start_employee_session` cho `authenticated` (dòng 272) và `anon` (dòng 278).
   - `permission-administration.sql` dòng 315–321 thu quyền cả hai hàm khỏi bốn vai trò. File này nằm ở dòng 7 của gói kích hoạt quyền.
   - `permission-activation-steps.mjs` dòng 41–46 xóa `verify_employee_pin`.
   - `permission_change_own_pin` trả `FORBIDDEN` khi `e.role<>'owner'` (dòng 413). Hàm lấy nhân viên từ phiên nhân viên của chính người gọi (dòng 410–412). Không file candidate nào định nghĩa lại hàm này.
   - Gửi lại cùng `requestId` sẽ nhận kết quả đã lưu ở dòng 270–277, trước bước so PIN ở dòng 279. Ràng buộc mới về việc không đếm lần gửi lại là đúng.
   - Ba lệnh kiểm PIN mới trùng PIN cũ đều đổi PIN ngay khi đoán sai, nên câu "không dùng để dò được" đúng:
     - `suspension.sql`: dòng 201, sau đó cập nhật ở dòng 211–212;
     - `permission-administration.sql`: dòng 185;
     - `owner-forgot-pin.sql`: dòng 201–209.
   - Khuyến nghị nay ghi đúng phạm vi, "phiên của chủ quán". Câu này vẫn kèm phương án khác ("chỉ áp cho đăng nhập"), nên quyết định vẫn để Linh chọn.
4. **A-44.**
   - `testplan.md` dòng 22 nay ghi "phần server … theo thứ tự ở DEC-QRP-13". Câu này khớp T15 và định nghĩa chung.
   - Câu Rủi ro cuối hồ sơ ghi "Linh yêu cầu làm phase riêng; AI ghi thành change". Phần ghi người quyết định đã đúng.
   - DEC-QRP-13 đã có câu liệt kê các chỗ phải sửa, nhưng danh sách chưa đủ (xem A-45).
5. **Hồ sơ task.**
   - Mục Trạng thái có thêm dòng vòng 8, ghi cả hai `APPROVE` trên 23 file và sáu ghi chú, đúng với hai báo cáo vòng 8.
   - Link vòng 8 trỏ đúng hai file.
   - Cột reviewer của bảng "Finding vòng 7" khớp báo cáo vòng 8 của tôi:
     - A-35, A-36, A-38, A-39, A-40, A-41: đóng;
     - A-37: đóng, còn A-44.
   - Cột reviewer cũng khớp báo cáo của B:
     - B-29: đóng, còn B-36;
     - B-30: đóng một phần, còn B-35;
     - B-34: còn A-43 và B-37.
   - Bảng "Thay đổi vòng 7" ghi "đóng ở vòng 8".
   - Bảng "Finding vòng 8" mô tả đúng sáu ghi chú và cách sửa.
   - "Bước tiếp theo" vẫn mở đầu bằng bước hai reviewer `APPROVE` trên candidate cuối, đúng với trạng thái hiện tại.
6. **Ảnh hưởng của phần sửa B-35 và B-36 tới phần nghiệp vụ.**
   - Dòng 31 của `ci/release-policy.json` là `ui-audit/config.json`, nằm trong `trustedFiles` (dòng 10). Đoạn đầu `tasks.md` và Output của T13 ghi đúng.
   - Phép đối chứng (e2) trên env Preview đúng với code: sáu action hợp lệ không bị chặn trên Preview và đi tới `fetchImpl`.
   - Không phát sinh mâu thuẫn mới.
7. **Lệnh kiểm.**
   - `openspec validate add-qr-device-pairing --strict`: hợp lệ.
   - `trace_check.py`: OK.

## Trạng thái ghi chú vòng 8 của reviewer A

| Finding | Kết luận | Căn cứ |
|---|---|---|
| A-42 | **Đóng** | Kiểm tra 2: nhãn đổi thành "Câu hỏi trong proposal bản ngày 06/12/2026"; thêm nguyên văn bản tóm tắt trong chat, khớp transcript từng ký tự |
| A-43 | **Đóng** | Kiểm tra 3: ghi riêng từng hàm, số dòng đúng, lối tự đổi PIN chỉ dành cho chủ quán, khuyến nghị vẫn để Linh chọn |
| A-44 | **Đóng** | Kiểm tra 4: testplan và câu Rủi ro cuối hồ sơ đã sửa đúng; DEC-QRP-13 đã có danh sách chỗ phải sửa. Danh sách chưa đủ, ghi riêng ở A-45 |

## Finding mới

### A-45 — Danh sách "chỗ phải sửa nếu Linh làm QR trước" ở DEC-QRP-13 còn thiếu vài vị trí

- **Mức:** không chặn. Danh sách chỉ dùng khi Linh đổi thứ tự ở QRP-T00, và khi đó DEC-QRP-13 đã yêu cầu chạy lại review.
- **Vị trí:** proposal.md, đoạn cuối phần "AI đề xuất" của DEC-QRP-13 (dòng ~260).
- **Danh sách hiện có:**
  - proposal: What Changes, Impact, DEC-QRP-12 điều kiện 2;
  - spec R11;
  - design, mục Rủi ro;
  - tasks: QRP-T15, QRP-T16;
  - dòng phạm vi quyền ở đầu testplan;
  - TC-QRP-29 (c).
- **Các chỗ cũng theo thứ tự đề xuất nhưng chưa có trong danh sách:**
  - proposal.md dòng 95, DEC-QRP-03: "AI đề xuất làm phase đó trước QRP-T15";
  - proposal.md dòng 289, mục Phụ thuộc: change PIN "cho QRP-T15 và QRP-T16";
  - traceability.md dòng 40, ghi chú R11: TC-29 kiểm bộ đếm và cảnh báo, "phần chặn 15 phút dựa vào biên bản của change giới hạn PIN";
  - proposal PIN dòng 9 (Why), dòng 51 ("Change `add-qr-device-pairing` phụ thuộc change này ở QRP-T15 và QRP-T16") và DEC-PIN-02 (dòng 100).
- **Hướng sửa:** chọn một trong hai cách.
  - Bổ sung bốn vị trí trên vào danh sách.
  - Đổi câu thành "mọi chỗ dẫn DEC-QRP-13 hoặc nêu thứ tự so với change giới hạn PIN, trong change này và trong proposal của change đó, gồm …".

## Lý do kết luận và giới hạn

- **Lý do APPROVE:**
  - A-42, A-43 và A-44 đã đóng.
  - Đoạn trích chat đúng nguyên văn, đúng thời điểm và đúng là câu Linh trả lời.
  - Câu 5 của proposal PIN đúng code ở mọi dòng dẫn và không chốt thay Linh.
  - Hồ sơ task ghi đúng kết quả vòng 8.
  - Báo cáo vòng 8 của tôi được lưu nguyên văn.
  - Phần sửa theo B-35 và B-36 không gây mâu thuẫn mới.
  - A-45 chỉ là ghi chú độ đầy đủ của một danh sách dự phòng.
- **Giới hạn:**
  - Kết luận chỉ ở mức spec, trong phạm vi nghiệp vụ, toàn vẹn dữ liệu, nhất quán và khẳng định về code.
  - Mức đủ về bảo mật và kiểm thử của B-35 đến B-37 do reviewer B kết luận.
  - Chưa xác minh được trên staging:
    - gói kích hoạt quyền đã áp hay chưa;
    - quyền gọi thực tế của hai hàm cũ.
  - Không chạy test hay build.
  - Các quyết định ở QRP-T00 vẫn chờ Linh: DEC-QRP-11, cách hiểu "test ổn", thứ tự so với change PIN.
- **Hash đo lại lúc kết thúc:**
  - 07/12/2026 13:53:42, `sha256sum -c` cho 25/25 file OK, khớp danh sách ở trên.
  - Docs worktree vẫn ở HEAD `971a1caf42005684b277c6e719ddfa9ee29b6904`.
  - Code worktree ở `29852a5`, không có thay đổi.
