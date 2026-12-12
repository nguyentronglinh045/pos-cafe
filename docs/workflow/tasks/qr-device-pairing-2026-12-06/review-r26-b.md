Báo cáo reviewer B, vòng spec 26

Lưu nguyên văn báo cáo của subagent reviewer ngày 12/12/2026. AI điều phối chỉ khôi phục các ký tự bị mã hóa khi chuyển (`&gt;`) và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: APPROVE.** Năm mục trong bảng "Finding vòng 25" đều đã đóng, gồm B-77 và B-78 vốn chặn ở vòng trước. Mình có hai ghi chú mới, B-82 và B-83, đều không chặn.

**Manifest và môi trường.**
- Manifest `qrp-candidate-r26.sha256` có 58 file. SHA của file manifest bắt đầu bằng `562d9ccffe8cf476`.
- Kiểm trong thư mục gốc docs lúc 17:45:28 và 17:47:24 ngày 12/12/2026 (+0700), cả hai lần khớp 58/58. Snapshot `qrp-r26` cũng khớp 58/58.
- HEAD docs vẫn là `831f5c4`.
- So với `qrp-r25`, chỉ đổi design.md, testplan.md và hồ sơ task, thêm `review-r25-a.md` và `review-r25-b.md`.
- Code đối chiếu là `29852a5`, auth-js 2.108.1.
- `openspec validate add-qr-device-pairing --strict` báo hợp lệ.
- Mình không sửa file nào trong repo.

## Kiểm phần sửa

**B-77: đóng.**

*(f5-i) nay bác bỏ được hiện thực kiểm cờ bỏ lượt trước khi chờ `initialize()`* (testplan.md:130, 156):
- Ca chờ 100 ms sau khi cổng trả rồi mới bấm. Trong lúc chờ, lần làm mới vẫn bị giữ nên `initialize()` chưa xong, và `redeemCode` đã đọc xong phản hồi. Phần còn lại chỉ qua microtask.
- Với hiện thực sai, khi lần làm mới được trả, commit guard bỏ kết quả và `initialize()` xong. Lúc đó `_setSession` gửi `GET /auth/v1/user`, vì access token còn hạn ít nhất 1 giờ.
- Nếu token đã hết hạn, hiện thực sai sẽ gửi một `POST /auth/v1/token` mới. Mong đợi "không có yêu cầu nào tới `/auth/v1/` ngoài lần làm mới đang giữ" vẫn bắt được.
- Với hiện thực đúng, sau lúc bấm không có yêu cầu `/auth/v1/` nào:
  - `redeemCode` dừng ở bước kiểm.
  - Khối `finally` của `_initialize` gắn lại tự làm mới, nhưng lượt tự làm mới đọc `null` qua lớp bọc nên không gọi mạng.
  - P giữ nguyên.

*Spy ở (f5-f) bác bỏ được bước chờ qua task giữa `setSession` và fetch* (testplan.md:127, 153):
- Spy đặt `setTimeout(0)` trước khi gọi hàm gốc. Mọi timer mà thư viện đặt sau đó đều chạy sau callback này, vì timer cùng độ trễ chạy theo thứ tự đặt. Một bước chờ mạng cũng không xong trước callback.
- Vì vậy, hiện thực có bước chờ qua task sẽ chưa gửi `GET /auth/v1/user` khi callback chạy, và ca trượt.
- Hiện thực đúng không bị trượt oan. Với auth-js 2.108.1, khi `lock` là null và `initializePromise` đã xong, đường đi chỉ qua microtask: `setSession` → `_setSession` → `_getUser(jwt)` → `_request` → `fetcher`. Hai lớp fetch của app ở `client.ts` cũng đồng bộ.

*Câu ở design.md:239* nay nêu đúng phạm vi: (f5-f) kiểm tính chất microtask, (f5-i) kiểm bước chờ khởi tạo, và cả hai phải đạt lại khi nâng auth-js.

**B-78: đóng.**
- design.md:389 đã tách:
  - Các giới hạn của việc bỏ lượt, từ câu "Bỏ lượt ghép ở một tab" trở đi, gắn với điểm 2. Nội dung khớp điểm 2 ở proposal.md:297: ghi đè phiên bằng key, làm mới bị bỏ, đóng kênh.
  - Giới hạn khi hai tab ghép đồng thời trở lại là đề xuất của AI.
- Dòng tương ứng ở bảng "Ghi xác nhận năm điểm" đã sửa khớp.

