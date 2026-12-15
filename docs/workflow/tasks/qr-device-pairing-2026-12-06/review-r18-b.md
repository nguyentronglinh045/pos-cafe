Báo cáo reviewer B, vòng spec 18

Lưu nguyên văn báo cáo của subagent reviewer ngày 09/12/2026. AI điều phối chỉ khôi phục các ký tự bị mã hóa khi chuyển (`&amp;`) và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: CHANGES_REQUESTED.**
- **B-61 đã đóng**, và phần sửa khớp code.
- **B-62 đã đóng về mặt nội dung kiểm**, nhưng câu giải thích mới thêm ở (f4-f) mô tả sai code của adapter Supabase. Theo quy tắc, khẳng định sai về code luôn là chặn, nên mình ghi thành B-63 (chặn). Chỉ cần sửa một cụm chữ ở testplan.md:119 và một ô ở hồ sơ task dòng 379.
- Ngoài B-63, phần sửa không tạo mâu thuẫn mới. Sửa xong B-63 thì mình giữ kết luận APPROVE như vòng 17.

Mình chỉ đọc, không sửa file nào trong hai repo. Để đối chiếu báo cáo vòng 17 nguyên văn, mình ghi hai file tạm ngoài repo:
- `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\my-r17-b.md`: báo cáo vòng 17, trích từ transcript.
- `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\extract_r17.py`: script dùng để trích.

**Kiểm candidate**
- **Lúc bắt đầu (09/12/2026 08:03:00 +0700):** `sha256sum -c` trên manifest r18 cho 43/43 OK. Bản chụp `qrp-r18` cũng 43/43 OK. SHA của file manifest bắt đầu bằng `7d7c3d25b6446b71`. Repo docs ở HEAD `ada0307`, nhánh `docs-qr-device-pairing-20261206`.
- **Lúc kết thúc (09/12/2026 08:04:22 +0700):** vẫn 43/43 OK.
- **Diff `qrp-r17` với `qrp-r18`:** 6 file. Gồm hai báo cáo vòng 17 mới, hồ sơ task, design, tasks và testplan.
- **`openspec validate add-qr-device-pairing --strict`:** trả "Change 'add-qr-device-pairing' is valid".
- **`review-r17-b.md`:** khớp nguyên văn báo cáo vòng 17 của mình. Chỉ khác dòng ghi chú của điều phối và ký tự xuống dòng ở cuối file. Báo cáo gốc có `&&` ở dòng 67; bản lưu cũng có `&&`. Chuỗi `&amp;` duy nhất trong bản lưu nằm ở dòng ghi chú của điều phối.

## B-61, B-62

| Finding | Trạng thái | Căn cứ |
|---|---|---|
| B-61 điều kiện bật điểm điều khiển mock và nội dung nhật ký | Đóng | Xem B-61 ngay dưới bảng. |
| B-62 (f4-f) chưa nêu lỗi mock và nơi hiện câu lỗi | Đóng về nội dung kiểm | Xem B-62 ngay dưới bảng. Câu giải thích mới sai về code, xem B-63. |

**B-61**
- tasks.md:92 (QRP-T04) và design.md:35 nay ghi rằng điểm điều khiển chỉ bật khi `import.meta.env.DEV` và chế độ mock, theo mẫu `ownerCreateFixture` (runtimePorts.ts:114).
- Điều kiện này vẫn đủ cho test:
  - TC-07 E2E và TC-23 (e) chạy trên `smokeWebServer`, tức `npm run dev` (playwright.config.ts:5–15; testplan.md:473), nên `DEV` là true.
  - Ca build duy nhất ở testplan.md:522 chỉ đọc danh sách chunk, không dùng điểm điều khiển.
  - `vite build` đặt `DEV` là false, nên bản Preview chế độ mock (project-preview.mjs:69) không bật điểm này.
- Nhật ký ghi tên hàm và số thứ tự của token trong kế hoạch test. Như vậy là đủ để TC-07 (e) kiểm yêu cầu mang token đầu, và (f3) kiểm yêu cầu mang token in trong ảnh: mock ở mỗi trang không biết mã của trang khác, nên token hợp lệ của E2E phải đi qua kế hoạch test. Kế hoạch đã có token thì mock tự suy ra được số thứ tự, và không còn token thô nào nằm trong nhật ký.

