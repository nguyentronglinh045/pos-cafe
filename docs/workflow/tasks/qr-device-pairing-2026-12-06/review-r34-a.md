Báo cáo reviewer A, vòng spec 34

Lưu nguyên văn báo cáo của subagent reviewer ngày 15/12/2026. AI điều phối chỉ bỏ thụt lề khi chuyển và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: CHANGES_REQUESTED**

Reviewer A, vòng spec 34, review commit `4296a2f` (DEC-QRP-18) so với `fd06112`. Một finding chặn (A-114) và bốn ghi chú không chặn (A-113, A-115, A-116, A-117).

## Kết quả theo 4 mục cần kiểm

1. **DEC-QRP-18 so với lời Linh:**
   - Câu trích lời Linh đúng nguyên văn.
   - Hai lưu ý của Linh được ghi đúng ý: AI cài PostgreSQL vào `D:/Workspace` để Linh gỡ được sau, và ưu tiên test AI chạy được trước.
   - "Linh đồng ý chạy spike ngay" là đúng mức. AI đã gửi phương án (a) "Chạy ngay, trước vòng review code 2 (khuyến nghị)" (transcript dòng 2050), và Linh trả lời "tôi đồng ý với đề xuất của bạn" (dòng 2067).
   - Còn thiếu vài chi tiết, xem A-113. Câu "tải lại bộ chính thức không giúp được" chưa có căn cứ, xem A-114.
2. **QRP-T13, design dòng Edge và hồ sơ:**
   - QRP-T13 khớp `ui-audit/config.json` đang sửa, chưa commit:
     - có `VITE_QR_PAIRING: "1"` trong env chung;
     - thêm hai trạng thái `store-pairing-link-invalid` (`/#pair-token=abc`) và `pairing-qr-panel`;
     - viewport đúng 1024×768, 1440×900, 844×390 (config.json:541–555).
   - Dòng Edge trong design khớp code `1d22c40`. Câu "các action khác vẫn chạy" rộng hơn thực tế, xem A-115.
   - Hồ sơ Việc chờ Linh nhất quán với DEC-QRP-18 và DEC-QRP-16: ba ca vẫn chờ, DEC-QRP-16 giữ nguyên. Không mâu thuẫn với DEC-QRP-17. Lý do bỏ audit giao diện tắt cờ còn thiếu khoảng thời gian trước QRP-T16, xem A-116.
3. **Câu chữ cũ về khung UI audit:** không còn chỗ nào nói UI audit chạy ở 1440×900 và 568×320.
   - "568 × 320" chỉ còn ở TC-QRP-19 (testplan.md:469). Ca này là ca thủ công trên máy thật nên không mâu thuẫn, và DEC-QRP-18 đã dẫn đúng như vậy.
   - Testplan, traceability, spec và usecases không nhắc UI audit.
   - QRP-T13 đã có Output hash mới cho `ui-audit/config.json`.
4. **CB-03:** câu trong design khớp code.
   - `index.ts:98–106`: bật cờ mà thiếu `SUPABASE_ANON_KEY` thì gọi `console.error("QR pairing disabled: SUPABASE_ANON_KEY is missing")`, không in giá trị khóa, rồi trả `undefined`.
   - `handler.ts:635`: `if (!deps.pairing) return error("PAIRING_UNAVAILABLE")`.
   - Phần giới hạn của câu này xem A-115.

## Finding

**A-113 (không chặn): DEC-QRP-18 và hồ sơ còn thiếu vài chi tiết so với chat**
- Vị trí: `openspec/changes/add-qr-device-pairing/proposal.md:338–341`; `docs/workflow/tasks/qr-device-pairing-2026-12-06.md` (Việc chờ Linh, Bước tiếp theo).
- Vấn đề:
  - (a) Phương án spike Linh đồng ý là "chạy ngay, trước vòng review code 2". DEC chỉ ghi "chạy spike QRP-T01 ngay". Mục Bước tiếp theo không có thứ tự giữa spike và vòng review code 2.
  - (b) Khuyến nghị PostgreSQL của AI là "(a) Bạn tự cài PostgreSQL 16 bằng bộ cài có ký số lên ổ D". Lưu ý của Linh đổi người cài sang AI. DEC chưa ghi rằng lưu ý này thay khuyến nghị (a).
  - (c) Dọn dữ liệu tạm chỉ ghi "theo phạm vi AI đã nêu". Phạm vi thật là `pglite/data-mutant` (67 MB), `cov/`, `vitest-full.txt` trong scratchpad; giữ `pglite/data` và `pglite/node_modules`; AI chuyển vào Thùng rác.
  - (d) Hai trạng thái audit cụ thể (panel QR, màn ghép báo lỗi link) là phần AI cụ thể hóa. Phương án A Linh đồng ý chỉ ghi "thêm các màn QR".
  - (e) Dòng trạng thái đầu proposal (dòng 3) mới nhắc DEC-QRP-17. Bước tiếp theo chưa có bước review spec cho DEC-QRP-18.
