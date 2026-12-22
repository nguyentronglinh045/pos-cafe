[CI/CD hiện hành](changes/setup-project-ci-cd/proposal.md#điểm-vào-hiện-hành--26102026) · [Chỉ mục UI](../docs/ui-evolution.md) · [Enforcement còn lại](changes/enforce-permissions-at-database/proposal.md) — đối chiếu26/10/2026.

# OpenSpec cho pos-cafe

**F04/T11 ngày 03/12/2026.** Yêu cầu cho đơn mang đi mới nằm trong [bán mang đi tại quầy](changes/streamline-takeaway-checkout/specs/takeaway-checkout/spec.md). Baseline gọi món và các batch UI bên dưới là nguồn đối chiếu cho hành vi đã có. [Bộ ca đã duyệt](changes/streamline-takeaway-checkout/testplan.md)

[Bản đồ hòa giải 16 capability](../docs/spec-reconciliation.md) dẫn baseline và delta theo từng chủ đề; đọc bảng này trước khi lấy một file baseline làm hợp đồng runtime hiện hành. Lượt chỉnh lý chỉ thêm điều hướng, giữ nguyên nội dung yêu cầu, không apply/archive change.

## Trạng thái đọc ngày 25/10/2026

| Nhóm | Cách dùng |
| --- | --- |
| `specs/` | 16 capability baseline; đọc nguồn/thời điểm, không tự nhận khớp runtime permission mới |
| `archive/2026-12-22-add-employee-pin-attempt-limit` | Bộ bảy phần, đã triển khai, nghiệm thu trên domain demo và archive ngày 22/12/2026; delta gộp vào `specs/employee-session` và `specs/employee-management`. [Đọc change](changes/archive/2026-12-22-add-employee-pin-attempt-limit/proposal.md) |
| `add-idempotent-write-operations` | Bộ đầy đủ, quyết định/acceptance lịch sử phase27; kết quả mới đọc [testing](../docs/testing.md) |
| `redesign-permission-model` | Bộ15 quyền/Q1–Q15, 7 capability delta, usecases/testplan/traceability được khôi phục từ WIP; có banner phân biệt yêu cầu và checkpoint lịch sử. Backend acceptance vẫn HOLD |
| `force-default-pin-change` | Đủ7 loại; code forced-PIN đã có trên main, full acceptance phải theo đúng source |
| `add-owner-account-and-store-provisioning` | Đủ bảy phần, viết lại ngày 2026-11-05; chưa triển khai, test chưa chạy |
| `setup-project-ci-cd`, `bound-permission-test-iterations`, `use-supabase-staging-for-permission-tests`, `permission-provider-capability-guard`, `adopt-ai-task-workflow` | Bộ tooling/process6 loại; usecases theo ngoại lệ trong proposal. Lịch sử grant/cutoff không cấp quyền mới |
| `optimize-store-data-access` | Bộ7 loại cho kế hoạch; còn câu hỏi/ngưỡng/lịch, ước lượng legacy không là số đo main hiện hành |
| `remake-b01`, `remake-b02`, `remake-b03`, `week03-b01-b02` | Giữ spec/decision; trạng thái merge ở [handoff25/10](../docs/workflow/tasks/ui-main-docs-integration-2026-10-25.md) |
| `add-stitch-ui-remake-workflow` | Đủ6 loại cho tooling; proposal nêu ngoại lệ usecases |
| Các proposal còn lại | Khảo sát/kế hoạch, chưa đủ artifact để thực hiện; xem câu hỏi và phạm vi từng proposal. Không tạo khung giả để báo đủ file |

[Chuẩn bắt buộc](SPEC-STANDARD.md) vẫn giữ bảy loại artifact và ngoại lệ đã định. Chỉ làm sâu khi phần việc tới lượt. Inventory là kiểm sự hiện diện, không xác nhận chất lượng/coverage requirement. [Hồ sơ xuất bản WIP và đối chiếu](../docs/workflow/tasks/docs-wip-publication-2026-10-25.md).

## Workflow remake UI Stitch — 19/10/2026

[add-stitch-ui-remake-workflow](changes/add-stitch-ui-remake-workflow/proposal.md) đóng gói quy trình dùng chung Codex/Claude và công cụ đo, paletteA v1/BeVietnamPro/landscape568×320CSSpx. Đây là tooling, không phải triển khai UI sản phẩm; [workflow](../docs/workflow/stitch-ui-remake/README.md) và [testplan](changes/add-stitch-ui-remake-workflow/testplan.md) tách measurement khỏi nghiệm thu ứng dụng.

## Cập nhật bộ chống trùng ngày 2026-09-10

[add-idempotent-write-operations](changes/add-idempotent-write-operations/proposal.md) có **bảy loại artifact / 13 file Markdown**, gồm 33 requirement, 12 use case, 93 testcase gốc và các ma trận biến thể. [Testplan](changes/add-idempotent-write-operations/testplan.md) ghi expected trước code; [đối chiếu review ngoài](../docs/reviews/2026-09-07-idempotency/15-doi-chieu-review-ngoai-va-bien-tap.md) ghi các đính chính sau mốc ba reviewer. Chủ dự án đã duyệt triển khai ngày 2026-09-10; docs đã push `0ecf84d`. Code `main@3ada48c` và tests đã nghiệm thu tại [phase 27](../docs/implementation-log/phase-27-idempotent-write-operations.md), đã push code sau khi đủ gate; trạng thái chưa deploy ở mốc10/09 là lịch sử; xem [kết quả14/09](../docs/implementation-log/phase-27-timeout-followup-2026-09-14.md), không suy source hiện tại đã phát hành. Ước lượng 76,5 + 2n giờ là dự báo công sức; không có quỹ giờ tuần cố định.

Thư mục này là nơi quản lý spec của dự án. Nó chỉ tồn tại trên nhánh `docs`; nhánh `main` cố ý không có.

## Cập nhật ưu tiên 2026-09-08

Chủ dự án chọn **online** cho phạm vi hiện tại. `add-idempotent-write-operations` tiếp tục ưu tiên, hướng tới đăng ký và khôi phục lệnh trên server. `add-offline-data-layer` và `add-offline-sync-conflict-resolution` **hoãn**; `add-offline-status-ux` hoãn phần hàng đợi/đồng bộ, còn báo mất kết nối và kết quả chưa rõ của bốn RPC thuộc spec chống trùng. Không còn cam kết offline tuần 11–13.

Quyết định nghiệp vụ nằm trong [tài liệu 10](../docs/reviews/2026-09-07-idempotency/10-quyet-dinh-sau-review-va-chinh-sach-gia.md); bộ hiện hành nằm tại [proposal chống trùng](changes/add-idempotent-write-operations/proposal.md). Tài liệu 07 và danh sách 32 PRE-IDEM là mốc trước review, không thay thế bộ hoàn chỉnh ngày 2026-09-09. Các proposal offline hoãn vẫn được giữ tham khảo, không archive như đã hoàn thành; vì vậy vẫn có thể xuất hiện trong `openspec list`.

## Cách đọc và dùng công cụ

Không còn worktree docs sau đợt dọn được duyệt ngày25/10/2026. Đọc tài liệu đã commit bằng `git -C D:/Workspace/pos-cafe show docs:openspec/README.md` và các đường tương ứng; xác minh ref với remote trước khi gọi là hiện hành.

Lệnh lịch sử `openspec list --store pos-cafe-docs` chỉ dùng khi registry của công cụ trỏ tới một checkout còn tồn tại và đã được xác minh. Lượt này không chạy lại OpenSpec CLI, không xác nhận registration cũ còn dùng được, không tạo lại worktree. Các slash command trong `.claude/commands` cần workspace có những file đó; đọc ref Git không tự nạp chúng. Không coi kết quả validate ghi trong checkpoint cũ là kết quả CLI hôm nay.

## Hai thư mục

- `specs/` là baseline đặc tả đã backfill và các delta đã archive; **chưa đồng bộ đầy đủ main711a22e**. Dùng cùng trạng thái change và source, không coi toàn thư mục là contract runtime mới.
- `changes/` gồm proposal khảo sát, change đang thực hiện và bộ chưa archive dù đã có code. Sự hiện diện trong thư mục không có nghĩa “chưa làm” hoặc “đã đủ để triển khai”.

`specs/` hiện có 16 năng lực. Ngày 2026-08-28 đã tách hai năng lực mới ra khỏi các spec cũ, không đổi một chữ nào trong nội dung requirement nên hiện trạng hệ thống giữ nguyên:

- `receipt-printing` gom việc in ấn vốn nằm rải ở ba spec: phiếu tạm tính và hóa đơn cùng giới hạn in từ `payment`, in lại hóa đơn từ `order-history`, phiếu gửi bếp từ `order-management`. Lý do tách: requirement giới hạn in áp dụng cho cả ba nhưng chỉ được phát biểu trong `payment`. Truy vết FR-10 và FR-13 chuyển sang năng lực này.
- `order-void` tách hủy đơn đã thanh toán khỏi `order-history`. Lý do tách: đây là thao tác ghi đụng tiền có quyền riêng, lý do bắt buộc, dấu vết kiểm toán và khóa lạc quan, khác loại với mục đích tra cứu của spec cũ. Truy vết FR-15 chuyển sang năng lực này.

Các proposal trỏ tới phần đã di chuyển đã được cập nhật theo: `add-discount-engine`, `add-recipe-based-stock-deduction`, `add-offline-status-ux`, `add-customer-registry`, `expand-e2e-coverage`.

## Kiểm kê `changes/` trước khi hoàn thiện chống trùng ngày 2026-09-09

Các số đếm dưới đây là mốc kiểm kê cũ; thay đổi mới nhất của chống trùng được ghi ở đầu trang. Không dùng số lỗi validate tổng cũ để kết luận bộ chống trùng hiện còn thiếu delta.

27 trong 29 change đang ở trạng thái **mới có `proposal.md`**, chưa có các artifact còn lại. Đây là chủ ý, không phải thiếu sót. Cập nhật 2026-11-05: `add-owner-account-and-store-provisioning` nay có đủ bảy phần. Trước đó, hai change đã có đủ bốn artifact và sẵn sàng implement: `redesign-permission-model` và `add-owner-account-and-store-provisioning` (viết ngày 2026-08-31).

`define-test-strategy` đã hoàn tất và archive ngày 2026-09-07 thành `changes/archive/2026-09-07-define-test-strategy`. Nó là **khuôn mẫu** của chuẩn bảy artifact.

Ba change thêm ngày 2026-09-07 sau khi rà tải lúc chạy: `measure-runtime-load`, `optimize-runtime-load` và `handle-long-running-session`. Xem mục "Nhóm hiệu năng và phiên chạy dài" bên dưới.

Vì vậy `openspec validate --changes` báo lỗi `Change must have at least one delta` cho 21 change. Đó là trạng thái mong đợi: delta spec chỉ được viết sau khi các câu hỏi trong proposal đã có câu trả lời. 6 change thuộc nhóm công cụ và quy trình đặt `skip_specs: true` nên pass, cộng hai change đã có delta, tổng 8 pass.

Hai change đã có mục `## Quyết định đã chốt` được điền:

- `redesign-permission-model`: **đã chốt hết và đã có đủ artifact** gồm `specs/`, `design.md` và `tasks.md`. Chờ implement.
- `add-owner-account-and-store-provisioning`: 44 quyết định; đã viết lại đủ bảy phần ngày 2026-11-05 theo hướng không có đăng nhập web riêng cho chủ. Không còn câu hỏi mở về nghiệp vụ; bốn việc chờ lúc triển khai ghi ở `proposal.md`. Chưa triển khai.

Hai change này phải làm nối tiếp: `redesign-permission-model` đưa vào vai trò chủ quán, `add-owner-account-and-store-provisioning` sau đó gắn vai trò đó với tài khoản chủ đã xác thực email. `add-provider-admin-console` tách ra từ trao đổi ngày 2026-08-28 và làm sau cùng.

## Quy tắc bắt buộc trước khi làm một task

Mỗi `proposal.md` có section `## Câu hỏi phải chốt trước khi làm`. Trước khi viết delta spec, design, tasks hoặc bất kỳ dòng code nào cho một change:

1. Đọc section đó.
2. Hỏi người dùng toàn bộ câu hỏi chưa được trả lời.
3. Ghi câu trả lời vào section `## Quyết định đã chốt` của chính proposal đó.
4. Sau đó mới chạy tiếp `/opsx:apply`.

Quy tắc này cũng được khai báo trong `openspec/config.yaml` phần `operations.apply.guidance` để mọi phiên làm việc sau đều thấy.

## Thứ tự phụ thuộc

Mục này ghi **cái nào chặn cái nào**. Còn **khi nào làm và theo trình tự nào**, kèm trạng thái tiến độ, nằm ở `docs/roadmap.md`. Đừng chép nội dung giữa hai nơi.

Lưu ý: phụ thuộc khái niệm ở đây **không phải** thứ tự thực hiện. Thứ tự thực hiện còn bị chi phối bởi chi phí trên kho mã, cụ thể là ba lời gọi tiền bị khai báo lại toàn bộ mỗi lần sửa, quanh 1.100 dòng mỗi lần. `docs/roadmap.md` giải thích chỗ hai tiêu chí này mâu thuẫn và vì sao chọn như vậy.

Mỗi proposal có section `## Phụ thuộc`. Các quan hệ chính:

- Đường hiện hành cho CI/CD là [setup-project-ci-cd](changes/setup-project-ci-cd/proposal.md#điểm-vào-hiện-hành--26102026); proposal CI/CD cũ đã có bảng đối chiếu và lịch sử. Dependency/gate backend vẫn theo task hiện hành, không mở lại thứ tự kế hoạch cũ để kết luận CI chưa có.
- `redesign-permission-model` nên làm trước mọi nhóm tính năng, vì nhóm nào cũng sinh quyền mới.
- `add-discount-engine` bắt buộc trước mã giảm giá, giờ vàng và đổi điểm.
- `add-customer-registry` bắt buộc trước `add-loyalty-points`.
- `add-inventory-core` bắt buộc trước hai change tồn kho còn lại.
- `add-owner-account-and-store-provisioning` bắt buộc trước `add-multi-store-ownership` và `add-provider-admin-console`.
- Catalog15 đã đưa server enforcement vào [permission](changes/redesign-permission-model/proposal.md); [enforcement còn lại](changes/enforce-permissions-at-database/proposal.md) phải kiểm inventory/dependency riêng. Không áp lại dependency owner-email chung từ phương án lịch sử.
- `add-multi-store-ownership` bắt buộc trước `add-cross-store-reporting`.
- `add-idempotent-write-operations` phối hợp với `enforce-permissions-at-database`: phần xác minh danh tính nhân viên/quyền server tối thiểu là điều kiện nghiệm thu giao thức mới, không thể mặc định chống trùng luôn làm trước xác thực chỉ để tiết kiệm sửa chữ ký RPC. Nếu mở lại offline, change chống trùng vẫn bắt buộc trước `add-offline-data-layer`.
- `measure-runtime-load` bắt buộc trước `optimize-runtime-load`.
- `handle-long-running-session` nên trước `add-offline-data-layer`.
- `add-offline-data-layer` bắt buộc trước hai change offline còn lại. Riêng lát mỏng hiển thị trạng thái mạng trong `add-offline-status-ux` làm được độc lập trước.

## Nhóm hiệu năng và phiên chạy dài

Thêm ngày 2026-09-07 sau khi rà mã và phát hiện tải của hệ gần như toàn bộ là **đọc do polling**, không phải ghi, chênh khoảng 50 lần. Ba change này tách nhau vì chúng có mức rủi ro và thứ tự bắt buộc khác nhau:

| Change | Việc | Rủi ro |
| --- | --- | --- |
| `measure-runtime-load` | Đo độ trễ RPC, đếm tải polling thật, rà hạn mức Supabase | Thấp. Chỉ đo, không sửa |
| `optimize-runtime-load` | Giảm tải polling, xem lại quan hệ polling và realtime | **Cao.** Đụng nhịp đồng bộ giữa các máy |
| `handle-long-running-session` | Xử lý tích tụ bộ nhớ khi tab mở liên tục nhiều ngày | Trung bình. Phía trình duyệt |

`measure-runtime-load` **bắt buộc trước** `optimize-runtime-load`. Chưa có số nền thì không chứng minh được tối ưu có tác dụng, và rất dễ tối ưu nhầm chỗ rẻ trong khi bỏ qua chỗ đắt.

`handle-long-running-session` nên làm **cùng đợt** với `measure-runtime-load` vì cả hai cùng cần một môi trường chạy dài, và nên làm **trước** `add-offline-data-layer` vì change đó thêm một kho dữ liệu sống lâu trên máy.

## Change lật lại quyết định đã chốt

Bốn change dưới đây mâu thuẫn với các quyết định đang ghi trong `pos-cafe-context.md` và `docs/requirements.md`. Nếu làm thì phải cập nhật lại các tài liệu đó.

| Change | Quyết định bị lật |
| --- | --- |
| `add-multi-store-ownership` | Không phải bài toán quản lý chuỗi đa chi nhánh |
| `add-provider-admin-console` | Cô lập dữ liệu tuyệt đối giữa các cửa hàng (NFR-02) |
| `add-offline-data-layer` | **Đã hoãn lại 2026-09-08.** Giữ ưu tiên online; không còn là phần phải làm trong giai đoạn 1 |
| `enforce-permissions-at-database` | Catalog15 đã chuyển sang permission; inventory phần dư và backend acceptance còn phải kiểm |

**Lịch sử 2026-08-30, đã được thay thế ngày 2026-09-08.** Khi đó nhóm offline được kéo vào đồ án theo ngân sách 16 tuần. Sau khi rà lại độ phức tạp khôi phục và nhiều thiết bị, chủ dự án chọn hoãn nhóm này để tập trung online. Các phụ thuộc offline ở trên chỉ còn áp dụng nếu mở lại nhóm trong tương lai.

## Chuẩn viết spec

Bộ tài liệu bắt buộc cho mỗi change, cách viết use case và test case, quy cách ma trận truy vết, và vai trò phân tích viên: xem [SPEC-STANDARD.md](SPEC-STANDARD.md). Chốt ngày 2026-09-07, áp cho mọi tính năng từ thời điểm đó trở đi.

Tóm tắt: mỗi change cần bảy file thay vì bốn. Ba file bổ sung là `usecases.md`, `testplan.md` và `traceability.md`.

`define-test-strategy` là change đầu tiên viết trọn theo chuẩn này và đóng vai **khuôn mẫu** — cần biết một file nên trông như thế nào thì mở change đó ra xem.

Trong bản đã xuất bản, hai change viết trước ngày 2026-09-07 là `redesign-permission-model` và `add-owner-account-and-store-provisioning` đã có khung ba file mới nhưng để trống, sẽ điền khi bắt đầu thực hiện. Cập nhật 2026-11-05: `add-owner-account-and-store-provisioning` đã điền.
