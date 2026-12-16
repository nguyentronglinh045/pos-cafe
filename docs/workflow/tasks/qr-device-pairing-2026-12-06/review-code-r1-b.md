Báo cáo reviewer B (bảo mật, quyền và kiểm thử), vòng review code QRP-T14 thứ 1

Báo cáo của subagent reviewer ngày 15/12/2026 được giữ nguyên văn. AI điều phối chỉ bỏ thụt lề khi chuyển, thay đường dẫn tuyệt đối của thư mục nháp bằng `<scratchpad>` và thêm hai dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#review-code-qrp-t14).

VERDICT: CHANGES_REQUESTED

CB-01 — blocking
- Location: src/features/session/sessionFlow.ts:48-61 (`pairStoreByCodeForSession`) together with src/adapters/supabase/devicePairingPort.ts:104-109 (`redeemCode`).
- Spec: spec.md QRP-R5, line 103: "Lượt bị bỏ MUST NOT gửi thêm yêu cầu ghép hay yêu cầu nhận phiên nào". Design, Client step 3 (design.md:239).
- What is wrong: nothing checks for an abandoned attempt between the `ports.auth.getStoreSession()` pre-check (line 53) and `ports.devicePairing.redeemCode(token)` (line 60). `redeemCode` then calls `clearEmployeeCredential`, checks the token format and POSTs to `/api/owner-otp` without checking `isAbandoned`. The only abandoned checks are inside `adoptPairingSession`, which runs after the exchange, and in the mutation's onSuccess/onError.
- Failure scenario:
  1. An unpaired device starts a link or image attempt.
  2. `getStoreSession()` is still waiting on the network. Examples: `getSession()` is waiting on `initializePromise` while it refreshes an expired stored session, or `requirePermissionContract`/`permission_get_store_session` is in flight for a stale session.
  3. The user presses "Quay lại" or "Tạo quán mới". `abandonPairingAttempt` runs and the reload starts.
  4. The old page keeps running JavaScript until it unloads. The pre-check resolves to null (storage now reads as empty), and `redeemCode` sends the redeem POST.
  5. Server side: a `store_pairing_attempts` row is written, `redeem_count` is incremented, and Edge creates an Auth session that the client then refuses in `adoptPairingSession`. That session stays orphaned on the server.
- Test gap: no test can refute this. TC-QRP-07 (f5-h) and (f5-i) start from `redeemCode`; (f6-a) and the image path cover abandons that happen elsewhere. The (f4) Playwright cases hold `redeemCode` or `pairStore` in the mock, not the pre-check.
- Smallest fix: in `redeemCode`, right after `clearEmployeeCredential(client)` and before `exchange`, throw `PAIRING_UNAVAILABLE` when `pairingAttemptStorage(client)?.isAbandoned()` is true. Alternatively, pass `isAbandoned` into `pairStoreByCodeForSession` and check it immediately before `redeemCode`.
- Test to add: hold `GET /auth/v1/user` (or the token refresh, or `permission_get_store_session`), call `abandonPairingAttempt`, release the hold, then assert that the gateway fetch was called 0 times.

CB-02 — non-blocking
- Location: supabase/functions/owner-provisioning/index.ts:133-136 (the `rpc` dependency uses `service`, created at :18-20 with no `boundedFetch`).
- Spec: design.md:146 (step 9, "Lỗi, timeout … thì thu hồi phiên"), design.md:159, TC-QRP-12 (l).
- What is wrong: `pairing_redeem_code` and `pairing_confirm_session` have no timeout in production. The (l) timeout branch is only reachable through the test double.
- Failure scenario: `pairing_confirm_session` hangs. The gate aborts after 15 s and the client gets 503. The Edge isolate keeps waiting, so the step 10 revoke never runs while it waits, and the session is orphaned. No tokens reach anyone.
- Smallest fix: give the pairing path a service client created with `global: { fetch: boundedFetch }` (for example pass `rpc` through `pairingConfig()`), or wrap the two pairing RPC calls in a 12 s abort.

