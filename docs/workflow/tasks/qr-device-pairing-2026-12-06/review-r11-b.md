Báo cáo reviewer B, vòng spec 11

Lưu nguyên văn báo cáo của subagent reviewer ngày 08/12/2026. AI điều phối chỉ thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: CHANGES_REQUESTED.** Còn một finding chặn là B-43.

Lượt review này bị ngắt giữa chừng do giới hạn sử dụng, rồi chạy tiếp trên cùng candidate. Mình chỉ đọc, không sửa file nào trong hai repo.

**Kiểm hash**
- Lúc bắt đầu: `sha256sum -c` trên manifest r11 cho 29/29 OK. Bản chụp `qrp-r11` cũng 29/29 OK.
- Đo lại lúc 08/12/2026 19:49:04 +0700: vẫn 29/29 OK. SHA của file manifest bắt đầu bằng `53af30feba9bcf82`. Repo docs ở HEAD `ada0307`, nhánh `docs-qr-device-pairing-20261206`, phần sửa chưa commit.
- `npx --no-install openspec validate add-qr-device-pairing --strict` trả "Change 'add-qr-device-pairing' is valid".

## Finding vòng 10 của B

| Finding | Trạng thái | Căn cứ |
|---|---|---|
| B-38 | Đã đóng phần vòng 10 nêu; lời mô tả mới sai, mở thành B-43 | Đã có đăng xuất theo cách của `signOutLocally` (design.md:291), ca TC-12 (h2) và lối "Quay lại". Code khớp: StorePairingScreen.tsx:58 chuyển về `landing`, App.tsx:65 chuyển máy đã ghép từ `landing` sang `passcode`. Riêng câu "khi mất mạng thì báo `PAIRING_UNAVAILABLE`" không khớp code, xem B-43. |
| B-39 | Đóng | TC-19 có lối quyết định khi chỉ Zalo bỏ phần `#…`, và yêu cầu ảnh lưu từ Zalo trên iPhone phải nhập được. design.md:236–245 giữ `accept` năm kiểu kèm lý do chuyển HEIC. |
| B-40 | Đóng | Câu 8 của proposal giới hạn PIN dẫn đúng code: permission-identity.sql:286–291 và 428–446; vai trò `pos_owner_recovery` kiểm ở dòng 434; permission-administration.sql:184–195 trả `noop`; owner-forgot-pin.sql:201–203 từ chối PIN trùng; `permission_change_own_pin` cần PIN hiện tại. Lối khôi phục của người vận hành giữ nguyên hash khi PIN trùng (dòng 288) nhưng luôn bắt đổi PIN. Proposal ghi đúng cách tính này. |
| B-41 | Đóng | Đã đổi thành "mỗi tab" ở spec.md:83, usecases.md:134, design.md:205 và traceability.md:31. Rủi ro nhiều tab có ở design.md:332; còn thiếu một kết quả, xem B-45 (không chặn). |
| B-42 | Đóng | design.md:218 khớp mappers.ts:92 (chỉ thay giá trị rỗng) và historyHelpers.ts:31–46 (rơi về UTC). TC-16 có ca `Mars/Base`. |

## Finding mới

### B-43 — Mất mạng sau `verifyOtp` ra màn yêu cầu cập nhật, không ra `PAIRING_UNAVAILABLE` (chặn)

**Vị trí**
- design.md:291, đoạn "Khi mất mạng, lời gọi đăng xuất có thể lỗi… adapter vẫn báo `PAIRING_UNAVAILABLE`… bấm "Quay lại"… màn nhập PIN".
- usecases.md:145–146: `WRITE_PROTOCOL_UNSUPPORTED` chỉ ghi nguyên nhân "Bản app cũ hơn hợp đồng server".
- testplan.md:219–220, 225, 228–229: TC-12 (h), (h2).
- traceability.md, dòng R5 "kể cả khi đăng xuất cũng lỗi, kiểm ở TC-QRP-12 (h), (h2)".
- tasks.md:136.

