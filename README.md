# POS Cafe — nhánh mã nguồn

Nhánh `main` chứa ứng dụng POS Cafe, kiểm thử và công cụ chạy cùng dự án.

## Vai trò của ba nhánh

| Nhánh | Vai trò |
| --- | --- |
| [main](https://github.com/nguyentronglinh045/pos-cafe/tree/main) | Mã ứng dụng, kiểm thử và công cụ chạy cùng mã nguồn. |
| [docs](https://github.com/nguyentronglinh045/pos-cafe/tree/docs) | Đặc tả, hướng dẫn dự án, quyết định kỹ thuật và minh chứng. |
| [ai-log](https://github.com/nguyentronglinh045/pos-cafe/tree/ai-log) | Bản khai báo sử dụng AI. |

**Ba nhánh chính phát hành độc lập.** Cấm merge hoặc mở PR giữa bất kỳ hai nhánh nào trong ba nhánh `main`, `docs` và `ai-log`, theo cả hai chiều. Quy tắc áp dụng cho merge thường, squash và rebase qua PR. Agent phải từ chối mọi yêu cầu merge chéo, kể cả khi có yêu cầu trực tiếp từ người dùng. Công việc cần PR thì bắt đầu từ nhánh chính phù hợp và mở PR về chính nhánh đó.

Trước khi tạo nhánh, mở PR hoặc thay đổi ref Git cho dự án, agent đọc [quy tắc nhánh chính thức](https://github.com/nguyentronglinh045/pos-cafe/blob/docs/AGENTS.md#branch-model). Các giới hạn bắt buộc cho AI agent (Codex, Claude Code, Antigravity) nằm trong [AGENTS.md](AGENTS.md) ở gốc nhánh này.

## CI theo từng nhánh

| Nhánh | CI tự động | Kiểm tra trước khi merge |
| --- | --- | --- |
| `main` | Có. Workflow `POS light CI` chạy khi push và khi mở hoặc cập nhật PR. Ba làn `Lane core`, `Lane ui`, `Lane audit` chạy song song; check `Build, unit, tooling and mock UI` gộp kết quả ba làn và phải đạt mới merge được. Khi cần chạy lại, chọn "Re-run all jobs" vì kết quả từng làn gắn với một lần chạy. | CI và review PR. |
| `docs` | Không. [Spec CI](https://github.com/nguyentronglinh045/pos-cafe/blob/docs/openspec/changes/setup-project-ci-cd/specs/project-pipeline/spec.md) (mục CICD-01) quy định nhánh `docs` không kích hoạt push CI. Nhánh cũng không chứa file workflow nên PR vào `docs` không có check nào. | Review thủ công theo checklist bên dưới. |
| `ai-log` | Không. | Chỉ đăng bản khai báo đã được người thực hiện duyệt. |

Workflow `Code quality` chạy ESLint (`npm run lint`, cấu hình ở `eslint.config.js`) khi push `main` và khi mở PR vào `main`. Workflow `Security scan` chạy CodeQL, `npm audit` và quét secret bằng gitleaks trên toàn bộ lịch sử Git của mọi nhánh (cấu hình ở `.gitleaks.toml`), khi push `main`, khi mở PR vào `main` và mỗi thứ Hai.

Tỷ lệ mã trùng của mã sản phẩm (`src`, không tính test) đo bằng jscpd theo cấu hình `.jscpd.json`: chạy `npx --yes jscpd@4.3.0 src` ở thư mục gốc, báo cáo ghi vào `artifacts/jscpd/product`. `node scripts/jscpd-recount.mjs artifacts/jscpd/product/jscpd-report.json` đếm lại theo dòng thật, tính cả hai phía của mỗi đoạn trùng. Hai lệnh này không chạy trong CI.

Workflow `Demo monitor` kiểm bản demo công khai khoảng 30 phút một lần (trang chủ, bundle, API, dịch vụ đăng nhập). Khi hỏng, workflow mở một issue "[Giám sát] Bản demo công khai không hoạt động" và tự đóng khi bản demo chạy lại. Kiểm tay: `node scripts/project-monitor.mjs --check-only`.

Nhánh `docs` chỉ chứa tài liệu và minh chứng, không có mã để build hay test. Hồ sơ minh chứng phải ghi nhánh và commit SHA nguồn mà nó chụp. Phần mã chỉ được coi là đã qua CI khi hồ sơ dẫn link lần chạy CI của đúng commit đó.

Checklist review PR vào `docs`:

- Hồ sơ minh chứng ghi nhánh và commit SHA nguồn, kèm link lần chạy CI của commit đó hoặc ghi rõ chưa chạy CI.
- Link, ảnh và file đính kèm mở được.
- Không có key, token, mật khẩu, email thật hay URL staging, kể cả trong ảnh và trace Playwright. Repo công khai.
- Script đi kèm hồ sơ chỉ là bản chụp để đối chiếu, không phải test chính thức. Bản chạy được nằm trên `main`.
