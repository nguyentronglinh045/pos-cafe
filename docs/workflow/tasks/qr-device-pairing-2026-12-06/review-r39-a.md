Báo cáo reviewer A, vòng spec 39

Báo cáo của subagent reviewer ngày 16/12/2026 được giữ nguyên văn. AI điều phối chỉ bỏ thụt lề khi chuyển và thêm dòng này. Bảng xử lý ghi chú nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: APPROVE**

Reviewer A, vòng spec 39. Mình chỉ đọc commit `f5866bb` so với `188ade6` trên nhánh `docs-qr-device-pairing-20261206`, và đối chiếu với code `4a06005..7faa83f` trong worktree code. Không sửa, không commit, không fetch hay push. Bốn finding mới (A-134 đến A-137) đều không chặn, chủ yếu là câu chữ và độ chính xác của bảng.

**1. Bốn báo cáo giữ đúng nguyên văn.**
- Mình so bằng script, không so bằng mắt. Với `code-r1-a.txt` và `code-r1-b.txt`: bỏ khung agent-message và bỏ 2 dấu cách thụt lề. Cả bốn file: thay đường dẫn thư mục nháp (cả dạng `/` lẫn `\`) bằng `<scratchpad>`.
- Kết quả: phần thân của `review-code-r1-a.md`, `review-code-r1-b.md`, `review-code-r2-a.md` và `review-code-r2-b.md` trùng khớp từng ký tự với bản gốc (`equal True`, không có dòng diff).
- Phần đầu mỗi file chỉ có tiêu đề và dòng giải thích. Neo `#review-code-qrp-t14` khớp tiêu đề `### Review code QRP-T14`.

**2. Bảng xử lý khớp với commit code và báo cáo, có ba chỗ chưa chính xác (xem A-135).**
- **Người quyết định:** chỉ CA-01 và CA-03 ghi Linh quyết (DEC-QRP-17). Các dòng khác ghi việc do AI làm. Dòng CB-05 dẫn DEC-QRP-18, đây là quyết định của Linh về PostgreSQL, ghi vậy là đúng.
- **Vòng 1, so với commit:**
  - CA-01 ở `5703932`.
  - CB-01, CB-02, CB-04, CB-07 và CA-06 ở `5f14f8a`, khớp thân commit.
  - CA-04 và CB-03 ở `1d22c40`.
  - CB-05 ở `cd0def4`.
- **Vòng 2:** `7faa83f` có đủ năm mục:
  - **CA-07:** ca 12 ký tự, các biên 8, 512, 7 và 513.
  - **CB-08:** `grep -qx 'ℹ skipped 0'`, `ℹ todo 0`, ba tên ca, thêm hai path.
  - **CB-09:** chú thích ở `owner-otp.js`, hash `api/owner-otp.js` trong `ci/release-policy.json`, câu đầu README.
  - **CA-09 (4), (5):** nhãn "(h2), first half" và chú thích `pairingVerifyType`.

**3. Phần sửa spec cho CA-08 và CA-09 khớp code.**
- **Bước `redeemCode` ở design:** khớp `devicePairingPort.ts:105-110`. Kiểm `isAbandoned()` trước, rồi `clearEmployeeCredential`, rồi tới POST.
- **Thứ tự bước 1–3 của action đổi mã:** khớp `handler.ts:633-640`. Thứ tự là cờ, `verifyIngress`, kiểm khóa thừa (`PAIRING_CODE_INVALID`), rồi mẫu token. Test `qr-pairing-edge.test.mjs:176-181` (body không ký có khóa thừa nhận 503) khớp câu mới ở design.
- **Các chỗ khác nói thứ tự kiểm body:** không chỗ nào mâu thuẫn. Spec QRP-R8, usecases:147 ("tham số thừa") và TC-QRP-11, TC-QRP-12 không nói thứ tự.
- **QRP-T10:** khớp DEC-QRP-17.
- **Mục Rủi ro mới:** khớp biên bản spike (b), (c) và CA-08.
- **TC-QRP-19 và QRP-T15:** TC-QRP-19 đã nằm trong danh sách ca của QRP-T15, nên không phải sửa QRP-T15.

**4. Bước 4 nói đúng hai ý.** Vòng code đã đạt, và QRP-T15 chỉ chạy sau khi AI hỏi lại và Linh đồng ý (DEC-QRP-15). Câu điều kiện bắt đầu ở tasks.md:238–239 khớp.

**5. Không có khóa hay token.**
- Quét diff không thấy `eyJ…`, `sb_secret_…` hay `sb_publishable_…` có giá trị, không có URL `*.supabase.co` thật, UUID, `AppData` hay đường dẫn thư mục người dùng.
- `sb_secret_synthetic_spike_service_key` là giá trị giả trong fixture. `https://<20>.supabase.co` là mẫu.
- Commit không có trailer Co-Authored-By.

**Phát hiện mới:**

**A-134 (không chặn): ý "Zalo có gợi ý QRP-R10" ở TC-QRP-19 bị dời sai chỗ, và bước quét cùng lúc chưa có tiêu chí đạt.**
- **Chỗ lệch:** testplan.md, mục Mong đợi của TC-QRP-19. Câu "Zalo có gợi ý QRP-R10." bị chuyển từ ý "Ba cách quét…" xuống cuối ý về nhiều máy quét cùng lúc. Đọc như thể gợi ý Zalo thuộc ca quét cùng lúc.
- **Tiêu chí đạt:** ý mới không nói kết quả quét cùng lúc có ảnh hưởng tới việc TC-QRP-19 đạt hay không.
- **Truy vết:** traceability.md dòng QRP-R1 chưa có TC-QRP-19, dù CA-08 dẫn QRP-R1 ("dùng được cho nhiều thiết bị").
- **Đề xuất:**
  - Trả lại thành "Ba cách quét đều vào màn nhập PIN quán thử. Zalo có gợi ý QRP-R10."
  - Thêm vào ý quét cùng lúc: "Phần này để ghi nhận: máy phải quét lại vẫn tính đạt; quét lại vẫn lỗi thì AI báo Linh trước khi tính TC-QRP-19 đạt."
  - Thêm TC-QRP-19 vào dòng QRP-R1 của traceability.

**A-135 (không chặn): bảng "Finding vòng 1" ở hồ sơ ghi chưa chính xác ba chỗ.**
- **Dòng CA-04:**
  - Ghi "(f6-a)" như một ca của TC-QRP-14. Thân commit `1d22c40` ghi ca này là TC-QRP-07 (f6-a).
  - Bỏ sót nửa sau của (h2) ("PAIRING_UNAVAILABLE làm mới phiên quán, lỗi mã thì không"). Cả CA-04 lẫn báo cáo vòng 2 (`qrPairingFlow.test.tsx:185`) đều nêu nửa này.
- **Dòng "CA-02, CB-01 (chặn)":** ở báo cáo của reviewer A, CA-02 không chặn.
- **Dòng CA-05, CB-06:** bỏ ý của reviewer B: "phần 429 thành rủi ro đã chấp nhận".
- **Đề xuất:**
  - Dòng CA-04 sửa thành "Thêm TC-QRP-14 (b), (h2) nửa sau, (h3), (h4), TC-QRP-07 (f6-a) và TC-QRP-23 (f); code `1d22c40`".
  - Đổi nhãn thành "CB-01 (chặn), CA-02".
  - Dòng CA-05, CB-06 thêm "; phần 429 thành rủi ro đã ghi ở design (CB-06)".

**A-136 (không chặn): dòng trạng thái ở proposal và hồ sơ đã cũ.**
- **Chỗ lệch:**
  - proposal.md:3 vẫn ghi "code cục bộ đang ở vòng review code QRP-T14".
  - Mục Trạng thái của hồ sơ (dòng 61) chỉ ghi code "chưa xong", không nêu vòng code đã đạt.
- **Đề xuất:**
  - proposal.md:3 sửa thành "**đặc tả đã duyệt; vòng review code QRP-T14 đạt ngày 16/12/2026, chưa áp staging, chưa phát hành**".
  - Hồ sơ dòng 61 thêm "Vòng review code QRP-T14 đạt ngày 16/12/2026 (vòng 2); QRP-T15 chờ Linh đồng ý."

**A-137 (không chặn): bước 4 chưa nói candidate nào được duyệt và commit nào chưa được review lại.**
- **Chỗ lệch:** bước 4 chỉ ghi "Vòng code QRP-T14 đạt ngày 16/12/2026 (vòng 2)".
- **Thực tế:**
  - Candidate được duyệt là `9ff0289`.
  - `7faa83f` sửa sau khi duyệt, không review lại. Commit này có đổi workflow CI và hash trong `trustedFiles`.
  - tasks.md QRP-T14 ghi "lặp lại với candidate code cuối".
  - CI trên `7faa83f` lúc mình kiểm: "QR pairing SQL contracts" success (run 49599347203), "POS light CI" đang chạy (run 49599347339). Hồ sơ chưa ghi kết quả CI này.
- **Đề xuất:** sửa bước 4 thành "Vòng code QRP-T14 đạt ngày 16/12/2026 trên candidate `9ff0289`; `7faa83f` sửa năm ghi chú không chặn theo câu reviewer đề xuất, không review lại, CI <kết quả hai workflow>. Bước kế: QRP-T15 trên `7faa83f` …, chỉ sau khi AI hỏi lại và Linh đồng ý (DEC-QRP-15)."

**Lệnh đã chạy (chỉ đọc):**
- `git log --oneline -4 f5866bb`.
- `git diff --stat` và `git diff 188ade6 f5866bb`.
- `git show f5866bb:<file>`: hồ sơ, proposal, tasks, testplan, traceability, spec, bốn báo cáo.
- `git grep` các chỗ nói thứ tự kiểm body và TC-QRP-19.
- Quét diff bằng `grep -iE` tìm khóa, URL, UUID, đường dẫn máy.
- Worktree code:
  - `git log --oneline 4a06005..7faa83f`;
  - `git show --stat` của `5f14f8a`, `5703932`, `1d22c40`, `cd0def4`;
  - `git show 7faa83f`;
  - `sed` đọc `handler.ts:628-662`, `devicePairingPort.ts:100-125`, `qr-pairing-edge.test.mjs:160-181`;
  - `git show 7faa83f:scripts/qr-pairing-spike.README.md`;
  - `gh run list --commit 7faa83f…` (chỉ đọc).
- Script `python -I` so bốn báo cáo với bản gốc, file tạm ở `<scratchpad>/review/r39-*`.

**Giới hạn:**
- Không chạy test, vitest hay `openspec validate`.
- Không đọc lại toàn bộ code, chỉ đọc các chỗ liên quan tới CA-08, CA-09 và bảng xử lý.
- "POS light CI" trên `7faa83f` chưa xong lúc mình kiểm.
- Bảng ảnh trong README spike (dòng 33–37) vẫn ghi `.png`. Dòng 17 đã nói nhận cả `.png` lẫn `.jpg`, nên mình không tính thành finding.
