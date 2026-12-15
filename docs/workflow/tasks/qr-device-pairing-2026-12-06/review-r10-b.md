Báo cáo reviewer B, vòng spec 10

Lưu nguyên văn báo cáo của subagent reviewer ngày 08/12/2026. AI điều phối chỉ khôi phục các ký tự bị mã hóa khi chuyển (`&lt;`) và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kiểm manifest.**
- Manifest `C:/Users/nguye/AppData/Local/Temp/claude/s/992633370098/scratchpad/qrp-candidate-r10.sha256` có SHA-256 bắt đầu bằng `254e6b095bb8e350`, đúng như điều phối nêu.
- **Đầu vòng:** `sha256sum -c` từ gốc `D:/Workspace/pos-cafe-de-tai-docs-local` cho 27/27 OK. Kiểm cùng manifest trong `qrp-r10/` cũng 27/27 OK.
- **Cuối vòng:** đo lại vẫn 27/27 OK, HEAD vẫn `ada0307`. `git status` có 9 file sửa, đúng 9 artifact và hồ sơ đã đổi so với `ada0307`.

Tôi chỉ đọc, không sửa file nào, không gọi mạng, không chạm Supabase hay staging. Code đối chiếu ở worktree `main@29852a5`. Hành vi của supabase-js được đọc từ `@supabase/auth-js` 2.108.1, đúng bản khóa trong `package-lock.json:1128-1129`.

**Kết luận: APPROVE.** Không có finding chặn. Có năm ghi chú mới không chặn, B-38 đến B-42.

## Bảng kiểm E-01 đến E-14 và A-45

| Mục | Trạng thái | Căn cứ |
|---|---|---|
| E-01 | Đóng | Đồng bộ giữa R5, UC-03, UC-04, design (bảng đối chiếu và dòng 8 bảng điều phối), T07, T11 và TC-07 (f1)–(f3). Dẫn chứng `StorePairingScreen.tsx` dòng 58, 84, 105 (`disabled={rePairingStore}`) đúng. (f1) bác bỏ được hiện thực vẫn đổi mã khi đang ghép bằng key; (f3) bác bỏ được hiện thực đổi token từ link thay cho token từ ảnh. Lượt ghép chỉ tính trong một tab (B-41). |
| E-02 | Đóng | Câu mới thống nhất ở design (Mã lỗi mới), UC-03 và TC-12. |
| E-03 | Đóng | Xem mục "Nhận xét chi tiết" bên dưới. |
| E-04 | Đóng | Xem mục "Nhận xét chi tiết" bên dưới. |
| E-05 | Đóng | Xem mục "Nhận xét chi tiết" bên dưới. |
| E-06 | Đóng | Dòng 1 của bảng điều phối áp cho mọi lúc `screen === "createStore"` và chỉ xét sau effect khôi phục. Dẫn chứng `App.tsx` dòng 56–58 đúng. TC-14 (h1) có cả chiều ngược lại (sau "Quay lại" có đúng 1 lượt đổi mã). TC-14 (h2) dựng được vì sessionStorage còn qua lần điều hướng trong cùng tab. |
| E-07 | Đóng | Dẫn chứng `App.tsx` dòng 132 và `StorePairingScreen.tsx` dòng 72 đúng. TC-23 (a) và (d) kiểm cả khi cờ tắt và khi cờ bật. |
| E-08 | Đóng, còn ghi chú B-39 | Đã ghi rủi ro và thêm dòng hướng dẫn. Tiêu chí đạt của TC-19 có thể khóa QRP-T15. |
| E-09 | Đóng, còn ghi chú B-38 | Hướng sửa đúng. Khi lỗi mạng, `signOut({ scope: "local" })` có thể không xóa được phiên. |
| E-10 | Đóng | Giới hạn của bản Preview và ảnh có nhiều mã QR đã ghi ở UC-04, design và điều kiện chung của testplan. |
| E-11 | Đóng, còn ghi chú B-42 | Câu so sánh với `mappers.ts` dòng 92 chưa đúng. Phần quy định thì rõ. TC-05 (`ghep-may-quan-12345-1505.png`) và TC-03 ("15:09") khớp T0 = 15:00 giờ quán. |
| E-12 | Đóng | Câu "tới mốc làm mới máy nhận `PAIRING_ROTATION_PENDING` hoặc `AUTH_REQUIRED`" khớp bước 3 và bước 4 của RPC tạo mã. |
| E-13 | Đóng | Đã thêm lối ghép bằng Store Key khi tắt nhanh. |
| E-14 | Đóng, còn ghi chú B-40 | Dẫn chứng câu 8 đúng: `private.permission_admin_execute` (permission-administration.sql dòng 45, PIN mới ở 185) và `public.owner_verify_pin_reset_otp` (owner-forgot-pin.sql dòng 150–220, đổi PIN ở 208, thu phiên ở 210). Câu 8 còn thiếu một lối đặt PIN mới. Câu 9 hợp lý. |
| A-45 | Đóng | DEC-QRP-13 đã có cách tìm, kèm DEC-QRP-03, mục Phụ thuộc, ghi chú R11 trong traceability, và proposal PIN (Why, Phụ thuộc, DEC-PIN-02). |

