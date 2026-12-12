Báo cáo reviewer A, vòng spec 23

Lưu nguyên văn báo cáo của subagent reviewer ngày 12/12/2026. AI điều phối chỉ khôi phục các ký tự bị mã hóa khi chuyển (`&lt;`, `&gt;`, `&amp;`) và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

Tôi kiểm manifest `qrp-candidate-r23.sha256` (SHA của file manifest bắt đầu bằng `6065d0b10ba97cc5`) ở thư mục gốc docs hai lần, lúc 12:28:16 và 12:30:56 ngày 12/12/2026. Cả hai lần đều khớp 54/54 file. HEAD vẫn là `b4724d6` trên nhánh `docs-qr-device-pairing-20261206`.

Hai snapshot dùng để diff đều đúng:
- `qrp-r23` khớp từng byte với working tree.
- `qrp-r22` khớp 52/52 với manifest vòng 22.

Tôi không ghi file nào trong repo.

**Kết luận: APPROVE.** A-80, A-81 và A-82 đã đóng. Có ba ghi chú mới, đều không chặn.

## Ba finding vòng 22

**A-80 đã đóng.**
- Design Client bước 1 đổi sang tập W. Tập này chứa các `session_id` mới do `setItem` của chính trang ghi, tính từ lần `markAttemptStart()` đầu tiên. Lần làm mới giữ nguyên `session_id` nên không thêm gì vào W. Bỏ lượt chỉ xóa phiên đang lưu nếu `session_id` của nó thuộc W.
- Spec R5 (spec.md:103) chuyển sang cùng quy tắc. Scenario mới "Tab khác ghép trong lúc lượt treo" mô tả đúng tình huống tôi nêu ở vòng 22.
- Cách làm mới thống nhất ở design mục Rủi ro (dòng 389), UC-03:139, điểm 2 ở proposal.md:297, tasks T06 và hồ sơ task dòng 101.
- Testplan bác bỏ được ba hiện thực sai:
  - so sánh với phiên lúc bắt đầu: (f5-d), nay mong đợi giữ phiên của quán C;
  - so sánh nguyên giá trị đã ghi: (f5-g);
  - thêm vào W mọi lần ghi, kể cả lần làm mới phiên của tab khác: (f5-c).

**A-81 đã đóng.** Ba khe đều đã có ca kiểm:
- Phiên ngoài được ghi thẳng vào `localStorage` dưới khóa mặc định `sb-<project-ref>-auth-token`, sau khi tạo client.
- Có (f5-f) cho đường `setSession` của QR, với `GET /auth/v1/user` bị giữ qua lúc bấm.
- Nếu hiện thực dùng `storageKey` riêng, hoặc lấy mốc lúc tạo client, các ca (f5-b), (f5-c) và (f5-e) sẽ lỗi.

**A-82 đã đóng.**
- R5 nay dẫn tới các giới hạn ở design mục Rủi ro, kể cả lần làm mới đang chạy đúng lúc bấm.
- Scenario cũ được thay bằng "Phản hồi của lượt treo về sau khi bấm nút". Nhờ `dispose()`, vế THEN của scenario này nay đúng.

## Đối chiếu `dispose()` với auth-js 2.108.1

Bản auth-js khóa ở `29852a5` có `dispose()` chạy như sau:
1. Gỡ callback `visibilitychange`.
2. `await this._stopAutoRefresh()`. Thân hàm này đồng bộ, chỉ `clearInterval` và `clearTimeout`.
3. Đóng `broadcastChannel` rồi đặt thành `null`.
4. `stateChangeEmitters.clear()`.

Phần chạy trước lúc đóng kênh chỉ tốn một vi tác vụ và không chờ mạng. Vì vậy, gọi `void client.auth.dispose()` trong handler của nút sẽ đóng kênh trước khi bất kỳ phản hồi fetch nào được xử lý, đúng như design.md bước 2 mô tả.

Sau đó trang cũ không phát được sự kiện sang tab khác, theo hai lý do:
- `_notifyAllSubscribers` chỉ gửi tin khi `this.broadcastChannel` khác null.
- `_emitInitialSession` tra subscriber ở đúng lúc gọi.

Tài liệu của `dispose()` có lưu ý: lần làm mới đang chạy vẫn có thể ghi storage sau khi đóng. Lớp bọc chặn `setItem` nên điểm này không thành vấn đề.

Kiểm thử bác bỏ được hiện thực thiếu `dispose()` qua hai ca:
- (f5-b): sau lúc bấm, `_saveSession` vẫn gọi `_notifyAllSubscribers('SIGNED_IN')`, rồi `signOutLocally` phát `SIGNED_OUT`.
- (f5-f): `_setSession` phát `SIGNED_IN`.

## Nhất quán

Các nơi sau mô tả cùng một cách làm:
- spec R5;
- design Client (bước 1–6, đoạn lý do) và Rủi ro ("Nhiều tab cùng ghép", "Lượt ghép chờ lâu");
- UC-03:139 và UC-04:192;
- proposal What Changes:28 và điểm 2 của DEC-QRP-14;
- tasks T06/T07;
- traceability QRP-R5;
- hồ sơ task (Việc chờ Linh dòng 101, Trạng thái dòng 95).

