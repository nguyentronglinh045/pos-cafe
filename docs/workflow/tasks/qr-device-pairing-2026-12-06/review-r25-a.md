Báo cáo reviewer A, vòng spec 25

Lưu nguyên văn báo cáo của subagent reviewer ngày 12/12/2026. AI điều phối chỉ thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

Tôi kiểm manifest `qrp-candidate-r25.sha256` (SHA của file manifest bắt đầu bằng `b5a032b062e9204f`) ở thư mục gốc docs hai lần trong ngày 12/12/2026:
- lúc bắt đầu, 17:35:04;
- lúc kết thúc, 17:42:46.

Cả hai lần đều khớp 56/56 file. HEAD là `831f5c4` trên nhánh `docs-qr-device-pairing-20261206`. Working tree khớp từng byte với snapshot `qrp-r25`.

So với candidate vòng 24, HEAD có hai khác biệt:
- 54 file artifact trùng với snapshot `qrp-r24`. Riêng `docs/roadmap.md` chỉ khác ở ký tự xuống dòng CRLF/LF.
- Hồ sơ task tại HEAD chỉ thêm phần ghi kết quả vòng 24.

Phần sửa vòng 25 là `git diff HEAD`, gồm 7 file. Tôi không ghi file nào trong repo. Để đối chiếu lời của Linh, tôi đọc (chỉ đọc) transcript phiên chính.

**Kết luận: CHANGES_REQUESTED.** A-86 và A-87 đã đóng, và phần sửa B-76 đúng với auth-js 2.108.1. Còn một chỗ ghi quá điều Linh đã xác nhận (A-88, chặn). Ngoài ra có hai ghi chú không chặn (A-89, A-90).

## Các mục vòng 24

**A-86: đã đóng.** Phần thiết lập (f5) ở testplan.md:121 nay yêu cầu, trừ ca (f5-i), chờ `client.auth.initialize()` xong rồi mới mở kênh nghe, đăng ký subscriber và ghi phiên ngoài.
- Với storage trống, `_recoverAndRefresh` trả về mà không gọi `_notifyAllSubscribers`, nên bước khởi tạo không phát thêm tin nào trước lúc bấm.
- `onAuthStateChange` chỉ gọi callback qua `_emitInitialSession` và không phát qua BroadcastChannel, nên không ảnh hưởng mốc đếm.

**A-87: đã đóng.** Hai chỗ đã sửa:
- design.md:392 có thêm trường hợp "app nhận cặp token sau lúc bấm và không dùng".
- Điểm 2 của DEC-QRP-14 nay ghi "Phiên của lượt bị bỏ, đã ghi vào trình duyệt hay chưa, không được thu hồi trên server".

Danh sách ở design vẫn còn thiếu vài trường hợp, xem A-90.

**B-76: đúng với code.** Tôi đối chiếu `GoTrueClient.js` của auth-js 2.108.1 và `client.ts` ở `29852a5`:
- `setSession` chờ `initializePromise`. Khi không truyền `lock` thì đi thẳng vào `_setSession` (client.ts chỉ truyền `persistSession`, `autoRefreshToken` và `detectSessionInUrl`).
- `_setSession`, rồi `_getUser(jwt)`, `_request` và `_handleRequest` gọi `fetcher` mà không chờ gì ngoài promise đã xong.
- Client auth nhận thẳng `global.fetch` của client.ts, và hàm này chạy đồng bộ tới `fetch`.
- Constructor tự gọi `initialize()`. `_recoverAndRefresh` làm mới phiên đã hết hạn qua mạng.

Vì vậy, câu ở design.md:239 về khe chờ khởi tạo là đúng, và thứ tự "chờ `initialize()`, kiểm lượt đã bỏ, gọi ngay `setSession`" chặn được khe đó. Mô tả này thống nhất ở design (Ranh giới, Client bước 3), spec R5, tasks T06, traceability R5 và ca (f5-i).

Mong đợi của (f5-i) đúng với cơ chế:
- Commit guard của `_callRefreshToken` thấy bản chụp trước lúc gọi mạng là P, còn lần đọc sau trả null. Nó trả `AuthRefreshDiscardedError`, và `_recoverAndRefresh` không gọi `_removeSession`. Vì vậy P còn nguyên.
- `dispose()` đã gỡ emitter, nên `INITIAL_SESSION` không tới subscriber.
- Hiện thực sai, kiểm cờ trước khi chờ khởi tạo, sẽ gửi 1 lời gọi `GET /auth/v1/user`, nên ca này bác bỏ được hiện thực đó. Điều kiện là test chờ đúng lúc, xem A-89.

