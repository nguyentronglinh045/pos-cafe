Báo cáo reviewer A, vòng spec 12

Lưu nguyên văn báo cáo của subagent reviewer ngày 08/12/2026. AI điều phối chỉ khôi phục các ký tự bị mã hóa khi chuyển (`&lt;`) và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: CHANGES_REQUESTED**

Cả bốn ghi chú vòng 11 của tôi (A-55 đến A-58) đã đóng. Phần sửa B-43 đúng với code ở phần ánh xạ adapter, UC-03 và TC-12. Tuy vậy, bản sửa chưa tới bảng mã lỗi của design: bảng này vẫn quy mọi lỗi đọc phiên quán sau `verifyOtp` về `PAIRING_UNAVAILABLE`, trái với mục ánh xạ adapter ngay bên dưới (A-59, chặn). Bốn finding còn lại (A-60 đến A-63) không chặn.

## Candidate và các phép kiểm

- **Manifest `qrp-candidate-r12.sha256`:** chạy `sha256sum -c` từ gốc repo docs.
  - Lúc bắt đầu, 08/12/2026 19:58:37: 31/31 OK.
  - Đo lại lúc kết thúc, 20:02:04: vẫn 31/31 OK, không có dòng lỗi.
  - Bản chụp `qrp-r12` cũng 31/31 OK.
  - SHA-256 của file manifest là `ae33a4ca…b26f`.
- **Repo docs:** nhánh `docs-qr-device-pairing-20261206`, HEAD `ada0307`. Có 9 file đang sửa và bốn file báo cáo vòng 10, 11 chưa track.
- **Diff:** đọc toàn bộ `git diff --no-index qrp-r11 qrp-r12` (9 file, gồm hai báo cáo vòng 11 mới).
- **`npx --no-install openspec validate add-qr-device-pairing --strict`:** "Change 'add-qr-device-pairing' is valid".
- **`trace_check.py`:** chạy trong scratchpad, kết quả `OK`.
- **Bản lưu báo cáo vòng 11 của tôi:** `review-r11-a.md` khớp nguyên văn với bản tôi gửi. So bằng `diff` với bản trích từ transcript, chỉ khác dòng ghi chú của điều phối ở dòng 3–4 và ký tự xuống dòng cuối file. Câu `scrollWidth <= clientWidth` trong A-55 được lưu đúng ký tự `<`.
- **Code đối chiếu tại `29852a5`:**
  - authRepo.ts dòng 15–18 (`requirePermissionContract` ném `WRITE_PROTOCOL_UNSUPPORTED` khi có `error`), dòng 53–67 và 69–90;
  - client.ts dòng 56–59;
  - App.tsx dòng 75–81;
  - compatibilityGate.ts dòng 9–14;
  - AppProviders.tsx dòng 29–35: query không đặt `networkMode`, mutation đặt `"always"`, `MutationCache` và `QueryCache` đều gọi `requireCompatibilityUpdate`;
  - useSessionFlow.ts dòng 39–51: làm mới query bằng `void invalidateQueries`.
- **Thư viện (thư mục `node_modules` của checkout chính):**
  - postgrest-js 2.108.1, `dist/index.cjs` dòng 328–338: lỗi fetch được trả trong `error`, không ném.
  - query-core 5.101.0, `queryClient.js` dòng 176: query đang `paused` trả `Promise.resolve()` khi làm mới, nên lần làm mới lúc mất mạng không giữ treo mutation.

## Bảng đóng/mở các finding vòng 11 của tôi

