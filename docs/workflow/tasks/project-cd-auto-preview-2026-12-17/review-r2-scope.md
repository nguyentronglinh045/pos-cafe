# Review R-SCOPE — Chuyển giao liên tục tới Preview, vòng 2

- Vai trò: subagent không tham gia tạo nội dung, chỉ đọc.
- Phạm vi: như vòng 1 (nhất quán, ranh giới claim, quy kết quyết định, mâu thuẫn spec).
- Candidate: `b5486b3` (cha `6cd6644`), nhánh `docs-auto-preview-cd-20261217`.
- Verdict: **CHANGES_REQUESTED** (2 lỗi chặn, sửa trong vài dòng).

Hồ sơ xử lý: [bảng findings](../project-cd-auto-preview-2026-12-17.md#review-độc-lập-và-xử-lý-findings).

## Về Q-CD-AUTO-01

Câu hỏi còn mở không chặn APPROVE trong phạm vi reviewer: mâu thuẫn đã được ghi nhất quán ở spec, proposal, chỉ mục quyết định, hồ sơ, tasks và chỉ mục công việc; ghi đúng là suy luận của AI, Linh chưa xác nhận; không file nào nói mâu thuẫn đã được giải quyết. APPROVE candidate docs không có nghĩa là duyệt việc bỏ gate. Reviewer đề nghị khi hỏi Linh thì hỏi thêm có giữ luồng tự động trong lúc chờ hay không, vì mỗi merge vào `main` tạo một Preview chế độ `supabase` mà FP01 theo câu chữ chưa cho phép.

## Đã kiểm

Toàn bộ diff `6cd6644..b5486b3` (13 file); bảng xử lý findings so với từng sửa đổi; các anchor mới và dẫn ngược trong spec; không còn claim "mỗi commit" hay "triển khai liên tục"; README trên `main` đã bỏ câu "only after the required application/backend acceptance and independent reviews" trong PR #93, đúng như Q-CD-AUTO-01 ghi; `review-r1-scope.md` tóm tắt đúng báo cáo vòng 1. Finding vòng 1: 01, 04, 05, 06, 07, 09–13 đạt; 02, 03 còn lỗi ở phần sửa; 08 đạt một phần. Chưa kiểm số liệu 34/40, 39/40, 12–21 phút, 13 chặng (thuộc R-EVID).

## Findings

| Finding | Loại | Vị trí và bằng chứng | Cách sửa đề xuất |
| --- | --- | --- | --- |
| V2-01 | chặn | `testplan.md:7` ghi "FP-T08 và CD-02 không còn áp cho Preview", nhưng FP-T08 là ca kiểm của mệnh đề full acceptance mà CICD-09 ghi "chưa được thay", và gồm bước kiểm browser functional mà FP08/AP04 vẫn giữ NOT_RUN. Testplan đã quyết thay Linh. Lỗi bắt nguồn từ đề xuất vòng 1 của reviewer. | Chỉ bước dispatch và người duyệt không còn áp; tiền đề full acceptance chờ Q-CD-AUTO-01; kiểm browser vẫn mở; sửa dòng tương ứng trong hồ sơ. |
| V2-02 | chặn | `proposal.md:6` lặp "Preview có quy trình manual;- Preview có quy trình manual (đã bị thay…)": câu cũ đứng trước, không ghi chú. | Bỏ đoạn lặp. |
| N-a | không chặn | Dẫn ngược ở CICD-05, `decisions.md:40` và mục Thay thế của hồ sơ bỏ sót phần public demo tự khởi động. | Ghi giống spec. |
| N-b | không chặn | `decisions.md:40` đặt điều kiện "đầu `main`" (AI thiết kế) trong câu Linh chọn. | Tả A theo câu chữ lúc đề xuất, ghi điều kiện là phần AI thiết kế. |
| N-c | không chặn | Hồ sơ ghi "3 lượt phải chạy lại" trong khi 34→39 cho thấy 5 lượt chỉ đạt sau chạy lại. | Ghi rõ, nếu R-EVID xác nhận. |
| N-d | không chặn | Q-CD-AUTO-01 chưa theo mẫu §2 của `templates.md` (phương án, khuyến nghị, tác động, phần chờ). | Bổ sung trước khi hỏi Linh. |
| N-e | không chặn | "đúng bundle của SHA nguồn" mạnh hơn phép kiểm 7 ký tự. | Viết "bundle mang SHA ngắn của nguồn". |
