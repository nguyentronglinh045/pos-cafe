# Phiếu test QR trên domain chính (QRP-T16: TC-QRP-29 và TC-QRP-19)

Phiếu này dành cho các thành viên nhóm test trên điện thoại thật, sau khi Linh phát hành PR QRP-T16. Theo DEC-QRP-22, TC-QRP-19 chạy trên domain chính cùng TC-QRP-29. AI soạn các bước. Các thành viên làm trên máy thật rồi gửi kết quả cho Linh. AI ghi biên bản từ kết quả đó.

Trạng thái ngày 16/12/2026: **đã phát hành, các ca trên máy thật chưa chạy**.

## Phát hành (16/12/2026)

- Linh merge PR [#90](https://github.com/nguyentronglinh045/pos-cafe/pull/90) vào `main`, commit merge `b895844`. POS light CI dạng push trên commit này đạt (run 49778789313, lần 1).
- Theo DEC-QRP-23, AI chạy workflow "Frontend public demo (manual)" (run 49782216929). Preflight đạt, Linh duyệt environment `production`, cả hai job đạt.
- Bước kiểm sau phát hành của script đạt: `READY`, domain `pos-cafe-azure.vercel.app`, sha `b895844`, deployment `dpl_DZYw…`, dữ liệu staging.
- AI kiểm thêm, không dùng khóa và không ghi database:
  - Bundle của trang chủ có build `b895844`, có nút nhập ảnh mã QR, có mục "Ghép điện thoại bằng QR" và có origin `https://pos-cafe-azure.vercel.app`.
  - Khóa ingress: AI gửi `redeemPairingCode` với mã 1 ký tự qua cổng của bản demo và nhận 400 `PAIRING_CODE_INVALID`. Edge chỉ trả mã này sau khi chữ ký ingress hợp lệ; khóa lệch thì trả 503 `PAIRING_UNAVAILABLE`. Vậy khóa ingress của bản demo trùng khóa của Edge. Mã sai định dạng bị từ chối trước khi gọi database. Cùng phép thử trên Preview bước 4 cũng trả 400.
  - Trước phát hành, cổng demo build `6f17840` trả 400 `A_REQUEST_INVALID` cho cùng yêu cầu.

## Chuẩn bị

- **Domain:** `https://pos-cafe-azure.vercel.app/`, commit `b895844`.
- **Quán:** chỉ dùng quán thử số 53. Không dùng quán thật.
- **Máy tính:** một máy tính ghép quán 53 trên domain chính, chủ quán đã nhập PIN.
  - Linh ghép bằng Store Key mới, không đọc key ra cho người khác.
- **Điện thoại:** chưa ghép quán nào trên domain chính. Nếu đã ghép, gỡ ghép trước khi test.
- **Không được gửi** Store Key, PIN, ảnh chụp mã QR hay link trong mã vào nhóm chat chung. Chỉ gửi kết quả theo bảng ở cuối phiếu.
  - Ảnh chụp màn hình được phép, nhưng phải che mã QR và thanh địa chỉ khi đang có `#pair-token=`.
- **Hạn mã:** mỗi mã sống 5 phút. Mã hết hạn thì bấm tạo mã mới trên máy tính.
- **Mở phần mã QR:** trên máy tính, vào Cài đặt, chọn mục "Ghép điện thoại bằng QR".

## Các ca

Đánh dấu Đạt hoặc Không đạt cho từng ca. Nếu Không đạt, ghi thông báo hiện trên màn hình đúng như máy hiện.

### C1. Nội dung mã (TC-QRP-29 (a))

1. Mở phần mã QR trên máy tính.
2. Quét bằng một app đọc QR **không tự mở link**, ví dụ chức năng xem trước của camera Android, hoặc app quét có nút "Sao chép".
3. Chỉ ghi phần đầu của link, không chép phần sau dấu `=`.

**Đạt khi:** link bắt đầu bằng `https://pos-cafe-azure.vercel.app/#pair-token=`.

### C2. Camera iPhone, Safari (TC-QRP-29 (b), TC-QRP-19)

1. Mở camera có sẵn của iPhone, quét mã trên máy tính, chạm vào link hiện ra.
2. Chờ đến khi app vào màn nhập PIN.

**Đạt khi:**
- trên màn có dòng "Đang ghép máy bằng mã QR…", sau đó thông báo "Đã ghép thiết bị" và màn nhập PIN của quán 53;
- không phải gõ Store Key;
- thanh địa chỉ chỉ còn `pos-cafe-azure.vercel.app/`, không còn `#pair-token`.

Xong thì gỡ ghép điện thoại: Cài đặt, bỏ ghép thiết bị.

### C3. Camera Android, Chrome (TC-QRP-19)

Giống C2, dùng camera có sẵn của Android (hoặc Google Lens) và mở bằng Chrome.

**Đạt khi:** giống C2.

### C4. Quét bằng Zalo (TC-QRP-19)

1. Trong Zalo, dùng chức năng quét mã QR để quét mã trên máy tính.
2. Ghi lại Zalo mở link trong trình duyệt của Zalo hay chuyển sang trình duyệt khác.

**Đạt khi:** có dòng "Đang ghép máy bằng mã QR…", rồi vào màn nhập PIN. Trong trình duyệt của Zalo, màn PIN có thêm gợi ý mở bằng trình duyệt của máy.

**Ghi riêng:** nếu Zalo chỉ mở màn chào, không có dòng "Đang ghép máy bằng mã QR…", ghi đúng như vậy. Linh sẽ quyết định có chấp nhận đây là giới hạn đã biết hay không.

### C5. Nhập ảnh mã trên iPhone (TC-QRP-19)

1. Trên máy tính, bấm tải ảnh mã về, rồi gửi ảnh đó qua Zalo sang iPhone. Chỉ gửi trong chat riêng giữa hai người test.
2. Trên iPhone, lưu ảnh vào Ảnh.
3. Mở `https://pos-cafe-azure.vercel.app/`, chọn "Đã có quán", rồi bấm "Nhập ảnh mã QR" và chọn ảnh vừa lưu.

**Đạt khi:** vào màn nhập PIN của quán 53.

Nếu app báo không đọc được ảnh, ghi lại thông báo, và xem ảnh lưu ra là HEIC hay JPG.

### C6. Màn ngang (TC-QRP-19)

Xoay điện thoại ngang, rồi làm lại C2 hoặc C3 và C5.

**Đạt khi:** mọi nút chính (Ghép thiết bị, Nhập ảnh mã QR, Quay lại) bấm được mà không phải cuộn ngang.

### C7. Nhiều máy quét cùng lúc (TC-QRP-19)

1. Hai hoặc ba người cầm điện thoại chưa ghép, cùng quét **một** mã trong khoảng 1 giây.
2. Ghi số máy vào được màn nhập PIN.
3. Máy nào báo lỗi thì quét lại cùng mã (nếu mã còn hạn) và ghi kết quả lần quét lại.

**Đạt khi:** mọi máy vào được màn nhập PIN, kể cả máy phải quét lại lần hai. Nếu máy quét lại vẫn lỗi, ghi thông báo lỗi; AI sẽ báo Linh.

### C8. Mã hết hạn (kiểm thêm)

1. Để mã trên máy tính quá 5 phút, đến khi máy tính báo mã hết hạn.
2. Quét mã cũ đó bằng điện thoại.

**Đạt khi:** điện thoại báo mã không hợp lệ hoặc đã hết hạn, và không vào màn nhập PIN.

## Dọn sau khi test

- Gỡ ghép mọi điện thoại đã ghép quán 53.
- Xóa ảnh mã trong chat Zalo và trong Ảnh của iPhone.
- Báo Linh khi xong, để Linh quyết định có thu hồi phiên hay đổi Store Key của quán 53.

## Kết quả

Commit đã phát hành: `b895844`. Ngày test: `__/__/2026`.

| Ca | Người chạy | Máy (model, hệ điều hành, trình duyệt) | Kết quả | Ghi chú |
| --- | --- | --- | --- | --- |
| C1 |  |  |  |  |
| C2 |  |  |  |  |
| C3 |  |  |  |  |
| C4 |  |  |  |  |
| C5 |  |  |  |  |
| C6 |  |  |  |  |
| C7 |  |  |  | Số máy vào màn PIN: __ / __ |
| C8 |  |  |  |  |

## Nếu có lỗi

Nếu C2 hoặc C3 không đạt, hoặc có lỗi nghiêm trọng khác, Linh tắt nhanh tính năng bằng cách gỡ secret `POS_CAFE_QR_PAIRING_ENABLED` của Edge Function trên staging (QRP-T16 mục Lùi lại). Sau khi tắt:
- việc quét mã sẽ báo không dùng được;
- nhập Store Key vẫn chạy như cũ.
