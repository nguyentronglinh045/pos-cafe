# Review R-SCOPE — Chuyển giao liên tục tới Preview, vòng 4

- Vai trò: subagent không tham gia tạo nội dung, chỉ đọc.
- Phạm vi: ghi đúng lời Linh, không mở rộng quá lựa chọn, nhất quán giữa các file.
- Candidate: `f964705` (cha `59e5c76`), 8 file.
- Verdict: **CHANGES_REQUESTED**, một lỗi chặn.

## Đã kiểm, đạt

- Lời Linh "Bỏ cho Preview", ngày 17/12/2026, được trích nhất quán ở DEC, Q, CICD-09, testplan, traceability, proposal, tasks, chỉ mục quyết định và chỉ mục công việc.
- Không file nào nói Linh làm theo khuyến nghị của AI.
- Không mở rộng sang public demo hay domain chính.
- Kiểm browser chức năng của FP-T08 vẫn mở, application smoke vẫn NOT_RUN.
- Mục "Phần phải chờ" viết lại ở thì quá khứ, đúng sự thật; các báo cáo review cũ giữ nguyên.

## Lỗi chặn

| ID | Mức | Finding | Đề xuất |
|---|---|---|---|
| V4-01 | chặn | Câu hỏi Linh trả lời nói về Preview tự động, nhưng spec CICD-09 (FP01), DEC (Trạng thái, Thay thế), dòng trả lời của Q, testplan, traceability, proposal và chỉ mục quyết định ghi "cho Preview" chung chung, phủ cả lượt Preview chạy tay (rotation, dự phòng). Đây là mở rộng quyết định của chủ dự án quá câu hỏi. | Đổi thành "Preview tự động" và ghi rõ lượt chạy tay không thuộc câu trả lời: hoặc ghi FP01 không đổi với lượt chạy tay kèm chỗ lệch với README vận hành trên `main` (PR #93 đã bỏ câu tương ứng cho lượt chạy tay), hoặc hỏi Linh. |

## Đề xuất không chặn

- N4-a: dòng "Đã biết / chưa rõ" của Q nên thêm "(tại lúc hỏi)".
- N4-b: DEC nên ghi phần FP01 cho Preview tự động chốt 17/12/2026; chữ "Ngày" sau dấu hai chấm đang viết hoa.
- N4-c: không bắt buộc; có thể thêm cuối header đối chiếu 25/10/2026 của spec một câu dẫn tới CICD-09.
- N4-d: claim trong `report-source-map.md` nên ghi Preview tự động chỉ qua CI và kiểm HTTP, không qua full acceptance.
