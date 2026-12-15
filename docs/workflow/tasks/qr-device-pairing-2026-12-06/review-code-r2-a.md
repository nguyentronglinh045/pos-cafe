Báo cáo reviewer A (nghiệp vụ và nhất quán spec), vòng review code QRP-T14 thứ 2

Báo cáo của subagent reviewer ngày 16/12/2026 được giữ nguyên văn. AI điều phối chỉ bỏ thụt lề khi chuyển, thay đường dẫn tuyệt đối của thư mục nháp bằng `<scratchpad>` và thêm hai dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#review-code-qrp-t14).

VERDICT: APPROVE

Reviewer A (nghiệp vụ và nhất quán spec), vòng code 2. Candidate `9ff02897dda44f41aead4a55319c6aae5b7518b6`, base `6f17840`. Mọi đường dẫn tính từ gốc worktree `D:/Workspace/pos-cafe/.claude/worktrees/reverent-dijkstra-8bfc5f`. Tôi không sửa gì trong repo; `git status` vẫn sạch.

## Đóng các finding vòng 1

| ID | Kết luận | Bằng chứng |
|---|---|---|
| CA-01 | Đã đóng | `src/app/drawers/admin/pairingQrImage.ts:94` `pairingImageTitle` = `Ghép máy vào quán ${storeName}`. Dòng 110 bọc chữ tối đa 2 dòng, cắt bằng "…". Test `pairingQrImage.test.ts:51-59` kiểm tiền tố đúng từng chữ, kiểm `join` cho tên ngắn, kiểm "…" ở dòng 2 cho tên 120 ký tự, và kiểm `texts` chỉ gồm tiêu đề, dòng hết hạn và dòng hướng dẫn. Spec đã khớp: QRP-R3 (spec.md:71), design.md:279, TC-QRP-05, DEC-QRP-17. |
| CA-02 | Đã đóng | `src/adapters/supabase/devicePairingPort.ts:108` kiểm `isAbandoned()` ngay khi vào `redeemCode`. Từ bước kiểm tới `fetchImpl` không có `await` nào, vì `withDeadline` gọi `exchange` đồng bộ. Test `devicePairingPort.test.ts:74` ("QRP-R5: an attempt abandoned before the exchange…") kiểm `gatewayFetch` không được gọi, và sẽ lỗi nếu bỏ dòng 108. Hai ca (f5-h) và (f5-i) vẫn có nghĩa vì gọi `redeemCode` trước khi bỏ lượt. |
| CA-03 | Đã đóng bằng quyết định | DEC-QRP-17; QRP-R11 (spec.md:213, scenario ở 229-231); design.md:243 bước 7. Test TC-QRP-23 (f) ở `src/app/qrPairingFlow.test.tsx:542-561`, `it.each` cho cả "Quay lại" và "Tạo quán mới", kiểm bốn điều: không gọi `abandonPairingAttempt`, không tải lại trang, không có lớp che, không ghi `pos-cafe:pairing-target`, và màn chuyển như trước change. Khi tắt cờ, code giữ đúng hành vi của `6f17840`: thành công thì hiện toast rồi sang `passcode` (`StorePairingScreen.tsx:58-69`). |
| CA-04 | Đã đóng | 14 (b): `qrPairingFlow.test.tsx:353`. (h3): `:383`. (h4): `:396`. (h2) làm mới query: test `:185` chỉ đạt khi `PAIRING_UNAVAILABLE` đọc phiên đúng thêm 1 lần so với `PAIRING_CODE_INVALID`, nên lỗi được cả khi bỏ việc làm mới lẫn khi làm mới cho mọi lỗi. f6-a: spy `invalidateQueries` sau lúc bỏ lượt (`:491-495`), sẽ lỗi nếu bỏ guard `isAbandoned` trong `useSessionFlow.ts`. |
| CA-05 | Đã đóng | Biên bản spike: `verifyOtp` nhận `type: "magiclink"`, `verification_type` là `magiclink`, access token có `session_id`, refresh giữ `session_id`. Vai trò `postgres` có `rolbypassrls` và quyền `select` trên `auth.sessions`, nên bước 4 giữ cách làm chính. Refresh token dài 12 ký tự, nằm trong `{8,512}`. Code khớp: `index.ts` `pairingVerifyType = "magiclink"`; `pairing.ts:70` kiểm `verificationType`; `api/owner-otp.js:24`. Ba ca nhiều kết nối đã chạy trên PostgreSQL thật: `gh run view 49564724456` (headSha `9ff0289`) in "PostgreSQL 16.15", TC-QRP-07 (b), 09 (f1), (f2) đều ✔, `tests 18 / pass 18 / fail 0 / skipped 0`. Phần còn lại xem CA-07 và CA-08. |
| CA-06 | Đã đóng | `src/core/pairingLink.ts` chỉ còn `pairingClockOffset`, mọi hàm giờ nằm ở `pairingPanelTime.ts`. `pairingRemainingMs` có `Math.max(0, …)`. Test chuyển sang `pairingPanelTime.test.ts`, vẫn có TC-QRP-16 (`Mars/Base` → `Asia/Saigon`) và tên file `0012` / `12345`. |

