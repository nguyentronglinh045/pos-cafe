# Review QRP-REV-B — add-qr-device-pairing / vòng spec 6

Lưu nguyên văn báo cáo của subagent reviewer ngày 06/12/2026. AI điều phối chỉ khôi phục các ký tự bị mã hóa khi chuyển (`&lt;`, `&gt;`, `&amp;`) và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

- **Vai trò:** reviewer độc lập QRP-REV-B. Tôi không tham gia viết bộ tài liệu này. Tôi chỉ đọc: không sửa file nào của repo, không gọi mạng, không chạm Supabase hay staging.
- **Phạm vi:** giữ như các vòng trước: bảo mật, phân quyền, kiểm thử, ranh giới quyền, khẳng định về code tại `main@29852a5`. Theo yêu cầu, vòng này chỉ kiểm phần đổi so với vòng 5:
  - B-27 đã đóng chưa, và cách sửa có làm lộ bí mật không;
  - ghi chú B-24, hai ghi chú B-25;
  - A-34 trong phạm vi B;
  - nguyên văn `review-r5-b.md`;
  - cột xác nhận của bảng vòng 4.
- **Candidate đã kiểm:** docs worktree `D:/Workspace/pos-cafe-de-tai-docs-local` tại HEAD `971a1caf42005684b277c6e719ddfa9ee29b6904`, các file chưa commit. Code worktree ở `29852a5`, sạch. Tôi chạy `sha256sum -c` theo manifest `qrp-candidate-r6.sha256` lúc bắt đầu và lúc kết thúc; cả 18 file đều OK ở hai lần:
  - `docs/workflow/tasks/qr-device-pairing-2026-12-06.md`: `cf1fa9c2ce0e2a9295fcf2f93206a7170ed26db4372b3bf39a2f9b672bc5db2a`
  - `review-r1-a.md`: `5f21d47db712e9de984c9cc43c8fbc11c1a9273c61414f3f55a2f63be8037037`
  - `review-r1-b.md`: `605056133f3724c84152f70de7cea7ffa98bb5cd9c1b01ad8633f1040964dbae`
  - `review-r2-a.md`: `1886910735dddae087115508ab049818dc1b848f2a03ff2fb30c16f83968b026`
  - `review-r2-b.md`: `b14c6ce31fb3e8c93f26fb328d5d1234b61d6bdf65755b967bbf3acc5afe4361`
  - `review-r3-a.md`: `d567ac026c96b2acb33889ac6fc4386207787b90846013abe6c627aeadf3cdd9`
  - `review-r3-b.md`: `4c84cdbb60aac1691b28f904ee898246688ee4a2a2b65a35b0bc5c9250b14ab3`
  - `review-r4-a.md`: `64e7bd4ad8154d3014286a4efc51d089f429a5ef10a150bca0d4052e693a5f60`
  - `review-r4-b.md`: `39fcc8cc38adaf028678452dec899c061bc9581ab793ceb443e446d040293828`
  - `review-r5-a.md`: `61be547c33dc57712307b9d3af8f3b6be996a0e0edf536c6746e0a7c561a8ac5`
  - `review-r5-b.md`: `dbe53bcc869003fb5266e3c61b94ba401f6b777113a1a380df138114a3f6356f`
  - `design.md`: `3138df53db7e9b14057fdf4f1886cdfd089db98e283eef336cbaf72bcd6723ac`
  - `proposal.md`: `b992eec514c836a0a2779e0814a77418615e0b153cf864c81618e1aad9f2f3c3` (giữ nguyên từ vòng 5)
  - `tasks.md`: `2ba9b9f583f7122689413c334c91df1f663b1724b87e126883fd0d6e015e1873` (giữ nguyên)
  - `testplan.md`: `d60eab7122f47a8b30447d62779bb76bb1d88e7c3703a3cb6d99e6f840bd422e`
  - `traceability.md`: `eae63586872fe526dfcdaf04fdff80732f42c3fc7da622596b988a0d326198cc` (giữ nguyên)
  - `usecases.md`: `bf5e31db54470afb204327de27a6d0703ae9b1ef5559ffb3d3de8f35cf71df14`
  - `specs/store-onboarding/spec.md`: `a429cdfcad68e3474bd4e33079b7a438497f5531ca358eea1531d7a20089ba3b` (giữ nguyên)
