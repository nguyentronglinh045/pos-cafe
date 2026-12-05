# Bàn giao — gói chạy lại Owner Create của Lâm, tuần 9

- Ngày chuẩn bị: 05/12/2026.
- Yêu cầu: tạo nhánh và PR cho thư mục `Lamtuan9` trên repo `nguyentronglinh045/pos-cafe`, chỉ dùng tác giả `TranThiLam24tx`; hỏi lại trước push theo lời người dùng trong phiên làm việc ngày 05/12/2026.
- Trạng thái: người dùng đã xác nhận push trong phiên làm việc ngày 05/12/2026; nhánh đã push và PR #74 đang mở.
- Nhánh: `qa/lam-owner-create-week09`, tạo từ `docs` tại `ac3e381dfb845912fef4dc28b72a1a4722196a38`; PR đích `docs`, theo [quy tắc nhánh](../../../AGENTS.md#branch-model).
- Gói nguồn: [lamtuan9](../../../lamtuan9/) có 19 file, tổng 23.376.800 byte: 1 DOCX, 5 PNG, 10 trace ZIP, 1 metadata TXT, 1 bản chụp mã QA TypeScript và 1 JSON trạng thái lượt chạy. Bản nộp đầu có 20 file; thay đổi sau review ghi ở [mục cập nhật](#cap-nhat-sau-review-pr-74).
- Nguồn lịch sử: `metadata.txt` trong gói ghi đợt chạy 01/12/2026, nhánh `lam-tuan-8`, commit `ac85c0c4619a0179d922719fdc3359e482dfd38c`. Commit này nằm trên nhánh của [PR #59](https://github.com/nguyentronglinh045/pos-cafe/pull/59), PR đã đóng và không merge. Thư mục `src/` tại `ac85c0c` trùng hoàn toàn với `main@64fcc845618308963d459be0d86fc00749dbe7fb`; kiểm bằng `git diff --quiet ac85c0c 64fcc84 -- src`. Các tên báo cáo chứa `tuan8` và các nhận định trong gói được giữ nguyên theo bản người dùng cung cấp; nhãn thư mục tuần 9 không thay đổi nguồn lịch sử.
- Phạm vi bản `.spec.ts`: người dùng chốt ngày 05/12/2026 giữ làm phụ lục. Đây là snapshot code test cần để tái hiện minh chứng, theo [quy tắc bằng chứng](../README.md#bằng-chứng-và-kiểm-chứng). Nhánh `docs` không có runner nên file không được chạy ở đây. File không thay thế quy tắc đưa script Playwright vào `main`. Muốn dùng làm kiểm thử dự án thì mở PR riêng vào `tests/owner-create/` trên `main`, theo hướng mục 6 báo cáo của Lâm (bổ sung ca OTP hết hạn vào bộ regression); việc đó nằm ngoài task này.
- Kiểm tra đóng gói: đủ 20 file, đối chiếu SHA-256 bản gốc/bản sao và Git blob để giữ nội dung; đọc được 10 ZIP. Các request ghi trong phần network của trace chỉ có host `127.0.0.1`.
- Giới hạn: chỉ xác minh đóng gói. Các kết quả PASS trong báo cáo là nội dung lịch sử do người dùng cung cấp, không phải kết quả chạy lại trong phiên này; ứng dụng/backend/thiết bị thật chưa được kiểm lại.
- Tài khoản: GitHub API xác thực đúng login `TranThiLam24tx`, ID `232145900`, có quyền push. Author và committer của commit mới dùng `TranThiLam24tx <232145900+TranThiLam24tx@users.noreply.github.com>`, không thêm đồng tác giả.
- Review độc lập: reviewer `review_lam_week09` trả APPROVE candidate `735b290530e56a2042b0200959ef618ed0a3d30f`; [báo cáo và bảng xử lý findings](lam-owner-create-week09-review-2026-12-05.md). Không có finding chặn trong phạm vi đóng gói.
- PR: **Hồ sơ chạy lại Owner Create và OTP — Lâm, đợt tuần 9**, head `qa/lam-owner-create-week09`, base `docs`.
- Việc tiếp theo: theo dõi và review [PR #74](https://github.com/nguyentronglinh045/pos-cafe/pull/74). Việc merge chưa được yêu cầu.

## Công bố ngày 05/12/2026

- Nguồn ủy quyền: người dùng trả lời xác nhận cho yêu cầu push nhánh và tạo PR trong phiên làm việc.
- Nhánh topic đã được push bằng tài khoản `TranThiLam24tx`; GitHub API xác thực đúng login ngay trước thao tác.
- [PR #74](https://github.com/nguyentronglinh045/pos-cafe/pull/74): tác giả `TranThiLam24tx`, head `qa/lam-owner-create-week09`, base `docs`, trạng thái `open`, `merged=false` khi kiểm bằng API.
- Commit đầu tiên đã công bố: `5be3da12b79d844e6449597894de127845d64a26`. Bản cập nhật này ghi trạng thái công bố; gói nguồn 20 file giữ nguyên.
- Việc công bố tài liệu không thay thế nghiệm thu ứng dụng; không thực hiện merge trong task này.

<a id="cap-nhat-sau-review-pr-74"></a>
## Cập nhật sau review PR #74 ngày 05/12/2026

Bản review PR #74 do người dùng chuyển trong phiên làm việc nêu năm điểm; bản review này không đăng trên GitHub. Người dùng chốt ba quyết định trong phiên làm việc ngày 05/12/2026.

- **Hai bản báo cáo khác nội dung.** Bản nộp đầu có hai file `bao-cao-chay-lai-lam-tuan8.docx`. Bản ở gốc thư mục nặng 41.838 byte và có hai đoạn khai báo hỗ trợ AI: câu ở mục 1 và đoạn "Khai báo hỗ trợ AI" ở cuối. Bản trong `ho-so-chay-lai-lam-owner-create-2026-12-01/` nặng 35.381 byte và thiếu cả hai đoạn. Metadata của bản thiếu ghi người sửa cuối "Võ Văn Ngọc", lúc 05/12/2026 08:33 giờ Việt Nam. Người dùng chọn giữ một bản có khai báo AI. Bản 41.838 byte, SHA-256 `d988c53ae3c46b0542460addf508e1c330d969ef6100c6f7a669501df6db2cde`, được đặt vào thư mục hồ sơ. Bản thiếu khai báo bị bỏ khỏi gói; nội dung cũ vẫn còn trong lịch sử Git tại `735b290`. Lâm xác nhận đây là bản chính thức, qua người dùng trong phiên làm việc ngày 05/12/2026; không cần hỏi lại trên PR.
- **Bản `.spec.ts` trên `docs`.** Giữ làm phụ lục, như mục "Phạm vi bản `.spec.ts`" ở trên.
- **Tên thư mục.** Đổi `Lamtuan9/` thành `lamtuan9/` cho cùng kiểu với `lamtuan8/`. Windows không phân biệt hoa thường, nên hai tên chỉ khác hoa thường sẽ đụng nhau.
- **`.last-run.json` và trace.** `.last-run.json` là file trạng thái nội bộ của Playwright. Trace chứa đường dẫn sandbox `/workspace/scratch/…`, không phải thông tin nhạy cảm. Giữ nguyên.
- **Mốc mã nguồn.** Đã ghi ở mục "Nguồn lịch sử": `ac85c0c` thuộc PR #59 đã đóng, và `src/` trùng `main@64fcc84`.

Sau cập nhật, gói còn 19 file. 18 file khác giữ nguyên nội dung, chỉ đổi đường dẫn. Các dòng "20 file" ở trên và trong [báo cáo review](lam-owner-create-week09-review-2026-12-05.md) mô tả bản nộp đầu.
