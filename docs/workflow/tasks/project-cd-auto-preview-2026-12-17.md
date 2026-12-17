# Triển khai tự động tới Preview — 16–17/12/2026

## Đề bài và quyết định

Ngày 16/12/2026 Linh nêu: CI đạt ở lượt đầu khoảng 86%, đã có 10 lần phát hành và 19 bản Preview, nhưng triển khai vẫn kích hoạt thủ công và có bước duyệt nên có thể bị xếp vào mức "triển khai còn thủ công" của tiêu chí CI/CD trong rubric; Linh hỏi có chuyển sang tự động hơn được không. Các con số này do Linh nêu; trang này không đối chiếu lại.

AI đưa hai phương án:

- **A, Continuous Delivery:** Preview tự chạy sau mỗi lượt CI push thành công trên `main`, không cần duyệt; bản demo công khai tự khởi động nhưng giữ một bước duyệt môi trường `production`.
- **B, Continuous Deployment:** như A và bỏ cả bước duyệt `production`, nên mỗi commit xanh tự lên domain công khai.

<a id="dec-cd-auto-01"></a>**DEC-CD-AUTO-01 (16/12/2026):** Linh chọn phương án A. Linh tự gỡ người duyệt của môi trường GitHub `Preview`; AI kiểm qua GitHub API cùng ngày: không có required reviewer hay wait timer, ô "Allow administrators to bypass" tắt, chỉ nhánh `main`. Môi trường `production` giữ người duyệt `nguyentronglinh045`. Sau khi AI đối chiếu rubric, Linh chọn thêm kiểm tra HTTP sau khi triển khai Preview. Linh merge PR [#93](https://github.com/nguyentronglinh045/pos-cafe/pull/93) lúc 00:46:25 UTC ngày 17/12/2026, tạo `main@cc33494`.

Mục [CICD-09](../../../openspec/changes/setup-project-ci-cd/specs/project-pipeline/spec.md#cicd-09-auto-preview--17122026) ghi yêu cầu mới; nó thay phần "chỉ manual" của CICD-05 và FP01 cho Preview.

## Luồng hiện hành

1. Merge hoặc push vào `main` chạy `POS light CI` trên sự kiện push.
2. Khi lượt push đó thành công và commit vẫn là đầu `main`, workflow `Frontend Preview` tự chạy (`workflow_run`). Nó lấy SHA và lượt CI từ sự kiện, rồi kiểm nguồn, lượt CI, file đã ghim, hai môi trường GitHub và cấu hình project Vercel như khi chạy tay. Chế độ `mock` hoặc `supabase` theo cấu hình hiện có của project; cờ rotation làm lượt tự động dừng ở `CONFIG`. Lượt tự động mới hủy lượt tự động cũ.
3. Sau khi deployment READY và kiểm lại routing, bảo vệ, cấu hình, chặng `HEALTH` tải trang của deployment mới, tìm bundle `/assets/index-*.js` và yêu cầu bundle chứa 7 ký tự đầu SHA nguồn, thêm URL staging khi ở `supabase`. SPA rewrite trả 200 cho mọi đường dẫn, nên mã 200 một mình không đủ. Thử tối đa 3 lần, cách nhau 5 giây.
4. Khi Preview tự động thành công, workflow `Frontend public demo` tự khởi động, đọc lại lượt Preview đó, tìm lượt CI push thành công của cùng SHA và kiểm như khi chạy tay. Job `approval` dừng ở môi trường `production` chờ Linh duyệt; chỉ bản mới nhất chờ duyệt.

Hai workflow vẫn nhận dispatch tay để chạy rotation hoặc dự phòng. Vercel vẫn không tự triển khai theo Git.

## Thay đổi trên `main`

PR #93 gồm hai commit: `79542b3` (trigger tự động) và `e55a264` (kiểm tra HTTP). File thay đổi: `.github/workflows/frontend-preview.yml`, `.github/workflows/frontend-release.yml`, `scripts/project-preview.mjs`, `scripts/project-release.mjs`, `scripts/project-public-demo.mjs`, `scripts/project-preview.README.md`, `scripts/project-preview.test.mjs` và hash của 6 file đó trong `ci/release-policy.json`. Hướng dẫn vận hành nằm ở `scripts/project-preview.README.md` trên `main`.

<a id="bang-chung"></a>
## Bằng chứng

| Hạng mục | Nguồn | Kết quả |
| --- | --- | --- |
| Test cục bộ | `e55a264`, Windows, Node 24.16.0, `node --test scripts/project-preview.test.mjs scripts/permission-full-target-policy.test.mjs` | 43/43 đạt. Thử bỏ từng phép kiểm của `HEALTH` (SHA, URL staging, nội dung HTML, bypass, thử lại): mỗi lần đều có test lỗi. |
| CI của PR | `e55a264` | push [49842734329](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49842734329) và pull_request [49842743840](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49842743840) đều thành công. |
| Điều kiện kiểm HTTP | Preview chạy tay [49748464984](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49748464984), `a7844fe`, kiểm ngày 16/12/2026 | URL trả 200 không cần đăng nhập; bundle chứa SHA ngắn và URL staging; đường dẫn asset không tồn tại cũng trả 200. |
| CI push đầu tiên sau merge | `cc33494` | [49944485413](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49944485413): thành công, 00:46:28–01:05:33 UTC ngày 17/12/2026. |
| Preview tự động đầu tiên | `cc33494`, sự kiện `workflow_run` | [49947451170](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49947451170): thành công, 01:05:35–01:06:45 UTC. Chạy đủ các chặng từ `SOURCE` tới `HEALTH` và `COMPLETE`. Biên nhận: `status: READY`, `dataMode: supabase`, `authReadiness` và `permissionContractReadiness` PASS, `healthCheck: PASS`, `httpStatus: 200`, routing production và bảo vệ không đổi, `applicationSmoke: NOT_RUN`. |
| Kiểm lại độc lập | URL Preview của lượt trên, AI tải bằng `curl` sau khi lượt chạy xong | Bundle trả 200 và chứa `cc33494`. |
| Public demo tự khởi động | `cc33494` | [49947633352](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/49947633352): `preflight` thành công 01:06:50–01:07:18 UTC; job `approval` chờ môi trường `Production`, người duyệt `nguyentronglinh045`. Trang này không ghi kết quả publish. |

Thời gian từ lúc merge PR #93 (00:46:25 UTC, sự kiện push khởi động chuỗi) tới khi Preview tự động xong (01:06:45 UTC) là khoảng 20 phút 20 giây, trong đó CI khoảng 19 phút và Preview khoảng 70 giây.

## Đối chiếu tiêu chí CI/CD của rubric

Phần này là phân tích của AI theo bản rubric đã đọc, không phải đánh giá của giảng viên.

- Mức 4 yêu cầu pipeline nhiều chặng có build, kiểm thử và triển khai tự động tới ít nhất một môi trường, tỷ lệ build đạt từ 80%, ít nhất 5 lần triển khai tự động, thời gian từ commit tới staging không quá 30 phút và có kiểm tra sau triển khai. Sau PR #93 cơ chế đã có đủ các phần đó cho môi trường Preview.
- Ngày 16/12/2026, 39 trong 40 lượt CI push gần nhất trên `main` thành công; phần lớn chạy 12–21 phút, có lượt 33 phút.
- Tính tới lượt này có 1 bản Preview tự động thành công (`cc33494`), trong khoảng 20 phút 20 giây. Các bản Preview chạy tay trước đó không tính vào số triển khai tự động.
- Mức 5 cần thêm container, quét bảo mật, giám sát và cảnh báo, tối thiểu 10 lần triển khai, không quá 15 phút và tỷ lệ đạt từ 90%. Dự án chưa nhắm mức này.

## Giới hạn

- Merge vào `main` trong lúc một bản phát hành đã duyệt đang publish sẽ hủy bản đó giữa chừng, vì lượt tự động mới hủy lượt cũ. README trên `main` ghi tránh merge trong khoảng này.
- Khi đang bật cờ rotation, Preview tự động dừng ở `CONFIG`; chạy rotation bằng dispatch tay.
- Kiểm tra HTTP chỉ chứng minh deployment phục vụ đúng bundle của SHA nguồn. Nó không thay kiểm thử nghiệp vụ trên URL Preview; application smoke vẫn NOT_RUN.
- Nếu bật Vercel Authentication hoặc mật khẩu cho Preview, project cần đúng một secret "Protection Bypass for Automation"; chặn theo IP (Trusted IPs) không được hỗ trợ.
- Bước duyệt `production` vẫn là thao tác tay theo DEC-CD-AUTO-01.

## Việc còn mở

- Ghi thêm các lượt Preview tự động thành công cho đến khi đủ 5 bản, mỗi bản kèm lượt CI, thời điểm push và thời điểm Preview xong.
