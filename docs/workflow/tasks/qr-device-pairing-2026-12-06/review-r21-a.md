Báo cáo reviewer A, vòng spec 21

Lưu nguyên văn báo cáo của subagent reviewer ngày 12/12/2026. AI điều phối chỉ thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

Lượt review này bị ngắt giữa chừng do giới hạn sử dụng, sau đó chạy tiếp trên cùng candidate. Manifest `qrp-candidate-r21.sha256` khớp 50/50 file ở cả ba lần kiểm ngày 12/12/2026: 10:14:46 (trước khi bị ngắt), 11:52:08 (khi chạy tiếp) và 11:56:54 (cuối lượt). HEAD vẫn là `b4724d6` trên nhánh `docs-qr-device-pairing-20261206`. Các sửa của vòng 21 chưa commit và gồm đúng 10 file trong diff. Tôi không ghi file nào trong repo.

**Kết luận: CHANGES_REQUESTED**, vì A-78.

## Phát hiện mới

### A-78 (chặn): design mô tả rủi ro "bước dọn gỡ phiên của tab khác" hẹp hơn thực tế, và câu chấp nhận rủi ro không ghi ai chọn

**Vị trí:**
- Chính: câu cuối mục "Nhiều tab cùng ghép" ở design.md:384.
- Liên quan: proposal.md:297, tasks.md:15, hồ sơ task dòng 99, usecases.md:139.

**Design đang ghi:** bỏ lượt ở một tab thì tab đó gỡ phiên quán đang lưu trên trình duyệt, và "nếu đúng lúc đó tab khác vừa ghép xong, phiên của tab kia cũng bị gỡ". Tiếp theo là câu "Change này chấp nhận giới hạn này."

**Thực tế:** spec R5 ghi đúng là app gỡ "phiên quán đang lưu trên máy, nếu có". Nghĩa là bước dọn gỡ mọi phiên quán trong localStorage dùng chung, bất kể tab nào ghi phiên đó và ghi lúc nào. Sau đó chuỗi xử lý ở tab kia như sau:
- auth-js 2.108.1 là bản khóa trong package-lock ở `29852a5`. Khi gỡ phiên, `_removeSession` gọi `_notifyAllSubscribers('SIGNED_OUT')` và hàm này phát sự kiện qua BroadcastChannel.
- Các tab khác nhận sự kiện này. Ở tab nhận, `localSignOuts` rỗng, nên `onStoreSessionLost` (authRepo.ts dòng 44–51) gọi listener.
- `StoreSessionLoss` (App.tsx dòng 124–138) hiện câu "Phiên ghép thiết bị đã mất hiệu lực. Hãy dùng Store Key hiện hành để ghép lại.", xóa cache query và chuyển sang màn ghép.

**Tình huống cụ thể.** Tình huống này đi theo đúng lối ra mà design.md:386 mô tả:
1. Mạng treo ở bước nhận phiên trong tab A. Người dùng bấm "Quay lại".
2. App ghi dấu `landing` rồi tải lại trang. Mạng vẫn treo nên trình duyệt hiện trang lỗi của chính nó.
3. Khi có mạng, người dùng mở tab B, ghép bằng Store Key và bắt đầu bán.
4. Một lúc sau người dùng tải lại tab A. sessionStorage của tab A vẫn còn dấu, nên bước dọn chạy và gỡ phiên mà tab B đang dùng.
5. Tab B đang bán thì bị đưa về màn ghép. Thông báo hiện ra gợi ý Store Key đã đổi, dù không ai đổi key.

Trường hợp này không phải "đúng lúc tab khác vừa ghép xong": từ lúc bấm nút tới lúc dọn có thể cách nhiều phút.

**Vì sao chặn:**
- Khi trả lời mục 6, Linh dặn "nhưng cái này cần cân nhắc kĩ hơn". Thế nhưng điểm AI số 2 (proposal.md:297, tasks.md:15, hồ sơ task dòng 99) không nói gì về ảnh hưởng tới tab khác. Linh sẽ thiếu dữ kiện khi xác nhận ở QRP-T00.
- "Change này chấp nhận giới hạn này" là quyết định của AI nhưng không ghi ai chọn.
- Ca TC-07 (f4) và (f5) cũng không có ca nào cho ảnh hưởng tới tab khác.

**Sửa đề xuất:**
1. Viết lại câu cuối design.md:384 cho đúng phạm vi:
   - bước dọn gỡ mọi phiên quán đang lưu trên trình duyệt, kể cả phiên mà tab khác đã ghép từ trước;
   - bước dọn có thể chạy muộn, ở lần tải thành công kế tiếp của tab đã bấm nút;
   - tab kia nhận `SIGNED_OUT`, hiện thông báo mất phiên ghép của luồng đổi key và về màn ghép.

   Ghi rõ đây là phần AI đề xuất, chờ Linh xác nhận ở QRP-T00.
