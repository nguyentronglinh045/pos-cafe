# Implementation Log

## Folder Này Chứa Gì

Folder này ghi nhật ký implement theo phase. Mục tiêu là track nhanh nhánh/commit/tính năng/test/gap mà không phải đọc code hoặc lần lại toàn bộ lịch sử Git trước.

## Baseline Hiện Hành

- Nguồn hiện hành: [tổng quan](../project-overview.md), [kiểm chứng](../testing.md), [tích hợp UI25/10](../workflow/tasks/ui-main-docs-integration-2026-10-25.md). Các phase bên dưới giữ nguồn/ngày riêng, không là baseline chung.
- Phase log là evidence lịch sử tại checkpoint. Test failure, TODO hoặc giới hạn trong phase cũ có thể đã được phase sau supersede; dùng root docs và [../testing.md](../testing.md) để kết luận trạng thái hiện tại.
- Không đổi chữ “pass/fail” lịch sử thành current truth. Khi cần làm rõ, thêm ghi chú “đã được phase sau supersede”.
- Tên file, symbol, commit, migration và lệnh trong phase log chỉ phục vụ truy vết kỹ thuật. AI viết báo cáo phải chuyển chúng thành mô tả mục tiêu, cách tiếp cận, quyết định và kết quả; không sao chép artefact triển khai vào nội dung chính.

## Hồ sơ permission/CI khôi phục từ WIP

