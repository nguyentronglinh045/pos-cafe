Báo cáo reviewer B, vòng spec 25

Lưu nguyên văn báo cáo của subagent reviewer ngày 12/12/2026. AI điều phối chỉ thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: CHANGES_REQUESTED.** Có hai finding chặn là B-77 và B-78; ba ghi chú còn lại không chặn.
- Cách sửa B-76 trong design đúng với auth-js 2.108.1.
- Ca (f5-i) chưa chắc bác bỏ được hiện thực kiểm cờ bỏ lượt trước khi chờ `initialize()`, nên chặn (B-77).
- Design ghi Linh xác nhận cả một giới hạn nằm ngoài năm điểm, nên chặn (B-78).
- B-79, B-80 và B-81 không chặn.

**Manifest và môi trường.**
- Manifest `qrp-candidate-r25.sha256`, SHA của file bắt đầu bằng `b5a032b062e9204f`. Khớp 56/56 file lúc 17:33:48 và 17:40:30 ngày 12/12/2026 (+0700).
- Snapshot `qrp-r25` khớp 56/56.
- HEAD docs là `831f5c4`. Phần sửa vòng 25 là `git diff HEAD`, trên 7 file.
- Ở `831f5c4`, các file trong manifest chỉ khác snapshot `qrp-r24` ở hồ sơ task.
- Code đối chiếu ở `29852a5`, worktree sạch, auth-js 2.108.1 theo package-lock.
- `openspec validate add-qr-device-pairing --strict` báo hợp lệ.
- Mình không sửa file nào trong repo.

## B-76: thiết kế đóng, ca kiểm chưa đạt

**Cách sửa đúng với auth-js 2.108.1.**
- `client.ts` không cấu hình `lock` hay `throwOnError`, và `detectSessionInUrl` là `false`.
- Đường đi từ bước kiểm tới lúc gửi yêu cầu chỉ qua microtask:
  - `setSession` chờ `initializePromise` lúc này đã xong, rồi gọi thẳng `_setSession`.
  - `_setSession` gọi `_getUser(jwt)`, rồi `_request`, rồi `_handleRequest` và `fetcher`.
  - Hai lớp fetch của app (`client.ts` dòng 42–47 và `createPermissionContractFetch`) đều đồng bộ.
- Vì vậy, sau khi `redeemCode` chờ `initialize()` xong, lần bấm không chen vào giữa bước kiểm và lúc gửi `GET /auth/v1/user` được.
- **Khi `initialize()` lỗi:**
  - `_initialize` bắt mọi lỗi và trả `{ error }` qua `_returnResult`. Hàm này chỉ ném lỗi khi `throwOnError` bật, mà app không bật.
  - `_recoverAndRefresh` cũng tự bắt mọi lỗi.
  - Vì vậy `initialize()` luôn trả về mà không ném lỗi. Chờ promise là đủ, và `setSession` sau đó không phải chờ thêm qua task nào.
- **Khi bước khôi phục làm mới phiên rồi bị commit guard bỏ:**
  - `_callRefreshToken` trả `AuthRefreshDiscardedError`.
  - `_recoverAndRefresh` chỉ ghi log, không gọi `_removeSession`.
  - `initialize()` vẫn trả `{ error: null }`, rồi `redeemCode` thấy lượt đã bỏ và dừng.
- Spec R5 (spec.md:103), design (dòng 36 và 239), tasks T06 và traceability đều khớp với nhau.

**(f5-i) và mong đợi chung (f5): không mâu thuẫn.** Với hiện thực đúng, mọi mong đợi đều đạt:
- Trước lúc bấm, `initialize()` còn chờ lần làm mới đang bị giữ, nên chưa có tin nào trên kênh. Mốc đếm là 0.
- Subscriber đăng ký trong lúc `initialize()` còn chờ. `_emitInitialSession` tra subscriber trong `stateChangeEmitters` sau khi `initialize()` xong. Lúc đó `dispose()` đã xóa danh sách này, nên subscriber không được gọi.
- Lần làm mới bị commit guard bỏ, nên P giữ nguyên.
- Không có yêu cầu mạng nào sau lúc bấm.

