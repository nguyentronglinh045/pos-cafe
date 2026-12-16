# Khai báo sử dụng AI — Trần Thị Lâm — Tuần 06

### AI-T06-LAM-01 — Rà soát 3 tài liệu, đối chiếu 22 yêu cầu với bản demo và kiểm tra kịch bản hồi quy tuần 6

**Yêu cầu đã giao**

Lâm giao Claude Code đọc bộ tài liệu trên nhánh `docs` (`e8a1810`, gồm `demo-runbook.md` bản cập nhật ngày 09/11, `requirements.md` và `regression-map.md`), đối chiếu mã nguồn với `main` (`cd35439`), chạy bộ kiểm thử hồi quy (unit, smoke, nhóm B), viết script thực hành theo runbook và đối chiếu 22 yêu cầu (`FR-01`–`FR-21`, `NFR-04`) trên bản demo mock, chụp ảnh đã che dữ liệu mẫu, lưu rõ lý do loại bỏ hai lượt chạy đầu lỗi script và khai báo trung thực trong `lam-tuan-6/README.md` phần việc do AI thực hiện cùng 4 ô checklist tự kiểm chờ Lâm hoàn tất.

**AI đã làm**

Claude Code đối chiếu mã băm 698 tệp với `main` (`cd35439`), viết 5 script trong `lam-tuan-6/script/`, chạy đạt 1.240/1.240 unit test, 49 smoke test, 4/4 journey test, kiểm tra 62/62 liên kết trong `regression-map.md` (phát hiện `H-01` thiếu tệp cấu hình của `areas.spec.ts`), chạy lượt demo thứ 3 sinh 43 ảnh PNG đã che dữ liệu mẫu cùng `ket-qua.json` và `cac-luot-da-bo.txt`, rồi tổng hợp `01-ra-soat-tai-lieu.md` (`TL-01`–`TL-17`), `02-doi-chieu-yeu-cau.md` (`YC-01`–`YC-05`), `03-kiem-tra-hoi-quy.md` (`H-01`–`H-05`) và `lam-tuan-6/README.md`. [Commit `28f2359`](https://github.com/nguyentronglinh045/pos-cafe/commit/28f235931f3ce3063beb60f3c4883491426ab9cf)
