Báo cáo reviewer A, vòng spec 22

Lưu nguyên văn báo cáo của subagent reviewer ngày 12/12/2026. AI điều phối chỉ khôi phục các ký tự bị mã hóa khi chuyển (`&lt;`, `&gt;`, `&amp;`) và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

Tôi kiểm manifest `qrp-candidate-r22.sha256` (SHA của file manifest bắt đầu bằng `da59494aecef9b9c`) ở thư mục gốc docs hai lần ngày 12/12/2026, lúc 12:15:02 và 12:21:57. Cả hai lần khớp 52/52 file. HEAD vẫn là `b4724d6` trên nhánh `docs-qr-device-pairing-20261206`. Snapshot `qrp-r22` khớp từng byte với working tree. Snapshot `qrp-r21` khớp 50/50 với manifest vòng 21, nên diff giữa hai snapshot đúng là phần sửa của vòng 22. Tôi không ghi file nào trong repo.

**Kết luận: APPROVE.** A-77, A-78 và A-79 đã đóng. Vòng này có ba ghi chú mới, đều không chặn.

## Trạng thái các finding vòng 21

- **A-78: đã đóng.**
  - Trang mới không còn bước dọn. Phiên bị gỡ đúng lúc bấm, và từ đó trang cũ không ghi được phiên nữa.
  - Tình huống tôi nêu ở vòng 21 (bấm "Quay lại", vài phút sau tab A mới tải xong và gỡ phiên của tab B) không còn xảy ra. Spec R5 có scenario riêng cho trường hợp này.
  - Câu mô tả rủi ro ở design.md:389 nay đúng với cơ chế. Câu đó ghi rõ là AI đề xuất, chờ Linh xác nhận ở QRP-T00.
  - Điểm 2 (proposal.md:297, tasks.md:15, hồ sơ task dòng 100) đã nêu ảnh hưởng tới tab khác.
- **A-77: đã đóng.**
  - proposal.md:271 ghi rằng Linh không nêu phạm vi và phạm vi do AI ghi theo phương án (b).
  - Danh sách chờ Linh có thêm điểm 5 ở cả ba nơi: proposal, tasks T00 và hồ sơ task.
  - Dòng 8 của bảng DEC-QRP-14 đã có vế "điều kiện thứ hai phụ thuộc câu 9".
- **A-79: đã đóng.** Hồ sơ task dòng 38 đã thêm ý "Linh dặn điểm này cần cân nhắc kĩ hơn".

## (a) Đối chiếu cơ chế lớp bọc storage với auth-js

Bản auth-js khóa trong package-lock ở `29852a5` là 2.108.1, và tôi đọc mã nguồn của bản này. Kết quả theo từng điểm điều phối hỏi:

- **Đọc storage mỗi lần:**
  - `__loadSession` đọc `getItemAsync(this.storage, this.storageKey)` ở mỗi lần gọi và không giữ phiên trong bộ nhớ.
  - `_getAccessToken` của supabase-js không thấy phiên thì dùng anon key.
  - Vì vậy, sau `abandonAttempt()`, trang cũ không gửi yêu cầu nào mang phiên đang lưu.
  - `_signOut` khi không có phiên thì không gọi `/logout`. Hàm chỉ gọi `_removeSession`, mà `removeItem` lúc này không có tác dụng.
- **Lock:**
  - Từ bản này auth-js mặc định không dùng lock, vì `this.lock = null` khi không truyền `lock`. client.ts dòng 41–60 cũng không truyền `lock`.
  - Do đó không có `navigator.locks` giữa các tab, nên xóa thẳng khóa phiên không phải chờ hay tranh lock.
- **Làm mới đang chạy lúc bấm:**
  - Commit guard của `_callRefreshToken` chụp storage trước khi gọi mạng. Sau khi bấm, lần đọc thứ hai trả `null`, nên kết quả làm mới bị bỏ với `AuthRefreshDiscardedError`.
  - Đường này không gọi `_removeSession` và không phát `SIGNED_OUT`.
  - Thông tin này khớp với câu "kết quả làm mới không được ghi" ở design.md:389.
- **Xóa trực tiếp và BroadcastChannel:**
  - auth-js không nghe sự kiện `storage`; nó chỉ nghe `visibilitychange` và BroadcastChannel.
  - Vì vậy, xóa thẳng khóa phiên ở tab A không tạo sự kiện đăng xuất ở tab khác, đúng với câu "không có sự kiện đăng xuất" ở design.
  - Theo chiều ngược lại, `signInWithPassword` và `_setSession` vẫn gọi `_notifyAllSubscribers('SIGNED_IN')` sau khi `setItem` bị chặn. Sự kiện này được phát sang tab khác, đúng như design mô tả.
