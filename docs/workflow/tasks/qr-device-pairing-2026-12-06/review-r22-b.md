Báo cáo reviewer B, vòng spec 22

Lưu nguyên văn báo cáo của subagent reviewer ngày 12/12/2026. AI điều phối chỉ khôi phục các ký tự bị mã hóa khi chuyển (`&gt;`) và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: CHANGES_REQUESTED.** Còn một finding chặn mới, B-71. Cách bỏ lượt mới chặn được việc ghi và xóa storage, nhưng trang cũ vẫn phát sự kiện đăng nhập và đăng xuất sang tab khác. Vì vậy scenario "Tab khác đã ghép từ trước" trong spec chưa đúng. B-65, B-66, B-67, B-69, B-70 đã đóng. B-68 đóng phần storage và màn đích; phần còn lại chuyển sang B-71.

**Manifest và môi trường.**
- `qrp-candidate-r22.sha256` (SHA bắt đầu bằng `da59494aecef9b9c`) khớp 52/52 file lúc 12:15:15 và 12:20:57 ngày 12/12/2026 (+0700). Snapshot `qrp-r22` cũng khớp 52/52.
- HEAD docs là `b4724d6`. Code đối chiếu ở `29852a5`, worktree sạch.
- `openspec validate add-qr-device-pairing --strict` báo hợp lệ.
- Mình không sửa file nào trong repo.

**Tài liệu đối chiếu.** Mình đọc mã của auth-js 2.108.1. Đây đúng là bản `package-lock.json` của `29852a5` khóa.
- `__loadSession` đọc phiên từ storage mỗi lần gọi.
- `_signOut` khi không có phiên thì không gọi mạng, nhưng vẫn chạy `_removeSession` và phát `SIGNED_OUT`.
- `_notifyAllSubscribers` gửi mọi sự kiện qua BroadcastChannel có tên là khóa lưu phiên.
- Bản này không dùng `navigator.locks` mặc định.
- Có hàm `auth.dispose()`: đóng BroadcastChannel, dừng tự làm mới phiên và gỡ các subscriber.

## Kiểm các finding vòng 21

- **B-65: đóng.** Hàm kiểm lại trả `INVALID` khi tham số null (design.md:116). Edge kiểm kiểu và cho phép `keyGeneration` = 0, khớp với `check (key_generation >= 0)` ở rotation.sql:4–5 (design.md:140).
  - TC-07 (c) kiểm có 1 lời gọi `pairing_redeem_code` và giá trị truyền đi.
  - TC-07 (g) và TC-09 (e8) bắt được hiện thực truyền null hoặc so sánh không an toàn với null.
  - TC-07 (h) bắt được hiện thực coi 0 là giá trị rỗng.
- **B-66: đóng.** Không còn bước dọn phải gọi mạng, và hàm ghép không gỡ phiên trước khi ghép.
- **B-67: đóng.** Việc gỡ phiên không còn phụ thuộc sessionStorage. Không ghi được màn đích thì trang mới ở màn chào. TC-07 (f4-g) kiểm trường hợp này.
- **B-68:** phần storage và phần màn đích mở muộn đã đóng; TC-07 (f6-c) kiểm màn đích. Phần sự kiện gửi sang tab khác còn mở ở B-71.
- **B-69: đóng.** Edge không thử lại khi Auth trả 429; TC-07 (i) kiểm điều này. Rủi ro từ chối dịch vụ chéo quán đã được ghi. Câu "luồng Store Key không bị ảnh hưởng" khớp với việc Auth đếm `/verify` và `/token` riêng; điều này mình dựa vào hiểu biết về GoTrue, chưa kiểm trên staging.
- **B-70: đóng.**
  - TC-27 (c) đã thêm token có một phần rỗng và token có ký tự `+`.
  - TC-12 (n) đã ghi `exp` sau giờ của đồng hồ giả ít nhất 1 giờ.
  - Đã thêm TC-09 (e9) và (g) cho lượt đổi key `applied`.
- **`review-r21-b.md`:** bản lưu đúng nguyên văn báo cáo vòng 21 của mình. Chỉ khác dòng ghi chú của điều phối và dấu xuống dòng cuối file.

## Trả lời các câu hỏi về cơ chế mới

- **Trang cũ còn gửi yêu cầu mạng mang phiên đang lưu không?** Không còn đường nào tạo yêu cầu mới. Sau khi bỏ lượt, `getSession` trả rỗng:
  - Lời gọi RPC chỉ mang anon key.
  - Đăng xuất cục bộ không gọi `/logout`.
  - Lượt tự làm mới phiên và lượt khôi phục phiên khi tab hiện lại đều đọc thấy rỗng nên không làm gì.
  - Realtime chưa chạy ở màn ghép.
  - Còn lại chỉ có yêu cầu đã gửi trước lúc bấm, và sự kiện qua BroadcastChannel (B-71).
- **Phiên của lượt cũ có lọt lại storage không?** Không:
  - Phiên ghi trước lúc bấm có `session_id` khác S0 nên bị xóa.
  - Phiên ghi sau lúc bấm không được ghi, vì lệnh ghi của supabase-js bị bỏ qua.
  - Tab khác nhận sự kiện nhưng không lưu phiên.
  - Trang mới không thể nhận phản hồi của trang cũ.
  - TC-07 (f5-a), (f5-b) cùng mệnh đề chung của (f5) bắt được hiện thực chỉ chặn ghi mà không chặn đọc, hoặc không chặn xóa.
