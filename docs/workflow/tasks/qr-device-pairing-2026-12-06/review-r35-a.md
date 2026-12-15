Báo cáo reviewer A, vòng spec 35

Lưu nguyên văn báo cáo của subagent reviewer ngày 15/12/2026. AI điều phối chỉ bỏ thụt lề khi chuyển và thêm dòng này. Bảng xử lý ghi chú nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: APPROVE**

Reviewer A, vòng spec 35. Candidate `3a76f87`, so với `4296a2f`. Cả năm finding vòng 34 (A-113 đến A-117) đã đóng, kể cả A-114 là finding chặn. Không có finding chặn mới. Có ba ghi chú không chặn, đều chỉ ở hồ sơ: A-118, A-119, A-120.

## Từng finding vòng 34

- **A-113: đóng.**
  - DEC-QRP-18 đã có mục "Spike QRP-T01", ghi Linh chạy spike ngay, trước vòng review code thứ hai.
  - Mục PostgreSQL đã ghi rõ lưu ý của Linh đổi người cài từ Linh sang AI.
  - Phạm vi dọn ghi đúng tin AI đã gửi: `pglite/data-mutant`, `cov/`, `vitest-full.txt` chuyển vào Thùng rác; giữ `pglite/data` và `pglite/node_modules`.
  - Hai trạng thái `pairing-qr-panel` và `store-pairing-link-invalid` ghi là AI chọn, khớp `ui-audit/config.json` đang sửa.
  - Dòng trạng thái đầu proposal đã nhắc DEC-QRP-18. Bước tiếp theo đã có vòng spec cho DEC-QRP-18 và câu về spike; xem thêm A-118.
- **A-114 (chặn): đóng.**
  - Đã bỏ câu "tải lại bộ chính thức không giúp được".
  - DEC giờ chỉ ghi điều đã kiểm: bộ zip PostgreSQL 16.15 đã có trên máy; `initdb`, `pg_ctl`, `psql`, `plpgsql.dll` bị chặn (event 3077, 3118); `postgres.exe` không ký số nhưng vẫn chạy.
  - DEC ghi rõ AI chưa kiểm bộ cài `.exe`, và câu "bộ cài có ký số" trong tin khuyến nghị trước là chưa kiểm.
- **A-115: đóng.**
  - Câu trong design khớp code: `index.ts:98–106` và `handler.ts:635`.
  - Câu "cấu hình đổi Store Key vẫn lỗi lúc nạp module khi thiếu biến này, như trước change" đúng: `rotationConfig` ở `main@29852a5`, dòng 40–42, có cùng phép kiểm.
  - Design đã ghi chưa có ca kiểm tự động. DEC-QRP-18 đã có dòng CB-03.
- **A-116: đóng.**
  - Chấp nhận cách ghi "chạy ngày 14/12/2026 ở QRP-T13 của phiên code", không ghi commit, vì lần chạy đó dùng cây làm việc nằm giữa các commit.
  - Transcript khớp: dòng 1114 ghi ngày 14/12/2026 (phiên code), UI audit toàn ma trận 114/114 cặp, 0 finding; dòng 1990 ghi lần chạy với cờ tắt, exit 0.
  - Nên biết: lần chạy đó có trước các commit ngày 15/12 (`5f14f8a` … `1d22c40`). Câu "lần cuối" vẫn đúng, nhưng nó không bao phủ code hiện tại.
- **A-117: đóng.**
  - DEC và hồ sơ đã ghi hai phương án: thử bộ cài `.exe` sau khi kiểm chữ ký các file nó cài ra, hoặc chạy ba ca trên CI có PostgreSQL 16.
  - Chấp nhận việc nêu khuyến nghị lúc hỏi Linh. Câu DEC "AI hỏi Linh cách xử lý kèm phương án và khuyến nghị" đúng với cách làm này.

## Mâu thuẫn mới và bảng finding

