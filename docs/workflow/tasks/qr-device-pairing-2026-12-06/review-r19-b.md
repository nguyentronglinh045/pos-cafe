Báo cáo reviewer B, vòng spec 19

Lưu nguyên văn báo cáo của subagent reviewer ngày 09/12/2026. AI điều phối chỉ khôi phục các ký tự bị mã hóa khi chuyển (`&amp;`) và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: APPROVE.**
- **B-63 đã đóng.** Câu mới ở TC-07 (f4-f) mô tả đúng hành vi của adapter Supabase khi đăng nhập bằng key thất bại, và kỳ vọng của ca không đổi.
- **A-73 và A-74 đã đóng** trong phạm vi của B.
- **Còn một ghi chú không chặn, B-64:** số dòng dẫn tới `throwIfError` lệch một dòng. Mình không xếp là chặn vì nội dung mô tả hành vi vẫn đúng và chỉ cách dòng mình chỉ ra một dòng.

Mình chỉ đọc, không sửa file nào trong hai repo. Để đối chiếu báo cáo vòng 18 nguyên văn, mình ghi hai file tạm ngoài repo:
- `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\my-r18-b.md`: báo cáo vòng 18, trích từ transcript.
- `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\extract_r18.py`: script dùng để trích.

**Kiểm candidate**
- **Lúc bắt đầu (09/12/2026 08:06:15 +0700):** `sha256sum -c` trên manifest r19 cho 45/45 OK. Bản chụp `qrp-r19` cũng 45/45 OK. SHA của file manifest bắt đầu bằng `5524bba468818e53`. Repo docs ở HEAD `ada0307`, nhánh `docs-qr-device-pairing-20261206`.
- **Lúc kết thúc (09/12/2026 08:06:50 +0700):** vẫn 45/45 OK.
- **Diff `qrp-r18` với `qrp-r19`:** 5 file. Gồm hai báo cáo vòng 18 mới, hồ sơ task, design và testplan.
- **`openspec validate add-qr-device-pairing --strict`:** trả "Change 'add-qr-device-pairing' is valid".
- **`review-r18-b.md`:** khớp nguyên văn báo cáo vòng 18 của mình. Chỉ khác dòng ghi chú của điều phối và ký tự xuống dòng ở cuối file. Báo cáo gốc có một chuỗi `&amp;` mình cố ý viết, trong câu nói về dòng ghi chú vòng 17. Bản lưu giữ đúng chuỗi đó, không đổi.

## B-63

| Finding | Trạng thái | Căn cứ |
|---|---|---|
| B-63 (chặn) (f4-f) gán sai câu "Store Key không đúng." cho trường hợp key sai ở adapter Supabase | Đóng | Xem căn cứ ngay dưới bảng. |

**Căn cứ đóng B-63**
- testplan.md:119 nay cho mock của (f4-f) báo `AppError("AUTH_REQUIRED", "Phiên cửa hàng không hợp lệ.")`, và gọi đúng trường hợp là "đăng nhập bằng key thất bại".
- Câu này khớp code:
  - `signInWithPassword` lỗi thì `throwIfError(error, "AUTH_REQUIRED")` ném lỗi ở supabase authRepo.ts:28;
  - `mapSupabaseError` không tìm thấy mã đã biết trong lỗi Auth, nên dùng câu mặc định ở errors.ts:59, lấy từ errors.ts:8;
  - `mapAppErrorToUiError` giữ `error.message` (uiError.ts:166–169), nên `helperText` hiện đúng "Phiên cửa hàng không hợp lệ.".
- Kỳ vọng của (f4-f) ở testplan.md:129 không đổi và vẫn đúng.
- Câu "Store Key không đúng." không còn ở artifact nào của change.
- Hồ sơ task:
  - Ô ở dòng 381 (bảng "Finding vòng 17") ghi rõ câu giải thích cũ sai và trỏ sang A-73, B-63. Cột xác nhận ghi "đóng ở vòng 18; câu giải thích về adapter Supabase sai", khớp báo cáo vòng 18 của mình.
  - Bảng "Finding vòng 18" (dòng 385–392) ghi đúng: key sai dừng ở dòng 27–28, còn dòng 34 là nhánh phiên lệch số quán.

## A-73, A-74 trong phạm vi B

**A-73: đóng cùng B-63.**

**A-74: đóng.** design.md:254 thêm câu "Đây là lựa chọn của AI ngày 09/12/2026 khi xử lý góp ý của AI review vòng 17." Câu này chỉ ghi ai chọn, không đổi hành vi. Hành vi vẫn khớp R5 (spec.md:101) và kỳ vọng (f4-g).

## Finding mới

### B-64: số dòng dẫn tới `throwIfError` lệch một dòng (không chặn)

**Vị trí:** testplan.md:119, ca (f4-f): "`throwIfError(error, "AUTH_REQUIRED")` ở [authRepo.ts dòng 27](…#L27)".

**Tình huống:** tại 29852a5, supabase authRepo.ts:27 là dấu `});` đóng lời gọi `signInWithPassword`. `throwIfError(error, "AUTH_REQUIRED")` nằm ở dòng 28. Người mở link sẽ thấy dòng được tô ngay trên lời gọi cần xem. Mô tả hành vi vẫn đúng, nên ghi chú này không chặn.

**Đề xuất sửa:**
- Đổi thành "dòng 28", hoặc dẫn cả khối "dòng 24–28" với anchor `#L24-L28`.
- Không bắt buộc: ở cột "Thay đổi" của hồ sơ dòng 381, cụm "đã sửa ở vòng 18" có thể đổi thành "đã sửa theo góp ý vòng 18, ở candidate vòng 19", cho khớp cách các bảng khác ghi vị trí theo candidate.
