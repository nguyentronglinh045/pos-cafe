Báo cáo reviewer A, vòng spec 14

Lưu nguyên văn báo cáo của subagent reviewer ngày 09/12/2026. AI điều phối chỉ thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: APPROVE**

- A-64 và A-65 đã đóng.
- Trong phạm vi của tôi, B-50 đến B-54 đều có phần sửa khớp giữa các artifact. Mốc 30 giây mới (B-51) đã được ghi là lựa chọn của AI và đưa vào việc chờ Linh.
- Rà mốc 30 giây, tôi thấy ba trường hợp biên chưa được nói rõ: A-66, A-67, A-68. Cả ba đều không chặn.

## Candidate và các phép kiểm

- **Manifest `qrp-candidate-r14.sha256`:** chạy `sha256sum -c` từ gốc repo docs.
  - Lúc bắt đầu, 09/12/2026 07:35:37: 35/35 OK.
  - Lúc kết thúc, 09/12/2026 07:37:32: vẫn 35/35 OK, không có dòng lỗi.
  - Bản chụp `qrp-r14` cũng 35/35 OK.
  - SHA-256 của file manifest là `a01b7223…9d13`.
- **Repo docs:** nhánh `docs-qr-device-pairing-20261206`, HEAD `ada0307`, phần sửa chưa commit.
- **Diff:** đọc toàn bộ `git diff --no-index qrp-r13 qrp-r14` (9 file, gồm hai báo cáo vòng 13 mới).
- **`npx --no-install openspec validate add-qr-device-pairing --strict`:** "Change 'add-qr-device-pairing' is valid".
- **`trace_check.py`:** chạy trong scratchpad, kết quả `OK`.
- **Bản lưu báo cáo vòng 13 của tôi:** `review-r13-a.md` khớp nguyên văn với bản tôi gửi. Chỉ khác dòng ghi chú của điều phối ở dòng 3–4 và ký tự xuống dòng cuối file.
  - Ghi chú nhỏ: dòng ghi chú ghi "ngày 08/12/2026", trong khi lượt đó chạy tiếp và kết thúc ngày 09/12/2026. Không ảnh hưởng nội dung.
- **Code đối chiếu tại `29852a5`:**
  - StorePairingScreen.tsx dòng 32–58: luồng key truyền `onSuccess` trong `mutate`; "Quay lại" chỉ tắt khi `rePairingStore`.
  - AppProviders.tsx dòng 30: `MutationCache` gọi `requireCompatibilityUpdate` cho mọi mutation lỗi.
  - ownershipTransferPort.ts dòng 84–102.

## Bảng đóng/mở A-64, A-65

