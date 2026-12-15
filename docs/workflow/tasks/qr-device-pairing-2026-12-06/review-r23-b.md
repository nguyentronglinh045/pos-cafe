Báo cáo reviewer B, vòng spec 23

Lưu nguyên văn báo cáo của subagent reviewer ngày 12/12/2026. AI điều phối chỉ thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: APPROVE.** Không còn finding chặn. B-71, B-73 đã đóng; B-72 được giải trình đúng. Cơ chế W, `dispose()` và các ca kiểm mới đứng vững khi đối chiếu với auth-js 2.108.1. Có hai ghi chú không chặn mới là B-74 và B-75.

**Manifest và môi trường.**
- `qrp-candidate-r23.sha256` (SHA bắt đầu bằng `6065d0b10ba97cc5`) khớp 54/54 file lúc 12:28:05 và 12:30:49 ngày 12/12/2026 (+0700). Snapshot `qrp-r23` cũng khớp 54/54.
- HEAD docs là `b4724d6`. Code đối chiếu ở `29852a5`, worktree sạch.
- `openspec validate add-qr-device-pairing --strict` báo hợp lệ.
- Mình không sửa file nào trong repo.

## Kiểm phần sửa

- **B-71: đóng.**
  - `dispose()` chạy hai bước đồng bộ: gỡ listener `visibilitychange`, rồi `await _stopAutoRefresh()`. Thân hàm `_stopAutoRefresh` chỉ có `clearInterval` và `clearTimeout`, không có `await` nào. Kênh vì vậy đóng ngay trong lượt microtask của sự kiện bấm.
  - Phản hồi fetch của lượt cũ chỉ được xử lý ở một task sau đó, nên không lọt qua được. Câu "kênh đóng trước khi phản hồi nào được xử lý" là đúng.
  - Sau khi đóng, `_notifyAllSubscribers` không còn kênh để gửi và không còn subscriber nào để gọi.
  - R5 và scenario mới khớp với design.
  - Mong đợi "subscriber không được gọi" ở (f5) đủ để bác bỏ hiện thực không gọi `dispose()`. Hiện thực đó vẫn phát `SIGNED_IN` hoặc `SIGNED_OUT` ở (f5-a), (f5-b), (f5-f).
- **B-72: giải trình đúng.**
  - Commit guard của `_callRefreshToken` (GoTrueClient.js 4040–4058) bỏ kết quả làm mới khi `storedAtStart` khác null còn `storedAfter` là null. Lệnh ghi vì vậy không tới được lớp bọc.
  - Cách duy nhất để giữ kết quả là cho trang cũ đọc thấy phiên của tab khác. Khi đó `signOutLocally` của lượt cũ sẽ gửi `/logout` bằng phiên đó, nặng hơn giới hạn hiện tại.
  - Mình không thấy cách nào an toàn hơn. Giới hạn đã được ghi ở design 389 và R5, và được đưa vào điểm 2 của DEC-QRP-14 để Linh xác nhận.
- **B-73: đóng.**
  - Container của `Toaster` đặt `zIndex: 9999` bằng inline style (react-hot-toast). (f6-a) kiểm z-index của lớp che lớn hơn giá trị này, kiểm có đúng một nút "Tải lại", và kiểm 0 lần gọi `redeemCode` sau khi đọc xong ảnh.
  - Kết quả về muộn không còn hiện toast hay chuyển màn.
- **`review-r22-b.md`:** bản lưu đúng nguyên văn báo cáo vòng 22 của mình. Chỉ khác dòng ghi chú của điều phối và dấu xuống dòng cuối file.

## Cơ chế W

Mình xét từng tình huống:
- **Tab A tự làm mới phiên của tab khác:** `session_id` không đổi nên phiên không vào W. Nếu đúng lúc đó tab khác đăng xuất hoặc ghép phiên khác, commit guard bỏ kết quả làm mới, nên không có lệnh ghi nào khiến W nhận nhầm phiên. (f5-c) kiểm trường hợp này.
- **Lượt ghi phiên rồi bị tab khác ghi đè:** phiên đang lưu không thuộc W nên được giữ, như (f5-d) kiểm.
- **Phiên do trang ghi, sau đó được tab khác làm mới:** vẫn bị gỡ, như (f5-g) kiểm.
- **Trang có nhiều lượt ghép:** W tích lũy từ lượt đầu tiên, khớp R5. Sau trường hợp TC-12 (h2), phiên của lượt trước cũng bị gỡ nếu người dùng bỏ lượt kế tiếp. Đây là hướng an toàn hơn.
- **Ca kiểm:** các ca (f5-a)–(f5-g) bác bỏ được bốn kiểu hiện thực sai:
  - gỡ mọi phiên;
  - gỡ theo S0 như bản vòng 22;
  - so cả token thay vì `session_id`;
  - chỉ chặn ghi mà không chặn đọc.
- **Phiên không đọc được `session_id`:** xem B-74.

**Nhất quán.** Spec R5, design (Client, Rủi ro 389), UC-03 và UC-04, proposal (What Changes, DEC-QRP-14 điểm 2), tasks T06 và T07, traceability và hồ sơ đều mô tả cùng một cơ chế. Không còn chỗ nào dẫn tới S0.

## Finding mới

**B-74 — không chặn.**
- **Vị trí:** design.md:236–237; tasks.md:48.
- **Vấn đề 1:** Quy tắc "không đọc được claim thì coi `session_id` là chuỗi rỗng" chưa phân biệt "storage trống" với "phiên có claim rỗng". Nếu hiện thực coi cả hai là chuỗi rỗng, thì phiên không đọc được claim mà lượt ghi vào storage trống sẽ không vào W. Phiên đó không bị gỡ, và trang mới có thể vào màn nhập PIN.
- **Vấn đề 2:** Cơ chế W phụ thuộc vào việc access token có claim `session_id`. Bước "Tài liệu cần cập nhật" của QRP-T01 (tasks.md:48) chỉ nêu phương án dự phòng cho bước 4 của RPC tạo mã.
- **Đề xuất:** Ghi rõ "storage trống" khác "claim rỗng", và lượt ghi phiên không đọc được claim luôn thêm giá trị rỗng vào W. Thêm vào QRP-T01: nếu token không có `session_id` thì xem lại lớp bọc trước QRP-T06.

**B-75 — không chặn.**
- **Vị trí:** spec.md:103; design.md:239.
- **Vấn đề:** R5 ghi lượt bị bỏ "MUST NOT gửi thêm yêu cầu ghép nào". Nhưng nếu `POST /api/owner-otp` trả về sau lúc bấm, `redeemCode` vẫn gọi `setSession`, tức vẫn gửi `GET /auth/v1/user` bằng token của chính lượt đó. Không có rủi ro bảo mật: token không phải phiên đang lưu, và kết quả không được ghi. Nhưng câu chữ của spec và hành vi theo design lệch nhau, và chưa có ca kiểm nào.
- **Đề xuất:** Cho `redeemCode` dừng ngay sau khi cổng trả về nếu lượt đã bị bỏ. Thêm vào (f5-f) một biến thể: cổng trả về sau lúc bấm, mong đợi 0 lần gọi `GET /auth/v1/user`. Hoặc ghi rõ trong R5 rằng "yêu cầu ghép" chỉ gồm yêu cầu đổi mã và yêu cầu đăng nhập bằng key.

Mình không ghi Store Key, token, mã ghép hay PIN thật nào trong báo cáo. File tạm chỉ nằm ngoài repo, gồm `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\my-r22-b.md`, `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\extract_r22.py` và `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\r23.diff`.
