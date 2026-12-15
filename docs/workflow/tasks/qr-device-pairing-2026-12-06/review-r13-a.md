Báo cáo reviewer A, vòng spec 13

Lưu nguyên văn báo cáo của subagent reviewer ngày 09/12/2026. AI điều phối chỉ thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: CHANGES_REQUESTED**

Lượt review này bị ngắt giữa chừng do giới hạn sử dụng, rồi chạy tiếp trên cùng candidate. Tôi đã chạy lại `sha256sum -c` trước khi kết luận.

Đã đóng: A-59, A-60, A-62, A-63, B-47, B-48, B-49. E-15 khớp giữa các artifact. Phần sửa B-46/A-61 đã thêm thời gian chờ 20 giây, câu "Đang tạo mã QR…" và việc bỏ kết quả khi đóng panel. Nhưng cách đặt thời gian chờ mà design chọn chỉ giới hạn bước fetch của RPC, không giới hạn bước supabase-js lấy access token trước đó. Vì vậy luồng chờ không lối ra vẫn còn trong trường hợp phải làm mới phiên (A-64, chặn). Thêm một ghi chú không chặn: A-65.

## Candidate và các phép kiểm

- **Manifest `qrp-candidate-r13.sha256`:** chạy `sha256sum -c` từ gốc repo docs.
  - Lúc bắt đầu, 08/12/2026 20:08:50: 33/33 OK.
  - Lúc chạy tiếp và trước khi kết luận, 09/12/2026 07:28:39: vẫn 33/33 OK, không có dòng lỗi.
  - Bản chụp `qrp-r13` cũng 33/33 OK.
  - SHA-256 của file manifest là `dc9f6ac3…8ff2`.
- **Repo docs:** nhánh `docs-qr-device-pairing-20261206`, HEAD `ada0307`, phần sửa chưa commit.
- **Diff:** đọc toàn bộ `git diff --no-index qrp-r12 qrp-r13` (9 file, gồm hai báo cáo vòng 12 mới).
- **`npx --no-install openspec validate add-qr-device-pairing --strict`:** "Change 'add-qr-device-pairing' is valid".
- **`trace_check.py`:** chạy trong scratchpad, kết quả `OK`.
- **Bản lưu báo cáo vòng 12 của tôi:** `review-r12-a.md` khớp nguyên văn với bản tôi gửi. So bằng `diff` với bản trích từ transcript, chỉ khác dòng ghi chú của điều phối ở dòng 3–4 và ký tự xuống dòng cuối file.
- **Code và thư viện đối chiếu**, code ở `29852a5`, thư viện trong thư mục `node_modules` của checkout chính:
  - ownerRecoveryPort.ts dòng 18–21;
  - ownershipTransferPort.ts dòng 46–48 và 84–102;
  - StorePairingScreen.tsx dòng 51;
  - playwright.config.ts dòng 5–13 và playwright.owner-create.config.ts;
  - supabase-js 2.112.3 `dist/index.cjs` dòng 286–294 và 792–797;
  - auth-js 2.108.1 `dist/main/GoTrueClient.js` dòng 2312–2324, 2437–2441 và 3865–3880; `lib/constants.js` dòng 6;
  - `lib/fetch.js` không đặt thời gian chờ.

## Bảng đóng/mở các finding vòng 12 của tôi

