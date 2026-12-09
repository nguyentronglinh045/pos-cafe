Báo cáo reviewer B, vòng spec 15

Lưu nguyên văn báo cáo của subagent reviewer ngày 09/12/2026. AI điều phối chỉ thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: CHANGES_REQUESTED.** B-55 đã đóng: tải lại trang dừng hẳn lượt ghép phía trình duyệt, nên cả 5 điểm của B-55 không còn chỗ xảy ra. Còn một finding chặn mới, B-56: TC-07 (f4) chưa bác bỏ được bản hiện thực không ẩn nút khi lượt kết thúc. Thêm một ghi chú không chặn, B-57.

Mình chỉ đọc, không sửa file nào trong hai repo. Để đối chiếu báo cáo vòng 14 nguyên văn, mình ghi một file tạm ngoài repo: `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\my-r14-b.md`.

**Kiểm hash**
- Lúc bắt đầu (09/12/2026 07:43:52 +0700): `sha256sum -c` trên manifest r15 cho 37/37 OK. Bản chụp `qrp-r15` cũng 37/37 OK. SHA của file manifest bắt đầu bằng `2eaa049fb69b869a`. Repo docs ở HEAD `ada0307`, nhánh `docs-qr-device-pairing-20261206`.
- Lúc kết thúc (09/12/2026 07:46:11 +0700): vẫn 37/37 OK.
- `openspec validate add-qr-device-pairing --strict` trả "Change 'add-qr-device-pairing' is valid".
- `review-r14-b.md` khớp nguyên văn báo cáo vòng 14 của mình, chỉ khác dòng ghi chú của điều phối. Ngày trong dòng ghi chú của `review-r13-b.md` đã được sửa thành 09/12/2026.

## B-55

| Điểm của B-55 | Trạng thái | Căn cứ |
|---|---|---|
| 1. Câu "một lượt mỗi tab" mâu thuẫn | Đóng | spec.md:101 giữ "Mỗi tab SHALL chỉ có một lượt ghép"; không còn lối bỏ lượt mà trang vẫn chạy. |
| 2. Lượt cũ đè trạng thái lượt mới | Đóng | Tải lại trang xóa toàn bộ trạng thái trong bộ nhớ; `useAppStore` khởi tạo lại `screen: "landing"` (useAppStore.ts:61). |
| 3. Lượt đã bỏ mở thêm bước mạng mới | Đóng | Mã JS dừng khi trang tải lại, nên không còn tự chạy lại `verifyOtp`, không gửi POST mới, và lượt ảnh đang chờ `import()` không đi tiếp. Lượt ghép không dùng `keepalive`. |
| 4. Đăng xuất một phiên đang dùng | Đóng | Không còn bước dọn dẹp chạy nền. Phiên đã được `verifyOtp`/`signInWithPassword` ghi trước lúc tải lại vẫn ở lại, như design.md:342 nêu. auth-js 2.108.1 mặc định không dùng lock (GoTrueClient.js:126, 174), và ghi phiên bằng một lần `setItem`, nên tải lại giữa chừng không để lại khóa treo hay phiên ghi dở. Trang mới đọc phiên ở màn chào rồi đi theo App.tsx:65. |
| 5. `WRITE_PROTOCOL_UNSUPPORTED` về muộn | Đóng | Sau khi tải lại không còn kết quả muộn, nên `MutationCache.onError` (AppProviders.tsx:30) không bị gọi. Trước khi bấm, lỗi này vẫn đi đường thường. |

**Các điểm mình kiểm thêm khi xét B-55**
- **Token sau khi tải lại:** link mã đã bị `history.replaceState` xóa khỏi địa chỉ ngay khi đọc (design.md:175, spec.md:86), nên trang tải lại không mang token.
- **Lối ra khi lượt treo:** dùng `window.location.reload()` giống `CompatibilityUpdateGate` (App.tsx:25–30).
- **Bỏ qua bước kiểm số quán khi phiên đã ghi:** phiên đó là của quán có key hoặc mã người dùng đã nhập; với Store Key, email suy ra từ số quán trong key (authRepo.ts:22–26). Không lộ dữ liệu sang quán khác.

**Nhận xét A-66, A-67, A-68 trong phạm vi của B**
- **A-66:** đóng. Tải lại trang dừng cả bước tải `jsqr` lẫn bước giải mã. TC-07 (f4-c) dùng `page.route` để giữ request tải chunk `jsqr`.
- **A-67:** đóng. Không còn cách quay lại màn ghép trong khi lượt cũ chạy. Thành công trước lúc tải lại thì trang mới vào màn nhập PIN theo App.tsx:65; ngoại lệ ghi ở B-57.
- **A-68:** đóng. Không còn kết quả muộn sau khi tải lại.