CB-03 — non-blocking
- Location: supabase/functions/owner-provisioning/index.ts:100-101.
- What is wrong: with `POS_CAFE_QR_PAIRING_ENABLED=1` and no `SUPABASE_ANON_KEY`, the throw at module load takes down every owner-provisioning action, not only pairing. This matches `rotationConfig`.
- Fix (optional): return `undefined`, which disables pairing, instead of throwing. Or keep the throw and document it as a deploy precondition in the project-preview README rollout paragraph.

CB-04 — non-blocking
- Location: supabase/functions/owner-provisioning/handler.ts:635.
- Spec: design.md Edge steps, where ingress verification comes first.
- What is wrong: extra body keys get `PAIRING_CODE_INVALID` (400) before `verifyIngress`. An unsigned caller can therefore get a 400 instead of a 503. Impact is small: it reveals that the flag is on, nothing more, and the gate always rebuilds the body.
- Fix: move the key check after `verifyIngress`.

CB-05 — blocking for the QRP-T03 gate (not a code defect)
- Location: tests/contracts/storePairingCode.local.test.mjs, cases TC-QRP-07 (b), 09 (f1) and 09 (f2).
- Spec: tasks.md QRP-T03 "Cách kiểm" and QRP-T15 input ("QRP-T03, T05, T13 đã đạt cục bộ").
- What is wrong: these three concurrency cases were skipped on PGlite and have never run on real PostgreSQL.
- Test quality: (f1) and (f2) use `pg_blocking_pids` and would refute a missing `for share` lock on the store row. 07 (b) cannot refute a missing `for update` on the code row, but the spec does not require that lock.
- Consequence: T03, and with it QRP-T15, must not be marked passed until these cases run on a loopback PostgreSQL that matches tests/contracts/README.md.

CB-06 — non-blocking (report of unverified assumptions; QRP-T01 spike not yet run)
These items depend on the spike, so T05 and T06 stay provisional (tasks.md:48-49):
- `pairingVerifyType = "magiclink"` (index.ts:96), and the `verification_type === "magiclink"` check in pairing.ts.
- The gate's `refreshTokenPattern` `/^[A-Za-z0-9_-]{8,512}$/` (api/owner-otp.js): the shape of real refresh tokens is unconfirmed. If it is wrong, every redeem returns 503 and the Edge session is orphaned, because the gate drops the response after Edge has created the session.
- `admin.signOut(jwt, "local")` revoking only the one session created by `verifyOtp`.
- Presence of the `session_id` claim in magic-link access tokens, and whether the function owner can read `auth.sessions` (issue RPC step 4).
- Whether `generateLink` invalidates the previous unused token, which the retry logic and TC-QRP-25 rely on.
- The shared Auth verify rate limit (the 429 rule).
- The storage wrapper's `storedSessionId`, which relies on `session_id` in the access token. If the claim is absent, every write is recorded as "", and abandon would remove any stored session whose id cannot be read.

CB-07 — non-blocking
- Location: src/adapters/mock/devicePairingPort.ts `issueCode`.
- What is wrong: the mock checks FORBIDDEN before the suspended check. The real SQL raises STORE_SUSPENDED from `permission_current_employee(true)` before the FORBIDDEN check.
- Impact: a suspended store with an employee lacking `settings.manage` gets a different code in mock than in Supabase. The panel is hidden for suspended stores in the UI, so the impact is low.
- Fix: swap the order in the mock.

Checked and found correct
- Token handling:
  - The fragment is read once and `history.replaceState` runs before render, even with the flag off.
  - The token is kept only in memory or React state, and is POSTed only to `/api/owner-otp` with `no-store`, `same-origin` and `redirect: error`, with no authorization or employee header.
  - Non-test code has no `console` calls; the gate and Edge log-leak tests pass.
  - The Playwright (mock) case asserts the token is absent from local/session storage and from the URL.
- Gate (api/owner-otp.js):
  - Checks length ≤ 64, blocks the demo, rebuilds `{action, token}`, signs it with HMAC, uses a 15 s timeout.
  - Forwards only the three success fields after validating them, and only status/code pairs that match; everything else becomes 503.
