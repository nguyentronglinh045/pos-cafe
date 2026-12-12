Báo cáo reviewer B, vòng spec 24

Lưu nguyên văn báo cáo của subagent reviewer ngày 12/12/2026. AI điều phối chỉ thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: APPROVE.** Không có finding chặn. B-74 và B-75 đã đóng. A-83, A-84 và A-85 cũng đã sửa đúng. Phần sửa không tạo lỗ bảo mật nào. Mình ghi một finding mới không chặn là B-76: vẫn còn một khe hẹp để `setSession` gửi yêu cầu sau lúc bấm.

**Lượt bị ngắt.** Lượt review này bị ngắt giữa chừng vì giới hạn sử dụng, rồi chạy tiếp trên cùng candidate. Mình kiểm lại manifest cả khi chạy tiếp lẫn khi kết thúc.

**Manifest và môi trường.**
- Manifest `qrp-candidate-r24.sha256`, SHA của file bắt đầu bằng `ba12acbf2bf4f7e4`. Kết quả kiểm trong thư mục gốc docs, ngày 12/12/2026 (+0700):
  - 16:50:13: điều phối kiểm, khớp 56/56.
  - 16:50:25: mình kiểm khi chạy tiếp, khớp 56/56.
  - 16:55:13: mình kiểm khi kết thúc, khớp 56/56.
- Snapshot `qrp-r24` khớp 56/56.
- HEAD docs là `b4724d6`. Code đối chiếu ở `29852a5`. auth-js là bản 2.108.1, theo package-lock.
- `openspec validate add-qr-device-pairing --strict` báo hợp lệ.
- Mình không sửa file nào trong repo.

## Kiểm phần sửa

- **B-74: đóng.**
  - design.md:236 đã phân biệt storage chưa có phiên với phiên có claim rỗng. Phiên mới không đọc được claim thì luôn thêm giá trị rỗng vào W. design.md:237 so cả giá trị rỗng khi bỏ lượt.
  - Với cách này, phiên không đọc được claim mà lượt ghi vào storage trống sẽ bị gỡ. Khe mình nêu ở vòng 23 đã đóng.
  - tasks.md:48 đã thêm bước xem lại lớp bọc trước QRP-T06 nếu token không có `session_id`.
  - Một hệ quả trong trường hợp không có claim: nếu trang làm mới phiên của tab khác mà phiên đó không đọc được claim, giá trị rỗng cũng vào W. Lúc bỏ lượt, phiên của tab kia sẽ bị gỡ, trái với vế sau của R5. Hướng này an toàn hơn về bảo mật. Bước kiểm ở QRP-T01 đã chặn trường hợp này trước khi code, nên mình không ghi thành finding.
