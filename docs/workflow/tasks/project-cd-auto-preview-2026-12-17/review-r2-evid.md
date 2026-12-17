# Review R-EVID — Chuyển giao liên tục tới Preview, vòng 2

- Vai trò: subagent không tham gia tạo nội dung, chỉ đọc.
- Phạm vi: như vòng 1 (sự thật so với code và GitHub).
- Candidate: `b5486b3541ecdc799164f89f45f8a9a0812cff2a` (cha `6cd6644`); đã xem delta `6cd6644..b5486b3` và toàn diff `644204c..b5486b3`.
- Verdict: **CHANGES_REQUESTED** (B1, B2 vòng 1 đã sửa đúng; 3 lỗi chặn mới ở phần thêm, sửa câu chữ).

Hồ sơ xử lý: [bảng findings](../project-cd-auto-preview-2026-12-17.md#review-độc-lập-và-xử-lý-findings).

## Đã kiểm

1. B1: spec liệt kê từng mệnh đề bị thay, khớp code tại `cc33494`; full acceptance của FP01 ghi đúng là chưa được thay; có dẫn ngược ở 4 mục cũ.
2. B2: report-source-map, decisions, tech-stack ghi đúng điều kiện commit đầu `main`, lượt mới hủy lượt cũ, cờ rotation dừng trước triển khai.
3. AP01, AP02, AP04, AP05 khớp code và ngữ nghĩa concurrency của GitHub. 
4. Cả 6 tên test Node trích trong testplan có ở `cc33494`; oracle AP-T01, AP-T02, AP-T04, AP-T05 khớp thân test. AP-T03 sai một phần.
5. Số liệu CI tính lại từng attempt qua API: 40 lượt push trên `main` từ 10/11 đến 16/12/2026; đạt lượt đầu 34/40 (85%), đạt sau cùng 39/40; attempt thành công 12,4–20,5 phút; 6 lượt chạy lại, lượt 48811398779 đạt ngay attempt 1.
6. Câu "Đủ toàn bộ gate rồi mới đưa web lên, dù qua đêm" có thật ngày 23/10; M09 đúng là "mỗi commit tính một lần".
7. README trên `main` bỏ câu về acceptance và review độc lập ở commit `79542b3` của PR #93.
8. 34 link tương đối và anchor trong toàn diff mở được; 7 permalink tại `cc33494` đúng file; run 49715379516 là CI push thành công của `a7844fe`.
9. Không có key, token, mật khẩu, email, Supabase ref/URL, `vercel.app` hay `dpl_`.
10. `review-r1-evid.md` ghi đúng ý báo cáo vòng 1; bảng xử lý phản ánh đúng.
11. `main` vẫn là `cc33494`; vẫn 1 Preview do `workflow_run`; lượt 49947633352 vẫn `waiting`.

Chưa kiểm: câu nói của Linh, nội dung rubric TC2.6, việc PR #93 chưa có review code. Code không đổi nên không chạy lại test.

## Findings

| Finding | Loại | Vị trí và bằng chứng | Cách sửa đề xuất |
| --- | --- | --- | --- |
| V2-1 | chặn | `spec.md:21` AP03 và `testplan.md:13` AP-T03 ghi đổi chế độ giữa lượt dừng `CONFIG` trước POST; code chỉ phát hiện ở `RECHECK` sau POST (`project-preview.mjs:365–366`), test được trích khẳng định `postCount()===1` và không `COMPLETE`. | Tách: rotation và cấu hình thiếu dừng trước POST; đổi chế độ phát hiện ở `RECHECK` sau POST, báo `CONFIG`, không `COMPLETE`. |
| V2-2 | chặn | Hồ sơ `:83` "3 lượt phải chạy lại nên… vượt 30 phút": tính theo lần xanh đầu chỉ 2 lượt vượt (45945781701 33,1 phút, 45751813514 33,0 phút); 48811398779 xanh ở attempt 1 sau 16,5 phút; 49812689518 27,3 phút, 43170685948 21,6 phút. | Ghi "2 lượt (khoảng 33 phút)". |
| V2-3 | chặn | `testplan.md:7` bỏ FP-T08 cho Preview trong khi spec ghi full acceptance của FP01 chưa được thay; AP04 không thay kiểm browser chức năng. | Chỉ phần dispatch và duyệt không còn áp; tiền điều kiện chờ Q-CD-AUTO-01; kiểm browser vẫn áp, đang NOT_RUN. |
| — | không chặn | `proposal.md:6` lặp câu. | Sửa. |
| — | không chặn | `design.md:7` "lượt tay không bị hủy" lệch AP01. | "không bị lượt tự động hủy". |
| — | không chặn | Hồ sơ `:59`, `testplan.md:19`: lượt thật chỉ chứng minh phần kích hoạt, chưa quan sát hủy lượt. | Nói rõ. |
| — | không chặn | `spec.md:48/49`, `83/84`, `87/88`: ghi chú `>` ngay trên đoạn SHALL làm đoạn đó bị cuốn vào trích dẫn. | Thêm dòng trống. |
| — | không chặn | `spec.md:83`: ghi chú CICD-05 thiếu phần public demo. | Ghi "cho Preview và public demo (khởi động)". |

Dữ liệu tạm reviewer tạo thêm nằm trong scratchpad của phiên; các file log và receipt có URL Preview không chép vào docs.
