Báo cáo reviewer A, vòng spec 30

Lưu nguyên văn báo cáo của subagent reviewer ngày 14/12/2026. AI điều phối chỉ khôi phục các ký tự bị mã hóa khi chuyển (`&gt;`) và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: CHANGES_REQUESTED**

Lời Linh, các phương án và khuyến nghị AI đã nói với Linh đều được ghi đúng, không đặt vào miệng Linh điều Linh chưa nói. Ba ca cần nhiều kết nối được xác định đúng và đủ, và QRP-T03 có cả ba ca này trong phần kiểm. Ngoài ra không có thay đổi kỹ thuật nào khác. Validate đạt và `review-r29-a.md` đúng nguyên văn.

Có một finding chặn, A-99. Câu "QRP-T03 chưa đạt" được ghi đúng logic. Nhưng QRP-T05 có điều kiện bắt đầu là "QRP-T03", nên đọc theo chữ thì phần lớn việc code bị chặn cho tới khi có PostgreSQL thật. Điều đó khác với điều Linh được nghe khi chọn "PGlite trước". Có thêm hai ghi chú không chặn, A-100 và A-101.

**Kiểm manifest**
- Lúc bắt đầu, 15:59:13 ngày 14/12/2026: file manifest `qrp-candidate-r30.sha256` có SHA bắt đầu bằng `ae26115afe01d685`. Cả 65/65 file OK. HEAD là `fb027d4`. Bản làm việc trùng từng byte với snapshot `qrp-r30`.
- Lúc kết thúc, 16:02:12 ngày 14/12/2026: SHA manifest vẫn bắt đầu bằng `ae26115afe01d685`, 65/65 OK, HEAD vẫn `fb027d4`. `git status` chỉ có ba file sửa: hồ sơ, proposal.md và tasks.md.

Tôi cũng kiểm commit `fb027d4` so với candidate vòng 29. Roadmap, chỉ mục, design.md, tasks.md và `review-r28-a.md` trùng với `qrp-r29`. Proposal chỉ khác ở dòng 3, sửa A-98 đúng câu tôi đề xuất. Hồ sơ chỉ khác ở các chỗ sau:
- dòng trạng thái: "chưa xong", có thêm tên nhánh;
- dòng kết quả vòng 29;
- câu phạm vi: sửa A-97 đúng câu tôi đề xuất;
- dòng báo cáo vòng 29;
- cột Xác nhận của bảng vòng 28;
- bảng "Ghi chú vòng 29".

Nhánh `feat/qr-device-pairing-20261214` có thật và đã có commit `2a0b314`, nên câu "chưa xong" đúng.

## 1. Lời Linh và lời AI đã nói với Linh

Tôi đối chiếu với transcript phiên chính.
- Lúc 02:34 UTC, phiên code gửi tin nêu ba phương án.
- Lúc 02:36:19 UTC, AI chuyển câu hỏi tới Linh kèm phân tích và khuyến nghị (b). Tin có câu: "Nếu chưa cài được ngay thì chọn (a) để chạy trước các ca còn lại. 3 ca kia vẫn phải chạy trên PostgreSQL thật trước khi review code (QRP-T14) được tính là đạt."
- Lúc 02:41:56 UTC, AI nhắc lại khuyến nghị tự cài PostgreSQL 16. Hai nút là "Tự cài PG16" và "PGlite trước".
- Lúc 08:57:53 UTC, Linh trả lời "PGlite trước".

Đối chiếu với DEC-QRP-16 (proposal:310–320):
- **Lời Linh:** đúng nguyên văn "PGlite trước".
- **Ba phương án:** khớp tin của phiên code và tin AI gửi Linh, gồm cả chi tiết:
  - (a): thư mục tạm trên ổ C, 15–30 MB, không thêm vào `package.json`, chỉ một kết nối;
  - (b): Linh tự cài bằng bộ cài có ký số lên ổ D, 300–400 MB;
  - (c): không cài, mọi ca SQL ghi là chưa chạy.