| Finding | Trạng thái | Căn cứ |
|---|---|---|
| A-59 (chặn) | Đóng | Design dòng 266 nay ghi "đọc phiên quán lỗi vì lý do khác sau `verifyOtp` (lỗi ở bước kiểm hợp đồng, kể cả lỗi mạng, giữ `WRITE_PROTOCOL_UNSUPPORTED`…)". Dòng module adapter (design dòng 34) dẫn cả bảng Mã lỗi mới và mục Ánh xạ trong adapter. Design, UC-03 dòng 147–148, TC-12 và traceability nay cùng một cách hiểu. |
| A-60 | Đóng | TC-18 tách thành (d1), tab hiển thị suốt ca, và (d2), ẩn rồi hiện lại tab (testplan dòng 371–372, 387–388). (d1) kiểm 0 lời gọi lúc T0+300 khi tab đang hiển thị, nên bác bỏ được hiện thực bỏ quên điều kiện trạng thái lỗi. (f') cũng kiểm cùng nhánh này sau khi hết thời gian chờ. Traceability R2 đã cập nhật. |
| A-61 (gộp với B-46) | Đóng một phần; phần còn mở ghi ở A-64 | Đã có câu "Đang tạo mã QR…" (spec dòng 42, design dòng 229, UC-01 dòng 31, TC-18 (e), (g)), hết thời gian chờ thì về trạng thái lỗi có nút "Thử lại" (spec kịch bản ở dòng 60–62, TC-18 (f')), và đóng panel thì bỏ kết quả (design dòng 230, UC-01 dòng 34, TC-18 (g)). Thời gian chờ chưa bao trọn lời gọi (A-64). |
| A-62 | Đóng | UC-03 dòng 150 nay ghi "Ngay sau mọi lỗi…" và nêu đường hiện có khi lần làm mới query lỗi, khớp design dòng 297. |
| A-63 | Đóng | Design dòng 340 ghi "AI giữ nguyên theo đề xuất của AI review vòng 11, chờ Linh xác nhận ở QRP-T00". Mục này đã vào QRP-T00 (tasks.md dòng 17), "Việc chờ Linh" (hồ sơ task dòng 81) và bước 2 của "Bước tiếp theo". Cách ghi người chọn và căn cứ đúng quy tắc ghi quyết định. |

## Nhận xét về B-46 đến B-49 và E-15 trong phạm vi của tôi

- **B-46:** đóng phần giao diện, như dòng A-61 ở trên. Còn mở phần thời gian chờ, xem A-64.
  - Tôi tính lại các mốc của TC-18 và thấy khớp:
    - (e): ẩn tab lúc 240 giây, hiện lại lúc 285 giây, nên có 1 lời gọi lúc 285. Lời gọi được giữ tới 303 giây, tức 18 giây, chưa tới 20 giây. Lúc 300 giây mã bị ẩn và hiện "Đang tạo mã QR…".
    - (f'): lời gọi từ 270 giây, tới 290 giây thì lỗi. Từ đó tới lúc 300 giây có 0 lời gọi.
    - (g): đóng panel lúc 5 giây, kết quả trả lúc 8 giây bị bỏ, mở lại lúc 10 giây thì có 1 lời gọi mới.
  - Cách làm cũ với lời gọi treo chỉ gồm luật một lời gọi, nên mọi luồng trên đều đổi trong phạm vi finding.
- **B-47:** đóng. TC-23 (e) (testplan dòng 469) và T07 nay mô tả đúng cấu trúc có sẵn: `playwright.owner-create.config.ts` dùng lại `smokeWebServer` với `testDir` riêng và thêm env. `smokeWebServer` chạy cổng 5175, `--strictPort`, `reuseExistingServer: false` (playwright.config.ts dòng 5–13), nên phải chạy tuần tự như đã ghi.
- **B-48:** đóng. Design dòng 34 nay ghi "đăng xuất cục bộ theo cách của `signOutLocally`, xem mục Ánh xạ trong adapter", khớp dòng 294 và TC-12.
- **B-49:** đóng.
  - Design dòng 297 nay nói query tạm dừng theo sự kiện `offline` và `online` qua `onlineManager`.
  - TC-12 (h4) ghi rõ đặt lại `useAppStore`, `usePermissionSession`, tạo `QueryClient` mới và giữ nguyên localStorage, sessionStorage. Hai store này đúng là nơi chứa chốt cập nhật (compatibilityGate.ts dòng 11–12).
- **E-15:** khớp giữa design dòng 34, UC-03 dòng 148, T06 dòng 118, TC-12 (i) và traceability R5.
  - Chuỗi thời gian chờ hợp lý: action Edge 12 giây (design dòng 137), cổng 15 giây (dòng 161), client 20 giây. Vì vậy cổng luôn trả 503 trước client, trừ khi kết nối tới cổng bị treo.
  - POST đổi mã là fetch thường, không đi qua supabase-js, nên 20 giây ở đây giới hạn được trọn yêu cầu. Lỗi ở A-64 không áp cho E-15.
  - Rủi ro "Lượt ghép chờ lâu ở bước nhận phiên" (design dòng 341) đúng với code: StorePairingScreen.tsx dòng 51 tắt nút theo `pairMutation.isPending`, và `verifyOtp` không nhận signal.
  - Ghi chú nhỏ: cụm "như ownerRecoveryPort.ts dòng 18–21" là theo cách làm; file đó dùng 8 và 18 giây, không phải 20 giây. Câu hiện tại không sai.

**Phạm vi thay đổi:** không có thay đổi hành vi nào ngoài phạm vi finding.

## Finding mới

### A-64 — Thời gian chờ 20 giây của lời gọi tạo mã không bao được bước lấy access token

**Mức:** chặn. Nhận định ở design dòng 228 sai so với code của thư viện, và cơ chế design chọn không đáp ứng câu SHALL ở spec R2.

**Vị trí:**
- design.md dòng 34, `issueCode` gọi RPC "với `.abortSignal(AbortSignal.timeout(20_000))`";
- design.md dòng 228, "lời gọi làm mới luôn kết thúc trước khi mã cũ hết hạn";
- spec.md dòng 42, "không trả về trong 20 giây thì máy SHALL xử lý như lời gọi lỗi", và kịch bản ở dòng 60–62;
- usecases.md dòng 31 và 48;
- tasks.md dòng 118;
- testplan.md dòng 374 và 390, TC-18 (f).

**Code liên quan:**
- supabase-js 2.112.3, `dist/index.cjs` dòng 293–294: fetch dùng cho PostgREST chạy `const realToken = await getAccessToken()` trước khi gọi fetch thật có signal. Dòng 792–797: hàm này gọi `auth.getSession()`.
- auth-js 2.108.1, `GoTrueClient.js`:
  - dòng 2437–2441: phiên đã hết hạn hoặc sắp hết hạn thì `getSession` làm mới token qua mạng;
  - dòng 3865–3880: việc làm mới tự thử lại với độ trễ tăng dần trong cửa sổ 30 giây (`AUTO_REFRESH_TICK_DURATION_MS`, constants.js dòng 6).
- `lib/fetch.js` của auth-js không đặt thời gian chờ nào.

**Trường hợp:**
- Máy tính bảng của quản lý để mở Cài đặt ở mục ghép rồi ngủ hơn một giờ. Access token đã hết hạn.
- Khi máy thức, tab hiện lại. Người dùng bấm "Hiện mã mới", hoặc tab tự gọi theo luật tab hiện lại nếu có thao tác gần đây.
- `issueCode` tạo signal 20 giây rồi chờ `getSession()`. Wi-Fi đang kết nối lại nên việc làm mới token thất bại liên tục và tự thử lại trong khoảng 30 giây. Nếu kết nối bị treo thay vì lỗi ngay, nó chờ không có giới hạn.
- Trong suốt thời gian đó panel hiện "Đang tạo mã QR…" và không có nút nào. Đóng rồi mở lại panel cũng phải chờ cùng bước `getSession`. Đây chính là luồng mà B-46 muốn đóng.
- Với lần làm mới ở mốc 270 giây, nếu token cần làm mới đúng lúc đó, lời gọi có thể kết thúc sau giây 300. Câu ở design dòng 228 vì vậy không đúng.
- TC-18 (f) chỉ treo fetch của RPC, nên một bản hiện thực theo đúng design dòng 34 vẫn đạt mà vẫn vi phạm spec R2.
- Chính code của repo đã xử lý đúng loại lỗi này ở nơi khác:
  - ownershipTransferPort.ts dòng 47 ghi chú rằng việc làm mới phiên có thể xong sau khi bên gọi đã hết thời gian chờ;
  - `createEmailChangePort` (dòng 84–102) đặt hạn cho cả lời gọi bằng `Promise.race` với bộ đếm giờ và `AbortController`.

**Khuyến nghị:**
- Ở design dòng 34 và 228: thời gian chờ 20 giây tính cho cả lời gọi `issueCode`, kể cả bước supabase-js lấy access token.
- Cách làm: giống `createEmailChangePort`, đua lời gọi với một bộ đếm 20 giây. Hết giờ thì abort `AbortController` đã truyền vào `.abortSignal(...)` và báo `PAIRING_UNAVAILABLE`; kết quả về muộn bị bỏ.
- Thêm TC-18 (f''), đơn vị adapter: `auth.getSession` không bao giờ trả về, hoặc trả về sau 25 giây. Mong đợi: lúc 20 giây `issueCode` báo `PAIRING_UNAVAILABLE`, không có fetch RPC nào chưa bị hủy, và kết quả về muộn không được dùng.

### A-65 — Đóng rồi mở lại panel khi lời gọi cũ còn chạy tạo ra hai lời gọi cùng lúc

**Mức:** không chặn.

**Vị trí:**
- spec.md dòng 42, "tối đa một lời gọi tạo mã hoặc làm mới tại một thời điểm" và "Đóng phần ghép SHALL bỏ kết quả";
- design.md dòng 227 và 230;
- usecases.md dòng 34;
- testplan.md dòng 376 và 392, TC-18 (g).

**Trường hợp:**
- Design chỉ nói bỏ kết quả của lời gọi đang chạy, không nói hủy lời gọi đó.
- Mở panel lúc T0, đóng lúc T0+5 giây, mở lại lúc T0+6 giây trong khi lời gọi đầu còn chạy tới T0+8. Panel mới gửi lời gọi tạo mã ngay, nên từ T0+6 tới T0+8 có hai lời gọi cùng chạy. Điều này trái với câu chữ "tại một thời điểm" ở spec.
- Người hiện thực cũng có thể hiểu là phải chờ lời gọi cũ xong mới gửi lời gọi mới. Hai cách hiểu cho hai hành vi khác nhau.
- TC-18 (g) mở lại sau khi lời gọi cũ đã trả về, nên không phân xử được.

**Khuyến nghị:**
- Đóng panel thì abort lời gọi đang chạy. Có thể dùng chính `AbortController` ở cách sửa A-64.
- Hoặc ghi rõ luật một lời gọi áp cho từng lần mở panel.
- Thêm TC-18 (g'): mở lại lúc T0+6 giây khi lời gọi cũ còn treo tới T0+8. Mong đợi: lời gọi cũ bị hủy, hoặc kết quả của nó bị bỏ; panel hiện mã của lời gọi mới.

## Giới hạn

- Kết luận ở mức spec, trong phạm vi reviewer A: nghiệp vụ, luồng người dùng, màn hình, nhất quán giữa artifact và các nhận định về code.
- Code và thư viện được đối chiếu bằng cách đọc file. Tôi không chạy test, app hay trình duyệt, nên tình huống ở A-64 được suy ra từ code của supabase-js và auth-js, chưa tái hiện thực tế.
- Lượt review bị ngắt giữa chừng do giới hạn sử dụng và chạy tiếp trên cùng candidate. Manifest khớp 33/33 ở cả hai lần đo.
- Không gọi mạng, không chạm Supabase hay staging, không sửa file nào trong repo docs hay repo code. Không chạm `trace_out.txt` ở gốc docs, `docs/workflow/tasks/README.md` hay các script `edit_r10_*.py`. File phụ chỉ nằm trong scratchpad.
- Báo cáo không chứa Store Key, token, mã ghép hay PIN thật.