**B-62**
- (f4-f) nay nêu lỗi mock trả về: `AppError("AUTH_REQUIRED", "Store Key không đúng.")`.
- Câu lỗi hiện ở `helperText` của ô Store Key, qua `toToastError` (StorePairingScreen.tsx:45–47, 85). `mapAppErrorToUiError` giữ `error.message` (uiError.ts:166–169), nên câu hiện ra đúng là câu của mock.
- `pairing-status` chỉ cần không còn câu mạng chậm.
- Ở chế độ mock, `pairStore` chạy là `PermissionMockAuthRepo.pairStore` (permissionRuntime.ts:94–130, dựng ở runtimePorts.ts:72), không phải `MockAuthRepo.pairStore` (mock authRepo.ts:18–21). Cả hai hiện đều không báo lỗi khi key sai. Vì vậy lỗi của (f4-f) phải đến từ kế hoạch test, đúng như QRP-T04 ghi.

## A-71, A-72 trong phạm vi B

**A-71: đóng cùng B-62**, trừ câu giải thích ở B-63.

**A-72: đóng.**
- design.md:254 ghi rằng `PAIRING_IMAGE_READER_UNAVAILABLE` kết thúc lượt ghép. Vì vậy nút "Tải lại ứng dụng" ẩn đi hoặc chưa từng hiện, và người dùng tải lại bằng nút của trình duyệt.
- Câu này khớp R5 ("Lượt kết thúc trước đó thì nút SHALL ẩn", spec.md:101) và kỳ vọng (f4-g) ở testplan.md:129.
- Câu "app luôn chạy trong tab trình duyệt" khớp code tại 29852a5: `index.html` không có manifest hay meta `apple-mobile-web-app-capable`, repo không có file web manifest và không có service worker.

## Finding mới

### B-63: (f4-f) gán sai lỗi "Store Key không đúng." cho trường hợp key sai ở adapter Supabase (chặn)

**Vị trí:**
- testplan.md:119, ca (f4-f): "giống adapter Supabase khi key sai ([authRepo.ts dòng 34])".
- Hồ sơ task dòng 379, bảng "Finding vòng 17": "như adapter Supabase khi key sai".

**Tình huống**
- **Khi key sai, adapter Supabase dừng ở dòng 28.** Key sai gồm sai chuỗi bí mật, hoặc số quán không tồn tại. Khi đó `signInWithPassword` lỗi ở bước đăng nhập, và `throwIfError(error, "AUTH_REQUIRED")` ném lỗi tại supabase authRepo.ts:28. `mapSupabaseError` (errors.ts:57–58) dùng câu mặc định của `AUTH_REQUIRED` (errors.ts:8), nên người dùng thấy "Phiên cửa hàng không hợp lệ.", không phải "Store Key không đúng.".
- **Dòng 34 là trường hợp khác.** Dòng này chỉ chạy khi đăng nhập đã thành công nhưng `storeNo` của phiên khác số quán trong key. Đó là nhánh phòng thủ, không phải trường hợp key sai.
- **Câu "Store Key không đúng." cho key sai chỉ có ở fixture mock.** Nó nằm ở ownerRecoveryFixture.ts:16, không có trong adapter Supabase.
- **Ca kiểm vẫn đúng, chỉ câu giải thích sai.** Ca (f4-f) vẫn bác bỏ được bản hiện thực sai và vẫn chạy được. Nhưng câu giải thích là khẳng định sai về code. Người viết ca staging, hoặc sửa UC sau này, có thể chép sang và kỳ vọng sai câu lỗi khi nhập key sai trên Supabase.

**Đề xuất sửa:**
- Ở testplan.md:119, sửa câu giải thích theo một trong hai cách:
  - "giống câu fixture mock dùng cho key sai (ownerRecoveryFixture.ts dòng 16)";
  - hoặc giữ dẫn chứng dòng 34 nhưng gọi đúng tên là "nhánh `storeNo` của phiên lệch với key". Nếu cần, ghi thêm rằng khi key sai, adapter Supabase báo "Phiên cửa hàng không hợp lệ." (authRepo.ts dòng 28, errors.ts dòng 8).
- Sửa ô tương ứng ở hồ sơ task dòng 379 cho khớp.
- Không cần đổi kỳ vọng của (f4-f).
