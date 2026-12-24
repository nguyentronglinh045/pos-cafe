# Kiểm thử và kiểm chứng

## T02 — bản sửa đã merge và kiểm chứng, 02/11/2026

[PR #16](https://github.com/nguyentronglinh045/pos-cafe/pull/16) đã đưa bản sửa attribution vào `main@28a3dc54a846463ba150d50ab323658d6ed1372c`. [CI sau merge 41385640659/a1](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/41385640659) đạt **18/18 phase PASS** trên đúng source/workflow SHA này: unit 1240, tooling 567 PASS + 1 manual-defer theo policy, node-tools 1056, kiểm tĩnh 480, PG16 native 30/30, smoke 49 PASS/37 configured skip và UI audit 48 PASS/0 findings. PG16 cleanup, post-unit reclaim và khôi phục core pattern đã kiểm; fingerprint Git và lock khớp nguồn đã review.

Producer phát `pos-cafe-light-ci-v2`; admission/budget tiếp tục nhận v1/v2 cùng các gate source/status/phase/reclaim/budget. Mốc áp dụng metric mới trên main là `28a3dc54a846463ba150d50ab323658d6ed1372c`; khi đọc evidence cũ phải dùng source SHA, không so các metric đã đổi nghĩa như cùng một phép đo. Coverage, acceptance, expected, retry, timeout, skip và trusted path-set giữ nguyên.

Phần triển khai bản sửa CI đã hoàn tất. Nguyên nhân lỗi UI lịch sử vẫn **UNKNOWN**, R-APP **NOT_RUN**; full business backend acceptance chưa chạy. Đây là các phạm vi riêng. Các mục ngày 28/10–02/11 phía dưới giữ trạng thái tại từng checkpoint lịch sử, không phải trạng thái hiện tại. [Nguồn, lineage và giới hạn](implementation-log/g01-g10-t02-20261028/analysis.md#merged-20261102).

## T02 — C18phase trênnhánhriêng,02/11/2026

[C41379094743/a1](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/41379094743) **18/18PASS**,source/workflow9ec6b05,PG16native30/30+cleanup,source/lockđúngGit. Unit1240PASS,tooling567+1policydefer,node1056PASS,static480PASS,smoke49PASS/37configuredskip,audit48PASS/0findings. ScopeNFR03/06/tooling/CI; khôngđổi appassertion/coverage/gate hoặc tựnhậnwholebackend/UIrootcause. Chưamerge/mainvẫn052,docs chưa xuấtbản. [Chi tiết/source/giớihạn](implementation-log/g01-g10-t02-20261028/analysis.md#ci-20261102).

Các mục local phía dưới làcheckpoint trướcpush/C. R-APPNOT_RUN,UIUNKNOWN; khôngretag PASS/FAILlịchsử.

## T02 local — 02/11/2026

[T02](workflow/tasks/g01-g10-t02-2026-10-28.md) đã kiểm candidate working baseline052+manifest, **chưa commit/push hoặc chạyCI**. [Source/kết quả](implementation-log/g01-g10-t02-20261028/analysis.md#local-20261102), [TC01–26](implementation-log/g01-g10-t02-20261028/verification-plan.md) giữ phạm vi. Node-tools1056/1056PASS/0skip; tooling567PASS+1policy manual-defer; P32+32+2executions khớp expected; discovery86. Đây là kiểm tooling/attribution hỗ trợNFR03/06, không thêm bằng chứng hành trìnhFR hoặc nghiệm thuUI/backend.

Producer summaryv2; consumer nhậnv1/v2 giữ nguyên source/status/phase/reclaim/budget gate. Vị trí/step cùng T/error0, ambiguity/incomplete thì vắng, progress không phát; crash-order so với terminalonTestEnd, không là nhân quả. Metriccore chỉ đếm theo tên; TEST_TIMEOUT vẫn là textsignal cảphase. Hiệu lực publicmain phải ghi bằng SHA áp dụng sau khi được xuất bản; không gán candidate này cho main052 hoặc so metricv1/v2 như cùng nghĩa.

C đủ18phase/PG16native và R-APP NOT_RUN; UIrootcauseUNKNOWN. Coverageconfig/ngưỡng không đổi, chưa đo coverageapp mới ở checkpoint này. FullnodeFAILWindowsbanđầu và recipeexactGitbytes/ownedtemp giữ trong hồ sơ, không thay expected/skip/pin nền để xanh. TC17 probe cũ giữ riêng, không thay proofbản sửa.

## Rà soát khoảng thiếu — 28/10/2026

[T01](workflow/tasks/g01-g10-t01-2026-10-28.md) đối chiếu main052a7d1 với CI40442640979 và raw refactor đã có; **không chạy test mới**. CI có 1.240 unit PASS, 49 smoke PASS/37 configured skip và 48 audit PASS; 480 kiểm tĩnh cùng 30 kiểm native PG16 chỉ phủ phạm vi đã cấu hình. Coverage local cùng tree đạt 92,70% được kiểm lại hash, chỉ scope core/features thuần. Whole SUPABASE_T04 và 7 service profiles chưa có execution source052a7d1 được xác minh; supplemental closure, owner/email, hardware, realtime/performance/restore/web functional giữ mở. [Evidence có mốc](implementation-log/g01-g10-t01-20261028/evidence.json) và [CI safe summary](implementation-log/g01-g10-t01-20261028/ci-summary.json) tách kết quả source hiện hành khỏi FAIL lịch sử. Các phần cần kiểm tiếp được tổng hợp trong [kế hoạch G01–G10](workflow/g01-g10-plan.md#next).

## Kiểm chứng refactor ngày27/10/2026

Kết quả local của source `c6ff3c795616dfa84379be85feeca29927d173c9` (đã vào main qua PR15 tại `052a7d1e156425ea82ed1c9cf978d7ef4d4f3571`) ở [hồ sơ triển khai](workflow/tasks/refactor-safety-2026-10-25/implementation-20261027.md), [receipt/hash](workflow/tasks/refactor-safety-2026-10-25/implementation-20261027-evidence.json) và [review độc lập](workflow/tasks/refactor-safety-2026-10-25/implementation-20261027-review.md). Các lần chạy local mock, skip/config và failure ban đầu được giữ riêng theo source. Không đổi nhãn bằng chứng lịch sử bên dưới thành PASS của lần chạy mới; coverage chỉ theo scope core/non-hook hiện hành và không là backend acceptance.

Required GitHub CI trước merge được ghi riêng tại [biên bản merge](workflow/tasks/refactor-safety-2026-10-25/merge-20261027.md); không gộp với counts local hoặc nghiệm thu backend.

Bộ [test plan/traceability permission15](../openspec/changes/redesign-permission-model/testplan.md) và [hồ sơ lịch sử WIP](workflow/tasks/docs-wip-publication-2026-10-25.md) đã được hòa giải. Kế hoạch không là kết quả; FAIL/spent/NOT_RUN giữ source riêng, không đóng gate backend hiện hành.

Đây là nơi tổng hợp kết quả theo **source + ngày + môi trường**. [Chiến lược](test-strategy.md) quy định cách kiểm; [workflow](workflow/README.md) quy định review/bàn giao. Trang này không biến kết quả cũ thành lần chạy mới.

[Nguồn lý thuyết C08–C09](references.md#claims) giải thích cách đọc độ phủ và vai trò kiểm độc lập/tích hợp; [S02](references.md#s02) là điểm đối chiếu checklist quyền. Việc bổ sung nguồn không đổi ngưỡng test, acceptance hoặc trạng thái PASS/FAIL/NOT_RUN bên dưới.

## Bản đồ bằng chứng

Bản đồ này nối nhóm tính năng với nguồn đã có, không tạo một lần chạy mới hoặc thay testplan. Xem [regression map](regression-map.md) để nối FR/NFR cũ; [spec reconciliation](spec-reconciliation.md) giữ expected hiện hành. “Chưa có bằng chứng ở nguồn đã khảo sát” không khẳng định artifact ngoài repo không tồn tại.

| Mã / phần được hỗ trợ | Source, môi trường và kết quả | Giới hạn và nơi lấy hồ sơ |
| --- | --- | --- |
| **E-UI** — B01–03, local unit/browser/mock, guard và UI regression | Candidate cf8e304 ngày25/10, tree bằng main711a22e; bảng nguồn tích hợp phía dưới giữ counts/pass/skip riêng. | Không backend/thiết bị thật/deploy. [Handoff/source và đường raw](workflow/tasks/ui-main-docs-integration-2026-10-25.md), [review](implementation-log/ui-main-docs-integration-review-2026-10-25.md). Receipt/review trong Git; một phần raw là local, chưa coi toàn bộ đã có artifact truy cập chung. |
| **E-TEAM** — kiểm thử demo của Lâm và Ngọc tuần 4–5 | Tuần 4 gồm rà tài liệu, góp ý kịch bản, N01 r02 chưa chạy theo kịch bản và một lượt mock riêng. Tuần 5 có N01 r03 đã chạy trên demo mock và lượt thử hướng dẫn. Tra nguồn và môi trường theo từng lượt trong hồ sơ. | [Minh chứng tuần 4–5](implementation-log/README.md#team-week-4-5) và [câu trả lời của chủ dự án](workflow/tasks/team-week05-answers-2026-11-08.md). Bằng chứng này chỉ áp dụng cho lượt demo ghi trong hồ sơ. |
| **E-PH27** — chống trùng, recovery và contract tài chính lịch sử | Source3ada48c ngày10/09; runtime loopback PostgreSQL/PostgREST/GoTrue; kết quả và coverage ở [checkpoint nghiệm thu lịch sử](testing-history.md#nghiệm-thu-giao-thức-chống-trùng--2026-09-10). | Không Storage/Realtime, không tự áp PASS cho permission/main mới. [Verification](implementation-log/phase-27-evidence/verification.md), [recipe lịch sử](implementation-log/phase-27-test-runtime.md). Không tự cài lại runtime đã dọn. |
| **E-BACKEND** — quyền, PIN, ảnh, signal, lifecycle và giao thức cùng nguồn | Nhiều candidate/slice và execution profile, phải đọc fingerprint của từng receipt. Main integration không tạo full acceptance mới. | [Backend/web23/10](workflow/tasks/permission-backend-web-release-2026-10-23.md), [integration24/10](workflow/tasks/permission-main-integration-2026-10-24.md), [catalog evidence WIP](workflow/evidence/docs-wip-publication-20261025/catalog.md). Giữ FAIL/spent/NOT_RUN; T04, bảy profiles và supplemental obligations chưa được miễn. |
| **E-CICD** — pipeline và kiểm nguồn PR | Có CI/Preview/release tooling; E-UI dẫn CI source head/synthetic cụ thể; các mốc CI trước đó giữ riêng. | [CI/CD proposal và hồ sơ nguồn](../openspec/changes/setup-project-ci-cd/proposal.md), [completion18/10](workflow/tasks/project-ci-cd-completion-2026-10-18.md), [Preview tự động 17/12](workflow/tasks/project-cd-auto-preview-2026-12-17.md#bang-chung) (`main@cc33494`: CI push, Preview tự động có kiểm HTTP sau triển khai, public demo chờ duyệt), [CI ba làn, quét bảo mật, giám sát, container 17/12](workflow/tasks/project-cicd-level5-2026-12-17.md#bang-chung) (`main@3ff59a0`), [linter và quét secret 17/12](workflow/tasks/code-quality-lint-secret-2026-12-17.md#bang-chung) (`main@cf03111`), [thống kê CI/CD đến 24/12](implementation-log/local-measurement-20261224/README.md#cicd) (`main@6f5893e`). CI xanh không chứng minh functional Vercel/backend hiện hành đã phát hành; kiểm HTTP của Preview không thay kiểm thử nghiệp vụ trên URL đó. |
| **E-OPS** — backup, restore, vận hành | [Backup v2](workflow/tasks/permission-backup-v2-2026-10-14.md) và [backup audit](workflow/tasks/permission-backup-audit-2026-10-13.md) giữ source/phạm vi từng lần; LOCAL/hosted/provider readiness phải tách biệt. | Không nhận thành restore production nguồn cuối hoặc RPO/RTO đã đạt. Secrets/private artifacts không được sao chép vào docs; reader cần quyền truy cập theo hồ sơ. Performance source cuối chưa có kết quả đầy đủ tại bản đồ này. |
| <a id="e-pinl"></a>**E-PINL** — giới hạn nhập sai PIN nhân viên | Test đơn vị, giao diện, E2E mock và ui-audit trong POS light CI; test hợp đồng SQL trên PostgreSQL 16 đạt 37/37, không ca nào bị bỏ qua, ở commit `82e9f94` ([lượt CI](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50720303610)). Preview `54df680` dùng staging: TC-PINL-31 (c), TC-PINL-32 đạt ngày 20–21/12/2026. Domain demo: TC-PINL-33 đạt ngày 22/12/2026 trên bản `073a88a`. TC-PINL-35 đạt. | Một quán thử và một nhân viên thử. Lối gỡ chặn của chủ quán chỉ có test tự động. [Biên bản](workflow/tasks/employee-pin-attempt-limit-2026-12-20/nghiem-thu.md), [bộ ca và nơi hiện thực](../openspec/changes/archive/2026-12-22-add-employee-pin-attempt-limit/testplan.md), [báo cáo của Lâm](../lamtuan12/gioi%20han%20PIN/gioi%20han%20ma%20PIN.md). |
| <a id="e-local"></a>**E-LOCAL** — số liệu đo bổ sung trên máy cho M02, M03, phần trình duyệt của M05, thời gian phiên bản của M09 và dàn trang phiếu | `main@d3eef2f`, ngày 23/12/2026, PGlite 0.6.3 một kết nối và bản dựng giả lập trên Chromium 148. M02: 1.419 đơn, 0 khoản thu trùng, lệch 0 đồng. M03: 670/670 lượt kiểm ở tầng dữ liệu. | Không kết luận chỉ số nào đạt trọn vẹn. M02 chưa có ghi đồng thời. M03 chưa có thao tác qua giao diện, khôi phục PIN, đổi email và chuyển quyền chủ quán. Không qua mạng và dịch vụ Supabase. [Hồ sơ, kết quả gốc và script](implementation-log/local-measurement-20261223/README.md). Đo lại ngày 24/12/2026 trên `main@6f5893e`: M02 và M03 giống hệt, các số khác xem [hồ sơ đo lại](implementation-log/local-measurement-20261224/README.md). |
| **E-DOCS** — chất lượng kho tài liệu | [Chỉnh lý nguồn](workflow/tasks/docs-knowledge-reconciliation-2026-10-25.md), [review hình kiến trúc](workflow/tasks/docs-architecture-overview-2026-10-26.md) và [hoàn thiện gói đầu vào báo cáo](workflow/tasks/docs-report-inputs-2026-10-26.md) ghi candidate/checks/review theo từng lượt; [hỏi đáp](workflow/tasks/docs-knowledge-clarification-2026-10-25.md) ghi nguồn xác nhận. | Chỉ kiểm tài liệu, không là acceptance sản phẩm. Checklist theo dõi vẫn local. |

**Khả năng truy cập:** các link tương đối ở bảng dẫn tới receipt/spec/review trong docs. Với đường checkout cũ hoặc raw local, tra [hồ sơ gom kho và relocation](workflow/tasks/archive-consolidation-2026-10-25.md) trước khi kết luận file mất. Chưa xác minh lại từng file ngoài Git; không gọi đường local là bản evidence đã xuất bản. Không sửa byte frozen receipt để cập nhật đường dẫn.

**Phần cần thu thập khi thực hiện:** evidence backend đủ gate trên source được chọn; URL/version Vercel và smoke chức năng; measurement hiệu năng/realtime theo kịch bản; restore/backup gắn scope và điều kiện; kiểm thiết bị thật; receipt chi tiết cho những TC còn thiếu trong [ma trận FR/NFR](regression-map.md). Dữ liệu thiếu giữ trạng thái thiếu, không chạy thêm suite chỉ để điền bảng tài liệu.

## Truy vết từng yêu cầu — 26/10/2026

[Ma trận21 FR/8 NFR](regression-map.md) đã tách từng yêu cầu, nối scenario/UC với ca cụ thể và phần còn thiếu. [Chỉ mục evidence N5](implementation-log/test-traceability-20261026/README.md) trích các kết quả từng ca/project của hai report browser cũ, đồng thời chỉ nhận unit ở mức tổng suite. Đây là đọc lại artifact có sẵn và kiểm tree bằng nhau; không phải run mới hoặc đóng backend acceptance. Các raw được kiểm hash trong manifest vẫn local, không tuyên bố toàn bộ raw đã xuất bản. Khoảng trống mang đi/phiếu bếp/bộ lọc và các gate hiện hành vẫn mở.

## Nguồn tích hợp UI — 25/10/2026

Main `711a22e71983e3d6aa17799649af05ce4c762555` có tree bằng candidate B03 `cf8e304869ad0e92c491736790f59bff1b6f9dcc`. Đây là đối chiếu tree, **không có lần chạy test mới trên merge SHA** trong lượt docs.

| Kiểm | Nguồn và kết quả đã ghi |
| --- | --- |
| Build, unit, browser local | cf8e304: build PASS; 1.201 unit / 113 files PASS; 26 browser PASS |
| Full mock smoke | cf8e304: 44 PASS / 37 skip theo applicability; map normalizer mới PASS81, không tăng skip |
| Rendered UI | cf8e304: 48/48 COMPLETE, 0 findings; strict counts 48 PASS / 0 fail / 0 skip |
| Detector/policy | 24 tool tests; selftest 23 findings/14 rules/16 controls; policy 2 PASS; 64 canonical pins khớp |
| Required CI trước merge | PR13 pull_request PASS trên synthetic `aadae07397db20012d9786141ec71f2195081831`, head cf8e304; push PASS trên cf8e304 |
| Backend/toàn hệ thống | Không nghiệm thu trong gói này; T04, bảy profiles và supplemental obligations giữ HOLD |
| Thiết bị thật/deploy | Hardware/browser zoom/printer chưa kiểm; không deploy/migration/live activation |

[Handoff nguồn và lệnh/evidence](workflow/tasks/ui-main-docs-integration-2026-10-25.md), [review](implementation-log/ui-main-docs-integration-review-2026-10-25.md). Không cộng số B01/B02 cũ hoặc phase 27 vào tổng cf8e304. Raw local tại đường dẫn trong handoff không tự là artifact đã xuất bản.

## Chiến Lược

Chiến lược kiểm thử — sáu tầng, tiêu chí "bao nhiêu là đủ" theo loại thay đổi, cổng chất lượng, ngưỡng độ phủ và quy ước đặt tên — nằm ở [test-strategy.md](test-strategy.md).

File này chỉ chứa **nhật ký kết quả chạy** và **checklist thủ công**. Hai file tách nhau vì nhịp cập nhật khác nhau: chiến lược đổi hiếm, nhật ký đổi mỗi lần chạy lại.

## Checklist Thủ Công

Hai việc dưới đây đang được giữ ở checklist thủ công của dự án; chưa có lần kiểm mới trong lượt docs. Phân tầng và phạm vi xem [test-strategy.md](test-strategy.md) mục "Phần Giữ Thủ Công".

Chạy trước mỗi mốc đóng mục roadmap và trước ngày demo. Ghi ngày ngay khi chạy; **chưa chạy được thì ghi rõ lý do, không bỏ trống**.

| Việc | Ngày chạy gần nhất | Kết quả và ghi chú |
| --- | --- | --- |
| Gửi một email thử qua đường gửi đang cấu hình, xác nhận vào hộp thư chính chứ không vào thư rác | 16/11/2026, staging | SMTP ứng dụng đã gửi tới Inbox. Hai vòng TC-OWNER-104 có OTP thật và ghi bằng chứng theo từng lượt. Phép kiểm Gửi lại ngày 16/11 ghi hai thư ở Inbox trên fixture mới. [Kết quả ngày 16/11](workflow/tasks/g01-g10-t06-owner-implementation-2026-11-11.md#t06-evidence-audit-2026-11-16) · [Giới hạn từng lượt](workflow/tasks/g01-g10-t06-staging-inventory-2026-11-17.md) |
| Mở ứng dụng trên thiết bị thật ở chế độ ngang, kiểm thao tác chạm và bàn phím ảo | *chưa chạy* | Ghi rõ loại và kích thước thiết bị khi chạy |

Diễn tập kịch bản demo trước đây nằm ở đây, nay **đã chuyển sang tự động** thành `tests/smoke/demo-runbook.spec.ts`.

## Cách Chạy

```text
npm run build
npm test
npm run test:coverage
npm run smoke
npm run smoke:supabase
```

Bốn lệnh đầu là cổng chất lượng, chạy được cục bộ và không cần hạ tầng ngoài. Lệnh thứ năm là cổng theo mốc.

`smoke:supabase` chạy tuần tự năm ca trong `tests/supabase/pos-cafe-supabase.spec.ts`. Đặt `VITE_DATA_MODE=supabase`, `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY` tới staging với contract và Realtime đã áp dụng. Ghép quán thử đã chuẩn bị bằng `SMOKE_SUPABASE_STORE_KEY`. Nhập PIN chủ và thu ngân demo qua `SMOKE_SUPABASE_OWNER_PIN` và `SMOKE_SUPABASE_CASHIER_PIN` từ nguồn credential riêng của lượt chạy.

Quán thử cần menu mẫu, bàn trống, chủ quán và một nhân viên `Thu ngân demo` đang active. Các ca ghi đơn, thanh toán và hủy đơn thử. Ca phân quyền hoàn nguyên ghi đè quyền thu ngân. Các ca đóng đơn mở do chính lần kiểm tạo và đăng xuất cục bộ các phiên kiểm. [Lượt staging đạt 5/5 ngày 17/11/2026](workflow/tasks/g01-g10-t06-smoke-staging-2026-11-18.md).

## Khoảng Trống Kiểm Thử

- ~~Chưa có số liệu code coverage chính thức~~ **Đã có từ 2026-09-07**, xem [checkpoint Độ Phủ Nền](testing-history.md#độ-phủ-nền-đo-ngày-2026-09-07). Khi ghi vào báo cáo phải kèm **phạm vi đo**, vì con số là của phần logic nghiệp vụ thuần chứ không phải của toàn bộ `src`.
- Chưa có load/performance test hoặc đo latency realtime có kiểm soát.
- Polling 5 giây là khoảng cấu hình, không phải cam kết mọi thiết bị hội tụ dưới 5 giây.
- Reconnect self-heal có unit test nhưng lần kiểm chứng cross-device gần nhất vẫn cần diễn tập thủ công.
- Chưa có test cho thiết bị in thật, offline, QR/bank processing hoặc kitchen queue vì các phần đó ngoài scope.
- URL Vercel/live deployment và ngày kiểm tra live phải được bổ sung riêng trước khi đưa vào báo cáo như bằng chứng triển khai.

## Quy Tắc Ghi Vào Báo Cáo

- Luôn ghi dạng: `baseline + ngày + môi trường + lệnh + kết quả`.
- Kết quả phase cũ là evidence lịch sử, không thay cho baseline hiện tại.
- Failure lịch sử đã được phase sau sửa phải ghi là “tại checkpoint”, không mô tả như lỗi hiện hành.
- Phân biệt rõ automated test, manual verification và cấu hình/deployment readiness.


## Kiểm tài liệu — 26/10/2026

[Handoff](workflow/tasks/docs-reorganization-2026-10-26.md) ghi kiểm liên kết/anchor, bảo toàn lịch sử/evidence, kiểm DOM/controls HTML cùng giới hạn chưa xác minh render/layout và review của lượt tổ chức docs. Đây không là một lần chạy app/backend hoặc kết quả chấp nhận sản phẩm.

## Tra cứu mục cũ

Các điểm neo được giữ để liên kết cũ vẫn tới được đúng bối cảnh.

| Mục lịch sử | Nguồn nguyên bản |
| --- | --- |
| <a id="kiểm-tài-liệu--25102026"></a>Kiểm tài liệu — 25/10/2026 | [Đọc lịch sử](testing-history.md#kiểm-tài-liệu--25102026) |
| <a id="kết-quả-lịch-sử"></a>Kết quả lịch sử | [Đọc lịch sử](testing-history.md#kết-quả-lịch-sử) |
| <a id="nghiệm-thu-giao-thức-chống-trùng--2026-09-10"></a>Nghiệm thu giao thức chống trùng — 2026-09-10 | [Đọc lịch sử](testing-history.md#nghiệm-thu-giao-thức-chống-trùng--2026-09-10) |
| <a id="kịch-bản-demo-và-cổng-chất-lượng-chạy-ngày-2026-09-07"></a>Kịch Bản Demo Và Cổng Chất Lượng, Chạy Ngày 2026-09-07 | [Đọc lịch sử](testing-history.md#kịch-bản-demo-và-cổng-chất-lượng-chạy-ngày-2026-09-07) |
| <a id="độ-phủ-nền-đo-ngày-2026-09-07"></a>Độ Phủ Nền, Đo Ngày 2026-09-07 | [Đọc lịch sử](testing-history.md#độ-phủ-nền-đo-ngày-2026-09-07) |
| <a id="chạy-lại-ngày-2026-08-21"></a>Chạy Lại Ngày 2026-08-21 | [Đọc lịch sử](testing-history.md#chạy-lại-ngày-2026-08-21) |
| <a id="baseline-local-lịch-sử-2026-08-12"></a>Baseline Local Lịch Sử 2026-08-12 | [Đọc lịch sử](testing-history.md#baseline-local-lịch-sử-2026-08-12) |
| <a id="bằng-chứng-cloud-gần-nhất"></a>Bằng Chứng Cloud Gần Nhất | [Đọc lịch sử](testing-history.md#bằng-chứng-cloud-gần-nhất) |
| <a id="nhóm-bằng-chứng-quan-trọng"></a>Nhóm Bằng Chứng Quan Trọng | [Đọc lịch sử](testing-history.md#nhóm-bằng-chứng-quan-trọng) |
| <a id="tuần3-b01b02"></a>Tuần3 B01/B02 | [Đọc lịch sử](testing-history.md#tuần3-b01b02) |
