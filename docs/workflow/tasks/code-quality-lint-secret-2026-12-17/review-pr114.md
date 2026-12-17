# Review PR #114 — APPROVE

Candidate: `60e5765` (PR #114, base `main@afec223`). Reviewer: subagent độc lập, chỉ đọc. Ngày 17/12/2026.

## Đã kiểm

- So từng khối JSX cũ của 4 drawer với props mới: tiêu đề và câu thông báo khớp từng ký tự; props của `PortalPopup`, class, `stopPropagation`, nhãn và kiểu hai nút giữ nguyên; `onStay` và `onDiscard` làm đúng như trước.
- Import: `PortalPopup` đã bỏ khỏi 4 drawer và không còn dùng ở đó; `Button` vẫn dùng. `tsc -b` và `eslint` trên 6 file thay đổi đạt.
- Selector trong test hiện có (`tests/smoke/pos-cafe.spec.ts`, `tests/supabase/permissionCandidateDiagnostics.ts`) vẫn khớp vì DOM không đổi.
- Test mới: phần tử con đầu tiên của `#portals` đúng là lớp phủ có xử lý bấm; bấm vào nội dung không gọi `onStay`. Không chạy vitest vì Windows Application Control chặn.
- Chạy lại jscpd 4.3.0 và `scripts/jscpd-recount.mjs` trên base và head: 1,15% (46 đoạn) còn 0,90% (39 đoạn); đếm cả hai phía 2,59% (751 / 28.980) còn 2,24% (650 / 28.982), khớp mô tả PR.
- Việc không gộp `EmployeesDrawer` và `DiscardDraftDialog` hợp lý vì khác giao diện.

## Findings

| ID | Loại | Vị trí | Nội dung | Đề xuất |
| --- | --- | --- | --- | --- |
| U1 | không chặn | CI của PR #114 | Lúc review, các làn của POS light CI và CodeQL JavaScript chưa xong; test mới và mock UI chưa chạy ở đâu. | Chờ check bắt buộc đạt rồi mới merge. |
