Báo cáo reviewer A (nghiệp vụ và nhất quán spec), vòng review code QRP-T14 thứ 1

Báo cáo của subagent reviewer ngày 15/12/2026 được giữ nguyên văn. AI điều phối chỉ bỏ thụt lề khi chuyển, thay đường dẫn tuyệt đối của thư mục nháp bằng `<scratchpad>` và thêm hai dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#review-code-qrp-t14).

VERDICT: CHANGES_REQUESTED

Reviewer A (business behaviour and spec consistency), round 1, QRP-T14. Candidate: `feat/qr-device-pairing-20261214`, base 6f17840, HEAD 4a06005. All paths below are relative to the worktree root `D:/Workspace/pos-cafe/.claude/worktrees/reverent-dijkstra-8bfc5f`.

## Findings

**CA-01 — BLOCKING — The PNG title is missing the "Ghép máy vào quán" prefix**
- Where:
  - `src/app/drawers/admin/pairingQrImage.ts:91` (`PairingImageText = { storeName, expiryLine }`)
  - `src/app/drawers/admin/pairingQrImage.ts:107` (`wrapCanvasText(measure, text.storeName, width, 2)`)
  - `src/app/drawers/admin/PairingQrPanel.tsx:68` passes the raw display name.
- Spec reference: usecases.md:83, UC-QRP-02 main flow step 2. The image must contain the exact line "Ghép máy vào quán <tên quán>".
- What is wrong: the image draws only the store name. A grep of src/ and tests/ finds no "Ghép máy vào quán".
- Spec conflict to note: spec.md:72 (QRP-R3) and design.md:278 only say "tên quán". So the approved documents disagree, and the use case is the only place that gives the exact text.
- Why the tests cannot catch it: the TC-QRP-05 unit test in `pairingQrImage.test.ts` checks that the drawn texts equal `[...nameLines, expiryLine, ...instructionLines]`, built from the same input. So it passes with or without the prefix. The E2E test `tests/qr-pairing/qr-pairing-image.spec.ts` only checks that the store name is present.
- Smallest fix: draw `Ghép máy vào quán ${storeName}`, wrapped to at most 2 lines with "…". Assert the literal prefix in the unit test, including the 120-character name case.
- Alternative: Linh decides that the use case wording is not binding and updates usecases.md:83 to match QRP-R3. Either way it needs an explicit decision.

**CA-02 — non-blocking — An abandoned attempt can still send the redeem request**
- Where:
  - `src/features/session/sessionFlow.ts`, `pairStoreByCodeForSession`: pre-check `getStoreSession()`, then `devicePairing.redeemCode(...)`.
  - `src/adapters/supabase/devicePairingPort.ts`, `redeemCode`: `clearEmployeeCredential`, then `POST /api/owner-otp`.
- Spec reference: QRP-R5, "Lượt bị bỏ MUST NOT gửi thêm yêu cầu ghép".
- What is wrong: there is no abandoned check between the pre-check and the gateway POST. The abandoned check only happens later, in `authRepo.adoptPairingSession` (before and after `setSession`).
- Failure scenario: if `getStoreSession()` is slow (for example `auth.initialize` or a token refresh is still pending), the user can press "Quay lại". The abandon and reload start, but the POST is still sent, and the code is redeemed on the server even though the result is thrown away.
- Impact: no session leaks (f5-h covers this), but a rate-limit attempt is spent and a request is sent against the requirement.
- Smallest fix: pass `isAbandoned` into `pairStoreByCodeForSession` and check it right before `redeemCode`. Or have the adapter check the storage wrapper's abandoned flag right before `fetch`. Add a unit test that holds `getStoreSession`, abandons, then asserts zero gateway calls.

**CA-03 — non-blocking, needs Linh's decision — Flag off keeps the old key flow (known decision 2)**
- Where:
  - `src/app/screens/StorePairingScreen.tsx`: the shared attempt and abandon-reload are used only when `qrPairing` is on (around lines 60 and 93).
  - `src/adapters/supabase/pairingAttemptStorage.ts` is a passthrough when the flag is off.
