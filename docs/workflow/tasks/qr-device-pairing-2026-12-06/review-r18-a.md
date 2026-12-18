Báo cáo reviewer A, vòng spec 18

Lưu nguyên văn báo cáo của subagent reviewer ngày 09/12/2026. AI điều phối chỉ thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: CHANGES_REQUESTED.** A-71 và A-72 đã đóng, xử lý đúng ý. B-61 và B-62 cũng đóng trong phạm vi tôi kiểm. Nhưng câu mới viết cho (f4-f) có một chỗ nói sai về code. Theo quy tắc của vòng review, khẳng định sai về code luôn chặn, nên tôi ghi A-73 (chặn). Chỗ này không làm đổi kết quả của ca kiểm, và sửa chỉ mất một cụm từ. Ngoài ra có A-74, không chặn.

## Candidate

- `sha256sum -c` với manifest r18 (43 file) cho 43/43 OK lúc bắt đầu (09/12/2026 08:02:50) và lúc kết thúc (08:04:31).
  - SHA-256 của file manifest: `7d7c3d25…a718`.
  - Repo docs ở HEAD `ada0307`, còn phần sửa chưa commit.
- Diff `qrp-r17` → `qrp-r18` có 6 file: hai báo cáo vòng 17, hồ sơ task, design, tasks và testplan. Thay đổi chỉ nằm ở các chỗ bảng "Finding vòng 17" đã kê.

## Finding của reviewer A

| Finding | Trạng thái | Ghi chú |
|---|---|---|
| A-71 | Đóng | testplan.md:129 nay ghi rõ cho (f4-f): `pairing-status` không còn câu mạng chậm. Câu lỗi của luồng key hiện ở helperText của ô "Store Key" qua `toToastError`, khớp StorePairingScreen.tsx:45–47, 85. Không còn cách đọc khiến câu lỗi bị dời sang `pairing-status`. |
| A-72 | Đóng | Đúng như điều phối mô tả: AI giữ hành vi và ghi giới hạn ở design.md:254, không thêm nút. Câu mới khớp spec.md:101 và kỳ vọng (f4-g): lượt kết thúc thì nút ẩn hoặc chưa từng hiện. Ý "app luôn chạy trong tab trình duyệt" đúng với code: `index.html` không có web manifest, nên luôn có nút tải lại của trình duyệt. Còn thiếu ghi ai chọn, xem A-74. |

## Nhận xét về B-61 và B-62

- **B-61: đóng.**
  - tasks.md:92 (QRP-T04) và design.md:35 ghi điểm điều khiển chỉ bật khi có cả `import.meta.env.DEV` và chế độ mock. Đúng theo mẫu `ownerCreateFixture` ở runtimePorts.ts:114, tôi đã đối chiếu dòng này tại `29852a5`.
  - Bản build, kể cả Preview chế độ mock, không có điểm điều khiển. TC-07 vẫn chạy được, vì smoke dùng dev server.
  - Nhật ký ghi tên hàm và số thứ tự token trong kế hoạch test, không ghi token thô. Như vậy đủ để TC-07 (e) và (f3) kiểm yêu cầu mang token nào.
- **B-62: đóng**, cùng chỗ với A-71.
  - (f4-f) nay nêu mã lỗi mock trả và chỗ hiện câu lỗi.
  - Mock của luồng key hiện không ném lỗi khi key sai (permissionRuntime.ts:94 trở đi). Vì vậy kế hoạch test phải tự chỉ định lỗi, và testplan đã làm đúng điều này.
  - Phần lý do kèm theo có chỗ sai, xem A-73.

## Finding mới

### A-73: (f4-f) gọi lỗi mock là lỗi "khi key sai" của adapter Supabase, nhưng dòng code được dẫn là nhánh khác (chặn)

**Vị trí:** testplan.md:119, cụm "mock `pairStore` báo `AppError("AUTH_REQUIRED", "Store Key không đúng.")`, giống adapter Supabase khi key sai ([authRepo.ts dòng 34])".

**Tình huống:**
- Tại `29852a5`, người dùng nhập sai key thì `signInWithPassword` báo lỗi và `throwIfError(error, "AUTH_REQUIRED")` ném lỗi ngay ở authRepo.ts:28.
  - `mapSupabaseError` không thấy mã nào quen trong thông báo của Auth, nên trả `AppError("AUTH_REQUIRED", "Phiên cửa hàng không hợp lệ.")` (errors.ts:8, 59).
  - `toToastError` giữ nguyên message của `AppError` (uiError.ts:166–169). Vậy helperText khi key sai hiện "Phiên cửa hàng không hợp lệ.".
- authRepo.ts:32–34 là nhánh khác: đăng nhập đã thành công nhưng phiên quán đọc về rỗng hoặc lệch số quán. Một key sai thông thường không đi tới nhánh này.
- Như vậy câu trong testplan khẳng định sai về hành vi của adapter.
- Kết quả của ca không đổi, vì kỳ vọng không chốt câu chữ của lỗi. Nhưng người đọc sẽ tưởng màn ghép hiện "Store Key không đúng." khi key sai, rồi viết mock hoặc kỳ vọng sau này theo hiểu nhầm đó.

**Đề xuất sửa:** chọn một trong hai cách.
1. Giữ lỗi mock và sửa lý do: "…báo `AppError("AUTH_REQUIRED", "Store Key không đúng.")`, giống nhánh phiên lệch số quán của adapter Supabase (authRepo.ts dòng 32–34)".
2. Dùng đúng lỗi khi key sai: "…báo `AppError("AUTH_REQUIRED", "Phiên cửa hàng không hợp lệ.")`, giống adapter Supabase khi đăng nhập bằng key thất bại (authRepo.ts dòng 28; errors.ts dòng 8, 59)".

### A-74: Giới hạn mới ở design.md:254 chưa ghi ai chọn (không chặn)

**Vị trí:** design.md:254, câu "Change này giữ như vậy vì app luôn chạy trong tab trình duyệt và luồng này hiếm gặp."

**Tình huống:**
- Đây là quyết định của AI điều phối khi xử lý A-72, theo bảng "Finding vòng 17".
- Các lựa chọn tương tự trong design đều ghi người chọn, ví dụ "Đây là lựa chọn của AI, chờ Linh xác nhận ở QRP-T00" (design.md:206) hay "Ngưỡng do AI chọn" (design.md:354).
- Câu mới chỉ ghi "Change này giữ như vậy", không cho biết ai chọn.

**Đề xuất sửa:** thêm "Đây là lựa chọn của AI ngày 09/12/2026 khi xử lý ghi chú A-72." Nếu muốn Linh thấy điểm này, thêm một dòng vào mục "Việc chờ Linh". Việc này không bắt buộc, vì đây chỉ là giữ hành vi đã có trong spec.

## Kiểm khác

- `review-r17-a.md` được lưu đúng nguyên văn. Diff với bản trích từ transcript chỉ khác dòng ghi chú của AI điều phối (dòng 3–4, ngày 09/12/2026) và ký tự xuống dòng ở cuối file.
- `npx --no-install openspec validate add-qr-device-pairing --strict` trả "Change 'add-qr-device-pairing' is valid".
- `trace_check.py` chạy với thư mục làm việc là scratchpad, kết quả OK.
- Tôi không sửa file nào trong repo, không gọi mạng và không chạm Supabase hay staging.
- Báo cáo không chứa Store Key, token, mã ghép hay PIN thật.
