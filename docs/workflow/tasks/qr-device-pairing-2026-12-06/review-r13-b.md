Báo cáo reviewer B, vòng spec 13

Lưu nguyên văn báo cáo của subagent reviewer ngày 09/12/2026. AI điều phối chỉ thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: CHANGES_REQUESTED.** B-47, B-48, B-49 đã đóng. B-46 và E-15 mới đóng một phần. Phần sửa sinh hai finding chặn (B-50, B-51) và ba ghi chú không chặn (B-52…B-54).

Lượt review này bị ngắt giữa chừng do giới hạn sử dụng, rồi chạy tiếp trên cùng candidate. Mình chỉ đọc, không sửa file nào trong hai repo. Để đối chiếu báo cáo vòng 12 nguyên văn, mình ghi một file tạm ngoài repo: `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\my-r12-b.md`.

**Kiểm hash**
- Lúc bắt đầu (08/12/2026 20:09:00 +0700): `sha256sum -c` trên manifest r13 cho 33/33 OK. Bản chụp `qrp-r13` cũng 33/33 OK. SHA của file manifest bắt đầu bằng `dc9f6ac391f0ab8d`. Repo docs ở HEAD `ada0307`, nhánh `docs-qr-device-pairing-20261206`.
- Sau khi chạy tiếp (09/12/2026 07:28:41 +0700) và lúc kết thúc (09/12/2026 07:29:57 +0700): vẫn 33/33 OK.
- `openspec validate add-qr-device-pairing --strict` trả "Change 'add-qr-device-pairing' is valid".
- `review-r12-b.md` khớp nguyên văn báo cáo vòng 12 của mình. Chỉ khác một dòng ghi chú của điều phối, chèn sau dòng tiêu đề.

## B-46…B-49 và E-15