- Không thấy mâu thuẫn mới trong bảy artifact. `3a76f87` chỉ sửa proposal và design trong change.
- Bảng "Finding vòng 34" ghi đúng mức chặn: A-114 là chặn, còn lại không chặn. Cách xử lý từng dòng khớp diff. Với A-116, bảng ghi "ngày 14/12/2026", khớp DEC.
- Với A-114, cột xử lý ghi "ghi rõ hai điều chưa kiểm". DEC thực ra ghi một điều chưa kiểm (bộ cài `.exe`), kèm nhận xét câu "bộ cài có ký số" trước đó là chưa kiểm. Chấp nhận được, vì đó là hai câu.

## Ghi chú mới (không chặn)

**A-118 (không chặn)**
- **Vị trí:** hồ sơ `docs/workflow/tasks/qr-device-pairing-2026-12-06.md:134`.
- **Vấn đề:** Bước 1 đặt câu "Linh chạy spike QRP-T01 trước vòng review code thứ hai." ngay trước câu "AI đề xuất bước này không chặn vòng code QRP-T14…". Câu sau có thể bị đọc là spike không chặn vòng code, trái với điều Linh đã đồng ý.
- **Câu sửa đề xuất:** tách câu spike thành một bước riêng, đặt ngay sau bước 1: "Linh chạy spike QRP-T01 trước vòng review code thứ hai (DEC-QRP-18)." Giữ câu "AI đề xuất bước này không chặn…" sát phần cổng review spec.

**A-119 (không chặn)**
- **Vị trí:** hồ sơ dòng 128, mục Việc chờ Linh, dòng PostgreSQL.
- **Vấn đề:** hồ sơ vẫn ghi "Smart App Control chặn các file không ký số của bộ PostgreSQL 16 chính thức". Câu này ngụ ý không ký số là lý do bị chặn, và nói chung cho "bộ chính thức". DEC-QRP-18 đã sửa thành chỉ nói bộ zip, và nêu không ký số không tự quyết định việc bị chặn.
- **Câu sửa đề xuất:** "Smart App Control chặn `initdb`, `pg_ctl`, `psql` và `plpgsql.dll` của bộ zip PostgreSQL 16 có sẵn trên máy, nên ba ca vẫn chờ."

**A-120 (không chặn)**
- **Vị trí:** hồ sơ dòng 63 và dòng 111–112.
- **Vấn đề:** Trạng thái có dòng cho vòng 32 và 33 nhưng chưa có dòng vòng 34. Câu `openspec validate` vẫn ghi "tới vòng 33". A-112 đã nêu đúng lỗi này ở vòng trước.
- **Câu sửa đề xuất:**
  - Thêm "Vòng 34: reviewer A `CHANGES_REQUESTED` với một finding chặn (A-114) và bốn ghi chú (A-113, A-115 đến A-117) cho phần ghi DEC-QRP-18; AI sửa ở `3a76f87` và gửi vòng 35."
  - Sau khi có kết quả vòng 35, thêm dòng vòng 35.
  - Chỉ cập nhật câu validate sau khi đã thật sự chạy `openspec validate --strict` trên `4296a2f` và `3a76f87`.

## Lệnh đã chạy (chỉ đọc)

- `git -C D:/Workspace/pos-cafe-de-tai-docs-local log --oneline -3 3a76f87`; `git diff --stat 4296a2f 3a76f87`; `git diff --word-diff=plain 4296a2f 3a76f87 -- openspec docs/workflow/tasks/qr-device-pairing-2026-12-06.md`.
- `git show 3a76f87:docs/workflow/tasks/qr-device-pairing-2026-12-06.md`, grep `Vòng 3[2-5]|validate|DEC-QRP-18`.
- Worktree code: `git show 29852a5:supabase/functions/owner-provisioning/index.ts`, grep `SUPABASE_ANON_KEY` và `Invalid store rotation` để kiểm câu "như trước change".
- Python grep "114/114" trong transcript `ed3df6c3-….jsonl` để kiểm ngày và điều kiện của lần UI audit cờ tắt.

## Giới hạn

- Không chạy `openspec validate` hay test nào.
- Không đọc nội dung `review-r34-a.md` mới thêm, chỉ thấy file có trong diff stat.
- Kết quả 114/114 ngày 14/12/2026 chỉ đối chiếu qua các tin ghi lại trong transcript. Không đọc log gốc của phiên code.
