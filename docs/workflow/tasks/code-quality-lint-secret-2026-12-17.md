# Linter, quét secret và check bắt buộc — 17/12/2026

Nguồn code: nhánh `main`, commit `cf03111d560d649166a6bfd948c1fd4625ec6569` (merge [PR #110](https://github.com/nguyentronglinh045/pos-cafe/pull/110)). Yêu cầu: [CICD-11](../../../openspec/changes/setup-project-ci-cd/specs/project-pipeline/spec.md#cicd-11-lint-secret-scan--17122026). Nối tiếp [hồ sơ CI Mức 5](project-cicd-level5-2026-12-17.md).

## Đề bài

Ngày 17/12/2026 Linh gửi AI nhận xét chấm điểm tiêu chí TC2.4 Chất lượng mã: tuần nào cũng có commit (11/11), 82% thay đổi trên `main` đi qua PR, nhưng 0/86 PR có review trên GitHub, chưa có linter, chưa quét secret. Linh yêu cầu AI kiểm lại vì nhận xét ảnh hưởng tới điểm.

AI đối chiếu với repo và GitHub cùng ngày:

| Điểm | Kết quả AI đọc được |
| --- | --- |
| PR có review | 0/104 PR đã merge vào `main` (65) và `docs` (39) có review của người khác trên GitHub; không tính 1 PR vào `ai-log`. Branch rule của `main` yêu cầu 0 lượt duyệt. |
| Linter | `main@67da8ac` không có cấu hình hay lệnh lint. Kiểm tra kiểu của TypeScript không thay được linter. |
| Quét secret | CI không có bước quét secret. Secret scanning và push protection của GitHub đang tắt. |
| Trùng lặp mã | Script tạm của AI (không phải jscpd, không lưu cấu hình) ước khoảng 4,5% trên toàn repo và khoảng 1,3% trong `src`. Đây không phải số đo theo M08. |

AI đề xuất bốn mục: (1) thành viên khác review PR trên GitHub; (2) thêm linter và quét secret vào CI, sửa hết lỗi lint; (3) báo cáo trùng lặp bằng jscpd và gộp các script trùng; (4) bật secret scanning, push protection và thêm các check mới vào check bắt buộc của `main`.

<a id="dec-cq-01"></a>
## DEC-CQ-01 — Làm mục 2 và mục 4

- Trạng thái: đã chấp nhận.
- Ngày chốt: 17/12/2026.
- Người đề xuất / người chốt: AI đề xuất bốn mục; Linh trả lời làm mục 2 và mục 4, AI tự bật cài đặt nếu làm được, hoặc dùng trình duyệt.
- Phần chưa giao: mục 1 và mục 3. Mục 1 cần thành viên khác trong nhóm review.
- Phần AI chọn trong phạm vi đã chốt: ESLint với bộ quy tắc khuyến nghị của ESLint và typescript-eslint, cộng hai quy tắc hooks của React cho `src`; gitleaks với quy tắc mặc định; các quy tắc được nới; cách miễn trừ phát hiện không phải secret; danh sách check bắt buộc. AI bật cài đặt bằng API của GitHub, không dùng trình duyệt.
- Linh merge PR #110 cùng ngày. Hệ quả và giới hạn: xem [Giới hạn](#gioi-han).

## Thay đổi trên `main`

| PR | Merge | Nội dung |
| --- | --- | --- |
| [#110](https://github.com/nguyentronglinh045/pos-cafe/pull/110) | `cf03111` | `eslint.config.js`, lệnh `npm run lint`, workflow `Code quality` với job `Lint`. Job `Secret scan` trong workflow `Security scan`, `.gitleaks.toml`, `.gitleaksignore`. Sửa 83 file mã, test và script: 82 file sửa lỗi lint; file còn lại là `scripts/permission-ci1-intake.test.mjs`, nơi số gói tarball đếm trong `package-lock.json` đổi từ 377 thành 477 do thêm devDependencies, không phải sửa lỗi lint. Cập nhật hash ghim trong `ci/release-policy.json` và `ci/backend-only-tests.json`; thêm đoạn mô tả vào `README.md`. |

Phiên bản: ESLint 10.17.0, @eslint/js 10.0.1, typescript-eslint 8.76.0, eslint-plugin-react-hooks 7.1.1, globals 17.15.0. gitleaks 8.30.1 không nằm trong `package.json`; job tải bản phát hành chính thức và kiểm SHA-256 ghim trong workflow trước khi chạy.

## Cài đặt GitHub

AI bật qua API ngày 17/12/2026, trước khi PR #110 merge (thứ tự theo phiên làm việc của AI; API chỉ cho xem trạng thái hiện tại):

- Secret scanning: bật. Push protection: bật.
- Check bắt buộc của `main`: trước đó chỉ có `Build, unit, tooling and mock UI`. Thêm `Lint`, `Secret scan`, `CodeQL (javascript-typescript)`, `CodeQL (actions)` và `Dependency advisories`. Giữ nguyên yêu cầu nhánh phải cập nhật theo `main` trước khi merge, áp dụng cả với admin. Số lượt duyệt bắt buộc vẫn là 0. `Container image` không bắt buộc.
- Dependabot alerts vẫn tắt; mục 4 không gồm việc này.

<a id="bang-chung"></a>
## Biên bản kiểm chứng

### Lint

- Lượt chạy đầu sau khi thêm cấu hình, trên máy Windows của AI: 466 lỗi trong 984 file được kiểm. Phần lớn là import, biến và kiểu không dùng, escape thừa. Một phần được giải quyết bằng các quy tắc nới ghi ở [Giới hạn](#gioi-han), phần còn lại sửa trong code.
- Sau khi sửa: `npx eslint .` báo 0 lỗi; `npx tsc -b` đạt.
- CI: `Code quality` lượt [50040157342](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50040157342) trên PR (head `5358dcf`) và lượt [50043533783](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50043533783) trên `main@cf03111` đều đạt. Chưa có lượt CI nào đỏ vì lint; trường hợp có lỗi mới chỉ được thấy trên máy.

### Quét secret

| Lượt | Nguồn | Kết quả |
| --- | --- | --- |
| [50039578543](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50039578543) | PR, head `71dac33`, chưa có `.gitleaksignore` | 727 commit, 44 phát hiện, job đỏ |
| [50040157456](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50040157456) | PR, head `5358dcf` | 728 commit, không có phát hiện |
| [50043533759](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50043533759) | push `main@cf03111` | 728 commit, không có phát hiện |

AI đọc vị trí của 44 phát hiện ở lượt đầu và xếp tất cả vào nhóm không phải secret. 44 phát hiện ứng với 43 dấu vân tay khác nhau, ghi vào `.gitleaksignore` theo nhóm:

| Nhóm | Số dấu vân tay |
| --- | --- |
| SHA-256 của file migration có tên dạng `*_key.sql` | 10 |
| UUID của ảnh món trong menu | 10 |
| SHA của commit và cây Git trong manifest test | 5 |
| Khóa người thao tác (UUID) và khóa audit (base64 của danh sách UUID) trong bằng chứng | 4 |
| JWT tổng hợp có chữ ký là chữ "signature" | 2 |
| Chuỗi mồi do test cài vào để kiểm việc che giá trị | 2 |
| Câu mô tả một lệnh `expect` của Playwright | 2 |
| Tên đăng nhập và ID số công khai của tài khoản GitHub | 2 |
| Biểu thức tính trường SHA-256 | 2 |
| SHA của một commit Git | 1 |
| Bảng ký tự dùng để sinh Store Key | 1 |
| Store Key giả trong một unit test dùng trang giả lập | 1 |
| UUID người dùng của một tài khoản test dùng một lần | 1 |

Log và báo cáo SARIF chỉ chứa giá trị đã che. Push protection chưa được thử bằng một lần push thật.

### CI khác trên `main@cf03111`

- `POS light CI` lượt [50043533780](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50043533780) và `Container image` lượt [50043533817](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50043533817) đạt.
- Preview tự động lượt [50044987881](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50044987881) đạt, `healthCheck: PASS`; 9 phút 44 giây từ lúc merge (11:35:27 UTC) tới khi Preview xong (11:45:11 UTC).
- Bản demo công khai lượt [50045202503](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50045202503): bước `preflight` đạt. Bước này kiểm nguồn và các hash ghim trong `ci/release-policy.json`, trong đó có hash PR #110 cập nhật. Khi AI ghi hồ sơ, lượt này đang chờ Linh duyệt môi trường `production`.
- Test Node trong `scripts` trên máy Windows của AI: 40 ca hỏng, trùng danh sách khi chạy `main@67da8ac` trên cùng máy, trừ test đếm số gói tarball trong `package-lock.json` đã được cập nhật. Vitest không chạy được trên máy này vì Windows chặn file native của rolldown 1.5.1; unit test chỉ được kiểm trong `POS light CI`.

### Review

- PR #110 merge không có review của người khác trên GitHub, và không có subagent review code trước merge. Spec CICD-01 ghi chỉ merge sau CI đạt, review và `main` không lệch; Linh merge cùng ngày khi CI đạt, chưa có review.
- Review sau merge: xem [Review độc lập](#review).

<a id="ma-trung"></a>
## Đo mã trùng bằng jscpd — 17/12/2026

<a id="dec-cq-02"></a>
### DEC-CQ-02 — Chạy jscpd cho mục 3

- Trạng thái: đã chấp nhận.
- Ngày chốt: 17/12/2026.
- Diễn biến: Linh hỏi yêu cầu tỷ lệ mã trùng (Mức 4 ≤ 5%, Mức 5 ≤ 3%) là gì. AI giải thích cách đo và khuyến nghị đo mã sản phẩm (`src`, không tính test) như M08 ghi, kèm số toàn repo để đối chiếu. Linh trả lời "Chạy jscpd". Linh không chọn riêng phạm vi; phạm vi do AI đề xuất.
- Phần chưa làm: gộp các script trùng, nửa sau của mục 3.

### Code trên `main`

[PR #112](https://github.com/nguyentronglinh045/pos-cafe/pull/112), nhánh `chore/jscpd-duplication-20261217` tách từ `main@cf03111`, commit `9aeb72c`. Linh merge ngày 17/12/2026 thành `main@afec223`.

- `.jscpd.json`: đo `src`, bỏ `*.test.ts`, `*.test.tsx`, `*.spec.ts` và `src/test`; ngưỡng mặc định của jscpd là 50 token và 5 dòng.
- `scripts/jscpd-recount.mjs`: đọc báo cáo JSON của jscpd, đếm số dòng thật của các file đã quét và hợp các dòng ở cả hai phía của mỗi đoạn trùng. Phía sau có vị trí không hợp lệ được thay theo quy tắc nêu ở dưới.
- `README.md`: cách chạy `npx --yes jscpd@4.3.0 src`, rồi chạy script đếm lại. Hai lệnh không chạy trong CI.

jscpd không nằm trong `package.json`. AI dùng bản 4.3.0, viết bằng JavaScript, cài vào thư mục tạm (18 MB). AI không dùng bản 5.x vì bản này chạy bằng file native, có thể bị Windows chặn như rolldown.

### Kết quả

Nguồn `main@cf03111`, đo trên máy Windows của AI.

| Phạm vi | File | jscpd báo | Đếm lại cả hai phía |
| --- | --- | --- | --- |
| Mã sản phẩm: `src` trừ test (cấu hình `.jscpd.json`) | 263 | 1,15%: 46 đoạn trùng, 396 dòng | 2,59%: 751 / 28.980 dòng |
| `src` gồm test | 405 | 1,70%: 110 đoạn, 920 dòng | 3,62%: 1.724 / 47.641 dòng |
| Toàn repo, mọi file JS và TS được theo dõi | 964 | 4,29%: 427 đoạn, 5.449 dòng | 8,18%: 9.844 / 120.279 dòng |

Hai cách đếm khác nhau vì jscpd 4 chỉ tính một phía của mỗi đoạn trùng. jscpd còn tách file `.tsx` thành phần tsx và các phần javascript, css nhúng, rồi cộng số dòng theo từng phần, nên tổng số dòng bị đếm lặp. Cột bên phải tính mọi dòng ở cả hai phía trên số dòng thật, nên chặt hơn.

Cột bên phải phụ thuộc vị trí dòng jscpd báo. Phía đầu của mỗi đoạn trùng khớp nội dung file (subagent review kiểm). Phía sau đôi khi có vị trí không thể đúng: dòng cuối trước dòng đầu, hoặc vượt quá số dòng của file. Ví dụ một đoạn 8 dòng được báo là dòng 24–504 của `src/features/admin/menuEditorDraft.ts`, file chỉ có 169 dòng. Script thay các vị trí này bằng độ dài của phía đầu, tính từ dòng đầu được báo và cắt theo file: 2 phía ở mã sản phẩm, 6 ở `src` gồm test, 10 ở toàn repo. Vị trí hợp lệ được giữ, kể cả khi dài ngắn khác phía đầu, vì cùng một dãy token có thể nằm trên số dòng khác nhau. AI so nội dung các phía sau hợp lệ có độ dài khác phía đầu: ở phạm vi toàn repo, 86 trên 123 phía giống phía đầu trên 80% (Python `difflib.SequenceMatcher(autojunk=False).ratio()` trên chuỗi đã bỏ khoảng trắng); số còn lại thấp hơn vì jscpd so theo token, không theo ký tự, nên phép so này chỉ là kiểm thô. Số của mã sản phẩm ít bị ảnh hưởng: 2,55% nếu tin hoàn toàn vị trí jscpd, 2,59% với quy tắc trên.

Nơi trùng nhiều nhất:

- Mã sản phẩm: các drawer cài đặt dùng chung khuôn (`GeneralSettingsDrawer`, `PaymentSettingsDrawer`, `MenuEditorDrawer`, `FloorEditorDrawer`) và các repo giả lập luồng quyền (`src/adapters/mock/permissionAdminRepo.ts`).
- Toàn repo: các script worker của luồng quyền chép từ nhau. `scripts/permission-runtime-service-worker.mjs` và `scripts/permission-runtime-t04-worker.mjs` trùng 898 dòng; `scripts/permission-ci1-worker.mjs` và `scripts/permission-runtime-t04-worker.mjs` trùng 795 dòng (tổng dòng của các đoạn trùng theo jscpd).

Báo cáo lưu ở [code-quality-lint-secret-2026-12-17/jscpd-20261217](code-quality-lint-secret-2026-12-17/jscpd-20261217): bảng của jscpd (`*.md`) và kết quả đếm lại (`*-recount.json`) cho ba phạm vi.

<a id="dec-cq-03"></a>
### DEC-CQ-03 — Chỉ gộp hộp thoại "Bỏ thay đổi?", không gộp script worker

- Trạng thái: đã chấp nhận.
- Ngày chốt: 17/12/2026.
- Diễn biến: sau khi PR #112 merge, Linh hỏi AI đánh giá khả năng giảm mã trùng. AI xếp các cặp file trùng theo số dòng và ước tính mức giảm bằng cách bỏ từng nhóm đoạn trùng khỏi báo cáo rồi đếm lại. Ước tính: bỏ nhóm hộp thoại ở 4 drawer cài đặt thì mã sản phẩm còn khoảng 2,1% khi đếm cả hai phía; bỏ 10 cặp trùng nhiều nhất thì còn khoảng 1,2%; bỏ các cặp script của luồng quyền thì toàn repo còn khoảng 3,3%. AI khuyến nghị chỉ tách hộp thoại thành component chung, không gộp các cặp nhỏ (mỗi cặp khoảng 10 dòng) và không gộp script worker. Linh chọn "Tách hộp thoại chung".
- Lý do AI nêu cho việc không gộp script worker: hai worker có hash ghim trong `ci/release-policy.json`, `scripts/permission-ci1-worker.mjs` nằm trong bản kê nguồn của luồng quyền; các script chỉ chạy đầy đủ trong workflow backend chạy tay trên môi trường Linux nặng, một phần được unit test trong POS light CI; số toàn repo không phục vụ claim nào trong `report-source-map.md`.
- Phần chưa làm: các script worker vẫn trùng; toàn repo vẫn trên 5% khi đếm cả hai phía.

### Tách hộp thoại "Bỏ thay đổi?" (PR #114)

[PR #114](https://github.com/nguyentronglinh045/pos-cafe/pull/114), nhánh `refactor/discard-changes-dialog-20261217` tách từ `main@afec223`, commit `60e5765`. Linh merge ngày 17/12/2026 thành `main@86c9fd2`; cây mã của `main@86c9fd2` trùng với `60e5765`.

- `src/app/components/DiscardChangesDialog.tsx`: hộp thoại xác nhận khi đóng drawer quản trị còn thay đổi chưa lưu, nhận tiêu đề, câu thông báo và hai hàm xử lý.
- `GeneralSettingsDrawer`, `PaymentSettingsDrawer`, `MenuEditorDrawer`, `FloorEditorDrawer` dùng component này. Mỗi drawer giữ tiêu đề và câu thông báo cũ; giao diện, nhãn nút và hành vi giữ nguyên.
- `src/app/components/DiscardChangesDialog.test.tsx`: kiểm nội dung, hai nút và việc bấm lớp phủ.
- `EmployeesDrawer` và `DiscardDraftDialog` (màn POS) có hộp thoại tương tự nhưng khác giao diện và hành vi, không gộp.

Đo lại mã sản phẩm bằng `.jscpd.json` trên commit `60e5765`, cùng cây mã với `main@86c9fd2`:

| | `main@afec223` | `main@86c9fd2` |
| --- | --- | --- |
| jscpd báo | 1,15% (46 đoạn) | 0,90% (39 đoạn) |
| Đếm cả hai phía | 2,59% (751 / 28.980 dòng) | 2,24% (650 / 28.982 dòng) |

Kiểm tra trên máy của AI: `tsc -b` và `eslint .` đạt. Vitest không chạy được trên máy vì Windows Application Control chặn file native của rolldown; unit test và mock UI dựa vào CI của PR #114. Subagent review độc lập: [APPROVE](code-quality-lint-secret-2026-12-17/review-pr114.md), đã chạy lại jscpd và ra cùng số. Mọi check của PR #114 đạt trên `60e5765`, gồm POS light CI lượt 50064396411. Báo cáo sau khi tách: [product-86c9fd2.md](code-quality-lint-secret-2026-12-17/jscpd-20261217/product-86c9fd2.md) và [product-86c9fd2-recount.json](code-quality-lint-secret-2026-12-17/jscpd-20261217/product-86c9fd2-recount.json).

### Giới hạn của phép đo

- Rubric và M08 không nói đếm một phía hay cả hai phía; cũng không ghi công cụ. Người chấm chạy công cụ hoặc phạm vi khác có thể ra số khác.
- jscpd mặc định bỏ qua file trên 1.000 dòng hoặc trên 100 KB. Ở phạm vi toàn repo, 4 file lớn không có trong báo cáo: `scripts/permission-full-perm-plan.mjs` (275 KB), `scripts/project-ci-results.mjs`, `scripts/project-ci-results.test.mjs`, `tests/supabase/ownerPinOnboardingCloseout.spec.ts`; ngoài ra 16 file nhỏ (đều dưới 1,2 KB) cũng không có. Ở phạm vi mã sản phẩm chỉ thiếu 3 file dưới 100 byte.
- Trên Windows, jscpd 4.3.0 không tìm thấy file nào khi đọc đường dẫn từ file cấu hình, nên phải truyền `src` trên dòng lệnh. jscpd cũng so mẫu trong `.gitignore` với đường dẫn tuyệt đối, nên cấu hình tắt `gitignore`.
- Phép đo không chạy trong CI, nên tỷ lệ có thể tăng mà không có check nào báo.

<a id="tc24"></a>
## Đối chiếu TC2.4 và M08

Phân tích của AI; không phải đánh giá của giảng viên và không kết luận đã đạt mức nào. Mốc của tiêu chí lấy từ [bản rà rubric](thesis-rubric-gap-review-2026-10-04.md); M08 lấy từ [cam kết metric](../../cam-ket-san-pham-va-metric-pos-cafe.md).

| Tiêu chí | Trạng thái ngày 17/12/2026 |
| --- | --- |
| Linter, 0 lỗi lint | Có. 0 lỗi trên `main@cf03111`; lỗi lint chặn merge vào `main`. |
| Quét secret, 0 secret thực (M08) | Có, trên mỗi PR vào `main`, mỗi lần push `main` và hằng tuần (lịch hằng tuần chưa có lượt nào). Không còn phát hiện chưa xử lý trên 728 commit. Kết luận "0 secret thực" dựa trên việc AI phân loại 44 phát hiện ở lượt đầu. |
| 0 lỗi Blocker/Critical còn mở (M08) | Chưa đo. ESLint không phân lỗi theo mức Blocker/Critical; chưa chọn công cụ. Cập nhật 18/12/2026: đo bằng SonarQube, chưa đạt: 7 Blocker, 29 Critical trên `main@db7fcc3`. Cập nhật 28/12/2026: 0 Blocker, 29 Critical trên `main@778b123`. Cập nhật 30/12/2026: 0 Blocker, 19 Critical trên `main@9a3efee`, vẫn chưa đạt, xem [hồ sơ M08](sonarqube-m08-2026-12-18.md). |
| Tỷ lệ mã trùng ≤ 5% (M08); Mức 4 ≤ 5%, Mức 5 ≤ 3% | Mã sản phẩm trên `main@86c9fd2` (sau PR #114): 0,90% theo jscpd, 2,24% khi đếm cả hai phía, đều dưới 3%; trên `main@cf03111` là 1,15% và 2,59%. Toàn repo trên `main@cf03111`: 4,29% theo jscpd, 8,18% khi đếm cả hai phía; PR #114 không đụng script nên không đo lại toàn repo. Xem [Đo mã trùng](#ma-trung). |
| Build và kiểm tra kiểu (M08) | Đạt trong CI. |
| PR có review | Không đổi: PR #110 cũng không có review của người khác. Mục 1 do nhóm làm. |

<a id="gioi-han"></a>
## Giới hạn

- Quy tắc nới, lý do ghi trong `eslint.config.js`. Toàn cục: bỏ qua biến và tham số bắt đầu bằng `_`, lỗi bắt trong `catch` không dùng tới và biến bị bỏ khi tách phần còn lại của object (`ignoreRestSiblings`); cho phép `catch {}` rỗng; tắt `no-control-regex` vì các phép kiểm đầu vào cố ý từ chối ký tự điều khiển; tắt `preserve-caught-error` vì công cụ ném lại mã lỗi cố định để dữ liệu riêng không vào log. Theo nhóm file: cho phép `any` trong file test; với `src` chỉ bật hai quy tắc React hooks `rules-of-hooks` và `exhaustive-deps`.
- PR #110 thêm 11 chỗ tắt quy tắc theo dòng, mỗi chỗ có lý do sau `--`: 7 chỗ `react-hooks/exhaustive-deps` và 4 chỗ `no-unsafe-finally`; thêm một khối tắt `no-useless-assignment` trong một test cố ý bỏ tham chiếu để giải phóng bộ đệm lớn. Trên `main@cf03111` còn 4 chỗ tắt `react-hooks/exhaustive-deps` có từ trước PR #110 và chưa có lý do sau `--`: `src/app/InitialSeedLifecycle.tsx`, `src/app/drawers/admin/KitchenQueueDrawer.tsx`, `src/app/drawers/admin/OrderHistoryDrawer.tsx`, `src/app/screens/useOwnerCreateCloseout.ts`. ESLint báo lỗi chỗ tắt thừa nhưng không bắt buộc ghi lý do.
- `.gitleaksignore` miễn trừ theo dấu vân tay (commit, file, quy tắc, dòng), nên phát hiện mới, kể cả ở cùng file, vẫn làm job đỏ. Nếu một phát hiện bị phân loại sai thì secret đó bị bỏ qua. gitleaks chỉ dùng quy tắc mặc định, chưa có quy tắc riêng cho dự án.
- `Dependency advisories` nay là check bắt buộc: khi `npm audit` có cảnh báo mới vượt ngưỡng LV05, mọi merge vào `main` bị chặn tới khi nâng thư viện. CodeQL không đỏ theo số cảnh báo nên cảnh báo CodeQL mới không chặn merge.
- Một số file PR #110 sửa có hash ghim trong các bản kê nguồn đóng băng của luồng quyền (`tests/permissions/prep-perm-source-inventory.json`, `tests/permissions/prep-pin-source-inventory.json`, `tests/permissions/full-pin19-cases.json`, `tests/permissions/full-pin19-integrated.json`, `scripts/permission-full-perm-plan.mjs`). Có hash khớp `main@67da8ac` và không còn khớp sau PR #110, ví dụ `src/app/drawers/admin/EmployeesDrawer.tsx` và `src/adapters/mock/permissionRepos.ts`; có hash đã lệch từ trước, ví dụ `package.json` và `src/app/screens/PasscodeScreen.tsx`. PR không cập nhật các bản kê này. CI không đối chiếu các hash này với nguồn hiện tại; một số test trong CI chỉ đọc bản kê làm dữ liệu mẫu. Gate thủ công nào dùng các bản kê này cần lập lại bản kê trước khi chạy trên nguồn mới.
- Chưa giải thích code của PR #110 cho Linh; chưa có phản hồi.

## Việc còn mở

- Mục 1: Lâm và Ngọc review PR trên GitHub. Có bắt buộc một lượt duyệt cho `main` hay không là quyết định của Linh, chưa hỏi.
- Mục 3: đã đo bằng jscpd; cấu hình ở `main@afec223` (PR #112). PR #114 tách hộp thoại "Bỏ thay đổi?", đã merge thành `main@86c9fd2`. Không gộp script worker theo [DEC-CQ-03](#dec-cq-03).
- Chọn cách đo lỗi Blocker/Critical cho M08. Đã chọn SonarQube ngày 18/12/2026 ([DEC-DF-03](sonarqube-m08-2026-12-18.md#dec-df-03)).
- Thêm lý do sau `--` cho 4 chỗ tắt `react-hooks/exhaustive-deps` có từ trước PR #110 để đủ LQ02.

<a id="review"></a>
## Review độc lập và xử lý findings

Một subagent không tham gia tạo nội dung, chỉ đọc, kiểm cả đúng sai so với code và GitHub lẫn phạm vi claim. Subagent không review lại code của PR #110.

| Vòng | Candidate | Kết quả |
| --- | --- | --- |
| 1 | `0909012` | [CHANGES_REQUESTED](code-quality-lint-secret-2026-12-17/review-r1.md) |
| 2 | `bba0603` | [APPROVE](code-quality-lint-secret-2026-12-17/review-r2.md) |

| Finding | Loại | Nội dung | Xử lý |
| --- | --- | --- | --- |
| Q1 | chặn | Số chỗ tắt quy tắc chỉ đúng với phần PR #110 thêm; 4 chỗ cũ chưa có lý do nên LQ02 chưa đạt | Ghi rõ phần PR thêm và 4 chỗ cũ; LQ02, LQ-T02, truy vết ghi chưa đạt đủ; thêm việc còn mở |
| Q2 | không chặn | Câu "CI không dùng" bản kê | Sửa: CI không đối chiếu hash |
| Q3 | không chặn | Mô tả sai test đếm tarball | Sửa |
| Q4 | không chặn | Phạm vi đếm 0/104 | Ghi rõ không tính 1 PR vào `ai-log` |
| Q5 | không chặn | CICD-01 chỉ nêu một check | CICD-11 ghi LQ05 bổ sung CICD-01; không sửa `README.md` và `AGENTS.md` của nhánh docs |
| Q6 | không chặn | Gộp nhóm quy tắc nới | Tách toàn cục và theo nhóm file, thêm `ignoreRestSiblings` |
| Q7 | không chặn | Merge chưa review lệch CICD-01 | Ghi dữ kiện ở mục Review |
| Q8 | không chặn | Thứ tự bật cài đặt | Ghi nguồn là phiên làm việc của AI |
| R1 | không chặn (vòng 2) | Câu về 83 file vênh nhau | Ghi 82 file sửa lỗi lint và 1 file cập nhật số tarball |
| R2 | không chặn (vòng 2) | Claim chưa chặn ý mọi chỗ tắt đều có lý do | Thêm vào danh sách "Không viết" |

R1 và R2 sửa câu chữ sau vòng 2, chưa được review lại.

### Đo mã trùng (PR #112 và phần docs này)

| Vòng | Candidate | Kết quả |
| --- | --- | --- |
| 3 | code `091550f`, docs `eb5e77b` | [CHANGES_REQUESTED](code-quality-lint-secret-2026-12-17/review-r3.md) |
| 4 | code `9aeb72c`, docs `28d81ff` | [APPROVE](code-quality-lint-secret-2026-12-17/review-r4.md) |
| 5 | code `60e5765` (PR #114), docs `ccafcd3` | APPROVE, hai ý không chặn V1, V2 bên dưới |
| 6 | docs `0d425d9` (`main@86c9fd2`) | APPROVE, một ý không chặn W1 bên dưới |

| Finding | Loại | Nội dung | Xử lý |
| --- | --- | --- | --- |
| S1 | chặn | Script tin vị trí phía sau sai của jscpd; số đếm cả hai phía bị thổi phồng | Script thay vị trí không hợp lệ và liệt kê chúng (commit `9aeb72c`); sửa số ở bảng, TC2.4, `report-source-map.md`; LQ-T06 thêm kiểm vị trí |
| S2 | không chặn | Chưa nêu giới hạn của cột đếm cả hai phía | Thêm đoạn giải thích và quy tắc |
| S3 | không chặn | Dẫn tới PR chưa merge | Sau khi PR #112 merge, đổi dẫn chiếu sang `main@afec223` |
| S4 | không chặn | Thư mục chạy, dòng cuối không có ký tự xuống dòng | Ghi trong chú thích của script; cộng 1 dòng khi cần |
| S5 | không chặn | CI của PR #112 chưa xong | Chờ check bắt buộc đạt |
| T1 | không chặn (vòng 4) | Con số 71/123 phụ thuộc cách so chưa nêu | Ghi cách so, dùng `autojunk=False`: 86/123 |
| T2 | không chặn (vòng 4) | `review-r3.md` ghi "dưới 1.105 byte" | Sửa thành "không quá" |
| T3 | không chặn (vòng 4) | Trường `used` trong output của script chưa cắt theo file | Chưa sửa; số đếm không bị ảnh hưởng |
| T4 | không chặn (vòng 4) | Khoảng trắng thừa | Đã xóa |
| T5 | không chặn (vòng 4) | CI của PR #112 và S3 | Như S3, S5 |

T1, T2, T4 sửa sau vòng 4, chưa được review lại.

Vòng 5 kiểm lại số trước và sau PR #114, các ước tính trong DEC-CQ-03 và hash ghim của script worker; code của PR #114 do một subagent khác review ([APPROVE](code-quality-lint-secret-2026-12-17/review-pr114.md)).

| Finding | Loại | Nội dung | Xử lý |
| --- | --- | --- | --- |
| V1 | không chặn | Câu "script chỉ chạy trong workflow backend chạy tay" chưa đúng: một phần được unit test trong POS light CI | Sửa câu trong DEC-CQ-03 |
| V2 | không chặn | PR #114 chưa merge, CI bắt buộc chưa xong | Sau khi PR #114 merge: dẫn `main@86c9fd2`, đánh dấu task xong, thay điều kiện chặn trong `report-source-map.md` bằng số trên `main@86c9fd2` |

V1 sửa sau vòng 5, chưa được review lại.

Vòng 6 kiểm commit merge của PR #114, cây mã `main@86c9fd2` trùng `60e5765`, báo cáo mới và câu V1 đã sửa.

| Finding | Loại | Nội dung | Xử lý |
| --- | --- | --- | --- |
| W1 | không chặn | Cột token của `product-86c9fd2.md` lệch nhẹ so với lượt chạy lại trên mã LF (tổng 482.769 so với 482.802), có vẻ do báo cáo sinh trên checkout Windows dùng CRLF; số file, dòng, đoạn trùng và tỷ lệ khớp | Không sửa; hồ sơ không dùng số token |
