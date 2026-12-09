Báo cáo reviewer B, vòng spec 17

Lưu nguyên văn báo cáo của subagent reviewer ngày 09/12/2026. AI điều phối chỉ khôi phục các ký tự bị mã hóa khi chuyển (`&amp;`) và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: APPROVE.**
- **B-58 đã đóng**, nên phần còn mở của A-69 cũng đóng trong phạm vi của B.
- **B-59 và B-60 đã đóng.**
- Không còn finding chặn. Còn hai ghi chú không chặn, B-61 và B-62, đều là chỗ nên ghi rõ thêm ở tasks và testplan.

Mình chỉ đọc, không sửa file nào trong hai repo. Để đối chiếu báo cáo vòng 16 nguyên văn, mình ghi hai file tạm ngoài repo:
- `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\my-r16-b.md`: báo cáo vòng 16, trích từ transcript.
- `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\extract_r16.py`: script dùng để trích.

**Kiểm candidate**
- **Lúc bắt đầu (09/12/2026 07:58:50 +0700):** `sha256sum -c` trên manifest r17 cho 41/41 OK. Bản chụp `qrp-r17` cũng 41/41 OK. SHA của file manifest bắt đầu bằng `cb36a5d69c7252cd`. Repo docs ở HEAD `ada0307`, nhánh `docs-qr-device-pairing-20261206`.
- **Lúc kết thúc (09/12/2026 08:00:53 +0700):** vẫn 41/41 OK.
- **Diff `qrp-r16` với `qrp-r17`:** 8 file. Gồm hai báo cáo vòng 16 mới, hồ sơ task, design, proposal, spec, tasks và testplan.
- **`openspec validate add-qr-device-pairing --strict`:** trả "Change 'add-qr-device-pairing' is valid".
- **`review-r16-b.md`:** khớp nguyên văn báo cáo vòng 16 của mình. Chỉ khác dòng ghi chú của điều phối và ký tự xuống dòng ở cuối file.

## B-58, B-59, B-60

| Finding | Trạng thái | Căn cứ |
|---|---|---|
| B-58 (chặn) proposal liệt kê thiếu ô Store Key | Đóng | Xem B-58 ngay dưới bảng. |
| B-59 TC-07 chỉ kiểm ẩn nút khi lượt bằng link lỗi | Đóng | Xem B-59 ngay dưới bảng. |
| B-60 chưa ghi cách test E2E điều khiển mock trong bộ nhớ | Đóng | Xem B-60 ngay dưới bảng. Còn hai chỗ nên ghi rõ thêm, ở B-61. |

**B-58**
- proposal.md:28, câu tóm tắt ở spec.md:93, tasks.md:18 (QRP-T00) và hồ sơ task dòng 86 nay đều có ô Store Key.
- Câu "hiện nay vẫn dùng được trong lúc chờ" khớp code ở StorePairingScreen.tsx:
  - dòng 58, 84, 105: ô Store Key, "Quay lại" và "Tạo quán mới" chỉ có `disabled={rePairingStore}`;
  - dòng 33: Enter bị chặn bằng `if (loading) return`;
  - dòng 96 và 102: "Ghép thiết bị" và "Quên Store Key?" vốn đã tắt theo `loading`, nên không cần liệt kê vào phần thay đổi.
- Proposal giờ khớp R5 (spec.md:101), design.md:11, tasks.md:139 và usecases.md:136. Câu ở design.md:206 và 342 chỉ nêu "Quay lại" để giải thích lý do. Câu đó không khẳng định đó là thay đổi duy nhất, nên không mâu thuẫn.

**B-59**
- (f4-f) cho lượt bằng key lỗi lúc 31 giây. Lỗi này đi qua `onError` riêng của `pairMutation` (StorePairingScreen.tsx:45–47).
- (f4-g) cho request `jsqr` bị `route.abort()` lúc 31 giây, nên lượt bằng ảnh lỗi ở bước tải bộ đọc. Ở nhánh này lượt chưa tới bước đổi mã.
- Một bản hiện thực chỉ xóa cờ mạng chậm trong nhánh đổi mã sẽ còn nút và câu mạng chậm lúc 31 giây, nên trượt cả hai ca.
- Một bản suy ra nút chỉ từ các mutation mà bỏ sót bước đọc ảnh thì trượt (f4-c), vì lúc 30 giây không có nút.
- tasks.md:139 (T07) nay ghi rằng câu mạng chậm và nút suy ra từ trạng thái lượt dùng chung.

