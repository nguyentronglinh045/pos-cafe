Báo cáo reviewer A, vòng spec 26

Lưu nguyên văn báo cáo của subagent reviewer ngày 12/12/2026. AI điều phối chỉ thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

Tôi kiểm manifest `qrp-candidate-r26.sha256` (SHA của file manifest bắt đầu bằng `562d9ccffe8cf476`) ở thư mục gốc docs hai lần trong ngày 12/12/2026:
- lúc bắt đầu, 17:45:37;
- lúc kết thúc, 17:47:29.

Cả hai lần đều khớp 58/58 file. HEAD vẫn là `831f5c4`. Working tree khớp từng byte với snapshot `qrp-r26`.

So với snapshot `qrp-r25`, có năm file thay đổi:
- ba file đã có: hồ sơ task, design.md, testplan.md;
- hai file mới: `review-r25-a.md` và `review-r25-b.md`.

Tôi không ghi file nào trong repo.

**Kết luận: APPROVE.** Mọi mục của bảng "Finding vòng 25" đã đóng, và phần sửa không tạo mâu thuẫn mới. Có một ghi chú mới, không chặn (A-91).

## Các mục vòng 25

**A-88 (cùng B-78): đã đóng.** Câu cuối mục "Nhiều tab cùng ghép" (design.md:389) nay tách làm hai.
- Các giới hạn của việc bỏ lượt, tính từ câu "Bỏ lượt ghép ở một tab" trở đi, ghi là AI đề xuất và Linh xác nhận theo điểm 2. Phần này khớp với điểm 2 của DEC-QRP-14 và với tin AI giải thích lúc 10:15 UTC. Tin đó có nêu: phiên của tab khác được giữ, lượt bằng key đã ghi đè thì tab khác mất phiên theo, và trường hợp hiếm tab khác phải ghép lại.
- Giới hạn khi hai tab ghép hai quán cùng lúc ghi là AI đề xuất, nằm trong bộ spec Linh duyệt ở QRP-T00.

Dòng tương ứng ở bảng "Ghi xác nhận năm điểm" (hồ sơ:514) ghi đúng như vậy. Ngoài hai chỗ này, không còn chỗ nào gắn giới hạn ghép đồng thời với tên Linh. Cụm "bộ spec Linh duyệt ở QRP-T00" là cách viết đã có ở DEC-QRP-12. QRP-T00 vẫn ghi "chờ Linh duyệt bộ spec", nên câu này không ghi quá điều Linh đã nói.

**A-89 (cùng B-77): đã đóng.** Tôi đối chiếu với auth-js 2.108.1.
- (f5-i) ở testplan.md:130 và 156 nay có ba bổ sung:
  - access token còn hạn ít nhất 1 giờ, nên `_setSession` đi nhánh `GET /auth/v1/user`;
  - test chờ 100 ms sau khi cổng trả, trong lúc lần làm mới vẫn bị giữ, rồi mới bấm;
  - mong đợi là không có yêu cầu nào tới `/auth/v1/` sau lúc bấm, ngoài lần làm mới đang giữ.
- Hiện thực kiểm cờ trước khi chờ khởi tạo sẽ gửi `GET /auth/v1/user` khi lần khởi tạo xong, nên ca nay bác bỏ được hiện thực đó.
- Hiện thực đúng đạt cả mong đợi mới. Commit guard bỏ kết quả làm mới. Sau đó tick tự làm mới chạy lại và thấy phiên `null`, nên không gửi yêu cầu nào.
- (f5-f) ở testplan.md:127 và 153 có thêm spy trên `setSession` đặt `setTimeout(0)`. Với auth-js 2.108.1, đường từ `setSession` tới `fetch` chỉ qua `initializePromise` đã xong và các hàm gọi đồng bộ, nên `GET /auth/v1/user` đã tới fetch giả lập trước khi callback chạy.
- Câu ở design Client bước 3 (design.md:239) nay ghi đúng ca nào kiểm điều gì.

**A-90 (cùng B-80): đã đóng.** design.md:392 nay ghi "đã được ghi vào trình duyệt rồi bị gỡ hay chưa từng được ghi", kèm hai ví dụ. Cách ghi này thống nhất với điểm 2 của DEC-QRP-14.

**B-79: đúng với code.** Trong auth-js, khối `finally` của `_initialize` gọi `_handleVisibilityChange()`. Hàm này gắn lại listener `visibilitychange` và gọi `_onVisibilityChanged(true)`, tức chỉ chạy lại `_startAutoRefresh`. Tick tự làm mới qua `_useSession` thấy phiên `null` và trả về trước `_callRefreshToken`. Vì vậy câu "vô hại" ở design Client bước 2 là đúng.

**B-81: đã đóng.** Cả hai chỗ trong hồ sơ (Trạng thái và câu dẫn mục "Ghi chú vòng 24") nay ghi "spec là đầu vào của code, là yêu cầu và ràng buộc kết quả của code". Tôi đối chiếu với tin của Linh lúc 10:12 UTC trong transcript phiên chính: câu này đúng ý Linh và không thêm vế nào.

**Cập nhật hồ sơ:**
- Dòng Trạng thái vòng 25 đúng với hai báo cáo: cả hai `CHANGES_REQUESTED`, A-86 và A-87 đóng, B-76 đúng với auth-js, A-88/B-78 chặn chung, B-77 chặn thêm.
- Danh sách báo cáo đã có vòng 25.
- Cột xác nhận của bảng "Ghi chú vòng 24" đúng với kết luận của từng reviewer.
- Bảng "Finding vòng 25" mô tả đúng các finding và cách sửa.
- Dòng validate ghi "tới vòng 26". Tôi chạy lại `openspec validate add-qr-device-pairing --strict` và kết quả hợp lệ.
- Bước tiếp theo mục 1 hợp lý.
- `trace_check.py` chạy từ scratchpad báo OK.

**`review-r25-a.md`:** khớp với báo cáo vòng 25 tôi trích lại từ transcript. Chỉ khác dòng ghi chú của điều phối (dòng 3–4) và ký tự xuống dòng cuối file.

## Ghi chú mới

### A-91 (không chặn): (f5-f) chạy trong jsdom nên không bắt được `lock` mặc định dùng Web Locks

**Vị trí:** design.md:239, câu "Khi nâng phiên bản auth-js, hai ca này phải đạt lại".

**Vấn đề:** B-77 lấy ví dụ một bản auth-js sau có `lock` mặc định. Nếu bản đó chỉ dùng `navigator.locks` khi trình duyệt có API này, (f5-f) vẫn đạt, vì jsdom không có `navigator.locks`. Trong khi đó, trên trình duyệt thật lại có thêm bước chờ qua task giữa `setSession` và lúc gửi yêu cầu. Câu "hai ca này phải đạt lại" khiến người đọc nghĩ chỉ cần hai ca đạt là đủ.

**Sửa đề xuất:** thêm vế: khi nâng phiên bản, đọc lại giá trị mặc định của `lock` trong `GoTrueClient` (bản 2.108.1 chỉ dùng khóa khi `settings.lock` được truyền).

Báo cáo không chứa Store Key, token, mã ghép hay PIN thật.
