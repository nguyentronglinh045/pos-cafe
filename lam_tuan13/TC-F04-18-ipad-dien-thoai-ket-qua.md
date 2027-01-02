# TC-F04-18 · Kiểm thử bán mang đi trên iPad và iPhone

## 1. Thông tin lượt thử

Ngày **01/01/2027** · Safari · Wi-Fi · Bản demo POS Cafe · Người kiểm thử **Trần Thị Lâm**

| Thiết bị | Giờ bắt đầu | Phạm vi | Đời máy và phiên bản hệ điều hành | Kích thước ngang (CSS px) |
| --- | --- | --- | --- | --- |
| iPad | 19:10 và 20:28 | Chỉ kiểm lại bước 9. Dùng lượt 20:28 để kết luận. | Chưa xác định đời máy và phiên bản iPadOS | Chưa đo |
| iPhone | 19:18 (video 1), 19:56 (video 2), 20:06 (video 3) | B1–B9, tổng hợp từ ba lượt | Chưa xác định đời máy và phiên bản iOS | Chưa đo |

**Bản ứng dụng.** Nhánh `main`, commit [`59168f2`](https://github.com/nguyentronglinh045/pos-cafe/commit/59168f247d45af7e95e4697575e1c5facec35371) đã gồm [PR #157](https://github.com/nguyentronglinh045/pos-cafe/pull/157). [POS light CI đạt](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/52939596688). Bản demo [triển khai thành công](https://api.github.com/repos/nguyentronglinh045/pos-cafe/deployments/8981629847/statuses/26278057062) lúc 17:08 ngày 31/12/2026 (UTC+7, làm tròn đến phút).

Theo ghi nhận ban đầu, video 3 trên iPhone và lượt iPad 19:10 có hiện mã bản. **Video iPad 20:28 không hiện mã bản.** Mã `59168f2` của lượt này được suy ra từ lịch sử phát hành.

## 2. Kết luận

- **iPhone — Không đạt.** Ở B8, khi cầm ngang, người dùng không đọc được giờ thanh toán và danh sách món trong Lịch sử đơn. Ở B1, người dùng phải kéo ngang sau khi trang bị phóng to. Cả hai đều vi phạm [tiêu chí TC-F04-18](../openspec/changes/streamline-takeaway-checkout/testplan.md#tc-f04-18--hoàn-tất-trên-máy-tính-và-điện-thoại-ngang).
- **iPad — Đạt phần chuyển ứng dụng của bước 9.** Giỏ và số tiền được giữ nguyên. Lần chạm đầu bắt đầu xử lý thanh toán. Lịch sử có một đơn #10 khớp dữ liệu. Chưa có ảnh hóa đơn vì người thử đã bỏ chọn in.

Trên cả hai máy, thông báo “Đang kiểm tra quyền…” đúng nội dung và không có nút **Thử lại**. Màn che vẫn xuất hiện hai lần trong cùng một lượt quay lại POS.

## 3. Kết quả từng bước

Mốc thời gian tính từ đầu từng video. Các mốc và thao tác dưới đây dựa trên ghi nhận của lượt thử. Ảnh minh họa chỉ thể hiện các thời điểm được chú thích.

### iPad · Bước 9 lúc 20:28

| Bước | Kết quả | Mốc video | Quan sát |
| --- | --- | --- | --- |
| A9.1 | Đúng số tiền, ô nhập bị che | 0:03–0:48 | Một Cà phê sữa size M, tổng và tiền khách đưa đều 29.000đ, thừa 0đ. Bỏ chọn in lúc 0:24,7. Khi bàn phím mở, phải cuộn mới thấy ô tiền. |
| A9.2 | Đạt khi bàn phím đã đóng | 0:59–1:23 | Rời POS 24 giây, trong đó mở Đồng hồ 17 giây. Quay lại đúng thẻ, trang không tải lại và bàn phím không tự bật. |
| A9.3 | Đúng thông báo, thừa một lần che | 1:23–1:25 | Không thấy câu báo lỗi cũ. Màn che hiện 0,8 giây từ 1:23,5, sau đó hiện thêm 0,3 giây từ 1:24,9. |
| A9.4 | Đạt | 1:25–1:43 | Món, size, số lượng và tiền giữ nguyên. Nút đổi màu lúc 1:41,5 và hiện “Đang xử lý…” lúc 1:41,6. Hoàn tất lúc 1:43. Ô in nằm ngoài khung nhìn. |
| A9.5 | Đạt phần Lịch sử, thiếu ảnh hóa đơn | 1:43–2:07 | Có một dòng đơn mang đi #10 lúc 20:30, trạng thái Đã thanh toán. Một Cà phê sữa size M, nhận đủ 29.000đ, thừa 0đ. Bộ lọc vẫn ở Tất cả. |

<details>
<summary>Xem 6 ảnh iPad · Từ lúc nhập tiền đến khi kiểm tra đơn #10</summary>

**A9.1 · 0:46** — Sau khi cuộn, ô tiền hiện 29.000đ phía trên bàn phím.

![A9.1 Bàn phím mở và ô tiền đã hiện sau khi cuộn](images/trang-03_hinh-04.jpeg)

**A9.2 · 0:53** — Trước khi rời POS, bàn phím đã đóng.

![A9.2 Giỏ một ly và tiền khách đưa 29.000đ trước khi rời POS](images/trang-03_hinh-05.jpeg)

**A9.3 · 1:24** — Màn che chỉ hiện “Đang kiểm tra quyền…”.

![A9.3 Màn kiểm tra quyền không có nút Thử lại](images/trang-03_hinh-03.jpeg)

**A9.4 · 1:26** — Giỏ và số tiền sau khi quay lại khớp với lúc 0:53.

![A9.4 Cà phê sữa size M và số tiền 29.000đ được giữ nguyên](images/trang-03_hinh-06.jpeg)

**A9.4 · 1:42** — Nút thanh toán chuyển sang “Đang xử lý…”.

![A9.4 Trạng thái đang xử lý khoản thanh toán 29.000đ](images/trang-03_hinh-02.jpeg)

**A9.5 · 1:47** — Lịch sử ghi nhận đơn #10 lúc 20:30.

![A9.5 Chi tiết đơn mang đi số 10 đã thanh toán trên iPad](images/trang-03_hinh-01.jpeg)

</details>

### iPhone · Bước B1–B9

Video 1 ghi đơn **#3** (79.000đ), video 2 ghi đơn **#7** (90.000đ) và video 3 ghi đơn **#9** (29.000đ). B5 dùng đơn của video 2, B6 quay lại đơn của video 1.

| Bước | Kết quả | Mốc video | Quan sát |
| --- | --- | --- | --- |
| B1 | Chức năng đạt. Không đạt yêu cầu không kéo ngang. | Video 1, 0:00–0:44 | Giỏ từ trống thành hai dòng gồm Cà phê sữa size M 29.000đ và Cà phê đen 25.000đ có ghi chú “Ít đá”. Tổng đúng 54.000đ. Trang phóng to, phải kéo ngang. |
| B2 | Đạt | Video 1, 0:45–1:07 | Quay lại giỏ vẫn đủ món, size, ghi chú và tổng tiền. Tăng Cà phê đen lên hai ly, giỏ có ba ly, tổng 79.000đ. |
| B3 | Nhập được tiền, ô nhập bị che | Video 1, 1:10–1:27 | Bàn phím che ô Tiền khách đưa và hàng gợi ý. Cuộn lên chỉ thấy một phần ô tiền. Nút Hoàn tất vẫn hiện. |
| B4 | Khóa đúng, sai màu nút | Video 1, 1:28–1:49 và video 2, 1:17–1:21 | Nhập 78.000đ cho đơn 79.000đ và 89.000đ cho đơn 90.000đ. Cả hai lần đều thiếu 1.000đ. Nút Hoàn tất bị khóa nhưng có lúc vẫn xanh đậm. Không phát sinh hóa đơn. |
| B5 | Đạt | Video 2, 1:24–1:45 | Đơn 90.000đ. Chọn Đúng tiền thì thừa 0đ. Chọn 100k, 200k, 500k và 1.000k thì lần lượt thừa 10.000đ, 110.000đ, 410.000đ và 910.000đ. Chọn lại 100k vẫn đúng. |
| B6 | Đạt với đơn #3 | Video 1, 3:00–3:22 | Hóa đơn mang đi #3 lúc 19:21 đúng món, size, số lượng và ghi chú. Tổng 79.000đ, nhận tiền mặt 100.000đ, thừa 21.000đ. Video 2 chỉ thấy phần đầu hóa đơn #7 lúc 19:59. |
| B7 | Xem được lần đầu, trắng trang sau khi đổi khổ | Video 1, 3:18–3:55 | Ban đầu hiện đúng đơn #3 trên một trang A4. Đổi lần lượt sang Tabloid, B5 rồi về A4 thì bản xem trước trắng. Hủy in, quay về và đóng được hóa đơn. |
| B8 | **Không đạt khi cầm ngang** | Video 1, 3:59–4:42 và video 3, 1:45–2:48 | Không đọc được giờ và món của đơn #3 và #9 khi cầm ngang. Đơn #3 có một dòng khớp số tiền. Xoay dọc mới đọc được đầy đủ đơn #9. |
| B9 | **Đạt khi cầm dọc, chưa kiểm khi cầm ngang** | Video 3, 0:53–1:29 | Rời POS 20 giây khi bàn phím đã đóng. Quay lại vẫn có một Cà phê sữa size M và 29.000đ. Màn che hiện hai lần. Chạm Hoàn tất lúc 1:26,4, hóa đơn hiện lúc 1:28. Lịch sử có một đơn #9, nhận 29.000đ, thừa 0đ. |

**B8 · Cùng một đơn #9 ở hai hướng cầm máy**

Video 3, **2:40** — Khi cầm ngang, phần tổng tiền che gần hết vùng chi tiết. Không đọc được giờ và món.

![B8 Cầm ngang, phần chi tiết đơn số 9 chỉ còn một khe hẹp](images/trang-05_hinh-01.jpeg)

Video 3, **2:48** — Khi xoay dọc, có thể đọc được giờ thanh toán 20:07 và một Cà phê sữa size M.

![B8 Cầm dọc, thấy giờ thanh toán và danh sách món của đơn số 9](images/trang-05_hinh-03.jpeg)

<details>
<summary>Xem 4 ảnh iPhone · Nhập tiền, kiểm tra tiền thừa và xem trước khi in (B3–B5, B7)</summary>

**B3 · Video 1, 1:12** — Bàn phím che ô Tiền khách đưa và hàng gợi ý.

![B3 Chỉ còn nút Hoàn tất và Quay lại ngay trên bàn phím](images/trang-05_hinh-06.jpeg)

**B4 · Video 2, 1:19** — Khách đưa 89.000đ cho đơn 90.000đ. Nút vẫn xanh đậm.

![B4 Ô tiền báo thiếu nhưng nút Hoàn tất vẫn có màu xanh](images/trang-05_hinh-04.jpeg)

**B5 · Video 2, 1:30** — Chọn 500k cho đơn 90.000đ, thừa 410.000đ.

![B5 Số tiền trả lại khớp với mức 500k đã chọn](images/trang-05_hinh-08.jpeg)

**B7 · Video 1, 3:22 và 3:46** — Trái là đơn #3 trước khi đổi khổ. Phải là trang trắng sau khi đổi khổ.

![B7 So sánh bản xem trước một trang có hóa đơn và bản trắng](images/trang-05_hinh-05.jpeg)

</details>

<details>
<summary>Xem 2 ảnh iPhone · Chuyển ứng dụng và hóa đơn #9 (B9)</summary>

**B9 · Video 3, 0:53, 1:14 và 1:16** — Cả ba khung hình đều cho thấy máy cầm dọc. Số tiền trước và sau khi kiểm tra quyền là 29.000đ.

![B9 Ba khung hình dọc trước khi rời POS, khi kiểm tra quyền và sau khi quay lại](images/trang-05_hinh-07.jpeg)

**B9 · Video 3, 1:29** — Hóa đơn #9 hiện khi máy đã cầm ngang. Ảnh này chỉ xác nhận hướng máy lúc xem hóa đơn.

![B9 Hóa đơn mang đi số 9 lúc 20:07 trên màn hình ngang](images/trang-05_hinh-02.jpeg)

</details>

## 4. Lỗi và điểm cần xem thêm

### Lỗi đã ghi nhận

| Vị trí | Hiện tượng và ảnh hưởng |
| --- | --- |
| **B8 · Lịch sử đơn** | **Ưu tiên cao nhất.** Khi cầm ngang, người dùng không thể đối chiếu giờ và món của đơn vừa bán. Phải xoay dọc để đọc. |
| B4 · Hoàn tất | Nút vẫn xanh đậm dù thiếu tiền. [Điều kiện khóa thanh toán](https://github.com/nguyentronglinh045/pos-cafe/blob/59168f247d45af7e95e4697575e1c5facec35371/src/app/drawers/pos/PaymentDrawer.tsx#L95-L111) vẫn có hiệu lực. Lỗi nằm ở màu hiển thị. |
| B1 · Ghi chú | Video 2, 0:23–0:42 ghi nhận trang phóng to khi mở ô Ghi chú, buộc người dùng kéo ngang. [Cỡ chữ 12 px của ô nhập](https://github.com/nguyentronglinh045/pos-cafe/blob/59168f247d45af7e95e4697575e1c5facec35371/src/app/drawers/pos/orderRemake.css#L19) có thể liên quan. Chưa xác nhận nguyên nhân. |
| A9.1 và B3 · Tiền khách đưa | Trên cả hai máy, người dùng phải cuộn mới thấy số tiền đang nhập khi bàn phím mở. |
| B7 · Xem trước khi in | Đổi khổ giấy khiến bản xem trước trắng. Chưa xác định nguyên nhân hoặc thành phần gây lỗi. |
| A9.3 và B9 · Kiểm tra quyền | Một lần che là đúng thiết kế. Lần thứ hai là thừa. Màn thu tiền hiện lại khoảng 0,6–0,8 giây giữa hai lần che. Trên iPhone, hai lần bắt đầu ở 1:14,5 và 1:15,9 của video 3. |
| B8 · Tải lại trang | Video 3, 1:52–1:54 ghi nhận màn “Tạo quán mới” lóe lên khoảng 0,5 giây khi tải lại Lịch sử đơn. |
| B2 · Quay lại giỏ | Nút Quay lại và Thanh toán nằm cùng vị trí. Chạm đúp có thể mở lại màn thu tiền ngay sau khi về giỏ, như hiện tượng ở video 2 lúc 2:16. |

### Không phải lỗi ứng dụng

- **Nhập lại PIN.** Kéo xuống ở Lịch sử đơn làm trang tải lại. Yêu cầu nhập PIN sau khi tải lại là đúng. Phần bất thường là màn “Tạo quán mới” lóe lên.
- **Tiền khách đưa trở về tổng đơn.** Khi quay lại giỏ rồi mở lại màn thanh toán, [ô tiền được khởi tạo theo tổng cần thu](https://github.com/nguyentronglinh045/pos-cafe/blob/59168f247d45af7e95e4697575e1c5facec35371/src/app/drawers/pos/PaymentDrawer.tsx#L89-L93). Trường hợp đổi ứng dụng khi vẫn ở màn thu tiền cần kiểm riêng.
- **Khung Safari co lại.** Nhiều khả năng iPhone nhận cử chỉ gần mép dưới màn hình (video 1 lúc 1:43, 1:45, 3:10 và video 2 lúc 1:18). Chưa có căn cứ quy cho POS.

### Chưa đủ bằng chứng

| Nội dung | Điều còn thiếu |
| --- | --- |
| Thời điểm phóng to ở B1 | Chưa xác định video 1 phóng to trước hay sau khi mở Ghi chú. Mốc 0:23 thuộc video 2. |
| Số lần chạm trên iPhone | Chưa xác định có phải chạm hai lần. Nút Hoàn tất đổi màu lúc 2:20,2 và bắt đầu xử lý lúc 2:22,2 (video 2). Nút Đóng sáng viền lúc 3:54,3 và đóng lúc 3:55,9 (video 1). |
| Vị trí cuộn trên iPad | Cột thu tiền có vị trí khác nhau trước và sau khi kiểm tra quyền. Chưa xác định cột có tự cuộn về đầu hay không. |
| Nguồn gốc đơn #2, #6 và #8 | Chưa xác định đơn #2 (29.000đ), #6 và #8 (mỗi đơn 93.000đ) có thuộc lượt thử khác hay không. |
| Giữ tiền nhập dư khi đổi ứng dụng | Các lượt đã ghi nhận đều dùng số tiền đúng bằng tổng đơn và đã đóng bàn phím. Xem phép thử còn thiếu ở mục 5. |

## 5. Việc chưa thử

1. **B9 trên iPhone cầm ngang.** Giữ máy ngang từ trước khi rời POS đến khi quay lại. Ghi lại thông báo quyền, giỏ, số tiền và phản hồi sau lần chạm đầu.
2. **Nhập dư khi bàn phím vẫn mở.** Trên iPhone, nhập 30.000đ cho đơn 29.000đ, mở Đồng hồ rồi quay lại POS. Kiểm tra ô tiền còn 30.000đ và tiền thừa là 1.000đ. Nếu ô tiền tự về 29.000đ, dừng trước khi thanh toán và ghi nhận lỗi. Thử thêm trên iPad.
3. **A9.5 trên iPad.** Giữ lựa chọn In hóa đơn sau khi thanh toán, hoàn tất, chụp hóa đơn rồi chọn Đóng. Lọc đơn mang đi đã thanh toán và đối chiếu với Lịch sử.
4. **B8 với đơn #3.** Mở lại đơn trên iPad, đối chiếu giờ 19:21 và các món với hóa đơn ở B7.