### Nhận xét chi tiết

**E-03 (làm mới khi mã còn 30 giây, hai mã cùng còn hiệu lực).**
- **Thống nhất giữa các artifact:** DEC-QRP-11 mục 11.8, R2, UC-01, design mục Panel, T09, TC-03 và TC-18 ghi cùng một cách làm.
- **Rủi ro:** không mở thêm rủi ro.
  - Hạn 300 giây của mỗi mã không đổi.
  - Mã cũ không được dùng lâu hơn trước, chỉ là mã mới ra sớm 30 giây.
  - Với lưới 270k giây, lần làm mới cuối rơi vào T0+27:00, nên mã cuối còn hiệu lực tới T0+32:00. Trước đây mức tối đa là khoảng 35 phút.
- **DEC-QRP-03 vẫn đúng:**
  - Câu "khoảng 35 phút" vẫn là cận trên.
  - "Không giới hạn số máy" và "chỉ đổi key mới hủy sớm" không đổi.
  - Câu "tối đa hai mã của cùng panel" đúng, kể cả nhánh tab ẩn rồi hiện lại và nhánh "Thử lại".
- **TC-03 bắt được hiện thực sai:**
  - (c) bắt hiện thực xóa mã chưa hết hạn khi tạo mã mới ("Mã cấp lúc T0 vẫn còn").
  - (b) kiểm mã cũ còn đổi được ở T0+299 giây.