## Finding mới

**CA-07 — non-blocking — Test cổng chưa ghim định dạng refresh token đo được ở spike**
- Vị trí:
  - `api/owner-otp.js:24` (`/^[A-Za-z0-9_-]{8,512}$/`);
  - `scripts/qr-pairing-gateway.test.mjs:23` (refresh token giả dài 23 ký tự);
  - test (c) ở dòng 89-111 chỉ có một ca sai ký tự.
  - Spec: design.md:187 và 191, spike-qrp-t01.md:35 (refresh token thật dài 12 ký tự, sát cận dưới 8).
- Vấn đề: không ca nào dùng token 12 ký tự, cũng không ca nào kiểm biên 7/8/512/513.
- Kịch bản lỗi: một lần sửa sau nâng cận dưới lên, ví dụ `{16,512}`. Bộ test vẫn đạt. Trên staging, mọi lượt đổi mã thành 503 `PAIRING_UNAVAILABLE` sau khi Edge đã tạo phiên, nên mỗi lượt để lại một phiên không ai giữ.
- Cách sửa nhỏ nhất:
  - ở (a), thêm một ca thành công với refresh token 12 ký tự base64url;
  - ở (c), thêm token 7 ký tự và 513 ký tự (kỳ vọng 503);
  - tùy chọn: thêm hai ca 8 và 512 ký tự được nhận.

**CA-08 — non-blocking — Rủi ro còn lại của spike (c) chưa có ca kiểm và chưa ghi ở Rủi ro**
- Vị trí và spec:
  - `supabase/functions/owner-provisioning/pairing.ts:68-80`: thử lại bước 5–7 đúng một lần;
  - QRP-R1 (spec.md:16, "dùng được cho nhiều thiết bị");
  - spike (b), (c) (spike-qrp-t01.md:25-26);
  - design.md:144 và mục Rủi ro;
  - tasks.md:231 (các ca của QRP-T15).
- Vấn đề:
  - Mỗi lượt đổi mã gọi `generateLink` cho cùng email quán. Spike (b) cho thấy lần `generateLink` sau làm token chưa dùng của lần trước mất hiệu lực. Spike (c) cho thấy các chuỗi chạy chồng nhau có thể lỗi `otp_expired`, chưa rõ nguyên nhân.
  - Khi 2–3 điện thoại quét cùng mã trong cùng một giây, các lượt thử lại có thể vô hiệu token của nhau, và một máy có thể hết lượt thử lại rồi nhận `PAIRING_UNAVAILABLE`.
  - Code đúng với design. Nhưng test Edge dùng fake, còn QRP-T15 chỉ chạy TC-QRP-04, 09 (a), (d), 19, 21, nên không ca nào kiểm việc nhiều máy đổi cùng một mã qua Auth thật. Mục Rủi ro của design cũng chưa ghi phần còn lại sau lần thử lại.