- **Khuyến nghị:** "AI khuyến nghị (b)" đúng. DEC không nhắc rằng phiên code khuyến nghị (a). Linh cũng chưa được nghe điều đó, nên DEC ghi đúng những gì Linh được nghe.
- **Cổng QRP-T14:** câu "nếu chọn (a) thì các ca đó vẫn phải chạy trên PostgreSQL thật trước khi vòng code QRP-T14 được tính đạt" khớp tin 02:36. Ở mục Hệ quả, câu này được ghi rõ là "Theo khuyến nghị AI đã nêu", không ghi như Linh quyết định.
- **Câu "QRP-T03 cũng chưa đạt":** câu này được trình bày là suy luận, kèm lý do "Ba ca này nằm trong phần kiểm của QRP-T03". Nó không gán cho Linh, và không nói là AI đã nêu với Linh. Cách ghi người đưa ra đạt. Suy luận đúng với phần kiểm của QRP-T03 (tasks.md:84–87). Nhưng hệ quả của câu này lên điều kiện bắt đầu của QRP-T05 chưa được xử lý, xem A-99.
- **Các câu khác:**
  - "Linh chưa nêu lúc cài PostgreSQL thật" đúng.
  - "Không vào `package.json`" đúng với điều Linh được nghe.
  - Câu "Test hợp đồng SQL chính thức vẫn viết cho môi trường ghi ở QRP-T03" chỉ nhắc lại Output và Môi trường sẵn có của QRP-T03, không phải yêu cầu mới.
- **Hồ sơ:122:** ghi Linh chọn PGlite trước và chưa nêu lúc cài. Mục này dẫn tới DEC-QRP-16 và không ghi cổng QRP-T14 là quyết định của Linh. Đạt.
- **Tasks.md:81:** khớp DEC-QRP-16.

## 2. Ba ca cần nhiều kết nối

- **TC-QRP-07 (b)**, testplan:112: "ba lời gọi đổi cùng một token chạy song song trong ba kết nối".
- **TC-QRP-09 (f1), (f2)**, testplan:210–212 và 221–222: mỗi ca có hai kết nối. Một kết nối giữ giao dịch chưa commit. Mong đợi là kết nối kia phải chờ tới lúc commit, nên PGlite một kết nối không thể chạy hai ca này.
- **QRP-T03 có cả ba ca:** phần kiểm của QRP-T03 (tasks.md:84–87) gồm "07 (b)" và "09 (a)–(c), (e)–(g)", trong đó (e)–(g) bao gồm (f).
- **Không sót ca nào:** tôi tìm "kết nối", "song song", "giao dịch", "chưa commit" và "cùng lúc" trong testplan. Ngoài ba ca trên chỉ có testplan:164, và dòng đó nói về TC-QRP-25 trên staging, không phải SQL cục bộ. Ca một kết nối nào PGlite không chạy đúng, ví dụ phần vai trò ở TC-QRP-09 (e7), đã có câu chung "ghi chưa chạy kèm lý do, không ghi đạt".

## 3. Không có thay đổi nào khác

So với `qrp-r29`, `diff -rq` chỉ thấy hồ sơ, proposal.md, tasks.md và `review-r29-a.md` mới. Design, spec, usecases, testplan và traceability không đổi. So với HEAD `fb027d4`, phần chưa commit gồm:
- proposal: thêm 10 dòng của DEC-QRP-16;
- tasks.md: thêm 1 dòng ở mục Môi trường của QRP-T03;
- hồ sơ: 3 dòng thêm, 2 dòng xóa (dòng validate, dòng trạng thái vòng 30, mục Việc chờ Linh).

Không có yêu cầu SHALL/MUST, thiết kế hay mong đợi của ca kiểm nào bị đổi. `openspec validate add-qr-device-pairing --strict` cho "Change 'add-qr-device-pairing' is valid", nên câu "đạt… tới vòng 30" ở hồ sơ đúng. `trace_check.py` chạy từ scratchpad: OK.

## 4. `review-r29-a.md`

File khớp báo cáo vòng 29 của tôi trích từ transcript. Chỉ khác dòng ghi chú điều phối ở dòng 3–4 và ký tự xuống dòng cuối file. Bản trong `fb027d4` trùng với bản làm việc.

## Finding mới

### A-99 (chặn): "QRP-T03 chưa đạt" chặn QRP-T05 theo chữ, khác điều Linh được nghe khi chọn

**Vị trí:**
- proposal:316, DEC-QRP-16 mục Hệ quả: "nên QRP-T03 cũng chưa đạt";
- tasks.md:81: "task này chưa đạt khi ba ca đó chưa chạy";
- hồ sơ:122;
- điều kiện bắt đầu của QRP-T05, tasks.md:114: "QRP-T01 thành công, QRP-T03."