2. Thêm ảnh hưởng này vào điểm 2 ở proposal.md:297, tasks.md:15 và hồ sơ task dòng 99.
3. Sửa "trang mới gỡ phiên đó" ở usecases.md:139 thành gỡ phiên quán đang lưu, có thể là phiên của tab khác.
4. Tùy chọn, nếu muốn thu hẹp rủi ro: lượt cũ không thể ghi phiên sau khi trang đã tải lại. Vì vậy có thể ghi mốc thời gian vào dấu, rồi chỉ gỡ phiên được cấp trong khoảng từ lúc lượt cũ bắt đầu tới lúc trang tải lại. Cách này cần phân tích thêm, ví dụ lấy mốc từ đâu và xử lý thế nào khi phiên được làm mới. Nếu chọn cách này thì thêm một ca hai tab vào TC-07.

### A-77 (không chặn): phạm vi rủi ro PIN do AI viết nhưng không có trong danh sách chờ Linh xác nhận

**Vị trí:** proposal.md:271 và 289; tasks.md:14 và 256; design.md:378; testplan.md:613.

**Đối chiếu với chat.** Câu 9 trong tin nhắn AI gửi ngày 12/12/2026 ghi phương án B là "làm QR trước, giới hạn PIN sau. Khi đó Linh phải chấp nhận rủi ro bằng văn bản (ghi ngày và phạm vi)". Linh trả lời "… chỉ cần note lại và không quên là được" và không nêu phạm vi.

**Phạm vi trong spec do AI viết.** Phạm vi ở proposal.md:271 gồm: từ QRP-T15 trên Preview, từ QRP-T16 trên domain chính, kể cả PIN chủ quán, và mọi quán trên database staging, trong đó có quán tạo trên bản demo công khai. Nội dung này đúng với hệ quả của phương án B và hợp với ý "note lại" của Linh. Nhưng cách ghi chưa rõ người viết:
- Dòng 271 không ghi phạm vi này do AI viết.
- tasks.md:256, design.md:378 và testplan.md:613 ghi thẳng là Linh chấp nhận rủi ro, riêng tasks.md:256 nêu rõ "trên domain chính".
- tasks.md:14 xếp việc này vào nhóm đã có quyết định. Bốn điểm chờ Linh không có mục nào về phạm vi rủi ro.

**Về điều kiện 2 của DEC-QRP-12:** việc bỏ điều kiện này đúng với chat, vì câu 8 có ghi "Điều kiện thứ hai phụ thuộc câu 9". Tuy vậy, dòng 8 của bảng DEC-QRP-14 (proposal.md:289) bỏ mất vế này. Người đọc sẽ thấy Linh trả lời "ok" cho ba điều kiện, rồi sau đó chỉ còn hai.

**Tình huống:** Linh xác nhận QRP-T00 theo danh sách ở tasks.md:15 và không đọc lại DEC-QRP-13. Khi đó Linh không biết phạm vi rủi ro gồm cả quán do người lạ tạo trên bản demo công khai. Câu "không quá quan trọng vào lúc này" có thể chỉ nói về giai đoạn làm code.

**Sửa đề xuất:**
- Ở proposal.md:271, ghi "AI ghi phạm vi theo phương án (b)".
- Thêm điểm thứ năm "đọc lại phạm vi rủi ro ở DEC-QRP-13" vào danh sách chờ Linh xác nhận, ở cả ba nơi: proposal.md:295, tasks.md:15 và hồ sơ task dòng 97.
- Thêm vế "điều kiện thứ hai phụ thuộc câu 9" vào cột câu hỏi ở dòng 8 của bảng DEC-QRP-14.

### A-79 (không chặn): tóm tắt mục 6 trong hồ sơ task bỏ mất vế "cần cân nhắc kĩ hơn"

**Vị trí:** hồ sơ task dòng 38.

**Vấn đề:** bản tóm tắt ghi "nếu cần thì tải lại trang tự động" như một yêu cầu đã chốt, và bỏ vế Linh dặn "nhưng cái này cần cân nhắc kĩ hơn". Bảng DEC-QRP-14 vẫn giữ đủ nguyên văn. Dù vậy, người đọc hồ sơ task dễ hiểu là Linh đã chốt cách tải lại tự động.

**Sửa đề xuất:** thêm vế này vào dòng 38, ví dụ "…; nếu cần thì tải lại trang tự động, nhưng Linh dặn cần cân nhắc kĩ hơn."

