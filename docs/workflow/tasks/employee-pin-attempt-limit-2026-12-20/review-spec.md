# Review độc lập bộ đặc tả giới hạn số lần nhập sai PIN

Ngày 20/12/2026. Change: [`add-employee-pin-attempt-limit`](../../../../openspec/changes/archive/2026-12-22-add-employee-pin-attempt-limit/proposal.md). Đây là **AI review**: hai subagent Claude Code do phiên viết đặc tả giao, không phải tác giả của artifact, chỉ đọc, không sửa file hay commit. Lúc các lượt review này diễn ra, Linh chưa review bộ spec. Sau đó Linh trả lời các câu hỏi (DEC-PIN-10 đến DEC-PIN-13) và duyệt bộ spec ngày 20/12/2026, nguyên văn "Duyệt spec", bản ở commit `6f3b468` (PINL-T00 trong [tasks.md](../../../../openspec/changes/archive/2026-12-22-add-employee-pin-attempt-limit/tasks.md)).

## Reviewer và phạm vi

| Reviewer | Phạm vi |
| --- | --- |
| R-SQL | Đúng đắn kỹ thuật, SQL và bảo mật: đối chiếu mọi dẫn chứng code với `main@62a8937`, thứ tự khóa, cách trả lỗi, đếm đồng thời, trigger, khối kiểm, file gỡ, quyền, lối đi vòng bộ đếm, rò rỉ thông tin |
| R-STD | Tuân thủ `openspec/SPEC-STANDARD.md` và `openspec/config.yaml`, nhất quán giữa bảy artifact, truy vết, bám DEC-PIN-01 đến 09, thứ tự và kích thước task, `data-testid` có thật |

## Các lượt

| Lượt | R-SQL | R-STD | Phát hiện chính và cách xử lý |
| --- | --- | --- | --- |
| 1 | `APPROVE`, 11 minor | `REQUEST_CHANGES`, 2 major, 11 minor | Major: hai hàm ghi PIN cũ `reset_employee_pin`, `seed_employee` không bị khối kiểm chặn, gỡ chặn được mà PIN không đổi; proposal thiếu capability `employee-management`. Đã thêm hai hàm vào khối kiểm, PINL-R8 và TC-PINL-27; thêm capability. Các minor: upsert một câu cho bước đếm, định dạng `lockedUntil` có micro giây và offset, mock, giả định PostgREST commit sau RPC, giới hạn câu chữ PINL-R3, cột "Bắt buộc", tách task, truy vết, số dòng dẫn chứng |
| 2 | `APPROVE`, 2 minor | `APPROVE`, 3 minor | Ngoại lệ bước 7 của TC-PINL-32 cần Linh đồng ý; tạo lại `seed_employee` ở TC-PINL-27; cách dọn số đếm trên staging; UC-PINL-06 nêu đủ bốn hàm cũ; hệ quả nếu giả định `tx-end` sai. Đã sửa |
| 3 | `APPROVE` | `APPROVE` | Xác nhận bản cuối; một sửa chữ ở tiêu chí chấp nhận UC-PINL-06 đã áp |

Bản hai reviewer AI `APPROVE` là bảy artifact ở commit `7783bca` trên nhánh `claude/docs-pin-limit-spec-7ec4f7`. Commit `964670f` sau đó chỉ thêm người chạy và giờ kiểm staging vào PINL-T02.

`openspec validate add-employee-pin-attempt-limit --no-interactive` báo hợp lệ ở bản cuối. Lệnh có `--store pos-cafe-docs` không chạy được vì store đó thiếu metadata ở checkout khác.

## Review cập nhật PINL-T01

Ngày 20/12/2026, một subagent khác (R-DOC) review phần ghi kết quả PINL-T01 vào `tasks.md`, dòng trạng thái của proposal và `docs/features.md`. Lượt 1 `REQUEST_CHANGES`: hai bảng tóm tắt trong `features.md` chưa khớp đoạn mới, thiếu bằng chứng cho câu "đã qua review độc lập" (biên bản này), chữ "màn nhập PIN" lệch DEC-PIN-08 câu 12, bố cục đoạn bị xáo. Đã sửa. Lượt 2 `APPROVE`; R-DOC ghi chú các chi tiết nghiệm thu lấy từ tin báo của phiên khởi tạo mà R-DOC không tự đối chiếu được.

## Review phần ghi trả lời của Linh (commit `6f3b468`)

Ngày 20/12/2026, một subagent khác (R-DEC) review phần ghi DEC-PIN-10 đến DEC-PIN-13 vào bảy artifact: trích nguyên văn, gỡ dấu "chờ", giữ phương án không chọn, scenario và ca kiểm múi giờ của máy (PINL-R4, TC-PINL-20). Lượt 1 `REQUEST_CHANGES`: lý do của AI đọc như lý do của Linh ở Q-PINL-16 (proposal và design); bản bị sửa trong lúc review nên chưa kết luận được. Đã sửa, cố định bản diff (sha256 bắt đầu `080a98b42fb90977`) rồi review lại. Lượt 2 `APPROVE` đúng bản đó, commit thành `6f3b468`. Linh duyệt bộ spec ở bản này.

Phần ghi việc Linh duyệt vào PINL-T00, dòng trạng thái của proposal và biên bản này được một subagent khác review ngày 20/12/2026, kết quả `APPROVE`.
