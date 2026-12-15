Báo cáo reviewer A, vòng spec 17

Lưu nguyên văn báo cáo của subagent reviewer ngày 09/12/2026. AI điều phối chỉ thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: APPROVE.** A-69 đã đóng: proposal, spec R4, QRP-T00 và mục "Việc chờ Linh" trong hồ sơ nay liệt kê đủ các thay đổi của luồng Store Key, và khớp code tại `29852a5`. Trong phạm vi của tôi, B-58, B-59 và B-60 đã đóng. Có hai finding mới, A-71 và A-72, đều không chặn.

## Candidate

- `sha256sum -c` với manifest r17 (41 file) cho 41/41 OK ở cả hai lần đo: 09/12/2026 07:58:42 và 08:00:37 (lúc kết thúc). SHA-256 của file manifest là `cb36a5d6…b304`. Repo docs ở HEAD `ada0307`, còn phần sửa chưa commit.
- Diff `qrp-r16` → `qrp-r17` có 8 file: hai báo cáo vòng 16, hồ sơ task, design, proposal, spec, tasks và testplan. Thay đổi chỉ nằm ở các chỗ bảng "Finding vòng 16" đã kê.

## Finding của reviewer A

| Finding | Trạng thái | Ghi chú |
|---|---|---|
| A-69 (chặn) | Đóng | Danh sách thay đổi giờ đủ và khớp nhau ở bốn chỗ, xem chi tiết dưới bảng. "Ghép thiết bị" và "Quên Store Key?" hiện đã tắt khi `loading` (dòng 96, 102), nên danh sách không còn thiếu. |

Bốn chỗ đã sửa:

- **proposal.md:28:** ô Store Key, "Quay lại" và "Chưa có quán? Tạo quán mới" bị tắt trong lượt ghép. Câu ghi kèm "hiện nay vẫn dùng được trong lúc chờ", đúng với StorePairingScreen.tsx:58, 84, 105.
- **spec.md:93:** câu tóm tắt nay có "tắt ô Store Key và các nút rời màn ghép".
- **tasks.md:18:** mục QRP-T00 nêu đủ.
- **Hồ sơ:85:** mục "Việc chờ Linh" nêu đủ.

Các câu này khớp với spec.md:101, design.md:11, tasks.md:138 và testplan.md:129. Câu ở proposal.md:38 vẫn đúng: delta chỉ có ADDED, và requirement baseline "Ghép thiết bị bằng Store Key" không nói gì về điều khiển trong lượt ghép.

## Nhận xét về B-58, B-59, B-60

- **B-58:** đóng. Đây là cùng chỗ với A-69, xem bảng trên.
- **B-59:** đóng.
  - (f4-f) phủ lượt bằng key lỗi lúc 31 giây; (f4-g) phủ lượt bằng ảnh, dùng `route.abort()` cho `jsqr`.
  - T07 (tasks.md:138) ghi câu mạng chậm và nút suy ra từ một trạng thái lượt dùng chung, không đặt riêng trong từng nhánh. Ghi như vậy chặn được bản hiện thực chỉ xóa cờ trong nhánh đổi mã.
  - Ở (f4-g), `import()` lỗi thì báo `PAIRING_IMAGE_READER_UNAVAILABLE` và kết thúc lượt (design.md:254), nên kỳ vọng của ca này xác định.
  - Có một chỗ chữ dễ đọc hai cách ở (f4-f), xem A-71.
- **B-60:** đóng.
  - QRP-T04 (tasks.md:92) và design.md:35 thêm một điểm điều khiển chỉ dành cho test, chỉ có ở chế độ mock. Điểm này giữ hoặc trả kết quả `redeemCode`, `pairStore` theo giờ giả và ghi nhật ký lời gọi.
  - Kế hoạch được nạp lại bằng `page.addInitScript` sau mỗi lần tải. Nhật ký đếm lại từ 0 trên trang mới.
  - Cách làm này khớp code: port mock được dựng lại mỗi lần tải trang với `state.paired = false` (runtimePorts.ts:70–75).
  - Chế độ mock chỉ chạy khi không dùng Supabase (runtimePorts.ts:56–68), nên điểm điều khiển không có trên bản demo công khai.

## Finding mới

