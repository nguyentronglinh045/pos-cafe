# CI song song, quét bảo mật, giám sát và container — 17/12/2026

Nguồn code: nhánh `main`, commit `3ff59a0dc59bec60a88aab3fede9a0b68ecb9e04`. Yêu cầu: [CICD-10](../../../openspec/changes/setup-project-ci-cd/specs/project-pipeline/spec.md#cicd-10-parallel-security-monitor-container--17122026). Nối tiếp [hồ sơ Preview tự động](project-cd-auto-preview-2026-12-17.md).

## Đề bài

Ngày 17/12/2026 Linh nêu muốn phần CI/CD lấy điểm cao nhất có thể. AI đối chiếu tiêu chí TC2.6 của rubric và liệt kê các phần còn thiếu so với Mức 5: CI song song dưới 15 phút, quét bảo mật, giám sát và cảnh báo, Docker, xử lý test hỏng không ổn định. Linh trả lời "Làm Mức 5".

<a id="dec-cicd-l5-01"></a>
## DEC-CICD-L5-01 — Bổ sung CI/CD theo tiêu chí Mức 5

- Trạng thái: đã chấp nhận.
- Ngày đề xuất/chốt: 17/12/2026.
- Người đề xuất / người chốt: AI đề xuất danh sách phần còn thiếu; Linh chốt bằng câu trả lời "Làm Mức 5".
- Phương án đã cân nhắc: làm danh sách này, hoặc dừng ở cơ chế Preview tự động của [DEC-CD-AUTO-01](project-cd-auto-preview-2026-12-17.md#dec-cd-auto-01).
- Phần AI thiết kế trong phạm vi đã chốt: cách chia làn, công cụ và ngưỡng quét, các phép kiểm và tần suất giám sát, nội dung image, các giới hạn thời gian mới. Linh merge từng PR, không duyệt từng dòng yêu cầu.
- Hệ quả và giới hạn chấp nhận: xem [Giới hạn](#gioi-han). Bước duyệt `production` không đổi.

<a id="q-cd-auto-02"></a>
## Q-CD-AUTO-02 — Điều kiện của lượt Preview chạy tay (Linh đã chốt 17/12/2026)

- Tình huống: README vận hành trên `main` (PR #95) ghi chỉ lượt `supabase_rotation` cần đủ nghiệm thu và review độc lập trước khi chạy. Docs (PR #94) ghi mọi lượt Preview chạy tay vẫn theo điều kiện full acceptance và hai review của FP01. Hai nơi lệch nhau; chỗ lệch bắt đầu từ PR #93, khi AI bỏ câu điều kiện khỏi README.
- Phương án A: chỉ lượt rotation cần. Lượt chạy tay loại `auto`, `mock` hoặc `supabase` qua cùng phép kiểm nguồn, CI, môi trường và cấu hình như lượt tự động.
- Phương án B: mọi lượt chạy tay đều cần; phải sửa lại README trên `main`.
- Khuyến nghị của AI: phương án A.
- Trả lời: ngày 17/12/2026 Linh chọn **"Chỉ rotation cần"**.
- Hệ quả: điều kiện full acceptance và hai review của FP01 không còn áp cho lượt Preview chạy tay loại thường. Lượt `supabase_rotation` vẫn cần nghiệm thu backend và review độc lập của đợt rotation đó trước khi chạy. Public demo không đổi.

## Thay đổi trên `main`

| PR | Merge | Nội dung |
| --- | --- | --- |
| [#100](https://github.com/nguyentronglinh045/pos-cafe/pull/100) | `ac466d4` | `ui-audit/watch.test.mjs`: thời gian tải trang 2 giây thành 8 giây, hai giới hạn bao ngoài 11 và 16 giây thành 18 và 24 giây; giữ nguyên các phép kiểm. |
| [#95](https://github.com/nguyentronglinh045/pos-cafe/pull/95) | `59aa2c1` | `POS light CI` chạy ba làn song song và một job gộp; câu điều kiện cho `supabase_rotation` trong README vận hành. |
| [#96](https://github.com/nguyentronglinh045/pos-cafe/pull/96) | `9ef887a` | Workflow `Security scan`; nâng các gói có cảnh báo trong `package-lock.json` (vite 8.4.4, ws 8.23.3, semver 7.8.6). |
| [#97](https://github.com/nguyentronglinh045/pos-cafe/pull/97) | `12ef1be` | Workflow `Demo monitor` và `scripts/project-monitor.mjs`. |
| [#99](https://github.com/nguyentronglinh045/pos-cafe/pull/99) | `ccf5394` | Giới hạn `ui-audit` 450 giây thành 600 giây; bản tóm tắt CI nêu vị trí khi `ui-tools` hoặc `ui-audit` hỏng. |
| [#98](https://github.com/nguyentronglinh045/pos-cafe/pull/98) | `3ff59a0` | `Dockerfile`, `container/nginx.conf` và workflow `Container image`. |

<a id="bang-chung"></a>
## Biên bản kiểm chứng

### CI ba làn và thời gian tới Preview

| Commit trên `main` | CI push | Preview tự động | Từ lúc merge tới khi Preview xong |
| --- | --- | --- | --- |
| `cc33494` (một làn, đối chiếu) | [49944485413](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49944485413) đạt | [49947451170](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49947451170) đạt | 20 phút 20 giây |
| `ac466d4` | [49965208516](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49965208516) bị hủy do merge #95 | không có | — |
| `59aa2c1` | [49967022628](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49967022628) đạt | [49968104340](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49968104340) đạt, `healthCheck: PASS` | 9 phút 15 giây |
| `9ef887a` | [49969254743](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49969254743) đỏ: `ui-audit` dừng ở 450,054 giây | không có | — |
| `12ef1be` | [49970595565](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49970595565) đạt | [49971669941](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49971669941) đỏ ở `RECHECK` vì #99 vào `main` trong lúc chạy | — |
| `ccf5394` | [49971729276](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49971729276) đạt | [49972879658](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49972879658) đạt | 9 phút 48 giây |
| `3ff59a0` | [49976230513](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49976230513) đạt | [49977367434](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49977367434) đạt, `healthCheck: PASS` | 9 phút 50 giây |

Hai lượt `ac466d4` và `12ef1be` là lần đầu quan sát việc hủy lượt cũ và việc `RECHECK` từ chối commit không còn là đầu `main` trên lượt thật.

### Test hỏng không ổn định

- `ui-tools`: cùng commit `bde4bb2`, lượt [49958537078](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49958537078) đạt và lượt [49958548205](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49958548205) hỏng. AI chạy lặp làn `ui` trên nhánh tạm: 5 trong 33 lượt hỏng, đều ở `ui-audit/watch.test.mjs` (lượt [49961195195](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49961195195) 3/14, lượt [49962331591](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49962331591) 2/19). Đo từng giai đoạn ở lượt thứ hai: test khởi động Vite với cache trống, phần tải trang của 17 lượt đạt mất 0,6–1,7 giây, hai lượt hỏng vượt giới hạn 2 giây. Sau khi nới lên 8 giây, lượt [49962829667](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49962829667) đạt 19/19.
- `ui-audit`: 12 lượt CI đạt trước đợt này mất 395–441 giây, sát giới hạn 450 giây; lượt của `9ef887a` đỏ đúng ở giới hạn. Từ `ccf5394` giới hạn là 600 giây.
- Hai lượt đỏ cũ ở `ui-audit` ([45945781701](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/45945781701), [45751813514](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/45751813514)) dừng ở khoảng giây 339, không phải do quá giờ. Nguyên nhân chưa rõ.

### Quét bảo mật, giám sát, container

- Quét bảo mật trên `3ff59a0`: lượt [49976230634](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49976230634) đạt, gồm CodeQL cho JavaScript/TypeScript và GitHub Actions, và `npm audit`. Còn 3 cảnh báo mức trung bình ở gói chỉ dùng khi phát triển (nhóm vitest), không bị ngưỡng hiện tại chặn.
- Giám sát: lượt chạy tay [49976344398](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49976344398) đạt và không mở issue. Test Node của `project-monitor` 7/7 đạt, gồm mở và đóng issue với API giả. Chưa quan sát lượt theo lịch và chưa thử mở issue thật.
- Container: lượt [49976230577](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49976230577) trên `3ff59a0` đạt: build image, chạy với root chỉ đọc và không có capability, kiểm trang chủ, bundle mang SHA ngắn, route SPA, `/api/` trả 404, asset thiếu trả 404 và user không phải root. Chưa chạy trên máy của nhóm.

### Giải thích code và review code

- Sáu PR được merge khi CI của PR đạt; lúc merge chưa có subagent review độc lập cho code. Kết quả review code sau merge ghi ở mục [Review độc lập](#review).
- Lượt giải thích code cho Linh: chưa thực hiện; phản hồi: chưa có.

### Kết luận đúng phạm vi

- Hiện thực: các phần trên có trên `main@3ff59a0`.
- Kiểm chứng kỹ thuật: như các bảng trên; lượt giám sát theo lịch và việc mở issue thật chưa được quan sát.
- Nghiệm thu của chủ dự án: chưa yêu cầu. Việc merge không phải biên bản nghiệm thu.

<a id="rubric"></a>
## Đối chiếu tiêu chí CI/CD của rubric

Phân tích của AI theo tiêu chí TC2.6 trong bản rubric AI đọc ngày 16/12/2026; không phải đánh giá của giảng viên và không kết luận đã đạt mức nào.

| Tiêu chí Mức 5 | Trạng thái ngày 17/12/2026 |
| --- | --- |
| Container | Có image được build và kiểm trong CI. Bản triển khai thật vẫn chạy trên Vercel, không dùng image này. |
| Quét bảo mật | Có, trên mỗi PR vào `main`, mỗi lần push `main` và hằng tuần. |
| Giám sát và cảnh báo | Có workflow theo lịch 30 phút; giới hạn kiểm chứng nêu ở trên. |
| Từ commit tới staging không quá 15 phút | Ba lượt sau khi chia làn mất 9 phút 15 giây, 9 phút 48 giây và 9 phút 50 giây, tính từ lúc merge vào `main`. |
| Ít nhất 10 lần triển khai tự động | Có 4 lượt thành công: `cc33494`, `59aa2c1`, `ccf5394`, `3ff59a0`. Còn thiếu 6. |
| Tỷ lệ đạt từ 90% | Chưa đạt. Trong 40 lượt CI push gần nhất trên `main` tính tới `3ff59a0`, 34 lượt đạt ở lần chạy đầu (85%), 5 lượt đỏ ở lần đầu và 1 lượt bị hủy. |

Tỷ lệ trên tính theo lượt chạy, không phải giá trị M09 trong [cam kết metric](../../cam-ket-san-pham-va-metric-pos-cafe.md).

<a id="gioi-han"></a>
## Giới hạn

- Branch rule của `main` chỉ bắt buộc check `Build, unit, tooling and mock UI`. `Security scan` và `Container image` đỏ không chặn merge và không chặn Preview.
- Merge tiếp khi lượt trước chưa xong làm lượt trước bị hủy hoặc bị `RECHECK` từ chối, nên commit đó không có Preview.
- Kết quả từng làn gắn với một lần chạy; khi chạy lại phải chọn "Re-run all jobs".
- Image là bản demo mock, không chứa cấu hình Supabase, không được đẩy lên registry và không dùng để triển khai. Chưa quét lỗ hổng của image nền.
- Giám sát chỉ kiểm bản demo công khai có phản hồi và cấu hình đúng dạng; không đăng nhập, không kiểm nghiệp vụ. GitHub có thể chạy lịch trễ và tạm dừng lịch sau 60 ngày repo không hoạt động.
- Dependabot alerts và secret scanning của GitHub đang tắt khi AI đọc qua API ngày 17/12/2026; chỉ chủ repo bật được.

## Việc còn mở

- Ghi thêm các lượt Preview tự động thành công tới khi đủ 10, mỗi lượt kèm thời gian.
- Quan sát một lượt giám sát theo lịch và một lần mở issue thật.
- Tìm nguyên nhân hai lượt đỏ cũ ở `ui-audit`; từ `ccf5394` bản tóm tắt CI nêu được cặp màn và giai đoạn hỏng.

<a id="review"></a>
## Review độc lập và xử lý findings

Chưa có kết quả.