- **B-75: đóng.**
  - Những chỗ đã sửa:
    - design.md:36 (Ranh giới): `redeemCode` dừng trước `setSession` khi lớp bọc đã bỏ lượt.
    - design.md:239 (Client bước 3).
    - spec.md:103 (R5) thêm "yêu cầu nhận phiên".
    - tasks.md:120.
    - traceability.md:33.
  - Ca (f5-h) ở testplan.md:129 và 154 bác bỏ được hiện thực sai:
    - Ca này "Như (f5-f)", nên dùng cùng token mà (f5-f) cần để `setSession` đi qua `GET /auth/v1/user`. Tức là access token còn hạn.
    - Vì vậy, hiện thực vẫn gọi `setSession` sau lúc bấm sẽ gửi `GET /auth/v1/user` và trượt mong đợi "0 lời gọi".
    - Đây là dấu hiệu quan sát được duy nhất. Lớp bọc đã bỏ lệnh ghi, còn `dispose()` đã đóng kênh và xóa subscriber.
  - Mình kiểm thêm `getStoreSession` ([authRepo.ts dòng 69–77](https://github.com/nguyentronglinh045/pos-cafe/blob/29852a5/src/adapters/supabase/authRepo.ts#L69-L77)):
    - Hàm trả `null` mà không gọi RPC khi `getSession()` không có phiên.
    - Vì vậy, sau lúc bấm, luồng key ở (f5-b) và luồng mã ở (f5-f) không gửi thêm `permission_get_store_session`.
    - `signOutLocally` khi không có phiên cũng không gửi yêu cầu nào.
- **A-83:** proposal (What Changes, điểm 2 của DEC-QRP-14), UC-03 và mục Việc chờ Linh trong hồ sơ đều đã đổi sang "không cho … ghi phiên hay phát sự kiện phiên". Vế mới của DEC-QRP-14 ("phiên bị gỡ không được thu hồi trên server") khớp với design.md:392. Trong candidate không còn cụm câu dễ hiểu ngược.
- **A-84:** Hai vế mới của R5 khớp với cơ chế W, vốn so theo `session_id`:
  - Vế đầu ứng với (f5-a), (f5-f) và (f5-g).
  - Vế sau ứng với (f5-b) và (f5-d).
- **A-85:** Cách chốt mốc ở testplan.md:121 đúng.
  - Đếm sai số tin trước lúc bấm chỉ làm ca báo lỗi sai hoặc treo, không làm ca đạt sai.
  - Hiện thực phát tin sau lúc bấm sẽ bị bắt ở lần kiểm sau 100 ms.
- **Hồ sơ:**
  - Dòng Trạng thái vòng 23 ghi đúng: cả hai reviewer APPROVE, có năm ghi chú không chặn (A-83, A-84, A-85, B-74, B-75).
  - Danh sách báo cáo vòng 23 ghi đúng 54 file.
  - Cột xác nhận bảng vòng 22 khớp báo cáo vòng 23 của mình: B-71 đóng, B-72 được chấp nhận giải trình, B-73 đóng.
  - Bảng vòng 23 mô tả đúng phần sửa.
  - Dòng validate: lệnh đạt ở vòng 24. Mình không chạy lại cho các vòng trước.
  - Mục 1 của Bước tiếp theo đã cập nhật.
- **`review-r23-b.md`:** đúng nguyên văn báo cáo vòng 23 của mình. Chỉ khác dòng ghi chú của điều phối và dấu xuống dòng cuối file.

## Finding mới

**B-76 — không chặn.**
- **Vị trí:** spec.md:103 (R5); design.md:36 và 239.
- **Vấn đề:**
  - Trong auth-js 2.108.1, `setSession` chờ `this.initializePromise` rồi mới gọi `_getUser` (GoTrueClient.js 2896–2899 và 2906–2940).
  - Client tự gọi `initialize()` khi khởi tạo. `_initialize` chờ `_recoverAndRefresh`, và hàm này gọi mạng để làm mới nếu phiên đang lưu sắp hết hạn, ví dụ phiên của tab khác.
  - App cho người dùng sang màn ghép khi lần đọc phiên đầu tiên còn chờ, như (f6-c) mô tả.
  - Vì vậy có thể xảy ra chuỗi sau:
    1. Cổng trả token trước lúc bấm, khi `initialize` vẫn chưa xong.
    2. `redeemCode` kiểm cờ bỏ lượt, thấy chưa bỏ, rồi gọi `setSession`.
    3. `setSession` đứng chờ `initialize` qua nhiều task.
    4. Người dùng bấm nút.
    5. `initialize` xong thì `GET /auth/v1/user` mới được gửi, mang token của lượt đã bỏ.
  - Điều này trái với câu "MUST NOT gửi thêm … yêu cầu nhận phiên nào" của R5.
  - Không có rủi ro bảo mật: token là của chính lượt đó, lớp bọc bỏ lệnh ghi, và `dispose()` đã chặn mọi sự kiện. Khe này rất hẹp.
- **Đề xuất:**
  - Trong `redeemCode`, chờ `client.auth.initialize()` xong rồi mới kiểm cờ bỏ lượt. Lời gọi này trả lại promise đang có. Sau đó, từ `setSession` tới lúc fetch chỉ còn microtask, nên sự kiện bấm không chen vào được.
  - Hoặc ghi khe này vào design mục Rủi ro.
  - Có thể thêm một biến thể của (f5-h) để kiểm:
    1. Ghi một phiên ngoài sắp hết hạn trước khi tạo client.
    2. Fetch giả lập giữ lần làm mới của `initialize`.
    3. Cổng trả token, rồi gọi `abandonPairingAttempt()`.
    4. Cho lần làm mới trả về.
    5. Mong đợi 0 lời gọi `GET /auth/v1/user`.

Mình không ghi Store Key, token, mã ghép hay PIN thật nào trong báo cáo. File tạm chỉ nằm ngoài repo:
- `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\my-r23-b.md`
- `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\extract_r23.py`
- `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\r24.diff`
