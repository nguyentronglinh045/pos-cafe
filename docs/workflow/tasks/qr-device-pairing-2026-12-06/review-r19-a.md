Báo cáo reviewer A, vòng spec 19

Lưu nguyên văn báo cáo của subagent reviewer ngày 09/12/2026. AI điều phối chỉ thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: APPROVE.** A-73 và A-74 đã đóng. B-63 đóng trong phạm vi của tôi. Câu mới ở TC-07 (f4-f) mô tả đúng hành vi của adapter Supabase, nhưng dẫn lệch một dòng: `throwIfError` nằm ở dòng 28, không phải dòng 27. Tôi ghi chỗ này thành A-75. Ngoài ra có A-76 về câu chữ ở hồ sơ. Cả hai đều không chặn.

## Candidate

- `sha256sum -c` với manifest r19 (45 file) cho 45/45 OK ở cả hai lần đo: 09/12/2026 08:06:08 và 08:07:07 (lúc kết thúc). SHA-256 của file manifest: `5524bba4…e4f9`. Repo docs ở HEAD `ada0307`, còn phần sửa chưa commit.
- Diff `qrp-r18` → `qrp-r19` có 5 file: hai báo cáo vòng 18, hồ sơ task, design và testplan. Thay đổi chỉ nằm ở các chỗ bảng "Finding vòng 18" đã kê.

## Finding của reviewer A

| Finding | Trạng thái | Ghi chú |
|---|---|---|
| A-73 (chặn) | Đóng | Xem chi tiết dưới bảng. |
| A-74 | Đóng | design.md:254 nay ghi "Đây là lựa chọn của AI ngày 09/12/2026 khi xử lý góp ý của AI review vòng 17." Cách ghi này giống các lựa chọn khác của AI trong design. |

Chi tiết A-73:
- (f4-f) ở testplan.md:119 nay cho mock báo `AppError("AUTH_REQUIRED", "Phiên cửa hàng không hợp lệ.")`.
- Câu này đúng với code tại `29852a5`:
  - Key sai thì `signInWithPassword` lỗi.
  - `throwIfError(error, "AUTH_REQUIRED")` gọi `mapSupabaseError`. Lỗi của Auth không phải `AppError`, không phải `PGRST116`, và không chứa mã ứng dụng nào viết hoa, nên hàm rơi xuống dòng 59 với câu mặc định ở errors.ts:8.
  - `toToastError` giữ message của `AppError` (uiError.ts:166–169), nên helperText hiện đúng câu này.
- Kỳ vọng của ca không đổi.
- Dẫn dòng lệch một dòng, xem A-75.

## Nhận xét về B-63

B-63 đóng, vì cùng chỗ với A-73. Phần B đề xuất sửa ô ở hồ sơ cũng đã làm: dòng 381, bảng "Finding vòng 17", nay ghi rõ câu giải thích cũ sai và dẫn tới A-73, B-63.

## Finding mới

### A-75: (f4-f) đặt `throwIfError` ở authRepo.ts dòng 27, nhưng tại `29852a5` lệnh này ở dòng 28 (không chặn)

**Vị trí**
- testplan.md:119: "`throwIfError(error, "AUTH_REQUIRED")` ở [authRepo.ts dòng 27](…/29852a5/src/adapters/supabase/authRepo.ts#L27)".
- Hồ sơ task:391, bảng "Finding vòng 18": "dẫn đúng authRepo.ts dòng 27".

**Tình huống**
- Blob `src/adapters/supabase/authRepo.ts` tại `29852a5` bắt đầu bằng một dòng trống. Tôi kiểm bằng `git cat-file -p`: byte đầu tiên là `\n`.
- GitHub đánh số theo ký tự xuống dòng, nên dòng 27 là `});` đóng lời gọi `signInWithPassword`, còn `throwIfError(error, "AUTH_REQUIRED");` ở dòng 28. Kết quả `grep -n` cho cùng con số.
- Các chỗ dẫn khác trong change đã dùng cách đánh số này, ví dụ authRepo.ts dòng 15–18 ở design.md:341 và dòng 30–35 ở design.md:299. Riêng câu mới lệch một dòng.
- Yêu cầu vòng này cũng ghi "dòng 27", có lẽ do đếm bỏ dòng trống đầu file.
- Tôi xếp không chặn vì:
  - phần mô tả hành vi đã đúng;
  - link rơi vào dòng ngay trên lệnh `throwIfError`, trong cùng câu lệnh đăng nhập, nên người đọc vẫn thấy đúng đoạn code.

**Đề xuất sửa**
- Ở testplan.md:119, đổi thành "authRepo.ts dòng 28" với anchor `#L28`, hoặc "dòng 24–28" với anchor `#L24-L28` để phủ cả lời gọi đăng nhập.
- Ở hồ sơ:391, sửa "dòng 27" cho khớp.

### A-76: Hai câu ở hồ sơ task ghi lệch về vòng sửa và về lời của reviewer (không chặn)

**Vị trí**
- Hồ sơ task:381 (bảng "Finding vòng 17", ô A-71/B-62): "đã sửa ở vòng 18".
- Hồ sơ task:80 (tóm tắt vòng 18): "cả hai reviewer giữ APPROVE nếu sửa câu này".

**Tình huống**
- Câu ở dòng 381 dễ đọc thành candidate vòng 18 đã có bản sửa. Thực tế bản sửa nằm ở candidate vòng 19, đúng như cột "Vị trí trong candidate vòng 19" của bảng vòng 18.
- Câu ở dòng 80 đúng với báo cáo của B. Báo cáo vòng 18 của tôi không nói câu đó. Tôi chỉ ghi A-73 là chỗ chặn duy nhất, sửa mất một cụm từ, và A-74 không chặn.

**Đề xuất sửa**
- Dòng 381: "đã sửa theo góp ý vòng 18, trong candidate vòng 19".
- Dòng 80: "reviewer B ghi sẽ giữ APPROVE nếu sửa câu này; reviewer A chỉ chặn ở câu này". Hoặc bỏ vế đó.

## Kiểm khác

- `review-r18-a.md` được lưu đúng nguyên văn. Diff với bản trích từ transcript chỉ khác dòng ghi chú của AI điều phối (dòng 3–4, ngày 09/12/2026) và ký tự xuống dòng ở cuối file.
- `npx --no-install openspec validate add-qr-device-pairing --strict` trả "Change 'add-qr-device-pairing' is valid".
- `trace_check.py` chạy với thư mục làm việc là scratchpad, trả OK.
- Phần sửa không tạo mâu thuẫn mới giữa các artifact.
- Tôi không sửa file nào trong repo, không gọi mạng và không chạm Supabase hay staging.
- Báo cáo không chứa Store Key, token, mã ghép hay PIN thật.
