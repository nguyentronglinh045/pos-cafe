Báo cáo reviewer A, vòng spec 15

Lưu nguyên văn báo cáo của subagent reviewer ngày 09/12/2026. AI điều phối chỉ thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: CHANGES_REQUESTED**

A-66, A-67 và A-68 đều đóng. Hướng sửa (tắt "Quay lại" suốt lượt ghép, sau 30 giây hiện nút "Tải lại ứng dụng") làm cả ba trường hợp biến mất, vì trong tab không còn lượt chạy nền. B-55 cũng đóng trong phạm vi của tôi.

Còn một mâu thuẫn chặn (A-69): spec R4 và proposal vẫn nói luồng nhập Store Key giữ nguyên, trong khi R5, design và QRP-T00 nay ghi rõ change này đổi cách màn ghép cư xử trong lượt ghép bằng key. Thêm một ghi chú không chặn (A-70).

## Candidate và các phép kiểm

- **Manifest `qrp-candidate-r15.sha256`:** chạy `sha256sum -c` từ gốc repo docs.
  - Lúc bắt đầu, 09/12/2026 07:43:40: 37/37 OK.
  - Lúc kết thúc, 09/12/2026 07:45:24: vẫn 37/37 OK, không có dòng lỗi.
  - Bản chụp `qrp-r15` cũng 37/37 OK.
  - SHA-256 của file manifest là `2eaa049f…aeee`.
- **Repo docs:** nhánh `docs-qr-device-pairing-20261206`, HEAD `ada0307`, phần sửa chưa commit.
- **Diff:** đọc toàn bộ `git diff --no-index qrp-r14 qrp-r15` (11 file).
- **`npx --no-install openspec validate add-qr-device-pairing --strict`:** "Change 'add-qr-device-pairing' is valid".
- **`trace_check.py`:** chạy trong scratchpad, kết quả `OK`.
- **Bản lưu báo cáo vòng 14 của tôi:** `review-r14-a.md` khớp nguyên văn với bản tôi gửi. Chỉ khác dòng ghi chú của điều phối ở dòng 3–4 và ký tự xuống dòng cuối file.
- **Bản lưu báo cáo vòng 13:** `review-r13-a.md` vẫn khớp nguyên văn. Ngày trong dòng ghi chú đã sửa thành 09/12/2026, nên ghi chú nhỏ của vòng 14 đã xử lý xong.
- **Code đối chiếu tại `29852a5`:**
  - App.tsx dòng 25–30: `CompatibilityUpdateGate`, nút "Tải lại ứng dụng" gọi `window.location.reload()`;
  - StorePairingScreen.tsx dòng 32–58;
  - repo không có service worker: grep `serviceWorker`, `vite-plugin-pwa`, `registerSW` trong `src`, `index.html`, `vite.config.ts` và `package.json` không có kết quả.

## Bảng đóng/mở A-66, A-67, A-68

| Finding | Trạng thái | Căn cứ |
|---|---|---|
| A-66 | Đóng | Không còn cách bỏ lượt mà trang vẫn chạy. Tải lại trang dừng mọi bước của lượt phía trình duyệt, kể cả lúc đang tải `jsqr` hoặc đọc ảnh (design dòng 206), nên không thể tự gửi yêu cầu đổi mã sau đó. UC-04 nay có nhánh "Lượt ghép bằng ảnh chạy quá 30 giây" (usecases dòng 189). TC-07 (f4-c) giữ chunk `jsqr` bằng `page.route` rồi kiểm trang mới không gửi yêu cầu ghép nào. |
| A-67 | Đóng | Sau khi tải lại, tab không còn lượt cũ nào có thể thành công ngầm khi người dùng đã quay lại màn ghép. Nếu phiên đã được ghi trước lúc tải lại, trang mới đọc phiên đó lúc khởi động và đi theo điều hướng hiện có: từ màn chào sang màn nhập PIN (UC-03 dòng 136, design dòng 342). |
| A-68 | Đóng | Không còn lượt nào có thể lỗi về muộn sau khi người dùng đã thoát, nên không có màn yêu cầu cập nhật bật lên bất ngờ. Câu "kết quả về muộn MUST NOT hiện thông báo" đã bỏ khỏi spec R5. |