- **Phiên được làm mới vẫn giữ `session_id`.** Nhờ vậy, việc so sánh với S0 giữ được phiên đã lưu từ trước khi lượt bắt đầu.

Kết luận phần (a): cơ chế đúng với auth-js 2.108.1 và đóng được A-78.

## (b) Nhất quán và câu tả cơ chế cũ

Tôi grep `pairing-abandoned`, "dấu bỏ lượt", "bước dọn", "gỡ lại", "giữ dấu" và `unpairStore` trên bảy artifact, roadmap và hồ sơ task. Cơ chế cũ chỉ còn ở ba nơi, và cả ba đều là ghi lịch sử hợp lệ:
- đoạn lý do ở design.md:246;
- dòng tóm tắt vòng 21 ở hồ sơ task;
- bảng "Finding vòng 21".

Các phần sau mô tả cùng một cách làm: spec R5, design (bảng đối chiếu, Ranh giới, mục Client bước 1–6, Rủi ro), UC-03, UC-04, proposal (What Changes, điểm 2), tasks T00/T04/T06/T07 và traceability. Cách làm đó gồm bốn bước: gỡ lúc bấm, chặn trang cũ, che giao diện và tải lại; trang mới không gỡ phiên, và chỉ mở màn đích khi app còn ở màn chào.

Phần sửa theo reviewer B (RPC trả INVALID khi tham số null, Edge kiểm kiểu ở bước 4, không thử lại khi 429, các ca TC-07 (c) và (g)–(i), TC-09 (e8), (e9), (g), TC-12 (n), TC-27 (c)) cũng nhất quán giữa design, testplan, traceability và tasks T03/T05.

`trace_check.py` chạy từ scratchpad báo OK. `openspec validate add-qr-device-pairing --strict` báo hợp lệ.

## (c) TC-07 (f5)/(f6) có bác bỏ được hiện thực sai không

Các ca hiện có bắt được những hiện thực sai sau:

| Hiện thực sai | Ca bắt được |
|---|---|
| So sánh bằng refresh token hoặc toàn bộ giá trị thay cho `session_id` | (f5-c) |
| Lấy S0 lúc bấm thay vì lúc bắt đầu lượt | (f5-d) |
| Xóa luôn khi chưa có lượt | (f5-e) |
| Gỡ bằng `signOut` có gọi mạng | điều kiện chung của (f5) |
| Không chặn `getItem` | điều kiện chung của (f5) và (f5-b), vì khi đó sẽ có `POST /logout` |
| Không chặn `setItem` hoặc `removeItem` | (f5-b) |
| Còn bước gỡ ở trang mới | (f4), qua nhật ký không có `unpairStore` |
| Sai thứ tự gọi, thiếu lớp che, mở màn đích khi đã rời màn chào | (f6) |

(f6-c) bác bỏ được hiện thực mở màn đích muộn. Ba khe nhỏ còn lại nằm ở A-81.

## (d) Báo cáo vòng 21

- `review-r21-a.md` khớp với báo cáo tôi trích lại từ transcript của mình. Chỉ khác dòng ghi chú của điều phối (dòng 3–4) và ký tự xuống dòng cuối file.
- `review-r21-b.md` khớp với báo cáo trích từ transcript của reviewer B (`agent-a7cd83f64fe9d99fc.jsonl`), cũng chỉ khác dòng ghi chú và ký tự xuống dòng cuối file. Bản trích từ transcript không còn ký tự bị mã hóa, nên việc điều phối khôi phục `&lt;` và `&gt;` cho ra đúng nguyên văn.

## Ghi chú mới

### A-80 (không chặn): có thể bỏ hẳn việc gỡ phiên của tab khác ghép trong lúc lượt chạy

**Vị trí:** design.md:237 (`abandonAttempt()`), design.md:389, proposal.md:297, usecases.md:139, testplan (f5-d).

**Tình huống:** đây là trường hợp đa tab dễ xảy ra nhất với Linh:
1. Lượt ghép ở tab A treo vì mạng.
2. Người dùng mở tab B, ghép quán và bắt đầu bán.
3. Sau đó người dùng quay lại tab A và bấm "Quay lại".

Phiên của tab B có `session_id` khác S0, nên bị xóa ngay. Tab B không nhận sự kiện nào; lần gọi kế tiếp lỗi và tab B phải ghép lại. Design và điểm 2 đã ghi đúng giới hạn này. Tuy vậy, cụm "đúng trong lúc lượt chạy" làm người đọc hình dung một khoảng ngắn, trong khi một lượt treo có thể kéo dài tới lúc bấm. usecases.md:139 chỉ nêu trường hợp phiên được giữ.