- **Nguyên văn báo cáo vòng 5:** `review-r5-b.md` khớp bản thô `rev-r5-b.raw.md`.
  - Cách so giống vòng trước: giải mã `&lt;`, `&gt;`, `&amp;` một lần ở bản thô, bỏ dòng trống và dòng ghi chú của AI điều phối (dòng 2–3 bản lưu), rồi so toàn văn. Hai bản giống nhau.
  - Khác biệt duy nhất: bản lưu có thêm ký tự xuống dòng ở cuối.
  - Số thực thể còn lại trong bản lưu đúng như dự kiến: dòng ghi chú có mỗi loại một lần. Hai chỗ tôi viết nguyên chữ thực thể trong báo cáo được giữ đúng. `<=`, `<`, `->>` được khôi phục. Không có ký tự CR.
  - Tôi đối chiếu thêm các dòng bảng, dòng verdict và dòng kết của bản thô với báo cáo vòng 5 tôi đã gửi; các phần này khớp.
- **Nguồn tự đọc:**
  - `diff` giữa snapshot `qrp-r5` và `qrp-r6` cho cả 7 artifact và hồ sơ. Chỉ design.md, testplan.md, usecases.md và hồ sơ đổi nội dung; bốn artifact còn lại giữ nguyên hash.
  - `rev-r5-b.raw.md`.
  - Các dòng code đã đọc ở vòng 5: owner-store-key-rotation.sql:342-358; permission-identity.sql:109.
- **Kiểm tra tự thực hiện:** đo hash hai lần, so nguyên văn, đọc từng dòng diff, tra số dòng của các chỗ mới dẫn.
- **Chưa kiểm:**
  - Không chạy test hay `openspec validate`.
  - Không đọc lại phần không đổi, theo yêu cầu.
  - `trace_out.txt` và `docs/workflow/tasks/README.md` ngoài candidate, tôi không đọc.
- **Cột xác nhận bảng vòng 4 trong hồ sơ:** khớp báo cáo vòng 5 của tôi:
  - A-31/B-24: đã sửa; thứ tự mới không mở thêm quyền.
  - A-32/B-25 phần câu dẫn: tách nguồn đúng dòng của hồ sơ T08.
  - A-33/B-23, B-26, B-22: đã sửa, xác nhận.
  - B-25: đã sửa; hai ghi chú nhỏ không cần sửa.
  - Bảng vòng 5 ghi đúng các thay đổi theo diff. Mô tả cũ "gửi mail" trong cột thay đổi của bảng vòng 4 là ghi lại việc đã làm ở vòng đó, nên không cần sửa.

