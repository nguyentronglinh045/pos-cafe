# Review — cập nhật CX-02, CX-03, CodeQL

- Vai trò: subagent không tham gia tạo nội dung, chỉ đọc. Bản này rút gọn từ báo cáo gốc.
- Candidate docs: `04a3f90737c4cc8d9c45319d41967fbc2a5b8f34`. Code: `3ff59a0..5ebde59` (PR #102, #104, #105).
- Verdict docs: **CHANGES_REQUESTED**. Code: không có lỗi mới buộc sửa.

## Đã kiểm

- Mô tả giao diện đối chiếu với code ở `5ebde59`; các test được dẫn có tồn tại và kiểm đúng điểm nêu.
- Ba lượt deploy: 9 phút 13 giây, 9 phút 24 giây, 9 phút 10 giây, `healthCheck: PASS`; đúng 7 lượt Preview tự động thành công.
- 40 lượt CI push tính tới `5ebde59`: 34 đạt lần đầu, 5 đỏ lần đầu, 1 hủy; đã đọc lần chạy đầu của bốn lượt chạy lại.
- Code scanning: 12 cảnh báo đã sửa, số 8 đóng với lý do "used in tests", không còn cảnh báo mở.
- Code: `bundleTargets`, hash CSP của trang khôi phục chủ quán trên Chromium (bản LF), `codeLiteral`, 67 hash ghim, các test viết lại không bị nới lỏng. Chạy bản LF: `project-preview` 42/42, `permission-full-chunks` 15/15, `permission-full-perm-plan` 8/8.

## Findings

| Mã | Loại | Vị trí | Nội dung |
| --- | --- | --- | --- |
| D1 | chặn | `docs/workflow/tasks/team-week05-answers-2026-11-08.md` | Ba câu còn mô tả CX-02, CX-03 chưa làm hoặc chỉ đổi nút. Kiểm lại: `git grep -nE "Bỏ đơn\|chờ sửa\|chỉ đổi nhãn"` trên file đó. |
| D2 | chặn | `tasks.md` của setup-project-ci-cd, hồ sơ Preview tự động | Mốc 5 bản còn ghi chưa đạt. Kiểm lại: đọc mục Preview tự động của `tasks.md` và mục rubric của hồ sơ, đối chiếu bảng deploy. |
| D3 | không chặn | `docs/features.md` | Nút có từ `f655f5e`, chỉ tiêu đề có từ `5ebde59`. |
| D4 | không chặn | `traceability.md` của setup-project-ci-cd | Hết cảnh báo nhờ cả PR #104 và việc đóng số 8. |
| D5 | không chặn | Hồ sơ Mức 5 | Cả ba PR đều chưa có review lúc merge. |
| D6 | không chặn | `testplan.md` của remake-b03 | Bước mới không thuộc lượt chạy ghi ở đầu file. |
| D7 | không chặn | `docs/limitations.md` | CX-07 đã lỗi thời. |
| C1 | không chặn, lỗi cũ | `scripts/owner-recovery-operator-core.mjs` | Hash CSP tính trên CRLF nên trang không chạy trên checkout CRLF. Kiểm lại: mở trang bằng Chromium từ checkout CRLF. |
| C2 | không chặn | `scripts/project-public-demo.mjs` | Còn nhận URL có `@` sau host; rủi ro thấp vì bundle do dự án build. |
| C3 | không chặn | `journey.spec.ts`, `qr-pairing-image.spec.ts` | Đã sửa nhưng chưa có bằng chứng chạy. |

## Chưa kiểm

Vitest, `ui-remake`, smoke và qr-pairing trên máy; giao diện thật; điện thoại, máy tính bảng, Supabase; câu về việc cuộn màn hình trong runbook sau khi bố cục đổi. `permission-staging.test.mjs` không chạy được trên bản `git archive` của reviewer vì test gọi `git rev-parse HEAD`.

## Vòng 2 — `0414bfabf19780a0f0c9f9c3cec2c2725e6f02c4`

Verdict: **CHANGES_REQUESTED**. D1–D7 đã đóng đúng.

- **D8 (chặn)**, `docs/workflow/tasks/team-week05-answers-2026-11-08.md`: câu nói phiếu N01-03 và N01-05 chưa có bản mới là sai, vì `ngoc-tuan-6/N01/N01-kich-ban.md` (r04, 12/11/2026) đã ghi nút "Bỏ thay đổi". Phần còn thiếu là tiêu đề ở N01-03 B3 và lượt chạy lại. Kiểm lại: `git grep -nE "N01-03|N01-05" HEAD -- ngoc-tuan-6 ngoc-tuan-7`.
- **N1 (không chặn)**, `docs/limitations.md`: ghi rõ bản demo `901f392` chưa có tiêu đề mới của PR #105.
- **N2 (không chặn)**, báo cáo này: thêm cách kiểm lại cho D1, D2 và giới hạn của `permission-staging.test.mjs`.

## Vòng 3 — `0e5b0d9794d99d966625fea07b802273284cc750`

Verdict: **APPROVE** trong phạm vi docs. D8, N1, N2 đã đóng, không có finding mới. C1, C2, C3 là việc code còn mở, không chặn docs. APPROVE này không phải nghiệm thu sản phẩm.
