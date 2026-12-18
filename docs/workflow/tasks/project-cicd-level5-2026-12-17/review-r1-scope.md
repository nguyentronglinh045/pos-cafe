# Review R-SCOPE — CI/CD Mức 5, vòng 1

- Vai trò: subagent không tham gia tạo nội dung, chỉ đọc. Bản này rút gọn từ báo cáo gốc.
- Phạm vi: nhất quán giữa các file và spec cũ, dẫn ngược, phần Linh chốt so với phần AI thiết kế, mức claim, khả năng kiểm, câu lỗi thời, lộ dữ liệu.
- Candidate: `73b9beb56daa5b31ecbbe3540d503e1f25ba19fb`.
- Verdict: **CHANGES_REQUESTED**.

## Đã kiểm

Toàn bộ diff 13 file; CICD-01 tới CICD-10, FP01, FP08, FP-T08, CD-02; các workflow và script liên quan trên `main@3ff59a0`; link và anchor; không thấy secret, URL Preview, Supabase ref mới hay email.

## Findings

Vị trí: `HS` là hồ sơ `docs/workflow/tasks/project-cicd-level5-2026-12-17.md`, các file còn lại nằm trong `openspec/changes/setup-project-ci-cd` nếu không ghi khác.

| Mã | Loại | Nội dung |
| --- | --- | --- |
| S1 | chặn | `HS` mục quét bảo mật, LV05, LV-T05, traceability. Không nêu 13 cảnh báo CodeQL đang mở; LV-T05 ghi CodeQL đạt theo một ngưỡng không có. Kiểm lại: API code scanning với `ref=refs/heads/main`. |
| S2 | chặn | LV08, Q-CD-AUTO-02, proposal, testplan, traceability, `docs/workflow/decisions.md`. Điều kiện của lượt rotation mất chữ "đủ" và "hai", không khớp giữa các file. |
| S3 | chặn | Đoạn mở đầu CICD-10 và CICD-07. Artifact từng làn trái CICD-07 nhưng mục mới ghi không đổi. |
| S4 | chặn | Thiếu dẫn ngược ở CICD-02, CICD-03, CICD-06, CICD-07, đầu file spec, design và hồ sơ trước. |
| S5 | chặn | `HS`, Q-CD-AUTO-02, phương án A: lượt chạy tay loại `auto` không tồn tại. Kiểm lại: input của `frontend-preview.yml`. |
| S6 | chặn | `HS`, đoạn sau bảng CI. Gộp việc hủy CI push với việc hủy Preview tự động. |
| S7 | chặn | LV04, LV07, LV-T03, LV-T07. LV07 có hai điểm CI không kiểm; LV04 liệt kê thiếu trường. |
| S8 | chặn | `docs/tech-stack.md` dòng 13 còn ghi Vite 8.0.16. Kiểm lại: `package-lock.json` ở `main@3ff59a0`. |
| S9 | không chặn | `HS` bảng rubric, testplan, `docs/report-source-map.md`: lịch giám sát và lịch quét hằng tuần chưa có lượt nào. |
| S10 | không chặn | Hồ sơ Preview tự động, mục rubric: lời Linh bị ghi phủ cả mốc 10 lần triển khai. |
| S11 | không chặn | Dòng Nguồn của CICD-10: chưa nói chi tiết LV01–LV07 do AI thiết kế. |
| S12 | không chặn | DEC-CICD-L5-01: chưa rõ nguồn của phương án đã cân nhắc. |
| S13 | không chặn | `docs/workflow/decisions.md`: "phần còn lại của FP01" rộng hơn phần thật sự bị thay. |
| S14 | không chặn | `design.md`: phần "không cache" vẫn đúng, chỉ phần upload đổi. |
| S15 | không chặn | LV-T04 gán nhầm cho LV04. |
| S16 | không chặn | LV02: test Node chỉ kiểm chuỗi `always()` trong workflow. |

## Chưa kiểm

Số liệu thời gian và tỷ lệ (thuộc R-EVID), bản rubric gốc, chất lượng code; không chạy test và không build image.
