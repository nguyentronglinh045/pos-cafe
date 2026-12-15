Báo cáo reviewer B, vòng spec 27

Lưu nguyên văn báo cáo của subagent reviewer ngày 12/12/2026. AI điều phối chỉ thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: APPROVE.** B-82, A-91 và B-83 đều đã đóng. Phần sửa không tạo mâu thuẫn mới, và mình không có finding mới.

**Manifest và môi trường.**
- Manifest `qrp-candidate-r27.sha256` có 60 file. SHA của file manifest bắt đầu bằng `402ac97fe807da17`.
- Kiểm trong thư mục gốc docs lúc 17:49:21 và 17:51:14 ngày 12/12/2026 (+0700). Cả hai lần đều khớp 60/60. Snapshot `qrp-r27` cũng khớp 60/60.
- HEAD docs vẫn là `831f5c4`.
- So với `qrp-r26`, chỉ đổi design.md, testplan.md, proposal.md và hồ sơ task, thêm `review-r26-a.md` và `review-r26-b.md`.
- Phiên bản thư viện dùng để đối chiếu:
  - auth-js 2.108.1, khớp package-lock ở `29852a5`.
  - supabase-js 2.108.1: bản cài trong `D:/Workspace/pos-cafe` là 2.112.3, nên mình đối chiếu với bản 2.108.1 ở `D:/Workspace/pos-cafe-permission-timeonly-20261022/code/node_modules`. Bản đó có `GoTrueClient.js` giống hệt từng byte.
  - `@vitest/spy` 4.1.11, khớp vitest 4.1.11 trong lock.
- `openspec validate add-qr-device-pairing --strict` báo hợp lệ.
- Mình không sửa file nào trong repo.

## Kiểm phần sửa

**B-82: đóng.** Spy ở (f5-f) nay đặt trên `client.auth.initialize` (testplan.md:127, 153). Design Client bước 3 (design.md:239) ghi lại đúng phạm vi đo mới.

Thứ tự microtask với auth-js 2.108.1 đúng như mong đợi:
- `initialize()` gốc thấy `initializePromise` đã có, nên trả về sau vài microtask.
- Trên promise p mà spy nhận, các phản ứng được gắn theo thứ tự sau:
  1. `.then` của chính spy, gắn trước khi spy trả p. Phản ứng này đặt timer T1.
  2. `.then` theo dõi kết quả của `@vitest/spy`. Thư viện này trả đúng p, không thay bằng promise khác (`@vitest/spy/dist/index.js` dòng 360–375).
  3. Phản ứng của `await` trong `redeemCode`.
- Vì vậy T1 được đặt trước khi `redeemCode` chạy tiếp.

Hiện thực đúng không bị trượt oan:
- Sau khi `redeemCode` chạy tiếp, mọi bước tới lúc gọi fetch giả lập đều chỉ qua microtask:
  1. kiểm cờ bỏ lượt;
  2. `setSession`;
  3. `await initializePromise`, lúc này đã xong;
  4. `_setSession`;
  5. `_getUser(jwt)`;
  6. `_request`;
  7. `fetcher`, qua hai lớp fetch đồng bộ của `client.ts`.
- supabase-js 2.108.1 truyền thẳng `settings.global.fetch` cho client auth và không truyền `lock`.
- Do đó `GET /auth/v1/user` đã được gửi trước khi T1 chạy.
- Phần thiết lập chung gọi `initialize()` trước khi ca cài spy. Trong auth-js, các chỗ khác chỉ chờ `initializePromise`, không gọi lại `initialize()`. Vì vậy mong đợi "spy được gọi đúng 1 lần" đạt với hiện thực đúng.

Ca này bác bỏ được ba kiểu hiện thực sai:
- **Bước chờ qua task giữa bước kiểm và `setSession`:** timer của bước chờ được đặt sau T1, nên khi T1 chạy, `GET /auth/v1/user` chưa được gửi.
- **Bước chờ qua task bên trong thư viện:** bị bắt theo cùng cách.
- **Hiện thực không gọi `initialize()`** (như bản vòng 24): spy có 0 lần gọi, nên ca trượt.

Phần đo cũng không còn bao gồm bước đọc phản hồi của cổng.

**A-91, B-82 (khóa mặc định): đóng.**
- Câu mới ở design.md:239 đúng với code: auth-js 2.108.1 đặt `this.lock = null` và chỉ gán khi `settings.lock != null` (GoTrueClient.js 123, 171).
- `DEFAULT_OPTIONS` không có `lock`, và supabase-js 2.108.1 không truyền `lock` mặc định.
- Câu nêu đúng giới hạn: jsdom không có `navigator.locks`.

**B-83: đóng.** design.md:389, DEC-QRP-12 trong proposal và hai bảng trong hồ sơ nay đều ghi "chờ Linh duyệt". Mình tìm trong candidate và chỉ còn hai chỗ không có chữ "chờ", cả hai đều không gây hiểu nhầm:
- hồ sơ dòng 102 trích nguyên cụm từ trong ghi chú B-83;
- hồ sơ dòng 160 là ghi chép cũ dạng "để Linh duyệt ở QRP-T00".

**Không có mâu thuẫn mới.**
- Spy ở (f5-f) không ảnh hưởng (f5-i) hay mong đợi chung của (f5).
- Tasks T06 và traceability vẫn khớp với design: `redeemCode` chờ `initialize()` rồi mới kiểm cờ bỏ lượt.

**Hồ sơ.**
- Dòng Trạng thái vòng 26 khớp báo cáo vòng 26 của mình: APPROVE, ghi chú không chặn B-82 và B-83.
- Cột xác nhận bảng vòng 25 ghi "A, B: đóng ở vòng 26", đúng với báo cáo đó.
- Danh sách báo cáo vòng 26 ghi 58 file; đúng.
- Bảng "Finding vòng 26", dòng validate và mục 1 của Bước tiếp theo đều đúng.

**`review-r26-b.md`:** đúng nguyên văn báo cáo vòng 26 của mình. Chỉ khác dòng ghi chú của điều phối và dấu xuống dòng cuối file.

Mình không ghi Store Key, token, mã ghép hay PIN thật nào trong báo cáo. File tạm chỉ nằm ngoài repo:
- `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\my-r26-b.md`
- `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\extract_r26.py`