| Finding | Chặn / không chặn và lý do | Vị trí + bằng chứng | Tác động | Cách kiểm lại | Trạng thái |
|---|---|---|---|---|---|
| B-27 | Vòng 5: không chặn. Nay đã sửa | testplan.md:144: lúc chép, access token còn ít nhất 10 phút; script giải mã `exp` tại chỗ, chỉ in số giây còn lại. testplan.md:146: script gọi RPC qua HTTP, đọc status và body thô, không dùng bảng đổi mã lỗi của app. testplan.md:154: mong đợi HTTP 200 với body có mã `AUTH_REQUIRED`; HTTP 401 là ca chưa đạt, phải chạy lại. `permission_failure` trả jsonb (permission-identity.sql:109), nên HTTP 200 kèm mã lỗi đúng là cách RPC báo từ chối | Ca (d) không còn ghi đạt nhầm khi token hết hạn, vì HTTP 401 bị loại rõ ràng. Thời hạn còn lại của token không phải bí mật, nên in ra được. Phần đầu ra của script xem B-28 | TC-09 (d) ở QRP-T15 | Đã sửa, xác nhận |
| B-24 (ghi chú) | Không chặn. Nay đã sửa | design.md:81 đổi thành "xếp hàng mail gửi chủ", khớp lệnh `insert into private.mail_dispatches … queued_at` ở owner-store-key-rotation.sql:350-353 | Câu đúng với code | Không cần | Đã sửa, xác nhận |
| B-25 (ghi chú) | Không chặn. Giữ nguyên theo đánh giá vòng 5 | Hồ sơ, bảng vòng 5, ghi "Không đổi"; candidate không đổi phần này | Không ảnh hưởng | Không cần | Đóng, không cần sửa |
| A-34 (phần trong phạm vi B) | Không phải finding của B. Ghi để xác nhận phần bảo mật | usecases.md:23 liệt kê lượt đổi key đang chạy trước phiên Auth, khớp bước 3 và 4 của design.md:79, 82 và spec.md:12 | Thứ tự kiểm bảo mật trong UC thống nhất với design và spec. Việc "trạng thái quán" đứng sau "quyền" trong câu tóm tắt thuộc nghiệp vụ, do reviewer A xét | Không cần | Đạt trong phạm vi B |
| B-28 (mới) | **Không chặn.** Chỉ lộ ra khi hiện thực đã sai đúng ở ca (d), trên quán thử, trong terminal của Linh, và Linh phải chép kết quả đó ra ngoài. Quy tắc ở testplan.md:24 đã cấm ghi token vào biên bản và chat | testplan.md:146 cho script "đọc HTTP status và body thô" nhưng không nói script được in gì. Nếu RPC tạo mã trả thành công trái mong đợi, body thô chứa `data.token`, là mã ghép còn hiệu lực 300 giây (design.md:95). Nếu lần làm mới phiên D1 thành công trái mong đợi, body chứa access token và refresh token mới. Danh sách ở testplan.md:24 chưa có mã ghép | Trong nhánh lỗi, mã ghép hoặc token mới có thể hiện ở đầu ra script rồi bị chép vào biên bản hay chat | Ghi rõ script chỉ in HTTP status, `ok` và mã lỗi. Khi thành công trái mong đợi, script chỉ in "có mã mới" hoặc "làm mới thành công", không in `data.token` hay token. Thêm "mã ghép" vào danh sách ở testplan.md:24. Có thể làm trước khi viết script ở QRP-T15 | Mở |

- **Verdict: APPROVE**
- **Lý do verdict và giới hạn:**
  - B-27 đã đóng. Mong đợi của TC-09 (d) nay phân biệt được HTTP 401 với mã `AUTH_REQUIRED` của RPC, và phần sửa không làm lộ token, vì script chỉ in số giây còn lại.
  - Ghi chú B-24 đã sửa đúng code. Hai ghi chú B-25 được giữ nguyên, đúng như tôi đánh giá ở vòng 5.
  - A-34 làm UC-01 thống nhất thứ tự kiểm bảo mật với design và spec.
  - Không có finding chặn. B-28 mới là ghi chú không chặn về phạm vi đầu ra của script trong nhánh lỗi; nên sửa trước khi viết script ở QRP-T15.
  - Giới hạn: không chạy test hay `openspec validate`; không đọc lại phần không đổi; mọi kết luận về code đến từ việc đọc source tại `29852a5`.
  - Hash đo lại lúc kết thúc: `sha256sum -c` cho cả 18 file trong `qrp-candidate-r6.sha256` đều OK, khớp danh sách ở trên. Docs worktree vẫn ở HEAD `971a1caf42005684b277c6e719ddfa9ee29b6904`; code worktree ở `29852a5`, không có thay đổi.
