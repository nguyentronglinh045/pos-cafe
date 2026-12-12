Báo cáo reviewer A, vòng spec 27

Lưu nguyên văn báo cáo của subagent reviewer ngày 12/12/2026. AI điều phối chỉ thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

Tôi kiểm manifest `qrp-candidate-r27.sha256` (SHA của file manifest bắt đầu bằng `402ac97fe807da17`) ở thư mục gốc docs hai lần trong ngày 12/12/2026:
- lúc bắt đầu, 17:49:28;
- lúc kết thúc, 17:50:49.

Cả hai lần đều khớp 60/60 file. HEAD vẫn là `831f5c4`. Working tree khớp từng byte với snapshot `qrp-r27`.

So với snapshot `qrp-r26`, có sáu file thay đổi:
- bốn file đã có: hồ sơ task, design.md, proposal.md, testplan.md;
- hai file mới: `review-r26-a.md` và `review-r26-b.md`.

Tôi không ghi file nào trong repo.

**Kết luận: APPROVE.** Ba mục của bảng "Finding vòng 26" đã đóng, và phần sửa không tạo mâu thuẫn mới. Có một ghi chú mới về câu chữ, không chặn (A-92).

## Các mục vòng 26

**A-91 (cùng phần lock của B-82): đã đóng.** Design Client bước 3 (design.md:239) nay ghi rằng khi nâng auth-js thì phải đọc lại giá trị mặc định của `lock` trong `GoTrueClient`. Câu này đúng với code: bản 2.108.1 chỉ gán `this.lock` khi `settings.lock != null`. Design cũng ghi rõ jsdom không có `navigator.locks`, nên hai ca kiểm không thấy được bước chờ khóa mà trình duyệt thật có thể có.

**B-82: đã đóng.** (f5-f) ở testplan.md:127 nay đặt spy trên `client.auth.initialize`. Spy gọi hàm gốc, gắn `.then` đặt `setTimeout(0)` vào promise trả về, rồi trả chính promise đó. Mong đợi ở testplan.md:153 thêm "Spy được gọi đúng 1 lần".

Tôi đối chiếu với auth-js 2.108.1:
- `initialize()` khi đã có `initializePromise` trả về một promise mới. Bước `.then` của spy được gắn trước lệnh `await` của `redeemCode`, nên timer được đặt trước khi `redeemCode` chạy tiếp.
- Ở hiện thực đúng, đoạn từ lúc đó qua bước kiểm, `setSession` rồi tới `fetch` chỉ có microtask, nên `GET /auth/v1/user` tới trước callback.
- Hiện thực chèn một bước chờ qua task ở đoạn này sẽ trượt ca.
- Mong đợi "đúng 1 lần" chặn được trường hợp port giữ sẵn tham chiếu hàm. Ngoài constructor, auth-js và supabase-js không tự gọi `initialize()`, và lần gọi trong constructor xảy ra trước khi spy được cài.

Câu ở design.md:239 ("kiểm từ lúc `initialize()` xong, qua bước kiểm lượt đã bỏ và lời gọi `setSession`, tới lúc gửi `GET /auth/v1/user`") ghi đúng phạm vi mà ca này kiểm.

**B-83: đã đóng.** Cụm "nằm trong bộ spec chờ Linh duyệt ở QRP-T00" nay có ở các chỗ sau:
- design.md:389;
- DEC-QRP-12 (proposal.md:227);
- hai dòng ở hồ sơ.

Tôi grep toàn bộ change và hồ sơ: cụm cũ không có "chờ" chỉ còn trong câu mô tả finding (hồ sơ:102, 538). Dòng A-02 ở bảng lịch sử ghi "để Linh duyệt ở QRP-T00", tức là việc sắp làm. Không còn chỗ nào có thể đọc thành Linh đã duyệt bộ spec.

**Cập nhật hồ sơ:**
- Dòng Trạng thái vòng 26 đúng với hai báo cáo: cả hai `APPROVE`, mọi mục vòng 25 đóng, ba ghi chú không chặn.
- Danh sách báo cáo đã có vòng 26.
- Cột xác nhận của bảng "Finding vòng 25" ghi "A, B: đóng ở vòng 26", đúng với kết luận của cả hai báo cáo vòng 26.
- Bảng "Finding vòng 26" mô tả đúng B-82, A-91 và B-83.
- Dòng validate ghi "tới vòng 27". Tôi chạy lại `openspec validate add-qr-device-pairing --strict` và kết quả hợp lệ.
- Bước tiếp theo mục 1 hợp lý.
- `trace_check.py` chạy từ scratchpad báo OK.

**`review-r26-a.md`:** khớp với báo cáo vòng 26 tôi trích lại từ transcript. Chỉ khác dòng ghi chú của điều phối (dòng 3–4) và ký tự xuống dòng cuối file.

## Ghi chú mới

### A-92 (không chặn): hồ sơ gắn việc sửa ghi chú vòng 26 với yêu cầu của Linh rộng hơn lời Linh

**Vị trí:** hồ sơ:102 ("Theo yêu cầu của Linh ghi rõ ghi chú vào spec, AI sửa theo bảng 'Finding vòng 26'…") và câu dẫn bảng "Finding vòng 26" ở hồ sơ:532 ("AI ghi rõ vào spec theo yêu cầu của Linh").

**Vấn đề:** tôi đọc transcript phiên chính. Sau câu "Đồng ý cả 5" (10:31 UTC), Linh không có tin nhắn nào mới. Yêu cầu lúc 10:12 UTC chỉ nói về "phần 3 ghi chú nhỏ" của vòng 24, kèm lý do chung là spec là đầu vào của code. Việc dùng cùng cách cho ba ghi chú vòng 26 là AI áp dụng lý do đó. Đây là lựa chọn hợp lý và không đổi nội dung quyết định nào của Linh, nhưng hồ sơ đang ghi như thể Linh đã yêu cầu cho cả các ghi chú này.

**Sửa đề xuất:** ghi rõ hai bước, ví dụ: "Ngày 12/12/2026 Linh yêu cầu ghi rõ ba ghi chú vòng 24 vào spec vì spec là đầu vào của code; AI áp dụng cùng cách cho các ghi chú vòng 26."

Báo cáo không chứa Store Key, token, mã ghép hay PIN thật.
