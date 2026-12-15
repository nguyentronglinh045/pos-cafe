Báo cáo reviewer A, vòng spec 33

Lưu nguyên văn báo cáo của subagent reviewer ngày 15/12/2026. AI điều phối chỉ bỏ thụt lề khi chuyển, rút đường dẫn file tạm về "scratchpad" và thêm dòng này. Bảng xử lý ghi chú nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: APPROVE**

Reviewer A, vòng spec 33. Candidate `acd23bd`, gồm `160372c` (sửa theo vòng 32) và `acd23bd` (lưu báo cáo vòng 32 và bảng "Finding vòng 32"), so với `30dc428`. Cả bảy finding vòng 32 đã đóng. Không có finding chặn mới. Hai ghi chú không chặn ở hồ sơ là A-111 và A-112.

## Tình trạng A-104 đến A-110

- **A-104 (chặn): đóng.** Câu bật cờ Preview ở spec.md:215 giờ bắt đầu bằng "Trước bước phát hành". Câu `VITE_PUBLIC_APP_ORIGIN` tách riêng và vẫn áp dụng sau phát hành, khớp QRP-R4. QRP-R11 không còn mâu thuẫn với dòng 218.
- **A-105 (chặn): đóng.**
  - TC-QRP-23 (f) giờ là test thành phần với `pairStore` chờ một promise chưa trả, kiểm cả "Quay lại" và "Chưa có quán? Tạo quán mới", và đặt sau (e) ở cả hai mục.
  - Mong đợi mới: không gọi `abandonPairingAttempt`, không tải lại trang, không có lớp "Đang tải lại…". Mong đợi này khớp code `StorePairingScreen.tsx:58,93` và cách viết của test `qrPairingFlow.test.tsx:465`.
  - Ghi chú phạm vi đã chuyển thành mục "Phạm vi." dưới dòng loại ca. QRP-T07 ghi rõ (f) là test thành phần (tasks.md:152).
  - Dòng loại ca "E2E mock + thành phần + đơn vị Edge + đơn vị script build" vẫn đúng: (e) là E2E mock, (d) và (f) là test thành phần, (b) là đơn vị Edge, (c) là đơn vị script build.
- **A-106: đóng.**
  - Hồ sơ dòng 112 giờ ghi là cách AI hiểu câu trả lời của Linh, kèm câu trích và tin AI mời chốt.
  - DEC-QRP-17 trích đúng câu hỏi "có thể gộp gọn hơn không ?" và tách câu "AI cụ thể hóa: sau khi gỡ cờ, chạy lại…".
  - Câu mới "Cùng bước, cổng `/api/owner-otp` thôi chặn… và test được sửa theo" có trong tin hai bước của AI (transcript dòng 1277), nên ghi trong phương án Linh chấp nhận là đúng.
  - Danh sách hệ quả ở DEC và ở hồ sơ đã thống nhất.
  - Bước 7 đã thêm vào Bước tiếp theo, nhưng còn hai chỗ chưa ổn (A-111).
- **A-107: đóng.** usecases.md dòng 14, 78, 135, 139 và 175 đã ghi mốc QRP-T16 và dòng tiêu đề ảnh.
- **A-108: đóng.** QRP-T16 đã thêm DEC-QRP-17 vào Input, bỏ chữ "nhỏ", và yêu cầu hash mới cho mọi file `trustedFiles` mà PR sửa, có nêu `package.json`.
- **A-109: đóng theo cách 2.** Traceability dòng 52 ghi rõ vế Store Key không có ca riêng và nêu lý do (`pairStore` của `authRepo.ts` gọi Supabase Auth trực tiếp). Lý do này khớp code. Design dòng 412 đã bỏ cụm "như trước khi có tính năng".
- **A-110: đóng.** TC-QRP-05 ghi tên quán có dấu cách giữa các từ và đã bỏ dấu cách cuối.

## Grep lại toàn change

- Đã grep `VITE_QR_PAIRING`, "bật cờ", "tắt cờ", "cờ tắt", "cờ bật" trên bảy artifact ở `acd23bd`. Không thấy mâu thuẫn mới.
- Các chỗ còn nói "bật cờ" hoặc "tắt cờ" mà không ghi mốc thì đều mô tả việc trước QRP-T16 hoặc lịch sử: design dòng 12–14 và 27, tasks QRP-T04 dòng 96–97, QRP-T07 dòng 144 và 154, QRP-T15 dòng 228, testplan dòng 24 và 36 (điều kiện chung cho bản Preview hoặc QRP-T15). TC-QRP-23 có mục Phạm vi.
- DEC-QRP-12 (proposal dòng 240) giữ câu cũ "bật `VITE_QR_PAIRING`", nhưng có ghi chú DEC-QRP-17 ngay sau.

