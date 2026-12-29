# Protected frontend Preview

The delivery pipeline is automatic up to one owner approval:

1. A merge to `main` runs `POS light CI` on the push.
2. When that push run succeeds and its commit is still the head of `main`,
   `.github/workflows/frontend-preview.yml` starts by itself (`workflow_run`). It
   takes the source SHA and CI run/attempt from the event and verifies them
   through the API exactly like a manual dispatch. A newer automatic run
   cancels an older one, and a run whose commit is no longer the head of `main`
   is skipped. It follows the project's current `mock` or `supabase`
   configuration and refuses the Store Key rotation flag.
3. Every Preview run, automatic or manual, ends with a health check (stage
   `HEALTH`) on the new deployment URL. It loads the page, finds the entry
   bundle `/assets/index-*.js` and requires that bundle to contain the first
   seven characters of the source SHA and, in `supabase` mode, the staging URL.
   A 200 alone proves nothing, because the SPA rewrite answers 200 for any
   path. It tries three times, 5 seconds apart, then fails the run with
   `FRONTEND_PREVIEW_HEALTH`; the receipt records `healthCheck: "PASS"` and
   `httpStatus: 200`. If Vercel Authentication or password protection is turned
   on for Preview, create exactly one "Protection Bypass for Automation" secret
   on the project. The check sends it in `x-vercel-protection-bypass` to the new
   deployment only and never prints it. Without that secret the run fails at
   `HEALTH` before any request to the deployment. Trusted IP protection would
   block the GitHub runner and is not supported.
4. When that automatic Preview succeeds, `frontend-release.yml` starts by itself
   and stops at the protected Production environment. The owner approves the
   run to publish that SHA. Only the newest source waits: a newer automatic run
   cancels the older one. Do not merge to `main` while an approved release is
   publishing, because the newer run would cancel it mid-publish.

The Preview environment needs no reviewer. Keep its main-only branch policy,
keep "Allow administrators to bypass" off and keep the existing Vercel project
protection. If a reviewer rule is configured, it must name only the owner.
The Production environment keeps its required owner review.

Both workflows still accept a manual dispatch. Use the Preview dispatch for an
approved rotation run (`supabase_rotation`) or another explicit `data_mode`.
Dispatch `supabase_rotation` only after the required backend acceptance and the
independent reviews for that rotation are complete. The UI part of the rotation
acceptance runs on the deployment this dispatch creates. The workflow does not
check this condition; the person dispatching must.
Supply the exact current main SHA and its successful **push** CI run/attempt.
PR CI, an ancestor's CI, or a mock smoke result does not replace those gates.
A manual Preview never starts a release. Use the release dispatch when an
automatic run was cancelled or its approval timed out.

The Preview workflow never promotes a deployment. `frontend-release.yml`
publishes the approved main SHA on `pos-cafe-azure.vercel.app`
as a public demo backed by the same staging database. Its protected Production
environment supplies VERCEL_TOKEN, the secret POS_PUBLIC_DEMO_OTP_INGRESS_KEY
and the public variable POS_PUBLIC_DEMO_CLIENT_KEY. The release verifies staging
readiness and the project/domain, sets Production-only demo variables, then
checks the final domain binding. Automatic Git deployment stays disabled.
To recover from a failed run, inspect its deployment ID and the build outcome.
Each invocation requests a fresh deployment. If a POST may have created a
deployment, find that deployment and verify its outcome before
starting a new approved dispatch.
For an incident after traffic changes, use Vercel Instant Rollback to restore the previous deployment.

`data_mode` is an expectation checked before creating a deployment. It does not
write Vercel settings. Default `mock` requires no `POS_PREVIEW_*` variables.
For both Supabase modes, configure these three public **Config** environment
variables on the pinned Vercel project, with target **Preview only**, no branch
override or custom environment:

| Key | Value |
| --- | --- |
| `POS_PREVIEW_DATA_MODE` | `supabase` |
| `POS_PREVIEW_SUPABASE_URL` | `https://ineckiashpwloncxnbqx.supabase.co` |
| `POS_PREVIEW_SUPABASE_PUBLISHABLE_KEY` | That project's public `sb_publishable_...` key |

For an approved rotation acceptance run, add exactly one more public **Config**
variable, `POS_PREVIEW_OWNER_RECOVERY=1`, scoped to Preview with no branch
override. Dispatch with `data_mode=supabase_rotation`. The workflow requires the
flag in this mode and refuses it in normal `supabase` mode. It records
`ownerRecovery: true` for the validated project configuration. While the flag is
set, automatic Preview runs fail at `CONFIG` before creating a deployment, so a
merge in that window gets no Preview or release until the flag is removed. The fresh build
keeps a later Preview on the same SHA from reusing a bundle built with a
different configuration.
After the build reaches a terminal state, restore the variable to absent and
verify the removal before the next Preview build. If the result is ambiguous,
resolve the deployment status first. A failed or canceled build still requires
restoring the flag.
The flag affects new Preview builds. Existing deployment URLs keep their
compiled UI. The shared Supabase Edge flag separately controls whether the
operation and worker run. For a first rollout, leave it off until the intended UI is visible on the
recorded deployment and the acceptance fixture, two independent sessions and
baseline queue have been verified. Allow the rotation
and mail to drain before restoring the Edge flag to absent. Restoring it also stops
rotation on the public demo.

