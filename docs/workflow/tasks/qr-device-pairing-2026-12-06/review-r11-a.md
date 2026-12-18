Báo cáo reviewer A, vòng spec 11

Lưu nguyên văn báo cáo của subagent reviewer ngày 08/12/2026. AI điều phối chỉ khôi phục các ký tự bị mã hóa khi chuyển (`&lt;`) và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: APPROVE**

Cả hai finding chặn của vòng 10 (A-46 và A-47/B-42) đã đóng. Các finding không chặn A-48 đến A-54 cũng đã đóng về nội dung. Riêng phần kiểm của A-48 chưa có tác dụng, ghi tiếp thành A-55. Bốn finding mới A-55 đến A-58 đều không chặn.

## Candidate và các phép kiểm

- **Manifest `qrp-candidate-r11.sha256`:** chạy `sha256sum -c` từ gốc repo docs hai lần, lúc 08/12/2026 15:29:36 và 15:34:33. Cả hai lần đều đạt 29/29 OK, không có dòng lỗi. SHA-256 của chính file manifest là `53af30fe…66ff`. Snapshot `qrp-r11` cũng khớp 29/29.
- **Repo docs:** nhánh `docs-qr-device-pairing-20261206`, HEAD `ada0307`. Có 9 file đang sửa và hai file chưa track là `review-r10-a.md`, `review-r10-b.md`.
- **Bản lưu báo cáo vòng 10 của tôi:** `review-r10-a.md` khớp nguyên văn với bản tôi gửi. Chỉ khác ghi chú của điều phối ở dòng 3–4 và ký tự xuống dòng cuối file.
- **Diff:** đọc toàn bộ `git diff --no-index qrp-r10 qrp-r11` (10 file).
- **Code đối chiếu:** tại commit `29852a5`.
- **`npx --no-install openspec validate add-qr-device-pairing --strict`:** "Change 'add-qr-device-pairing' is valid".
- **`trace_check.py`:** chạy trong scratchpad, kết quả `OK`.

## Bảng đóng/mở các finding vòng 10