**Đề xuất:** để AI đánh giá trước QRP-T00 cách xác định "phiên do chính trang này đưa vào":
- Lớp bọc ghi nhận `session_id` mỗi khi `setItem` của trang ghi một phiên có `session_id` khác phiên đang lưu.
- `abandonAttempt()` chỉ xóa khi phiên đang lưu có `session_id` nằm trong tập đó.

Lượt ghép của trang luôn ghi qua lớp bọc của chính trang, nên vẫn bị gỡ, kể cả khi tab khác đã làm mới phiên đó. Phiên do tab khác ghép được giữ. Việc trang làm mới phiên của tab khác không đổi `session_id`, nên không bị tính là phiên của trang.

Nếu dùng cách này thì sửa (f5-d) thành "phiên quán C còn nguyên", và thêm một ca cho phiên của lượt đã được tab khác làm mới. Nếu giữ cách hiện tại thì ghi tình huống trên vào điểm 2 và usecases.md:139.

### A-81 (không chặn): ba khe nhỏ ở TC-07 (f5)

**Vị trí:** testplan.md:121–126 và 149.

1. **Khóa lưu phiên.** Thiết lập (f5) không nói S0 được ghi dưới khóa nào. Nếu người viết test ghi S0 dưới khóa mà hiện thực dùng, một hiện thực đặt `storageKey` riêng vẫn đạt mọi ca. Khi đó mọi máy đã ghép sẽ mất phiên sau lượt cập nhật, trái với ràng buộc "giữ nguyên khóa lưu phiên mặc định" ở design.md:10 và 235.
   - Đề xuất: ghi S0 dưới khóa mặc định `sb-<project-ref>-auth-token`, tính từ URL của test theo đúng công thức của supabase-js.
2. **Thời điểm lấy S0.** Thiết lập không nói S0 được ghi trước hay sau khi tạo client. Một hiện thực lấy S0 lúc tạo client, hoặc ở lần `getItem` đầu tiên, vẫn đạt (f5-b), (f5-c) và (f5-e). Nhưng hiện thực đó sẽ gỡ phiên mà tab B ghép sau khi tab A đã tải, tức đúng scenario "Tab khác đã ghép từ trước".
   - Đề xuất: ở (f5-b), ghi S0 vào `localStorage` sau khi tạo client và trước `beginPairingAttempt()`.
3. **Đường `setSession` của luồng QR.** Không ca (f5) nào cho đường này. Scenario "Phản hồi về sau khi bấm nút" ở spec dùng link mã, nhưng chỉ được kiểm bằng (f4-a) chạy mock, nên không thấy được storage.
   - Đề xuất: thêm (f5-f). Gọi begin rồi `setSession`, giữ `GET /auth/v1/user`. Gọi abandon rồi trả `GET /auth/v1/user`. Kiểm `localStorage` không đổi và không có `/logout`.

### A-82 (không chặn): spec R5 hứa mạnh hơn mức design thừa nhận trong hai trường hợp phụ

**Vị trí:** spec.md:103 và scenario "Tab khác đã ghép từ trước" (spec.md:131–133); design.md:389.

**Hai trường hợp:**
- **Phản hồi muộn.** Scenario ghi tab B "dùng tiếp như trước". Nhưng nếu mạng có lại và lượt treo ở tab A nhận phản hồi thành công trước khi trang cũ dừng, trang cũ sẽ phát `SIGNED_IN` rồi `SIGNED_OUT`, vì `getStoreSession` thấy phiên rỗng và gọi `signOutLocally`. Tab B khi đó mất token nhân viên, hiện thông báo mất phiên ghép và bị chuyển về màn ghép. Design đã ghi đúng trường hợp này; scenario thì không.
- **Làm mới đang chạy lúc bấm.** Câu "MUST NOT bị gỡ, kể cả khi đã được làm mới" ở R5 đúng theo nghĩa chữ, vì app không gỡ phiên. Nhưng design thừa nhận phiên lưu từ trước có thể hỏng nếu đúng lúc bấm trang cũ đang làm mới nó.

**Đề xuất:** thêm vào WHEN của scenario điều kiện "lượt ở tab A không nhận được phản hồi thành công trước khi trang dừng". Ở R5, thêm một câu dẫn tới hai giới hạn ở design mục Rủi ro.

Báo cáo không chứa Store Key, token, mã ghép hay PIN thật.
