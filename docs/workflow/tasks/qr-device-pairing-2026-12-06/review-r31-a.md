Báo cáo reviewer A, vòng spec 31

Lưu nguyên văn báo cáo của subagent reviewer ngày 14/12/2026. AI điều phối chỉ khôi phục các ký tự bị mã hóa khi chuyển (`&gt;`, `&amp;`) và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: APPROVE**

Cả ba finding vòng 30 đã đóng: A-99 (chặn), A-100 và A-101 (không chặn). Dòng "Tiến độ code đọc từ git" khớp git và không nói quá, nhưng còn thiếu một ý, xem A-102. Có thêm một ghi chú không chặn, A-103.

**Kiểm manifest**
- Lúc bắt đầu, 16:04:56 ngày 14/12/2026: file manifest `qrp-candidate-r31.sha256` có SHA bắt đầu bằng `d29f6da358f336fb`. Cả 66/66 file OK. HEAD là `fb027d4`. Bản làm việc trùng từng byte với snapshot `qrp-r31`.
- Lúc kết thúc, 16:06:39 ngày 14/12/2026: SHA manifest vẫn bắt đầu bằng `d29f6da358f336fb`, 66/66 OK, HEAD vẫn `fb027d4`. `git status` chỉ có ba file sửa và `review-r30-a.md` mới.

So với `qrp-r30`, chỉ hồ sơ, proposal.md và tasks.md thay đổi, cộng thêm `review-r30-a.md`. Design, spec, usecases, testplan và traceability không đổi.

## Kiểm ba finding vòng 30

**A-99 (chặn): đã đóng.** Cách tính điều kiện "QRP-T03" của QRP-T05 trong lúc chờ PostgreSQL thật nay được ghi ở cả bốn chỗ:
- proposal:316, trong DEC-QRP-16;
- tasks.md:81, ở mục Môi trường của QRP-T03;
- tasks.md:114, ở điều kiện bắt đầu của QRP-T05;
- hồ sơ:124, ở Việc chờ Linh.

Nội dung đúng câu tôi đề xuất. Điều kiện được tính khi SQL ứng viên đã có và các ca chạy được trên PGlite đã đạt. Ba ca cần nhiều kết nối vẫn chặn QRP-T03 đạt, vòng code QRP-T14 và QRP-T15.

Câu này được ghi đúng người đưa ra:
- DEC-QRP-16 ghi "AI hiểu theo tin đã gửi Linh… Đây là cách AI hiểu, không phải quyết định riêng của Linh".
- Hồ sơ ghi "theo cách AI hiểu tin đã gửi Linh".
- Hai dòng ở tasks.md dẫn tới DEC-QRP-16.

Trong transcript, lúc 09:05:03 UTC AI cũng đã nói cách hiểu này với Linh trong chat: "Theo cách mình hiểu tin đã gửi bạn, QRP-T05 vẫn được bắt đầu khi các ca chạy được trên PGlite đã đạt". Như vậy tài liệu và điều Linh được nghe khớp nhau. Điều kiện "QRP-T01 thành công" của QRP-T05 giữ nguyên.

**A-100: đã đóng.** Proposal:313 nay ghi "vì hai ca kiểm khóa giữa lượt đổi Store Key và lượt ghép, và một ca ba máy cùng đổi một mã, chỉ chạy được trên PostgreSQL thật". Câu này khớp tin 02:36 UTC gửi Linh.

**A-101: đã đóng.** Proposal:318 có "AI đề xuất: khi có PostgreSQL thật, chạy toàn bộ test hợp đồng SQL chính thức của QRP-T03, không chỉ ba ca. Biên bản ghi môi trường của từng ca." Câu này ghi đúng là AI đề xuất. Tasks.md:81 có vế tương ứng.

## Dòng "Tiến độ code đọc từ git" (hồ sơ:110)

Tôi đọc git chỉ đọc, không fetch.
- **Nhánh và các commit:** `git log origin/main..feat/qr-device-pairing-20261214` cho sáu commit trên nền `6f17840`:
  - `2a0b314`: QRP-T01, script spike;
  - `d6ed901`: QRP-T02;
  - `399534a`: QRP-T03;
  - `9fcb7f1`: QRP-T04;
  - `ddd85c4`: QRP-T05, lúc 10:00:33;
  - `6742b75`: QRP-T06, lúc 10:11:40.

  Commit mới nhất vẫn là `6742b75`. Danh sách task trong dòng này đúng.
