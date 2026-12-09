Báo cáo reviewer B, vòng spec 14

Lưu nguyên văn báo cáo của subagent reviewer ngày 09/12/2026. AI điều phối chỉ thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: CHANGES_REQUESTED.** B-50…B-54 đều đã đóng. Phần sửa B-51 thêm mốc 30 giây cho phép bỏ lượt ghép, và mốc này sinh một finding chặn mới, B-55: lượt đã bỏ vẫn chạy nền nhưng spec chưa nói nó được và không được làm gì.

Mình chỉ đọc, không sửa file nào trong hai repo. Để đối chiếu báo cáo vòng 13 nguyên văn, mình ghi một file tạm ngoài repo: `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\my-r13-b.md`.

**Kiểm hash**
- Lúc bắt đầu (09/12/2026 07:35:47 +0700): `sha256sum -c` trên manifest r14 cho 35/35 OK. Bản chụp `qrp-r14` cũng 35/35 OK. SHA của file manifest bắt đầu bằng `a01b7223c6c5433b`. Repo docs ở HEAD `ada0307`, nhánh `docs-qr-device-pairing-20261206`.
- Lúc kết thúc (09/12/2026 07:38:52 +0700): vẫn 35/35 OK.
- `openspec validate add-qr-device-pairing --strict` trả "Change 'add-qr-device-pairing' is valid".
- `review-r13-b.md` khớp nguyên văn báo cáo vòng 13 của mình, chỉ khác dòng ghi chú của điều phối. Chi tiết nhỏ: dòng ghi chú ghi ngày 08/12/2026, còn báo cáo kết thúc lúc 09/12/2026 07:29:57.

## B-50…B-54