| Finding | Trạng thái | Căn cứ |
|---|---|---|
| B-46 | Đóng một phần, phần còn lại mở thành B-50 | Đã có thời gian chờ 20 giây, câu "Đang tạo mã QR…", bỏ kết quả khi đóng panel, và TC-18 (e), (f), (f'), (g). TC-18 (e) giờ giữ lời gọi 18 giây (285→303), dưới 20 giây. `.abortSignal` có trong postgrest-js 2.108.1 (index.cjs:982–1030). Khi hết giờ, lỗi được trả trong `error` chứ không ném (index.cjs:328–365), nên adapter đổi được thành `PAIRING_UNAVAILABLE`. Nhưng tín hiệu hủy không phủ bước supabase-js lấy access token trước khi gọi fetch, xem B-50. |
| B-47 | Đóng | TC-23 (e) và tasks T07 khớp playwright.owner-create.config.ts: `testDir` riêng, dùng lại `smokeWebServer` với env thêm cờ, cùng cổng 5175 với `strictPort`. |
| B-48 | Đóng | design.md:34 đã đổi sang đăng xuất theo cách của `signOutLocally`. |
| B-49 | Đóng | design.md:297 giờ ghi đúng: TanStack Query theo sự kiện `offline`/`online` qua `onlineManager`. TC-12 (h4) đã nêu đặt lại `useAppStore`, `usePermissionSession`, tạo `QueryClient` mới và giữ storage. |
| E-15 | Đóng phần POST; câu so với luồng Store Key sai, mở thành B-51 | POST có 20 giây chờ, dài hơn 15 giây của cổng (`api/owner-otp.js:89`). Cách gọi giống ownerRecoveryPort.ts:18–21. Hết giờ thì không tự chạy lại; TC-12 (i) kiểm điều này, và luật tự chạy lại ở design.md:206 chỉ áp cho lỗi `verifyOtp`. `verifyOtp` của auth-js không nhận signal, và `_request` của auth-js không có thời gian chờ. Nhưng câu "Luồng Store Key hiện có cũng vậy" trong mục Rủi ro không đúng code, xem B-51. |

**Nhận xét A-59…A-63 trong phạm vi của B**
- **A-59:** dòng `PAIRING_UNAVAILABLE` của bảng mã lỗi giờ loại trừ bước kiểm hợp đồng, khớp design.md:296 và authRepo.ts:15–18. Không còn mâu thuẫn.
- **A-60:** TC-18 (d1) giữ tab hiển thị suốt nên bác bỏ được bản hiện thực quên điều kiện "không ở trạng thái lỗi" khi mã hết hạn. (d2) kiểm lúc tab hiện lại.
- **A-61:** gộp với B-46, xem bảng trên và B-50.
- **A-62:** câu ở UC-03 khớp App.tsx:75–81.
- **A-63:** QRP-T00 có việc chờ Linh xác nhận. Không có vấn đề.

## Finding mới

### B-50 — Thời gian chờ 20 giây không phủ bước lấy access token của supabase-js (chặn)

**Vị trí:** design.md:34 và 228; spec.md:42 và kịch bản "Lời gọi làm mới không trả về"; testplan.md:374 và 390 (TC-18 (f)).

**Tình huống**
1. `.abortSignal(signal)` chỉ được truyền vào `fetch`. Trước đó, `fetchWithAuth` của supabase-js chờ `getAccessToken()`, tức `auth.getSession()` (supabase-js index.cjs:293–294, 792–797).
2. Nếu access token đã hết hạn, ví dụ máy tính vừa thức dậy sau hơn một giờ ngủ, `getSession` gọi refresh token qua mạng (GoTrueClient.js `__loadSession`, `_callRefreshToken`). Lệnh `_request` của auth-js không có signal và không có thời gian chờ.
3. Nếu yêu cầu refresh bị treo, lời gọi tạo mã vẫn treo quá 20 giây. Panel lại kẹt ở "Đang tạo mã QR…", không có nút: đúng luồng chết của B-46.
4. Vì vậy câu ở design.md:228 "lời gọi làm mới luôn kết thúc trước khi mã cũ hết hạn" và câu SHALL ở spec.md:42 không đúng với cơ chế được chỉ định. Ở đây có cả khẳng định sai về hành vi thư viện, lẫn ca kiểm không bác bỏ được hiện thực sai: TC-18 (f) chỉ làm treo fetch của RPC, nên bản hiện thực chỉ dùng signal vẫn đạt.

**Đề xuất sửa**
1. Đặt hạn 20 giây cho cả lời gọi `issueCode`: một bộ hẹn giờ `setTimeout` gọi `AbortController.abort()` rồi reject bằng `PAIRING_UNAVAILABLE`, chạy đua với lời gọi bằng `Promise.race`. Kết quả về muộn thì bỏ qua.
2. Thêm TC-18 (f''): `auth.getSession` không bao giờ trả về. Kỳ vọng: tới 20 giây `issueCode` báo `PAIRING_UNAVAILABLE`.
3. Sửa câu ở design.md:228 cho khớp.

Cách này dùng `setTimeout`, nên còn gỡ luôn vướng mắc với đồng hồ giả ở B-54.

### B-51 — Mục Rủi ro mô tả sai luồng Store Key hiện có, che một thay đổi hành vi (chặn)

**Vị trí:** design.md:341 (Rủi ro "Lượt ghép chờ lâu ở bước nhận phiên"); liên quan spec.md:101 và usecases.md:136.

**Tình huống**
1. Design viết: "Luồng Store Key hiện có cũng vậy: … màn ghép tắt nút trong lúc chờ (StorePairingScreen.tsx dòng 51)".
2. Code @29852a5 khác: biến `loading` ở dòng 51 chỉ tắt nút "Ghép thiết bị" (dòng 95) và nút quên key (dòng 102). "Quay lại" (dòng 58) và "Chưa có quán? Tạo quán mới" (dòng 105) chỉ tắt khi `rePairingStore`, nên vẫn bấm được khi `pairMutation` đang chờ.
3. Change này, theo spec.md:101 và usecases.md:136, tắt cả các nút rời màn ghép trong mọi lượt ghép, kể cả lượt bằng Store Key. Hiện không có thời gian chờ cho `signInWithPassword`, `verifyOtp` và `getStoreSession`.
4. Vì vậy, khi mạng treo, change này bỏ mất lối "Quay lại" mà luồng Store Key hiện đang có; lối ra duy nhất còn lại là tải lại trang. Đây là khẳng định sai về code, và nó che một thay đổi hành vi ngoài phạm vi QR.

**Đề xuất sửa**
1. Sửa design.md:341 cho đúng: hiện nay "Quay lại" vẫn dùng được trong lúc chờ; change này tắt nút đó và chỉ còn lối tải lại trang.
2. Chọn một hướng và ghi lại:
   - (a) Chấp nhận thay đổi, ghi vào việc chờ Linh xác nhận ở QRP-T00 như A-63, và thêm ca kiểm cho lối tải lại trang.
   - (b) Đặt một hạn tổng cho lượt ghép ở UI. Hết hạn thì kết thúc lượt và bật lại nút. Khi đó phải nêu cách xử lý kết quả về muộn, vì phiên có thể đã được ghi vào storage.

### B-52 — Câu "tối đa hai mã của cùng panel còn hiệu lực" không còn đúng (không chặn)

**Vị trí:** design.md:224 và 230.

**Tình huống**
- Lời gọi bị hủy lúc 20 giây có thể đã được server chạy xong. RPC chỉ xóa mã đã hết hạn và không giới hạn số mã còn hạn (design.md:76–97).
- Kết quả của lời gọi bị bỏ khi đóng panel cũng vậy.
- Ví dụ: làm mới lúc T0+270 hết giờ ở T0+290 dù server đã tạo mã; bấm "Thử lại" lúc T0+291. Từ T0+291 tới T0+300, cùng một panel có ba mã còn hạn.
- Không có rủi ro bảo mật: token 32 byte của mã mồ côi không được hiện hay lưu ở đâu. Giới hạn 30 yêu cầu trong 10 phút chỉ áp cho bước đổi mã nên không bị ảnh hưởng.

**Đề xuất:** sửa câu thành "mỗi lúc có tối đa hai mã được panel hiện hoặc vừa thay; mã của lời gọi bị hủy hay bị bỏ có thể còn hiệu lực tới hết 300 giây nhưng không ai thấy token".

### B-53 — TC-18 (g) chưa kiểm trường hợp mở lại trước khi lời gọi cũ trả về (không chặn)

**Vị trí:** testplan.md:376 và 392; design.md:230.

**Tình huống**
- Trong (g), lời gọi cũ trả về lúc T0+8, trước khi mở lại lúc T0+10.
- Nếu bản hiện thực giữ lời gọi trong một cache dùng chung, ví dụ một `useQuery` có key cố định, thì khi mở lại lúc lời gọi cũ còn chạy, lời gọi đó được dùng lại. Kết quả: 0 lời gọi mới, và panel hiện kết quả cũ, trái với "mở lại thì tạo mã như lần mở đầu".
- (g) hiện tại không bắt được lỗi này.

**Đề xuất:** thêm (g'): đóng lúc T0+5, mở lại lúc T0+6, lời gọi cũ trả về lúc T0+8, lời gọi mới trả về lúc T0+9. Kỳ vọng: có 1 lời gọi mới, và panel chỉ hiện mã của lời gọi mới.

### B-54 — Đồng hồ giả không điều khiển được `AbortSignal.timeout` trong môi trường test (không chặn)

**Vị trí:** testplan.md:223 và 234 (TC-12 (i)); 374 và 390 (TC-18 (f)); design.md:34.

**Tình huống**
- Hai ca này dùng "đồng hồ giả", trong khi design chỉ định `AbortSignal.timeout(20_000)`.
- vitest 4.1.10 trong môi trường jsdom giữ `AbortSignal` của Node (chunks/index.DC7d2Pf8.js:594–614). Fake timers đi kèm vitest không giả `AbortSignal.timeout` (chunks/test.DNmyFkvJ.js chỉ nhắc `AbortSignal` ở dòng 1074, không có trong danh sách hàm được giả).
- Vì vậy tua đồng hồ giả không làm request bị hủy. Test sẽ phải chờ 20 giây thật, vượt timeout mặc định 5 giây của vitest, hoặc người viết test sẽ thay `AbortSignal.timeout` bằng mock. Cách mock không còn kiểm đúng giá trị 20 000 ms.

**Đề xuất:** dùng `AbortController` cộng `setTimeout` (khớp đề xuất ở B-50), hoặc cho tiêm bộ tạo signal. Thêm kỳ vọng: lúc 19 999 ms chưa hủy, lúc 20 000 ms thì hủy.

## Đã kiểm, không có finding

- **POST đổi mã bị hủy sau khi server đã đếm hoặc đã đổi mã:** client báo `PAIRING_UNAVAILABLE` và không tự chạy lại.
  - Lần quét lại được đếm thêm một lần vào giới hạn 30 yêu cầu trong 10 phút; đây là giới hạn đúng thiết kế.
  - `redeem_count` chỉ để ghi nhận, không có giới hạn theo số lần đổi (design.md:53, 109).
  - Token đăng nhập đã sinh nhưng không dùng sẽ tự hết hạn, như design.md:324 đã ghi.
- **Lời gọi trả về sau khi đóng panel:** design.md:230 và TC-18 (g) phủ trường hợp này; phần còn thiếu ghi ở B-53.
- Phần sửa không đổi hành vi nào khác ngoài các điểm đã nêu ở B-51.
