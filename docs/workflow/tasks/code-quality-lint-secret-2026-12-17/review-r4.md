# Review vòng 4 — APPROVE

Candidate: code `9aeb72c` (PR #112), docs `28d81ff`. Reviewer: cùng subagent độc lập của các vòng trước, chỉ đọc. Ngày 17/12/2026.

## Đã kiểm

- Code: quy tắc thay phía sau chỉ áp khi vị trí không thể đúng (dòng đầu nhỏ hơn 1, dòng cuối trước dòng đầu hoặc vượt số dòng); vị trí hợp lệ giữ nguyên; mọi khoảng cắt theo file khi đếm. Đối chiếu tay hai đoạn được thay với nội dung file: khớp.
- Chạy lại script trên ba báo cáo: 751 / 28.980 (2,59%), 1.724 / 47.641 (3,62%), 9.844 / 120.279 (8,18%); kết quả trùng byte với ba file `*-recount.json` (bỏ CR).
- Số trong bảng, dòng TC2.4, `report-source-map.md`; oracle mới của LQ-T06; bảng findings vòng 3; không còn số cũ ở chỗ mô tả hiện trạng; link, anchor và CRLF của 7 file.

## Findings

| ID | Loại | Vị trí | Nội dung | Đề xuất |
| --- | --- | --- | --- | --- |
| T1 | không chặn | Hồ sơ, đoạn về cột đếm cả hai phía | Con số 71/123 phụ thuộc cách so chưa nêu; với `autojunk=False` ra 86/123. | Nêu cách so hoặc dùng `autojunk=False`. |
| T2 | không chặn | `review-r3.md` | "16 file đều dưới 1.105 byte" sai: file lớn nhất đúng bằng 1.105 byte. | Ghi "không quá 1.105 byte". |
| T3 | không chặn | `scripts/jscpd-recount.mjs` | Trường `used` trong output in khoảng chưa cắt theo file; số đếm đã cắt. Dữ liệu hiện tại không bị ảnh hưởng. | Cắt `used` hoặc sửa chú thích. |
| T4 | không chặn | Hồ sơ | Thừa khoảng trắng cuối dòng. | Xóa. |
| T5 | không chặn | PR #112 | CI bắt buộc chưa xong lúc review; S3 còn mở. | Chờ CI đạt rồi merge; sau đó dẫn `main@<sha>`. |
