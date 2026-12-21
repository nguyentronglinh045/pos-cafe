# Đánh dấu đơn mở từ ngày trước trên panel Đơn đang mở — 21/12/2026

Trạng thái: [PR #145](https://github.com/nguyentronglinh045/pos-cafe/pull/145) (nhánh `claude/floorplan-ui-hash-1-mark-02886c`, commit `b4d9616`, tách từ `main@58f22e6`) đạt CI 16/16 check, Linh duyệt merge, merge vào `main` thành [`main@073a88a`](https://github.com/nguyentronglinh045/pos-cafe/commit/073a88a42bedf2b48c5751f9fb429ca55b0d1ba4) ngày 21/12/2026. Bản `073a88a` phát hành lên domain demo ngày 21/12/2026 sau khi Linh duyệt environment `Production` (workflow "Frontend public demo", run 50840550197, Vercel `READY`); chân trang ghi "Phiên bản 0.1.0 · 073a88a", file JS và CSS chính có chuỗi "Đơn mở từ ngày" và class `carried-over`. Chưa thao tác màn sơ đồ bàn trên domain demo.

## Vấn đề

Linh nêu ngày 21/12/2026: panel **Đơn đang mở** ở màn Sơ đồ bàn có hai đơn cùng hiện `#1` (B02 và B01), không rõ dấu này là gì.

Số trên thẻ là số bill trong ngày (`order_no`). Khi tạo đơn, RPC lấy `max(order_no) + 1` trong các đơn của cùng quán và cùng ngày kinh doanh (`business_date`, tính từ `now()` theo múi giờ của quán); database giữ ràng buộc `unique (store_id, business_date, order_no)` (xem [data model](../../data-model.md)). Số bill vì vậy đánh lại từ 1 mỗi ngày. Một đơn chưa thanh toán từ hôm trước vẫn nằm trong danh sách đơn đang mở và có thể trùng số với đơn hôm nay. Trước thay đổi này thẻ đơn không ghi ngày, và danh sách sắp theo `order_no` mà không xét ngày, nên hai đơn `#1` của hai ngày đứng cạnh nhau.

Chưa kiểm ngày của hai đơn trong ảnh của Linh trên staging; kết luận "hai ngày khác nhau" suy từ ràng buộc trên.

## Cách hiển thị đã chọn

Linh chọn sửa thẻ đơn (21/12/2026); cách hiển thị và cách sắp do AI đề xuất và triển khai trong phạm vi đó.

- Thẻ của đơn mở từ ngày trước: viền và số bill màu cảnh báo, số bill kèm ngày (`#1 · 20/12`; khác năm thì `DD/MM/YYYY`), thêm dòng "Đơn mở từ ngày DD/MM/YYYY, chưa thanh toán".
- Thẻ của đơn hôm nay giữ nguyên. Số bill có tiêu đề khi rê chuột: "Số bill #N của ngày DD/MM/YYYY".
- Trong mỗi nhóm (Tại bàn, Mang đi): ngày cũ trước, rồi số bill, rồi id. Đơn không rõ ngày xếp cùng hôm nay.

Nguồn: `src/core/openOrderDay.ts` (`describeOpenOrderDay`, `sortOpenOrders`), `src/app/shell/FloorWorkspace.tsx`, style trong `tailwind.remakeStyles.ts`.

## Giới hạn

- Dữ liệu đơn đang mở trả về cho màn sơ đồ không có `business_date`; ngày được suy từ `createdAt` theo múi giờ của quán. Ngày kinh doanh của đơn được tính lúc tạo đơn từ cùng thời điểm, nên hai giá trị khớp nhau, trừ khi quán đổi múi giờ sau khi mở đơn. PR không đổi SQL hay hợp đồng dữ liệu.
- Tên múi giờ không hợp lệ thì dùng `Asia/Saigon`, giống panel ghép thiết bị.
- Đơn có sẵn trong dữ liệu mock không có `createdAt` nên không hiện dấu đơn tồn.

## Kiểm thử (21/12/2026, máy local, mock)

| Phép kiểm | Kết quả |
|---|---|
| `src/core/openOrderDay.test.ts`: ngày theo múi giờ quán khác UTC, nhãn đơn tồn/hôm nay/khác năm, múi giờ sai, thứ tự sắp và không đổi mảng gốc | 4/4 đạt |
| `FloorWorkspace.test.tsx`, ca mới: một đơn mở cách 2 ngày và một đơn hôm nay cùng `#1`; kiểm dấu, nhãn, tiêu đề, thứ tự | đạt |
| Vitest `openOrderDay.test.ts`, `FloorWorkspace.test.tsx`, `tailwindMigration.test.ts` | 45/45 đạt |
| `tsc -b` | chỉ báo thiếu khai báo `jsqr` và `qrcode-generator` của máy local, không liên quan thay đổi này |
| Trình duyệt, app mock: tạo đơn B01 (#27) ngày 21/12/2026, giả lập đồng hồ trang tiến thêm 26 giờ | thẻ B01 hiện `#27 · 21/12`, viền cảnh báo, dòng ghi chú, đứng đầu nhóm Tại bàn; đơn mock khác không có dấu |
| Cùng màn ở 1211×908, 1280×800 và 568×320 | nhãn ghi chú một dòng, không tràn chữ, trang không cuộn ngang |

Linh xem kết quả trong trình duyệt tích hợp và nhận xét có vẻ ổn (21/12/2026).

Chưa kiểm: ESLint, toàn bộ Vitest và Playwright trên máy local; CI của PR #145 đã chạy và đạt 16/16 check. Chưa kiểm với dữ liệu staging có đơn tồn thật.