**Tình huống theo code @29852a5**
1. Trong `getStoreSession`, `getSession` chỉ đọc bộ nhớ trình duyệt. Lời gọi mạng đầu tiên là `requirePermissionContract` (authRepo.ts:79).
2. Hàm này đổi mọi `error`, kể cả lỗi mạng, thành `WRITE_PROTOCOL_UNSUPPORTED` (authRepo.ts:16–18).
3. postgrest-js 2.108.1 không ném lỗi khi fetch hỏng mà trả về `{ error: { message: "TypeError: …" } }` (dist/index.cjs:328–359).
4. Vì vậy mất mạng ngay sau `verifyOtp` luôn ra `WRITE_PROTOCOL_UNSUPPORTED`. Theo chính design.md:291 và tasks.md:136, màn ghép khi đó gọi `requireCompatibilityUpdate` và hiện "Phiên bản ứng dụng chưa tương thích…" (App.tsx:25–28), chứ không phải câu `PAIRING_UNAVAILABLE`.
5. Nhánh `PAIRING_UNAVAILABLE` cộng "Quay lại" chỉ xảy ra khi kiểm hợp đồng qua rồi mới lỗi ở `permission_get_store_session` (authRepo.ts:80–81). Ngay cả khi đó, nếu trình duyệt vẫn báo đang online, bước làm mới query phiên quán mà design dựa vào lại gọi `loadStoreSession`, rồi `requirePermissionContract`, rồi `QueryCache.onError` (AppProviders.tsx:29), và cũng mở màn cập nhật.

**Hệ quả**
- Kỳ vọng của TC-12 (h2) không đạt được trong một lần mất mạng thật.
- Một test thay `getStoreSession` bằng stub ném "lỗi mạng" chung chung vẫn đạt, nên ca này không bác bỏ được bản hiện thực làm đúng theo design.
- Không có lỗ hổng bảo mật và không có màn kẹt:
  - Màn cập nhật có nút "Tải lại ứng dụng". Chốt `updateRequired` chỉ nằm trong bộ nhớ, tải lại là hết.
  - Nếu đăng xuất cũng lỗi, sau khi tải lại có mạng, app vào màn nhập PIN của quán A.
  - Luồng Store Key hiện có cũng cư xử y hệt: `pairStore` gọi `getStoreSession`, lỗi đi vào `MutationCache.onError`; lúc khởi động là App.tsx:75–77.
- Mình vẫn xếp chặn vì đây là khẳng định sai về code và ca kiểm không bác bỏ được hiện thực sai.

**Đề xuất sửa**
1. Ở design.md:291 và usecases.md:145–146, ghi đúng:
   - Lỗi mạng ở bước kiểm hợp đồng ra `WRITE_PROTOCOL_UNSUPPORTED` và màn yêu cầu cập nhật. Đây là giới hạn sẵn có của `requirePermissionContract`, change này không sửa.
   - Lối ra là "Tải lại ứng dụng".
   - Ghi thêm vào mục Rủi ro.
2. Sửa TC-12:
   - (h) dùng `SupabaseAuthRepo` thật với fetch giả lập: `permission_get_contract` đạt, `permission_get_store_session` lỗi mạng.
   - (h2) nêu rõ lúc làm mới query thì mạng đã có lại, hoặc lúc mất mạng `navigator.onLine` là false.
   - Thêm (h4): lỗi mạng ở `permission_get_contract`, `/logout` cũng lỗi. Kỳ vọng: không có câu "Hãy quét lại mã QR…", hiện màn cập nhật, và sau khi tải lại có mạng thì vào màn nhập PIN quán A.
3. Nếu Linh muốn lỗi mạng ở đây hiện `PAIRING_UNAVAILABLE`, phải sửa `requirePermissionContract` để phân biệt lỗi fetch. Việc này ảnh hưởng toàn app nên cần Linh quyết riêng, không nên tự đưa vào change này.