- Cách sửa nhỏ nhất (tài liệu và kế hoạch kiểm, không sửa code):
  - thêm vào QRP-T15 (TC-QRP-19 hoặc 04) một ca: 2–3 máy quét cùng mã trong khoảng 1 giây, ghi số máy vào được màn PIN;
  - thêm một câu ở mục Rủi ro: "lượt đổi mã chạy chồng cho cùng quán có thể lỗi cả sau lần thử lại; người dùng quét lại".

**CA-09 — non-blocking — Tài liệu chưa theo kịp các sửa của vòng 1**
- (1) design.md:36 (Ranh giới, adapter `redeemCode`) liệt kê "`clearEmployeeCredential`, POST…" nhưng không có bước dừng khi lượt đã bỏ trước lúc POST. Code có bước này ở `devicePairingPort.ts:108` (CB-01/CA-02).
- (2) design.md:138-139 xếp kiểm khóa body (bước 1) trước `verifyIngress` (bước 2). Code từ `5f14f8a` kiểm khóa sau ingress (`handler.ts:636-638`). Hệ quả: request không ký mà có khóa thừa nhận 503 thay vì 400.
- (3) tasks.md:178 (QRP-T10) vẫn ghi "Tên quán tối đa 2 dòng", trong khi DEC-QRP-17 và design.md:279 đã đổi sang dòng "Ghép máy vào quán <tên quán>".
- (4) Nhãn test: `qrPairingFlow.test.tsx:339` ghi "(h1)" nhưng thực ra là nửa đầu của TC-QRP-14 (h2). Nửa sau của (h2) (rời màn tạo quán đã khôi phục rồi mở lại link, 1 yêu cầu đổi mã) dựa vào test (h1) ở `:323`. Không có rủi ro hành vi, vì effect khôi phục ở `App.tsx:78` chỉ chạy một lần.
- (5) Comment `index.ts:95` ("adjust here if it differs") đã cũ sau khi spike đạt.
- Cách sửa: mỗi mục một câu. Sửa (1)–(3) trên nhánh docs. Sửa (4) và (5) bằng cách đổi nhãn hoặc comment khi tiện.

## Đã kiểm và thấy đúng

- **Lưu ý DEC-QRP-19:**
  - Câu ở `PairingQrPanel.tsx:15` trùng từng chữ với QRP-R1, UC-QRP-01 bước 4 và TC-QRP-01, giữ khung vàng.
  - Phần tử `pairing-warning` được vẽ không điều kiện (`:133-135`), nên hiện ở cả năm trạng thái.
  - Test kiểm khi đang tạo mã, khi lỗi và khi tạm dừng (`PairingQrPanel.test.tsx:245, 314, 366`). E2E `qr-pairing-panel.spec.ts:7` dùng chuỗi cố định.
  - Trạng thái `waitingVisible` chưa có assert, nhưng code không có nhánh ẩn lưu ý.
- **Ảnh PNG:**
  - 720 × 960, QR ít nhất 480 px với 4 ô lề, mức M.
  - Khối nội dung căn giữa vẫn nằm trong ảnh khi tiêu đề 2 dòng và origin Preview dài.
  - Vẽ chữ sau `fonts.ready`.
  - Tên file `ghep-may-quan-%04d-HHmm.png` theo giờ quán.
- **Bảng điều phối 9 dòng, đúng thứ tự** (`PairingLinkDispatcher.tsx`):
  - dòng 1 đứng trước dòng 2;
  - dòng 4 và 5 gộp: tạm ngưng thì bỏ token không báo;
  - dòng 6, rồi 7, rồi 8, rồi 9.
  - Bảng chỉ được xét sau effect khôi phục màn tạo quán.