## Phần ghi xác nhận năm điểm

Đối chiếu với chat (giờ UTC, ngày 12/12/2026):
- 10:12: Linh hỏi năm điểm có cần Linh quyết định không.
- 10:15: AI giải thích từng điểm, mỗi điểm kèm "Khuyến nghị: đồng ý". Ở điểm 2, AI nêu việc tự tải lại, phiên của tab khác được giữ, lượt bằng key đã ghi đè thì tab khác mất phiên theo, và trường hợp hiếm tab khác phải ghép lại. Trường hợp phiên không ai giữ được nêu trong cùng tin, ở phần ba ghi chú.
- 10:31: Linh trả lời đúng nguyên văn "Đồng ý cả 5".

Câu "AI giải thích lại từng điểm kèm khuyến nghị đồng ý" trong hồ sơ và proposal đúng với chat.

**Nhất quán, các chỗ đã kiểm đều đúng:**
- proposal: dòng trạng thái, What Changes, đoạn mở đầu Quyết định đã chốt, DEC-QRP-10, DEC-QRP-11 (trạng thái và 11.7), DEC-QRP-13, DEC-QRP-14, Câu hỏi phải chốt;
- design: đoạn lý do ở mục Client;
- tasks QRP-T00;
- hồ sơ: mục Đặc tả, khối "Linh đã xác nhận", Việc chờ Linh, Trạng thái, Bước tiếp theo, bảng "Ghi xác nhận năm điểm".

**Không còn chỗ nào ghi năm điểm là "chờ" ngoài bảng lịch sử.** Chỗ duy nhất còn ghi "chờ" là dòng "Tổng hợp" ở hồ sơ:452, thuộc bảng lịch sử.

**Không có chỗ nào coi như Linh đã duyệt bộ spec.** Các chỗ sau vẫn ghi đặc tả đang chờ duyệt:
- proposal:3 "đặc tả chờ duyệt";
- tasks.md:10 "chờ Linh duyệt bộ spec" và dòng "Còn chờ Linh: duyệt bộ spec";
- hồ sơ: Việc chờ Linh và Bước tiếp theo mục 2;
- roadmap.md:39.

**Số lượt nhất quán.** "Lượt 9" khớp ở năm chỗ trong proposal và ở tasks T00. Hồ sơ không đánh số lượt. Câu trả lời của Linh lúc 10:12 về ba ghi chú không được đánh số. Việc này giống cách làm trước đây: yêu cầu ngày 08/12 cũng không có số lượt. Tôi không coi đây là finding.

**Kiểm thêm:**
- `openspec validate add-qr-device-pairing --strict`: valid.
- `trace_check.py` chạy từ scratchpad: OK.
- `review-r24-a.md` trong `831f5c4` khớp nguyên văn với báo cáo vòng 24 của tôi. Chỉ khác dòng ghi chú của điều phối và ký tự xuống dòng cuối file.

## Finding mới

### A-88 (chặn): design ghi Linh xác nhận cả giới hạn khi hai tab ghép cùng lúc

**Vị trí:** design.md:389, câu cuối mục "Nhiều tab cùng ghép"; hồ sơ:512.

**Câu hiện tại:** "Change này chấp nhận các giới hạn này; AI đề xuất, Linh xác nhận ngày 12/12/2026 (điểm 2 cuối DEC-QRP-14)."

**Vấn đề:** "các giới hạn này" gồm hai phần.
- Nửa đầu đoạn nói về hai tab ghép hai quán cùng lúc:
  - nếu hai lượt trùng lúc kiểm, một tab báo lỗi và tab kia mất phiên;
  - nếu không trùng, cả hai báo thành công nhưng mọi tab dùng phiên ghép sau;
  - tab ghép trước không nhận `SIGNED_OUT`.
- Nửa sau nói về ảnh hưởng của việc bỏ lượt.