**Vấn đề:**
- Linh chưa nêu lúc cài PostgreSQL thật, nên trạng thái "QRP-T03 chưa đạt" có thể kéo dài không biết tới bao giờ.
- Trong tasks.md, tên task ghi trơn ở điều kiện bắt đầu nghĩa là task đó đã xong. Ví dụ QRP-T04 cần "QRP-T02", còn QRP-T06 cần "QRP-T04 và QRP-T05 xong".
- Đọc theo chữ, QRP-T05 chưa được bắt đầu. Kéo theo đó là QRP-T06, phần Supabase của QRP-T07, rồi QRP-T11 và QRP-T13: tất cả chờ PostgreSQL thật.
- Điều này khác điều Linh được nghe lúc chọn. Tin 02:36 nói (a) là để "chạy trước các ca còn lại", và đặt cổng ở QRP-T14. Tin AI gửi phiên code lúc 08:58 cũng bảo "làm tiếp từ chỗ dừng".
- Như vậy tài liệu đang để mở một trong hai khả năng, và khả năng nào cũng có vấn đề:
  - chặn phần lớn việc code tới khi có PostgreSQL thật, là hệ quả Linh chưa được nói;
  - hoặc để phiên code tự bỏ qua điều kiện bắt đầu ghi trong tasks.

Trước vòng này trạng thái "QRP-T03 đạt một phần" chưa tồn tại. DEC-QRP-16 tạo ra nó, nên phải nói rõ cách xử lý.

**Sửa đề xuất:** ghi rõ ở DEC-QRP-16 và ở điều kiện bắt đầu của QRP-T05, đúng với điều Linh được nghe. Ví dụ:

> "Trong lúc ba ca cần nhiều kết nối chờ PostgreSQL thật, điều kiện "QRP-T03" của QRP-T05 được tính khi SQL ứng viên đã có và các ca chạy được trên PGlite đã đạt. Ba ca còn lại vẫn chặn QRP-T03 đạt, vòng code QRP-T14 và QRP-T15 (Input: "QRP-T03… đã đạt cục bộ")."

Câu này phải ghi là cách AI hiểu theo tin đã gửi Linh, không ghi là quyết định của Linh. Nếu điều phối muốn chọn cách đọc chặt, tức QRP-T05 chờ PostgreSQL thật, thì phải báo Linh, vì việc đó đổi tiến độ mà Linh đã chọn.

### A-100 (không chặn): lý do khuyến nghị (b) chỉ nêu hai trong ba ca

**Vị trí:** proposal:313, "AI khuyến nghị (b), vì các ca cần nhiều kết nối kiểm khóa giữa lượt đổi Store Key và lượt ghép".

**Vấn đề:** tin 02:36 nêu hai lý do. Thứ nhất, hai ca kiểm khóa giữa lượt đổi Store Key và lượt ghép, tức TC-QRP-09 (f1), (f2). Thứ hai, một ca ba máy cùng đổi một mã, tức TC-QRP-07 (b). Câu trong DEC đọc như mọi ca nhiều kết nối đều kiểm khóa.

**Sửa đề xuất:** "vì hai ca kiểm khóa giữa lượt đổi Store Key và lượt ghép, và một ca ba máy cùng đổi một mã, chỉ chạy được trên PostgreSQL thật".

### A-101 (không chặn): chưa ghi khi có PostgreSQL thật thì chạy lại những gì

**Vị trí:** proposal:318 và tasks.md:81.

**Vấn đề:** bằng chứng đạt của các ca một kết nối sẽ đến từ harness PGlite tạm, nằm ngoài repo. Trong khi đó test hợp đồng chính thức trong repo được viết cho PostgreSQL thật nhưng chưa chạy trên môi trường đó. DEC-QRP-16 chỉ nói ba ca phải chạy trên PostgreSQL thật. Nó không nói lúc đó có chạy toàn bộ test chính thức hay không.

**Sửa đề xuất:** thêm vào DEC-QRP-16, ghi là AI đề xuất: "Khi có PostgreSQL thật, chạy toàn bộ test hợp đồng SQL chính thức của QRP-T03, không chỉ ba ca." Việc này không đổi phạm vi Linh đã chọn. Biên bản vẫn ghi môi trường của từng ca theo testplan:3.

**Thông tin cho điều phối, không phải finding:** lúc 02:34 phiên code báo sẽ "làm tiếp các task không cần database (T02, T04–T11)". Nhưng QRP-T05, và các task phụ thuộc nó, còn cần "QRP-T01 thành công", tức Linh phải chạy spike trước. Nên nhắc phiên code giữ đúng điều kiện này, bất kể A-99 được sửa theo cách nào.

Báo cáo không chứa Store Key, token, mã ghép hay PIN thật.
