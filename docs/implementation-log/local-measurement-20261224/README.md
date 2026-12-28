# Đo lại số liệu trên bản `6f5893e` — 24/12/2026

Ngày 24/12/2026, [PR #160](https://github.com/nguyentronglinh045/pos-cafe/pull/160) bật đổi email chủ quán và chuyển quyền sở hữu trên bản demo công khai. Bản mã báo cáo chuyển từ `d3eef2f` sang `6f5893e`, nên các phép đo trong [hồ sơ ngày 23/12](../local-measurement-20261223/README.md) và phần thống kê CI/CD được chạy lại.

Thay đổi giữa hai bản gồm bảy tệp ở `api/`, `ci/` và `scripts/`. Không có tệp nào trong `src/` hoặc `supabase/` thay đổi.

## Nguồn và môi trường

| Mục | Giá trị |
| --- | --- |
| Mã nguồn | nhánh `main`, commit `6f5893e85093a394a5d502d40923e8702c3f21ab`. Phép đo cục bộ chạy trên commit `cb560b4`, có cây tệp giống hệt. |
| Máy | AMD Ryzen 9 7945HX, RAM 32 GB, Windows 11, Node.js 24 |
| Cơ sở dữ liệu | PGlite 0.6.3 (PostgreSQL 19, một kết nối), dữ liệu thử sinh tự động |
| Trình duyệt | Chromium 148, bản dựng ở chế độ giả lập |
| Script | Dùng nguyên bản trong [hồ sơ ngày 23/12](../local-measurement-20261223/script/), không sửa |

## Kiểm thử và phân tích tĩnh

Số ca kiểm thử, gitleaks và npm audit lấy từ nhật ký CI của hai bản. CodeQL đọc từ API của GitHub. Độ phủ (`npx vitest run --coverage`), số tệp ESLint quét (`npx eslint . --format json`) và mã lặp (jscpd 4.3.0 trên `src/`) chạy trên máy; tệp kết quả gốc không lưu trong hồ sơ này.

| Chỉ số | `d3eef2f` | `6f5893e` |
| --- | --- | --- |
| Kiểm thử đơn vị | 1.668/1.668 (151 tệp) | 1.668/1.668 (151 tệp) |
| Kiểm thử công cụ Node (`node-tools`) | 1.119 | 1.120, thêm một ca kiểm chữ ký của cổng OTP trên bản demo |
| Smoke Playwright | 151 ca: 95 đạt, 56 bỏ qua | 151 ca: 95 đạt, 56 bỏ qua |
| Độ phủ dòng / câu lệnh / nhánh / hàm | 93,82% / 90,09% / 85,69% / 93,70% | không đổi |
| ESLint | 1.005 tệp, 0 lỗi, 0 cảnh báo | không đổi |
| Mã lặp trong `src/` không tính test (jscpd), tính một phía / cả hai phía của đoạn trùng | 0,89% / 2,20% | không đổi |
| gitleaks | 823 commit, 0 phát hiện | 831 commit, 0 phát hiện |
| CodeQL | 0 cảnh báo mở | 0 cảnh báo mở |
| npm audit | 0 lỗ hổng ở gói chạy thật, 3 mức trung bình ở gói phát triển | không đổi |

SonarQube Community Build 26.12 quét lại trên máy lúc 21:12 ngày 24/12/2026, cùng server, bộ quy tắc mặc định và phần loại trừ như lần quét `d3eef2f`:

| Mục | `d3eef2f` | `6f5893e` |
| --- | --- | --- |
| Toàn kho | 8 Blocker, 29 Critical, 49 Major, 97 Minor | không đổi |
| Riêng `src/` | 0 Blocker, 0 Critical | không đổi |
| Quy mô | 592 tệp, 58.710 dòng mã | 592 tệp, 58.709 dòng mã |

So theo quy tắc, tệp và nội dung, 183 lỗi ở hai bản trùng nhau. M08 vẫn chưa đạt phần "0 lỗi mức Blocker/Critical còn mở" vì toàn kho còn 37 lỗi ở hai mức này. Ngày 28/12/2026, [PR #165](../../workflow/tasks/sonarqube-m08-2026-12-18.md#pr165) sửa cả 8 Blocker; số trong bảng là của `6f5893e`. Tệp kết quả SonarQube lưu trên máy, không đưa vào hồ sơ này.

## Số liệu đo cục bộ

| Chỉ số | `d3eef2f`, 23/12 | `6f5893e`, 24/12 | Tệp |
| --- | --- | --- | --- |
| M02 | 1.419 đơn, 1.219 khoản thu, 0 trùng, lệch 0 đồng, 2.909/2.909 lượt gửi lại hoặc tra lại đúng | giống hệt | `ket-qua/m02.json` |
| M03 | 670/670 lượt kiểm đạt | giống hệt | `ket-qua/m03.json` |
| M05, phần trình duyệt, p95 mở sơ đồ / gửi đơn / thu tiền | 47,9 / 32,0 / 32,6 ms | lượt 1: 48,2 / 32,1 / 32,1 ms; lượt 2: 47,9 / 32,2 / 32,4 ms. Mỗi lượt 104 lần cho mỗi thao tác, 0 lỗi. | `ket-qua/ui-luot-1.json`, `ket-qua/ui-luot-2.json` |
| M09, Preview tự động | 31 phiên bản, 8,8–20,3 phút | 32 phiên bản, 8,8–20,3 phút | `ket-qua/m09.json`, tính từ `ket-qua/runs-raw.json` |
| M09, demo tự động | 7/17 lượt vượt 30 phút, gồm cả thời gian chờ duyệt | 7/18 lượt vượt 30 phút. Riêng `6f5893e` lên demo sau 17,9 phút. | như trên |
| Dàn trang phiếu | 48 mm ở khổ 58 mm, 72 mm ở khổ 80 mm, không tràn | giống hệt | `ket-qua/phieu-58mm.pdf`, `ket-qua/phieu-80mm.pdf` |

Chênh lệch M05 giữa các lượt nhỏ hơn một khung hình (khoảng 17 ms) nên không có ý nghĩa. Báo cáo dùng số của lượt 2.

## CI/CD

Lấy từ GitHub Actions lúc 20:44 ngày 24/12/2026. Bản cũ lấy lúc 22:05 ngày 22/12/2026. Mỗi ô ghi tổng số lượt / đạt / lỗi / hủy hoặc bỏ qua.

| Workflow | Đến 22/12 | Đến 24/12 |
| --- | --- | --- |
| Tất cả | 957 / 721 / 158 / 78 | 976 / 740 / 158 / 78 |
| POS light CI | 502 / 354 / 94 / 54 | 505 / 357 / 94 / 54 |
| Security scan | 82 / 79 / 2 / 1 | 84 / 81 / 2 / 1 |
| Container image | 73 / 72 / 1 / 0 | 75 / 74 / 1 / 0 |
| Code quality | 57 / 57 / 0 / 0 | 59 / 59 / 0 / 0 |
| Frontend Preview | 58 / 50 / 5 / 3 | 59 / 51 / 5 / 3 |
| Frontend public demo | 49 / 28 / 2 / 19 | 50 / 29 / 2 / 19 |
| Demo monitor | 24 / 24 / 0 / 0 | 32 / 32 / 0 / 0 |

POS light CI được đếm theo tên workflow. Nếu đếm theo tệp `ci.yml` thì có thêm 4 lượt chạy tạm mang tên khác. Hai hàng Frontend được đếm theo tệp workflow, gồm cả các lượt có tên cũ kèm "(manual)" hoặc "(held)".

| Tỷ lệ CI đạt trên `main` | Đến 22/12 | Đến 24/12 |
| --- | --- | --- |
| Đạt ngay lượt đầu | 75/85 = 88,2% | 76/86 = 88,4% |
| Đạt ở lượt cuối | 80/85 = 94,1% | 81/86 = 94,2% |
| Đạt ngay lượt đầu, từ khi CI chia ba làn | 31/33 = 93,9% | 32/34 = 94,1% |

Đếm từ `runs-raw.json` chỉ ra 75/86 ở hàng đầu, vì lượt 48811398779 đạt ngay lần đầu nhưng sau đó có chạy lại. Số 76/86 tra theo lần chạy đầu của từng lượt trên GitHub.

Các lượt chạy của `6f5893e`, đều đạt: [POS light CI](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/51592663057), [Code quality](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/51592662945), [Security scan](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/51592662976), [Container image](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/51592663165), [Frontend Preview](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/51594253226), [Frontend public demo](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/51594450734).

## Giới hạn

Mọi giới hạn trong [hồ sơ ngày 23/12](../local-measurement-20261223/README.md#giới-hạn) vẫn áp dụng. Hồ sơ này không kết luận M02, M03, M05 hay M09 đạt trọn vẹn. M03 không đo đổi email và chuyển quyền chủ quán. Hai luồng đó được nghiệm thu trên staging, xem [trạng thái tính năng](../../features.md#tài-khoản-chủ-và-sở-hữu).
