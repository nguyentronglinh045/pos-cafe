# Review R-EVID — Chuyển giao liên tục tới Preview, vòng 1

- Vai trò: subagent không tham gia tạo nội dung, chỉ đọc.
- Phạm vi: độ chính xác của mọi khẳng định kỹ thuật và bằng chứng trong diff.
- Candidate: `6cd6644cabddc3fce1079267c36d996d51bceac6`, nhánh `docs-auto-preview-cd-20261217`; parent `644204c` trùng `origin/docs`.
- Verdict: **CHANGES_REQUESTED** (2 lỗi chặn, sửa câu chữ). Bằng chứng (run, thời gian, receipt, test) đều đúng.

Hồ sơ xử lý: [bảng findings](../project-cd-auto-preview-2026-12-17.md#review-độc-lập-và-xử-lý-findings).

## Đã kiểm

1. Nguồn tại `cc33494` (cha `2698a31` và `e55a264`): trigger `workflow_run`, điều kiện job (gồm `head_sha == github.sha`), concurrency theo `event_name` với `cancel-in-progress` chỉ bật cho `workflow_run`. Chặng `HEALTH` khớp mô tả: tải `/`, regex tìm `/assets/index-*.js`, bundle không bắt đầu bằng `<`, chứa `sha.slice(0,7)` và URL staging khi ở `supabase`; thử 3 lần cách 5000 ms; bypass chỉ dùng khi có sso hoặc password protection, cần đúng một mục `automation-bypass`, chỉ gửi tới origin của deployment. Các trường receipt, cờ rotation dừng ở `CONFIG`, `verifyPreviewRun`/`selectReleaseRun` khớp. `vercel.json` vẫn `git.deploymentEnabled: false`. Diff stat đúng 8 file: 7 file liệt kê cộng `ci/release-policy.json`; đúng 6 hash được ghim lại; file test không được ghim.
2. Dữ liệu GitHub (chỉ đọc): cả 6 run id khớp event, nhánh, SHA, kết luận và thời gian. PR #93 `mergedAt` 00:46:25Z, merge commit `cc334944…`, hai commit `79542b3` và `e55a264`. Log Preview 49947451170 có đủ 13 chặng từ `SOURCE` tới `COMPLETE`; receipt khớp mọi trường nêu. Public demo 49947633352: `preflight` thành công 01:06:50–01:07:18; `approval` chờ môi trường `Production`, người duyệt `nguyentronglinh045`. Thời lượng tính lại đúng: tổng 20 phút 20 giây, CI 19 phút 05 giây, Preview 70 giây. Hiện chỉ có 1 lượt Preview và 1 lượt release do `workflow_run` kích hoạt. Môi trường Preview không có `required_reviewers`, admin bypass tắt, chỉ `main`; Production có reviewer là owner. GET chỉ đọc tới hai Preview (`cc33494`, `a7844fe`), không in URL: trang và bundle trả 200, bundle chứa SHA ngắn và URL staging, asset không tồn tại trả 200 (HTML).
3. Link: 9 link tương đối và anchor đều mở được.
4. Checklist README: không có key, token, mật khẩu, email, Supabase ref/URL hay URL `vercel.app`; có `main@cc33494` kèm link CI.
5. Test chạy lại: 43/43 trên Windows, Node v24.16.0, bản `git archive cc33494` trong scratchpad của phiên; `scripts`, `ci`, `.github` giống hệt giữa `e55a264` và `cc33494`. Kiểm đột biến 5 lần (SHA, URL staging, chặn HTML, tên header bypass, thử lại): mỗi lần đúng 1 test lỗi.

Chưa kiểm: nội dung rubric; lượt kiểm API ngày 16/12 của AI (chỉ đối chiếu trạng thái 17/12); phát biểu của Linh; ngày kiểm 16/12 của dòng điều kiện HTTP; bộ đột biến đầy đủ của tác giả.

## Findings

| Finding | Loại | Vị trí và bằng chứng | Cách sửa đề xuất |
| --- | --- | --- | --- |
| B1 | chặn | `spec.md:7`, hồ sơ `:14`, `decisions.md:40`: câu thay thế chỉ nêu "chỉ manual" của CICD-05, "Giữ Preview manual" của FP01, HTTP smoke của FP08 rồi ghi "giữ nguyên" phần còn lại; nhưng CICD-05-PREVIEW (`:38`) còn SHALL owner review, FP01 (`:26`) còn "owner gate" và "full acceptance + hai review", trái với AP02, code và README tại `cc33494`. Phụ: "productionEnabled=false" đã cũ vì policy và `PRODUCTION_ENABLED` đều `true`. | Liệt kê rõ các phần bị thay; đổi "giữ nguyên" thành "không bị mục này thay đổi". |
| B2 | chặn | `report-source-map.md:82`, `decisions.md:40`: "mỗi commit…" nói quá vì commit bị vượt, lượt bị hủy hoặc cờ rotation thì không có Preview. | Ghi điều kiện commit vẫn là đầu `main`. |
| N1 | không chặn | Hồ sơ `:27`: "hash của 6 file đó" sau danh sách 7 file. | Ghi rõ file test không được ghim. |
| N2 | không chặn | Hồ sơ `:49`: 39/40 là kết quả sau chạy lại; 6 lượt chạy lại, 5 lượt lỗi lần đầu, nên đạt lần đầu 34/40 = 85%. Hai lượt "33 phút" tính cả lần lỗi và chạy lại. | Ghi rõ để không lấy 97,5% làm tỷ lệ build đạt. |
| N3 | không chặn | `spec:14` AP04: hết thời gian báo `TIMEOUT`; bypass sai lỗi ngay, không thử lại. | Ghi "mã HEALTH hoặc TIMEOUT". |
| N4 | không chặn | `spec:11` AP01: GitHub vẫn hủy lượt chờ cùng nhóm khi có lượt tay mới hơn. | Ghi "không bị lượt tự động hủy". |
| N5 | không chặn | Thiếu SHA đầy đủ, nhánh của `e55a264`, link CI của `a7844fe` (push 49715379516). | Bổ sung. |
| N6 | có điều kiện | Hồ sơ `:5`: câu về Mức 3 gán cho Linh vượt dữ kiện reviewer có; cần đối chiếu transcript. | Nếu Linh không nói thì là lỗi chặn. |
| N7 | không chặn | Chưa dẫn ngược từ CICD-05, FP01, FP08, CICD-05-PREVIEW về CICD-09. | Thêm dẫn ngược. |

Dữ liệu tạm reviewer tạo nằm trong scratchpad của phiên (bản `git archive`, script kiểm, log và receipt có URL Preview); không chép vào docs.