- Edge pairing.ts:
  - The hash format (`\x` + hex SHA-256 of the UTF-8 token) matches the SQL `digest(convert_to(token,'UTF8'),'sha256')`.
  - storeId, storeNo and keyGeneration are validated; there are at most 2 `generateLink`/`verifyOtp` rounds, with an immediate return on 429.
  - The session is revoked on every failure path once one exists, including the outer catch.
- SQL (store-pairing-code.sql):
  - RLS on both tables; revokes from public, anon, authenticated and service_role.
  - `security definer` with `search_path = pg_catalog`, and every relation schema-qualified.
  - Grants: issue to `authenticated`; redeem and confirm to `service_role`.
  - 300 s expiry; generation and pending checks on both redeem and confirm.
  - Rotation pending is checked before the Auth session check (spec.md:12).
  - 30 attempts per 10 min per network, with the advisory lock, the delete of rows older than 1 h, and counting before insert.
  - IPv4 /32, mapped IPv4 handled, IPv6 /64.
  - `redeem_count` is incremented; only this store's expired codes are deleted.
- `settings.manage` is enforced in the SQL (`configured_employee_permissions`), in the mock `authorize`, and in the UI (drawer permission). `canPair` excludes suspended stores.
- Storage wrapper:
  - Set W semantics, abandon removing only sessions this page wrote, then no-op writes and an empty read; `auth.dispose()` is called.
  - The (f5) tests use the real supabase-js 2.108.1 client.
  - `adoptPairingSession` checks abandon after `initialize()` and again after `setSession`, and signs out locally on install, storeNo or read failures.
- Image import:
  - Size limit of 10,485,760 bytes and header dimension parse (PNG, JPEG SOF walk, GIF, WebP VP8/VP8L/VP8X, BMP) with a 40 MP limit, both before `createImageBitmap`.
  - jsQR is loaded only by dynamic import (also enforced by the TC-QRP-26 architecture test).
  - Decoded text longer than 2048 characters is rejected, followed by the `parsePairingLink` origin allow-list.
  - The image path re-checks `abandoned` after reading and before redeem.
- Clipboard: only `ClipboardItem({"image/png": promise})`, no `writeText`. The PNG export draws only the store name, expiry line and instructions, never a Store Key.
- Build: `VITE_QR_PAIRING=1` only when `VERCEL_ENV=preview`; it is absent from the demo, and `VITE_PUBLIC_APP_ORIGIN` is never set (TC-QRP-23 (c)). The mock test control is installed only for DEV + mock + qrPairing.
- Secrets: the spike prints only shapes, claim facts and error name/status/code, and revokes its sessions in `finally`. Fixtures use synthetic values only (`sb_secret_synthetic_spike_service_key`, unsigned fake JWTs). No real keys appear in the diff.
- Release policy:
  - Every `ci/release-policy.json` `trustedFiles` hash matches `git show HEAD:<path>`; the five updated hashes were also checked with sha256sum.
  - The tarball count change from 378 to 380 is consistent with adding jsqr and qrcode-generator.
- CI: `node --test` includes the new `scripts/qr-pairing-*.test.mjs` files. `tests/qr-pairing` Playwright is not in CI; it has its own config and script, consistent with TC-QRP-23 (e).

Checks run (read-only; nothing in the repo was modified, `git status` is clean)
- `node --test scripts/qr-pairing-edge.test.mjs scripts/qr-pairing-gateway.test.mjs scripts/qr-pairing-spike.test.mjs scripts/project-preview.test.mjs scripts/permission-ci1-intake.test.mjs`: 61/61 pass.
- `npx tsc -b`: exit 0.
- `npx vitest run` on the 13 QR-related files: 150/150 pass.
- Full `npx vitest run --coverage`: 139 files, 1478/1478 pass, lines 93.43% (CI threshold 90), exit 0.
- Hash recompute script over `trustedFiles`: 0 mismatches.
- Playwright specs were read but not run, per the brief. SQL contract tests were not run: they need a loopback PostgreSQL.

Scratch outputs, outside the repo: <scratchpad>\vitest-full.txt and the coverage directory <scratchpad>\cov. Both can be deleted once this review is no longer needed.