- **Lượt làm mới phiên đang chạy lúc bấm:** xem B-72.
- **Trình duyệt không có `localStorage`:** lớp bọc dùng bộ nhớ của trang, nên tải lại là mất hết. Không có lỗ.
- **Lớp che khi tải mãi:** xem B-73.

## Finding mới

**B-71 — chặn.**
- **Vị trí:** spec.md:103, 131–133; design.md:240, 389; testplan.md:123, 145, 149.
- **Vấn đề:** Lớp bọc chặn storage nhưng không chặn BroadcastChannel. Scenario "Tab khác đã ghép từ trước" khẳng định tab B "dùng tiếp như trước", và R5 ghi "Lượt bị bỏ MUST NOT chạy tiếp". Cả hai trái với chính design: design 240 ghi trang cũ còn chạy, design 389 chấp nhận việc trang cũ phát sự kiện.
- **Tình huống** (đúng điều kiện WHEN của scenario: lượt treo vì mạng, trang mới nhiều phút sau mới tải xong):
  1. Mạng có lại và phản hồi `signInWithPassword` của lượt cũ về trước khi trang mới tải xong.
  2. `_saveSession` không ghi được, nhưng sự kiện `SIGNED_IN` kèm phiên của lượt cũ vẫn được phát. Ở tab B, client.ts:56–60 thấy quán đổi và xóa token nhân viên.
  3. `getStoreSession` của trang cũ trả null, nên `signOutLocally` chạy. `_removeSession` phát `SIGNED_OUT` sang tab B.
  4. Ở tab B, `onStoreSessionLost` gọi `StoreSessionLoss` (App.tsx:124–138). Tab B bị đẩy sang màn ghép lại với câu "Phiên ghép thiết bị đã mất hiệu lực. Hãy dùng Store Key hiện hành để ghép lại.", dù phiên trong storage vẫn còn.
  - Tác hại này giống tác hại mà A-78 chặn ở vòng 21: một trang đã bỏ lượt ảnh hưởng tới tab khác nhiều phút sau. TC-07 (f5-b) mô phỏng đúng tình huống này nhưng chỉ kiểm storage và `/logout`.
- **Đề xuất:**
  - `abandonPairingAttempt()` gọi thêm `void client.auth.dispose()` ngay sau khi chặn storage. Hàm này có trong bản 2.108.1 đang khóa; nó đóng BroadcastChannel trước khi bất kỳ phản hồi mạng nào kịp về, và dừng tự làm mới phiên.
  - Sửa R5: thay "MUST NOT chạy tiếp" bằng "MUST NOT ghi phiên hay phát sự kiện phiên sang tab khác". Sửa câu "Từ lúc bấm … MUST NOT ghi hay xóa" để không mâu thuẫn với việc gỡ phiên ngay lúc bấm.
  - Thêm vào (f5-a) và (f5-b): một `BroadcastChannel` cùng tên khóa lưu phiên nhận 0 tin nhắn sau khi gọi `abandonPairingAttempt()`.
  - Nếu không chọn `dispose()`, phải sửa scenario cho đúng giới hạn đã ghi ở design 389.

**B-72 — không chặn.**
- **Vị trí:** spec.md:103; design.md:235–237, 389.
- **Vấn đề:** Nếu lúc bấm, trang cũ đang làm mới phiên S0, cặp token mới bị bỏ. Storage giữ refresh token đã bị Auth xoay vòng. Hết khoảng cho phép dùng lại, tab B làm mới bằng token cũ sẽ bị từ chối và phải ghép lại.
- Spec ghi S0 "MUST NOT bị gỡ, kể cả khi đã được làm mới". Câu này đúng nếu hiểu theo nghĩa đen, nhưng thực tế phiên vẫn hỏng.
- **Đề xuất:** Sau khi bỏ lượt, lớp bọc vẫn cho ghi khi giá trị mới có `session_id` trùng S0 và S0 không rỗng. Thêm ca (f5-f): giữ lời gọi làm mới qua lúc bấm, rồi cho trả về; mong đợi storage có S0 với token mới.

**B-73 — không chặn.**
- **Vị trí:** design.md:239–240, 391; testplan.md:128, 150.
- **Vấn đề 1:** Lớp che không có nút nào. Nếu tải lại treo, hoặc người dùng bấm dừng tải của trình duyệt, trang cũ kẹt ở chế độ bỏ lượt. Lối ra duy nhất là nút tải lại của trình duyệt, mà trình duyệt nhúng (Zalo) có thể không hiện nút này.
- **Vấn đề 2:** Nếu lượt cũ đã đọc phiên trước lúc bấm và RPC trả về sau đó, mutation vẫn thành công. Khi đó trang cũ hiện toast "Đã ghép thiết bị" và chuyển màn sau lớp che. Toaster mặc định có z-index 9999, nên có thể nổi trên lớp che, trái với scenario "Mạng treo trong lượt ghép".
- **Đề xuất:** Thêm nút "Tải lại" trên lớp che. Bỏ qua kết quả của lượt đã bỏ: không hiện toast, không chuyển màn. Đặt lớp che trên Toaster. Thêm vào (f6-a): cho kết quả đang giữ trả về sau khi bấm; mong đợi không có "Đã ghép thiết bị" và không chuyển màn.

Mình không ghi Store Key, token, mã ghép hay PIN thật nào trong báo cáo. File tạm chỉ nằm ngoài repo, gồm `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\my-r21-b.md`, `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\extract_r21.py` và `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\r22.diff`.
