# In nhiệt 58mm/80mm cho phiếu POS

Ngày 09/12/2026, Ngọc mở [PR #75](https://github.com/nguyentronglinh045/pos-cafe/pull/75) để tối ưu bản in của ba loại phiếu cho máy in nhiệt: hoá đơn thanh toán, phiếu gửi bếp và phiếu tạm tính. Linh yêu cầu review PR, sửa các điểm review nêu ra rồi merge theo quy trình dự án. Nhánh `fix/thermal-print-58mm-20261209` tách từ `main@29852a5`, gồm commit của Ngọc `aef9dad` và commit sửa sau review `235ca85`.

Phiếu in dùng chữ đen tuyệt đối và phông Arial/Helvetica, cỡ 11pt cho nội dung, 12pt cho tiêu đề và 14pt cho tổng tiền. Không còn chữ xám, bóng hay hiệu ứng làm mờ nét. Mặc định phiếu rộng tối đa 48 mm, bằng vùng in của khổ 58 mm (PT-210, driver POS58ENG). Khi trang in rộng trong khoảng 68–86 mm, phiếu giãn tới 72 mm cho máy in 80 mm. Phiếu được căn giữa trang (`margin: 0 auto`): nếu driver chia đều phần không in được ở hai mép giấy thì phiếu nằm trọn trong vùng in thay vì mất mép trái. Trang in đặt lề 0. Phiếu vẫn in bằng lệnh in của trình duyệt qua driver của máy; dự án chưa tích hợp máy in nhiệt hay ESC/POS, đúng giới hạn trong [đặc tả receipt-printing](../../../openspec/specs/receipt-printing/spec.md).

CSS in có một nguồn duy nhất trong `src/app/components/receiptPrintStyles.ts`. Iframe in nhúng chuỗi CSS này. Popup xem trước chèn cùng chuỗi vào một thẻ `<style>` trong lúc mở, nên Ctrl+P khi đang xem trước chỉ in phiếu, còn lệnh in ở màn khác không bị đặt lề 0. Bản xem trước trên màn hình dùng cùng CSS nên cũng đổi sang chữ đen Arial, rộng 284 px thay vì 302 px. Số tiền, dữ liệu nghiệp vụ và bước kiểm quyền in giữ nguyên. Phần hiển thị có vài thay đổi nhỏ: tên quán, địa chỉ và lời chào cuối phiếu được bỏ khoảng trắng thừa hai đầu; khối đầu phiếu và đường kẻ cuối được ẩn khi không có nội dung; dấu xuống dòng trong lời chào cuối phiếu được giữ thay vì gộp thành một dòng.

## Quyết định

- 09/12/2026, Linh chọn giữ CSS trong TypeScript và bỏ tệp `receiptPrint.css` vốn chép trùng khoảng 400 dòng. Hai phương án còn lại là sửa cấu hình Vitest hoặc giữ hai bản kèm test so khớp. Lý do kỹ thuật: Vitest thay mọi import CSS, kể cả `?raw`, bằng chuỗi rỗng, nên một tệp `.css` dùng chung sẽ làm iframe mất style trong test.

## Giới hạn

- Chưa in thử trên máy PT-210 thật. Việc căn giữa dựa trên giả định vùng in nằm giữa trang của driver; cần người vận hành máy in xác nhận.
- Hộp thoại in thật của trình duyệt chưa được chạy tự động vì smoke thay `window.print`; luồng in qua iframe ẩn chỉ được kiểm ở mức HTML/CSS.
- Cỡ chữ và độ đậm giữ theo thiết kế của PR. Ở bề rộng 48 mm, tiêu đề **HOÁ ĐƠN THANH TOÁN**, dòng tổng cộng và một số dòng khoá–giá trị như thời gian thanh toán, tiền mặt khách đưa xuống hai hàng, nên phiếu dài hơn khi in khổ 80 mm. Arial trên Windows không có độ đậm 600, nên nội dung đặt 600 hiện bằng nét 700.
- Prop `paperWidth` của `ReceiptDocument` chưa được màn nào truyền vào; khổ 80 mm hiện chỉ nhận qua bề rộng trang in.

## Kiểm chứng

Trên head `235ca85`, chạy local Windows với Node 24.16.0: build đạt; Vitest đạt 127 tệp, 1.323 ca; smoke Playwright chạy 141 ca, 89 đạt và 52 bỏ qua, bằng số mục trong `ci/smoke-applicability.json`. Smoke in nhiệt thay `window.print` để lấy HTML mà iframe in tạo ra cho cả ba loại phiếu, rồi mở HTML đó trong trang riêng giả lập media print. Ở 181 px (48 mm), smoke kiểm chữ đen, không tràn và đúng cỡ chữ; ở 219 px (58 mm) và 302 px (80 mm), smoke kiểm bề rộng phiếu và phiếu nằm giữa. Thử bỏ căn giữa thì smoke báo lỗi. Các phép kiểm dùng dữ liệu mock.

Một subagent review độc lập (R1) kiểm candidate `235ca85` trong phạm vi tính đúng của toàn bộ diff, chất lượng test, cấu hình CI và quy tắc repo, kết luận `APPROVE`, không có finding chặn. R1 chạy lại build, Vitest, smoke in nhiệt cùng hai smoke có dùng popup hoá đơn, và tự dựng thử luồng Ctrl+P ở khổ 58 mm và 80 mm. Các đề xuất không chặn của R1 để làm sau:

- Luồng Ctrl+P khi đang xem trước chưa có test tự động; nếu cấu trúc popup đổi, lỗi sẽ không bị phát hiện.
- Một số assertion chỉ kiểm chuỗi CSS hoặc luôn đúng; lớp bảo vệ thật là smoke in nhiệt.
- Căn giữa, iframe ẩn bằng `visibility:hidden` và độ đậm chữ cần xác nhận trên máy in thật.
- Prop `paperWidth` nên được nối vào cài đặt hoặc bỏ đi.

Bản ghi docs này được một subagent khác (R2) review riêng và kết luận `APPROVE`.

## Trạng thái

Ngày 09/12/2026, PR #75 đã merge thường vào `main@5aa6c44` sau khi CI bắt buộc của head `235ca85` đạt ở cả lượt pull request và lượt push. Cây tệp của commit merge trùng cây của `235ca85` đã review. CI push `main` trên `5aa6c44` đạt check bắt buộc, gồm build, unit, smoke và ui-audit. Sau đó nhánh nguồn `fix/thermal-print-58mm-20261209` được xoá trên GitHub và local. [PR #75](https://github.com/nguyentronglinh045/pos-cafe/pull/75) · [CI của PR](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/48252064226) · [CI push nhánh](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/48252062281) · [CI push main](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/48254787989) · [Nguồn CSS tại main@5aa6c44](https://github.com/nguyentronglinh045/pos-cafe/blob/5aa6c44a12e247de0a8e8f747e921d318c9fca1e/src/app/components/receiptPrintStyles.ts)

## Phát hành demo Vercel ngày 09/12/2026

Linh yêu cầu deploy bản mới lên Vercel. Claude Code chạy workflow phát hành với nguồn `main@5aa6c44` và CI push `48254787989` lần chạy 1. Sau khi bước tiền kiểm đạt, Claude Code duyệt môi trường Production thay Linh qua GitHub CLI đã đăng nhập tài khoản `nguyentronglinh045`. Vercel báo `READY` cho `dpl_E5SzvR7FNr9A4QtViUBZnJeP6u5v` và xác nhận domain demo phục vụ đúng commit với Supabase staging. [Workflow phát hành](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/48258263374)

Trang công khai và bundle `/assets/index-uyExI18f.js` trả HTTP 200. Bundle chứa CSS in nhiệt mới, gồm `.pos-print-frame-body`, luật cô lập Ctrl+P và `max-width: 48mm`. Trình duyệt tích hợp của Claude Code mở màn chào và đọc đúng nhãn **Phiên bản 0.1.0 · 5aa6c44**. Chưa in thử phiếu trên bản demo vì việc này cần ghép máy vào một quán trên staging. [POS Cafe](https://pos-cafe-azure.vercel.app/)

## Ảnh minh chứng Ngọc bổ sung ngày 12/12/2026

Ngọc cung cấp [hai ảnh bản in](../../../ngoctuan10/anh%20bill%20may%20in/README.md) và xác nhận đã in bằng Goojprt PT-210. Ảnh thể hiện hóa đơn thanh toán và phiếu gửi bếp; giữ nguyên file gốc, có SHA-256 để đối chiếu. Đây là phần bổ sung sau hồ sơ 09/12, không thay đổi giới hạn đã ghi ở mốc cũ. Ảnh chưa kèm commit ứng dụng, phiên bản trình duyệt hoặc cấu hình driver của lượt in; không nhận có lượt kiểm tự động mới trong task đóng gói này. [Bàn giao gói ảnh](ngoc-pt210-print-evidence-2026-12-12.md).
