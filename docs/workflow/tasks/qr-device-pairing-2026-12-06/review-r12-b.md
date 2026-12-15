Báo cáo reviewer B, vòng spec 12

Lưu nguyên văn báo cáo của subagent reviewer ngày 08/12/2026. AI điều phối chỉ khôi phục các ký tự bị mã hóa khi chuyển (`&lt;`, `&gt;`) và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: CHANGES_REQUESTED.** Ba finding vòng 11 của B (B-43, B-44, B-45) đều đã đóng. Phần sửa A-56 lại sinh một luồng chết mới, B-46 (chặn). Ngoài ra có thêm bốn ghi chú không chặn.

Mình chỉ đọc, không sửa file nào trong hai repo. Để đối chiếu báo cáo vòng 11 nguyên văn, mình ghi một file tạm ngoài repo: `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\my-r11-b.md`.

**Kiểm hash**
- Lúc bắt đầu (08/12/2026 19:58:46 +0700): `sha256sum -c` trên manifest r12 cho 31/31 OK. Bản chụp `qrp-r12` cũng 31/31 OK. SHA của file manifest bắt đầu bằng `ae33a4ca51c696a9`. Repo docs ở HEAD `ada0307`, nhánh `docs-qr-device-pairing-20261206`.
- Lúc kết thúc (08/12/2026 20:02:53 +0700): vẫn 31/31 OK.
- `openspec validate add-qr-device-pairing --strict` trả "Change 'add-qr-device-pairing' is valid".
- `review-r11-b.md` khớp nguyên văn báo cáo vòng 11 của mình. Chỉ khác một dòng ghi chú của điều phối, chèn ngay sau dòng tiêu đề.

## B-43, B-44, B-45