Riêng phần ca kiểm có lỗ, ghi ở B-77.

## A-86, A-87

- **A-86:** Phần thiết lập mới đúng với auth-js. Khi storage có phiên hợp lệ chưa hết hạn, `_recoverAndRefresh` phát `SIGNED_IN`. Chờ `initialize()` xong rồi mới ghi phiên ngoài thì tránh được tin này. Các ca (f5-a) tới (f5-h) không bị ảnh hưởng.
- **A-87:** Đã sửa design.md:392 và điểm 2 của DEC-QRP-14. Câu ở design còn liệt kê thiếu, xem B-80.

## Phần ghi xác nhận năm điểm

- Không chỗ nào ghi Linh đã duyệt bộ spec:
  - Dòng trạng thái của proposal vẫn là "đặc tả chờ duyệt".
  - tasks QRP-T00 ghi "chờ Linh duyệt bộ spec".
  - Câu hỏi phải chốt và Bước tiếp theo mục 2 đều để việc duyệt cho Linh.
- Nội dung xác nhận ghi đúng "Đồng ý cả 5" ở lượt 9.
- Các chỗ dẫn về điểm 1 (DEC-QRP-10, 11.7), điểm 2 (What Changes, design mục Client) và điểm 5 (DEC-QRP-13) đều khớp nội dung của từng điểm.
- Ngoại lệ là B-78.
- Mình không đối chiếu được nguyên văn lượt 9. Điều phối nên kiểm hai việc:
  - Phần AI giải thích cho Linh có dùng bản điểm 2 đã sửa theo A-87 không. Bản này nói phiên của lượt bị bỏ không được thu hồi, dù đã ghi vào trình duyệt hay chưa.
  - Câu lý do của Linh được ghi ở B-81.

`review-r24-b.md` ở `831f5c4` đúng nguyên văn báo cáo vòng 24 của mình. Chỉ khác dòng ghi chú của điều phối và dấu xuống dòng cuối file.

## Finding mới

**B-77 — chặn.**
- **Vị trí:** testplan.md:130, 156; design.md:239.
- **Vấn đề 1:** Thứ tự các bước trong (f5-i) chưa đủ chặt để bắt hiện thực sai.
  - Ca ghi: "cổng giả trả cặp token ngay. Gọi `abandonPairingAttempt()`". Nhưng ca không có bước chờ `redeemCode` đọc xong phản hồi của cổng trước khi bấm. Các ca khác có bước giữ để ghim thứ tự này; (f5-i) thì không, và `redeemCode` cũng không thể `await` vì đang chờ `initialize()`.
  - Nếu test gọi `abandonPairingAttempt()` ngay sau khi gọi `redeemCode`, hiện thực kiểm cờ trước khi chờ `initialize()` cũng thấy lượt đã bỏ và dừng. Ca vẫn đạt, nên không bác bỏ được hiện thực sai.
  - Ca cũng chưa chốt access token của cổng còn hạn. Nếu token đã hết hạn, `_setSession` gửi `POST /token?grant_type=refresh_token` thay cho `GET /auth/v1/user`. Khi đó hiện thực sai vẫn đạt "0 lời gọi `GET /auth/v1/user`".
- **Vấn đề 2:** Câu "TC-QRP-07 (f5-i) giữ điều này khi nâng phiên bản thư viện" ở design.md:239 không đúng.
  - Trong (f5-i), lần bấm xảy ra khi `redeemCode` đang chờ `initialize()`, tức là trước bước kiểm. Vì vậy ca này không phát hiện được nếu một bản auth-js sau thêm bước chờ qua task giữa `setSession` và lúc gửi yêu cầu, ví dụ một `lock` mặc định.
- **Đề xuất:**
  - Trong (f5-i), sau khi fetch giả lập của cổng trả về, test chờ một macrotask (ví dụ `setTimeout(0)`) rồi mới gọi `abandonPairingAttempt()`.
  - Ghi rõ access token của cổng có `exp` sau giờ của đồng hồ giả ít nhất 1 giờ, như TC-12 (n).
  - Đổi mong đợi thành: sau lúc bấm, fetch giả lập không nhận yêu cầu nào tới `/auth/v1/` ngoài lần làm mới đang giữ.
  - Để giữ tính chất "chỉ còn microtask", thêm vào (f5-f) một bước:
    1. Test bọc `client.auth.setSession` bằng spy.
    2. Ngay khi spy được gọi, test đặt một `setTimeout(0)`.
    3. Khi callback chạy, fetch giả lập phải đã nhận `GET /auth/v1/user`.
  - Nếu không thêm bước này, sửa câu ở design.md:239 để không nói (f5-i) giữ tính chất đó.

