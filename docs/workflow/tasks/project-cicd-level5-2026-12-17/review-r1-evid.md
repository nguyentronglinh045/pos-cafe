# Review R-EVID — CI/CD Mức 5, vòng 1

- Vai trò: subagent không tham gia tạo nội dung, chỉ đọc. Bản này rút gọn từ báo cáo gốc.
- Phạm vi: đúng sai của docs so với code và GitHub; review code sau merge `cc33494..3ff59a0`.
- Candidate: `73b9beb56daa5b31ecbbe3540d503e1f25ba19fb`.
- Verdict docs: **CHANGES_REQUESTED**. Phần code không có lỗi buộc sửa vào `main`.

## Đã kiểm

- Sáu PR, merge commit, các run, bốn mốc thời gian tới Preview và `healthCheck: PASS` của bốn lượt; lý do dừng của lượt 49971669941.
- Đếm lại 40 lượt push `main`: 34 đạt lần đầu, 5 đỏ, 1 hủy. Số 3/14, 2/19, 19/19 đúng ở bước `ui-tools`.
- Thời lượng `ui-audit`, branch rule, Dependabot alerts và secret scanning; chưa có lượt giám sát theo lịch tới 04:47 UTC.
- Test Node trên bản LF: `project-ci-results` 76/76, `project-monitor` 7/7; `permission-full-target-policy` 2/2.
- Code: không tìm thấy đường để check bắt buộc xanh sai, nhận tóm tắt sai nguồn/run/attempt, rò rỉ ra log công khai hay quyền workflow thừa; giới hạn thời gian các tầng nhất quán.

## Findings

| Mã | Loại | Nội dung |
| --- | --- | --- |
| E1 | chặn | 13 cảnh báo CodeQL đang mở (9 cao, 4 trung bình) không được nêu; job xanh không có nghĩa là không còn cảnh báo. LV-T05 dẫn một ngưỡng CodeQL không có trong LV05. Kiểm lại: `gh api "repos/nguyentronglinh045/pos-cafe/code-scanning/alerts?state=open&per_page=100"`. |
| E2 | chặn | Lượt 49962829667 và 49962331591 đỏ trên GitHub do nhánh tạm cố ý dừng sau `ui-tools`; docs ghi đạt mà không giải thích. Kiểm lại: đếm `PROJECT_CI_PHASE ui-tools` trong log từng job. |
| E3 | chặn | LV04 và LV-T03 thiếu mã lỗi, mã HTTP, mã thoát và số đo tài nguyên. Không có rò rỉ. Kiểm lại: đối chiếu `publicSummary` trong `scripts/project-ci-results.mjs`. |
| E4 | không chặn | Chưa nói tập 12 lượt của `ui-audit`. |
| E5 | không chặn, code mức thấp | CI container không kiểm cấu hình Supabase; phép kiểm UID đạt giả khi lệnh lỗi. |
| E6 | không chặn, code mức thấp | Giám sát đỏ ở mọi lượt khi demo hỏng kéo dài. |
| E7 | không chặn | Hai nhánh tạm còn trên GitHub. |

## Chưa kiểm

Lời Linh trong chat, nội dung rubric gốc, lượt giám sát theo lịch và việc mở issue thật, lượt bị hủy giữa chừng khi đã chia ba làn, build image trên máy local.
