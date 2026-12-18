Báo cáo reviewer B (bảo mật, quyền và kiểm thử), vòng review code QRP-T14 thứ 2

Báo cáo của subagent reviewer ngày 16/12/2026 được giữ nguyên văn. AI điều phối chỉ bỏ thụt lề khi chuyển, thay đường dẫn tuyệt đối của thư mục nháp bằng `<scratchpad>` và thêm hai dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#review-code-qrp-t14).

VERDICT: APPROVE

## Đóng finding vòng 1 (reviewer B)

| ID | Trạng thái | Bằng chứng |
|---|---|---|
| CB-01 (chặn) | Đã đóng | `src/adapters/supabase/devicePairingPort.ts:108`: `redeemCode` kiểm `pairingAttemptStorage(client)?.isAbandoned()` trước mọi bước. Từ chỗ kiểm tới `fetchImpl` ở dòng 82 không có `await` nào, nên không còn khe giữa lần kiểm và POST. Wrapper luôn được gắn ở `client.ts:45`, nên `?.` không tắt được phép kiểm. Test mới ở `devicePairingPort.test.ts:74-84` bỏ lượt rồi gọi `redeemCode`, assert `gatewayFetch` và `setSession` không được gọi và storage rỗng. Gỡ dòng 108 thì test này đỏ, tức test bác được bản cài sai. |
| CB-02 | Đã đóng | `index.ts:118-122`: `pairing.rpc` dùng client `admin` (service role, `boundedFetch` 12 s). `handler.ts:640` gọi `deps.pairing.rpc`. Trong test, `deps.rpc` của chủ quán giờ ném `"unexpected owner rpc"` (`qr-pairing-edge.test.mjs:46`), nên quay lại dùng `deps.rpc` sẽ làm đỏ mọi ca ghép. Confirm timeout thì vẫn thu hồi phiên (ca (l), dòng 240). Tổng thời gian có thể vượt 15 s, nhưng design.md:164 đã chấp nhận điều này. |
| CB-03 | Đã đóng | `index.ts:103-106`: thiếu `SUPABASE_ANON_KEY` thì `pairing` là `undefined`, ghi một dòng lỗi tĩnh không chứa bí mật, các action khác vẫn chạy. Đúng design.md:136. Không có test tự động, design đã ghi rõ điều này. |
| CB-04 | Đã đóng | `handler.ts:636-638`: `verifyIngress` chạy trước bước kiểm key thừa. Test mới (`qr-pairing-edge.test.mjs:176-181`): body không ký có key thừa nhận 503 `PAIRING_UNAVAILABLE` và không có RPC nào. |
| CB-05 | Đã đóng | Workflow `qr-pairing-sql.yml`, run 49564724456 trên đúng `9ff02897…` (headSha khớp HEAD). Log cho thấy `✔` ở TC-QRP-07 (b), TC-QRP-09 (f1), (f2), tổng tests 18, pass 18, fail 0, skipped 0. File test không còn nhánh skip nào. (f1), (f2) dùng `pg_blocking_pids`. |
| CB-06 | Đã đóng (phần 429 thành rủi ro đã chấp nhận) | Đối chiếu biên bản spike: `magiclink` đúng (a); refresh token 12 ký tự base64url, mẫu `{8,512}` của cổng nhận được; `signOut(P1,"local")` chỉ thu hồi P1 (f). Spike cũng gọi qua `isolated()` dùng anon key như Edge (`qr-pairing-spike.mjs:252`). Có `session_id`, và chủ hàm đọc được `auth.sessions` (`rolbypassrls`). Token chưa dùng bị lượt `generateLink` sau thay (b), nên cần đúng một lần thử lại. 429 không gặp; cấu hình đo được là 30 verify mỗi 5 phút mỗi IP, biên bản ghi đây là việc riêng của Linh. `storedSessionId` có claim nên hoạt động đúng. |
| CB-07 | Đã đóng | `mock/devicePairingPort.ts`: kiểm suspended trước rồi mới tới `authorize()`. Test mới assert `PAIRING_STORE_SUSPENDED` khi vừa suspended vừa FORBIDDEN. |

## Finding mới

**CB-08 — không chặn**
- Vị trí: `.github/workflows/qr-pairing-sql.yml:66-77`. Tham chiếu tasks.md QRP-T03 và DEC-QRP-18 (ba ca đồng thời chỉ được chứng minh trên CI này).
- Vấn đề: job chỉ đỏ khi có ca fail. Sau này ai đó thêm `t.skip`/`todo`, hoặc đổi tên hay xóa một trong ba ca đồng thời, job vẫn xanh. Phần tóm tắt dùng `grep … || true` nên cũng không chặn. Ngoài ra bộ lọc `paths` của `pull_request` thiếu `package-lock.json` (phiên bản `pg`) và `scripts/permission-operator-error.mjs` (setup import gián tiếp). Workflow không chạy khi push lên `main`.
- Kịch bản: một PR sửa `store-pairing-code.sql` kèm `t.skip` ở (f1). CI báo xanh với "skipped 1", nên DEC-QRP-18 không còn đúng mà không ai thấy.
- Sửa nhỏ nhất: sau `tee`, thêm `grep -qx 'ℹ skipped 0' "$RUNNER_TEMP/qrp.txt" && grep -qx 'ℹ todo 0' "$RUNNER_TEMP/qrp.txt"` và một `grep -q` cho mỗi tên `TC-QRP-07 (b)`, `TC-QRP-09 (f1)`, `TC-QRP-09 (f2)` trên dòng `✔`. Thêm hai path còn thiếu.