- Câu sửa đề xuất:
  - DEC: "Linh đồng ý phương án (a) của AI: Linh chạy spike ngay, trước vòng review code 2."
  - DEC: "Lưu ý của Linh thay khuyến nghị (a) của AI (Linh tự cài): AI cài vào `D:/Workspace`."
  - DEC: "Dọn: chuyển vào Thùng rác `pglite/data-mutant`, `cov/`, `vitest-full.txt` trong scratchpad; giữ `pglite/data`, `pglite/node_modules`."
  - DEC: "AI chọn hai trạng thái `pairing-qr-panel` và `store-pairing-link-invalid`."
  - Thêm DEC-QRP-18 vào dòng trạng thái đầu proposal, và thêm bước "spike QRP-T01 (Linh) trước vòng review code 2" cùng "vòng spec cho DEC-QRP-18 `APPROVE`" vào Bước tiếp theo.

**A-114 (chặn): câu "tải lại bộ chính thức không giúp được" chưa có căn cứ và trái với tin AI đã gửi**
- Vị trí: `proposal.md:340`.
- Vấn đề:
  - DEC viết: "Tải lại bộ chính thức không giúp được vì file trong đó cũng không ký số."
  - Transcript cho thấy AI mới kiểm bộ zip `postgres16.zip` đã có trên máy, cộng một lượt tìm web (BUG #17822 của PostgreSQL về Device Guard). AI chưa tải và chưa kiểm chữ ký của bộ cài `.exe` của EDB.
  - Chính tin khuyến nghị (transcript dòng 2050) lại ghi "bộ cài có ký số".
  - Vòng này tôi kiểm thêm: `postgres.exe` cũng `NotSigned` nhưng vẫn chạy (`Get-AuthenticodeSignature`). Vậy "không ký số" không tự quyết định file có bị Smart App Control chặn hay không.
  - Câu này loại bỏ một lối xử lý khỏi lựa chọn đang chờ Linh mà không có căn cứ.
- Câu sửa đề xuất: "Bộ zip chính thức đã có trên máy (PostgreSQL 16.15) có `initdb`, `pg_ctl`, `psql`, `plpgsql.dll` không ký số và bị Smart App Control chặn (CodeIntegrity 3077/3118); `postgres.exe` cũng không ký số nhưng chạy được. AI chưa kiểm bộ cài `.exe` của EDB; tin khuyến nghị trước đó ghi bộ cài có ký số là chưa kiểm." Nếu muốn giữ câu kết luận, phải kiểm chữ ký các file mà bộ cài `.exe` cài ra trước rồi mới ghi.

**A-115 (không chặn): câu CB-03 rộng hơn hành vi thật và chưa có ca kiểm**
- Vị trí: `design.md:136`.
- Vấn đề:
  - Câu "các action khác của Edge Function vẫn chạy" chỉ đúng với nhánh ghép QR.
  - `rotationConfig()` (`index.ts:36–42`) vẫn `throw` lúc nạp module nếu đặt `POS_CAFE_STORE_ROTATION_ACCESS_TOKEN_TTL_SECONDS` mà thiếu `SUPABASE_ANON_KEY`. Hành vi này có từ trước change.
  - Commit `1d22c40` chỉ sửa `index.ts`, không có test. Testplan không có ca cho trường hợp này.
  - Tiêu đề commit `4296a2f` ghi DEC-QRP-18 gồm CB-03, nhưng thân DEC-QRP-18 không có mục CB-03.
- Câu sửa đề xuất:
  - Design: "Bật cờ mà thiếu `SUPABASE_ANON_KEY` thì phần ghép QR tự tắt (trả `PAIRING_UNAVAILABLE`, ghi một dòng lỗi không chứa giá trị bí mật) thay vì làm lỗi lúc nạp module; các action khác không bị phần ghép QR làm hỏng. Chưa có ca kiểm tự động, vì `index.ts` là entry Deno."
  - Thêm một dòng vào DEC-QRP-18: "CB-03 nằm trong danh sách việc AI tự làm mà Linh đồng ý ngày 15/12/2026; AI chọn đề xuất thứ nhất của reviewer B."

**A-116 (không chặn): lý do bỏ audit giao diện tắt cờ bỏ qua khoảng trước QRP-T16**
- Vị trí: `proposal.md:339`.
- Vấn đề: DEC ghi việc không còn audit giao diện tắt cờ là "phù hợp DEC-QRP-17 vì sau QRP-T16 không còn chế độ tắt cờ". Nhưng từ nay tới QRP-T16, bản demo công khai chạy đúng giao diện tắt cờ, và UI audit trong CI không còn kiểm giao diện đó.
- Câu sửa đề xuất: thêm "Tới QRP-T16, giao diện tắt cờ trên bản demo chỉ còn smoke mặc định và TC-QRP-23 (a) kiểm; lần UI audit cuối với cờ tắt đạt 114/114 ở commit `<…>`."

**A-117 (không chặn): việc chờ Linh về PostgreSQL chưa ghi phương án**
- Vị trí: hồ sơ, mục Việc chờ Linh, dòng PostgreSQL; `proposal.md:340`.
- Vấn đề: hai chỗ ghi "chờ Linh chọn cách xử lý" nhưng không nơi nào ghi các phương án sẽ hỏi Linh.
- Câu sửa đề xuất: liệt kê ngắn các phương án AI sẽ hỏi, mỗi phương án kèm khuyến nghị. Ví dụ: chạy trên CI có PostgreSQL 16 (phương án b cũ), hoặc thử bộ cài `.exe` sau khi kiểm chữ ký (gắn với A-114). Hoặc ghi rõ "AI hỏi Linh kèm phương án ở lượt kế tiếp".

## Lệnh đã chạy (chỉ đọc)

- Repo tài liệu `D:/Workspace/pos-cafe-de-tai-docs-local`:
  - `git log --oneline -4 4296a2f`, `git diff --stat fd06112 4296a2f`, `git diff --word-diff=plain fd06112 4296a2f`.
  - `git show 4296a2f:<artifact>` kèm grep `568|1440|844|UI audit|ui-audit|audit` và `SUPABASE_ANON_KEY` trên bảy artifact và hồ sơ.
  - Đọc hồ sơ ở mục Trạng thái, Bước tiếp theo và Câu hỏi phải chốt của proposal.
- Worktree code `D:/Workspace/pos-cafe/.claude/worktrees/reverent-dijkstra-8bfc5f`:
  - `git log --oneline -6`, `git show 1d22c40`, `git diff ui-audit/config.json`, `git status --short`.
  - Đọc `index.ts` dòng 20–45 và 98–128, grep `handler.ts`, grep viewport trong `ui-audit/config.json`.
- Python trích transcript quanh lời Linh (dòng 1970–2702 của `ed3df6c3-….jsonl`), gồm các lệnh và kết quả AI chạy khi thử PostgreSQL.
- Ba lệnh chỉ đọc trên PostgreSQL: `D:/Workspace/postgresql-16/bin/postgres.exe --version` (16.15), `ls D:/Workspace/postgresql-16`, `Get-AuthenticodeSignature` cho `initdb.exe`, `postgres.exe`, `plpgsql.dll` (cả ba `NotSigned`).

## Giới hạn

- Không chạy `openspec validate`, UI audit hay test.
- Không xem log CodeIntegrity (event 3077/3118) và không tải bộ cài EDB để kiểm chữ ký, vì đó là lệnh tải file.
- Không kiểm UI audit với cờ bật có sinh finding mới so với `baseline.json` hay không, vì phần chạy đó chưa có kết quả.
- Tin AI liệt kê năm việc đọc từ transcript, đối chiếu với tóm tắt của coordinator. Không đọc toàn bộ transcript.