Cách làm chung có năm phần:
- gỡ phiên trong W;
- chặn đọc, ghi, xóa phiên và chặn phát sự kiện;
- bỏ qua kết quả về muộn, kể cả không gọi `redeemCode` sau khi đọc xong ảnh;
- lớp che nằm trên `Toaster` (AppProviders.tsx dòng 59–68, đã đối chiếu), chỉ có nút "Tải lại";
- tải lại trang.

Tôi grep `S0`, "khác lúc bắt đầu", "kể từ lúc lượt", "đúng trong lúc lượt" và "không có nút". Cơ chế vòng 22 chỉ còn ở đoạn lý do design.md:246 và ở các bảng lịch sử.

Hồ sơ task:
- Bảng "Finding vòng 21" đã điền cột xác nhận: A-77, A-78 và A-79 ghi "A: đóng ở vòng 22", đúng với báo cáo vòng 22 của tôi.
- Bảng "Finding vòng 22" ghi đúng A-80, A-81, A-82, cùng các mục B-71 đến B-73.
- Dòng Trạng thái tóm tắt vòng 22 đúng.

Điểm 2 nêu cho Linh ba ảnh hưởng còn lại:
- phiên do tab khác ghép được giữ;
- lượt bằng key đã ghi đè phiên trước lúc bấm thì các tab khác mất phiên theo;
- lần làm mới phiên của tab khác đang chạy đúng lúc bấm có thể buộc tab kia ghép lại.

Hai công cụ kiểm đều đạt:
- `trace_check.py` chạy từ scratchpad: báo OK.
- `openspec validate add-qr-device-pairing --strict`: hợp lệ.

## Báo cáo vòng 22 lưu đúng nguyên văn

- `review-r22-a.md` khớp với báo cáo tôi trích lại từ transcript. Chỉ khác dòng ghi chú của điều phối (dòng 3–4) và ký tự xuống dòng cuối file. Bản trích không có ký tự bị mã hóa, nên việc khôi phục `&lt;`, `&gt;`, `&amp;` cho ra đúng nguyên văn.
- Tôi cũng đối chiếu `review-r22-b.md` với transcript của reviewer B, kết quả tương tự.

## Ghi chú mới

### A-83 (không chặn): câu "chặn … và báo sự kiện phiên sang tab khác" dễ hiểu ngược

**Vị trí:** proposal.md:28 và 297; hồ sơ task dòng 101; usecases.md:139.

**Vấn đề:** cụm "chặn trang hiện tại ghi phiên và báo sự kiện phiên sang tab khác" có thể đọc thành hai việc: chặn ghi, rồi báo sự kiện sang tab khác. Cách đọc này ngược với R5: "MUST NOT phát sự kiện phiên sang tab khác". Đây lại đúng là các câu Linh đọc để xác nhận ở QRP-T00.

**Sửa đề xuất:** đổi thành "không cho trang hiện tại ghi phiên hay phát sự kiện phiên sang tab khác".

**Tùy chọn:** điểm 2 có thể thêm một vế: phiên bị gỡ khỏi trình duyệt không được thu hồi trên server, và còn tới lần đổi key kế tiếp. Design đã ghi điều này ở mục "Phiên không ai giữ".

### A-84 (không chặn): spec R5 dùng chữ "ghi" làm hai vế mâu thuẫn ở ca (f5-g)

**Vị trí:** spec.md:103.

**Vấn đề:** R5 viết "gỡ … phiên quán mà trang hiện tại đã ghi" rồi "Phiên do tab khác ghi MUST NOT bị gỡ". Ở (f5-g), phiên do trang tạo, sau đó tab khác ghi lại bản đã làm mới. Theo nghĩa chữ, cả hai vế cùng áp vào ca này. Design ("kể cả khi tab khác đã làm mới phiên đó"), traceability và (f5-g) đều theo vế thứ nhất.

**Sửa đề xuất:** đổi vế sau thành "Phiên do tab khác ghép (đăng nhập)", và ghi rõ phiên đã được tab khác làm mới vẫn bị gỡ.

### A-85 (không chặn): đếm tin nhắn BroadcastChannel ở (f5) có thể báo lỗi sai

**Vị trí:** testplan.md, phần thiết lập (f5) và mong đợi chung (dòng ~151).

**Vấn đề:** ở (f5-a), (f5-c), (f5-d) và (f5-g), trang phát `SIGNED_IN` hoặc `TOKEN_REFRESHED` trước lúc bấm. Tin nhắn BroadcastChannel được giao không đồng bộ, nên tin phát trước lúc bấm có thể tới kênh nghe sau khi test đã gọi `abandonPairingAttempt()`. Khi đó hiện thực đúng vẫn bị tính là "nhận 1 tin nhắn".

**Sửa đề xuất:** trước khi gọi `abandonPairingAttempt()`, chờ kênh nghe nhận đủ số tin dự kiến của phần trước lúc bấm, hoặc chờ một macrotask rồi chốt mốc đếm. Sau khi trả lời đang giữ, lại chờ một macrotask, rồi mới kiểm số tin không tăng.

Phần đếm subscriber không bị ảnh hưởng: `_notifyAllSubscribers` gọi subscriber ngay, và `_emitInitialSession` tra subscriber ở lúc gọi.

Báo cáo không chứa Store Key, token, mã ghép hay PIN thật.