| Finding | Trạng thái | Căn cứ |
|---|---|---|
| A-64 (chặn) | Đóng | Design dòng 34 nay đặt hạn 20 giây cho cả lời gọi `issueCode`: `AbortController`, `setTimeout` và `Promise.race` như `createEmailChangePort`, kết quả về muộn bị bỏ. Spec R2 (dòng 42) ghi rõ "tính cả bước lấy và làm mới phiên đăng nhập trước khi gửi". Câu ở design dòng 229 đổi thành "luôn có kết quả, thành công hoặc lỗi", và giới hạn ở trường hợp tab hiển thị suốt, nên vẫn đúng khi trình duyệt hãm bộ đếm giờ của tab bị ẩn. TC-18 (f) có ba biến thể: fetch treo, `getSession` treo, và `getSession` trả về sau 25 giây; ca này kiểm cả mốc 19 999 ms và 20 000 ms. Một bản hiện thực chỉ gắn signal vào fetch sẽ trượt (f-b). |
| A-65 | Đóng | Đóng panel thì hủy lời gọi qua signal truyền vào `issueCode`; luật trở thành "một lời gọi chưa bị hủy tại một thời điểm"; mở lại thì dùng lời gọi mới. Thay đổi có ở spec dòng 42, design dòng 34 và 228–231, UC-01 dòng 31 và 34, T06, T09. TC-18 (g') mở lại lúc T0+6 khi lời gọi cũ còn treo tới T0+8, nên bắt được cả bản gửi chồng lẫn bản dùng lại lời gọi cũ. Port mock cũng hủy lời gọi theo signal. |

## Nhận xét về B-50 đến B-54 trong phạm vi của tôi

- **B-50:** cùng nội dung với A-64, đã đóng như trên.
- **B-51:**
  - Câu rủi ro ở design dòng 341 nay đúng với code: luồng key hiện có để "Quay lại" bấm được suốt lúc chờ (StorePairingScreen.tsx dòng 51 và 58).
  - Mốc 30 giây có mặt nhất quán ở spec R5 (dòng 101), kịch bản mới (dòng 117–119), UC-03 dòng 136, design dòng 206, T07, TC-07 (f4) và traceability R5.
  - Mốc này được ghi là lựa chọn của AI ở design dòng 206 và đã vào QRP-T00 (tasks.md dòng 18), "Việc chờ Linh" và bước 2 của "Bước tiếp theo". Cách ghi người chọn và căn cứ đúng quy tắc ghi quyết định.
  - Tôi tính lại TC-07 (f4): lúc 29,999 giây nút còn tắt; lúc 30 giây nút bật; lượt thành công lúc 40 giây thì không có "Đã ghép thiết bị" và app từ màn chào sang màn nhập PIN theo App.tsx dòng 65. Mong đợi đúng.
  - Các trường hợp biên của mốc này ghi ở A-66 đến A-68.
- **B-52:** đóng. Design dòng 224 nay ghi "tối đa hai mã được panel hiện hoặc vừa thay", và nói rõ mã của lời gọi bị hủy vẫn còn hiệu lực nhưng không ai thấy token.
- **B-53:** gộp với A-65, đã đóng.
- **B-54:** đóng.
  - Cả hai hạn 20 giây nay dùng `AbortController` và `setTimeout` (design dòng 34, T06).
  - TC-12 (i) và TC-18 (f) kiểm mốc 19 999 ms và 20 000 ms.
  - Câu "theo cách truyền signal của ownerRecoveryPort.ts dòng 18–21" nay chỉ nói về cách truyền signal, nên đúng với code.

**Phạm vi thay đổi:** ngoài mốc 30 giây không có thay đổi hành vi nào khác. Mốc 30 giây có làm đổi luồng nhập Store Key: "Quay lại" bị tắt 30 giây đầu thay vì bấm được suốt lượt. Thay đổi này xuất phát trực tiếp từ B-51 và đã được đưa ra cho Linh quyết ở QRP-T00.

## Finding mới

### A-66 — Bỏ lượt ghép bằng ảnh lúc đang tải bộ đọc hoặc đang giải mã: chưa rõ app có còn gửi yêu cầu đổi mã không

**Mức:** không chặn.

**Vị trí:**
- design.md dòng 205 (lượt ghép bằng ảnh bắt đầu "khi đã chọn xong file ảnh") và dòng 206 (mốc 30 giây);
- design.md dòng 254 (`import()` của `jsqr`);
- spec.md dòng 101;
- usecases.md dòng 136 và mục UC-QRP-04 (dòng 166 trở đi);
- testplan.md dòng 119 và 129.

**Trường hợp:**
- Mạng chập chờn đúng lúc người dùng chọn ảnh. Lượt ghép bắt đầu, app nạp chunk `jsqr` và lần nạp này treo.
- Ở giây 30, màn ghép hiện "Mạng đang chậm…" và người dùng bấm "Quay lại" để bỏ lượt.
- Một lúc sau mạng có lại. `import()` xong, ảnh được giải mã, và lượt cũ có thể đi tiếp sang bước POST `/api/owner-otp` rồi `verifyOtp`. Máy tự ghép ngầm sau khi người dùng đã bấm bỏ, có thể lúc họ đang ở luồng tạo quán hoặc đã quay lại màn ghép.
- Design dòng 206 chỉ nói các lời gọi đang chạy không hủy được nên chạy tiếp tới khi xong. Nó không nói lượt đã bị bỏ có được bắt đầu bước mới hay không. Câu "kể cả bước kiểm số quán và đăng xuất khi lỗi của adapter" còn dễ khiến người hiện thực hiểu là mọi bước sau đều chạy tiếp.
- Lý do chọn mốc 30 giây ("dài hơn hạn 20 giây của yêu cầu đổi mã") chỉ đúng với lượt bằng link. Với lượt bằng ảnh, ở giây 30 yêu cầu đổi mã có thể chưa bắt đầu, hoặc mới bắt đầu.
- UC-04 chưa nhắc mốc 30 giây, dù spec R5 áp mốc này cho mọi lượt ghép.

**Khuyến nghị:**
- Ghi rõ ở design dòng 206 và UC-03, UC-04: sau khi bỏ lượt, app không bắt đầu bước mới nào của lượt đó, gồm việc giải mã xong rồi gửi yêu cầu đổi mã. POST `/api/owner-otp` đang chạy thì hủy qua `AbortController` sẵn có. Chỉ các lời gọi supabase-js không nhận signal mới chạy tiếp.
- Thêm TC-13 (s): `import()` của `jsqr` treo 40 giây, bỏ lượt ở giây 30, `import()` xong ở giây 40. Mong đợi 0 yêu cầu `redeemPairingCode`.

### A-67 — Bỏ lượt rồi quay lại màn ghép: lượt cũ thành công thì máy đã ghép mà màn không báo gì

**Mức:** không chặn.

**Vị trí:**
- spec.md dòng 101 và kịch bản ở dòng 117–119;
- design.md dòng 206 và 340;
- usecases.md dòng 136;
- testplan.md dòng 119 và 129 (TC-07 (f4));
- design.md dòng 13 về App.tsx dòng 65.

**Trường hợp:**
- Ở giây 30 người dùng bấm "Quay lại" và về màn chào. Họ bấm "Đã có quán" để vào lại màn ghép, định thử bằng Store Key hoặc ảnh. Lượt cũ vẫn chạy nền.
- Lượt cũ thành công. Query phiên quán được làm mới và trả kết quả đã ghép.
- App chỉ chuyển sang màn nhập PIN khi đang ở màn chào (App.tsx dòng 65), nên người dùng vẫn đứng ở màn ghép. Theo spec, kết quả về muộn không có thông báo.
- Theo design dòng 11, nút "Nhập ảnh mã QR" chỉ bật khi query trả chưa ghép, nên nút này tự tắt mà không giải thích.
- Nếu người dùng mở thêm một link mã, bảng điều phối dòng 5 báo `PAIRING_ALREADY_PAIRED`, kèm hướng dẫn gỡ ghép. Câu đó khó hiểu vì người dùng chưa từng thấy máy được ghép.
- Lối ra vẫn có: bấm "Quay lại" thì app chuyển sang màn nhập PIN. Đây không phải luồng chết, nhưng là trạng thái khó hiểu.
- Kịch bản spec và TC-07 (f4) chỉ phủ trường hợp người dùng đứng yên ở màn chào. Mục Rủi ro ở design dòng 340 mới nêu trường hợp vào luồng tạo quán, chưa nêu trường hợp quay lại màn ghép.
- Luồng key hiện có cũng có tình trạng tương tự: `onSuccess` truyền trong `mutate` (StorePairingScreen.tsx dòng 40–44) không chạy khi màn đã unmount. Vì vậy chỉ cần ghi rõ là đủ, không bắt buộc đổi điều hướng.

**Khuyến nghị:** chọn một trong hai hướng và ghi lại.
- (a) Ghi trường hợp này vào design dòng 340 như một giới hạn đã chấp nhận, mô tả lối ra bằng "Quay lại", và thêm TC-07 (f5) để kiểm đúng trạng thái đó.
- (b) Khi query phiên quán chuyển sang đã ghép trong lúc tab đang ở màn ghép mà không có lượt nào chạy, app chuyển sang màn nhập PIN. Hướng này đổi điều hướng hiện có, nên cần Linh xác nhận.

### A-68 — Lượt đã bỏ mà về muộn với `WRITE_PROTOCOL_UNSUPPORTED` vẫn mở màn yêu cầu cập nhật

**Mức:** không chặn.

**Vị trí:**
- spec.md dòng 101: kết quả về muộn "MUST NOT hiện thông báo";
- design.md dòng 206 và dòng 296 (nhánh `WRITE_PROTOCOL_UNSUPPORTED`);
- code tại `29852a5`: AppProviders.tsx dòng 30.

**Trường hợp:**
- Người dùng bỏ lượt ghép bằng link ở giây 30. Lượt cũ vẫn chạy: `verifyOtp` xong, rồi bước kiểm hợp đồng lỗi vì mạng chập chờn. Adapter đăng xuất rồi trả `WRITE_PROTOCOL_UNSUPPORTED`.
- `MutationCache` dùng chung gọi `requireCompatibilityUpdate` cho mọi mutation lỗi (AppProviders.tsx dòng 30). Vì vậy màn yêu cầu cập nhật ("Phiên bản ứng dụng chưa tương thích…") hiện lên đè cả app, dù người dùng đã bỏ lượt và có thể đang điền form tạo quán.
- Spec cấm thông báo cho kết quả về muộn nhưng không nói gì về màn chặn toàn app này. Người hiện thực có thể chặn màn này cho lượt đã bỏ, hoặc để nó hiện, và không có ca kiểm nào phân xử.

**Khuyến nghị:**
- Ghi rõ ở design dòng 206 một trong hai cách:
  - (a) màn yêu cầu cập nhật vẫn mở cả với lượt đã bỏ, vì chốt này áp cho toàn app; nêu đây là hệ quả của giới hạn ghi ở mục Rủi ro (dòng 339);
  - (b) lượt đã bỏ không mở màn này.
- Thêm một biến thể của TC-07 (f4) cho cách đã chọn.
- Nếu chọn (a), sửa câu ở spec R5 thành "MUST NOT hiện thông báo của màn ghép", để không mâu thuẫn với màn chặn toàn app.

## Giới hạn

- Kết luận ở mức spec, trong phạm vi reviewer A: nghiệp vụ, luồng người dùng, màn hình, nhất quán giữa artifact và các nhận định về code.
- Code được đối chiếu bằng cách đọc tại `29852a5`. Tôi không chạy test, app hay trình duyệt.
- Không gọi mạng, không chạm Supabase hay staging, không sửa file nào trong repo docs hay repo code. Không chạm `trace_out.txt` ở gốc docs, `docs/workflow/tasks/README.md` hay các script `edit_r10_*.py`. File phụ chỉ nằm trong scratchpad.
- Báo cáo không chứa Store Key, token, mã ghép hay PIN thật.