## Các phần đã kiểm và đạt

- **Ghi câu trả lời:**
  - 12 câu trích trong bảng DEC-QRP-14 khớp nguyên văn với tin nhắn của Linh, kể cả chữ "stagin".
  - Tôi đối chiếu cột câu hỏi với tin nhắn 12 câu AI gửi lúc 02:15 UTC ngày 12/12/2026, đọc từ transcript phiên chính. Ngoài điểm nêu ở A-77, các tóm tắt đúng nghĩa.
  - Bốn điểm AI cụ thể hóa được ghi là chờ Linh ở proposal, tasks T00 và hồ sơ task.
- **Câu 4 (bỏ mục 11.8):**
  - Không còn mốc 270 giây hay chỗ làm mới sớm. Các chỗ còn nhắc "11.8" hoặc "còn 30 giây" chỉ là ghi lịch sử hoặc ghi "đã bỏ".
  - R2, UC-01, quy tắc làm mới trong design, TC-03, TC-18 và traceability khớp nhau.
- **Câu 6 (giữ các nút luồng Store Key):**
  - Không còn câu báo mạng chậm, nút `pairing-reload-button`, hay chỗ tắt "Quay lại" và ô key. Các chỗ "Tải lại ứng dụng" còn lại đều thuộc màn yêu cầu cập nhật hiện có.
  - R4, R5, UC-03, UC-04, mục Client và bảng phương án trong design, TC-07 (f2)/(f4)/(f5), TC-13 (r), và T04/T06/T07 khớp nhau.
  - Các luồng chết đã xét, đều đạt:
    - Dấu bị kẹt: gỡ phiên lỗi thì app giữ dấu, query lỗi đưa về màn chào, lần đọc sau dọn lại (design Client bước 5, TC-07 f5-c).
    - Sai màn đích: dấu được đọc một lần khi nạp, màn đích theo nút đã bấm (f5-b).
    - Bước dọn gỡ phiên của lượt mới trong cùng tab: mọi chỗ ghi phiên đều đi qua ba hàm có bước dọn dùng chung, nên lượt mới chỉ đăng nhập sau khi dọn xong (f5-d).
    - Thiết bị vào màn nhập PIN sau khi bỏ lượt: chỉ xảy ra khi ghi sessionStorage lỗi, và trường hợp này đã có trong mục Rủi ro của design (dòng 386).
    - Bước dọn trong cùng tab không kích hoạt `StoreSessionLoss`, vì `signOutLocally` đăng ký lượt đăng xuất cục bộ (authRepo.ts dòng 53–67).
  - Phần ảnh hưởng tới tab khác là A-78.
- **Câu 3 (cách xác định quán đang đổi Store Key):**
  - Định nghĩa: quán có dòng `pending` trong `private.store_key_rotations`, đọc khi đang giữ khóa `for share` trên dòng quán; mọi bước chuyển của lượt đổi key giữ khóa `for update`.
  - Luồng cấp phiên: Edge tạo phiên rồi kiểm lại bằng `pairing_confirm_session`.
  - Định nghĩa và luồng này thống nhất ở proposal (DEC-QRP-10, mục 11.7), spec R1/R5/R8, design (dòng 79–83 và 105–127), UC-03, TC-09 (e1–e7, f1–f2), TC-12 (j)–(n), và tasks T03/T05/T06.
- **Câu 9 và 10 (thứ tự so với change giới hạn PIN):**
  - Thứ tự cũ, trong đó QRP-T15/T16 chờ giới hạn PIN, đã được bỏ ở tất cả các nơi:
    - proposal: DEC-QRP-03/12/13, What Changes, Impact, Phụ thuộc;
    - spec R11, mục Rủi ro trong design, traceability R11;
    - testplan: điều kiện chung và TC-29;
    - tasks T15/T16;
    - proposal của change giới hạn PIN và `docs/roadmap.md`.
  - Định nghĩa "giới hạn thử sai PIN có hiệu lực" chỉ còn ở dòng ghi lịch sử (proposal.md:274).
  - Rủi ro được chấp nhận có nêu phạm vi (proposal.md:271). Về người viết phạm vi, xem A-77.
- **Traceability:** `trace_check.py` chạy từ scratchpad báo OK. `openspec validate add-qr-device-pairing --strict` báo hợp lệ.
- **Báo cáo vòng 20:** `review-r20-a.md` khớp nguyên văn với báo cáo tôi đã gửi. Hai chỗ khác duy nhất là dòng ghi chú của điều phối ở dòng 3–4 và ký tự xuống dòng ở cuối file.

Báo cáo không chứa Store Key, token, mã ghép hay PIN thật.
