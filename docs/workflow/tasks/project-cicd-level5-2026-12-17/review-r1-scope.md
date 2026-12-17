# Review R-SCOPE — CI/CD Mức 5, vòng 1

- Vai trò: subagent không tham gia tạo nội dung, chỉ đọc. Bản này rút gọn từ báo cáo gốc.
- Phạm vi: nhất quán giữa các file và spec cũ, dẫn ngược, phần Linh chốt so với phần AI thiết kế, mức claim, khả năng kiểm, câu lỗi thời, lộ dữ liệu.
- Candidate: `73b9beb56daa5b31ecbbe3540d503e1f25ba19fb`.
- Verdict: **CHANGES_REQUESTED**.

## Đã kiểm

Toàn bộ diff 13 file; CICD-01 tới CICD-10, FP01, FP08, FP-T08, CD-02; các workflow và script liên quan trên `main@3ff59a0`; link và anchor; không thấy secret, URL Preview, Supabase ref mới hay email.

## Findings

| Mã | Loại | Nội dung |
| --- | --- | --- |
| S1 | chặn | Không nêu 13 cảnh báo CodeQL đang mở; LV-T05 ghi CodeQL đạt theo một ngưỡng không có. |
| S2 | chặn | Điều kiện của lượt rotation mất chữ "đủ" và "hai", không khớp giữa các file. |
| S3 | chặn | Artifact từng làn trái CICD-07 nhưng mục mới ghi không đổi. |
| S4 | chặn | Thiếu dẫn ngược ở CICD-02, CICD-03, CICD-06, CICD-07, đầu file spec, design và hồ sơ trước. |
| S5 | chặn | Phương án A nêu lượt chạy tay loại `auto` không tồn tại. |
| S6 | chặn | Gộp việc hủy CI push với việc hủy Preview tự động. |
| S7 | chặn | LV07 có hai điểm CI không kiểm; LV04 liệt kê thiếu trường. |
| S8 | chặn | `docs/tech-stack.md` còn ghi Vite 8.0.16. |
| S9–S16 | không chặn | Lịch chưa quan sát, phạm vi lời Linh, nguồn của LV01–LV07, phương án đã cân nhắc, phần FP01 bị thay, câu "không cache", truy vết LV-T04, giới hạn kiểm `always()`. |

## Chưa kiểm

Số liệu thời gian và tỷ lệ (thuộc R-EVID), bản rubric gốc, chất lượng code; không chạy test và không build image.