- **"script spike, chưa chạy":** đúng. Commit `2a0b314` là script để Linh tự chạy. Transcript chưa có dấu hiệu Linh đã chạy, và lúc 09:05 UTC AI mới gửi Linh hướng dẫn chạy.
- **"test hợp đồng SQL chưa chạy":** đúng. Thân commit `399534a` ghi "Chưa chạy: máy chưa có PostgreSQL". Từ đó tới nay chưa có commit mới.
- **"QRP-T05 và QRP-T06 được làm trước khi QRP-T01 thành công, khác điều kiện bắt đầu của QRP-T05":** đúng. Thân commit `ddd85c4` còn ghi "Kiểu verifyOtp tạm là magiclink, chờ kết quả QRP-T01".
- **"AI đã báo Linh và phiên code":** đúng theo transcript. Tin gửi phiên code lúc 09:04:46 UTC: giữ hai commit là bản tạm chưa đạt, chỉ làm các task có điều kiện bắt đầu đã đủ. Tin gửi Linh lúc 09:05:03 UTC. Candidate được tạo lúc 09:04:35 UTC, sớm hơn vài chục giây, nhưng lúc tôi kiểm thì cả hai tin đã gửi.
- **"Phần này chưa được tính đạt":** không nói quá.
- Worktree của phiên code có thay đổi chưa commit, nhiều khả năng là phần màn ghép. Dòng này chỉ nói về commit nên không sai.

## Kiểm khác

- `review-r30-a.md` đúng nguyên văn. So với báo cáo vòng 30 của tôi trích từ transcript, chỉ khác dòng ghi chú điều phối ở dòng 3–4 và ký tự xuống dòng cuối file. Dấu `>` của đoạn trích ở dòng 92 đúng như bản gốc. Chuỗi `&gt;` chỉ còn trong dòng ghi chú điều phối.
- Hồ sơ ghi đúng kết quả vòng 30: `CHANGES_REQUESTED`, A-99 chặn, A-100 và A-101 là ghi chú. Dòng báo cáo vòng 30 ghi "sáu mươi lăm file", đúng.
- Bảng "Finding vòng 30" nêu đúng nội dung và cách xử lý.
- `openspec validate add-qr-device-pairing --strict` cho "Change 'add-qr-device-pairing' is valid". Câu "đạt… tới vòng 31" ở hồ sơ:62 vì vậy đúng.
- `trace_check.py` chạy từ scratchpad: OK.

## Finding mới

### A-102 (không chặn): dòng tiến độ chỉ nêu điều kiện QRP-T01, chưa nêu điều kiện QRP-T03

**Vị trí:** hồ sơ:110, "khác điều kiện bắt đầu của QRP-T05".

**Vấn đề:**
- `ddd85c4` (QRP-T05) được commit lúc 10:00 ngày 14/12. Lúc đó chưa ca SQL nào chạy, vì `399534a` ghi "Chưa chạy", và Linh mới chọn PGlite lúc 15:57 giờ VN.
- Dù đọc theo chữ hay theo cách tính mới ở A-99, điều kiện "QRP-T03" của QRP-T05 cũng chưa đủ.
- QRP-T06 cũng chưa đủ điều kiện riêng của nó, "QRP-T04 và QRP-T05 xong".

Dòng này không sai, nhưng ghi thiếu phần lệch của chính hai task này. Tin gửi phiên code đã bảo chạy các ca PGlite, nên đây chỉ là chuyện ghi chép.

**Sửa đề xuất:** "QRP-T05 và QRP-T06 được làm trước khi QRP-T01 thành công và trước khi ca SQL nào của QRP-T03 chạy, khác điều kiện bắt đầu của QRP-T05 và QRP-T06."

### A-103 (không chặn): Việc chờ Linh chưa có câu hỏi mới về spike

**Vị trí:** hồ sơ, mục Việc chờ Linh (hồ sơ:122–126).

**Vấn đề:**
- Lúc 09:04:54 UTC, AI hỏi Linh: "Phiên code có được làm tiếp phần Supabase trước khi chạy spike QRP-T01?", với hai nút "Chờ spike" và "Cho làm tạm". Linh chưa trả lời.
- Việc Linh chạy spike QRP-T01 nay đang chặn QRP-T05, T06 và phần Supabase. Việc này chỉ có ở Bước tiếp theo mục 3, chưa có trong Việc chờ Linh.
- Ở vòng 29, câu hỏi PostgreSQL đã được ghi vào Việc chờ Linh ngay khi hỏi.

**Sửa đề xuất:** thêm một dòng, ví dụ: "**Spike QRP-T01 và phần làm trước:** Linh chưa chạy spike. Ngày 14/12/2026 AI hỏi phiên code có được làm tiếp phần Supabase dựa trên QRP-T05, T06 trước khi spike chạy không, và khuyến nghị chờ spike; Linh chưa trả lời."

Báo cáo không chứa Store Key, token, mã ghép hay PIN thật.