| Finding | Trạng thái | Căn cứ |
|---|---|---|
| B-50 | Đóng | design.md:34 và 228, spec.md:42: hạn 20 giây tính cho cả lời gọi, dùng `AbortController` + `setTimeout` + `Promise.race`. Cách này khớp `createEmailChangePort` (ownershipTransferPort.ts:84–102). Hạn này phủ được bước `getSession` mà `fetchWithAuth` chờ trước khi gọi fetch (supabase-js index.cjs:293–294). Fetch gửi sau khi đã hủy mang signal đã hủy, nên postgrest bị từ chối ngay. TC-18 (f-b) bác bỏ được bản hiện thực chỉ dùng signal; (f-c) kiểm phần về muộn. |
| B-51 | Đóng | design.md:341 giờ ghi đúng StorePairingScreen.tsx:51, 58: "Quay lại" bấm được trong lúc chờ. Mốc 30 giây giữ lại lối ra, và việc này đã vào QRP-T00 chờ Linh. TC-07 (f4) kiểm mốc 29,999/30 giây, kết quả thành công về muộn không có thông báo, và việc chuyển sang màn nhập PIN. Ca này bác bỏ được bản đặt `invalidateQueries` trong callback của `mutate`, vì TanStack v5 không gọi callback đó sau khi component đã unmount; mẫu ở useSessionFlow.ts:48–51 đặt ở mức hook. Nhưng mốc 30 giây sinh B-55. |
| B-52 | Đóng | design.md:224 đã ghi đúng về mã của lời gọi bị hủy. |
| B-53 | Đóng | TC-18 (g') mở lại lúc lời gọi cũ còn chạy, kỳ vọng có đúng 1 lời gọi mới và chỉ hiện mã mới. Ca này bác bỏ được bản dùng lại lời gọi trong cache. |
| B-54 | Đóng | Đã dùng `setTimeout` thay `AbortSignal.timeout`, nên fake timers của vitest điều khiển được. TC-12 (i) và TC-18 (f) kiểm mốc 19 999 / 20 000 ms. |

**Nhận xét A-64, A-65 trong phạm vi của B**
- **A-64:** trùng B-50, đã đóng.
- **A-65:** trùng B-53, đã đóng. Hủy lời gọi khi đóng panel không gây trạng thái chết: nếu việc làm mới phiên của auth-js vẫn chạy, lần "Thử lại" sau đó cũng bị giới hạn 20 giây.

## Finding mới

### B-55 — Lượt ghép bị bỏ sau 30 giây vẫn chạy nền mà spec không giới hạn nó (chặn)

**Vị trí:** spec.md:101 và kịch bản ở dòng 117; design.md:205–207 và 340; usecases.md:136; testplan.md:119 và 129 (TC-07 (f4)).

**Tình huống**
1. **Câu chữ chuẩn mâu thuẫn.** spec.md:101 vẫn ghi "Mỗi tab SHALL chỉ có một lượt ghép chạy tại một thời điểm". Nhưng sau khi bấm "Quay lại", design.md:206 cho lượt cũ chạy nền, và tab được bắt đầu lượt mới. Thế là cùng lúc có hai lượt chạy.
2. **Lượt cũ có thể đè trạng thái của lượt mới.** Spec không nói chỉ lượt hiện tại mới được kết thúc khóa lượt, hiện câu báo hay đổi màn. Một cách viết rất tự nhiên là dùng một cờ chung và xóa cờ trong `finally`. Khi đó, lượt cũ xong lúc lượt mới đang chạy sẽ:
   - bật lại các nút của lượt mới;
   - khiến link mã tới sau đó đi vào dòng 9 thay vì dòng 8, tức có hai lần đổi mã song song.
   TC-07 (f4) chỉ có một lượt nên không bắt được lỗi này.
3. **Lượt đã bỏ vẫn mở thêm bước mạng mới, dù những bước này bỏ được.**
   - Lượt bằng mã gặp `verifyOtp` lỗi lần đầu thì tự "chạy lại cả lượt" (design.md:207): thêm một POST `/api/owner-otp` (bị đếm vào giới hạn theo IP), và có thể gọi lại `clearEmployeeCredential`. `clearEmployeeCredential` xóa token của nhân viên đang đăng nhập nếu tab đã ghép lại xong bằng một lượt khác (employeeCredential.ts:12–15).
   - Lượt bằng ảnh đang treo ở bước `import()` của `jsqr`: khi `import()` trả về muộn, lượt vẫn đi tiếp tới giải mã ảnh rồi gửi yêu cầu đổi mã.
4. **Bước dọn dẹp của lượt cũ có thể đăng xuất một phiên đang dùng.** Ví dụ:
   - Lượt bằng mã treo ở `getStoreSession` sau khi `verifyOtp` đã ghi phiên. Người dùng bỏ lượt, ghép lại bằng key và nhân viên đăng nhập.
   - Lượt cũ lỗi về muộn, chạy bước đăng xuất cục bộ, và xóa phiên mà POS đang dùng.
   - Nếu adapter dùng chung tập `localSignOuts` của `SupabaseAuthRepo` (authRepo.ts:44–49, 53–66), sự kiện mất phiên bị nén, nên app không báo gì.
   - design.md:340 mới nêu trường hợp hai lượt chồng nhau, chưa nêu trường hợp này.
5. **Lỗi `WRITE_PROTOCOL_UNSUPPORTED` về muộn vẫn mở màn cập nhật.** Lượt cũ lỗi muộn ở bước kiểm hợp đồng vẫn đi qua `MutationCache.onError` toàn app (AppProviders.tsx:30) và mở màn yêu cầu cập nhật vào một lúc bất kỳ. Spec chưa nói điều này có được coi là "hiện thông báo" (bị cấm ở spec.md:101) hay không.

**Đề xuất sửa**
1. Sửa spec.md:101 thành: mỗi tab chỉ có một lượt ghép đang được theo dõi; lượt đã bỏ có thể còn chạy nền.
2. Ghi rõ: mỗi lượt có một mã định danh. Chỉ lượt hiện tại được kết thúc khóa, hiện câu báo hay đổi màn. Lượt đã bỏ chỉ được làm mới query phiên quán khi thành công.
3. Truyền signal "đã bỏ" vào luồng ghép và `redeemCode`. Sau khi bỏ:
   - không chạy lại `verifyOtp`, không gửi POST mới, không gọi lại `clearEmployeeCredential`;
   - lượt bằng ảnh không gửi yêu cầu đổi mã;
   - vẫn kiểm số quán và vẫn đăng xuất khi lỗi đối với phiên mà chính lượt đó đã ghi.
4. Chọn rồi ghi rõ cách xử lý `WRITE_PROTOCOL_UNSUPPORTED` về muộn: hoặc chấp nhận màn cập nhật như giới hạn sẵn có, hoặc không gọi `requireCompatibilityUpdate` cho lượt đã bỏ.
5. Thêm vào mục Rủi ro ở design.md:340: lượt đã bỏ, khi kết thúc muộn, có thể xóa hoặc thay phiên của một lượt ghép xong sau nó, kể cả lúc nhân viên đang dùng POS.
6. Thêm ca kiểm:
   - TC-07 (f5): bỏ lượt mã lúc 30 giây, bắt đầu lượt key lúc 31 giây, lượt mã kết thúc lúc 35 giây (lần lượt thử thành công và lỗi) trong khi lượt key còn chạy. Kỳ vọng: các nút của lượt key vẫn tắt, mốc 30 giây tính từ giây 31, link mở lúc 36 giây vẫn bị bỏ, và không có câu báo nào của lượt mã.
   - TC-07 (f6): sau khi bỏ, `verifyOtp` lỗi lần đầu. Kỳ vọng: 0 yêu cầu `redeemPairingCode` thêm.
   - TC-07 (f7): lượt bằng ảnh có `import()` treo, bỏ lượt, sau đó `import()` trả về. Kỳ vọng: 0 yêu cầu `redeemPairingCode`.

## Đã kiểm, không có finding

- **Hủy lời gọi tạo mã khi đóng panel:** signal từ panel hủy `controller` của adapter (design.md:34, 230). Mã do server đã tạo xong trở thành mã mồ côi như đã ghi ở design.md:224. Không lộ token.
- **Mốc 30 giây và hạn 20 giây của POST:** hai mốc không chồng chéo. Lối bỏ lượt chỉ hiện khi lượt treo ở `signInWithPassword`, `verifyOtp`, `getStoreSession` hoặc ở bước đọc ảnh.
- **Kết quả về muộn khi người dùng đã sang màn khác:** thành công muộn khi tab đang ở màn ghép thì màn đứng yên, như App.tsx:65. Thành công muộn khi tab đang ở luồng tạo quán đã có trong mục Rủi ro (design.md:340).
- Ngoài mốc 30 giây (đã đưa vào QRP-T00 chờ Linh), phần sửa không đổi hành vi nào khác của luồng Store Key.
