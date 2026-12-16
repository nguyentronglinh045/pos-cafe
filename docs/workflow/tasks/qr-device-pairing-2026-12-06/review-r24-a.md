Báo cáo reviewer A, vòng spec 24

Lưu nguyên văn báo cáo của subagent reviewer ngày 12/12/2026. AI điều phối chỉ thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

Lượt review này bị ngắt giữa chừng vì giới hạn sử dụng, sau đó chạy tiếp trên cùng candidate. Tôi kiểm manifest `qrp-candidate-r24.sha256` (SHA của file manifest bắt đầu bằng `ba12acbf2bf4f7e4`) ở thư mục gốc docs ba lần trong ngày 12/12/2026:
- 12:33:19, trước khi bị ngắt;
- 16:50:23, khi chạy tiếp;
- 16:51:18, cuối lượt.

Cả ba lần đều khớp 56/56 file. HEAD vẫn là `b4724d6` trên nhánh `docs-qr-device-pairing-20261206`.

Snapshot `qrp-r24` khớp từng byte với working tree, và snapshot `qrp-r23` khớp 54/54 với manifest vòng 23. Diff giữa hai snapshot lúc chạy tiếp giống hệt bản tôi đã tạo trước khi bị ngắt. Tôi không ghi file nào trong repo.

**Kết luận: APPROVE.** Cả năm mục của bảng "Finding vòng 23" đã đóng, và phần sửa không tạo mâu thuẫn mới. Có hai ghi chú mới, đều không chặn.

## Năm mục của bảng "Finding vòng 23"

**A-83: đã đóng.**
- Cụm "không cho trang hiện tại ghi phiên hay phát sự kiện phiên sang tab khác" đã thay ở cả bốn nơi: proposal.md:28, điểm 2 ở proposal.md:297, usecases.md:139 và mục Việc chờ Linh của hồ sơ task.
- Grep "báo sự kiện phiên" chỉ còn ra đúng dòng mô tả finding trong bảng vòng 23.
- Điểm 2 có thêm vế: phiên bị gỡ khỏi trình duyệt không được thu hồi trên server, và vế này dẫn tới mục "Phiên không ai giữ".

**A-84: đã đóng.** R5 (spec.md:103) nay tách rõ hai loại phiên:
- "phiên quán mà trang hiện tại đã tạo và ghi vào trình duyệt …, kể cả khi tab khác đã làm mới phiên đó" thì bị gỡ;
- "phiên mà tab khác tạo bằng lượt ghép của tab đó" thì MUST NOT bị gỡ.

Cách tách này khớp với (f5-d), (f5-g), design Client bước 4 và traceability.

**A-85: đã đóng.** Phần thiết lập (f5) yêu cầu chờ kênh nhận đủ số tin của phần trước lúc bấm rồi mới chốt mốc, và chờ 100 ms sau bước cuối. Mong đợi chung đổi thành "số tin … không tăng so với mốc đã chốt".

**B-74: đã đóng.** Tôi xem mục này ở góc độ nhất quán.
- Design Client bước 1 ghi rõ ba điểm:
  - storage trống được tính là khác phiên đang lưu;
  - phiên mới không đọc được claim thì thêm giá trị rỗng vào W;
  - lúc bỏ lượt, giá trị rỗng cũng được so.
- Quy tắc này không làm W nhận nhầm phiên của tab khác khi trang làm mới phiên đó trong lúc tab kia xóa storage. Lý do: commit guard của `_callRefreshToken` trong auth-js 2.108.1 bỏ kết quả khi bản chụp trước lúc gọi mạng khác null mà lần đọc sau trả null, nên lệnh ghi không tới lớp bọc.
- tasks QRP-T01 có thêm câu nhắc xem lại lớp bọc nếu access token không có `session_id`.

**B-75: đã đóng.**
- `redeemCode` nay dừng trước `setSession` khi lượt đã bỏ. Điểm này thống nhất ở design (Ranh giới, Client bước 3), R5 ("yêu cầu nhận phiên", "không dùng cặp token đó"), tasks T06 và traceability.
- Ca (f5-h) kiểm 0 lời gọi `GET /auth/v1/user`, không có khóa phiên và không có `/logout`. Ca này bác bỏ được hiện thực vẫn gọi `setSession`.

**Cập nhật hồ sơ task:**
- Dòng Trạng thái vòng 23 ghi cả hai reviewer `APPROVE` và năm ghi chú không chặn (ba của tôi, hai của B), đúng với hai báo cáo.
- Danh sách báo cáo đã có vòng 23.
- Cột xác nhận của bảng vòng 22 ghi đúng: A-80, A-81 "A: đóng ở vòng 23", A-82 "A: A-82 đóng ở vòng 23".
- Bảng vòng 23 mô tả đúng ba ghi chú của tôi.
- Dòng validate ghi "tới vòng 24". Tôi đã chạy lại `openspec validate add-qr-device-pairing --strict` trên candidate này và kết quả hợp lệ.
- Bước tiếp theo mục 1 hợp lý.
- `trace_check.py` chạy từ scratchpad báo OK.

**`review-r23-a.md`:** khớp với báo cáo tôi trích lại từ transcript. Chỉ khác dòng ghi chú của điều phối (dòng 3–4) và ký tự xuống dòng cuối file.

## Ghi chú mới

### A-86 (không chặn): mốc đếm tin ở (f5) còn phụ thuộc lúc client khởi tạo xong

**Vị trí:** testplan.md, phần thiết lập (f5), dòng ~121.

**Vấn đề:**
- Test ghi phiên ngoài P "sau khi tạo client".
- `initialize()` của auth-js 2.108.1 chạy bất đồng bộ. Nếu `_recoverAndRefresh` đọc storage sau lúc test ghi P, nó phát `SIGNED_IN` qua BroadcastChannel.
- Vì vậy, ở (f5-b), (f5-c) và (f5-e), số tin "mà phần trước lúc bấm phát ra" có thể là 0 hoặc 1 tùy thời điểm.
- Test chờ đủ số tin dự kiến có thể treo, hoặc chốt mốc sai.

**Sửa đề xuất:** chờ `client.auth.initialize()` xong (hoặc một lần `getSession()`) rồi mới ghi phiên ngoài.

### A-87 (không chặn): mục "Phiên không ai giữ" chưa nêu trường hợp của B-75

**Vị trí:** design.md:392; điểm 2 ở proposal.md:297.

**Vấn đề:** sau B-75, khi cổng trả cặp token sau lúc bấm, app bỏ cặp token mà không gọi `setSession` và không thu hồi phiên. Phiên do Edge tạo vẫn còn trong Auth mà không ai giữ token, giống các trường hợp đã có trong mục này. Tuy vậy, mục này mới chỉ liệt kê bốn trường hợp:
- cổng hết hạn;
- điện thoại tải lại trang;
- thu hồi ở bước 10 lỗi;
- phiên bị xóa khỏi trình duyệt khi bỏ lượt.

Câu thêm ở điểm 2 cũng chỉ nói về "phiên bị gỡ khỏi trình duyệt".

**Sửa đề xuất:** thêm vào danh sách ở design.md:392 vế "hoặc app nhận cặp token sau lúc bỏ lượt và không dùng". Tùy chọn: đổi câu ở điểm 2 thành "Phiên của lượt bị bỏ, đã ghi vào trình duyệt hay chưa, không được thu hồi trên server".

Báo cáo không chứa Store Key, token, mã ghép hay PIN thật.
