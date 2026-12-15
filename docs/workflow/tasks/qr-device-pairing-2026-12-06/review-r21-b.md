Báo cáo reviewer B, vòng spec 21

Lưu nguyên văn báo cáo của subagent reviewer ngày 12/12/2026. AI điều phối chỉ khôi phục các ký tự bị mã hóa khi chuyển (`&lt;`, `&gt;`) và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: CHANGES_REQUESTED.** Có hai finding chặn, B-65 và B-66. Cả hai đều là ca kiểm không bác bỏ được hiện thực sai ở phần mới của vòng 21. Lập luận đóng khe giữa đổi mã và cấp phiên đúng với code.

**Ghi chú lượt chạy.** Lượt review bị ngắt vì giới hạn sử dụng, rồi chạy tiếp trên cùng candidate. Manifest `qrp-candidate-r21.sha256` có SHA bắt đầu bằng `81fd69b50f101d9f`. Đã kiểm 50/50 OK ba lần: 10:15:01, 11:51:50 và 11:59:20 ngày 12/12/2026 (+0700). HEAD docs là `b4724d6`, có 10 file sửa chưa commit (+412/−240). Code đối chiếu ở `29852a5`, worktree sạch. `openspec validate add-qr-device-pairing --strict` báo hợp lệ. Mình không sửa file nào trong repo.

## Kết quả kiểm theo yêu cầu

**1. Chứng minh đóng khe (design 115–127).**
- Lập luận đúng với code:
  - Pha `dispatch` chỉ chạy khi lượt đổi key đang `pending` (claim, rotation.sql 225–238).
  - `key_generation` chỉ tăng ở pha publish (342–360).
  - Không có đường xóa hay hủy dòng `pending`: grep không thấy `delete`, và `status` chỉ có ba giá trị.
  - Lượt bị cảnh báo vận hành (`operator_alerted_at`) vẫn `pending`, nên bước kiểm lại luôn trả `INVALID`. Đây là hướng an toàn.
  - Phiên insert song song với lệnh xóa phiên của `updateUserById` cũng được che, vì lúc đó lượt vẫn `pending`.
  - Qua đường QR, không còn cách nào để phiên sống qua lượt đổi key.
- Các dòng dẫn đều đúng: rotation.sql 41–42, 114–119, 137, 215, 266, 279, 331; forgot.sql 87, 140; index.ts 40, 59, 62–90, 87.
- Ghi chú volatile/snapshot đúng với READ COMMITTED. TC-09 (f1) bác bỏ được hiện thực gộp khóa và kiểm `pending` trong một câu lệnh: dòng quán chỉ bị khóa, không bị cập nhật, nên không có EvalPlanQual và câu lệnh giữ snapshot cũ.
- Quan sát ngoài phạm vi change: luồng Store Key có thể có race có sẵn. Đăng nhập bằng key cũ được xác thực trước lúc đổi mật khẩu, rồi insert phiên sau lệnh xóa phiên. Mình suy theo hiểu biết về GoTrue, chưa kiểm. Race này không do change QR tạo ra.

**2. Edge bước 1–11.**
- Thứ tự đúng, chỉ thử lại bước 5–7, có thu hồi phiên ở mọi nhánh lỗi sau `verifyOtp`.
- Token đăng nhập dùng một lần không rời Edge. Có `Cache-Control: no-store` và cấm log token.
- Cách dùng client anon riêng cho `verifyOtp` và thu hồi phiên khớp mẫu `verifyPassword` có sẵn.
- Rủi ro phiên không ai giữ (design 387) đã ghi đủ.
- Giới hạn tần suất verify của Auth xem B-69.

**3. Cổng `/api/owner-otp`.** Phản hồi chỉ giữ ba trường và TC-27 (a) kiểm bằng `deepEqual`, nên loại được `tokenHash`, `email_otp`, `action_link`. Mẫu kiểm token hợp lý; ghi chú về ca kiểm ở B-70.

**4. Client.**
- Lỗi `setSession`: TC-12 (n) đúng hướng.
- Luồng tạo quán không tự ghi phiên (`CreateStoreScreen`, `OwnerCreateRequestScreen` chỉ chuyển sang `storePairing`). Mọi chỗ ghi phiên vì vậy đi qua `pairStoreForSession` hoặc `pairStoreByCodeForSession`.
- Query nhân viên chỉ chạy khi đã ghép, và realtime chỉ chạy khi có phiên nhân viên. Vì vậy không đường nào đọc phiên cũ trước bước dọn.
- Còn hở ở nhánh bước dọn lỗi trong lượt ghép (B-66), và ở trường hợp không ghi được sessionStorage (B-67).

