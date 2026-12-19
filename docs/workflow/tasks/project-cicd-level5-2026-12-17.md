# CI song song, quét bảo mật, giám sát và container — 17/12/2026

Nguồn code: nhánh `main`, commit `3ff59a0dc59bec60a88aab3fede9a0b68ecb9e04`. Yêu cầu: [CICD-10](../../../openspec/changes/setup-project-ci-cd/specs/project-pipeline/spec.md#cicd-10-parallel-security-monitor-container--17122026). Nối tiếp [hồ sơ Preview tự động](project-cd-auto-preview-2026-12-17.md).

## Đề bài

Ngày 17/12/2026 Linh nêu muốn phần CI/CD lấy điểm cao nhất có thể. AI đối chiếu tiêu chí TC2.6 của rubric và liệt kê các phần còn thiếu so với Mức 5: CI song song dưới 15 phút, quét bảo mật, giám sát và cảnh báo, Docker, xử lý test hỏng không ổn định. Linh trả lời "Làm Mức 5".

<a id="dec-cicd-l5-01"></a>
## DEC-CICD-L5-01 — Bổ sung CI/CD theo tiêu chí Mức 5

- Trạng thái: đã chấp nhận.
- Ngày đề xuất/chốt: 17/12/2026.
- Người đề xuất / người chốt: AI đề xuất danh sách phần còn thiếu; Linh chốt bằng câu trả lời "Làm Mức 5".
- Phương án đã cân nhắc: "Làm Mức 5", hoặc "Chỉ giữ Mức 4", tức dừng ở cơ chế Preview tự động của [DEC-CD-AUTO-01](project-cd-auto-preview-2026-12-17.md#dec-cd-auto-01).
- Phần AI thiết kế trong phạm vi đã chốt: cách chia làn, công cụ và ngưỡng quét, các phép kiểm và tần suất giám sát, nội dung image, các giới hạn thời gian mới. Linh merge từng PR, không duyệt từng dòng yêu cầu.
- Hệ quả và giới hạn chấp nhận: xem [Giới hạn](#gioi-han). Bước duyệt `production` không đổi.

<a id="q-cd-auto-02"></a>
## Q-CD-AUTO-02 — Điều kiện của lượt Preview chạy tay (Linh đã chốt 17/12/2026)

- Tình huống: README vận hành trên `main` (PR #95) ghi lượt `supabase_rotation` chỉ chạy sau nghiệm thu backend cần thiết và các review độc lập của đợt đó, không nêu điều kiện cho lượt khác. Docs (PR #94) ghi mọi lượt Preview chạy tay vẫn theo điều kiện full acceptance và hai review của FP01. Hai nơi lệch nhau; chỗ lệch bắt đầu từ PR #93, khi AI bỏ câu điều kiện khỏi README.
- Phương án A: chỉ lượt rotation cần. Lượt chạy tay loại `mock` hoặc `supabase` qua cùng phép kiểm nguồn, CI, môi trường và cấu hình như lượt tự động.
- Phương án B: mọi lượt chạy tay đều cần; phải sửa lại README trên `main`.
- Khuyến nghị của AI: phương án A.
- Câu hỏi gửi Linh: lượt Preview chạy tay loại thường có cần đủ nghiệm thu và hai review độc lập trước khi chạy không.
- Trả lời: ngày 17/12/2026 Linh chọn **"Chỉ rotation cần"**.
- Hệ quả: điều kiện full acceptance và hai review của FP01 không còn áp cho lượt Preview chạy tay loại thường. Lượt `supabase_rotation` vẫn cần đủ nghiệm thu và hai review độc lập của đợt rotation đó. Public demo không đổi.
- Diễn giải của AI, không nằm trong câu trả lời: phần nghiệm thu UI chỉ chạy được trên chính bản triển khai vừa tạo, nên trước khi chạy cần xong phần nghiệm thu backend và hai review; phần UI làm ngay sau đó trên bản triển khai. README trên `main` đang ghi theo thứ tự này nhưng không nêu con số hai review.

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
| `f655f5e` ([#102](https://github.com/nguyentronglinh045/pos-cafe/pull/102)) | [49996806247](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49996806247) đạt | [49998034502](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49998034502) đạt, `healthCheck: PASS` | 9 phút 13 giây |
| `901f392` ([#104](https://github.com/nguyentronglinh045/pos-cafe/pull/104)) | [49999170331](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49999170331) đạt | [50000386634](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50000386634) đạt, `healthCheck: PASS` | 9 phút 24 giây |
| `5ebde59` ([#105](https://github.com/nguyentronglinh045/pos-cafe/pull/105)) | [50002852341](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50002852341) đạt | [50004015205](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50004015205) đạt, `healthCheck: PASS` | 9 phút 10 giây |
| `58fa70a` ([#107](https://github.com/nguyentronglinh045/pos-cafe/pull/107)) | [50013562372](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50013562372) đạt | [50014853196](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50014853196) đạt, `healthCheck: PASS` | 9 phút 11 giây |
| `67da8ac` ([#108](https://github.com/nguyentronglinh045/pos-cafe/pull/108)) | [50017729195](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50017729195) đạt | [50019090788](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50019090788) đạt, `healthCheck: PASS` | 8 phút 51 giây |
| `cf03111` ([#110](https://github.com/nguyentronglinh045/pos-cafe/pull/110)) | [50043533780](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50043533780) đạt | [50044987881](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50044987881) đạt, `healthCheck: PASS` | 9 phút 44 giây |
| `afec223` ([#112](https://github.com/nguyentronglinh045/pos-cafe/pull/112)) | [50063154479](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50063154479) đạt | [50064714357](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50064714357) đạt, `healthCheck: PASS` | 9 phút 27 giây |
| `86c9fd2` ([#114](https://github.com/nguyentronglinh045/pos-cafe/pull/114)) | [50066174464](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50066174464) đạt | [50067845115](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50067845115) đạt, `healthCheck: PASS` | 9 phút 56 giây |
| `6be3cb3` ([#118](https://github.com/nguyentronglinh045/pos-cafe/pull/118)) | [50271651234](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50271651234) đạt | [50273052447](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50273052447) đạt, `healthCheck: PASS` | 9 phút 45 giây |
| `2e2d9bd` ([#120](https://github.com/nguyentronglinh045/pos-cafe/pull/120)) | [50310295567](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50310295567) đạt | [50311841667](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50311841667) đạt, `healthCheck: PASS` | 10 phút 2 giây |
| `db7fcc3` ([#122](https://github.com/nguyentronglinh045/pos-cafe/pull/122)) | [50332346499](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50332346499) đạt | [50333987634](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50333987634) đạt, `healthCheck: PASS` | 9 phút 56 giây |
| `b88161a` ([#124](https://github.com/nguyentronglinh045/pos-cafe/pull/124)) | [50471082923](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50471082923) đạt | [50471812363](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50471812363) đạt, `healthCheck: PASS` | 9 phút 9 giây |
| `62a8937` ([#125](https://github.com/nguyentronglinh045/pos-cafe/pull/125)) | [50490044498](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50490044498) đạt | [50490781414](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50490781414) đạt, `healthCheck: PASS` | 9 phút 1 giây |

Bảy dòng từ `afec223` tới `62a8937` được bổ sung ngày 19/12/2026. Thời gian tính từ lúc PR merge (`merged_at`) tới khi lượt Preview kết thúc (`updated_at`), cùng cách với các dòng trên; `healthCheck` đọc từ log của từng lượt.

Lượt `12ef1be` là lần đầu quan sát `RECHECK` từ chối một commit không còn là đầu `main` trên lượt thật. Lượt `ac466d4` cho thấy CI push trên `main` bị hủy khi merge tiếp; việc hủy một lượt Preview tự động đang chạy vẫn chưa được quan sát.

### Test hỏng không ổn định

- `ui-tools`: cùng commit `bde4bb2`, lượt [49958537078](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49958537078) đạt và lượt [49958548205](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49958548205) hỏng. AI chạy lặp làn `ui` trên nhánh tạm (lượt đầu chạy trọn làn, hai lượt sau dừng sau bước `ui-tools`): 5 trong 33 lượt hỏng, đều ở `ui-audit/watch.test.mjs` (lượt [49961195195](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49961195195) 3/14, lượt [49962331591](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49962331591) 2/19). Đo từng giai đoạn ở lượt thứ hai: test khởi động Vite với cache trống, phần tải trang của 17 lượt đạt mất 0,6–1,7 giây, hai lượt hỏng vượt giới hạn 2 giây. Sau khi nới lên 8 giây, lượt [49962829667](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49962829667) đạt 19/19. Hai lượt 49962331591 và 49962829667 hiện đỏ trên GitHub vì nhánh tạm cố ý dừng ngay sau bước `ui-tools`; các số 2/19 và 19/19 là kết quả riêng của bước đó, đọc từ log từng job.
- `ui-audit`: 12 lượt đạt liên tiếp tính tới `cc33494`, gồm push và PR, mất 395–441 giây, sát giới hạn 450 giây; lượt của `9ef887a` đỏ đúng ở giới hạn và lượt của `12ef1be` mất 449,2 giây. Từ `ccf5394` giới hạn là 600 giây; hai lượt `ccf5394` và `3ff59a0` mất 460,4 và 463,7 giây.
- `smoke-preflight`: lượt [50009408677](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50009408677) của nhánh PR #107 hỏng trong lần chạy đầu dù Playwright thoát mã 0; chạy lại cùng commit thì đạt. Bước này bật log `pw:protocol` nên báo cáo JSON chứa cả nội dung script trang tải về; hai lượt đạt có báo cáo 32.815.098 byte ([50014183438](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50014183438)) và 33.460.105 byte ([50017729195](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50017729195)), sát giới hạn đọc 33.554.432 byte (32 MiB). Lượt hỏng không lưu kích thước báo cáo, nên nguyên nhân quá cỡ là suy luận từ mã chẩn đoán và các số đo này. [PR #108](https://github.com/nguyentronglinh045/pos-cafe/pull/108) nâng giới hạn riêng của bước này lên 96 MiB, in kích thước báo cáo, giữ nguyên điều kiện đạt và không thêm chạy lại. Lượt này không thuộc 40 lượt push trên `main`.
- Hai lượt đỏ cũ ở `ui-audit` ([45945781701](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/45945781701), [45751813514](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/45751813514)) dừng ở khoảng giây 339, không phải do quá giờ. Nguyên nhân chưa rõ.

### Quét bảo mật, giám sát, container

- Quét bảo mật trên `3ff59a0`: lượt [49976230634](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49976230634) hoàn tất, gồm CodeQL cho JavaScript/TypeScript và GitHub Actions, và `npm audit`. Với CodeQL, lượt đạt chỉ có nghĩa là phân tích chạy xong, không có nghĩa là không có cảnh báo.
- CodeQL có 13 cảnh báo mở trên `main@3ff59a0`: 9 mức cao, 4 mức trung bình, đều thuộc JavaScript/TypeScript. AI đọc từng vị trí: 11 cảnh báo nằm trong test hoặc script tự kiểm; 2 nằm trong script vận hành. Không có cảnh báo nào ở code ứng dụng chạy thật.
- Xử lý cùng ngày: [PR #104](https://github.com/nguyentronglinh045/pos-cafe/pull/104) sửa 12 cảnh báo. Cảnh báo còn lại (`js/disabling-certificate-validation`) nằm trong một test cố ý tắt kiểm TLS để xác nhận công cụ từ chối chạy; AI đóng với lý do "used in tests" theo yêu cầu của Linh. Trên `main@5ebde59` không còn cảnh báo CodeQL nào mở: 12 đã sửa, 1 đã đóng. PR #107 có thêm cảnh báo số 14 (`js/bad-tag-filter`) ở test mới, sửa trong chính PR trước khi merge. PR #107 không có review độc lập lúc merge; sau merge một subagent đã xem thay đổi `5ebde59..58fa70a` và không tìm thấy lỗi. Ba PR #102, #104, #105 không có review độc lập lúc merge; sau merge một subagent đã review thay đổi `3ff59a0..5ebde59` và không tìm thấy lỗi mới buộc sửa ([báo cáo](project-cicd-level5-2026-12-17/review-r3-cx-codeql.md)).
- `npm audit`: còn 3 cảnh báo mức trung bình ở gói chỉ dùng khi phát triển (nhóm vitest), không bị ngưỡng hiện tại chặn.
- Giám sát: lượt chạy tay [49976344398](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49976344398) đạt và không mở issue. Test Node của `project-monitor` 7/7 đạt, gồm mở và đóng issue với API giả. Chưa thử mở issue thật. Cập nhật 19/12/2026: có 10 lượt theo lịch, từ [50095387177](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50095387177) (17/12/2026 16:00 UTC) tới [50483477045](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50483477045) (19/12/2026 11:46 UTC), đều đạt và không mở issue. Các lượt cách nhau từ 3 giờ 13 phút tới 6 giờ 11 phút, thưa hơn nhiều so với lịch 30 phút đã cấu hình.
- Container: lượt [49976230577](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49976230577) trên `3ff59a0` đạt: build image, chạy với root chỉ đọc và không có capability, kiểm trang chủ, bundle mang SHA ngắn, route SPA, `/api/` trả 404, asset thiếu trả 404 và user không phải root. CI không kiểm việc ghim digest và việc thiếu cấu hình Supabase; hai điểm này AI đối chiếu bằng cách đọc `Dockerfile`. Chưa chạy trên máy của nhóm.

### Giải thích code và review code

- Sáu PR được merge khi CI của PR đạt; lúc merge chưa có subagent review độc lập cho code. Sau merge, R-EVID review thay đổi từ `cc33494` tới `3ff59a0`, trừ mã nguồn của các thư viện được nâng, và không tìm thấy lỗi buộc sửa; hai điểm mức thấp ghi ở [Giới hạn](#gioi-han).
- Lượt giải thích code cho Linh: chưa thực hiện; phản hồi: chưa có.

### Kết luận đúng phạm vi

- Hiện thực: các phần trên có trên `main@3ff59a0`.
- Kiểm chứng kỹ thuật: như các bảng trên; lượt giám sát theo lịch và việc mở issue thật chưa được quan sát.
- Nghiệm thu của chủ dự án: chưa yêu cầu. Việc merge không phải biên bản nghiệm thu.

<a id="rubric"></a>
## Đối chiếu tiêu chí CI/CD của rubric

Phân tích của AI theo tiêu chí TC2.6 trong bản rubric AI đọc ngày 16/12/2026; không phải đánh giá của giảng viên và không kết luận đã đạt mức nào.

| Tiêu chí Mức 5 | Trạng thái ngày 17/12/2026, số liệu cập nhật ngày 19/12/2026 |
| --- | --- |
| Container | Có image được build và kiểm trong CI. Bản triển khai thật vẫn chạy trên Vercel, không dùng image này. |
| Quét bảo mật | Có, trên mỗi PR vào `main` và mỗi lần push `main`; lịch hằng tuần đã cấu hình, chưa có lượt nào. Không còn cảnh báo CodeQL nào mở trên `main@67da8ac`; còn 3 cảnh báo `npm audit` mức trung bình ở gói phát triển. Từ `main@cf03111` có thêm quét secret, và các job quét là check bắt buộc ([hồ sơ](code-quality-lint-secret-2026-12-17.md)). |
| Giám sát và cảnh báo | Đã cấu hình lịch 30 phút. Tới 19/12/2026 có 10 lượt theo lịch, đều đạt, nhưng GitHub chạy cách nhau từ 3 giờ 13 phút tới 6 giờ 11 phút; chưa mở issue thật. |
| Từ commit tới staging không quá 15 phút | 16 lượt sau khi chia làn, tới `62a8937` ngày 19/12/2026, mất từ 8 phút 51 giây tới 10 phút 2 giây, tính từ lúc merge vào `main`. |
| Ít nhất 10 lần triển khai tự động | Có 17 lượt thành công tới 19/12/2026: 10 lượt đầu `cc33494`, `59aa2c1`, `ccf5394`, `3ff59a0`, `f655f5e`, `901f392`, `5ebde59`, `58fa70a`, `67da8ac`, `cf03111` (đủ 10 ngày 17/12/2026), thêm `afec223`, `86c9fd2`, `6be3cb3`, `2e2d9bd`, `db7fcc3`, `b88161a`, `62a8937`. |
| Tỷ lệ đạt từ 90% | Ngày 19/12/2026: trong 40 lượt CI push gần nhất trên `main` tính tới `62a8937` (lượt cũ nhất là `b2394e0`), 37 lượt đạt ở lần chạy đầu (92,5%); 2 lượt đỏ ở lần đầu (`2698a31` đạt khi chạy lại, `9ef887a`) và 1 lượt bị hủy (`ac466d4`). Lượt `6f17840` cũng có lần chạy lại nhưng lần đầu đã đạt, nên vẫn tính là đạt. Ngày 17/12/2026, tính tới `67da8ac`: 34/40 (85%), chưa đạt. Kết quả lần chạy đầu đọc qua API attempt của từng lượt. Cửa sổ 40 lượt dịch theo mỗi commit mới nên tỷ lệ thay đổi theo từng lượt. |

Tỷ lệ trên tính theo lượt chạy, không phải giá trị M09 trong [cam kết metric](../../cam-ket-san-pham-va-metric-pos-cafe.md).

<a id="gioi-han"></a>
## Giới hạn

- Tới `main@67da8ac`, branch rule của `main` chỉ bắt buộc check `Build, unit, tooling and mock UI`; `Security scan` và `Container image` đỏ không chặn merge. Từ 17/12/2026, trước khi PR #110 merge, các job của `Security scan` và job `Lint` là check bắt buộc ([hồ sơ](code-quality-lint-secret-2026-12-17.md)). `Container image` vẫn không bắt buộc. Preview chỉ chờ `POS light CI`.
- Merge tiếp khi lượt trước chưa xong làm lượt trước bị hủy hoặc bị `RECHECK` từ chối, nên commit đó không có Preview.
- Kết quả từng làn gắn với một lần chạy; khi chạy lại phải chọn "Re-run all jobs".
- Khi bản demo hỏng kéo dài, mỗi lượt giám sát vẫn kết thúc ở trạng thái đỏ dù chỉ có một issue, nên GitHub có thể gửi nhiều email. Phép kiểm user trong workflow container chỉ so UID khác 0, nên vẫn đạt nếu lệnh đọc UID lỗi và trả rỗng.
- Image là bản demo mock, không chứa cấu hình Supabase, không được đẩy lên registry và không dùng để triển khai. Chưa quét lỗ hổng của image nền.
- Giám sát chỉ kiểm bản demo công khai có phản hồi và cấu hình đúng dạng; không đăng nhập, không kiểm nghiệp vụ. GitHub có thể chạy lịch trễ và tạm dừng lịch sau 60 ngày repo không hoạt động.
- Dependabot alerts và secret scanning của GitHub đang tắt khi AI đọc qua API ngày 17/12/2026. Cùng ngày, theo yêu cầu của Linh, AI bật secret scanning và push protection qua API ([hồ sơ](code-quality-lint-secret-2026-12-17.md)); Dependabot alerts vẫn tắt.

## Việc còn mở

- Đã xong ở `main@cf03111`: đủ 10 lượt Preview tự động thành công, mỗi lượt kèm thời gian.
- Đã quan sát lượt giám sát theo lịch: 10 lượt tới 19/12/2026, chạy thưa hơn lịch 30 phút.
- Quan sát một lượt quét bảo mật hằng tuần và một lần mở issue thật.
- Tìm nguyên nhân hai lượt đỏ cũ ở `ui-audit`; từ `ccf5394` bản tóm tắt CI nêu được cặp màn và giai đoạn hỏng.

<a id="review"></a>
## Review độc lập và xử lý findings

Hai subagent không tham gia tạo nội dung, chỉ đọc: R-EVID kiểm đúng sai so với code và GitHub, kèm review code sau merge; R-SCOPE kiểm nhất quán, phạm vi claim và ai chốt gì.

| Vòng | Candidate | R-EVID | R-SCOPE |
| --- | --- | --- | --- |
| 1 | `73b9beb` | [CHANGES_REQUESTED](project-cicd-level5-2026-12-17/review-r1-evid.md) | [CHANGES_REQUESTED](project-cicd-level5-2026-12-17/review-r1-scope.md) |
| 2 | `316c5ea` | [APPROVE](project-cicd-level5-2026-12-17/review-r2-evid.md) | [APPROVE](project-cicd-level5-2026-12-17/review-r2-scope.md) |
| Xác nhận delta câu chữ | `4ffaa8e` | APPROVE | APPROVE |

| Finding | Loại | Nội dung | Xử lý |
| --- | --- | --- | --- |
| E1, S1 | chặn | Ghi quét bảo mật "đạt" mà không nêu 13 cảnh báo CodeQL đang mở | Ghi số lượng và mức, sửa LV05, LV-T05, traceability, `report-source-map.md`, thêm vào việc còn mở |
| E2 | chặn | Hai lượt chạy lặp được dẫn là đạt nhưng GitHub hiện đỏ | Ghi rõ nhánh tạm cố ý dừng sau `ui-tools` |
| E3, S7 | chặn | LV04 liệt kê thiếu trường công khai; LV07 có hai điểm CI không kiểm | Sửa LV04, LV-T03, LV-T07, traceability và hồ sơ |
| S2 | chặn | Điều kiện của lượt rotation bị ghi hẹp hơn câu trả lời của Linh | Ghi đủ nghiệm thu và hai review ở mọi nơi; tách diễn giải của AI |
| S3, S4 | chặn | Artifact trái CICD-07; thiếu dẫn ngược ở các mục cũ | Thêm ngoại lệ CICD-07 và ghi chú tại CICD-02, CICD-03, CICD-06, CICD-07, design, hồ sơ trước |
| S5 | chặn | Phương án A nêu lượt chạy tay loại `auto` không tồn tại | Bỏ `auto` |
| S6 | chặn | Gộp việc hủy CI push với hủy Preview | Tách hai cơ chế; việc hủy Preview vẫn chưa quan sát |
| S8 | chặn | `docs/tech-stack.md` còn ghi Vite 8.0.16 | Sửa thành 8.4.4 |
| E4, S9–S16 | không chặn | Tập đo, lịch chưa quan sát, nguồn quyết định, câu chữ | Đã sửa |
| E5, E6 | không chặn | Hai điểm code mức thấp ở container và giám sát | Ghi ở Giới hạn; chưa sửa code |
| E7 | không chặn | Hai nhánh tạm còn trên GitHub | Chờ Linh đồng ý trước khi dọn |
| F1–F3, N1, N2 | không chặn | Câu chữ của lượt chạy lặp, phạm vi review code, giới hạn thời gian ở CICD-03, báo cáo lưu thiếu vị trí và cách kiểm lại | Đã sửa sau vòng 2 |
| N3 | không chặn | Diễn giải của AI ở LV08 cần báo cho Linh | Báo khi bàn giao |

### Cập nhật sau PR #102, #104, #105

Một subagent không tham gia tạo nội dung review bản cập nhật docs `04a3f90` và code `3ff59a0..5ebde59`: [báo cáo vòng 1](project-cicd-level5-2026-12-17/review-r3-cx-codeql.md).

| Finding | Loại | Nội dung | Xử lý |
| --- | --- | --- | --- |
| D1 | chặn | Hồ sơ tuần 5 còn ba câu nói ngược với CX-02, CX-03 đã làm | Ghi mốc 08/11/2026 và trạng thái mới |
| D2 | chặn | Mốc 5 bản Preview còn ghi chưa đạt | Đánh dấu xong, ghi mốc `cc33494`, trỏ sang hồ sơ này |
| D3–D7 | không chặn | Mốc commit, câu chữ, CX-07 đã lỗi thời | Đã sửa |
| D8 | chặn (vòng 2, ở `0414bfa`) | Câu về phiếu N01 bỏ sót bản r04 ngày 12/11/2026 | Ghi đúng r04, phần còn thiếu và PR #101 |
| N1, N2 | không chặn (vòng 2) | Bản demo chưa có tiêu đề mới; báo cáo lưu thiếu cách kiểm lại | Đã bổ sung |
| C1 | không chặn, lỗi cũ của code | Trang khôi phục chủ quán không chạy trên checkout CRLF | Đã sửa ở [PR #107](https://github.com/nguyentronglinh045/pos-cafe/pull/107) ngày 17/12/2026 |
| C2 | không chặn | Phép so URL backend còn nhận dạng `host@host-khác` | Chưa sửa |
| C3 | không chặn | `journey.spec.ts` và `qr-pairing-image.spec.ts` đã sửa nhưng chưa chạy | Còn mở |

### Cập nhật sau PR #107

Subagent review APPROVE bản docs `0b76a7b1d3ab7949895b52caa75aaaac45204adc` và không tìm thấy lỗi ở code `5ebde59..58fa70a`. Reviewer đối chiếu các lượt chạy, 40 lượt CI push, cảnh báo CodeQL và `npm audit` qua GitHub, và mở trang khôi phục chủ quán bằng Chromium từ checkout CRLF của `58fa70a`. Chưa chạy lại vitest, bộ Playwright của PR và chưa thử với cơ sở dữ liệu.

| Finding | Loại | Nội dung | Xử lý |
| --- | --- | --- | --- |
| P1 | không chặn | Câu về file JSON của lượt 50009408677 viết suy luận như dữ kiện | Đã ghi rõ là suy luận từ mã chẩn đoán |
| P2 | không chặn | Chưa nêu tình trạng review của PR #107 | Đã bổ sung |

### Cập nhật sau PR #108

PR #108 không có review độc lập lúc merge. Sau merge, subagent review APPROVE bản docs `f0d9bf69cae5c645ce3d06f2ca6d4fc822b33e74` và không tìm thấy lỗi ở code `58fa70a..67da8ac`: điều kiện đạt không bị nới, 67 hash ghim khớp, `project-ci-results.test.mjs` đạt 77/77 trên bản LF. Đo riêng phần đọc và chẩn đoán với log giả 93 MB output và 93 MB báo cáo trên Windows: RSS cao nhất khoảng 720 MB, 3,2 giây. Chưa tái hiện trực tiếp lượt hỏng 50009408677 và chưa có lượt CI thật nào có báo cáo vượt 32 MiB; phần đó mới được kiểm bằng test.

| Finding | Loại | Nội dung | Xử lý |
| --- | --- | --- | --- |
| Q1 | không chặn | Chưa nêu tình trạng review của PR #108 | Đã ghi ở trên |
| Q2 | không chặn | Test plan thiếu kết quả mong đợi cho giới hạn 96 MiB và `REPORT_LIMIT` | Đã bổ sung |
| Q3 | không chặn | Spec chưa nêu mức 96 MiB do ai đề xuất | Đã bổ sung |

### Cập nhật số liệu ngày 19/12/2026

Linh yêu cầu cập nhật số liệu Mức 5 sau khi thấy báo cáo tuần 11 còn dùng số ngày 17/12/2026. AI đếm lại qua GitHub API và cập nhật bảng, đối chiếu rubric và trạng thái giám sát. Một subagent không tham gia tạo nội dung đối chiếu lại từng số với GitHub trên candidate `4c3ee62` và trả APPROVE ([báo cáo](project-cicd-level5-2026-12-17/review-r4-count.md)).

| Finding | Loại | Nội dung | Xử lý |
| --- | --- | --- | --- |
| F1 | không chặn | "Khoảng 3 tới 6 giờ" chưa chính xác; có hai khoảng vượt 6 giờ | Ghi "từ 3 giờ 13 phút tới 6 giờ 11 phút" |
| F2 | không chặn | Chưa nêu lượt `6f17840` có chạy lại dù lần đầu đã đạt | Đã bổ sung |