| Finding | Trạng thái | Căn cứ |
|---|---|---|
| A-55 | Đóng | TC-23 (d) chỉ còn kiểm nội dung chữ (testplan dòng 452, 459). TC-23 (e) mới là E2E mock trên server smoke riêng có `VITE_QR_PAIRING=1`, khung 375 × 812 đặt bằng `page.setViewportSize`, đo `scrollWidth` không lớn hơn `clientWidth`, và ghi rõ jsdom không tính bố cục. T07 có (e) và ghi smoke hiện có vẫn chạy với cờ tắt. Traceability R11 có dòng mới. Với cách đo này, nếu khung chữ vẫn ép một dòng thì ca sẽ trượt. Phần kiểm còn mở của A-48 cũng vì vậy mà đóng. |
| A-56 | Đóng phần nội dung, phần kiểm còn hở một nhánh (A-60) | Spec R2 có luật "tối đa một lời gọi" và luật "lỗi thì không tự gọi, chỉ nút Thử lại" (spec dòng 42), kèm hai kịch bản (dòng 56, 60). Design dòng 223, 226, 227 và UC-01 dòng 31–32 nói cùng một điều. TC-18 (e) phủ lời gọi treo qua giờ hết hạn. TC-18 (d) chưa phủ trường hợp tab đang hiển thị lúc mã hết hạn trong trạng thái lỗi (A-60). Luật một lời gọi kéo theo một luồng chờ không có lối ra (A-61). |
| A-57 | Đóng | Câu mới "Chưa tải được bộ đọc ảnh. Hãy kiểm tra mạng rồi tải lại trang để thử lại." có ở design bảng mã lỗi, UC-04 và TC-13 (r). Design dòng 250 ghi lý do. Grep không còn câu cũ ở đâu trong change. |
| A-58 | Đóng | Design dòng 12 nay ghi "Không sửa điều hướng…; khi bật cờ, câu phụ … ở dòng 31–32 đổi như dòng trên", khớp dòng 11 và LandingScreen.tsx dòng 31–32. |

## Nhận xét về B-43, B-44, B-45 trong phạm vi của tôi

- **B-43:**
  - Phần ánh xạ adapter (design dòng 292–295) tách đúng hai nhánh. Tôi đã đối chiếu từng nhận định về code ở trên và thấy đúng:
    - lỗi ở bước kiểm hợp đồng, kể cả lỗi mạng, mở màn yêu cầu cập nhật, lối ra là "Tải lại ứng dụng";
    - lỗi khác báo `PAIRING_UNAVAILABLE`;
    - query tạm dừng khi `navigator.onLine` là false;
    - lỗi khác khi trình duyệt vẫn báo có mạng thì hiện toast và về màn chào.
  - UC-03 dòng 147–148, TC-12 (h)–(h4), T06 và traceability R5 cùng bảng mã lỗi đều khớp mục ánh xạ.
  - Thời điểm trong (h2) và (h4) đủ rõ để ca kiểm bác bỏ được hiện thực sai. Ở (h4), sau khi dựng lại app, store-session query trả quán A và App.tsx dòng 65 chuyển màn chào sang màn nhập PIN, đúng mong đợi.
  - Chỗ còn sót: bảng mã lỗi ở design dòng 263 (A-59) và câu ở UC-03 dòng 150 (A-62).