### A-71: (f4-f) đọc được hai cách về chỗ hiện câu lỗi của lượt bằng key (không chặn)

**Vị trí:** testplan.md:129, câu "Ở (f4-f), (f4-g): như (f4-e), trừ câu lỗi: (f4-f) hiện câu lỗi hiện có của luồng key, (f4-g) hiện câu lỗi của `PAIRING_IMAGE_READER_UNAVAILABLE` trong `pairing-status`".

**Tình huống:**
- Kỳ vọng của (f4-e) là "`pairing-status` không còn câu mạng chậm mà hiện câu lỗi". Nếu thay đúng phần "trừ câu lỗi" vào đó, (f4-f) đòi câu lỗi của lượt key hiện trong `pairing-status`.
- Hiện nay lỗi của luồng key hiện ở helperText dưới ô Store Key, kèm viền lỗi (StorePairingScreen.tsx:45–47, 83–85). Design không chuyển lỗi này sang `pairing-status`.
- Người viết test hiểu theo cách thứ nhất thì một bản hiện thực đúng sẽ trượt ca. Người code có thể "sửa" bằng cách dời câu lỗi, tức thêm một thay đổi luồng key nằm ngoài danh sách vừa chốt ở A-69 và chưa được Linh xác nhận.
- Chữ "trong `pairing-status`" chỉ gắn với (f4-g), nên ý định có lẽ là giữ chỗ cũ. Nhưng câu chưa nói rõ.

**Đề xuất sửa:** ghi rõ cho (f4-f): "`pairing-status` không còn câu mạng chậm; câu lỗi hiện có của luồng key hiện ở helperText của ô Store Key như hiện nay".

### A-72: Lỗi bộ đọc ảnh bảo người dùng tải lại trang đúng lúc nút "Tải lại ứng dụng" biến mất (không chặn)

**Vị trí:**
- testplan.md:129, kỳ vọng của (f4-g);
- spec.md:101, câu "Lượt kết thúc trước đó thì nút SHALL ẩn";
- design.md:254 và 271.

**Tình huống:**
- Ở (f4-g), lúc 30 giây màn ghép đã hiện nút "Tải lại ứng dụng". Lúc 31 giây lỗi `PAIRING_IMAGE_READER_UNAVAILABLE` hiện câu "Chưa tải được bộ đọc ảnh. Hãy kiểm tra mạng rồi tải lại trang để thử lại.", và cùng lúc nút tải lại phải ẩn.
- Design.md:254 nói rõ trường hợp chunk cũ không còn sau deploy thì thử lại trong cùng trang vẫn lỗi. Khi đó tải lại trang là lối ra duy nhất, nhưng người dùng phải tự tìm nút tải lại của trình duyệt.
- Lúc lỗi đến nhanh (thường gặp khi chunk trả 404), nút trong app chưa từng hiện.
- Không kẹt: app chạy trong tab trình duyệt, không có web manifest, nên luôn có nút tải lại của trình duyệt. Đây là chỗ cải thiện luồng người dùng, không phải lỗi đúng sai.

**Đề xuất sửa:**
- Khi lượt kết thúc với `PAIRING_IMAGE_READER_UNAVAILABLE`, hiện `pairing-reload-button` cạnh câu lỗi, không phụ thuộc mốc 30 giây, rồi sửa kỳ vọng (f4-g) theo.
- Đổi chữ "tải lại trang" trong câu lỗi thành "tải lại ứng dụng" cho khớp nhãn nút.
- Nếu giữ như hiện nay, ghi một dòng rủi ro ở design.md:254.

## Kiểm khác

- `review-r16-a.md` được lưu đúng nguyên văn. Diff với bản trích từ transcript chỉ khác dòng ghi chú của AI điều phối (dòng 3–4, ngày 09/12/2026) và ký tự xuống dòng cuối file.
- `npx --no-install openspec validate add-qr-device-pairing --strict` trả "Change 'add-qr-device-pairing' is valid". `trace_check.py`, chạy với thư mục làm việc là scratchpad, trả OK.
- Tôi không sửa file nào trong repo, không gọi mạng và không chạm Supabase hay staging.
- Báo cáo không chứa Store Key, token, mã ghép hay PIN thật.
