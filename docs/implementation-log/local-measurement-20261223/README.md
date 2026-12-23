# Số liệu đo bổ sung trên máy cục bộ — 23/12/2026

Hồ sơ này giữ kết quả gốc và script của các phép đo bổ sung cho báo cáo đồ án (Bảng 4.3, mục 4.1.3). Phép đo chạy sau khi mã nguồn đã chốt và không sửa tệp nào của ứng dụng.

## Nguồn và môi trường

| Mục | Giá trị |
| --- | --- |
| Mã nguồn | nhánh `main`, commit `d3eef2f059cc4e2ec35726c23768b8531cae4a63` |
| CI của commit đó | [lượt 51039962121](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/51039962121), đạt. CI này không chạy các script trong hồ sơ. |
| Máy | AMD Ryzen 9 7945HX, RAM 32 GB, Windows 11, Node.js 24 |
| Cơ sở dữ liệu | PGlite 0.6.3 (PostgreSQL 19, một kết nối), dữ liệu thử sinh tự động |
| Trình duyệt | Chromium 148, bản dựng ở chế độ giả lập |

## Kết quả

| Chỉ số | Kết quả | Tệp |
| --- | --- | --- |
| M02 | 1.419 đơn và 1.219 khoản thu trên 2 quán. 0 khoản thu trùng, lệch 0 đồng. 2.909/2.909 lượt gửi lại hoặc tra lại lệnh trả đúng kết quả. | `ket-qua/m02.json` |
| M03 | 670/670 lượt kiểm đạt với 4 vai trò và 2 quán. 0 lượt trái quyền thành công. Mã lý do của các ca bị từ chối nằm trong mục `reasons`. | `ket-qua/m03.json` |
| M05, riêng phần trình duyệt | 4 phiên song song trên cùng máy, 8 bàn, 104 lượt mỗi thao tác sau khi bỏ 2 vòng làm nóng mỗi phiên, tổng 34,9 giây. p95 mở sơ đồ 47,9 ms, gửi đơn 32,0 ms, thu tiền 32,6 ms. 0 lượt lỗi. | `ket-qua/ui.json` |
| M09, thời gian phiên bản | Chỉ tính các lượt tự động thành công, từ 17/12 đến 22/12/2026, từ lúc CI khởi động. Preview có 31 lượt, mỗi lượt một phiên bản, mất 8,8–20,3 phút (không tính 1 lượt lỗi và 3 lượt bỏ qua). Demo có 17 lượt, trong đó 7 lượt vượt 30 phút vì gồm cả thời gian chờ duyệt (không tính 13 lượt bị hủy, 4 lượt bỏ qua và 1 lượt lỗi). | `ket-qua/m09.json`, tính từ `ket-qua/runs-raw.json` |
| Dàn trang phiếu | Nội dung rộng 48 mm ở khổ 58 mm và 72 mm ở khổ 80 mm, không có phần tử tràn lề. | `ket-qua/phieu-58mm.pdf`, `ket-qua/phieu-80mm.pdf`, `ket-qua/ui.json` |

Trong ngày, M02 và M03 được chạy lại từ cơ sở dữ liệu trống và cho kết quả giống hệt, trừ thời điểm và thời lượng. Sau lượt review, `m03.mjs` được bổ sung phần ghi mã lý do từ chối rồi chạy lại. Số lượt và ma trận quyền không đổi. `m03.json` là kết quả của lượt cuối này. Phép đo giao diện chạy lại có p95 lệch dưới 1 ms.

Tỷ lệ CI đạt ở lượt đầu không nằm trong `m09.json`. Tra lần chạy đầu của từng lượt trên GitHub cho 75/85 commit. Nếu chỉ đếm trong `runs-raw.json` thì ra 74, vì lượt 48811398779 đạt ngay lần đầu nhưng sau đó có chạy lại.

### Các chỗ script được sửa trong lúc chạy thử

Các lượt chạy thử đầu tiên có báo ca lệch. Mỗi chỗ được đối chiếu với đặc tả hoặc mã nguồn trước khi sửa script, sau đó chạy lại từ đầu. Mã ứng dụng không đổi. Hồ sơ chỉ giữ kết quả của bản script cuối.

| Phép đo | Script ban đầu | Căn cứ và cách sửa |
| --- | --- | --- |
| M02 | Chờ đơn mở đã hủy giữ nguyên tổng tiền | [Mô hình dữ liệu](../../data-model.md) quy định hủy đơn mở đặt tổng về 0. Sửa kỳ vọng thành 0. |
| M02 | Dùng máy thu ngân tra lệnh hủy đơn do quản lý gửi | Thu ngân không có quyền hủy đơn đã trả nên bị từ chối là đúng. Đổi máy tra thành máy của chủ quán. |
| M03 | Có ca nhân viên bị buộc đổi PIN | Cơ sở dữ liệu chỉ cho chủ quán mang trạng thái này. Bỏ ca. |
| M03 | Yêu cầu sửa quyền thiếu phiên bản danh mục quyền, đơn thử đặt vào bàn đang có khách | Bổ sung trường còn thiếu và chọn bàn trống. |
| M03 | Coi mã lệnh do chính người gọi gửi là dữ liệu của quán khác | So danh sách lệnh theo các mã thuộc quán của người gọi. |
| Giao diện | Đọc số tiền trước khi màn hình thu tiền nạp xong | Chờ số tiền hiển thị khớp rồi mới bấm. |