| Finding | Trạng thái | Căn cứ |
|---|---|---|
| B-43 | Đóng | design.md:293–295 tách đúng hai nhánh. Đoạn này khớp authRepo.ts:15–18 và 79–81, postgrest-js 2.108.1 (lỗi fetch trả trong `error`), App.tsx:25–28 và 75–81, AppProviders.tsx:29. Chốt cập nhật chỉ nằm trong bộ nhớ: `permissionSession.ts` và `useAppStore` không lưu xuống storage, nên tải lại là hết. Mục Rủi ro (design.md:337) và usecases.md:147 đã ghi đúng. TC-12 dùng `SupabaseAuthRepo` thật cho (h) và (h4); (h3) đổi phiên bản hợp đồng; (h2) nêu mạng đã có lại lúc làm mới query. Bản hiện thực gộp mọi lỗi thành `PAIRING_UNAVAILABLE` sẽ trượt (h3) và (h4). Bản không đăng xuất sẽ trượt (h). Còn hai ghi chú nhỏ: B-48 và B-49. |
| B-44 | Đóng | spec.md:36 và 40, UC-01, design.md:223–225 giờ nhất quán: lúc mã hết hạn mà tab bị ẩn thì chỉ ẩn mã. TC-18 (b''') tính đúng các mốc: T0+31:30 không gọi vì đủ 30 phút; thao tác lúc 31:40; ẩn tab lúc 31:50; mã ẩn lúc 32:00; hiện lại lúc 33:00 thì có 1 lời gọi. |
| B-45 | Đóng | design.md:336 đã nêu kết quả "cả hai tab cùng báo thành công". Câu chữ khớp client.ts:56–60. Chi tiết nhỏ: code so `session.user.id` (storeId), không so số quán; hai giá trị này tương ứng một-một nên không ảnh hưởng kết luận. |

**Nhận xét A-55…A-58 trong phạm vi của B**
- **A-55:** có tiền lệ để chạy được. `playwright.owner-create.config.ts` dùng lại `smokeWebServer`, có `testDir` riêng và ghi đè env. Còn thiếu vài chỗ, xem B-47.
- **A-56:** luật một lời gọi tại một thời điểm và trạng thái lỗi không tự gọi đã đồng bộ ở spec.md:42 và 52–62, UC-01, design.md:226–227, TC-18 (d) và (e). Nhưng luật này sinh B-46.
- **A-57:** câu báo mới hợp với lý do (chunk cũ có thể đã mất sau deploy). Tải lại trang chỉ làm mất trạng thái trong bộ nhớ; token đã bị xóa khỏi thanh địa chỉ nên không bị đổi lại. Không có vấn đề.
- **A-58:** khớp code. LandingScreen.tsx:31 là `<strong>Đã có quán</strong>`, dòng 32 là câu phụ.

## Finding mới

### B-46 — Lời gọi tạo mã treo làm panel trống vô hạn; "timeout" không có giá trị và không có ca kiểm (chặn)

**Vị trí:** design.md:227, design.md:34 và 287; spec.md:42; usecases.md:31 và 48; testplan.md:370 và 382 (TC-18 (e)).

**Tình huống**
- Lời gọi làm mới lúc T0+270 giây không bao giờ trả về, ví dụ kết nối bị treo khi máy đổi mạng hoặc vừa thức dậy từ chế độ ngủ.
- Theo luật mới, tới T0+300 giây panel chỉ ẩn mã và không được gửi lời gọi nào khác.
- Trạng thái lỗi chưa xảy ra, nên không có nút "Thử lại". Panel không có mã, không có nút, không có câu trạng thái. Lối ra duy nhất là đóng Cài đặt rồi mở lại.
- Trước A-56, bước xét lại lúc hết hạn sẽ gửi lời gọi mới, nên luồng chết này là mới.

**Vì sao chặn**
- usecases.md:48 và design.md:287 nói timeout thì báo `PAIRING_UNAVAILABLE`, nhưng không nêu giá trị timeout cho `issueCode`.
- postgrest-js 2.108.1 không có timeout mặc định. Fetch dùng chung trong client.ts:41–47 cũng không có.
- Các port tương tự trong code đều tự đặt timeout: ownerRecoveryPort.ts:21, ownershipTransferPort.ts:29–30, ownerProvisioningPort.ts:28.
- Vì vậy một bản hiện thực không có timeout vẫn đạt mọi ca kiểm, mà vẫn treo panel. Đây là loại "ca kiểm không bác bỏ được hiện thực sai".

**Đề xuất sửa**
1. Đặt timeout cụ thể cho `issueCode`, ví dụ `.abortSignal(AbortSignal.timeout(N))`. Hết thời gian thì xử lý như lời gọi lỗi: hiện trạng thái lỗi với "Thử lại".
2. Chọn N cho khớp TC-18 (e): ca này giữ lời gọi 35 giây, nên N phải lớn hơn 35 giây; nếu không thì sửa lại (e).
3. Thêm TC-18 (f): mock không bao giờ trả về. Kỳ vọng: 0 lời gọi thêm trước mốc timeout; tới mốc timeout panel ở trạng thái lỗi; bấm "Thử lại" thì có 1 lời gọi.
4. Nêu câu hiện ở `pairing-panel-status` khi mã đã bị ẩn mà lời gọi còn chạy, ví dụ "Đang tạo mã mới…".

### B-47 — TC-23 (e) chưa nêu cách tách server smoke riêng (không chặn)

**Vị trí:** testplan.md:459, tasks.md:145.

**Tình huống**
- `playwright.config.ts` lấy test từ `testDir: "./tests/smoke"` và chạy server ở cổng 5175 với `strictPort`.
- Nếu file spec của (e) nằm trong `tests/smoke`, smoke hiện có (cờ tắt) cũng chạy nó và sẽ trượt.
- Nếu dùng lại `smokeWebServer` như owner-create, không chạy song song được với smoke mặc định vì trùng cổng.

**Đề xuất:** ghi rõ (e) dùng một config riêng có `testDir` riêng, như `playwright.owner-create.config.ts`, và chạy tuần tự hoặc dùng cổng khác. Nếu thêm script vào `package.json`, nhớ rằng hash của file này đã nằm trong danh sách cần cập nhật ở tasks.md:7.

### B-48 — design.md:34 còn ghi `signOut({ scope: "local" })` (không chặn)

**Vị trí:** design.md:34, so với design.md:291 và TC-12.

**Tình huống:** dòng 34 vẫn ghi gọi thẳng `signOut({ scope: "local" })`, trong khi dòng 291 và TC-12 đã đổi thành "đăng xuất cục bộ theo cách của `signOutLocally`" (authRepo.ts:53–67). Hai cách khác nhau ở chỗ `signOutLocally` coi việc đã thấy sự kiện `SIGNED_OUT` là đăng xuất thành công. Ở luồng ghép, sai khác này không gây lỗi vì máy còn chưa ghép, nhưng hai artifact đang nói hai kiểu.

**Đề xuất:** sửa dòng 34 cho cùng câu với dòng 291.

### B-49 — Hai chi tiết của phần sửa B-43 (không chặn)

**Vị trí:** design.md:294, testplan.md:222 và 232.

**Tình huống**
1. design.md:294 nói query tạm dừng khi "`navigator.onLine` là false". TanStack Query 5.101 không đọc `navigator.onLine`. `onlineManager` mặc định coi là có mạng và chỉ đổi khi nhận sự kiện `online`/`offline` của cửa sổ. Trên trình duyệt thật, hai thứ này đổi cùng lúc nên luồng không sai. Nhưng một test chỉ gán `navigator.onLine = false` mà không phát sự kiện `offline` sẽ thấy query vẫn chạy.
2. TC-12 (h4) ghi "dựng lại app với cùng bộ nhớ trình duyệt" nhưng chưa nói phải đặt lại `useAppStore.updateRequired` và `usePermissionSession.compatibilityBlocked`. Đây là store dùng chung trong module, nên remount không xóa chúng.

**Đề xuất:**
1. Sửa câu ở design.md:294 thành "khi trình duyệt đã phát sự kiện `offline`".
2. Ở (h4), ghi rõ: đặt lại các store trong bộ nhớ và tạo `QueryClient` mới, nhưng giữ nguyên localStorage và sessionStorage.

## Đã kiểm, không có finding

- Trạng thái lỗi không tự gọi lại ở mốc hết hạn lẫn lúc tab hiện lại: spec.md:42 và 60–62, design.md:226, TC-18 (d) đều khớp.
- Với lời gọi chạy lâu nhưng có trả về, TC-18 (e) bác bỏ được bản hiện thực gửi lời gọi chồng.
- usecases.md:150 giờ ghi trừ `WRITE_PROTOCOL_UNSUPPORTED` ra khỏi câu "màn ghép vẫn mở", khớp việc màn cập nhật thay cả app (App.tsx:35).
- Phần sửa không đổi hành vi nào ngoài phạm vi finding. Luồng key vẫn giữ nguyên (design.md:295).