**CB-09 — không chặn (lệch chú thích/tài liệu)**
- `api/owner-otp.js:23`: chú thích "QRP-T01 may narrow this…" đã cũ. QRP-T01 đã đo và chốt giữ mẫu `^[A-Za-z0-9_-]{8,512}$` (design.md:191, spike). Sửa: ghi lại là đã đo ngày 15/12/2026 (12 ký tự) và giữ mẫu.
- `scripts/qr-pairing-spike.README.md`, dòng 3: "Chỉ Linh chạy script này, trong terminal của Linh". Câu này khác DEC-QRP-20 và biên bản spike: AI gõ lệnh, Linh nhập khóa. Bảng ảnh ghi `.png`, còn biên bản ghi `.jpg`. Sửa câu đầu theo DEC-QRP-20. Đây không phải lỗi bảo mật.

## Đã kiểm và thấy đúng
- **Token:** chỉ POST tới `/api/owner-otp` (`same-origin`, `no-store`, `redirect: "error"`). Phần thêm mới từ vòng 1 không ghi token vào storage. Các `setItem` mới đều nằm trong test, hoặc là `PAIRING_TARGET_KEY` chỉ chứa đích "landing/createStore". Mã không phải test không thêm `console` nào, trừ dòng lỗi tĩnh ở `index.ts:104`.
- **Cổng:** không đổi từ vòng 1. Kiểm lại: chặn demo, dựng lại body `{action, token}`, ký HMAC, timeout 15 s, chỉ chuyển tiếp 3 trường thành công khi đúng mẫu, cặp status/code phải khớp.
- **Edge:**
  - Thứ tự: cờ, ingress, key thừa, mẫu token.
  - Mọi lời gọi Auth và RPC của đường ghép đều có hạn 12 s.
  - Thu hồi phiên trên mọi nhánh lỗi sau khi đã có phiên: sai user, confirm lỗi, timeout, mã lạ, catch ngoài.
  - 429 trả về ngay; thử lại tối đa 2 vòng.
- **SQL và CI:**
  - `permissions: contents: read`; không có secret (mật khẩu PG là fixture); container dùng xong bỏ, cổng chỉ bind `127.0.0.1`.
  - Action ghim SHA; image `postgres:16.15-bookworm` ghim theo tag, giống `t08-auth-order.yml`.
  - `npm ci --ignore-scripts`; `persist-credentials: false`; có guard `repository_id`; không dùng `pull_request_target`.
  - `set -euo pipefail` với `tee`, nên khi ca fail thì job đỏ.
  - Test từ chối DSN không phải loopback hoặc sai tên DB.
- **Spike:**
  - Hai khóa chỉ nhập qua `Read-Host -AsSecureString`, đặt vào env của tiến trình con, xóa trong `finally`.
  - `--report` ghi đúng các dòng đã in, và test đã kiểm các dòng này không chứa giá trị bí mật.
  - `checkSql` chỉ chèn UUID khớp regex có neo; test injection bác được bản cài sai.
  - URL bị ràng buộc là `https://<20>.supabase.co`.
  - `artifacts/` bị `.gitignore` loại; `git check-ignore` xác nhận cả `cau-hinh.json` lẫn báo cáo; không có file nào dưới `artifacts` được track.
- **Mock** đúng thứ tự như SQL. TC-QRP-23 (f) có cả "Quay lại" lẫn "Tạo quán mới" khi tắt cờ.
- **`ci/release-policy.json`:** cả 67 `trustedFiles` khớp sha256 của `git show HEAD:<path>`, 0 lệch. `ui-audit/config.json` là blob LF, có `eol=lf`. Hai file có CR (`ui-audit/baseline.json`, `audit.js`) không thuộc change này, và hash vẫn khớp.

## Lệnh đã chạy (chỉ đọc; không sửa gì trong repo)
- `node --test scripts/qr-pairing-edge.test.mjs scripts/qr-pairing-gateway.test.mjs scripts/qr-pairing-spike.test.mjs scripts/project-preview.test.mjs ui-audit/runtime.test.mjs`: 70/70 pass.
- `npx tsc -b`: exit 0.
- `npx vitest run` trên 13 file test QR của change: 152/152 pass.
- Script tính lại hash `trustedFiles`: 0 lệch.
- `gh run list` / `gh run view 49564724456 --log`: SQL contracts trên `9ff0289` đạt 18/18, skipped 0. POS light CI run 49564724412 trên cùng commit: success.

## Giới hạn
- Không chạy Playwright, theo brief.
- Không chạy SQL cục bộ; dựa vào log CI.
- `index.ts` (wiring production của `pairing.rpc` có giới hạn thời gian, nhánh thiếu anon key) không có test tự động; design đã chấp nhận.
- Spike dùng supabase-js 2.108.1 (node_modules), còn Edge ghim `npm:@supabase/supabase-js@2.45.0`. Hành vi GoTrue được xác nhận, nhưng bản client của Edge chỉ được kiểm ở QRP-T15 trên staging, ngoài phạm vi vòng này.