Điểm 2 của DEC-QRP-14 chỉ nói về ảnh hưởng của việc bỏ lượt. Tin giải thích lúc 10:15 cũng không nhắc nửa đầu. Lịch sử của câu này:
- ở `b4724d6` (dòng 340) là "Change này chấp nhận giới hạn này", không gắn tên Linh;
- ở `831f5c4` là "AI đề xuất, chờ Linh xác nhận ở QRP-T00".

Như vậy, giới hạn do AI chấp nhận đang được ghi thành Linh đã xác nhận.

**Sửa đề xuất:** tách câu cuối thành hai vế.
- Giới hạn khi bỏ lượt (từ "Bỏ lượt ghép ở một tab…" trở đi): AI đề xuất, Linh xác nhận ngày 12/12/2026 (điểm 2 cuối DEC-QRP-14).
- Giới hạn khi hai tab ghép cùng lúc: AI đề xuất, nằm trong bộ spec Linh duyệt ở QRP-T00.

Sửa dòng tương ứng ở bảng "Ghi xác nhận năm điểm" (hồ sơ:512) theo cùng cách.

### A-89 (không chặn): ca (f5-i) thiếu điểm chờ trước lúc bấm, và design nói quá điều (f5-i) kiểm được

**Vị trí:** testplan.md:130; design.md:239.

**Vấn đề 1: ca (f5-i) thiếu điểm chờ.** Ca này ghi "cổng giả trả cặp token ngay. Gọi `abandonPairingAttempt()`…" nhưng không yêu cầu test chờ `redeemCode` đọc xong phản hồi của cổng rồi mới bấm.
- Cổng là `fetch` thường, không qua auth, nên không có lời gọi nào bị giữ để làm mốc. Hiện thực đúng (chờ `initialize()`) và hiện thực sai (gọi `setSession` đang chờ `initializePromise`) đều không gửi gì ra mạng trong lúc này.
- Nếu test gọi bỏ lượt ngay sau khi gọi `redeemCode`, hiện thực sai cũng thấy cờ bỏ lượt và dừng, nên ca vẫn đạt.

**Vấn đề 2: design nói quá.** Câu "TC-QRP-07 (f5-i) giữ điều này khi nâng phiên bản thư viện" ở design.md:239 nói quá điều ca này kiểm được.
- (f5-i) giữ được bước chờ khởi tạo.
- Ca này không kiểm được tính chất "từ bước kiểm tới lúc gửi chỉ còn microtask". Ví dụ, một bản auth-js sau thêm bước chờ khóa trong `setSession` thì (f5-i) vẫn đạt.

**Sửa đề xuất:**
- Ở (f5-i), thêm câu: sau khi cổng giả trả, test chờ 100 ms rồi mới gọi `abandonPairingAttempt()`. Lần khởi tạo vẫn bị giữ nên khoảng chờ này không đổi kết quả của hiện thực đúng.
- Ở design, đổi câu cuối thành: "(f5-i) giữ bước chờ khởi tạo; khi nâng phiên bản auth-js, đọc lại đường đi từ `setSession` tới `fetch`." Có thể ghi việc đọc lại này vào QRP-T06.

### A-90 (không chặn): "Phiên không ai giữ" liệt kê chưa đủ các phiên của lượt bị bỏ

**Vị trí:** design.md:392.

**Vấn đề:** câu "dù phiên đó đã được ghi vào trình duyệt rồi bị gỡ, hay app nhận cặp token sau lúc bấm và không dùng" bỏ sót ba trường hợp. Cả ba đều tạo phiên trên server mà không ai giữ:
- Cặp token về trước lúc bấm nhưng chưa dùng vì `redeemCode` đang chờ khởi tạo (trường hợp của B-76).
- Phản hồi của `signInWithPassword` ở lượt bằng key về sau lúc bấm, như ca (f5-b).
- Phản hồi `GET /auth/v1/user` của `setSession` về sau lúc bấm, như ca (f5-f). Khi đó `_saveSession` không ghi được.

Điểm 2 của DEC-QRP-14 đã viết chung và bao được các trường hợp này. Chỉ danh sách ở design còn hẹp.

**Sửa đề xuất:** đổi thành "dù phiên đó đã được ghi vào trình duyệt rồi bị gỡ hay chưa từng được ghi".

Báo cáo không chứa Store Key, token, mã ghép hay PIN thật.