- **Phép tính ở TC-18 đúng:**
  - (a): 6 lời gọi từ 270 đến 1620 giây; ở 1890 giây không có lời gọi.
  - (a') và (a''): biên đúng 1800 giây được xét đúng.
  - (b''): còn 15 giây thì làm mới ngay.

**E-04 (IPv4 dạng IPv6 ánh xạ).**
- **SQL:** cách đổi làm được trong Postgres. Ví dụ: kiểm `p_source_ip << '::ffff:0:0/96'`, rồi `'0.0.0.0'::inet + (p_source_ip - '::ffff:0.0.0.0'::inet)`. Kết quả là IPv4 /32, thỏa ràng buộc `check` của `source_net`.
- **TC-17 bước 9 bác bỏ được cả hai lỗi:**
  - Nếu không đổi, `::ffff:192.0.2.10` và `::ffff:192.0.2.11` sẽ cùng rơi vào mạng `::/64`, còn `192.0.2.10` đếm riêng. Kết quả khác mong đợi, nên ca bắt được.
- **Dữ liệu tách biệt:** IP của bước 9 không trùng IP của bước 1–8, nên số đếm không bị lẫn.
- **Cách kiểm:** ca phải đọc `source_net` của bản ghi đếm, không chỉ đọc kết quả trả về. Mong đợi đã ghi theo số bản ghi của từng bộ đếm.

**E-05 (nhận định dạng theo chữ ký đầu file).**
- Hai chiều đều được kiểm:
  - TC-13 (b): file PDF đổi đuôi `.png`, trình duyệt báo MIME `image/png`, phải bị từ chối.
  - TC-13 (q): file có `type` rỗng phải đọc được.
- Hiện thực còn tin MIME, hoặc còn đòi MIME, đều bị bắt.

**Câu hỏi 8 và 9 của proposal PIN.** Dẫn chứng code đúng (đã đối chiếu từng dòng), trừ phần thiếu ghi ở B-40.

## Đã rà, không thành finding
- **Đổi key chen giữa lúc RPC đổi mã commit và lúc `generateLink` hoặc `verifyOtp`:** đã ghi ở mục Rủi ro "Khe giữa đổi mã và cấp phiên".
- **Quán bị tạm ngưng sau RPC đổi mã:** điện thoại nhận phiên và hiện màn tạm ngưng, giống một máy đã ghép từ trước.
- **Mất phản hồi sau khi RPC đổi mã thành công:** người dùng quét lại. Token đăng nhập chưa dùng tự hết hạn; `redeem_count` chỉ là số liệu.
- **`verifyOtp` lỗi lần đầu:** chạy lại cả lượt và ghi thêm một bản ghi đếm. Mức này chấp nhận được với ngưỡng 30.
- **Giới hạn theo IP:** bị qua mặt bằng cách xoay nhiều /64. Token 256 bit nên giới hạn này chỉ để giảm tải và chi phí, không ảnh hưởng an toàn.
- **RPC tạo mã không có trần:** chỉ người có `settings.manage` gọi được, và họ vốn đã ghép được máy. Hệ quả duy nhất là bảng mã lớn lên trong 5 phút.
- **Gateway và demo:** không có thay đổi nào ở vòng này.

## Finding mới

### B-38 — Không chặn — Đăng xuất cục bộ ở E-09 có thể không xóa phiên khi lỗi mạng; TC-12 (h) không bắt được
- **Vị trí:**
  - design.md mục `src/adapters/supabase` và đoạn ánh xạ lỗi của adapter ("gọi `signOut({ scope: "local" })` … để máy không giữ phiên mà app chưa kiểm số quán");
  - usecases.md bảng lỗi UC-03;
  - testplan.md TC-12 (h) và Mong đợi "(d), (h) … cuối ca không còn phiên".
- **Trường hợp dẫn tới lỗi:**
  1. `verifyOtp` thành công. Sau đó mạng rớt, nên `getStoreSession` ném lỗi ở lời gọi RPC `permission_get_contract` (`authRepo.ts:79` gọi `requirePermissionContract` ở dòng 16–18).
  2. Adapter gọi `signOut({ scope: "local" })`. Với auth-js 2.108.1, `_signOut` vẫn gửi `POST /logout?scope=local`. Lỗi mạng không phải `AuthApiError` 401, 403 hay 404, nên hàm trả `{ error }` và bỏ qua `_removeSession`. Phiên vẫn nằm trong storage.
  3. App báo `PAIRING_UNAVAILABLE` trong khi máy thật ra đã có phiên của quán.
  4. Màn ghép đứng yên. `App.tsx` chỉ chuyển sang `passcode` khi đang ở `landing`.
  5. Quét lại thì nhận `PAIRING_ALREADY_PAIRED`, với câu nhắc bấm "Gỡ ghép" ở màn PIN, trong khi người dùng đang ở màn ghép.

  Phiên này đúng là của quán đã tạo mã, vì server gắn token với quán. Vì vậy đây không phải lỗ hổng chéo quán, mà là trạng thái nửa chừng. TC-12 (h) chỉ giả lập lỗi ở `getStoreSession`. Với `signOut` được stub, một hiện thực bỏ qua lỗi của `signOut` vẫn đạt.
- **Khuyến nghị:**
  - Adapter dùng lại `signOutLocally` của `authRepo.ts:53-67`, vì hàm này đã xử lý trường hợp SDK tự xóa phiên.
  - Ghi rõ cách xử lý khi `signOut` trả lỗi: vẫn báo `PAIRING_UNAVAILABLE`, rồi làm mới query phiên quán để app theo đúng trạng thái thật.
  - Thêm TC-12 (h2): `getStoreSession` và `/logout` cùng lỗi mạng. Mong đợi trạng thái cuối được nêu rõ, ví dụ: bấm "Quay lại" thì vào màn PIN của quán A, hoặc lần tải trang sau vào màn PIN.
  - Đổi câu lý do thành "cố gắng không giữ phiên".

### B-39 — Không chặn — Tiêu chí đạt của TC-QRP-19 có thể khóa QRP-T15, và không bắt được lỗi nhập ảnh trên iPhone
- **Vị trí:** testplan.md TC-19, phần Mong đợi; tasks.md QRP-T16 điều kiện bắt đầu "QRP-T15 đạt mọi ca".
- **Trường hợp dẫn tới lỗi:**
  - **Zalo bỏ phần `#…`:** khi đó TC-19 "ca chưa đạt … báo Linh". Đây là hành vi của app bên thứ ba, AI không sửa được. Spec không có lối quyết định, nên QRP-T15 không bao giờ đạt và QRP-T16 không bắt đầu được. Đây là luồng chết về quy trình.
  - **Nhập ảnh trên iPhone:** mong đợi "nhập ảnh thành công, hoặc báo `PAIRING_IMAGE_UNREADABLE`" chấp nhận cả hai kết quả. Nếu đường chính trên iPhone luôn hỏng thì ca vẫn đạt. Ví dụ: ảnh lưu từ Zalo là HEIC, và `accept` không còn khiến Safari chuyển ảnh sang JPEG sau khi E-05 ghi `accept` "chỉ là gợi ý". Tôi chưa xác minh hành vi chuyển HEIC của Safari.
- **Khuyến nghị:**
  - Ghi lối quyết định: nếu chỉ Zalo bỏ fragment, mà camera iPhone, camera Android và lối nhập ảnh trên cùng máy đều đạt, thì Linh chọn chấp nhận như giới hạn đã biết (ghi vào biên bản và DEC) hoặc dừng.
  - Yêu cầu ảnh lưu từ Zalo trên iPhone phải nhập thành công. Nếu báo `PAIRING_IMAGE_UNREADABLE` thì ca chưa đạt và ghi định dạng nhận được.
  - Giữ `accept` liệt kê đúng năm kiểu MIME.

### B-40 — Không chặn — Câu 8 của proposal PIN thiếu lối khôi phục chủ quán của người vận hành
- **Vị trí:** `openspec/changes/add-employee-pin-attempt-limit/proposal.md`, câu 8 ("có hai lối đặt PIN mới mà không cần PIN hiện tại").
- **Trường hợp:**
  - Còn lối thứ ba là `private.permission_recover_owner`. Lối này đặt PIN mới cho chủ quán bằng `kind = 'owner_recovery'`, đặt `pin_change_required` và thu mọi phiên.
    - Dẫn chứng: permission-identity.sql dòng 428–446, đặt PIN ở dòng 286–291.
    - Chỉ gọi được khi đã chuyển sang role `pos_owner_recovery` (dòng 434, grant ở 549).
  - Nếu spec chỉ gỡ chặn ở hai lối đã liệt kê, chủ quán được người vận hành khôi phục vẫn bị chặn tới hết 15 phút.
  - Lối tự đổi PIN (`permission_change_own_pin`, có PIN hiện tại) cũng cần được câu 3 hoặc câu 8 nói rõ có đưa số lần sai về 0 hay không.
- **Khuyến nghị:**
  - Sửa thành "hai lối trong app và một lối vận hành".
  - Để câu 8 áp cho cả ba lối.
  - Ghi thêm việc tự đổi PIN thành công có đưa bộ đếm về 0 hay không.
- **Vì sao không chặn:** proposal này thuộc change riêng. Danh sách sẽ được kiểm lại khi viết đặc tả. Kết luận về hai lối đã nêu là đúng.

### B-41 — Không chặn — "Mỗi máy một lượt ghép" thực chất là mỗi tab
- **Vị trí:** spec R5 ("Mỗi máy SHALL chỉ có một lượt ghép"); design mục Client ("Mỗi máy chỉ có một lượt ghép").
- **Trường hợp:**
  - Trạng thái lượt ghép nằm trong bộ nhớ của từng tab. Các tab dùng chung storage phiên của Supabase.
  - Ví dụ: tab 1 đang ghép quán B bằng key, tab 2 mở link mã quán A.
    1. Tab 1 đọc `getStoreSession` từ storage và gặp phiên A, nên lệch `storeNo`.
    2. Tab 1 chạy `signOutLocally`, phiên A bị xóa.
    3. Tab 2, nếu đã vào màn PIN, nhận `SIGNED_OUT` và hiện thông báo mất phiên (`App.tsx:127-137`).
    4. Tab 1 báo "Store Key không đúng" dù key đúng.
  - Hai tab cùng một quán thì vô hại.
  - Không có lỗ hổng: không tab nào giữ được phiên của quán sai.
- **Khuyến nghị:**
  - Đổi chữ thành "mỗi tab".
  - Ghi trường hợp nhiều tab vào mục Rủi ro như giới hạn đã chấp nhận.
  - Không cần thêm ca kiểm.

### B-42 — Không chặn — Câu so sánh với `mappers.ts` dòng 92 không khớp code
- **Vị trí:**
  - design.md mục Panel: "Múi giờ không hợp lệ với `Intl.DateTimeFormat` thì dùng `Asia/Saigon`, như cách đọc cài đặt quán hiện có";
  - usecases.md UC-01 nhánh "Cài đặt quán chưa tải xong".
- **Trường hợp:**
  - `mappers.ts:92` là `timezone: asString(row.timezone || "Asia/Saigon")`. Code hiện có chỉ thay giá trị rỗng, không kiểm với `Intl`.
  - Một múi giờ không rỗng nhưng không hợp lệ vẫn đi qua mapper. Panel phải tự kiểm; nếu dựa vào mapper thì `Intl.DateTimeFormat` sẽ ném `RangeError`.
- **Khuyến nghị:** đổi thành "dùng cùng giá trị mặc định `Asia/Saigon` như mapper (mapper chỉ thay giá trị rỗng); panel tự kiểm múi giờ bằng `Intl.DateTimeFormat`". Có thể thêm một ca đơn vị với múi giờ `Mars/Base`.
- **Vì sao không chặn:** phần quy định đã rõ. Chỉ câu so sánh chưa đúng.