These values become public browser configuration. Never use a secret/service key.
The deploy helper accepts `plain` rows and dashboard Config rows stored as
`encrypted` with `visibility: config`. It reads the latter by individual ID only
after validating the complete list, the expected keys and their Preview-only scope.
It checks the returned identity and scope, then validates the public values.
Partial lists, duplicate or unexpected `POS_PREVIEW_*` keys, Secret rows and shared
Production scopes fail closed. Existing `VITE_*` and runtime secrets stay outside
the individual reads.
Supported wrappers are `envs` alone, `envs` plus `hiddenProductionEnvCount: 0`,
or `envs` plus a single complete page with `count` equal to the returned rows
and both `next` and `prev` null. Hidden or partial lists are refused.
The build child receives only the validated public Vite values and a small OS
environment allowlist; GitHub and Vercel credentials are excluded.
The build sets `VITE_OWNER_PROVISIONING=1` for the validated `supabase` mode.
The Supabase-backed Protected Preview build and the public demo build also set
`VITE_FORGOT_STORE_KEY=1`, `VITE_FORGOT_OWNER_PIN=1`, `VITE_OWNER_TRANSFER=1` and
`VITE_OWNER_EMAIL_CHANGE=1`. The PIN recovery button still depends on a positive
eligibility response from the Edge function. Ownership transfer and email change
require a verified owner session in the settings drawer.
The public demo gateway forwards the OTP requests of these four flows and of Store
Key rotation, signed with the demo ingress key. Both builds share the staging Edge flags
`POS_CAFE_FORGOT_STORE_KEY_ENABLED`, `POS_CAFE_FORGOT_OWNER_PIN_ENABLED`,
`POS_CAFE_OWNER_TRANSFER_ENABLED` and `POS_CAFE_OWNER_EMAIL_CHANGE_ENABLED`, so
turning a flag off also pauses that flow on the public demo.
The public demo build also sets `VITE_OWNER_RECOVERY=1`, so a verified owner sees
Store Key rotation in the settings drawer. A Protected Preview sets it only in the
opt-in rotation build. Rotation runs only while the shared staging Edge secret
`POS_CAFE_STORE_ROTATION_ACCESS_TOKEN_TTL_SECONDS` is set to the Auth access token
lifetime in seconds. Use a plain positive integer: an empty or malformed value
stops the whole Edge function, including every other owner flow. If the function
fails to start after a change, unset the secret at once.
Keep it set while the public demo offers rotation. To pause
rotation, let open rotations and their mail drain, then unset the secret; the
demo then answers the code request with `A_SEND_UNAVAILABLE`.
For the first forgotten-key rollout on a project, use this sequence on the pinned
staging project. It assumes rotation is not live yet. If the public demo already
offers rotation, pause it as described above before step 1 and set its secret again
after step 5:

1. Verify the T06 schema, the existing Edge function and the signed worker.
   Check that `POS_CAFE_FORGOT_STORE_KEY_ENABLED` and
   `POS_CAFE_STORE_ROTATION_ACCESS_TOKEN_TTL_SECONDS` are both absent.
   An empty rotation value fails startup and does not count as absent.
2. Apply the reviewed SQL in order, using `owner-store-key-rotation.sql`,
   `owner-store-key-rotation-otp.sql`, `owner-store-key-rotation-mail.sql`,
   then `owner-store-key-forgot.sql` and `owner-store-key-forgot-receipt.sql`.
   Verify the service-only RPC grants, the mail queue and cleanup indexes, and
   that the two-argument forgot-key enqueue RPC is absent.
3. Deploy the reviewed `owner-provisioning` bundle with both flags still
   absent. Probe the existing T06 endpoint and verify that a signed worker
   invocation succeeds with the new bundle.
4. Set only `POS_CAFE_FORGOT_STORE_KEY_ENABLED=1`. Verify startup and signed
   worker health again, then create the protected Supabase Preview.
5. Use the protected Preview in both designated browser profiles. The
   same-origin gateway requests keep the Vercel protection cookie. The client
   confirms the receipt after reading the public `202` response and rendering
   the generic status. Verify that a worker run before confirmation leaves the
   request out of the mail queue. Establish the paired POS session before
   requesting the key and compare its session ID after mail delivery. Keep the
   key, email and credentials out of evidence.

