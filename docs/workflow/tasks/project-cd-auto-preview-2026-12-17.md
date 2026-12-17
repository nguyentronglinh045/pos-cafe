# Chuyển giao liên tục tới Preview — 16–17/12/2026

Nguồn code: nhánh `main`, commit `cc334944a3ae274434ed15439ccfea22df8abc32` (merge PR [#93](https://github.com/nguyentronglinh045/pos-cafe/pull/93)), CI push [49944485413](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49944485413). Yêu cầu: [CICD-09](../../../openspec/changes/setup-project-ci-cd/specs/project-pipeline/spec.md#cicd-09-auto-preview--17122026). Báo cáo review: [R-EVID](project-cd-auto-preview-2026-12-17/review-r1-evid.md), [R-SCOPE](project-cd-auto-preview-2026-12-17/review-r1-scope.md).

## Đề bài

Ngày 16/12/2026 Linh nêu: CI đạt ở lượt đầu khoảng 86%, đã có 10 lần phát hành và 19 bản Preview, nhưng triển khai vẫn kích hoạt thủ công và có bước duyệt nên có thể bị xếp vào mức "triển khai còn thủ công" (Mức 3) của tiêu chí CI/CD trong rubric; Linh hỏi có chuyển sang tự động hơn được không. Các con số này do Linh nêu.

<a id="dec-cd-auto-01"></a>
## DEC-CD-AUTO-01 — Chuyển giao liên tục tới Preview

- Trạng thái: đã chấp nhận. Điều kiện full acceptance và hai review của FP01 không còn áp cho Preview tự động: ngày 17/12/2026 Linh trả lời Q-CD-AUTO-01 bằng lựa chọn "Bỏ cho Preview", xem [Q-CD-AUTO-01](#q-cd-auto-01). Lượt Preview chạy tay (dispatch cho rotation hoặc dự phòng) không thuộc câu trả lời này; phần đó Linh chốt riêng cùng ngày ở [Q-CD-AUTO-02](project-cicd-level5-2026-12-17.md#q-cd-auto-02).
- Ngày đề xuất/chốt: 16/12/2026; phần FP01 cho Preview tự động chốt 17/12/2026.
- Người đề xuất / người chốt: AI đề xuất hai phương án; Linh chốt bằng câu trả lời "Phương án A".
- Phương án đã cân nhắc:
  - **A, Continuous Delivery:** Preview tự chạy sau mỗi lượt CI push thành công trên `main`, không cần duyệt; bản demo công khai tự khởi động nhưng giữ một bước duyệt môi trường `production`.
  - **B, Continuous Deployment:** như A và bỏ cả bước duyệt `production`, nên commit xanh tự lên domain công khai.
- Chọn: A. Linh không nêu lý do chọn A thay B; không điền lý do bằng suy đoán.
- Việc Linh làm và chốt thêm: Linh tự gỡ người duyệt của môi trường GitHub `Preview` (AI kiểm qua GitHub API ngày 16/12/2026: không có required reviewer hay wait timer, admin bypass tắt, chỉ nhánh `main`; `production` giữ người duyệt `nguyentronglinh045`). Sau khi AI đối chiếu rubric, Linh nói "Thêm health check". Linh merge PR #93 lúc 00:46:25 UTC ngày 17/12/2026.
- Phần AI thiết kế trong phạm vi phương án A: điều kiện kích hoạt, cách hủy lượt cũ, chế độ dữ liệu của lượt tự động, cách kiểm HTTP (bundle chứa 7 ký tự đầu SHA và URL staging, 3 lần cách 5 giây, secret bypass) và nội dung AP01–AP05. Linh duyệt ở mức phương án và merge PR #93, không duyệt từng dòng yêu cầu.
- Hệ quả và giới hạn chấp nhận: Preview không còn người duyệt; production vẫn cần Linh duyệt; các giới hạn ở mục [Giới hạn](#gioi-han).
- Thay thế: yêu cầu Preview chỉ chạy tay và owner review trong CICD-05-PREVIEW, CICD-05 và FP01, "chỉ manual" của CICD-05 cho bước khởi động public demo, điều kiện full acceptance và hai review của FP01 cho Preview tự động (theo Q-CD-AUTO-01, Linh chốt 17/12/2026; lượt Preview chạy tay chốt riêng ở [Q-CD-AUTO-02](project-cicd-level5-2026-12-17.md#q-cd-auto-02)), phần HTTP smoke của FP08, và phạm vi "chưa approval" của CICD-06; chi tiết ở [CICD-09](../../../openspec/changes/setup-project-ci-cd/specs/project-pipeline/spec.md#cicd-09-auto-preview--17122026).

<a id="q-cd-auto-01"></a>
## Q-CD-AUTO-01 — Điều kiện full acceptance trước Preview (Linh đã chốt 17/12/2026)

- Tình huống cụ thể: từ `main@cc33494`, mỗi lượt CI push thành công của commit đầu `main` tạo một Preview theo cấu hình hiện tại của project (`supabase` ở lượt 49947451170), tức một functional deployment nối DB staging. URL Preview hiện mở được không cần đăng nhập.
- Đã biết / chưa rõ: FP01 và quyết định ngày 23/10/2026 "Đủ toàn bộ gate rồi mới đưa web lên, dù qua đêm" yêu cầu full acceptance hiện hành và hai review độc lập trước khi tạo web deployment. Luồng tự động chỉ cần CI push thành công cùng các phép kiểm nguồn, file đã ghim, môi trường và cấu hình; nó không kiểm điều kiện full acceptance. README vận hành trên `main` cũng đã bỏ câu tương ứng trong PR #93 (AI viết, Linh merge). Việc bỏ điều kiện này cho Preview là hệ quả AI suy ra từ phương án A; tại lúc hỏi, Linh chưa xác nhận riêng. Trang này không xác minh các bản Preview chạy tay trước đó có đáp ứng điều kiện này hay không.
- Phương án A, bỏ điều kiện cho Preview: giữ luồng tự động của DEC-CD-AUTO-01; domain chính vẫn qua bước Linh duyệt `production`. Đổi lại bản Preview vừa qua CI, chưa qua full acceptance, chạy trên DB staging tại một URL ai có link cũng mở được.
- Phương án B, giữ điều kiện: Preview quay về chạy tay sau khi đủ gate; mất phần tự động vừa làm, và tiêu chí triển khai tự động của rubric không còn cơ chế đáp ứng.
- Khuyến nghị của AI: phương án A, vì Preview không phải domain chính, bước duyệt `production` vẫn giữ, và đây là mục đích của DEC-CD-AUTO-01. Đây là khuyến nghị, không phải lựa chọn của Linh.
- Tác động: FP01 trong spec, tiền đề của FP-T08 trong testplan, dòng FP01 trong traceability.
- Phần phải chờ / phần độc lập: trước khi Linh trả lời, mâu thuẫn giữa FP01 và luồng tự động được ghi là còn mở, và luồng tự động vẫn chạy trên `main` vì AI không tắt nó khi chưa có yêu cầu. Câu trả lời đã đóng mâu thuẫn này cho Preview tự động.
- Trả lời và nguồn/ngày: AI hỏi Linh ngày 17/12/2026 với hai lựa chọn "Bỏ cho Preview" và "Giữ điều kiện" (giữ thì quay về Preview chạy tay). Cùng ngày Linh chọn **"Bỏ cho Preview"**. Hệ quả: Preview tự động không cần full acceptance và hai review độc lập trước khi triển khai. Câu hỏi và lựa chọn chỉ nói về Preview tự động; mệnh đề FP01 với lượt Preview chạy tay (dispatch cho rotation hoặc dự phòng) và web deployment khác, gồm public demo, không bị câu trả lời này thay đổi, và domain chính vẫn qua bước Linh duyệt `production`. Kiểm browser chức năng trên Preview (FP-T08) vẫn là nghĩa vụ mở; application smoke vẫn NOT_RUN.
- Quyết định liên quan: DEC-CD-AUTO-01.

## Luồng hiện hành

1. Merge hoặc push vào `main` chạy `POS light CI` trên sự kiện push.
2. Khi lượt push đó thành công và commit vẫn là đầu `main`, workflow `Frontend Preview` tự chạy (`workflow_run`). Commit đã bị commit mới vượt trước khi CI xong thì không có Preview. Lượt lấy SHA và lượt CI từ sự kiện, rồi kiểm nguồn, lượt CI, file đã ghim, hai môi trường GitHub và cấu hình project Vercel như khi chạy tay. Chế độ `mock` hoặc `supabase` theo cấu hình hiện có của project; cờ rotation làm lượt tự động dừng ở `CONFIG`. Lượt tự động mới hủy lượt tự động cũ đang chạy; lượt chạy tay nằm ở nhóm riêng nên không bị lượt tự động hủy.
3. Sau khi deployment READY và kiểm lại routing, bảo vệ, cấu hình, chặng `HEALTH` tải trang của deployment mới, tìm bundle `/assets/index-*.js` và yêu cầu bundle chứa 7 ký tự đầu SHA nguồn, thêm URL staging khi ở `supabase`. SPA rewrite trả 200 cho mọi đường dẫn, nên mã 200 một mình không đủ. Thử tối đa 3 lần, cách nhau 5 giây; lỗi báo `FRONTEND_PREVIEW_HEALTH`, hoặc `FRONTEND_PREVIEW_TIMEOUT` khi hết thời gian. Nếu Preview bật bảo vệ mà không có đúng một secret bypass, lượt báo `HEALTH` ngay, không thử lại.
4. Khi Preview tự động thành công, workflow `Frontend public demo` tự khởi động, đọc lại lượt Preview đó, tìm lượt CI push thành công của cùng SHA và kiểm như khi chạy tay. Job `approval` dừng ở môi trường `production` chờ Linh duyệt. Lượt tự động mới hủy mọi lượt đang chạy trong nhóm của workflow này, kể cả lượt đã duyệt đang publish và lượt chạy tay.

Phương án A dựa vào việc môi trường `Preview` không có người duyệt. Guard vẫn chấp nhận đúng owner làm người duyệt, nhưng khi đó lượt tự động sẽ chờ duyệt. Vercel vẫn không tự triển khai theo Git.

## Thay đổi trên `main`

PR #93 từ nhánh `ci/auto-deploy-20261216` gồm hai commit: `79542b3` (trigger tự động) và `e55a264` (kiểm tra HTTP). File thay đổi: [frontend-preview.yml](https://github.com/nguyentronglinh045/pos-cafe/blob/cc334944a3ae274434ed15439ccfea22df8abc32/.github/workflows/frontend-preview.yml), [frontend-release.yml](https://github.com/nguyentronglinh045/pos-cafe/blob/cc334944a3ae274434ed15439ccfea22df8abc32/.github/workflows/frontend-release.yml), [project-preview.mjs](https://github.com/nguyentronglinh045/pos-cafe/blob/cc334944a3ae274434ed15439ccfea22df8abc32/scripts/project-preview.mjs), [project-release.mjs](https://github.com/nguyentronglinh045/pos-cafe/blob/cc334944a3ae274434ed15439ccfea22df8abc32/scripts/project-release.mjs), [project-public-demo.mjs](https://github.com/nguyentronglinh045/pos-cafe/blob/cc334944a3ae274434ed15439ccfea22df8abc32/scripts/project-public-demo.mjs), [project-preview.README.md](https://github.com/nguyentronglinh045/pos-cafe/blob/cc334944a3ae274434ed15439ccfea22df8abc32/scripts/project-preview.README.md), [project-preview.test.mjs](https://github.com/nguyentronglinh045/pos-cafe/blob/cc334944a3ae274434ed15439ccfea22df8abc32/scripts/project-preview.test.mjs) và `ci/release-policy.json`. Policy ghim lại hash của 6 file đầu; file test không nằm trong danh sách ghim. Hướng dẫn vận hành nằm ở README trên `main`.

<a id="bang-chung"></a>
## Biên bản kiểm chứng

- Code: `main@cc334944a3ae274434ed15439ccfea22df8abc32`; các file `scripts`, `ci`, `.github` giống hệt `e55a264` (R-EVID kiểm).
- Môi trường: GitHub-hosted runner của repo; Vercel project Preview của dự án; test cục bộ trên Windows, Node 24.16.0.

| TC | Phép kiểm | Thời điểm | Kết quả |
| --- | --- | --- | --- |
| AP-T01..T05 (Node) | `node --test scripts/project-preview.test.mjs scripts/permission-full-target-policy.test.mjs` | 16/12/2026 trên `e55a264` (tác giả); 17/12/2026 trên bản `git archive` của `cc33494` (R-EVID) | 43/43 đạt cả hai lần. Thử bỏ từng phép kiểm của `HEALTH` (SHA, URL staging, nội dung HTML, bypass, thử lại): mỗi lần có test lỗi, tác giả và R-EVID đều kiểm. |
| CI của PR | push [49842734329](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49842734329), pull_request [49842743840](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49842743840) trên `e55a264`, nhánh `ci/auto-deploy-20261216` | 16/12/2026 | Thành công. |
| Điều kiện kiểm HTTP | Preview chạy tay [49748464984](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49748464984) trên `main@a7844fe`, CI push [49715379516](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49715379516) | AI kiểm ngày 16/12/2026, R-EVID kiểm lại ngày 17/12/2026 | URL trả 200 không cần đăng nhập; bundle chứa SHA ngắn và URL staging; đường dẫn asset không tồn tại cũng trả 200. |
| AP-T06 CI push đầu tiên sau merge | [49944485413](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49944485413), `cc33494` | 00:46:28–01:05:33 UTC, 17/12/2026 | Thành công. |
| AP-T06 Preview tự động đầu tiên | [49947451170](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49947451170), sự kiện `workflow_run` | 01:05:35–01:06:45 UTC | Thành công; log có đủ 13 chặng từ `SOURCE` tới `HEALTH` và `COMPLETE`. Biên nhận: `status: READY`, `dataMode: supabase`, `authReadiness` và `permissionContractReadiness` PASS, `healthCheck: PASS`, `httpStatus: 200`, routing production và bảo vệ không đổi, `applicationSmoke: NOT_RUN`. |
| Kiểm lại ngoài workflow | AI tải URL Preview của lượt trên bằng `curl`; R-EVID kiểm lại | 17/12/2026 | Bundle trả 200 và chứa `cc33494`. |
| AP-T07 public demo tự khởi động | [49947633352](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49947633352), `cc33494` | `preflight` 01:06:50–01:07:18 UTC | `preflight` thành công; job `approval` chờ môi trường `Production`, người duyệt `nguyentronglinh045`. Trang này không ghi kết quả publish. |

- Thời gian từ lúc merge PR #93 (00:46:25 UTC, sự kiện push khởi động chuỗi) tới khi Preview tự động xong (01:06:45 UTC): khoảng 20 phút 20 giây, gồm CI 19 phút 05 giây và Preview khoảng 70 giây.
- Điều kiện kích hoạt, hủy lượt cũ và nhóm concurrency trong hai workflow không có test Node; chúng được kiểm bằng đọc YAML (tác giả và R-EVID). Lượt chạy thật ở trên chỉ chứng minh phần kích hoạt; việc hủy lượt cũ chưa được quan sát trên lượt thật.
- Kiểm nghiệp vụ trên URL Preview: chưa chạy.

### Giải thích code và review code

- Cổng review cho code PR #93: chưa có subagent review độc lập cho code; CI của PR thành công và Linh merge.
- Lượt giải thích code cho Linh: chưa thực hiện; phản hồi: chưa có.

### Kết luận đúng phạm vi

- Hiện thực: luồng tự động có trên `main@cc33494`.
- Kiểm chứng kỹ thuật: test Node đạt; lượt tự động đầu tiên chạy đúng tới Preview READY có kiểm HTTP và public demo chờ duyệt.
- Nghiệm thu của chủ dự án: chưa yêu cầu. Việc merge PR #93 không phải biên bản nghiệm thu.
- Phát hành: Preview tự động đã tạo cho `cc33494`; public demo `cc33494` chờ duyệt, chưa ghi kết quả.
- Docs đã cập nhật: hồ sơ này, CICD-09 và proposal, design, tasks, testplan, traceability của change `setup-project-ci-cd`, [chỉ mục quyết định](../decisions.md), [tech-stack mục 13](../../tech-stack.md#13-deployment--runtime-mode), [report-source-map](../../report-source-map.md), dòng E-CICD trong [testing](../../testing.md#bản-đồ-bằng-chứng).

## Đối chiếu tiêu chí CI/CD của rubric

Phần này là phân tích của AI theo tiêu chí TC2.6 trong bản rubric của môn mà AI đọc ngày 16/12/2026; không phải đánh giá của giảng viên và không kết luận đã đạt mức nào.

- Yêu cầu Mức 4: pipeline từ 4 chặng trở lên gồm build, kiểm thử và triển khai tự động tới ít nhất một môi trường; tỷ lệ build đạt từ 80%; ít nhất 5 lần triển khai tự động; từ commit tới staging không quá 30 phút; có kiểm tra sau triển khai.
- Cơ chế đã có từ `cc33494`: CI có build và kiểm thử, triển khai tự động tới Preview, kiểm tra HTTP sau triển khai.
- Chỉ số chưa đạt hoặc chưa bảo đảm ở mốc `cc33494`; số mới hơn ở [hồ sơ Mức 5](project-cicd-level5-2026-12-17.md#rubric):
  - Số bản Preview tự động thành công ở mốc này: 1 trên mức 5 cần có; tới `58fa70a` là 8. Các bản Preview chạy tay trước đó không tính.
  - Thời gian: lượt đầu tiên mất khoảng 20 phút 20 giây. Trong 40 lượt CI push trên `main` từ 10/11 tới 16/12/2026, lần chạy thành công mất 12–21 phút; 5 lượt chỉ đạt sau khi chạy lại, trong đó 2 lượt từ push tới lúc xanh mất khoảng 33 phút. Giới hạn 30 phút chưa được bảo đảm.
  - Tỷ lệ đạt: trong 40 lượt đó, 34 lượt đạt ở lần chạy đầu (85%) và 39 lượt đạt sau khi chạy lại. Số này tính theo lượt chạy, chưa tính theo định nghĩa M09 trong [cam kết metric](../../cam-ket-san-pham-va-metric-pos-cafe.md) (mỗi commit tính một lần), nên không dùng làm giá trị M09.
- Mức 5 cần thêm container, quét bảo mật, giám sát và cảnh báo, ít nhất 10 lần triển khai, không quá 15 phút và tỷ lệ đạt từ 90%. Ngày 17/12/2026 Linh chọn "Làm Mức 5" cho phần container, quét bảo mật, giám sát, thời gian và tỷ lệ đạt; xem [hồ sơ Mức 5](project-cicd-level5-2026-12-17.md).

<a id="gioi-han"></a>
## Giới hạn

- Merge vào `main` trong lúc một bản phát hành đã duyệt đang publish sẽ hủy bản đó giữa chừng. README trên `main` ghi tránh merge trong khoảng này.
- Khi đang bật cờ rotation, Preview tự động dừng ở `CONFIG`; chạy rotation bằng dispatch tay.
- Kiểm tra HTTP chỉ chứng minh deployment phục vụ bundle mang SHA ngắn (7 ký tự đầu) của nguồn. Nó không thay kiểm thử nghiệp vụ trên URL Preview; application smoke vẫn NOT_RUN.
- Nếu bật Vercel Authentication hoặc mật khẩu cho Preview, project cần đúng một secret "Protection Bypass for Automation"; chặn theo IP (Trusted IPs) không được hỗ trợ.
- Bước duyệt `production` vẫn là thao tác tay theo DEC-CD-AUTO-01.

## Việc còn mở

- Đã xong: Linh trả lời [Q-CD-AUTO-01](#q-cd-auto-01) ngày 17/12/2026.
- Đã đóng ngày 17/12/2026: PR #95 thêm lại câu điều kiện cho lượt `supabase_rotation` và Linh chọn "Chỉ rotation cần" ở [Q-CD-AUTO-02](project-cicd-level5-2026-12-17.md#q-cd-auto-02). Nội dung chỗ lệch lúc mở: README vận hành trên `main` (`scripts/project-preview.README.md`, PR #93, AI viết) đã bỏ câu chỉ chạy Preview sau khi đủ acceptance và review độc lập cho cả lượt chạy tay, trong khi câu trả lời của Linh chỉ nói về Preview tự động. Cần Linh quyết: áp câu trả lời cho cả lượt chạy tay, hoặc AI thêm lại câu đó cho lượt chạy tay ở một PR vào `main`.
- Các lượt sau `cc33494` ghi ở [hồ sơ Mức 5](project-cicd-level5-2026-12-17.md#bang-chung). Mốc 5 bản của Mức 4 đã có ngày 17/12/2026 (8 bản tính tới `58fa70a`); mốc 10 bản của Mức 5 theo dõi ở hồ sơ đó.
- Kế hoạch [G01–G10](../g01-g10-plan.md) không đổi trong lượt này: thay đổi không hoàn tất mục T nào (T16 cần gói phát hành và kiểm bản giao riêng).

## Review độc lập và xử lý findings

Vòng 1 trên candidate `6cd6644`: R-EVID (sự thật so với code và GitHub) và R-SCOPE (nhất quán, ranh giới claim, người quyết định) đều trả CHANGES_REQUESTED.

| Finding | Loại | Xử lý |
| --- | --- | --- |
| R-EVID B1, R-SCOPE-01 | chặn | CICD-09 liệt kê từng mệnh đề bị thay trong CICD-05-PREVIEW, CICD-05, FP01, FP08 và CICD-06, thêm dẫn ngược tại các mục đó; điều kiện full acceptance của FP01 tách thành Q-CD-AUTO-01 chờ Linh. Câu "giữ nguyên" đổi thành "không bị mục này thay đổi". |
| R-EVID B2, R-SCOPE-04 | chặn | Bỏ "mỗi commit"; claim ghi điều kiện commit vẫn là đầu `main`, lượt mới hủy lượt cũ và cờ rotation. |
| R-SCOPE-02 | chặn | Thêm AP-T01..T07 vào testplan, dòng AP01–AP05 vào traceability, mục thiết kế có ngày và mục tasks. Vòng 2 (V2-01): chỉ bước dispatch tay và người duyệt của FP-T08 và CD-02 không còn áp cho Preview; tiền đề full acceptance của FP-T08 chờ Q-CD-AUTO-01, bước kiểm browser functional vẫn mở. |
| R-SCOPE-03 | chặn | Proposal thêm mục có ngày ghi DEC-CD-AUTO-01 và đánh dấu câu "Preview có quy trình manual" đã bị thay. |
| R-SCOPE-05 | chặn | Tách cơ chế đã có và chỉ số chưa đạt; ghi "từ 4 chặng", 1/5 bản, giới hạn 30 phút chưa bảo đảm. |
| R-SCOPE-06, 07 | không chặn | DEC tách phần Linh chốt và phần AI thiết kế; ghi Linh không nêu lý do. |
| R-SCOPE-08 | không chặn | Phạm vi thay thế ghi giống nhau ở hồ sơ, chỉ mục quyết định và spec. |
| R-SCOPE-09, R-EVID N4 | không chặn | AP05 ghi rủi ro hủy cả lượt đã duyệt và lượt tay; AP01 ghi lượt tay không bị lượt tự động hủy. |
| R-SCOPE-10 | không chặn | AP02 và mục Luồng ghi phương án A dựa vào Preview không có người duyệt. |
| R-SCOPE-11, R-EVID N2 | không chặn | Ghi nguồn rubric và ngày đọc; số 34/40 lượt đầu và 39/40 sau chạy lại, khoảng thời gian và khác biệt với M09; đổi câu mức 5 và ghi việc còn mở là đề xuất của AI. |
| R-SCOPE-12 | không chặn | Thêm vào chỉ mục công việc; thêm mục kết luận, trạng thái giải thích code và review code. Không sửa kế hoạch G01–G10, lý do ghi ở Việc còn mở. |
| R-SCOPE-13, R-EVID N1, N5 | không chặn | Sửa số file ghim, nhãn "kiểm lại ngoài workflow", dùng "chuyển giao liên tục"; thêm SHA đầy đủ, nhánh PR, link CI của `a7844fe` và permalink file tại `cc33494`. Giữ `Production` khi chép tên môi trường từ GitHub. |
| R-EVID N3 | không chặn | AP04 và mục Luồng ghi mã `HEALTH` hoặc `TIMEOUT` và trường hợp bypass sai không thử lại. |
| R-EVID N6 | không chặn | Câu về Mức 3 đúng lời Linh trong yêu cầu ngày 16/12/2026; giữ nguyên. |
| R-EVID N7 | không chặn | Đã thêm dẫn ngược, xem dòng B1. |

Vòng 2 trên candidate `b5486b3`: R-SCOPE trả CHANGES_REQUESTED với 2 lỗi chặn, và xác nhận Q-CD-AUTO-01 được ghi trung thực là còn mở nên không chặn APPROVE trong phạm vi của mình ([báo cáo](project-cd-auto-preview-2026-12-17/review-r2-scope.md)).

| Finding | Loại | Xử lý |
| --- | --- | --- |
| V2-01 | chặn | Testplan chỉ ghi bước dispatch tay và người duyệt của FP-T08, CD-02 không còn áp cho Preview; tiền đề full acceptance chờ Q-CD-AUTO-01, kiểm browser functional vẫn mở. Sửa dòng R-SCOPE-02 ở bảng trên. |
| V2-02 | chặn | Bỏ đoạn lặp "Preview có quy trình manual;" ở dòng đầu proposal (lỗi script thay thế của AI). |
| N-a | không chặn | Dẫn ngược ở CICD-05, chỉ mục quyết định và mục Thay thế của DEC ghi thêm phần khởi động public demo. |
| N-b | không chặn | Chỉ mục quyết định tả phương án A theo câu chữ lúc đề xuất; điều kiện commit đầu `main` và hủy lượt cũ ghi là phần AI thêm khi hiện thực. |
| N-c | không chặn | Đếm lại: 5 lượt chỉ đạt sau khi chạy lại, 2 lượt từ push tới lúc xanh mất khoảng 33 phút. Lượt 48811398779 đã đạt ở lần đầu, lần chạy lại sau đó không tính. |
| N-d | không chặn | Q-CD-AUTO-01 viết theo mẫu câu hỏi: tình huống, phương án, khuyến nghị của AI, tác động, trạng thái trong lúc chờ. |
| N-e | không chặn | Giới hạn ghi "bundle mang SHA ngắn (7 ký tự đầu) của nguồn". |

R-EVID vòng 2 trên `b5486b3` trả CHANGES_REQUESTED với 3 lỗi chặn ([báo cáo](project-cd-auto-preview-2026-12-17/review-r2-evid.md)). Lỗi 2 (số lượt vượt 30 phút) và lỗi 3 (FP-T08) trùng N-c và V2-01 ở trên, đã sửa ở `73be881`.

| Finding | Loại | Xử lý |
| --- | --- | --- |
| R-EVID V2-1 | chặn | AP03 và AP-T03 tách hai trường hợp: cờ rotation và cấu hình thiếu dừng `CONFIG` trước POST; đổi chế độ trong lúc chạy bị phát hiện ở `RECHECK` sau POST, báo `CONFIG`, không `COMPLETE`. |
| R-EVID V2-2, V2-3 | chặn | Đã sửa ở `73be881` (N-c, V2-01). |
| Proposal lặp câu, ghi chú CICD-05 | không chặn | Đã sửa ở `73be881` (V2-02, N-a). |
| design "lượt tay không bị hủy" | không chặn | Đổi thành "không bị lượt tự động hủy". |
| Lượt thật chứng minh hủy lượt | không chặn | Hồ sơ và testplan ghi lượt thật chỉ chứng minh phần kích hoạt; hủy lượt cũ chưa quan sát. |
| Ghi chú `>` cuốn đoạn SHALL | không chặn | Thêm dòng trống sau mỗi ghi chú dẫn ngược trong spec. |

Vòng 3 trên candidate `4111344`: R-EVID và R-SCOPE đều trả **APPROVE**, không còn lỗi chặn ([R-EVID](project-cd-auto-preview-2026-12-17/review-r3-evid.md), [R-SCOPE](project-cd-auto-preview-2026-12-17/review-r3-scope.md)). R-SCOPE ghi rõ APPROVE không có nghĩa là duyệt việc bỏ điều kiện full acceptance cho Preview. Sau vòng 3, AI áp hai đề xuất không chặn chung của hai reviewer vào Q-CD-AUTO-01: chế độ Preview ghi theo cấu hình hiện tại, và trường trả lời nêu rõ chưa hỏi riêng việc giữ luồng tự động trong lúc chờ.

Sau vòng 3: Ngày 17/12/2026 Linh trả lời Q-CD-AUTO-01 bằng lựa chọn "Bỏ cho Preview". AI cập nhật DEC, Q-CD-AUTO-01, mệnh đề FP01 trong CICD-09, tiền đề FP-T08 trong testplan, ghi chú traceability, proposal, tasks, chỉ mục quyết định và chỉ mục công việc; hai reviewer kiểm lại phần đổi này.

Vòng 4 trên candidate `f964705` (ghi câu trả lời của Linh): R-EVID trả **APPROVE**, R-SCOPE trả **CHANGES_REQUESTED** với một lỗi chặn ([R-EVID](project-cd-auto-preview-2026-12-17/review-r4-evid.md), [R-SCOPE](project-cd-auto-preview-2026-12-17/review-r4-scope.md)).

| Finding | Mức | Xử lý |
|---|---|---|
| V4-01 | chặn | Câu hỏi nói về Preview tự động nhưng nhiều chỗ ghi "cho Preview" chung chung, phủ cả lượt chạy tay. Đổi thành "Preview tự động" ở DEC, Q, CICD-09, testplan, traceability, proposal và chỉ mục quyết định; ghi lượt Preview chạy tay vẫn theo FP01; ghi chỗ lệch với README vận hành trên `main` vào Việc còn mở. |
| N4-a, R-EVID | không chặn | Dòng "Đã biết / chưa rõ" ghi "tại lúc hỏi, Linh chưa xác nhận riêng". |
| N4-b | không chặn | Thêm ngày chốt phần FP01 vào DEC; sửa chữ hoa sau dấu hai chấm. |
| N4-c | không chặn | Thêm một câu cuối header đối chiếu 25/10/2026 của spec, dẫn tới CICD-09. |
| N4-d | không chặn | Claim trong `report-source-map.md` ghi Preview tự động không qua full acceptance. |

Vòng 5 trên candidate `94eef8d`: R-EVID và R-SCOPE đều trả **APPROVE**. R-EVID đối chiếu README vận hành giữa `2698a31` và `cc33494`, xác nhận câu về chỗ lệch là đúng. R-SCOPE xác nhận ba ghi chú dẫn ngược "một phần mục này được thay cho Preview" nên giữ, vì owner review, HTTP smoke của FP08 và phạm vi "chưa approval" được thay cho mọi lượt Preview. Sau vòng 5, AI áp ba đề xuất không chặn: N5-a (viết "yêu cầu Preview chỉ chạy tay" ở mục Thay thế để không lẫn với lượt chạy tay vẫn giữ), N5-b (lượt chạy tay "vẫn theo điều kiện full acceptance và hai review của FP01", vì owner gate đã được AP02 thay cho cả môi trường Preview) và đề xuất của R-EVID (claim trong `report-source-map.md` ghi thêm các phép kiểm nguồn và cấu hình).
