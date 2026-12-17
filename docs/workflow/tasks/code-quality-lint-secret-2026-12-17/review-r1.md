# Review vòng 1 — CHANGES_REQUESTED

Candidate: `0909012`. Reviewer: subagent độc lập, chỉ đọc, không tham gia tạo nội dung. Ngày 17/12/2026.

## Đã kiểm

- Diff `3699ddc..0909012` (13 file), mục "Quy Tắc Cứng" của `report-source-map.md`, dòng M08 và dòng TC2.4.
- PR #110: merge 11:35:27 UTC thành `cf03111` (cha `67da8ac`, `5358dcf`), không có review. 83 file sau khi bỏ cấu hình, workflow, README, `ci/` và `package*`.
- Các lượt chạy: Code quality 50040157342 và 50043533783 đạt; Security scan 50039578543 đỏ chỉ ở `Secret scan`, 50040157456 và 50043533759 đạt; POS light CI 50043533780, Container image 50043533817, Preview 50044987881 (`healthCheck: PASS`) đạt; bản demo công khai 50045202503 qua `preflight`, đang chờ duyệt.
- Log gitleaks: 727 commit với 44 phát hiện, sau đó 728 commit không có phát hiện; 44 giá trị đều bị che. 44 dấu vân tay trong log có 43 giá trị khác nhau, trùng khít `.gitleaksignore`; số theo 13 nhóm khớp bảng.
- Phiên bản trong `package-lock.json`; `eslint.config.js`, `quality.yml`, `security.yml`, `.gitleaks.toml`.
- API GitHub: secret scanning và push protection bật; đúng 6 check bắt buộc, `strict`, áp dụng cả admin, 0 lượt duyệt; Dependabot alerts tắt.
- Thời gian Preview 9 phút 44 giây; bảng có 10 lượt Preview tự động thành công.
- Chỗ tắt quy tắc bằng `git grep` trên `cf03111` và `67da8ac`; hash ghim trong 5 bản kê; số PR đã merge; mọi link và anchor mới; câu cũ có thể mâu thuẫn trên nhánh docs.

## Findings

| ID | Loại | Vị trí | Nội dung | Đề xuất |
| --- | --- | --- | --- | --- |
| Q1 | chặn | Hồ sơ mục Giới hạn; LQ02; LQ-T02; truy vết LQ02 | Số 11 chỗ tắt (7 + 4) chỉ đúng với phần PR #110 thêm. `main@cf03111` còn 4 chỗ `exhaustive-deps` có từ trước, không có lý do sau `--`, nên LQ02 chưa đạt trong khi truy vết ngầm báo đã đạt. | Ghi rõ phần PR thêm; nêu 4 chỗ cũ; thu hẹp LQ02 hoặc ghi chưa đạt và thêm việc còn mở. |
| Q2 | không chặn | Hồ sơ, câu về hash ghim | "CI không dùng chúng" sai theo nghĩa đen: một test Node trong CI đọc `prep-perm-source-inventory.json` làm dữ liệu mẫu, không so hash. | Ghi CI không đối chiếu hash với nguồn hiện tại. |
| Q3 | không chặn | Bảng thay đổi; câu về test Node | Test `permission-ci1-intake.test.mjs` đếm số gói tarball trong `package-lock.json` (377 → 477), không phải số file trong gói npm, và không phải sửa lỗi lint. | Viết lại đúng bản chất. |
| Q4 | không chặn | Bảng Đề bài | Có 105 PR đã merge trước PR #110, gồm 1 PR vào `ai-log`; "0/104" bỏ PR này mà không nói. | Ghi rõ phạm vi đếm. |
| Q5 | không chặn | `README.md`, `AGENTS.md` nhánh docs; spec CICD-01 | Các chỗ này chỉ nêu một check bắt buộc; CICD-11 không nhắc CICD-01. | Nêu LQ05 bổ sung danh sách check của CICD-01; `AGENTS.md` chỉ sửa khi Linh đồng ý. |
| Q6 | không chặn | Hồ sơ, giới hạn quy tắc nới | Gộp quy tắc theo nhóm file vào "toàn cục"; thiếu `ignoreRestSiblings`. | Tách hai nhóm, thêm `ignoreRestSiblings`. |
| Q7 | không chặn | Hồ sơ, mục Review | Không nêu việc merge chưa có review lệch với câu "chỉ merge sau CI, review" của CICD-01. | Ghi dữ kiện, không suy lý do. |
| Q8 | không chặn | Hồ sơ, cài đặt GitHub | Thứ tự "bật trước khi PR #110 merge" không kiểm được qua API. | Ghi nguồn của thứ tự. |
