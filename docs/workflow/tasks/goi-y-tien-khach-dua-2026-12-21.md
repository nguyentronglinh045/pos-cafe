# Gợi ý tiền khách đưa theo số phải trả — 21/12/2026

Trạng thái: [PR #142](https://github.com/nguyentronglinh045/pos-cafe/pull/142) (nhánh `claude/quick-cash-amounts-20261221`, commit `a0dc73e`) đạt CI 16/16 check, Linh duyệt merge, merge vào `main` thành `main@5e12521` ngày 21/12/2026. Bản `58f22e6` (gồm `5e12521` và PR #139) phát hành lên domain demo ngày 21/12/2026 sau khi Linh duyệt environment `Production`; chân trang ghi "Phiên bản 0.1.0 · 58f22e6", file JS chính không còn chuỗi `+20k`. Chưa thao tác màn thanh toán trên domain demo.

## Vấn đề

Hàng nút nhanh dưới ô **Tiền khách đưa** gồm **Đúng tiền**, **+20k**, **+50k**, **200k**, **500k**. Hai nút **+20k** và **+50k** cộng thêm vào số phải trả: đơn 125.000đ bấm **+50k** ra 175.000đ, không phải 50.000đ. Linh nêu vấn đề ngày 21/12/2026: thu ngân cần nhập nhanh tờ tiền khách thật sự đưa.

## Cách các phần mềm POS khác làm (tra cứu 21/12/2026)

- Toast: gợi ý các mức làm tròn lên từ tổng đơn, kèm nút đúng tiền.
- Dynamics 365 Commerce: mặc định hiện các mệnh giá lớn hơn hoặc bằng số phải trả, có thêm chế độ gợi ý mệnh giá.
- Square: nút đặt sẵn do quán cấu hình hoặc suy ra từ lịch sử đơn.
- KiotViet và Sapo: chưa kiểm được.

Linh chọn cách gợi ý theo số phải trả (21/12/2026).

## Quy tắc

Nguồn: `src/core/cashSuggestions.ts`, hàm `suggestCashAmounts(due)`.

1. Nút đầu luôn là **Đúng tiền**.
2. Sau đó tối đa 4 mức, lấy theo thứ tự: làm tròn lên bội số 10.000 kế tiếp (bỏ qua nếu số phải trả đã chẵn 10.000), rồi bội số 50.000, 100.000 và 500.000 kế tiếp lớn hơn số phải trả.
3. Còn thiếu chỗ thì thêm tờ 200.000, 500.000, rồi các bội số 500.000 kế tiếp.
4. Mọi mức đều lớn hơn số phải trả, chia hết cho 10.000, không trùng, xếp tăng dần và không vượt 2.147.483.647.
5. Số phải trả bằng 0, âm, lẻ đồng (không nguyên) hoặc vượt giới hạn thì chỉ còn **Đúng tiền**.
6. Nhãn ghi theo nghìn đồng: 150.000 ghi "150k", 1.000.000 ghi "1.000k".

Gợi ý tính lại theo số phải trả của lần thanh toán này, nên khi bỏ chọn món để trả một phần thì các nút đổi theo. Màn tại bàn và màn mang đi dùng chung hàm này.

| Số phải trả | Các nút |
|---|---|
| 35.000 | Đúng tiền · 40k · 50k · 100k · 500k |
| 72.000 | Đúng tiền · 80k · 100k · 200k · 500k |
| 93.000 | Đúng tiền · 100k · 200k · 500k · 1.000k |
| 100.000 | Đúng tiền · 150k · 200k · 500k · 1.000k |
| 125.000 | Đúng tiền · 130k · 150k · 200k · 500k |
| 850.000 | Đúng tiền · 900k · 1.000k · 1.500k · 2.000k |
| 0 | Đúng tiền |

## Kiểm thử (21/12/2026, máy local, mock)

| Phép kiểm | Kết quả |
|---|---|
| `src/core/cashSuggestions.test.ts`: 17 ca theo bảng, 5 ca đầu vào ngoài phạm vi, ca sát giới hạn tiền, quét mọi số phải trả từ 1.000đ đến 2.000.000đ bước 1.000đ, 5 ca nhãn | 29/29 đạt |
| `PaymentCashierPane.test.tsx`: nút theo số phải trả 36.000, bấm 50k, số phải trả 0 | đạt |
| `instantPay.test.tsx`, ca tách đơn trên đơn 125.000đ: bỏ chọn hết chỉ còn Đúng tiền; trả 1/2 Cà phê sữa (29.000) có 30k · 50k · 100k · 500k; nút + lên 2/2 (58.000) có 60k · 100k · 200k · 500k; bấm 50k rồi thanh toán; sau khi tách, lựa chọn rỗng chỉ còn Đúng tiền; chọn phần còn lại 96.000 có 100k · 200k · 500k · 1.000k | 5/5 ca của tệp đạt |
| Toàn bộ Vitest | 1623/1653 đạt; 30 lỗi nằm ở 5 file ghép QR do máy local thiếu thư viện `jsqr` và `qrcode-generator`, không liên quan thay đổi này |
| `tests/ui-remake/b03/payment.spec.ts` (Playwright) | 42/42 đạt, gồm test mới: bỏ một món ở 568×320 thì nút đổi sang 100k · 200k · 500k · 1.000k, nhãn không tràn, bấm 1.000k điền 1.000.000 |
| Smoke Playwright mock, bốn project ngang | 83 đạt, 37 bỏ qua, 0 lỗi |
| Trình duyệt, đơn B02 125.000đ ở 1280×800 và 568×320 | nút hiện đúng bảng, trang không cuộn ngang |

Chưa kiểm: bấm thử với giá bán thật của quán trên máy thật; ESLint không chạy được trên máy, CI của PR #142 đã chạy và đạt.

Ghi chú môi trường: ca smoke `owner-create-otp-phase1` FE-01 lỗi khi chạy smoke nhiều lượt liên tiếp trên cùng một dev server, vì mock gửi mã giới hạn mỗi IP 10 lần gửi trong 60 phút (`src/adapters/mock/ownerOtpServer.ts`). Khởi động lại server rồi chạy một lượt thì đạt.

## Tài liệu sửa sau khi phát hành

- `docs/demo-runbook.md` bước 9.2 đổi sang nút gợi ý theo số phải trả (21/12/2026).
- Biên bản chạy tay và báo cáo tuần 4–5 ghi **+20k**/**+50k** là kết quả lúc đó, giữ nguyên.