- **Bỏ lượt ghép:**
  - thứ tự: bỏ phía auth, ghi màn đích, lớp che (`zIndex` 10000), rồi tải lại;
  - kết quả về muộn không hiện toast, không chuyển màn, không làm mới query (key, link và ảnh);
  - lượt ảnh đã bỏ không gọi `redeemCode`;
  - trang mới mở màn đích chỉ khi lần đọc phiên đầu trả chưa ghép mà app còn ở màn chào.
- **Tắt cờ:**
  - `replaceState` vẫn chạy;
  - không có port, không có dispatcher;
  - ba câu chữ giữ như cũ (TC-QRP-23 (a)).
- **Mock `issueCode`** nay theo thứ tự của SQL: AUTH_REQUIRED, rồi STORE_SUSPENDED, rồi FORBIDDEN, rồi ROTATION_PENDING (CB-07).
- **Edge:**
  - RPC của luồng ghép đi qua client admin có `boundedFetch` (CB-02);
  - thiếu `SUPABASE_ANON_KEY` thì chỉ tắt phần ghép QR, cấu hình đổi Store Key vẫn lỗi lúc nạp như design.md:136;
  - `429` thì không thử lại;
  - bước kiểm lại thu hồi phiên trước khi trả lỗi.
- **Câu chữ:** mười câu `PAIRING_*`, các câu theo ngữ cảnh Cài đặt, câu khi đang đổi mã, câu khi đọc ảnh, câu ở màn tạo quán, gợi ý trình duyệt nhúng. Không đổi so với vòng 1 và đúng design.
- **UI audit:**
  - `ui-audit/config.json` đặt `VITE_QR_PAIRING=1` cho mọi trạng thái, có thêm `store-pairing-link-invalid` và `pairing-qr-panel`;
  - `runtime.test.mjs` có 40 đích;
  - hash SHA-256 của `ui-audit/config.json`, `api/owner-otp.js`, `package.json`, `package-lock.json` và `scripts/project-preview.mjs` trùng với `ci/release-policy.json`.

## Các lệnh đã chạy

- `npx tsc -b` → exit 0, không có output.
- `npx vitest run` trên `src/app/qrPairingFlow.test.tsx`, `src/app/drawers/admin`, `src/app/pairingImageReader.test.ts`, `src/core`, test adapter supabase/mock của device pairing và pairing attempt storage, `sessionFlow`, `runtimePorts`, `architectureBoundaries` → "Test Files 29 passed (29), Tests 604 passed (604)".
- `node --test scripts/qr-pairing-edge.test.mjs scripts/qr-pairing-gateway.test.mjs scripts/qr-pairing-spike.test.mjs` → tests 19, pass 19, fail 0.
- `node --test ui-audit/runtime.test.mjs scripts/project-preview.test.mjs` → tests 51, pass 51.
- `gh run list --branch feat/qr-device-pairing-20261214`: "POS light CI" (49564724412) và "QR pairing SQL contracts" (49564724456) đều success trên `9ff0289`.
- `gh run view` log SQL: PostgreSQL 16.15, 18/18, 0 skipped.
- Log CI nhẹ: các phase `smoke`, `ui-audit-selftest` và `ui-audit` đều PASS.
- Lệnh git chỉ đọc: `diff`, `show`, `log`, `check-ignore`.

## Giới hạn

- Không chạy Playwright, theo brief. Các bộ `tests/qr-pairing*` không nằm trong POS light CI: phase `smoke` là smoke mặc định với cờ tắt, còn `smoke:qr-pairing` chỉ chạy cục bộ. Phần E2E và UI audit 120/120 tôi dựa vào báo cáo của tác giả và việc đọc spec.
- Không đụng staging. Không chạy lại spike.
- Cột "Nơi hiện thực" trong testplan vẫn "Chưa viết" ở mọi ca trừ TC-QRP-25. Đây là việc của QRP-T12, nên không có gì để đối chiếu với test thật ở cột này.