| Finding | Trạng thái | Căn cứ |
|---|---|---|
| A-46 (chặn) | Đóng | Bảng điều phối đã xếp lại: `rePairingStore` ở dòng 1, sau đó tới truy vấn đang chờ, truy vấn lỗi, quán tạm ngưng, máy đã ghép, rồi mới tới tab đang tạo quán (design dòng 192). Câu báo mới không còn trỏ tới nút "Quay lại" vốn không có trên màn tạo quán. Đoạn lý do ở design dòng 201 khớp App.tsx dòng 84–97. Spec R5, UC-03 và TC-14 (h1)–(h4) nói cùng một điều. |
| A-47 / B-42 (chặn) | Đóng | Design dòng 217 nay đúng với code: mapper chỉ thay giá trị rỗng (mappers.ts dòng 92), còn nơi khác trong app rơi về UTC (historyHelpers.ts dòng 31–46). Việc panel tự kiểm rồi dùng `Asia/Saigon` được ghi là "lựa chọn của AI". UC-01 dùng cùng cách diễn đạt. |
| A-48 | Đóng phần nội dung, phần kiểm chuyển thành A-55 | Design dòng 11 yêu cầu dòng hướng dẫn được xuống dòng, đổi câu phụ ở màn chào và giữ nguyên thông báo `AUTH_REQUIRED`. Spec R11 thêm "hiện đủ câu, không bị cắt". Dòng hướng dẫn nay là "… → Đã có quán → Nhập ảnh mã QR". Bước kiểm "nhìn thấy cả câu" được đặt vào TC-23 (d), nhưng ca này chạy trên jsdom nên không thể sai (xem A-55). |
| A-49 | Đóng | Adapter giữ `WRITE_PROTOCOL_UNSUPPORTED` để mở màn yêu cầu cập nhật và đăng xuất cục bộ theo cách của `signOutLocally` (authRepo.ts dòng 53–67). UC-03 có thêm dòng cho mã này. TC-12 (h2) và (h3) phủ trường hợp đăng xuất cũng lỗi và trường hợp mở màn cập nhật. |
| A-50 | Đóng | Thêm `PAIRING_IMAGE_READER_UNAVAILABLE`, nâng tổng số lên 10 mã `PAIRING_*` (tasks.md dòng 54, bảng mã lỗi ở design dòng 266). Design dòng 249 quy định lượt ghép kết thúc khi tải thư viện lỗi. TC-13 (r) yêu cầu 0 lời gọi redeem và các nút bật lại. Spec R6 có câu "mọi lỗi đều kết thúc lượt ghép". |
| A-51 | Đóng | Phần 1: design dòng 223 xét lại lúc hết hạn; TC-18 (a''') kiểm không có lời gọi ở T0+31:30 và có một lời gọi ở T0+32:00. Phần 2: luồng ngoại lệ của UC-02 (dòng 90) nay ghi rõ ảnh luôn vẽ theo mã đang hiện lúc bấm nút. Cách sửa phần 1 tạo ra một chỗ mơ hồ mới, ghi ở A-56. |
| A-52 | Đóng | Câu 8 của proposal PIN chỉ gỡ chặn khi PIN thật sự được ghi lại; `noop` (administration dòng 184–195) không gỡ chặn. Câu này còn thêm lối của người vận hành `private.permission_recover_owner` (permission-identity.sql dòng 428–446, kiểm vai trò ở dòng 433). Đã đối chiếu với code: dòng 284–291 chỉ ghi hash khi PIN đổi, rồi thu hồi phiên. |
| A-53 | Đóng về câu chữ | TC-23 (d) nay ghi là test thành phần và gắn `onStoreSessionLost` như permissionUi.test.tsx dòng 19–22 (testplan dòng 452). Đúng với khuyến nghị. Bước kiểm bị cắt chữ được ghép thêm vào ca này lại không có tác dụng trên jsdom (A-55). |
| A-54 | Đóng | "Bước tiếp theo" trong file task nay có 5 bước, bước 1 là cổng QRP-T14 ở vòng 10. Có thêm dòng trạng thái vòng 10, link báo cáo vòng 10 và bảng "Finding vòng 10". |

**Các finding B-38 đến B-41:** không thuộc phần kết luận của tôi. Khi đọc diff tôi không thấy phần sửa cho các finding này mâu thuẫn với artifact khác.

**Phạm vi thay đổi:** không có thay đổi hành vi nào nằm ngoài phạm vi của finding vòng 10. Có ba thay đổi rộng hơn câu chữ của finding, nhưng đều xuất phát trực tiếp từ đó:

- Lượt ghép tính theo tab (R5 "Mỗi tab"), thêm rủi ro "Nhiều tab cùng ghép".
- Ngoài thông báo mất phiên, câu phụ ở màn chào cũng đổi (R11).
- Thêm mã lỗi thứ 10.

## Finding mới

### A-55 — Bước kiểm "hiện đủ câu" của TC-23 (d) luôn đạt trên jsdom

**Mức:** không chặn.

**Vị trí:**
- testplan.md dòng 452 (dựng ca) và 459 (kết quả mong đợi);
- spec `store-onboarding` dòng 169 (R11, "SHALL hiện đủ câu, không bị cắt");
- code `29852a5`: vitest.config.ts dòng 8, playwright.config.ts dòng 55.

**Trường hợp:**
- TC-23 (d) là test thành phần. Test thành phần của repo chạy trên vitest với `environment: "jsdom"`.
- jsdom không tính bố cục và không áp CSS của Tailwind. Vì vậy `scrollWidth` và `clientWidth` của mọi phần tử đều là 0, và khung "375 × 812" không đổi gì trong cách vẽ.
- Phép so "`scrollWidth` không lớn hơn `clientWidth`" vì thế luôn đạt, kể cả khi khung chữ ở StorePairingScreen.tsx dòng 70 vẫn giữ `whitespace-nowrap` và `text-ellipsis`.
- Yêu cầu "không bị cắt" của R11 hiện chưa có phép kiểm nào có thể phát hiện vi phạm. Đây chính là lỗ hổng A-48 muốn bịt.

**Khuyến nghị:**
- Giữ TC-23 (d) là test thành phần cho phần nội dung chữ và thông báo mất phiên.
- Chuyển bước kiểm bị cắt sang Playwright smoke ở khung điện thoại. playwright.config.ts dòng 55 đã có project 390 × 844; có thể thêm project 375 × 812 nếu muốn đúng khung đã ghi. Smoke mở màn ghép với build bật cờ và so `scrollWidth <= clientWidth` trên phần tử chữ.
- Cách khác: ghi bước kiểm này vào ca kiểm tay TC-19 trên điện thoại thật.
- Cập nhật T07 và dòng R11 trong traceability cho khớp.

### A-56 — Xét lại lúc hết hạn có thể tự gọi lại sau lỗi, hoặc gọi chồng khi lời gọi làm mới còn treo

**Mức:** không chặn.

**Vị trí:**
- design.md dòng 223, câu "Lúc mã đang hiện hết hạn mà chưa có mã mới…";
- design.md dòng 226, câu "Lời gọi làm mới lỗi thì panel … không tự gọi lại";
- testplan TC-18 (dòng 361 và 371).

**Trường hợp:**

1. **Lỗi ở mốc làm mới.** Tới mốc 270 giây, lời gọi làm mới lỗi. Panel ẩn QR, hiện thông báo lỗi và theo dòng 226 thì không tự gọi lại. Tới giây 300, mã đã ẩn hết hạn và chưa có mã mới. Nếu tab đang hiển thị và có thao tác trong 30 phút, dòng 223 cho phép lấy mã mới, tức là tự gọi lại. Đó chính là điều dòng 226 cấm. Hai người làm theo spec có thể code hai cách khác nhau, và TC-18 không có ca nào phân xử.
2. **Lời gọi làm mới còn treo.** Lời gọi bắt đầu ở giây 270 nhưng mạng chậm nên tới giây 300 vẫn chưa trả về. Điều kiện "chưa có mã mới" lúc đó vẫn đúng, nên dòng 223 có thể bắn thêm một lời gọi tạo mã nữa. Hai lời gọi chạy song song, server cấp hai mã, và spec không nói phản hồi nào được hiện.

**Khuyến nghị:**
- Sửa dòng 223: chỉ xét lại lúc hết hạn khi panel đang hiện mã (không ở trạng thái lỗi) và không có lời gọi tạo mã hay làm mới nào đang chạy.
- Lời gọi đang chạy mà trả về sau giờ hết hạn thì hiện mã đó, nếu mã còn hiệu lực.
- Thêm vào TC-18 hai biến thể:
  - làm mới lỗi ở T0+31:30 thì lúc T0+32:00 có 0 lời gọi;
  - lời gọi làm mới còn treo tới T0+32:00 thì không có lời gọi thứ hai.

### A-57 — Câu báo `PAIRING_IMAGE_READER_UNAVAILABLE` cho phép thử lại mà không tải lại trang

**Mức:** không chặn.

**Vị trí:**
- design.md dòng 249 (nguyên nhân) và 266 (câu báo);
- usecases.md dòng 197;
- testplan.md dòng 261, TC-13 (r).

**Trường hợp:**
- Câu báo hiện tại là "Chưa tải được bộ đọc ảnh. Hãy kiểm tra mạng hoặc tải lại trang rồi thử lại." Chữ "hoặc" cho phép người dùng chỉ kiểm mạng rồi bấm "Nhập ảnh mã QR" lần nữa.
- Chính design dòng 249 nêu một nguyên nhân mà thử lại không giúp được: tab mở từ trước lượt deploy mới, chunk cũ không còn trên server. Trường hợp này chỉ tải lại trang mới thoát được.
- Ngoài ra, theo hiểu biết của tôi, trình duyệt dựa trên Chromium giữ lỗi của một lần `import()` thất bại cho tới khi trang được tải lại. Khi đó dù mạng đã có lại, bấm lần nữa vẫn ra cùng câu báo. Tôi chưa kiểm điều này trên trình duyệt trong vòng này.
- Người dùng có thể bấm lặp lại và nhận cùng thông báo nhiều lần mà không biết phải làm gì.

**Khuyến nghị:**
- Đặt tải lại trang làm hướng dẫn chính, ví dụ "Chưa tải được bộ đọc ảnh. Hãy kiểm tra mạng rồi tải lại trang để thử lại."
- Sửa đồng bộ ở design, usecases và TC-13 (r).

### A-58 — Dòng LandingScreen trong bảng đối chiếu vẫn ghi "Không sửa"

**Mức:** không chặn.

**Vị trí:** design.md dòng 12, và dòng 11 của cùng bảng.

**Trường hợp:**
- Dòng 11 nay quy định: khi bật cờ, câu phụ của nút "Đã có quán" ở LandingScreen.tsx dòng 31–32 đổi thành "Nhập Store Key hoặc ảnh mã QR để ghép máy vào quán hiện có."
- Ngay dòng dưới, dòng 12 nói về chính LandingScreen.tsx (dòng 24–28) vẫn ghi "Không sửa."
- Người đọc bảng theo từng file sẽ thấy hai câu trái nhau và có thể bỏ sót việc sửa màn chào. T07 và R11 thì có ghi việc này.

**Khuyến nghị:** sửa dòng 12 thành "Không sửa điều hướng. Khi bật cờ, câu phụ ở dòng 31–32 đổi như dòng trên." Hoặc chuyển nội dung về màn chào từ dòng 11 xuống dòng 12.

## Ghi chú, không phải finding

`requirePermissionContract` (authRepo.ts dòng 18) quy mọi lỗi RPC về `WRITE_PROTOCOL_UNSUPPORTED`, kể cả lỗi mạng tạm thời. Sau A-49, adapter giữ mã này để mở màn yêu cầu cập nhật. Vì vậy một lỗi mạng đúng lúc gọi có thể đưa máy tới màn cập nhật thay vì báo lỗi mạng. Đây là hành vi đã có trước change này, màn cập nhật có lối ra và TC-12 (h3) đã ghi đúng hành vi hiện có, nên tôi không mở finding.

## Giới hạn

- Kết luận ở mức spec, trong phạm vi reviewer A: nghiệp vụ, luồng người dùng, màn hình, nhất quán giữa artifact và các nhận định về code.
- Code được đối chiếu bằng cách đọc tại `29852a5`. Tôi không chạy test, app hay trình duyệt.
- A-55 dựa trên cấu hình `environment: "jsdom"` và việc jsdom không tính bố cục; tôi chưa chạy thử ca này.
- Phần về cách trình duyệt giữ lỗi `import()` trong A-57 là hiểu biết của tôi, chưa kiểm trong vòng này.
- Không gọi mạng, không chạm Supabase hay staging, không sửa file nào trong repo. Không chạm `trace_out.txt` ở gốc docs, `docs/workflow/tasks/README.md` hay các script `edit_r10_*.py`. File phụ chỉ nằm trong scratchpad.
- Báo cáo không chứa Store Key, token, mã ghép hay PIN thật.