## Nhận xét về B-55 trong phạm vi của tôi

- **Đóng.** Cả năm tình huống của B-55 đều cần một lượt chạy nền trong cùng tab: hai lượt cùng lúc, lượt cũ đè trạng thái, bước mạng mới sau khi bỏ, lượt cũ đăng xuất phiên đang dùng, lỗi `WRITE_PROTOCOL_UNSUPPORTED` về muộn. Tải lại trang loại bỏ chính điều kiện đó.
- Câu SHALL "Mỗi tab SHALL chỉ có một lượt ghép chạy tại một thời điểm" ở spec dòng 101 nay đúng trở lại.
- **Nhất quán giữa artifact.** Câu báo, nhãn nút, `pairing-reload-button` và việc "Quay lại" tắt suốt lượt khớp nhau ở:
  - spec R5 dòng 101 và kịch bản ở dòng 117–119;
  - UC-03 dòng 136, UC-04 dòng 189;
  - design Client dòng 206 và Rủi ro dòng 342;
  - T00 dòng 18, T07 dòng 138;
  - TC-07 (f4) dòng 119 và 129;
  - traceability R5 dòng 31;
  - hồ sơ task, "Việc chờ Linh" dòng 84.
- Nhãn "Tải lại ứng dụng" trùng nhãn của `CompatibilityUpdateGate`, nên người dùng gặp cùng một chữ cho cùng một hành động.
- **Các trường hợp coordinator yêu cầu rà:**
  - Lượt kết thúc đúng lúc nút vừa hiện: phủ ở TC-07 (f4-d). Lượt thành công lúc 31 giây thì nút ẩn và luồng thành công chạy như thường. Lượt lỗi ở thời điểm đó cũng theo câu "nút SHALL ẩn và màn ghép xử lý kết quả như thường" (spec dòng 101).
  - Phiên đã được ghi trước lúc tải lại và yêu cầu đã bị tính vào giới hạn đổi mã: đã ghi đúng ở design dòng 342. Mã đổi được nhiều lần trong 300 giây và giới hạn là 30 yêu cầu trong 10 phút theo IP, nên quét lại mã còn hạn vẫn được.
  - Tải lại trong lúc `verifyOtp` đang chạy: nếu server đã tạo phiên mà trình duyệt chưa nhận được phản hồi thì trang mới không có phiên, người dùng quét lại. Không có trạng thái kẹt.
- **Cách đưa ra cho Linh:** T00 dòng 18 và "Việc chờ Linh" dòng 84 ghi rõ đây là khuyến nghị của AI, nêu thay đổi so với hiện trạng ("hiện nay bấm được"), và nêu hệ quả nếu Linh chọn giữ "Quay lại" như cũ. Cách ghi người chọn và căn cứ đúng quy tắc ghi quyết định. Riêng câu "giữ nguyên" ở spec R4 và proposal chưa sửa theo, xem A-69.

## Finding mới

### A-69 — Spec R4 và proposal vẫn nói luồng nhập Store Key giữ nguyên, trái với thay đổi ở R5 và QRP-T00

**Mức:** chặn, vì đây là mâu thuẫn giữa các artifact.

**Vị trí:**
- spec.md dòng 93, trong QRP-R4: "Luồng nhập Store Key và Store Key của quán MUST giữ nguyên."
- proposal.md dòng 28, mục Impact: "Luồng nhập Store Key, định dạng key và cách đổi key giữ nguyên."
- Đối chiếu với:
  - spec.md dòng 101: trong mọi lượt ghép, kể cả bằng Store Key, tắt "Quay lại" và "Chưa có quán? Tạo quán mới"; sau 30 giây hiện nút "Tải lại ứng dụng";
  - design.md dòng 11 và 206;
  - tasks.md dòng 18: "kể cả bằng Store Key, 'Quay lại' bị tắt (hiện nay bấm được)";
  - hồ sơ task dòng 84.