- Spec reference:
  - proposal.md:28, QRP-R4/R5 and the design "Client" section describe one attempt per tab and the abandon/reload unconditionally, including the scenario "Lượt cũ đã ghi phiên trước khi bấm nút" for the key flow.
  - QRP-R11 hides only the feature UI behind the flag.
- Impact: with the flag off (the public demo until T16), the old race on the key flow stays: leaving during a key attempt can still land in a paired session later.
- Fix options:
  - Write the decision into design.md as "flag-off = behaviour before the change".
  - Or turn on the attempt/abandon path for the key flow without the flag.

**CA-04 — non-blocking — Coverage gaps where a wrong implementation would still pass**
- TC-QRP-14 cases with no explicit test:
  - (b): a paired device inside POS with staff signed in gets the "đã ghép" toast and the staff session is not touched.
  - (h3), (h4) at the client/dispatch level (they exist only as adapter tests in `devicePairingPort.test.ts:125`).
  - The second half of (h2): refreshing the session query after PAIRING_UNAVAILABLE when the attempt was not abandoned.
- f6-a does not assert that no query refresh happens after an abandon. `useSessionFlow.ts:74-77` would pass even if the `isAbandoned` guard were removed.
- From reading the code, the paths look correct (the paired check runs before the createStore check, and the onError guard exists). The tests just cannot refute a regression.
- Fix: add jsdom tests in `src/app/qrPairingFlow.test.tsx` for 14(b), 14(h2) and 14(h3)/(h4), and assert the refetch count in f6-a.

**CA-05 — non-blocking — Parts that rest on the unverified magic-link assumption (known decision 10)**
Each of these must stay marked provisional until QRP-T05/T06 are verified on real staging:
- `pairingVerifyType = "magiclink"` and the verification_type check in `supabase/functions/owner-provisioning/pairing.ts`.
- The refreshToken regex `^[A-Za-z0-9_-]{8,512}$` in `api/owner-otp.js`.
- The storage wrapper's W set in `pairingAttemptStorage.ts`, which needs a `session_id` claim in magic-link access tokens.
- SQL issue step 4 in `supabase/candidate/store-pairing-code.sql`, which needs the definer owner to be able to read `auth.sessions`.
Also (known decision 9): TC-QRP-07(b), 09(f1) and 09(f2) live in `tests/contracts/storePairingCode.local.test.mjs` but were not run (they need local PostgreSQL), so T03 cannot pass yet.

**CA-06 — non-blocking, quality — Time helpers are duplicated**
- `src/core/pairingLink.ts` has its own `resolvePairingTimeZone`, `formatPairingExpiry*`, `pairingImageFileName`, `formatPairingCountdown` and `pairingRemainingMs` (lines 82-124). `src/core/pairingPanelTime.ts` has the same set.
- The panel imports from `pairingLink.ts`; the lifecycle hook imports from `pairingPanelTime.ts`. The two copies can drift.
- Fix: keep one module.

## Known decisions
- 1 (row 7 before row 8): matches the order of the design dispatch table. Accepted. The status text is overwritten while an attempt runs and cleared when it ends.
- 2: see CA-03.
- 3, 4, 5 and 6: consistent with the spec and use cases. For 6, jsQR loads only after a file is chosen, which satisfies "chỉ tải khi bấm nút".
- 9: see CA-05.
- 10: see CA-05.
- The other known decisions: I found no conflict with the spec.

## Checked and correct
- Every exact Vietnamese text in `src/core/pairingErrors.ts` matches the design: the 10 PAIRING_* codes, the Settings messages, the redeem status, "Đang đọc mã…", the create-store toast, the embedded-browser hint and its regex. Also correct:
  - the panel's stopped/error/copy/download texts;
  - the landing instructions;
  - the reload overlay ("Đang tải lại…", one "Tải lại" button, zIndex 10000);
  - the session-loss notice for both flag states.