[Handoff xuất bản25/10](../workflow/tasks/docs-wip-publication-2026-10-25.md) và [catalog lịch sử](../workflow/evidence/docs-wip-publication-20261025/catalog.md#implementationevidence) dẫn các kết quả15/09–24/10, review và package nguyên byte. Đọc source/môi trường của từng kết quả; không cộng các PASS ở nhiều SHA thành full acceptance trên main hiện tại.

<a id="team-week-4-5"></a>
## Minh chứng kiểm thử của nhóm tuần 4–5

- Tuần 4 có [hồ sơ của Trần Thị Lâm](student-week-4-5/tuan-4/24tx610006-TranThiLam/README.md) và [hồ sơ của Võ Văn Ngọc](student-week-4-5/tuan-4/24tx610002-VoVanNgoc/README.md), gồm kịch bản N01 r02.
- Tuần 5 có [hồ sơ của Trần Thị Lâm](student-week-4-5/tuan-5/24tx610006-TranThiLam/README.md) và [hồ sơ của Võ Văn Ngọc](student-week-4-5/tuan-5/24tx610002-VoVanNgoc/README.md), gồm kịch bản N01 r03.

Các hồ sơ ghi lại lượt kiểm thử demo với dữ liệu mock. Tra [câu trả lời Q-N01-1…8 và các việc đã chốt](../workflow/tasks/team-week05-answers-2026-11-08.md) cùng với [bản đồ kiểm chứng](../testing.md#bản-đồ-bằng-chứng).

<a id="team-week-6-7"></a>
## Minh chứng kiểm thử của nhóm tuần 6–7

- Tuần 6 có [hồ sơ của Lâm](../../lam-tuan-6/README.md) và [hồ sơ của Ngọc](../../ngoc-tuan-6/README.md). Hai snapshot giữ commit của tác giả tại PR [#43](https://github.com/nguyentronglinh045/pos-cafe/pull/43) và [#44](https://github.com/nguyentronglinh045/pos-cafe/pull/44).
- Tuần 7 có [hồ sơ N01 và giao diện của Ngọc](../../ngoc-tuan-7/README.md). PR [#45](https://github.com/nguyentronglinh045/pos-cafe/pull/45) áp riêng phần minh chứng lên `docs` và ghi mã commit nguồn `2a84b6b`.
- Mã giao diện tạo quán tuần 7 của Lâm và phần sửa nhãn demo được theo dõi tại PR [#46](https://github.com/nguyentronglinh045/pos-cafe/pull/46). Commit gốc của Lâm là `6b6260a`, commit sửa riêng là `c01704b`.

Các snapshot gồm báo cáo và script tái hiện lượt chạy lịch sử. Dùng các liên kết trên để mở bản đã nhập sau khi nhánh làm việc được dọn. Trạng thái tự kiểm và giới hạn của từng lượt vẫn ghi theo báo cáo gốc.

<a id="local-measurement-20261223"></a>
## Số liệu đo bổ sung cho báo cáo — 23/12/2026

[Hồ sơ đo trên máy cục bộ](local-measurement-20261223/README.md) giữ kết quả gốc và script của các phép đo M02, M03, phần trình duyệt của M05, thời gian phiên bản của M09 và dàn trang phiếu, trên `main@d3eef2f`. Giới hạn của từng phép đo nằm trong hồ sơ.

[Hồ sơ đo lại ngày 24/12/2026](local-measurement-20261224/README.md) chạy lại các phép đo trên và thống kê CI/CD ở `main@6f5893e`, có bảng so với `d3eef2f`.

## Khi Nào Nên Đọc

- Khi cần biết phase nào đã xong, phase nào còn gap.
- Khi viết báo cáo tiểu luận và cần timeline implement.
- Khi chuẩn bị làm tiếp một phase mới.
- Khi cần đối chiếu docs với `main`.

## Cách Đọc

1. Đọc [../phase-scope.md](../phase-scope.md) để biết scope.
2. Đọc phase log tương ứng bên dưới.
3. Nếu cần kiểm chứng sâu, mở commit/branch trong Git hoặc đọc archive spec được link.

## Phase 27 — Đã nghiệm thu code ngày 2026-09-10

- [Ghi POS chống trùng và khôi phục](phase-27-idempotent-write-operations.md): thiết kế đã hiện thực, bằng chứng test và các lỗi review đã sửa.
- [Rollout](phase-27-idempotency-rollout.md): DB/app, backup và xử lý lỗi; chưa deploy môi trường thật.

Các phase trước là biên bản theo checkpoint, không viết lại để tạo cảm giác đã có giao thức mới từ trước.

## Phase Logs

- [phase-01-foundation.md](phase-01-foundation.md): nền schema, session, ports/adapters, seed.
- [phase-02-product-tracks.md](phase-02-product-tracks.md): POS/admin product tracks.
- [phase-03-integration.md](phase-03-integration.md): nối UI với logic/adapters, Supabase/realtime.
- [phase-04-demo-hardening.md](phase-04-demo-hardening.md): hardening demo, loading/error/empty/stale states.
- [phase-05-ui-redesign.md](phase-05-ui-redesign.md): Tailwind-first UI rework và shared portal primitives.
- [phase-06-architecture-ui-hardening.md](phase-06-architecture-ui-hardening.md): architecture boundary guard, adapter split và drawer overlay/motion.
- [phase-07-shell-floor-cleanup.md](phase-07-shell-floor-cleanup.md): `LeftNav` extraction/redesign, workspace overlay offsets và floor toolbar cleanup.
- [phase-08-payment-cashier-redesign.md](phase-08-payment-cashier-redesign.md): Payment Drawer redesign cho thu ngân, responsive landscape và tùy chọn in hóa đơn.
- [phase-09-menu-image-upload.md](phase-09-menu-image-upload.md): Menu Editor redesign và upload ảnh món qua Supabase Storage.
- [phase-10-order-history-responsive.md](phase-10-order-history-responsive.md): Order History redesign 2 cột responsive và payment snapshot cho tiền khách đưa/tiền thừa.
- [phase-11-blank-store-optional-seed.md](phase-11-blank-store-optional-seed.md): store trống mặc định, seed dữ liệu mẫu tùy chọn (checkbox lúc tạo + Settings) và dọn dữ liệu giả hardcode.
- [phase-12-report-redesign.md](phase-12-report-redesign.md): Report redesign sang dashboard master/detail (rail trái doanh thu + nav, pane phải chi tiết), look Tremor dựng bằng Tailwind/Recharts.
- [phase-13-receipt-print-popup.md](phase-13-receipt-print-popup.md): giả lập in đơn bằng popup (phiếu tạm tính + hoá đơn, template 80mm dùng chung), in lại từ Lịch sử; UI-only, giữ seam IPrintPort.
- [phase-14-kitchen-ticket-optimistic-print.md](phase-14-kitchen-ticket-optimistic-print.md): "Gửi đơn" in phiếu gửi bếp các món mới thêm (diff theo nội dung), bỏ window.open, in từ dữ liệu local + invalidate fire-and-forget.
- [phase-15-realtime-hardening.md](phase-15-realtime-hardening.md): chốt accuracy-first online-only/refetch-only (ADR), realtime tự lành khi reconnect và polling 5s làm lưới an toàn, không phải SLA cứng.
- [phase-16-shared-modifiers.md](phase-16-shared-modifiers.md): modifier (size/topping) dùng chung nhiều-nhiều + popup chọn ở màn order + số lượng modifier; bảng nối `menu_item_option_groups`, `order_item_options.quantity`, migration wipe + rework.
- [phase-17-floor-editor-transform-handles.md](phase-17-floor-editor-transform-handles.md): Floor Editor thêm handle kéo trực tiếp để resize/xoay object đang chọn (bàn + decor); handle nằm ngang dưới object, không xoay theo object, giữ changeset layout hiện có.
- [phase-18-instant-pay.md](phase-18-instant-pay.md): instant pay — chọn món/số lượng để TÁCH thành đơn mới độc lập và thanh toán ngay (`Chọn tất cả` mặc định = trả cả bàn); bill trả trước mang số nhỏ hơn (đơn tách kế thừa order_no, đơn gốc nhận số mới); RPC `pay_order_items` (migration 010, thay mô hình partial-cùng-đơn của 009).
- [phase-19-void-paid-order.md](phase-19-void-paid-order.md): hủy đơn đã thanh toán từ Lịch sử với quyền `order.voidPaid`, lý do/audit, optimistic lock; đơn void bị loại khỏi doanh thu nhưng giữ payment để đối soát, Report có `voidCount`/`voidAmount` (migration 011).
- [phase-20-employee-permissions.md](phase-20-employee-permissions.md): editor quyền hiệu lực theo từng nhân viên; enforce 5 quyền tạo/sửa/hủy đơn mở, thanh toán và hủy đơn paid ở flow/UI/RPC guardrail (migration 012).
- [phase-21-floor-decor-assets.md](phase-21-floor-decor-assets.md): đưa catalog 9 texture tường + 131 ảnh trang trí vào Floor Editor/POS, có popup chọn/đổi mẫu và fallback cho asset key legacy.
- [phase-22-kitchen-future-scope-doc-sync.md](phase-22-kitchen-future-scope-doc-sync.md): redesign Employees Drawer hai pane, ẩn kitchen khỏi mọi entry point UI và giữ seam schema/code cho tương lai.
- [phase-23-table-background-assets.md](phase-23-table-background-assets.md): thêm 11 nền bàn built-in + nền trắng mặc định, persist bằng `tables.background_asset_key` (migration 013) và render đồng nhất trong Floor Editor/POS.
- [phase-24-report-readiness-sync.md](phase-24-report-readiness-sync.md): audit `main@3d9b64a`, sửa stale/overclaim và chuẩn hóa requirements/testing/limitations/source map cho báo cáo.
- [phase-25-unused-dependency-cleanup.md](phase-25-unused-dependency-cleanup.md): gỡ ba thư viện form/validation không dùng, xác minh lại test/build/smoke và đồng bộ baseline tài liệu.
- [phase-26-history-recent-listing.md](phase-26-history-recent-listing.md): lịch sử đơn mặc định liệt kê gần đây không giới hạn ngày, thay số bill bằng số thứ tự theo bộ lọc, gỡ ô tìm kiếm khỏi UI.

## Template Duy Trì

Mỗi phase log dùng cùng cấu trúc:

- Mục tiêu phase.
- Branch/commit liên quan.
- Feature đã implement.
- Test/build/smoke đã chạy.
- Quyết định kỹ thuật phát sinh.
- Gap còn lại.
- Link docs/spec liên quan.

## Quy Tắc Duy Trì

- Cập nhật log khi merge/pull một phase lớn vào `main`.
- Không ghi phỏng đoán; nếu chưa kiểm chứng thì ghi là gap/rủi ro.
- Code là source-of-truth cuối cùng; log giúp định hướng và truy vết.