**Trường hợp:**
- Hiện nay, trong lúc ghép bằng key, "Quay lại" và "Chưa có quán? Tạo quán mới" vẫn bấm được (StorePairingScreen.tsx dòng 51, 58, 105).
- Change này đổi hai điều cho lượt ghép bằng key: hai nút đó bị tắt suốt lượt, và có thêm câu mạng chậm cùng nút tải lại sau 30 giây. QRP-T00 và "Việc chờ Linh" đã nói thẳng đây là thay đổi so với hiện trạng.
- Nhưng spec R4 dùng chữ MUST và proposal ở mục Impact vẫn khẳng định luồng nhập Store Key giữ nguyên. Người đọc proposal, gồm Linh khi duyệt QRP-T00, sẽ thấy hai câu trái nhau. Người kiểm có thể coi R4 là căn cứ để bác bỏ phần R5 áp cho lượt key.
- Phần tắt nút trong lượt key đã có từ vòng 10 và tôi bỏ sót. Vòng này thay đổi được nêu rõ hơn và lớn hơn, vì có thêm nút tải lại cho lượt key, nên mâu thuẫn cần sửa trước khi duyệt.

**Khuyến nghị:**
- Ở spec dòng 93: "Định dạng Store Key, cách kiểm key và Store Key của quán MUST giữ nguyên. Trong lượt ghép bằng key, màn ghép theo QRP-R5: tắt nút rời màn và hiện nút 'Tải lại ứng dụng' sau 30 giây."
- Ở proposal dòng 28: ghi thêm "trừ việc tắt 'Quay lại' trong lượt ghép và nút tải lại sau 30 giây, chờ Linh xác nhận ở QRP-T00".
- Nếu Linh chọn giữ "Quay lại" như hiện nay thì hai câu này giữ nguyên, nhưng phải bổ sung quy tắc cho lượt chạy nền như "Việc chờ Linh" đã ghi.

### A-70 — Bấm "Tải lại ứng dụng" khi mạng vẫn treo sẽ đưa người dùng ra trang lỗi của trình duyệt

**Mức:** không chặn.

**Vị trí:**
- design.md dòng 206 và 342;
- spec.md dòng 101 và 119;
- usecases.md dòng 136;
- testplan.md dòng 119 và 129, TC-07 (f4).

**Trường hợp:**
- Nút hiện ra đúng lúc mạng đang treo. Repo không có service worker, nên `window.location.reload()` phải tải lại trang qua mạng.
- Nếu mạng vẫn chưa ổn, trình duyệt hiện trang lỗi của chính nó hoặc tải mãi. Người dùng ra khỏi app cho tới khi mạng có lại và họ tải lại lần nữa. Không kẹt vĩnh viễn, nhưng câu "Bạn có thể đợi thêm hoặc tải lại ứng dụng để thử lại" không cảnh báo điều này.
- TC-07 (f4) chỉ giữ lời gọi ghép bằng mock trong khi dev server vẫn trả trang bình thường, nên không phủ trường hợp này.
- Màn yêu cầu cập nhật hiện có cũng có cùng giới hạn.

**Khuyến nghị:**
- Đổi câu thành "Mạng đang chậm. Bạn có thể đợi thêm, hoặc kiểm tra mạng rồi tải lại ứng dụng để thử lại."
- Ghi vào mục Rủi ro ở design dòng 342: tải lại khi mạng còn treo sẽ hiện trang lỗi của trình duyệt cho tới khi có mạng.
- Không cần thêm ca kiểm tự động.

## Giới hạn

- Kết luận ở mức spec, trong phạm vi reviewer A: nghiệp vụ, luồng người dùng, màn hình, nhất quán giữa artifact và các nhận định về code.
- Code được đối chiếu bằng cách đọc tại `29852a5`. Tôi không chạy test, app hay trình duyệt.
- Không gọi mạng, không chạm Supabase hay staging, không sửa file nào trong repo docs hay repo code. Không chạm `trace_out.txt` ở gốc docs, `docs/workflow/tasks/README.md` hay các script `edit_r10_*.py`. File phụ chỉ nằm trong scratchpad.
- Báo cáo không chứa Store Key, token, mã ghép hay PIN thật.