**B-79: đóng.** Câu mới ở design.md:238 đúng với code:
- `_initialize` gọi `_handleVisibilityChange()` trong `finally`. Hàm này gắn lại listener và chạy `_startAutoRefresh()`.
- Tick tự làm mới đọc `null` qua lớp bọc nên không làm gì.
- Sự kiện `visibilitychange` cũng chỉ dẫn tới `_recoverAndRefresh`, hàm này đọc `null`, không gỡ phiên và không phát sự kiện.

**B-80: đóng.** design.md:392 nay nói chung "đã được ghi … hay chưa từng được ghi". Hai ví dụ đi kèm đúng với trường hợp B-76/(f5-i) và với phản hồi đăng nhập bằng key về sau lúc bấm.

**B-81: đóng.** Hai chỗ trong hồ sơ (dòng 99 và câu dẫn của "Ghi chú vòng 24") nay cùng một câu. Câu này khớp lời Linh mà điều phối trích; chỉ đổi dấu ngoặc thành dấu phẩy.

**Không có mâu thuẫn mới.**
- Bước spy của (f5-f) và bước chờ 100 ms của (f5-i) đều hợp với phần thiết lập chung của (f5), gồm chờ `initialize()` và chốt mốc đếm tin.
- Chúng cũng không trái mong đợi chung: không có yêu cầu mạng lúc bấm; subscriber không được gọi; không có lệnh ghi nào làm đổi `localStorage`.

**Hồ sơ.**
- Dòng Trạng thái vòng 25 khớp báo cáo vòng 25 của mình: CHANGES_REQUESTED, chặn ở B-77 và B-78, thiết kế B-76 đúng.
- Cột xác nhận của bảng vòng 24 cũng khớp:
  - A-86: đúng với auth-js.
  - A-87: danh sách còn hẹp, sửa theo B-80.
  - B-76: thiết kế đóng, ca kiểm sửa theo B-77.
- Danh sách báo cáo ghi vòng 25 có 56 file. Bảng "Finding vòng 25", dòng validate và mục 1 của Bước tiếp theo đều đúng.

**`review-r25-b.md`:** đúng nguyên văn báo cáo vòng 25 của mình. Chỉ khác dòng ghi chú của điều phối và dấu xuống dòng cuối file.

## Finding mới

**B-82 — không chặn.**
- **Vị trí:** testplan.md:127, 153; design.md:239.
- **Vấn đề:**
  - Spy ở (f5-f) chỉ đo từ lúc gọi `setSession`. Nếu `redeemCode` có một bước chờ qua task giữa bước kiểm và lời gọi `setSession`, design gọi đó là "gọi ngay", nhưng không ca nào bác bỏ được hiện thực như vậy.
  - Nếu port giữ sẵn tham chiếu tới `setSession` từ trước khi spy được cài, spy không bao giờ chạy và mong đợi đạt mà không kiểm gì.
  - jsdom không có `navigator.locks`. Nếu một bản auth-js sau chỉ dùng lock khi trình duyệt có `navigator.locks`, (f5-f) sẽ không thấy bước chờ đó.
- **Đề xuất:**
  - Đặt spy trên `client.auth.initialize`: spy lấy promise của hàm gốc, gắn `.then(() => setTimeout(cb, 0))`, rồi trả promise đó. Callback này được đặt trước khi `redeemCode` chạy tiếp, nên một ca đo được cả đoạn từ lúc `initialize()` xong qua bước kiểm và `setSession` tới lúc fetch.
  - Thêm mong đợi "spy được gọi đúng 1 lần".
  - Khi nâng auth-js, kiểm thêm lock mặc định, hoặc cài một `navigator.locks` giả cấp lock qua `setTimeout(0)` trong (f5).

**B-83 — không chặn.**
- **Vị trí:** design.md:389; hồ sơ, dòng "design: đoạn lý do…" của bảng "Ghi xác nhận năm điểm" và dòng A-88/B-78 của bảng "Finding vòng 25".
- **Vấn đề:** Cụm "nằm trong bộ spec Linh duyệt ở QRP-T00" không có từ chỉ thời điểm, nên có thể đọc thành Linh đã duyệt. Thực tế QRP-T00 vẫn chờ Linh duyệt.
- **Đề xuất:** Viết "nằm trong bộ spec chờ Linh duyệt ở QRP-T00".

Mình không ghi Store Key, token, mã ghép hay PIN thật nào trong báo cáo. File tạm chỉ nằm ngoài repo:
- `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\my-r25-b.md`
- `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\extract_r25.py`
