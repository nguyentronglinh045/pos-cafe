# Review vòng 3 — CHANGES_REQUESTED

Candidate: code `091550f` (PR #112), docs `eb5e77b`. Reviewer: cùng subagent độc lập của vòng 1 và 2, chỉ đọc. Ngày 17/12/2026.

## Đã kiểm

- Code: `.jscpd.json` đo đúng phạm vi đã nêu. Reviewer chạy lại jscpd 4.3.0 trên `091550f` vào thư mục tạm riêng: 46 đoạn trùng, 396 dòng, 1,15%. Script đếm lại ra 263 file, 28.980 dòng, 739 dòng trùng.
- 263 file gồm 183 file `.ts` và 80 file `.tsx`; nhóm javascript và css trong báo cáo là phần tách ra từ file `.tsx`.
- File bị bỏ qua: 3 file ở mã sản phẩm, 20 file ở toàn repo (4 file lớn, 16 file đều không quá 1.105 byte); giới hạn mặc định của jscpd là 1.000 dòng và 100 KB.
- Số trong ba báo cáo, ví dụ trùng nhiều nhất, vị trí dòng phía đầu (khớp nội dung), CI của PR #112 lúc review, mọi link, anchor và ký tự xuống dòng của 15 file docs.

## Findings

| ID | Loại | Vị trí | Nội dung | Đề xuất |
| --- | --- | --- | --- | --- |
| S1 | chặn | `scripts/jscpd-recount.mjs`; bảng kết quả, TC2.4, `report-source-map.md`, LQ-T06 | Script tin hoàn toàn vị trí phía sau do jscpd báo. Có vị trí sai: một đoạn 8 dòng được báo là dòng 24–504 của file 169 dòng; một số đoạn có dòng cuối trước dòng đầu và bị đếm 0 dòng. Số đếm cả hai phía của `src` gồm test và toàn repo bị thổi phồng; số mã sản phẩm gần như không đổi. Phép đếm Python lặp lại cùng giả định nên không bắt được lỗi. | Kiểm vị trí, chọn và ghi quy tắc xử lý, chạy lại, sửa số; thêm kiểm vị trí vào LQ-T06. |
| S2 | không chặn | Hồ sơ, đoạn giải thích hai cách đếm | Chưa nêu cột đếm cả hai phía phụ thuộc vị trí jscpd báo. | Thêm giới hạn và quy tắc ở S1. |
| S3 | không chặn | `report-source-map.md`, LQ07, mục code | Dẫn tới PR #112 chưa merge. | Sau khi merge, đổi thành `main@<sha>`. |
| S4 | không chặn | Script, README | Script phải chạy ở thư mục gốc; file không có ký tự xuống dòng cuối bị đếm thiếu 1 dòng. | Ghi trong hướng dẫn; cộng 1 dòng khi cần. |
| S5 | không chặn | PR #112 | Ba làn của POS light CI chưa xong lúc review. | Chờ check bắt buộc đạt rồi mới merge. |