**5. Các ca kiểm.**
- TC-18 viết lại trên mốc 300 giây: mình tính lại các mốc của (a), (a'), (a''), (b), (b'), (b''), (d1), (d2), (e), (f'), (h). Tất cả đúng. Riêng (h) và TC-03 (a) bác bỏ được kiểu làm mới sớm 30 giây.
- TC-07 (f5-d) bác bỏ được hiện thực không chờ bước dọn xong.
- TC-25 (a), (f) và TC-27 (a), (c) hợp lý.
- TC-29 đã bỏ (c), không còn chỗ nào dẫn tới nó.

**6. Bỏ điều kiện PIN ở QRP-T15/T16.**
- Rủi ro chấp nhận ghi đủ thời điểm (Preview từ T15, domain chính từ T16), phạm vi (mọi quán dùng database staging) và PIN chủ quán.
- Quyền vẫn giữ: T01 và T15 có hiệu lực sau khi QRP-T00 duyệt; bước cần secret do Linh làm; T16 Linh tự chạy workflow và tự duyệt environment.

**7. `review-r20-b.md`.** Bản lưu đúng nguyên văn báo cáo vòng 20 của mình. Chỉ khác dòng ghi chú của điều phối và dấu xuống dòng cuối file.

## Finding mới

**B-65 — chặn.**
- **Vị trí:** design.md:116–117, design.md:140; testplan.md:176–183, 193; testplan.md:113, 129.
- **Vấn đề:** Bước kiểm thế hệ key không có ca kiểm nào bắt được hiện thực sai.
  - Phía SQL: viết tự nhiên là `stores.key_generation <> p_key_generation`. Khi `p_key_generation` là null, biểu thức trả null, nhánh `INVALID` không chạy và hàm trả `ok`.
  - Phía Edge: bước 4 nhận `keyGeneration` mà không kiểm kiểu. TC-07 (c) chỉ đếm số lời gọi, không kiểm Edge có truyền đúng `storeId` và `keyGeneration` của `pairing_redeem_code` hay không.
- **Tình huống:** Edge truyền null, và một lượt đổi key bắt đầu sau bước đổi mã rồi tới `applied`/`completed` trước bước kiểm lại. Khi đó không còn dòng `pending` và phép so thế hệ bị bỏ qua. Phiên tạo sau pha `dispatch` được trả cho điện thoại và sống qua lượt đổi key. Đây đúng là khe vòng 21 định đóng, và mọi ca hiện có vẫn đạt.
- **Đề xuất:**
  - Design: hàm kiểm lại trả `INVALID` khi `p_store` hoặc `p_key_generation` là null (dùng `is distinct from`).
  - Edge kiểm kết quả đổi mã: `storeId` là uuid, `storeNo` và `keyGeneration` là số nguyên dương. Sai thì trả `PAIRING_UNAVAILABLE`, không gọi `generateLink`.
  - Thêm TC-09 (e8): `p_key_generation` null trả `INVALID`.
  - TC-07 (c): lời gọi kiểm lại mang đúng `storeId` và `keyGeneration` do bước đổi mã trả, và có đúng 1 lời gọi `pairing_redeem_code`.
  - Thêm ca đơn vị Edge: bước đổi mã trả thiếu hoặc null `keyGeneration` thì 0 lời gọi `generateLink`.

**B-66 — chặn.**
- **Vị trí:** design.md:236, 238; spec.md:103; testplan.md:121–125, 136–139.
- **Vấn đề:** Spec bắt buộc gỡ phiên trước khi bắt đầu lượt ghép mới, nhưng chưa định nghĩa khi bước gỡ lỗi trong `pairStoreForSession` hoặc `pairStoreByCodeForSession`. Bước 5 của design chỉ mô tả nhánh query. Không ca nào kiểm nhánh này: (f5-c) chỉ kiểm `loadStoreSession`, còn (f5-d) chỉ kiểm khi gỡ thành công. Code đã có tiền lệ nuốt lỗi gỡ phiên rồi ghép tiếp (useRotatedStorePairing.ts:34).
- **Tình huống:**
  - Dấu còn, `POST /logout` lỗi một lần, hiện thực nuốt lỗi và vẫn đăng nhập quán B.
  - Mutation làm mới query phiên quán. `loadStoreSession` thấy dấu còn và gỡ lại, lần này thành công, nên gỡ mất phiên vừa ghép.
  - Người dùng thấy màn PIN rồi bị đẩy về màn chào, hoặc sang màn tạo quán theo dấu.
  - Với đường QR, lượt ghép còn tốn một lần đổi mã và một lượt của giới hạn theo IP.
- **Đề xuất:**
  - Ghi rõ: bước dọn lỗi trong hai hàm ghép thì ném lỗi, không gọi `signInWithPassword` hay `POST /api/owner-otp`, và giữ dấu.
  - Chọn câu báo lỗi trên màn ghép. Câu mặc định của `AUTH_REQUIRED` hiện trùng câu báo key sai.
  - Thêm (f5-e) cho key và cho mã: `/logout` lỗi mạng thì 0 `POST /auth/v1/token`, 0 `POST /api/owner-otp`, dấu còn, storage còn phiên cũ.

**B-67 — không chặn.**
- **Vị trí:** spec.md:103, 123–125; design.md:236, 386.
- **Vấn đề:** Scenario của spec ghi không điều kiện rằng máy không vào màn PIN. Design 386 lại chấp nhận vào màn PIN khi không ghi được dấu vào sessionStorage.
- **Đề xuất:** Đưa ngoại lệ này vào QRP-R5 và vào điểm 2 của DEC-QRP-14 để Linh xác nhận, vì nó chạm yêu cầu "tránh chạy ngầm". Hoặc chọn cách dự phòng khác, ví dụ ghi dấu vào query của URL khi gọi `location.replace`.

**B-68 — không chặn.**
- **Vị trí:** design.md:237, 384.
- **Vấn đề 1:** Dấu tồn tại tới khi gỡ thành công. Vì vậy bước dọn ở tab A có thể gỡ phiên mà tab B ghép từ lâu, không chỉ phiên ghép "đúng lúc đó" như design 384 viết. Khi đó tab B nhận câu về việc đổi Store Key ở `StoreSessionLoss`, gây hiểu nhầm.
- **Vấn đề 2:** Màn đích `createStore` áp ở "lần đọc đầu tiên trả chưa ghép". Lần đọc này có thể tới muộn sau khi gỡ lỗi rồi thử lại, lúc người dùng đã chuyển sang màn khác.
- **Đề xuất:** Sửa câu ở 384. Chỉ mở màn đích khi màn hiện tại vẫn là màn chào; nếu người dùng đã đổi màn thì bỏ màn đích.

**B-69 — không chặn.**
- **Vị trí:** design.md:143, 164, 388.
- **Vấn đề:** Bộ đếm verify của Auth dùng chung cho mọi quán. Người giữ một mã hợp lệ, gửi từ nhiều IP hoặc nhiều mạng IPv6 /64, có thể làm cạn bộ đếm. Khi đó QR không ghép được ở mọi quán. Bước 7 còn thử lại cả khi Auth trả 429, làm tốn gấp đôi.
- **Đề xuất:** Không thử lại khi `verifyOtp` trả 429. Ghi rõ rủi ro từ chối dịch vụ chéo quán ở mục Rủi ro.

**B-70 — không chặn.**
- **Vị trí:** testplan.md:570, 255, 176–183.
- **TC-27 (c):** hiện thực sai `split(".").length === 3` vẫn đạt. Nên thêm `accessToken` có phần rỗng và có ký tự ngoài base64url.
- **TC-12 (n):** cần ghi JWT có `exp` sau giờ của đồng hồ giả, để `setSession` đi qua `GET /user` chứ không sang nhánh làm mới phiên.
- **TC-09 (e):** chưa có ca lượt đổi key `applied` với thế hệ hiện tại. Hiện thực sai coi `applied` là đang đổi key vẫn đạt (sai này chỉ chặn nhầm, không mở lỗ). Nên thêm ca trả `ok` cho cả bước kiểm lại và bước đổi mã.

Mình không ghi Store Key, token, mã ghép hay PIN thật nào trong báo cáo. File tạm chỉ nằm ngoài repo, gồm `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\my-r20-b.md` và `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\extract_r20.py`.