### B-44 — Hai luật mâu thuẫn khi tab bị ẩn lúc mã hết hạn (không chặn)

**Vị trí:** spec.md:36 và 40; design.md:223 và 225.

**Tình huống**
- Tới mốc 270 giây thì đã đủ 30 phút không thao tác, nên máy giữ mã.
- Người dùng thao tác trong 30 giây cuối, rồi ẩn tab trước giờ hết hạn.
- Lúc mã hết hạn tab đang ẩn. Theo spec.md:40, máy phải "dừng làm mới và hiện nút".
- Khi tab hiện lại, spec.md:36 lại yêu cầu tự lấy mã mới, vì lần thao tác gần nhất chưa tới 30 phút.
- Hai luật cho hai kết quả khác nhau, và TC-18 chưa có ca nào chốt.

**Đề xuất:** ghi rõ khi tab đang ẩn lúc mã hết hạn thì theo luật tab ẩn (spec.md:36, design.md:225). Thêm một ca TC-18 cho đúng thứ tự thao tác trên.

### B-45 — Rủi ro nhiều tab còn thiếu một kết quả (không chặn)

**Vị trí:** design.md:332.

**Tình huống**
- Bullet hiện chỉ nêu kết quả "một tab báo lỗi, tab kia mất phiên".
- Nếu hai lượt không trùng đúng lúc kiểm số quán, cả hai đều báo thành công. Phiên lưu trên trình duyệt là của quán ghép sau.
- Tab ghép trước không nhận `SIGNED_OUT`. client.ts:56–58 chỉ xóa token nhân viên khi gặp `SIGNED_IN` của quán khác. Giao diện của tab đó chuyển theo quán ghép sau khi query phiên quán làm mới.
- Không lộ dữ liệu sang người không có key hoặc mã, vì cùng một người đã nhập cả hai.

**Đề xuất:** thêm câu mô tả kết quả này. Diễn đạt lại câu "Không tab nào giữ được phiên của quán sai" thành: mỗi lượt chỉ báo thành công khi phiên lúc kiểm đúng số quán; sau đó mọi tab dùng phiên ghép sau cùng.

## Đã kiểm, không có finding

- **Bảng điều phối 9 dòng:**
  - Thứ tự khớp App.tsx:56–58 (effect khôi phục chạy trước), App.tsx:84–97 (màn tạm ngưng được vẽ trước) và useRotatedStorePairing.ts:19–20.
  - Lối rời màn tạo quán có thật: "Quay lại" ở bước đầu (OwnerCreateRequestScreen.tsx:324); "Trang đầu" (:304) và "Ghép thiết bị" (:270) ở màn tra được khôi phục; bản không bật tạo quán có "Quay lại" (CreateStoreScreen.tsx:22).
  - TC-14 (h1)–(h4) đi đúng các dòng 4, 5, 6 và 9.
- **Chu kỳ 270/300 giây:** spec, usecases và TC-18 (a''') nhất quán. T0+31:30 là mốc 1890 giây; thao tác lúc 31:45; mã hết hạn lúc 32:00.
- **Mười mã `PAIRING_*`:** bảng mã lỗi ở design.md:259–268 có đúng 10 mã, khớp tasks.md.
- **`PAIRING_IMAGE_READER_UNAVAILABLE`:** design, spec R6, usecases, TC-13 (r), tasks và traceability đồng bộ.
- **Thứ tự đăng xuất trước khi bật chốt cập nhật:** đúng như design. Thứ tự này bắt buộc, vì sau khi chốt bật, client.ts:20 từ chối mọi request tới Supabase, kể cả `/logout`.
- **Chuẩn hóa IPv4 dạng `::ffff:`:** vòng này không đổi. TC-17 bước 9 vẫn khớp quy tắc gộp `::ffff:0:0/96` về /32.