- **B-44:**
  - Spec dòng 36 và 40, design dòng 223 và 225 và UC-01 dòng 29–30 thống nhất: tab bị ẩn lúc mã hết hạn thì chỉ ẩn mã, còn việc lấy mã mới do luật tab hiện lại quyết định.
  - Tôi tính lại TC-18 (b''') theo nền ca (a) và thấy mong đợi đúng:
    - mốc làm mới tiếp theo là T0+31:30, lúc đó lần thao tác cuối (T0) đã cách đủ 30 phút nên không có lời gọi;
    - có thêm thao tác lúc T0+31:40, rồi ẩn tab lúc T0+31:50;
    - mã hết hạn lúc T0+32:00 khi tab đang ẩn, nên chỉ ẩn mã, 0 lời gọi;
    - lúc T0+33:00 tab hiện lại, mã đã hết hạn và thao tác gần nhất mới cách 80 giây, nên có đúng 1 lời gọi.
- **B-45:** câu mới ở design mục Rủi ro (dòng 336) khớp client.ts dòng 56–59. Đoạn này xóa token nhân viên khi có `SIGNED_OUT` hoặc khi id tài khoản quán của phiên đổi. Với đường QR, "cả hai tab đều báo thành công" chỉ xảy ra khi hai lượt chồng nhau đủ để bước kiểm phiên trước khi đổi mã của lượt sau chạy trước khi lượt đầu nhận phiên. Câu "cùng lúc" trong bullet đã bao trường hợp này. Lượt bắt đầu sau khi lượt kia xong sẽ nhận `PAIRING_ALREADY_PAIRED`. Không có mâu thuẫn.

**Phạm vi thay đổi:** không có thay đổi hành vi nào ngoài phạm vi finding. Hai luật mới ở R2 có làm hẹp hành vi tự làm mới so với vòng 11, nhưng đều xuất phát trực tiếp từ A-56 và B-44.

## Finding mới

### A-59 — Bảng mã lỗi của design vẫn quy lỗi đọc phiên quán sau `verifyOtp` về `PAIRING_UNAVAILABLE`

**Mức:** chặn (mâu thuẫn giữa các artifact, và giữa hai mục trong cùng design, về đúng trường hợp của B-43).

**Vị trí:**
- design.md dòng 263: bảng Mã lỗi mới, dòng `PAIRING_UNAVAILABLE`, cột nguyên nhân có "mạng" và "đọc phiên quán lỗi sau `verifyOtp`".
- design.md dòng 34: module `src/adapters/supabase`, "Ánh xạ lỗi theo bảng ở mục Mã lỗi mới".
- design.md dòng 289 và 293: giữ `WRITE_PROTOCOL_UNSUPPORTED` khi lỗi ở bước kiểm hợp đồng, kể cả lỗi mạng.
- usecases.md dòng 147–148: đã ghi đúng, "đọc phiên quán lỗi vì lý do khác".

**Trường hợp:**
- Người hiện thực đọc bảng module ở dòng 34 sẽ được dẫn sang bảng Mã lỗi mới. Bảng ở dòng 263 nói mọi lỗi đọc phiên quán sau `verifyOtp`, và lỗi mạng nói chung, đều thành `PAIRING_UNAVAILABLE`.
- Mục ánh xạ adapter ở dòng 289 và 293 lại nói lỗi ở bước kiểm hợp đồng, kể cả lỗi mạng, giữ `WRITE_PROTOCOL_UNSUPPORTED` và mở màn yêu cầu cập nhật.
- Cùng một tình huống, mất mạng ngay sau `verifyOtp`, được design quy về hai mã khác nhau. Nếu theo bảng, máy lại bị bảo "quét lại mã QR" mãi, đúng lỗi mà A-49 đã chặn.
- Câu này đã có từ vòng 11 (khi đó cho trường hợp lệch phiên bản hợp đồng) và tôi bỏ sót. Bản sửa B-43 đã nêu rõ nhánh lỗi mạng ở mục ánh xạ và ở UC-03 nhưng chưa lan tới bảng này.
- TC-12 (h3) và (h4) sẽ bắt được hiện thực sai, nhưng design vẫn tự mâu thuẫn.

**Khuyến nghị:**
- Ở dòng 263, đổi "đọc phiên quán lỗi sau `verifyOtp`" thành "đọc phiên quán lỗi vì lý do khác sau `verifyOtp` (lỗi ở bước kiểm hợp đồng, kể cả lỗi mạng, giữ `WRITE_PROTOCOL_UNSUPPORTED`, xem mục ánh xạ adapter)".
- Ở dòng 34, đổi thành "Ánh xạ lỗi theo bảng ở mục Mã lỗi mới và mục ánh xạ lỗi ở adapter".

### A-60 — TC-18 (d) không kiểm trường hợp tab đang hiển thị lúc mã hết hạn trong trạng thái lỗi

**Mức:** không chặn.

**Vị trí:**
- testplan.md dòng 369 (thực hiện) và 381 (mong đợi);
- spec.md dòng 60–62 (kịch bản "Lời gọi làm mới lỗi");
- design.md dòng 226.

**Trường hợp:**
- Trong (d), lời gọi làm mới lỗi lúc T0+270 giây, tab bị ẩn lúc T0+280 và hiện lại lúc T0+310.
- Lúc mã hết hạn (T0+300) tab đang ẩn. Theo luật tab ẩn, máy vốn đã chỉ ẩn mã, kể cả khi không có luật trạng thái lỗi. Vì vậy mong đợi "0 lời gọi lúc T0+300" không phân biệt được hiện thực đúng với hiện thực sai.
- Một bản hiện thực bỏ quên điều kiện "không ở trạng thái lỗi" ở luật xét lại lúc hết hạn (design dòng 223) vẫn đạt (d). Bản đó sẽ tự gọi lại lúc T0+300 nếu tab đang hiển thị. Đây chính là tình huống 1 của A-56.
- Nhánh tab hiện lại thì (d) có kiểm thật: lúc T0+310 mã đã hết hạn và thao tác gần nhất chưa tới 30 phút.

**Khuyến nghị:** tách (d) thành hai ca.
- (d1): tab hiển thị suốt ca, lời gọi làm mới lỗi lúc T0+270, mong đợi 0 lời gọi từ đó tới T0+310, kể cả lúc T0+300.
- (d2): giữ phần ẩn rồi hiện lại tab như hiện nay.

### A-61 — Lời gọi tạo mã hoặc làm mới bị treo khiến panel không còn gì để bấm

**Mức:** không chặn.

**Vị trí:**
- design.md dòng 227 (luật một lời gọi) và dòng 34 (`issueCode` gọi RPC `permission_issue_pairing_code`);
- spec.md dòng 42 và 56–58;
- usecases.md dòng 31;
- testplan.md dòng 370 và 382 (TC-18 (e));
- để so sánh: design.md dòng 161 (cổng đổi mã có timeout 15 giây).

**Trường hợp:**
- `issueCode` gọi RPC qua supabase-js. Design không đặt timeout ở client cho lời gọi này, và fetch của trình duyệt không có timeout mặc định.
- Nếu lời gọi làm mới lúc giây 270 treo, lúc giây 300 panel ẩn mã cũ. Luật mới cấm mọi lời gọi khác khi lời gọi trước còn chạy.
- Panel lúc đó không có mã, không có câu trạng thái (design không quy định nội dung `pairing-panel-status` khi đang chờ), không có nút "Hiện mã mới" hay "Thử lại", và không bao giờ tự thoát ra.
- Lối ra duy nhất là đóng rồi mở lại Cài đặt, nhưng spec không nói việc này có tạo lời gọi mới hay không, và người dùng không được hướng dẫn.
- TC-18 (e) chỉ kiểm lời gọi trả về sau 35 giây, chưa kiểm lời gọi không bao giờ trả về.
- Lời gọi tạo mã đầu tiên khi mở panel cũng có tình trạng tương tự. Bản sửa A-56 làm việc chờ vô hạn này thành hành vi được quy định.

**Khuyến nghị:**
- Đặt timeout ở client cho `issueCode`, ví dụ 15 giây như cổng đổi mã. Hết thời gian thì xử lý như `PAIRING_UNAVAILABLE`, tức về trạng thái lỗi có nút "Thử lại".
- Quy định câu trạng thái khi đang chờ sau lúc ẩn mã, ví dụ "Đang tạo mã mới…".
- Ghi rõ đóng panel thì bỏ kết quả của lời gọi đang chạy.
- Thêm TC-18 (e'): mock không bao giờ trả về; mong đợi hết thời gian chờ thì hiện câu lỗi và nút "Thử lại", và trong thời gian chờ chỉ có 1 lời gọi.

### A-62 — Câu "Sau mọi lỗi, trừ `WRITE_PROTOCOL_UNSUPPORTED`, màn ghép vẫn mở" chưa đúng hết

**Mức:** không chặn.

**Vị trí:** usecases.md dòng 150; design.md dòng 294.

**Trường hợp:**
- Theo design dòng 294, sau `PAIRING_UNAVAILABLE` ở nhánh "lỗi khác", nếu đăng xuất cũng lỗi thì phiên vẫn còn trong trình duyệt. Khi đó, nếu lần làm mới query phiên quán lỗi trong lúc trình duyệt vẫn báo có mạng, app theo App.tsx dòng 75–81:
  - lỗi ở bước kiểm hợp đồng thì mở màn yêu cầu cập nhật;
  - lỗi khác thì hiện toast và về màn chào.
- Trong cả hai trường hợp, màn ghép không còn mở.
- UC-03 dòng 150 nói ngược lại. Câu này đúng cho kết quả ngay sau lỗi, nhưng không đúng cho bước làm mới tiếp theo mà chính UC-03 và design có nhắc tới.

**Khuyến nghị:** đổi thành "Ngay sau mọi lỗi, trừ `WRITE_PROTOCOL_UNSUPPORTED`, màn ghép vẫn mở… Nếu lần làm mới query phiên quán sau đó lỗi thì app theo đường hiện có, xem design mục ánh xạ adapter."

### A-63 — Giới hạn "mất mạng ra màn yêu cầu cập nhật" chưa có trong danh sách việc chờ Linh

**Mức:** không chặn.

**Vị trí:** design.md dòng 337 (Rủi ro "Lỗi mạng ở bước kiểm hợp đồng"); `docs/workflow/tasks/qr-device-pairing-2026-12-06.md` dòng 76 ("Việc chờ Linh").

**Trường hợp:**
- Design ghi "Change này không sửa" và "cần Linh quyết riêng". Hệ quả người dùng thấy được: quét mã đúng lúc mạng chập chờn thì máy hiện "Phiên bản ứng dụng chưa tương thích…".
- Quyết định giữ nguyên trong change này là lựa chọn của AI theo đề xuất của reviewer B ở B-43. Nhưng design không ghi ai chọn, và mục "Việc chờ Linh" cũng không nhắc. Khi duyệt QRP-T00, Linh có thể không biết có lựa chọn này.

**Khuyến nghị:**
- Ở design dòng 337, ghi rõ "AI giữ nguyên theo đề xuất ở B-43, chờ Linh xác nhận".
- Thêm một dòng vào "Việc chờ Linh": xác nhận giữ giới hạn này, hoặc giao sửa `requirePermissionContract` thành việc riêng.

## Giới hạn

- Kết luận ở mức spec, trong phạm vi reviewer A: nghiệp vụ, luồng người dùng, màn hình, nhất quán giữa artifact và các nhận định về code.
- Code và thư viện được đối chiếu bằng cách đọc, không chạy test, app hay trình duyệt.
- Nhận định "fetch không có timeout mặc định" ở A-61 dựa trên hành vi chuẩn của fetch và việc design không cấu hình timeout cho `issueCode`. Tôi chưa đo trên trình duyệt.
- A-59 là câu đã có từ vòng 11 mà tôi bỏ sót; tôi xếp chặn vì bản sửa B-43 làm nhánh này rõ ràng ở mọi chỗ khác nhưng chưa sửa bảng mã lỗi.
- Không gọi mạng, không chạm Supabase hay staging, không sửa file nào trong repo docs hay repo code. Không chạm `trace_out.txt` ở gốc docs, `docs/workflow/tasks/README.md` hay các script `edit_r10_*.py`. File phụ chỉ nằm trong scratchpad.
- Báo cáo không chứa Store Key, token, mã ghép hay PIN thật.