## Bảng finding trong hồ sơ

Bảng "Finding vòng 32" ở hồ sơ dòng 601 trở đi ghi đúng mức chặn: A-104 và A-105 là chặn, các mục còn lại không chặn. Nội dung và cách xử lý từng dòng khớp với diff. Cột xác nhận "Chờ vòng 33" là hợp lý. `review-r32-a.md` có đủ kết luận và A-104 đến A-110.

## Ghi chú mới (không chặn)

**A-111 (không chặn): Bước 7 đặt sai thứ tự và lý do chưa đúng.**
- Vị trí: hồ sơ `docs/workflow/tasks/qr-device-pairing-2026-12-06.md:132` và `:138`.
- Vấn đề:
  - Bước 7 là việc làm ngay, nhưng lại đứng sau bước 6 "Sau change QR: change giới hạn thử sai PIN". Bước 1 vẫn ghi "đạt lại ở vòng 27".
  - Lý do "trước QRP-T16 code không phải đổi theo DEC-QRP-17 ngoài dòng tiêu đề ảnh đã làm" chưa đúng hẳn. TC-QRP-23 (f) mới yêu cầu thêm trường hợp "Chưa có quán? Tạo quán mới", mà test hiện có (`qrPairingFlow.test.tsx:465`) chỉ bấm "Quay lại". Vậy code phía test còn phải thêm một trường hợp.
- Câu sửa đề xuất:
  - Gộp vào bước 1: "Cổng review spec QRP-T14 đạt lại ở vòng 27; vòng spec cho DEC-QRP-17 (từ vòng 32) `APPROVE`."
  - Lý do: "AI đề xuất bước này không chặn vòng code QRP-T14, vì trước QRP-T16 app không phải đổi theo DEC-QRP-17 ngoài dòng tiêu đề ảnh đã làm; test cần thêm trường hợp 'Chưa có quán? Tạo quán mới' cho TC-QRP-23 (f)."

**A-112 (không chặn): Trạng thái của hồ sơ chưa có vòng 32.**
- Vị trí: hồ sơ dòng 63, dòng 110–111 và dòng 173.
- Vấn đề: danh sách "Review độc lập vòng spec" có dòng tóm tắt cho vòng 30 và 31 nhưng chưa có vòng 32. Danh sách liên kết báo cáo cũng dừng ở vòng 31. Câu `openspec validate` vẫn ghi "tới vòng 31".
- Câu sửa đề xuất:
  - Thêm "Vòng 32: reviewer A `CHANGES_REQUESTED` với hai finding chặn (A-104, A-105) và năm ghi chú (A-106 đến A-110); AI sửa theo bảng 'Finding vòng 32' ở `160372c` và gửi vòng 33."
  - Thêm liên kết `review-r32-a.md` vào danh sách báo cáo.
  - Chỉ cập nhật câu validate khi đã thật sự chạy `openspec validate` trên `30dc428` và `acd23bd`.

## Lệnh đã chạy (chỉ đọc)

- `git -C D:/Workspace/pos-cafe-de-tai-docs-local log --oneline -4 acd23bd`; `git diff --stat 30dc428 acd23bd`; `git diff --word-diff=plain 30dc428 acd23bd -- openspec docs/workflow/tasks/qr-device-pairing-2026-12-06.md`.
- `git show acd23bd:<artifact>` kèm grep `VITE_QR_PAIRING`, "bật cờ", "tắt cờ" trên bảy artifact.
- `git show acd23bd:docs/workflow/tasks/qr-device-pairing-2026-12-06.md` (ra file tạm trong scratchpad), grep các dòng vòng 30–33, validate và Bước tiếp theo.
- `git show acd23bd:docs/workflow/tasks/qr-device-pairing-2026-12-06/review-r32-a.md`, xem phần đầu và các tiêu đề finding.
- Đối chiếu với phần code đã đọc ở vòng 32 trên worktree `5703932`: `StorePairingScreen.tsx`, `qrPairingFlow.test.tsx:465`, `adapters/supabase/authRepo.ts`.

## Giới hạn

- Không chạy `openspec validate --strict` hay test nào.
- Không đọc lại toàn văn bảy artifact; chỉ đọc diff và kết quả grep.
- Không so từng chữ giữa `review-r32-a.md` và báo cáo gốc; chỉ kiểm phần đầu và các tiêu đề finding.
- Không kiểm lại code, vì code không đổi trong vòng này (HEAD code vẫn là `5703932`).