- Fragment handling:
  - malformed if any extra parameter;
  - a length check of 2048 runs before the URL parser (spy test);
  - origin, path, search and credentials are checked;
  - `replaceState` runs even with the flag off, so no token stays in the URL or in storage (mock E2E).
- Dispatch rows 1-9, in order:
  - reloading drops the link;
  - re-pairing a store shows the ALREADY toast;
  - pending waits;
  - error drops silently;
  - paired drops, with a toast unless the store is suspended;
  - createStore shows its toast;
  - malformed goes to error;
  - a running attempt drops the link;
  - otherwise a link attempt starts.
  - The create-store restore runs first: the dispatcher renders after ActiveApp.
- One attempt per tab:
  - controls and Enter are disabled;
  - the key field and the exits stay usable (f2);
  - abandon order is auth abandon, target, overlay, reload;
  - storage write failures are tolerated (f4-g);
  - an action after a finished attempt changes screen without reload (f4-d/e).
- Storage wrapper: it removes only sessions written after the attempt started, and the f5-a through f5-i cases match the design.
- Panel lifecycle:
  - 5 states and one call in flight;
  - at expiry it refreshes if visible, otherwise it waits for the tab to show again;
  - it stops after 30 minutes without interaction (pointerdown/keydown on `settings-drawer`, testId confirmed in `PortalDrawer`);
  - unmount aborts;
  - the error state needs a manual "Thử lại";
  - the 20 s deadline covers the whole call (18 f-a/b/c).
- PNG:
  - 720×960, QR at least 480 px with a 4-cell margin, level M;
  - waits for `fonts.ready`;
  - name wrapped to 2 lines with "…";
  - expiry line with date;
  - file name `ghep-may-quan-%04d-HHmm.png` in the store's time zone;
  - copy uses `ClipboardItem` with a promised blob, plus a fallback toast.
  - Only the CA-01 title text is wrong.
- Image import: order is size, decoder load, header dimensions, the 40 MP limit, raster at most 1600 px, jsQR, the 2048 limit, then the parser. The header readers for PNG, JPEG, GIF, WebP and BMP match the design.
- Gateway, Edge function and SQL:
  - the gateway checks the token first, blocks the demo, rebuilds the body and has a 15 s timeout;
  - the Edge function retries once, never retries on 429, confirms then revokes, and refuses extra body keys;
  - SQL: issue order, redeem rate limit (30 per 10 min per IPv4/32 or IPv6/64, with IPv4-mapped normalisation), advisory lock, and confirm re-check without writing.
- Flags:
  - the device pairing port exists only when VITE_QR_PAIRING is on;
  - mock test control only in DEV + flag + mock mode;
  - the Preview build sets VITE_QR_PAIRING=1 and never sets VITE_PUBLIC_APP_ORIGIN;
  - the public demo build does not inherit either value (TC-QRP-23(c)).

## Checks run
I modified nothing in the repository; git status is clean after the checks.
- `npx vitest run src/app/qrPairingFlow.test.tsx src/app/drawers/admin/PairingQrPanel.test.tsx src/app/drawers/admin/pairingQrImage.test.ts src/app/pairingImageReader.test.ts src/core src/adapters/supabase/devicePairingPort.test.ts src/adapters/supabase/pairingAttemptStorage.test.ts src/adapters/mock/devicePairingPort.test.ts src/features/session/sessionFlow.test.ts src/app/runtimePorts.test.ts src/architectureBoundaries.test.ts` → "Test Files 23 passed (23), Tests 568 passed (568)".
- `node --test scripts/qr-pairing-edge.test.mjs scripts/qr-pairing-gateway.test.mjs scripts/qr-pairing-spike.test.mjs` → tests 18, pass 18, fail 0.
- `npx tsc -b` → exit 0, no output.
- Read-only git commands: `git log`, `git diff --stat` and `git diff 6f17840..HEAD` per file, plus greps.
- Not run: Playwright (not allowed by the brief) and the PostgreSQL contract tests (need a local DB).