**B-60**
- QRP-T04 (tasks.md:92) và design.md:35 thêm điểm điều khiển chỉ dành cho test, gồm:
  - kế hoạch giữ hoặc trả kết quả cho `redeemCode` và `pairStore` theo giờ giả;
  - nhật ký lời gọi;
  - cách nạp lại kế hoạch bằng `page.addInitScript` sau mỗi lần tải;
  - quy ước đọc bộ đếm trên trang mới.
- Điểm điều khiển này đủ cho TC-07 (e), (f1), (f2) và (f4-a)…(f4-f). Mình kiểm thêm các cơ chế nó dựa vào:
  - `addInitScript` chạy trước script của trang.
  - Ports được dựng một lần cho mỗi lần tải trang (`viteEnvPorts ??=`, runtimePorts.ts:109). Mock dựng lại với `state.paired = false` (runtimePorts.ts:70–71).
  - TanStack Query 5.101 báo kết quả qua `setTimeout(callback, 0)` toàn cục (timeoutManager.js:62–64), nên đồng hồ giả của Playwright điều khiển được.
- (f3), (f4-c) và (f4-g) cần thêm `page.route` cho request `jsqr`. Đó là việc của Playwright, không thuộc mock.

**A-69 trong phạm vi B: đóng.** Phần còn mở chính là B-58. Bảng "Finding vòng 16" (hồ sơ dòng 361) ghi đúng nội dung và mức của B-58, B-59 và B-60.

## Finding mới

### B-61: nên ghi rõ điều kiện bật điểm điều khiển mock và nội dung nhật ký (không chặn)

**Vị trí:** tasks.md:92 (QRP-T04); design.md:35.

**Tình huống**
1. **Điều kiện bật chỉ ghi "chỉ có ở chế độ mock".**
   - Bản build không có env Supabase cũng chạy chế độ mock (runtimePorts.ts:38–43).
   - Preview không có khóa `POS_PREVIEW_*` cũng build ở chế độ mock (project-preview.mjs:69), và QRP-T04 bật `VITE_QR_PAIRING=1` cho Preview.
   - Vì vậy điểm điều khiển sẽ có mặt và hoạt động trên bản Preview chế độ mock đã triển khai. Không lộ dữ liệu thật hay phiên Supabase, vì mock chỉ nằm trong bộ nhớ của tab và không dùng ở chế độ Supabase.
   - Tuy vậy, cách này khác quy ước hiện có: fixture test chỉ bật trên dev server, ví dụ `ownerCreateFixture: import.meta.env.DEV && …` và các tham số `*-mock` (runtimePorts.ts:114, 120–124).
2. **Nội dung nhật ký chưa ghi.**
   - TC-07 (e) cần biết yêu cầu "mang token đầu", và (f3) cần biết yêu cầu "mang token đọc từ ảnh". Chỉ có số lời gọi thì không kiểm được hai ý này.
   - Nếu nhật ký giữ token thô trên `window`, nó không vi phạm TC-QRP-21, vì TC-21 chỉ đọc URL, storage và log Edge. Dù vậy, ghi dấu nhận diện thì gọn hơn.

**Đề xuất sửa**
- Ở QRP-T04, ghi điều kiện bật là `import.meta.env.DEV` cùng chế độ mock, theo đúng mẫu ở runtimePorts.ts:114. Smoke và config riêng của TC-23 (e) đều chạy `npm run dev`, nên vẫn dùng được.
- Ghi rằng nhật ký lưu tên hàm và dấu nhận diện token, ví dụ token thứ mấy trong kế hoạch test hoặc hash, thay vì token thô.

### B-62: (f4-f) chưa nêu lỗi mock trả về và nơi hiện câu lỗi (không chặn)

**Vị trí:** testplan.md:119, 129, ca (f4-f).

**Tình huống:** "mock `pairStore` báo lỗi" chưa nói là lỗi gì. Kỳ vọng chỉ ghi "câu lỗi hiện có của luồng key". Hiện nay câu lỗi của luồng key đi qua `toToastError` và hiện ở `helperText` của ô Store Key (StorePairingScreen.tsx:45–47, 85), không ở `pairing-status`. Câu "như (f4-e)" có thể làm người viết test tìm câu lỗi trong `pairing-status`. Ý chính của B-59 (nút ẩn, câu mạng chậm biến mất, điều khiển bật lại) vẫn kiểm được, nên ghi chú này không chặn.

**Đề xuất sửa:** nêu cụ thể mã lỗi mock trả về, và ghi câu lỗi tương ứng hiện ở `helperText` của `store-key-input`, còn `pairing-status` không còn câu mạng chậm.