For an upgrade from the earlier forgotten-key deployment, verify that legacy
intake and queued/sending forgotten-key mail have drained. Disable only the
forgotten-key flag and verify the drain again before applying
`owner-store-key-forgot-receipt.sql`. The SQL refuses to proceed with a live
legacy queue and clears remaining expired intake addresses. Deploy the new
Edge bundle and protected Preview together using
the same approved source. Probe the T06 and worker paths with recovery paused,
then enable recovery and verify through the new Preview. Cached code and older
Preview URLs receive the unavailable outcome after the cutover. A request
without a successful confirmation uses its initial IP slot and expires on the
existing 90-minute schedule. Repeating confirmation does not use another slot.

For rollback, disable the forgotten-key Edge flag first, check the queued,
sending and unknown mail counts, and roll back the Preview. An already claimed
SMTP send can still complete. Retain the schema and inspect unresolved mail
before any further recovery work. Keep the flag off until the deployed client
and Edge bundle both use receipt confirmation.

For an approved owner PIN recovery rollout, finish the SQL steps above and
apply `owner-forgot-pin.sql`. Check the service-only RPC grants, then deploy the
reviewed Edge bundle with `POS_CAFE_FORGOT_OWNER_PIN_ENABLED` unset. Probe the
existing owner endpoints and signed worker before setting that flag to `1` and
deploying the Protected Preview. Verify delivery to a designated test inbox,
login with the new PIN, rejection of the old PIN, and session revocation on a
second paired POS. For rollback, pause new traffic and inspect the PIN recovery
queue before switching off the Edge flag. The PIN recovery worker also uses this
flag, so resolve or account for queued and in-flight mail before disabling it.

For an approved ownership transfer rollout, take the staging backup and apply
`owner-ownership-transfer.sql` after owner PIN recovery and the Store Key mail
fences above. Verify that the new read, issue, verify and worker RPCs can only
be called by `service_role`. Deploy the reviewed Edge bundle with
`POS_CAFE_OWNER_TRANSFER_ENABLED` unset and probe the existing endpoints and
signed worker. Set the flag to `1` before opening the corresponding Supabase
Protected Preview for acceptance. The public demo uses the same flag.

Use a dedicated test shop, two owner inboxes and two independently paired
devices for TC-OWNER-98(b). Confirm both transfer OTPs and the new account
binding, keep the restricted session opened by A and verify that B's PIN reset
revokes it. During rollback, pause new traffic and account for queued and
in-flight transfer mail. Disabling the flag stops the transfer mail lane and
leaves completed transfers in place.

For an approved independent owner email change rollout, back up staging and apply
`owner-email-change.sql` after `owner-ownership-transfer.sql`. Verify that only
`service_role` has execute access to the seven public email change RPCs, including the read-only 24-hour receipt. Deploy
the reviewed Edge with `POS_CAFE_OWNER_EMAIL_CHANGE_ENABLED` unset and verify
the existing signed worker before enabling the flag and Supabase Protected
Preview. Use two shops with the same owner and a third independent shop.
Before disabling the flag, pause new requests and reconcile queued and in-flight
OTP and notice mail. The flag also controls the scheduled email worker.

For an approved QR device pairing rollout, apply `store-pairing-code.sql` after
the T06 owner-provisioning bundle and `owner-store-key-rotation.sql`. Verify
that only `authenticated` can execute `permission_issue_pairing_code`, that only
`service_role` can execute `pairing_redeem_code` and `pairing_confirm_session`,
and that no API role can read or write `private.store_pairing_codes` or
`private.store_pairing_attempts`. Deploy the reviewed Edge bundle with
`POS_CAFE_QR_PAIRING_ENABLED` unset and probe the existing endpoints before
setting that flag to `1`. For rollback, unset the Edge flag; dropping the five
functions (two private helpers, three public entry points) and two tables
removes only short-lived codes and attempt rows.

The Vercel function `/api/owner-otp` also needs the following Preview-only
runtime variables for the signed OTP request:

| Key | Value |
| --- | --- |
| `POS_CAFE_OTP_INGRESS_KEY` | The same base64 key as the Supabase staging Edge secret |
| `POS_CAFE_OWNER_SUPABASE_PROJECT_REF` | `ineckiashpwloncxnbqx` |
| `POS_CAFE_OWNER_SUPABASE_PUBLISHABLE_KEY` | Same value as `POS_PREVIEW_SUPABASE_PUBLISHABLE_KEY` |

Keep the ingress key in the function environment. It is excluded from the
Vite build environment.

The deploy helper first verifies main, CI, canonical trusted files, GitHub
environment protection, pinned Vercel project and routing. Functional mode also
checks public Auth settings (email enabled, public signup disabled, auto-confirm) and
the read-only permission contract (versions 2/1) on the pinned Supabase project.
It then creates at most one Preview, polls only that ID, and checks source,
routing, protection and configuration again. The receipt excludes credentials
and reports application smoke as `NOT_RUN`; verify the actual deployed browser
flows separately. A protected page returning an HTTP success is insufficient.

If a run fails, inspect its finite stage/code and the created deployment ID,
if known. A timeout or lost POST response may still have created a deployment.
Do not repeat the workflow until that outcome and the underlying cause are
resolved. Keep raw backend receipts bound to their original source; never
rename old evidence to the main merge SHA.