## Finding mới

### B-56 — TC-07 (f4) không bác bỏ được bản hiện thực không ẩn nút "Tải lại ứng dụng" khi lượt kết thúc (chặn)

**Vị trí:** spec.md:101 (câu "Lượt kết thúc trước đó thì nút SHALL ẩn"), design.md:206, testplan.md:119 và 129 (TC-07 (f4-d)).

**Tình huống**
1. Ca duy nhất kiểm việc ẩn nút là (f4-d): lượt thành công lúc 31 giây. Lượt thành công thì màn ghép chuyển sang màn nhập PIN và unmount, như StorePairingScreen.tsx:41–44. Vậy một bản hiện thực không bao giờ ẩn nút vẫn đạt (f4-d).
2. Trường hợp cần ẩn nút thật sự là lượt lỗi sau mốc 30 giây, vì màn ghép vẫn mở. Với bản hiện thực sai, màn hiện câu lỗi, câu "Mạng đang chậm…" và nút tải lại cùng lúc. Không ca nào kiểm trường hợp này.
3. Liên quan: kỳ vọng "Bấm nút thì trang tải lại" của (f4-a)…(f4-c) chưa nói cách xác nhận. Ở (f4-a), mock không bao giờ trả về, nên một bản chỉ đổi màn về `landing` và xóa trạng thái lượt (không tải lại trang) vẫn khớp mọi kỳ vọng còn lại: địa chỉ không có `#`, màn chào hiện, không có "Đã ghép thiết bị", không có yêu cầu mới. Đây đúng là kiểu "bỏ lượt mà trang vẫn chạy" mà B-55 vừa loại. Bản dùng `history.back` thì bị bắt, vì trang rời khỏi app.

**Đề xuất sửa**
1. Thêm (f4-e): như (f4-a), nhưng mock trả `PAIRING_UNAVAILABLE` lúc 31 giây. Kỳ vọng lúc 31 giây:
   - `pairing-reload-button` không còn;
   - `pairing-status` không còn câu "Mạng đang chậm…" mà hiện câu lỗi của `PAIRING_UNAVAILABLE`;
   - "Quay lại", ô Store Key, "Ghép thiết bị" và `pairing-import-button` bật lại.
2. Ở (f4-a)…(f4-c), xác nhận việc tải lại bằng cơ chế cụ thể. Ví dụ: đặt một biến đánh dấu trên `window` trước khi bấm, rồi chờ sự kiện `load` và kiểm biến đó đã mất. Đồng thời cho mock của (f4-a) trả thành công lúc 40 giây, và kiểm lúc 41 giây trang vẫn ở màn chào. Bản không tải lại trang sẽ trượt cả hai kỳ vọng này.

### B-57 — UC-03 nói trang mới luôn vào màn nhập PIN nếu phiên đã được ghi (không chặn)

**Vị trí:** usecases.md:136.

**Tình huống:** câu "Nếu phiên đã được ghi trước lúc tải lại thì trang mới vào màn nhập PIN" không đúng trong ba trường hợp:
- tab còn lượt tạo quán dở dang trong sessionStorage: effect ở App.tsx:56–58 mở lại màn tạo quán;
- quán đang tạm ngưng: hiện màn tạm ngưng (App.tsx:84–97);
- bước kiểm hợp đồng lỗi: hiện màn yêu cầu cập nhật (App.tsx:75–77).

Không trường hợp nào kẹt. design.md:342 đã viết đúng là "đi theo điều hướng hiện có".

**Đề xuất:** sửa câu ở UC-03 cho giống design: "trang mới đi theo điều hướng hiện có, thường là màn nhập PIN".

## Đã kiểm, không có finding

- **Bấm nút đúng lúc lượt kết thúc:**
  - Nếu phiên đã ghi, trang mới vào quán.
  - Nếu lượt lỗi, trang mới về màn chào và mất câu lỗi. Không có hại.
- **POST đã tới server trước khi tải lại:** vẫn bị tính vào giới hạn 30 yêu cầu trong 10 phút, đúng như design.md:342. Quét lại mã còn hạn vẫn ghép được. Một lượt `verifyOtp` mà server đã xử lý nhưng client chưa kịp nhận chỉ để lại một phiên Auth không ai dùng.
- **Nhiều tab:** tải lại chỉ dừng lượt trong tab đó. Rủi ro nhiều tab ở design.md:340 vẫn đúng sau khi bỏ câu về lượt chạy nền.
- **Việc chờ Linh ở tasks.md:18** đã nêu đúng hai lựa chọn. Lựa chọn giữ "Quay lại" bấm được thì kèm yêu cầu bổ sung quy tắc cho lượt chạy nền trước khi code.
