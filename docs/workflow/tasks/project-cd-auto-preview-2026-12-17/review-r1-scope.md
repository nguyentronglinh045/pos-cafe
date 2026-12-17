# Review R-SCOPE — Chuyển giao liên tục tới Preview, vòng 1

- Vai trò: subagent không tham gia tạo nội dung, chỉ đọc.
- Phạm vi: tính nhất quán, ranh giới claim, quy kết quyết định.
- Candidate: `6cd6644cabddc3fce1079267c36d996d51bceac6`, nhánh `docs-auto-preview-cd-20261217`, base `origin/docs@644204c`, 6 file.
- Verdict: **CHANGES_REQUESTED** (5 lỗi chặn, 8 đề xuất không chặn).

Hồ sơ xử lý: [bảng findings](../project-cd-auto-preview-2026-12-17.md#review-độc-lập-và-xử-lý-findings).

## Đã kiểm

Quy tắc nhánh docs (`AGENTS.md`, README "CI theo từng nhánh", `report-source-map.md`, mục "Cách bổ sung quyết định" của `decisions.md`, `templates.md`, `openspec/SPEC-STANDARD.md`, `openspec/config.yaml`); đủ proposal, design, tasks, testplan, traceability và spec của `setup-project-ci-cd`; hai workflow và `verifyPreviewEnvironment` tại `cc33494`; M09 trong cam kết metric. Khớp giữa 6 file: ngày quyết định 16/12, merge 17/12, `cc33494`; số học thời gian đúng; cách diễn đạt về kiểm HTTP và `applicationSmoke NOT_RUN` thống nhất; anchor và link tương đối đúng; không lộ URL staging, URL Preview hay secret; người chốt A là Linh; số 86%/10/19 ghi là do Linh nêu.

Chưa kiểm: trạng thái GitHub thật, nguyên văn hội thoại, văn bản rubric TC2.6, số 39/40, review hoặc lượt giải thích code của PR #93.

## Findings

| Finding | Loại | Vị trí và bằng chứng | Cách sửa đề xuất |
| --- | --- | --- | --- |
| R-SCOPE-01 | chặn | `spec.md:7` chỉ thay ba mệnh đề và ghi phần còn lại của CICD-05/06 giữ nguyên, nên còn mâu thuẫn: CICD-05-PREVIEW `:38` (owner review), FP01 `:26` (owner gate, full acceptance + hai review), CICD-05 `:72` ("CD SHALL chỉ manual" trong khi AP05 cho public demo tự khởi động), CICD-06 `:75` ("chưa approval" không qua được CD), hai mục cùng tên CICD-05. Bỏ gate full acceptance là thay tiêu chí nghiệm thu chưa được ghi. | Liệt kê từng mệnh đề bị thay; mệnh đề full-gate ghi là suy luận và xin Linh xác nhận; dẫn hai chiều. |
| R-SCOPE-02 | chặn | AP01–AP05 không có TC trong testplan, không có dòng traceability (`SPEC-STANDARD.md:114`, `:156`); các dòng cũ mâu thuẫn: `traceability.md:14`, `:21`, `testplan.md:29` (FP-T08), `:44` (CD-02), `design.md:24`, `:283`, `tasks.md:20`. | Thêm TC, traceability, đoạn design có ngày, mục tasks; đánh dấu FP-T08 và CD-02 đã bị thay cho Preview. |
| R-SCOPE-03 | chặn | Proposal `:6` vẫn ghi "Preview có quy trình manual", `:25`, `:46`; `config.yaml:68`, `templates.md:66` yêu cầu ghi quyết định vào proposal. | Thêm mục có ngày ghi DEC-CD-AUTO-01; đánh dấu câu cũ đã bị thay. |
| R-SCOPE-04 | chặn | `report-source-map.md:82`, `decisions.md:40`: "mỗi commit" nói quá. | Ghi điều kiện commit còn là đầu `main`, lượt mới hủy lượt cũ, cờ rotation dừng ở CONFIG. |
| R-SCOPE-05 | chặn | Hồ sơ `:48` kết luận cơ chế "đã có đủ các phần đó", đọc được như đã đạt Mức 4; `:49` có lượt 33 phút nhưng không nối với giới hạn 30 phút; "nhiều chặng" thay cho "từ 4 chặng". | Tách cơ chế đã có và chỉ số chưa đạt; ghi đúng "từ 4 chặng". |
| R-SCOPE-06 | không chặn | `decisions.md:40` gộp kiểm HTTP vào lựa chọn A; cách kiểm và AP01–AP05 do AI thiết kế. | Tách phần Linh chốt và phần AI thiết kế. |
| R-SCOPE-07 | không chặn | Chưa ghi Linh không nêu lý do chọn A. | Ghi rõ để báo cáo không bịa lý do. |
| R-SCOPE-08 | không chặn | Phạm vi thay thế ghi khác nhau giữa spec, hồ sơ và chỉ mục quyết định. | Ghi giống nhau. |
| R-SCOPE-09 | không chặn | AP05 chỉ ghi "hủy lượt cũ đang chờ", trong khi nhóm `pos-frontend-release` hủy mọi lượt đang chạy, kể cả bản đã duyệt và lượt tay. | Ghi rủi ro trong spec. |
| R-SCOPE-10 | không chặn | AP02 chấp nhận owner làm reviewer, khi đó Preview chờ duyệt và mất tính tự động. | Ghi phương án A dựa vào Preview không có reviewer. |
| R-SCOPE-11 | không chặn | Chưa ghi nguồn rubric và ngày đọc; số 39/40 chưa có nguồn và khác định nghĩa M09; "Dự án chưa nhắm mức này" là ý định chưa ai nêu; việc còn mở chưa ghi là đề xuất của AI. | Bổ sung nguồn, đối chiếu M09, sửa câu. |
| R-SCOPE-12 | không chặn | Chưa thêm vào chỉ mục `tasks/README.md`, chưa cập nhật G10 trong `g01-g10-plan.md`; thiếu mục kết luận đúng phạm vi, trạng thái giải thích code, cổng review code PR #93. | Bổ sung hoặc ghi "chưa có". |
| R-SCOPE-13 | không chặn | Số file ghim; viết hoa `Production`; nhãn "kiểm lại độc lập" cho việc tác giả tự chạy; "triển khai liên tục" dễ hiểu là Continuous Deployment; thiếu tên nhánh; thiếu permalink file:dòng. | Sửa câu chữ. |