**B-78 — chặn.**
- **Vị trí:** design.md:389, câu cuối mục "Nhiều tab cùng ghép".
- **Vấn đề:**
  - Câu "Change này chấp nhận các giới hạn này; AI đề xuất, Linh xác nhận ngày 12/12/2026 (điểm 2 cuối DEC-QRP-14)" áp cho mọi giới hạn trong mục. Trong số đó có giới hạn khi hai tab ghép hai quán cùng lúc:
    - một tab báo lỗi dù key hoặc mã đúng, và tab kia mất phiên;
    - tab ghép sau thắng.
  - Điểm 2 (proposal.md:297) chỉ nói về việc bỏ lượt và ảnh hưởng của nó tới tab khác. Điểm này không nói về hai lượt ghép đồng thời.
  - Ở `b4724d6`, câu này chỉ là "Change này chấp nhận giới hạn này.", không gắn với Linh.
  - Như vậy, bản ghi đang nói Linh xác nhận một điều nằm ngoài năm điểm.
- **Đề xuất:** Tách câu:
  - Các giới hạn của việc bỏ lượt ghi là Linh xác nhận theo điểm 2.
  - Giới hạn khi hai tab ghép đồng thời giữ như trước vòng 21, tức là change chấp nhận theo đề xuất của AI.
  - Nếu lượt 9 thật sự có giải thích giới hạn ghép đồng thời, thì ghi vào điểm 2 của DEC-QRP-14 trước, rồi mới dẫn về đó.

**B-79 — không chặn.**
- **Vị trí:** design.md:238.
- **Vấn đề:**
  - Câu "`dispose()` dừng tự làm mới phiên" chỉ đúng khi `initialize()` đã xong.
  - Nếu bấm lúc `initialize()` còn chờ, như ở (f5-i), thì khối `finally` của `_initialize` gọi `_handleVisibilityChange()` sau `dispose()`. Hàm này gắn lại listener `visibilitychange` và chạy lại `_startAutoRefresh`.
  - Việc này vô hại: lớp bọc trả `null`, nên tick tự làm mới và `_recoverAndRefresh` không thấy phiên, không gửi yêu cầu và không phát sự kiện. Trang cũng tải lại ngay sau đó.
- **Đề xuất:** Thêm một câu nêu trường hợp này và lý do nó vô hại.

**B-80 — không chặn.**
- **Vị trí:** design.md:392.
- **Vấn đề:** Câu "dù phiên đó đã được ghi vào trình duyệt rồi bị gỡ, hay app nhận cặp token sau lúc bấm và không dùng" bỏ sót hai trường hợp:
  - cặp token về trước lúc bấm nhưng chưa được dùng, tức trường hợp B-76 và (f5-i);
  - phiên của lượt bằng key về sau lúc bấm, khi lớp bọc đã bỏ lệnh ghi.
- **Đề xuất:** Dùng cách nói chung như điểm 2 của DEC-QRP-14: "đã ghi vào trình duyệt hay chưa".

**B-81 — không chặn.**
- **Vị trí:** hồ sơ dòng 99 và câu dẫn của mục "Ghi chú vòng 24".
- **Vấn đề:** Hai chỗ ghi lý do của Linh khác nhau. Dòng 99 viết "spec là đầu vào và ràng buộc kết quả của code", còn câu dẫn viết "spec là đầu vào của code".
- **Đề xuất:** Đối chiếu với lời Linh và dùng một cách ghi. Không thêm vế mà Linh không nói.

Mình không ghi Store Key, token, mã ghép hay PIN thật nào trong báo cáo. File tạm chỉ nằm ngoài repo:
- `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\my-r24-b.md`
- `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\extract_r24.py`
