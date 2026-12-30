# Chỉ mục công việc

- [Giới hạn số lần nhập sai PIN nhân viên, chặn 10 phút ở lần sai thứ 10 — Linh giao 20/12/2026; PR #134, #136, #137; nghiệm thu trên domain demo ở `073a88a` ngày 22/12/2026, change đã archive](employee-pin-attempt-limit-2026-12-20/nghiem-thu.md)
- [Đánh dấu đơn mở từ ngày trước trên panel Đơn đang mở ở sơ đồ bàn — Linh chọn 21/12/2026; PR #145 merge thành `main@073a88a`, lên demo cùng bản `073a88a`](don-ton-so-do-ban-2026-12-21.md)
- [Gợi ý tiền khách đưa theo số phải trả, thay nút +20k/+50k — Linh chọn 21/12/2026; PR #142 merge thành `main@5e12521`, lên demo cùng bản `58f22e6`](goi-y-tien-khach-dua-2026-12-21.md)

- [Đo lỗi Blocker/Critical bằng SonarQube cho M08, sửa 192 lỗi (PR #120, #122) ngày 18/12/2026, 8 Blocker (PR #165) ngày 28/12/2026 và 10 Critical (PR #168) ngày 30/12/2026; `main@9a3efee` còn 0 Blocker, 19 Critical, M08 chưa đạt](sonarqube-m08-2026-12-18.md)
- [Sửa nhanh D04 (sort() không có hàm so sánh trong src), D10 (test Vite quá giờ chờ) và tắt tự điền ô Store Key — Linh chốt 18/12/2026; PR #120 merge thành `main@2e2d9bd`](sua-nhanh-d04-d10-store-key-2026-12-18.md)
- [Kiểm lại defect D07–D09, sửa D07 (gửi đơn giỏ trống) và D09 (chữ dưới 12 px màn Gọi món) — Linh chốt 18/12/2026; PR #118 merge thành `main@6be3cb3`, demo chưa phát hành](defect-d07-d09-2026-12-18.md)

- [Linter, quét secret và check bắt buộc — Linh chốt và merge 17/12/2026; đã đo mã trùng, tách hộp thoại trùng ở PR #114; review PR chưa làm, không gộp script worker](code-quality-lint-secret-2026-12-17.md)

- [CI song song, quét bảo mật, giám sát và container — Linh chốt và merge 17/12/2026; đủ 10 lần triển khai tự động ở `main@cf03111`](project-cicd-level5-2026-12-17.md)

- [Chuyển giao liên tục tới Preview — quyết định 16/12/2026, chạy tự động lần đầu 17/12/2026, Linh chốt Q-CD-AUTO-01 ngày 17/12/2026](project-cd-auto-preview-2026-12-17.md)

- [Ghép điện thoại vào quán bằng mã QR — đặc tả 06/12/2026, duyệt 14/12/2026, phát hành 16/12/2026, chờ test máy thật](qr-device-pairing-2026-12-06.md)

- [Ảnh minh chứng in PT-210 của Ngọc liên quan PR #75](ngoc-pt210-print-evidence-2026-12-12.md)

- [Hồ sơ chạy tay Owner Create của Lâm ngày 12/12/2026](lam-owner-create-chay-tay-2026-12-12.md)

- [In nhiệt 58mm/80mm cho phiếu POS — PR #75](thermal-print-58mm-2026-12-09.md)

- [Gói chạy lại Owner Create của Lâm — tuần 9, đính chính hồ sơ PR #74](lam-owner-create-week09-2026-12-05.md)

- [Nhãn phiên bản trên màn vào POS](ui-build-version-2026-12-04.md)

- [T11 — F04 bán mang đi tại quầy](t11-f04-ban-mang-di-2026-12-03.md)

- [T09 — Chuyển quyền sở hữu cửa hàng](t09-chuyen-quyen-so-huu-2026-11-29.md)
- [T09 — Đổi email chủ quán](t09-doi-email-chu-2026-12-01.md)
- [T08 — Quên PIN chủ quán, PR #61 và nghiệm thu TC-OWNER-56 trên staging ngày 29/11/2026](t08-quen-pin-chu-quan-2026-11-29.md#nghiệm-thu-tc-owner-56)
- [TC-OWNER-112 — Kiểm nút gỡ ghép trên staging, 25/11/2026](tc-owner-112-staging-2026-11-25.md)
- [T08 — Đối chiếu hiệu lực phiên sau khi cấp lại Store Key, 24/11/2026](g01-g10-t08-session-review-2026-11-24.md)
- [T06 — OTP tạo quán, cutover staging và review PR #24](g01-g10-t06-owner-implementation-2026-11-11.md)

## Kế hoạch G01–G10 — cập nhật 02/11/2026

- [Kế hoạch kỹ thuật G01–G10](../g01-g10-plan.md#next): ưu tiên, phụ thuộc, trạng thái và tiêu chí hoàn thành. Các hồ sơ bên dưới ghi nguồn và kết quả tại từng mốc kiểm chứng.
G11/G12 tiếp tục để giai đoạn cuối; docs kỹ thuật cập nhật xuyên suốt.

## Cập nhật02/11/2026

- [T02 — Attribution đã merge và kiểm chứng](g01-g10-t02-2026-10-28.md): phương án A/summary v2 đã vào main28a3dc5 qua PR16; U/P và CI nhánh/PR/main đều đạt, main CI18/18PASS. Consumer v1/v2 giữ gate; R-APP NOT_RUN, nguyên nhân UI UNKNOWN; chưa đóng toàn T02.

Các mục phía dưới ghi checkpoint theo ngày; trạng thái chưa triển khai/schema còn mở ngày28/10 là lịch sử, không phải trạng thái T02 hiện tại.

## Cập nhật29/10/2026

- [T03-A — Kiểm kê script/config và nơi sử dụng](g01-g10-t03-a-2026-10-29.md): hoàn tất khảo sát sau kiểm tra revision 3 và hiệu đính bản tổng hợp; R-I-02 đã đóng. 374 mục, 354 KEEP/20 UNKNOWN; kết luận NO_CHANGE, runtime NOT_RUN, chưa triển khai T03. T04 là việc chính tiếp theo.

## Cập nhật28/10/2026

- [T02 — Phân tích chẩn đoán CI lịch sử](g01-g10-t02-2026-10-28.md): phân tích hoàn tất; có phương án sửa attribution, phạm vi collector/ba pin và kế hoạch kiểm chứng. Chưa triển khai/chạy test; nguyên nhân UI UNKNOWN, schema còn mở.

- [T01 — Khảo sát phần kiểm chứng còn thiếu](g01-g10-t01-2026-10-28.md): đối chiếu source052a7d1, CI/artifact có sẵn, 35 stage/config và điều kiện môi trường. Đã hoàn tất ma trận khảo sát; không chạy app/backend mới. Ưu tiên T04 đặc tả owner; T02 đã có [hồ sơ phân tích](g01-g10-t02-2026-10-28.md), phần triển khai/kiểm chứng còn mở.

## Cập nhật27/10/2026

- [Refactor code và đồng bộ docs](refactor-safety-2026-10-25/implementation-20261027.md): nối kế hoạch25/10 và bàn giao26/10 với quyền triển khai27/10, các extraction/gates/review/rollback và quyết định NO_CHANGE/HOLD. Đã merge PR15 vào main `052a7d1e156425ea82ed1c9cf978d7ef4d4f3571`; nhánh refactor đã xóa, các thay đổi chưa commit được giữ nguyên. [Biên bản](refactor-safety-2026-10-25/merge-20261027.md); [kiểm lại sau merge](refactor-safety-2026-10-25/merge-20261027.md#closure-20261027) xác nhận CI PASS và đủ điều kiện chốt phạm vi refactor đã chọn. NO_CHANGE/HOLD và nghiệp vụ Report giữ riêng; không có thao tác deploy trong task.


## Đang theo dõi

- [Hoàn thiện gói đầu vào báo cáo — 26/10/2026](docs-report-inputs-2026-10-26.md): mapping chủ đề/luận điểm/nguồn/evidence và chú thích 18 hình; sửa trạng thái G11/G12/R06 còn cũ. Rà điều kiện hoàn tất P1-03 riêng với Word/runtime, không đổi gate sản phẩm hoặc sửa code/DB.

- [Hai hình kiến trúc theo code — 26/10/2026](docs-architecture-overview-2026-10-26.md): lời gọi và phụ thuộc module, ranh giới quyền, hai SVG/Mermaid với bảng truy nguồn. Chỉ docs; giữ rõ giới hạn của source chưa công bố, DB, runtime và HTML cũ.

- [Sửa hình sau review ngữ nghĩa — 26/10/2026](docs-flow-corrections-2026-10-26.md): F04 phân biệt get/execute; làm rõ F05/F07/F08; giữ khác biệt giữa source chưa công bố với DB và bằng chứng gốc. Chỉ docs, không sửa code/DB.

- [Xuất hình ERD/luồng — 26/10/2026](docs-diagram-exports-2026-10-26.md): 16 SVG từ Mermaid N1/N2 giữ nguyên; parser/render/kiểm hình và nguồn. P1-03 còn mở; không kiểm HTML cũ, code/DB hoặc runtime sản phẩm.

- [N5 — Truy vết kiểm chứng và xuất bản N3–N5 — 26/10/2026](docs-test-traceability-2026-10-26.md): đủ21 FR/8 NFR có scenario/UC, ca kiểm, evidence hoặc khoảng thiếu; chỉ đọc source/artifact. Phạm vi xuất bản và kết quả kiểm tra được ghi trong hồ sơ bàn giao. Các checkpoint “chưa push” của N3/N4 là lịch sử trước lượt này.

- [N4 — Hòa giải seed/Settings và khóa store — 26/10/2026](docs-requirements-reconciliation-2026-10-26.md): đã đối chiếu và ghi quyết định chủ dự án — nhận vị trí retry hiện tại, hoãn reseed sau xóa, giữ khóa store trong G04; còn đặc tả/kiểm chứng khi triển khai, chỉ docs.
- [N3 — Tài liệu tham khảo theo luận điểm — 26/10/2026](docs-academic-references-2026-10-26.md): tám nguồn nền tảng, hai chuẩn đối chiếu, C01–C11 và giới hạn; phần2 đã push tại d75e41e. Chỉ docs, không code/DB.

- [N2 — Sơ đồ các luồng quan trọng — 26/10/2026](docs-critical-flows-2026-10-26.md): tám hình theo code và metadata DB staging, không sửa code/schema hoặc nghiệm thu runtime.
- [N1 — Thuật ngữ, ERD và từ điển dữ liệu — 26/10/2026](docs-data-model-2026-10-26.md): chuẩn hóa mô hình source và ràng buộc; đã đối chiếu catalog staging bằng truy vấn chỉ đọc, có marker vận hành ngoài mô hình; chưa refactor code hoặc đóng gate backend.

- [Tổ chức năm nhóm docs — 26/10/2026](docs-reorganization-2026-10-26.md): CI/CD, UI, enforcement, lịch sử và HTML kiến trúc; giữ evidence, không refactor; được giao push sau kiểm/review.

- [Chuẩn hóa đường tra cứu tri thức — 25/10/2026](docs-knowledge-reconciliation-2026-10-25.md): danh mục tính năng/G01–G12, quyết định, 16 baseline/delta và evidence; hồi quy tiểu luận21FR/8NFR; giữ các gap và đề nghị tổ chức lại, chưa refactor/push.

- [Kế hoạch refactor an toàn — bàn giao nguồn 26/10/2026](refactor-safety-2026-10-25/README.md#handoff-20261026): nối docs hiện hành, mapping hồi quy/spec/evidence và phát hiện từ source chưa công bố vào kế hoạch 25/10. Chuẩn bị docs đã xong phần nội dung; RF-00/01 đầy đủ, baseline và pilot Report chưa thực hiện; chưa sửa code. Receipt kiểm/review ghi trong hồ sơ kế hoạch.

- [Làm rõ kho docs và nguồn quyết định — 25/10/2026](docs-knowledge-clarification-2026-10-25.md): Xác định cách tra cứu và khai thác tài liệu; khung12 mục tiêu đã được giảng viên xác nhận theo thông tin chủ dự án; đã xác nhận người chốt và động cơ tách các phần để thích ứng thay UI/DB; thông tin về DDD và chi phí phát triển có giới hạn nguồn; đã có khung 15 tuần từ 05/10, bảo vệ tuần 16, mục tiêu chạy trên Vercel và kiểm thử local; đã xác định phần cũ là tiểu luận từng demo, có ứng viên code/docs tháng 8 để khảo sát hồi quy; chưa xác nhận source demo chính xác. Checklist vẫn local.

- [Đánh giá cấu trúc thư mục main — 25/10/2026](main-structure-assessment-2026-10-25.md): khảo sát main711a22e; giữ phân tầng src, ưu tiên tổ chức tooling/config và shared helpers; 5 boundary tests đạt; chưa refactor.

- [Gom kho lưu trữ và dọn cache — 25/10/2026](archive-consolidation-2026-10-25.md): gom bản lưu/review vào pos-cafe-archive, giữ code/private/trạng thái vận hành; xóa đúng6cache cũ và1thư mục rỗng; có relocation map và kiểm hash/ACL.

- [Dọn worktree code — 25/10/2026](code-worktree-cleanup-2026-10-25.md): đã dọn các checkout được xác nhận; giữ source, bằng chứng, nhánh và cách khôi phục.

- [Rà soát docs theo 12 mục tiêu tốt nghiệp — 25/10/2026](docs-thesis-audit-2026-10-25.md): mapping mục tiêu–source–evidence–khoảng thiếu; sửa sự kiện đã xác minh, giữ đề nghị hợp nhất/xóa riêng để chủ dự án xem xét; chưa refactor.

- [Đồng bộ worktree docs — 25/10/2026](docs-worktree-sync-2026-10-25.md): đã đối chiếu959file và sync;16snapshot khác và43commit lịch sử giữ riêng. Worktree đã được xóa ở bước tiếp; allowlist dọn cũ không còn áp dụng.

- [Dọn worktree docs đã hết dùng — 25/10/2026](docs-worktree-cleanup-2026-10-25.md): đã xóa cả hai checkout docs sau kiểm chứng; hiện0 worktree docs. Giữ nhánh/lịch sử Git và kho16snapshot.

- [Xuất bản đặc tả và bằng chứng — 25/10/2026](docs-wip-publication-2026-10-25.md): permission15/PIN/CI và lịch sử evidence theo nguồn; bộ hồ sơ đã xuất bản; allowlist dọn được task đồng bộ tiếp nối đánh dấu superseded.

- [Chuẩn hóa docs — 25/10/2026](docs-normalization-2026-10-25.md): đã chỉnh lý và kiểm tra; bằng chứng giữ nguyên; phần tài liệu đã xuất bản/đồng bộ ở task tiếp nối, backend vẫn riêng.
- [Kế hoạch chuẩn hóa sau tích hợp](post-integration-standardization-plan-2026-10-25.md): NC-10 + phần docs của NC-02 đi trước; NC-04…08 chưa mở.
- [Tích hợp UI B01–B03](ui-main-docs-integration-2026-10-25.md): đã merge bốn PR, source main711a22e; backend/deploy HOLD.

## Hồ sơ các checkpoint trước

Các dòng bên dưới là ghi nhận tác giả tại ngày lập. Dòng “chưa merge/draft” của B03 không thay trạng thái tích hợp25/10 ở trên. Muốn tiếp tục task, đọc phần hiện hành của handoff thay vì lấy dòng index lịch sử làm quyền thực hiện.


- [Tích hợp UI B01–B03 vào main/docs, branch cleanup — 25/10/2026](ui-main-docs-integration-2026-10-25.md) — đã merge đủ bốn PR và xóa bốn source branches local+remote; deployment/backend hold giữ nguyên. Hai cache chưa được dọn tại mốc này.
- [Kế hoạch chuẩn hóa sau tích hợp — rebind theo main711a22e](post-integration-standardization-plan-2026-10-25.md).

- [D7 — CI bộ đo và publish audit](ui-validation-ci-audit-2026-10-19.md): publish công cụ trên main, thêm CI calibration; pilot remake màn thật để task khác.

- [Workflow remake UI Stitch, 19/10/2026](stitch-ui-remake-workflow-2026-10-19.md): đã kiểm/review và push nhánh code/docs. Quy trình được lưu cùng công cụ. Chưa remake màn sản phẩm.

- [B03 — Thanh toán: khảo sát và đề xuất trước duyệt](remake-b03-2026-10-22-intake.md).

- [B03 — Kết quả implementation/local mock](remake-b03-2026-10-22-validation.md); [phân loại audit](remake-b03-2026-10-22-audit.md); PR drafts [main](remake-b03-2026-10-22-pr-main.md) / [docs](remake-b03-2026-10-22-pr-docs.md). Review final và bàn giao được ghi riêng.

- [B03 — Bàn giao implementation và2review APPROVE](remake-b03-2026-10-22-handoff.md); chưa push/merge/deploy, audit toàn app còn findings ngoàiB03.