## Giới hạn

Hồ sơ này không kết luận M02, M03, M05 hay M09 đã đạt trọn vẹn theo bản cam kết.

- PGlite chỉ có một kết nối. Hai máy cùng thu một đơn được mô phỏng bằng hai lệnh gửi nối tiếp từ cùng một phiên bản đơn. Hồ sơ này không chứng minh việc ghi đồng thời. Bằng chứng ghi đồng thời hiện có thuộc bản `3ada48c`, xem mã E-PH27 trong [bản đồ bằng chứng](../../testing.md#bản-đồ-bằng-chứng).
- Phép đo gọi thẳng hàm trong cơ sở dữ liệu, không đi qua dịch vụ xác thực, Edge Function và mạng của Supabase. Bộ kiểm thử hợp đồng của dự án dùng PostgreSQL 16.
- M03 chỉ kiểm ở tầng dữ liệu, chưa kiểm cùng ma trận khi thao tác trên giao diện. Các phần khôi phục PIN, đổi email và chuyển quyền chủ quán không có trong phép đo này. Phiên hết hiệu lực mới được kiểm khi thoát, khi đặt lại PIN và khi buộc đổi PIN, chưa kiểm trường hợp hết hạn theo thời gian.
- 160 lượt truy cập thẳng bảng bị chặn vì vai trò của ứng dụng không có quyền trên bảng. Các lượt này không kiểm riêng quy tắc lọc theo quán.
- Số giao diện không gồm mạng và máy chủ. M05 yêu cầu ít nhất 20 bàn, 50 món, 500 đơn và 15 phút trên Vercel và staging, nên không dùng số này để kết luận M05 đạt ngưỡng 2 giây. Thời gian được đo theo khung hình, chênh lệch dưới một khung (khoảng 17 ms) không có ý nghĩa.
- M09 chưa có số liệu về tỷ lệ kịch bản bắt buộc đạt sau triển khai.
- Hai phiếu PDF được dựng từ HTML và CSS của phiếu trong ứng dụng, không qua hộp thoại in. Mẫu chỉ có một món, chưa kiểm tên món dài.
- M04, M06, M10, M11 và bản in giấy khổ 80 mm không được đo ở đây.

## Chạy lại

Script trong `script/` là bản chụp để đối chiếu, không phải bộ kiểm thử chính thức của dự án.

Cần Node.js 24 và một thư mục mã nguồn ở commit trên, đã chạy `npm ci`, không có tệp `.env.local`. Chép thư mục `script` ra ngoài kho mã rồi mở PowerShell tại đó. Các lệnh chỉ ghi kết quả vào thư mục này.

```powershell
$env:POS_REPO = "D:\duong-dan\pos-cafe"
$S = (Get-Location).Path
npm install
```

Giao dịch (M02) và phân quyền (M03):

```powershell
$env:PGLITE_DIR = "$S\pgdata"
$env:POS_CAFE_T06_TEST_DSN = "postgresql://postgres:x@127.0.0.1:1/pos_cafe_t06_contract_m02"
Push-Location $env:POS_REPO
node --import ([uri]"$S\hook.mjs").AbsoluteUri tests/contracts/ownerProvisioning.setup.local.mjs
Pop-Location
node setup2.mjs $env:POS_REPO
Copy-Item pgdata run02 -Recurse
Copy-Item pgdata run03 -Recurse
$env:PGLITE_DIR = "$S\run02"; node m02.mjs 500
$env:PGLITE_DIR = "$S\run03"; node m03.mjs
```

Chuỗi kết nối ở trên chỉ để qua bước kiểm tra tên cơ sở dữ liệu của tệp dựng dữ liệu. Không có máy chủ PostgreSQL nào được gọi. Mã PIN trong script là giá trị thử.

Giao diện và phiếu in, dùng Chromium của Playwright. Nếu máy chưa có, chạy `npx playwright install chromium` trong thư mục mã nguồn trước. Bản Chromium này chiếm khoảng 430 MB.

```powershell
$env:VITE_DATA_MODE = "mock"
$env:VITE_BUILD_SHA = "d3eef2f"
Push-Location $env:POS_REPO
node node_modules/vite/bin/vite.js build --outDir "$S\dist" --emptyOutDir
Pop-Location
node ui.cjs 26 4
```

Lịch sử GitHub Actions, cần `gh` đã đăng nhập. Số lượt sẽ tăng nếu có lượt chạy mới sau ngày 23/12/2026:

```powershell
node m09.mjs
node m09b.mjs
```
