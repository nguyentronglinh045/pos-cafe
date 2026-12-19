> **Đối chiếu xuất bản 25/10/2026.** Các mục “hiện hành”18/23-10 bên dưới là checkpoint của nguồn lúc đó. M24 ngày24/10 thay gate full-backend-before-merge riêng cho tích hợp mã; điều kiện đủ gate trước functional deployment vẫn giữ. A18 hoãn thực thi HP1, D19 điều chỉnh kiểm chứng/bàn giao; không xóa nghĩa vụ nghiệm thu. Các grant/counter/cutoff cũ không mở lại. [Nguồn, trạng thái và giới hạn](../../../docs/workflow/tasks/docs-wip-publication-2026-10-25.md). Các yêu cầu SHALL/expected bên dưới được giữ; không đổi để hợp thức hóa code.

# Kiểm chứng pipeline

## Linter và quét secret — 17/12/2026

| TC | Kiểm chứng | Oracle |
| --- | --- | --- |
| LQ-T01 | Lượt `Lint` thật trên PR và `main`; chạy ESLint trên máy với cấu hình mới trước khi sửa | CI đạt khi 0 lỗi. Trên máy, lượt trước khi sửa báo lỗi và lệnh thoát khác 0. |
| LQ-T02 | Đọc `eslint.config.js` và mọi chỗ tắt quy tắc theo dòng | Mỗi quy tắc nới có chú thích lý do; mỗi chỗ tắt theo dòng có lý do sau `--`; `reportUnusedDisableDirectives` là `error`. |
| LQ-T03 | Lượt `Secret scan` trên PR khi chưa có `.gitleaksignore`, sau khi có, và trên `main` | Lượt đầu đỏ, có phát hiện với giá trị đã che; hai lượt sau đạt; log không chứa giá trị gốc. |
| LQ-T04 | Đọc `.gitleaksignore` | Mỗi dấu vân tay nằm dưới một nhóm có lý do; số dấu vân tay khớp số phát hiện đã phân loại. |
| LQ-T05 | Đọc cài đặt qua API GitHub | Đúng sáu check bắt buộc, nhánh phải cập nhật trước khi merge; secret scanning và push protection bật. |
| LQ-T06 | Chạy jscpd theo `.jscpd.json` rồi chạy `scripts/jscpd-recount.mjs`; đối chiếu vị trí dòng của cả hai phía với nội dung file | Báo cáo có số file, số đoạn trùng, tỷ lệ của jscpd. Script liệt kê mọi phía có vị trí không hợp lệ và không đếm dòng ngoài file. Không có oracle "dưới ngưỡng". |

Theo LQ-T02, `main@cf03111` chưa đạt: 11 chỗ tắt PR #110 thêm có lý do, 4 chỗ có từ trước thì chưa. Chưa có lượt CI nào đỏ vì lint, chưa có lượt quét theo lịch hằng tuần, và push protection chưa được thử bằng một lần push thật. LQ-T02 và LQ-T04 là kiểm bằng cách đọc, không có test tự động.

## CI song song, quét bảo mật, giám sát, container — 17/12/2026

| TC | Kiểm chứng | Oracle |
| --- | --- | --- |
| LV-T01 | Phân 18 bước vào ba làn; gộp ba bản tóm tắt đúng; thiếu làn, khác nguồn, khác attempt, một bước hỏng | Hợp các làn đủ 18 bước; bản gộp đúng định dạng cũ; mọi trường hợp sai không cho kết quả đạt. Test Node trong `scripts/project-ci-results.test.mjs`. |
| LV-T02 | Lượt CI thật trên PR và `main`, có lượt một làn hỏng | Check bắt buộc đạt khi ba làn đạt và đỏ khi một làn đỏ. |
| LV-T03 | Log lỗi của `ui-tools` và `ui-audit` có chuỗi riêng tư giả | Chỉ có các trường LV04 cho phép; không có chuỗi riêng tư. Test Node cùng file. |
| LV-T04 | Chạy lặp làn `ui`, đếm kết quả bước `ui-tools`, trước và sau khi sửa test watcher (bằng chứng sửa lỗi, không gắn yêu cầu riêng) | Trước khi sửa có lượt hỏng ở đúng test; sau khi sửa không còn trong số lượt đã chạy. |
| LV-T05 | `Security scan` trên PR và `main` | Hai lượt CodeQL phân tích xong và ghi cảnh báo; `npm audit` đạt theo ngưỡng LV05. Không phải oracle "không có cảnh báo". |
| LV-T06 | Giám sát với phản hồi đúng, lỗi từng phép kiểm, lỗi tạm thời, issue đã mở, phục hồi | Mở tối đa một issue, đóng khi phục hồi, không in URL backend hay khóa. Test Node `scripts/project-monitor.test.mjs` và lượt chạy tay với bản demo thật. |
| LV-T07 | Build và chạy image trong CI; đọc `Dockerfile` | CI: user không phải root, trang chủ, bundle, route SPA và hai trường hợp 404 đạt. Đọc file: image nền ghim digest, biến Supabase để trống. |

LV-T05 chưa gồm lượt theo lịch. LV-T06 có 10 lượt theo lịch từ 17/12 tới 19/12/2026, đều đạt, nhưng chưa gồm việc mở issue thật. Với job gộp, test Node chỉ kiểm workflow có `always()` và hành vi gộp; chưa có lượt thật nào mà một làn bị hủy riêng. LV08 là điều kiện vận hành, không có test.

## Preview tự động — 17/12/2026

Với Preview, bước dispatch tay và người duyệt trong FP-T08 và CD-02 không còn áp: Preview tự động không chờ dispatch hay người duyệt (xem CICD-09). Tiền đề "sau full backend/oracle/review" của FP-T08 không còn áp cho Preview tự động: ngày 17/12/2026 Linh chọn "Bỏ cho Preview" khi được hỏi về Preview tự động ở [Q-CD-AUTO-01](../../../docs/workflow/tasks/project-cd-auto-preview-2026-12-17.md#q-cd-auto-01); với lượt Preview chạy tay, từ [Q-CD-AUTO-02](../../../docs/workflow/tasks/project-cicd-level5-2026-12-17.md#q-cd-auto-02) tiền đề này chỉ còn áp cho `supabase_rotation`. Bước kiểm browser functional của FP-T08 vẫn là nghĩa vụ mở; application smoke vẫn NOT_RUN. CD-02 vẫn áp cho môi trường production.

| TC | Kiểm chứng | Oracle |
| --- | --- | --- |
| AP-T01 | Sự kiện `workflow_run` hợp lệ và sai (action, run id, attempt, nguồn, lượt CI, ngữ cảnh); dispatch tay đặt `data_mode: auto` | Lượt hợp lệ lấy đúng SHA/lượt CI; mọi lỗi dừng trước POST (`CONTEXT`, `CI`). Test Node "automatic Preview takes source and CI…", "automatic Preview context and CI run fail closed…". |
| AP-T02 | Environment Preview không reviewer, chỉ owner, reviewer khác, thêm nhánh, admin bypass | Hai cấu hình đầu được nhận; còn lại `PREVIEW_GUARD` trước request provider. Test Node "Preview accepts no reviewer or exactly the owner…". |
| AP-T03 | Lượt tự động với cấu hình mock, supabase, khóa mã hóa; cờ rotation, cấu hình thiếu; cấu hình đổi chế độ trong lúc chạy | Theo đúng cấu hình; cờ rotation và cấu hình thiếu dừng `CONFIG` trước POST; đổi chế độ bị phát hiện ở `RECHECK` sau đúng một POST, báo `CONFIG`, không `COMPLETE`. Test Node "automatic Preview takes source…", "automatic Preview refuses the rotation flag…". |
| AP-T04 | Trang và bundle đúng; 404, không có script, bundle là HTML, sai SHA, thiếu URL staging, lỗi mạng, lần đầu 503; bảo vệ có một, không có, hai hoặc bypass sai dạng | Đúng thì PASS; sai thì `HEALTH` sau 3 lần, không `COMPLETE`; 503 lần đầu rồi đúng thì PASS; bypass chỉ gửi tới host mới, không có trong receipt, cấu hình sai báo `HEALTH` không request. Ba test Node về health check và kiểm đột biến. |
| AP-T05 | Public demo nhận lượt Preview tự động, chọn lượt CI push; nhận dispatch và `workflow_run`, từ chối sự kiện khác | Test Node "automatic release starts only from a successful automatic Preview…", "public demo accepts a manual or automatic main run…". |
| AP-T06 | Lượt thật đầu tiên sau merge: CI push trên `main` rồi Preview tự động | Preview READY, đủ chặng tới `HEALTH`, receipt `healthCheck: PASS`; ghi thời gian từ push. |
| AP-T07 | Public demo tự khởi động sau AP-T06 | Preflight đạt, job `approval` chờ môi trường production. |

Điều kiện trigger, hủy lượt và concurrency nằm trong YAML, không có test Node; kiểm bằng đọc workflow. AP-T06/AP-T07 chỉ chứng minh phần kích hoạt; việc hủy lượt cũ chưa được quan sát trên lượt thật.

## Image hook/JWT regression — 23/10/2026

| TC | Kiểm chứng | Oracle |
| --- | --- | --- |
| IH-T01 | Actual Vitest beforeAll throw và test skipped | Hook origin/fileline/step được giữ; không lấy skipped metadata làm primary. |
| IH-T02 | Unknown primary và known cleanup failure; malformed/extra/out-of-bounds diagnostics | Primary unknown0; cleanup riêng; closed numeric projection, không rawsecret/JWT/stack. |
| IH-T03 | Actual helper với HS/EC/RSA signatures và owned Auth verifier | Exact request scope/timeout/id/claims; pairHS256/no kid, sameclaims/iat, onlyexpdiff. |
| IH-T04 | Foreign sub/role/aud, unknownalg, badsignature, extraJWTsegment, HTTPerror/idmismatch/invalidJSON/transport | Reject with bounded subreason; no minted pair, no key/header leak. |
| IH-T05 | Fresh fullCI và wholeT04 trên frozen repaired source | Không import PASS cũ; actual200bytes/expired401/noeffects giữ nguyên; strict receipt+source+reclaim trước profile sau. |

Local63/63 và reporter4original+7diagnostic/20mutations+actualbeforeAll PASS là regression evidence, chưa phải wholeT04 PASS.


## Functional Preview — 23/10/2026

| TC | Bước/dữ liệu | Kết quả |
| --- | --- | --- |
| FP-T01 | Mock với nhóm POS vắng; functional với đúng ba public config pinned | Build mock/functional đúng mode; child chỉ OS/Vite allowlist, không token/NODE_OPTIONS/oldVITE. |
| FP-T02 | Thiếu/trùng/thừa/case variant; URL khác; secret/JWT; API wrapper/pagination sai;256/257row | Chỉ danh sách đầy đủ và ba public config đúng hợp đồng được nhận; sai dừng CONFIG, zero deployment POST. |
| FP-T03 | Encrypted/sharedProduction/branch/custom/security/configuration override; getter value VITE cũ ném lỗi nếu đọc | Từ chối override; không đọc value VITE cũ; zero backend/deployment call. |
| FP-T04 | data_mode sai/thiếu legacy/mismatch config; source/CI/pins/protection sai | Legacy mock hoạt động, expectation mismatch hoặc guard sai dừng trước POST; giữ regression guards cũ. |
| FP-T05 | Auth settings đúng và RPC2/1 với public key | Chỉ key public tới inecki, token GitHub/Vercel chỉ đúng host; một deployment POST không env/target/settings. |
| FP-T06 | Auth/RPC thiếu/sai; oversized/redirect/transport/deadline | READINESS, zero deployment POST/no retry, không raw body/key/token. |
| FP-T07 | Sau READY config drift hoặc main/routing/protection/source drift; mất response create | Fail hữu hạn, không POST lần hai; ghi outcome thật, không gọi app smoke PASS. |
| FP-T08 | Sau full backend/oracle/review, main push CI đạt; dispatch protected Preview functional | API xác thực/config/readiness thực, READY đúng main SHA/targetnull/protection; kiểm browser dùng DB mới và luồng đã chọn bằng TEST data, không claim Production. |

Run local Node24 target tests và release-policy canonical verification; CI chốt source chạy toàn inventory. Full35stages/760required identities và oracle bổ sung theo testplan phân quyền/PIN không được thay bằng các test deployment này. Raw backend receipts H khác main mergeM phải giữ source thật và có review cầu nối; drift làm dừng.

| TC | Nhóm và bước | Kết quả bắt buộc |
| --- | --- | --- |
| CI-01 | Parse trigger/permissions/pins; mô phỏng push code, docs, PR/fork | Code/PR đúng; docs push ngoài trigger; không secrets/write/PR-target |
| CI-02 | Reporter nhận report thật success/fail/skip/retry/empty/malformed và fake token/free-text | Counts đúng; missing/only/retry/fail không PASS; không phản chiếu secret/raw |
| CI-03 | Controller child exit khác0, timeout/output overflow/resource cap/process còn sống | Dừng phase sau, terminate owned children, safe fixed error, overall FAIL/ERROR |
| CI-04 | Actual public GitHub CI trên exact commit | npm lock/build/coverage/unit/tooling/Node/smoke/UI đều chạy; summary gắn đúng SHA/run; scopes rõ |
| CI-05 | Giữ nguyên mock smoke matrix/applicability skips và UI baseline | Không giảm project/test/screen; selftest23/OK trước audit, 0 findings mới để PASS |
| CI-06 | Backend guard nhận POS/CI lịch sử và từ chối repo khác/nonmanual/WSL/source drift | Trusted cases đúng, mọi bypass bị chặn trước effect |
| CI-07 | Actual manual backend pilot | Readback limits/isolation/ownership đúng, đủ4cases/source, safe output + teardown đạt; nếu lỗi ghi phase thật |
| CI-08 | Partition pure tooling / real-backend tooling | Giữ567discovery,566requiredlight,exact1manualpending; duplicate/missing/other skip/todo/fail/manual accidental execution đều reject; backend NOT_RUN tách rõ |
| CD-01 | SHA/run invalid, run repo/event/commit/workflow không khớp hoặc fail/cancelled | Preflight BLOCKED, không credential/deploy |
| CD-02 | Environment absent/no reviewer/no permission | BLOCKED trước protected execution; không tự nhận environment mới là đã protected |
| CD-03 | Production enable false hoặc chưa approve | 0 deploy/promote/alias/network mutation; test bằng stub và workflow kiểm guard |
| CD-04 | Kiểm exact bootstrap diff/provider trigger trước online integration | Tooling-only, không merge app evidence, auto deployment chặn, refs đúng |
| EV-01 | Đối chiếu immutable candidate/test report/run links/resources/review | Không stale PASS; đủ hai reviewer cuối; evidence refs giữ nguyên |

Negative cases bắt buộc bổ sung: PR head khác merge SHA; source drift sau child; reuse capture/report cũ; report thiếu một source file hoặc Playwright case/project; checker bytes khác dù run cùng path/SHA; sai CI attempt, fork/PR event; reviewer khác owner/admin bypass/allowed refs rộng; mọi enable input/env vẫn 0 deployment calls. Safe diagnostic SHALL chỉ giữ enum/counters và tối đa32 failed src/tests paths đúng source Git inventory; fake token trong message/title/stack, unknown enum/report field hoặc path ngoài inventory SHALL không xuất public. Diagnostic không thay statusFAIL và thiếu report không được đoán PASS. Supervisor POS và repo CI cũ phải đi xuyên intake/policy/worker/evidence, unknown repo fail trước effect.

Local tests dùng Node built-ins và dependency đã có nếu cần; không tạo WSL hoặc DB. Các phép thật GitHub chỉ chạy sau candidate/review/estimate và theo quyền setup đã giao; production release bị cấm. Mock/stub checks không thay actual CI/backend hoặc environment protection readback.

Chẩn đoán bổ sung sau CI6/backend1: kiểm riêng output-limit, deadline và monitor IO-refusal; giữ block code đầu tiên, signal hữu hạn, không phản chiếu arbitrary error.code/message. Kiểm publicSummary chỉ giữ các counters free/memory/PIDs/OOM đã định nghĩa. Backend fake source-clone error status128 phải ra source-tools/SOURCE_CLONE/git/COMMAND_FAILED, vẫn close và không chứa fake secret trong lỗi/stderr; giá trị operation/command/code ngoài allowlist bị loại. Đây không phải actual backend PASS.

Sau CI7/backend2: kiểm unit có LimitCORE=0 và parser từ chối soft/hard unlimited hoặc thiếu field; allocation facts chỉ numeric và deduplicate roots, phân biệt core filenames cố định. Backend facts lọc metric ngoài allowlist/negative/raw. CLI archive test nhận đúng hai binaries135.915.138B, từ chối thiếu/duplicate/traversal/extra/symlink; tổng unpack cap256MiB giữ nguyên. Official Node archive metadata195.269.495B/5.729entries được parser cũ nhận, Supabase archive cũ bị từ chối dù hash đúng; không gọi metadata Windows là actual Linux/backend PASS.

TC-CICD-DIAG17 (CICD-02/03/04): preflight đúng1case desktop gốc PASS, thiếu/sai case/retry/skip/hookerror phải reject và subset không qua fullsmoke; failed Playwright report chỉ xuất knownfile/count/line/ordinal, rawfake secret và privatepath bị loại. EdgeSRI và cleanupunmount failure giữ độc lập finitecode; D12PASS fixture + outercleanupfalse/nonnullcleanupFailure phải reject. Actual11phasefullCI và actualT09/T10 vẫn cần sourcecuối, không dùng unitfixture để nhậnPASS.

TC-CICD-DIAG18 (CICD-02/03): nested failed Playwright report phân loại đúng7finite API/fixture stages; chỉ knownfailedsource có positive bounded line/column; publicSummary giữ finite values, loại fake secret/URL/privatepath/unknownfile. Không dùng diagnostic để nhận subset hoặc failed run PASS.

TC-CICD-CORE18 (CICD-04): shared restore after stopped/empty exactunit, backend recipe LimitCORE0 + daemon/container ulimit0, supervisor/harness readback; arbitrary unit, pipe/nonzero/missing/duplicate flag phải refuse. Actual backend mới phải kiểm cache20 exactpins/unknownversion rejection và cleanuptrue, không dùng fixture PASS thay D12.

Candidate18 bị hai reviewer CHANGES_REQUESTED trước publication vì Docker default-ulimit có thể bị từng container override. Candidate18a thêm actual /proc/<State.Pid>/limits cho đủ12runningservices với12PID riêng: hard/soft đều0, patternregular; missing/readerror/EACCES/nonzero/stopped/invalidPID/duplicatePID/incompleteinventory đều refuse. Envelope bắt buộc containersCoreDisabled=true, thiếu field cũng reject. Short-lived bundle chỉ claim explicitulimit configuration+regularkernelpattern, không giả vờ có running-process snapshot sau khi nó đã kết thúc. Chưa Linuxbackend readbackPASS trước lượt18a mới.

TC-CICD-DIAG19/CACHE19/CLEAN19 (CICD-02/03/04): observer step reporter finite knownsource/selector/API/category/time, no status override and no subsetPASS; optionalmetadata-only exactdeclared3pins/regularfile/metadataSRI+deps/contenthash+bytes, notinstalledcounts; requiredmissing/unknown/symlink/SRIbad refuse; recursiveunmounttree outside/prefixescape/wrongloop/root reject, finiteumount reasons no raw. Actual fullCI/backend sourcecuối vẫn pending.

Candidate19 bị package reviewer CHANGES_REQUESTED trước publish: metadata-only files có thể làm totalfiles>0 dù root versiondir trống. Candidate19a thêm counter riêng chỉ tăng khi đọc installedfile của expectedroot, bắt buộc rootFiles>0; metadata không tăng counter. Regression rootdir trống+optionalregistry cóbytes phải reject. Không dùng optionalmetadata làm evidence root package đã installed.

TC-CICD-TRACE21 (CICD-03): parse actual v1.60 console/pageError/network shapes; fake token/URL/privatepath/unknown source không export, known Git source coordinates chỉ observed generated-module facts. Tạo ZIP fixture có CRC thật, chạy unzip thực -Z1/-p và xác nhận resource file không extract. Missing/outside/duplicate/corrupt ZIP, malformed JSONL, decoded>16MiB hoặc events>10000 đều TRACE_UNAVAILABLE; FAIL không đổi. Kiểm qua publicSummary finite allowlist. Actual preflight trace sourcecuối vẫn phải chạy, local ZIP fixture không phải app/runtime PASS.

TC-CICD-TRACE23 (CICD-03): CRC-valid ZIP có test.trace origin=testRunner khôngfinalnewline, librarytrace context8/Playwright1.60.0/Chromium và network member cũng khôngfinalnewline. Chứng minh unzip-p nối cả3 làm JSONparseFAIL; reader mới đọc riêng3member phải thấy đúng2contexts/1consoleerror/1HTTP503/JS_REFERENCE_ERROR, không fake token. Hai8MiB members cộng separator vượt tổng16MiB phải TRACE_UNAVAILABLE; mỗi childtimeout<=remaining10s/maxBuffer<=remainingbytes. MemberJSONmalformed vẫn refuse8, không được bỏ qua để lấy memberkhác.

TC-CICD-BACKEND24 (CICD-03): fake worker exactPILOT_HARNESS ERROR+cleanuptrue và D12 T09FAIL1/T10NOT_RUN phải công bố đúngFAIL/count1/nulltotals, nhưng backendEvidence vẫnreject. Sai repository/run/attempt/source/workflowSHA, thêmrawsecret hoặc forgedderivedstatus đều reject. WorkerCOMPLETE/sai completedprefix/non-nullbusinessCounts/cleanupfalse/cleanupFailure/saioperation và D12overallPASS đều reject. Localprojection không chứng minh actualT09/T10 đã chạy; actualsource saupublication vẫn cần manualpilot mới.

TC-CICD-TRACE25 (CICD-03): snapshottext0/main1/div2/body3/html4 rồireference[1,4] phải giữlanding1/root1/mask1; snapshotpasscode kếtiếp phải mask4/landing0. Duplicatelandingcount2 khôngvisibility/PASSclaim. Missingref/depth>256 phảicomplete0 vàbỏcounts; externalURLignored; fakeDOMtext/page/frameIDs khôngpublic. PublicSummary giữfixednumericfacts/FAIL;6knownerrorpatterns chỉraenumkhôngrawsecret. ActualDOMobservationcầnrunnertracev8; localfixtures khôngappPASS.

TC-CICD-TRACE26 (CICD-03): exactlandingFrame.expect before/after cho matchesfalse/timedOutfalse/duration11/timeout5000 phải côngbốđúngbooleans+ordinals nhưngkhôngprivatecallID/message/receivedvalue; unknownselectorignored; duplicatebeforekhôngtăngcount, nextcallmissingresultkhônggiữmatchescũ. “with timeout5000ms” khôngTEST_TIMEOUT; Timed out/Test timeout/Timeout:5000ms/Timeout5000msexceeded vẫnnhậnenum. PublicSummarygiữFAIL.

TC-CICD-IMAGE26 (CICD-04): fake2ratefailures rồiPASS phải đúng3samepull/digest/platform/attempts1,2,3/waits10000,30000ms/5guards.Ba ECR rate failures chuyển đúng một GHCR pull cùng digest (extension30); cả bốn thất bại phải throw, không lần5; auth/network/disk/unknownkhôngwait/retry, guardfailtrongbackoffdừngtrướclần2, arbitraryimage/tagrefreject. KhôngDocker/DBthậtởunittest; actualratehandlingvẫnphảirunnercheck.

TC-CICD-PROTOCOL27 (CICD-03): privateCDPInspector.targetCrashed/Pagecrashed/browserReceivedsignal11 phải chỉfixedBROWSER_RENDERER_CRASH qua publicSummary, fakeprivateprotocolfieldkhôngxuấtvàoverallFAILgiữ. NormalTarget.detachedFromTargetkhôngcrashcode. Nested RECV result.value.method, SEND outerevent và JSONbody nhắc pw:api/pw:browser cũng phải khôngcrashcode (regression27a). ReviewcontrolleronlypreflightprotocolDEBUG vàrestorebeforefullmatrix; actualcrashcầnrunnerpháthiện, localstringfixturekhôngchứngminhcrashthật. Từ PR #108: báo cáo `smoke-preflight` trên 32 MiB và không quá 96 MiB được đọc và đạt khi kết quả test đạt; báo cáo vượt giới hạn làm bước FAIL với `REPORT_LIMIT`; các bước khác giữ 32 MiB.

TC-CICD-ISOLATED21 (CICD-04): exact binding nhận primary+cleanup riêng; sai run/attempt/source, raw/unknown operation/facts/extra key/invalid exit/stage phải reject. Forward cause vào worker thật qua fake adapter: outercleanuptrue nhưng innerprimary/cleanupfail vẫn statusERROR/businessCountsnull; không ghép thành D12PASS. Missing record giữ unshare failure, actual newsource inneroperation vẫn cần runner. TC-CICD-TRACE21 thêm wrong version/context/browser rejection; không nhận readable trace format khác.

TC-CICD-TRACE22 (CICD-03): missing/duplicate attachment→2, outside→3, corruptZIP/tool error→5, no selected entry→6, malformed/oversized payload→8, wrongcontext→9 cùng finite numeric version/browser. Tooltimeout chỉ fixedflag; raw exception/fake token/unknown field bị loại qua publicSummary. Known locator not-found/hidden classifications giữFAIL, không thay counts.

TC-CICD-BUS22 (CICD-04): fake reader xác nhận exactfilesystemaddress/get-property/Service/encodedownedunit/5propertyallowlist cùng4KiB/10s/envbounds; typedexpected values mới trả30min/30s/control-group/null/null. Saiunit/arbitraryproperty phải chặn trướceffect; type/value/extra lines/queryfailure không được nhận và fake secret không lọt sanitizederror. ActualLinux/privatePID namespace query/limits/pilot vẫn NOT_RUN cho source22, không thay bằng adapterPASS.

TC-CICD-RUNTIME28 (CICD-03): SEND injected-source chứa TypeError/ReferenceError/Timed out và nested Target event không sinh lỗi/crash giả. Top-level Target crash statuscrashed/errorCode139 + signal11 sinh đúng ordinal/int; unknown status/negativecode không xuất. Event trước/sau fixed failed-step marker cho order1/0; thiếu marker giữ unknown. Runtime-control strict schema/fieldset/stage/booleans/complete invariant, malformed/duplicate/prefixed/private fields reject. Cgroup thêm process/nr_descendants>0/missing stat/invalid PID refuse start. Staticcomplete vẫn publicSummary FAIL. Actual probe/signal attribution chỉ nhận từ runner mới, không từ fixtures.

TC-CICD-FORMAT29 (CICD-03): fixture từ actual bundleddebug1.60 formatter, cả CR-prefixed noncolored và ANSIcolored +0ms, phải bỏ TypeError/ReferenceError/Timeout từ SENDsource nhưng nhận top-level Inspector event/order1; thêm arbitrarytrailer phải refuseJSON. Progress1..8+failure1+crash1 khi khôngfinalrecord chỉ stage8/failure1/crash1, khôngComplete/Cleanup. Missing1/duplicate/outoforder/stage10/failure9/fakecrash đều refuse; finalrecordstage9 chỉ nhận progress1..9, không progress1..8. Before/after logger rehearsal là syntheticformatproof, không app/runtime PASS.

TC-CICD-MIRROR30 (CICD-04): ba ECRratefailures→GHCRsameSHA success phải returnmirrorref, exact4pulls/sameplatform/waits10s30s/6guards/attempts1..4. Exhausted dừng4, không5; guard trước4 refuse; non-ratefailure khôngfallback; arbitrary/private/tagreference refuse. Safe workerfailure chỉ ordinal/attempt, khôngraw. Receipt12manifest bind exactinventory và chỉmetadata. TC-CICD-RUNTIME30 (CICD-03): review config/globalCIchannel/UIlaunch/probe đồng nhất, --no-shell installer; thực thi full CI nguồn mới, đủ11requiredphases và cũ81case/sixprojects/37exactskips/44required,23selftest/48audit, không baselineupdate. Failure vẫnFAIL; local Node91 chỉ toolingregression, không actual browserPASS.

TC-CICD-USER31 (CICD-03): positive matching UID1001 tạo User=1001;0/-1/fraction/NaN/string/newline/mismatch refuse; read actual owner tại cả launch/controller, không root fallback/chown. TC-CICD-NATIVE31: V8/header và ChromiumFATALknownfile trảordinal/line/reasonmask đúng; unknownfilename khôngexport; protocolbody/consolequotedfake khôngnativefacts. SafeSummary khôngraw/private/path. Targetmarker statuses0..4 và exit0..65535; negative/outofbound/arbitrarytail/duplicate refuse. Actual UID/nativeerror chỉ nhận ở newsourceCI, local93tests không browserPASS.

TC-CICD-HARNESS32 (CICD-03): roundtrip phase4/child1/ENOTCACHED, timeout sentinel256; raw private secret/path không export; phase ngoài4 không npm class. Invalid phase/code/exit/npm, leading zero, negative, arbitrary suffix, duplicate marker và >1MiB refuse. Conflicting npm codes cho unknown. Fresh complete local suite trước publish; actual backend source mới chưa chạy.

## Lịch sử checkpoint33 — trước CI28 terminal

Source hiện tại: `ci/project-pipeline-20261017` → `a47b0750f8e775fca34feca6d21dc5c4f47de7cc`; [CI28](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/39021956973/attempts/1) đang chạy. Chỉ ba file backend diagnostics đổi từ source đã xanh; chưa gọi CI source mới PASS.

[CI27](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/39020885656/attempts/1) đã completed/success trên đúng `dc7e77ea4b77ad706d3976e37f01c794bbbfbbc6`: đủ 11 phases, unit1.173/1.173, tooling566/566 + đúng1manualDeferred, Node93/93, preflight1/1, smoke44PASS+37applicabilityskip/81inventory, UIselftest23 và audit48/48 với6findings baseline sẵn có. Source preserved, core pattern restored; peak owned933.117.952B. Không nhận 6findings đã được sửa hoặc backend đã PASS.

Main hiện `f9c566999c4367a5ca54a879fe3b06b5870f26f2`: bootstrap sáu file cộng một file policy; policy giữ19keys và chỉ đổi5hash sau hai review. [CD positive39021837504](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/39021837504) kiểm source `dc7e77e` / CI27attempt1: preflightPASS, approval đang waiting tại Production16685477499 cho reviewer54500418. Không approve/deploy. Đây là setup checkpoint; production=false và không có deploy command/token. Run waiting chiếm concurrency group pos-frontend-release; trước candidate release sau này cần reject/cancel checkpoint cũ hoặc quyết định xử lý riêng, không tự nhận run mới sẽ vượt qua queue.

[Backend15](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/39019898992/attempts/1) source7d6e269 FAIL tại PILOT_HARNESS/node exit78, cleanuptrue/cleanupFailurenull/core pattern restored; không có D12 evidence hợp lệ. Candidate32 được hai APPROVE,95/95localPASS/lint3 và đã publish đúng ba file vào a47b075. Chỉ thêm numeric setup diagnostics, chưa xác định phase/npm cause và chưa actual backend source32. TC-IDEM-087 legacy và full PIN/PERM/hosted vẫn chưa được kiểm ở scope này.

## Lịch sử checkpoint34 — trước source211c9b4

Nhánh CI hiện tại: `ci/project-pipeline-20261017` → `a47b0750f8e775fca34feca6d21dc5c4f47de7cc`.

[CI28](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/39021956973/attempts/1) completed/success trên source hiện tại `a47b0750f8e775fca34feca6d21dc5c4f47de7cc`: đủ11phases; unit1173, tooling566PASS+1manualDeferred, Node95, preflight1, smoke44PASS+37applicabilityskip/81inventory, selftest23, UI48PASS/6baselinefindings. Source preserved, core pattern restored; peak owned961.138.688B. Đây là light/mock scope, không thay backend acceptance.

[Backend16](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/39022743785/attempts/1) đã dispatch cùng source `a47b075` sau khi CI28 terminal SUCCESS; hiện đang chạy, chưa kết quả pilot hoặc phase gây exit78. Backend15 source7d6e269 vẫn là FAIL/PILOT_HARNESS/node78, cleanuptrue, không D12 evidence hợp lệ. Không lấy CI PASS hoặc diagnostic fixture để nhận pilot PASS.

Main `f9c566999c4367a5ca54a879fe3b06b5870f26f2` giữ bootstrap6files+policy1file; 19frontendchecker pins không đổi giữa dc7e77e và a47b075. CD positive39021837504 đang waiting human approval sau preflightPASS, kiểm exactsource dc7e77e/CI27attempt1; chưa chạy positive cho a47b075. Không approve/deploy; production=false và không deploy command/token. Main cũ chưa CI riêng/branch protection theo phạm vi đã chọn.

TC-CICD-MIRRORPROOF35 (CICD-04): đủ12pin fixtures, ECR/GHCR repository × index/manifestdigest accept với exactconfig IDs; chứng minh predicateECRcũ rejectGHCR-only. Invalid pin/canonicaltag, registry/repository/digest, windows/arm64, image/containerID index/manifest/unknown, missing/malformedRepoDigests đều reject. TC-CICD-PHASE35 (CICD-03): phase8 codes11..20 known mapping/finiteproofordinal; sameerror ngoài8 không tạoextendedcode; code21/forgedordinal/rawsecrets refuse. Backend16 run39022743785/attempt1 trên a47b075 đã FAIL tại PILOT_HARNESS/node78. Diagnostic mới xác định phase8 (verifyCi1ImagePins), cause10unknown/exit256sentinel/npm0; install offline và post-install envelope đã qua, chưa vào pilot. Cleanuptrue, cleanupFailurenull, core restored; không có D12 evidence hợp lệ. Raw runtime error/RepoDigests không được export, nên chưa kết luận nguyên nhân thực tế duy nhất.

Checkpoint35a thêm integration unit dùng chính thân hàm fixture hiện tại trong VM với fake Docker read-only, đủ12canonicalcontainers/ECR và GHCR. Probe riêng probe-mirror-proof-35.mjs dùng chính hàm cũ từ Git a47 đối chiếu hàm mới: ECR trước/sauPASS12; GHCR-only trướcREFUSED ởimage1, sauPASS12. Không Docker/WSL/DB thật. Không chép predicate cũ vào regression test. Candidate35 98tests chưa publish; bản35a final local suite99tests. Actual backend mới vẫn cần kiểm, không nhận VM proof là runtimePASS.

## Checkpoint35a — source mới đã publish

Nhánh `ci/project-pipeline-20261017` hiện ở `211c9b45aa9109548bea053b5043b20574217575`. Candidate35a đã hai APPROVE, local99/99 PASS/lint3, publish5files backend tooling. [CI29](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/39024304178/attempts/1) đang chạy; chưa nhận PASS cho source này. Backend17 chưa dispatch, chờ CI29 terminal.

Source trước `a47b0750f8e775fca34feca6d21dc5c4f47de7cc`: [CI28](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/39021956973/attempts/1) full11phase PASS (unit1173/tool566+1manualDeferred/Node95/preflight1/smoke44PASS+37skip/selftest23/UI48PASS+6baselinefindings); [backend16](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/39022743785/attempts/1) FAIL phase8 verifyCi1ImagePins, cause10 unknown, exit256 sentinel, cleanuptrue/core restored, không D12 counts. Candidate35a sửa lỗi tương thích RepoDigests ECR/GHCR được tái hiện bằng actual verifier trước/sau với fixture; chưa chứng minh đó là nguyên nhân duy nhất của backend16.

Main `f9c566999c4367a5ca54a879fe3b06b5870f26f2` giữ bootstrap6files+policy1file, 19frontendchecker pins không đổi. CD39021837504 preflightPASS/approvalwaiting vẫn kiểm source dc7e77e/CI27; chưa kiểm source211c9b4. Không approve/deploy; production=false, không deploy command/token. Main cũ chưa CI riêng/branch protection theo phạm vi owner chọn.

## Checkpoint35b — CI29 PASS; backend17 đang chạy

Nhánh `ci/project-pipeline-20261017` hiện ở `211c9b45aa9109548bea053b5043b20574217575`. [CI29](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/39024304178/attempts/1) completed/success đủ11phases: unit1173, tooling566PASS+1manualDeferred, Node99, preflight1, smoke44PASS+37applicabilityskip/81inventory, selftest23, UI48PASS/6baselinefindings. Source preserved/core restored; peak owned913.096.704B. Đây là light/mock scope; không thay backend acceptance.

[Backend17](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/39024971276/attempts/1) đã dispatch exactsource211c9b4 sau CI29 terminal SUCCESS, hiện đang chạy; chưa có pilot/D12 counts. Backend16 trước đó sourcea47 FAIL phase8 cause10unknown/exit256sentinel, cleanuptrue/core restored. Sửa mirror đã kiểm fixture, kết quả runtime source mới còn chờ.

Main `f9c566999c4367a5ca54a879fe3b06b5870f26f2` giữ bootstrap6files+policy1file; 19frontendchecker pins không đổi. CD39021837504 preflightPASS/approvalwaiting vẫn boundsource dc7e77e/CI27, chưa boundsource211c9b4. Helper refresh35 đã hai APPROVE, chưa execute; chờ backend17 terminal. Không approve/deploy; production=false và không deploy command/token. Main cũ chưa CI riêng/branch protection theo phạm vi owner chọn.

## Checkpoint36 — suite-level failure diagnostics, đang chuẩn bị

[Backend17](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/39024971276/attempts/1) completed/FAIL trên exactsource211c9b4 sau CI29SUCCESS. D12 thật lần này: bootstrap/auth/apiBinding/sourcePreservationPASS; T09suiteFAIL/exit1 dù assertion run1/pass1/fail0/skip0; T10NOT_RUN, totalsUNKNOWN. Inner checks.cleanupFAIL (preservation hash không khớp), outer environment cleanuptrue/cleanupFailurenull/core restored. Không có hook/run error details trong public report, chưa kết luận bước teardown hay nguyên nhân duy nhất. Image verification/bootstrap đã vượt; sửa mirror không còn blocker phase8 ở lần này.

Candidate36 sẽ bổ sung finite suite/hook diagnostic ordinals từ private Vitest report, không raw names/errors/stack/SQL/URL/credentials; không đổi D12 acceptance/counts, T09/T10 inventory, retry0, preservation hoặc budgets. Chưa publish/chạy source36.

TC-CICD-SUITE36 (CICD-03/04): real reporter projection→private numeric marker→harness parser→worker safe failure facts with synthetic failed teardown; secret strings never serialized. Unknown vocab→0; invalid origin/counters, duplicate/suffix/leadingzero/outofrange/oversize marker, excessive errors and infinite suite iterator refuse/bound. State machine keeps T09assertionPASS/suiteFAIL, cleanupFAIL, T10NOT_RUN and totalsUNKNOWN; clean PASS emits no failure marker. These are fake unit adapters only, actual source36 still pending.

### Preservation mask36a

Diagnostics36a bổ sung preservationComponentDriftMask0..31 (1catalog/2financial/4storage.objectsmetadata/8buckets/16payloads) và preservationFinancialDriftMask0..63 (1orders/2order_items/4order_item_options/8payments/16write_operations/32order_events). Private snapshot vẫn cùng5values {catalog,financial,metadata,buckets,payloads}; capture trả cùngwholeSHA256string và verify vẫn exactbefore===hash(snapshot), không sửa assertion/restore/ACL hoặc acceptance. Chỉ lưu additional component hashes trong private state. Emit đúng1 CI1_PRESERVATION_FAILURE với2canonicalintegers khi wholehashlệch, đúngprivatebaseline và validhash arrays5×64hex/6×32hex; financialbit phải đồng nhất financialmasknonzero. Unknown/malformed/duplicate/suffix/leadingzero/outofrange không tạo facts. Callback lỗi không thay booleanpreservation. Masks chỉ xác định nhóm drift, không chứng minh nguyên nhân. Actual17 innercleanupFAIL được source phân biệt là preserved(baseline)false; close/envelope throw sẽERROR, nên không nhận là daemoncleanupFAIL. Outercleanuptrue riêng. Source36a actual vẫn pending.

TC-CICD-PRESERVE36 (CICD-04): pure masks/bounds/consistency plus VM rehearsal of actual fixture capture/verify function bodies with fake snapshots; same old wholehash, changed metadata producesfalse/mask4, unchanged producestrue/no marker, throwingcallback cannot alterfalse. Đây là mock-only, không actualbackendPASS.

## Checkpoint36d — đã publish, actualsource mới còn chờ

Nhánh `ci/project-pipeline-20261017` hiện ở `0781f755737747fc8cc810ac5484b12d892013a4`. Candidate36d đã hai APPROVE, local104/104PASS/lint3, publish6backendtoolingfiles gồm newfinite diagnostics. [CI30](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/39026804330/attempts/1) đang chạy; chưa nhận PASS cho source này. Backend18 chưa dispatch, chờ CI30 terminal.

Source trước `211c9b45aa9109548bea053b5043b20574217575`: [CI29](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/39024304178/attempts/1) completed/success đủ11phases (unit1173/tool566+1manualDeferred/Node99/preflight1/smoke44PASS+37applicabilityskip/selftest23/UI48PASS+6baselinefindings; sourcepreserved/core restored, peak913.096.704B). [Backend17](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/39024971276/attempts/1) FAIL có D12 thật: bootstrap/auth/apiBinding/sourcePreservationPASS, T09suiteFAILexit1 dù assertionrun1/pass1/fail0/skip0, T10NOT_RUN/totalsUNKNOWN; innerpreservationFAIL, outercleanuptrue/core restored. Chưa có finite hook/cause/componentdrift cho actual17; không gán hồi cứu từ diagnostics36d.

Main `f9c566999c4367a5ca54a879fe3b06b5870f26f2` giữ bootstrap6files+policy1file; 19frontendchecker pins không đổi. CD39021837504 preflightPASS/approvalwaiting vẫn boundsource dc7e77e/CI27, chưa boundsource0781f75. Helpersrefresh34/35 chưa execute và hiện obsolete. Không approve/deploy; production=false, không deploy command/token. Main cũ chưa CI riêng/branch protection theo phạm vi owner chọn.

## Checkpoint36e — actualCI30 PASS; backend18 đang chạy

[CI30](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/39026804330/attempts/1) completed/success đủ11phases trên source0781f75: unit1173/tooling566PASS+1manualDeferred/Node104/preflight1/smoke44PASS+37applicabilityskip/81inventory/selftest23/UI48PASS+6baselinefindings. Source preserved/core restored; peakowned978.341.888B. ScopeLIGHT_MOCK_ONLY, không thay backend acceptance.

[Backend18](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/39027568904/attempts/1) đã dispatch exactsource0781f75 sau CI30 terminalSUCCESS; hiện đang chạy, chưa D12/mask/cause của source mới.

## Mốc bàn giao36 — theo quyết định owner DEC-CICD-06

Nhánh triển khai `ci/project-pipeline-20261017` ở `0781f755737747fc8cc810ac5484b12d892013a4`. [CI30](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/39026804330/attempts/1) đã **PASS đủ 11 bước** trên đúng commit: unit1.173, tooling566 + đúng1manualDeferred, Node104, browser preflight1, smoke44PASS+37applicabilityskip/81inventory, UIselftest23, UIaudit48PASS với6finding baseline sẵn có. Source preserved/core restored; peak trong vùng task978.341.888B. Scope light/mock không thay backend acceptance.

[Backend18](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/39027568904/attempts/1) đã chạy thật trên cùng commit và **FAIL**. Bootstrap/Auth/API binding/source preservation đạt. T09 có 1 assertion PASS nhưng suite FAIL/exit1 vì 1 hook error, không có run error; T10 chưa chạy, tổng counts chưa xác định. Chẩn đoán hữu hạn: phase4 `read-fixture`, step13 `cleanup-read`, code17 generic `IMAGE_CLEANUP_STEP_FAILED`, SQLSTATE không xác định; catalog drift mask1, financial drift mask0, các nhóm Storage không có drift trong snapshot. Điều này xác định nhánh lỗi, chưa chứng minh root cause cụ thể bên trong cleanupReadFixture. Cleanup môi trường ngoài đạt, core pattern đã khôi phục.

[CD checkpoint mới](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/39028263852) dùng workflow trên main `f9c566999c4367a5ca54a879fe3b06b5870f26f2`, kiểm exact source `0781f755737747fc8cc810ac5484b12d892013a4` và CI30/attempt1: **preflight PASS, approval WAITING_HUMAN**. Production16685477499 yêu cầu reviewer54500418, chỉ main và admin bypass=false. Tín hiệu `FRONTEND_RELEASE_PREFLIGHT_VALID_PRODUCTION_HELD` đã được đọc trong DOM job117383454382; job approval117383507170 còn waiting. Checkpoint cũ39021837504 đã cancelled vì source lỗi thời. Không approve/deploy; code production=false, chưa có lệnh hoặc token deploy Vercel.

**DEC-CICD-06 — 17/10/2026:** owner trả lời câu 0 của `call_801a8f97fddc4f58a5825cd0bbfe23e5`: “Chốt CI/CD; ghi backend FAIL, sửa fixture ở phiên phân quyền (khuyến nghị)”. Mốc bàn giao này xác nhận CI/CD đã cấu hình và chạy thật; giữ nguyên backend acceptance FAIL, chuyển việc điều tra/sửa cleanup fixture sang phiên phân quyền. Không giảm coverage, đổi baseline/ACL hoặc nhận backend PASS; chưa phát hành production.

Phiên phân quyền tiếp tục từ commit `0781f755737747fc8cc810ac5484b12d892013a4`, run backend18/attempt1 và các ordinals/masks ở trên. Cần xác định lỗi trong cleanupReadFixture, sửa khôi phục catalog đúng baseline và chạy lại toàn bộ T09/T10 trên source mới; không bỏ hook, đổi acceptance hoặc lấy assertion PASS thành suite PASS. Gate production vẫn cần đầy đủ backend và bước bật triển khai được duyệt. TC-IDEM-087 legacy chưa chạy, cần fixture riêng; pilot T09/T10 không phủ case này. Main cũ chưa CI riêng/branch protection, và database/Edge nằm ngoài CD, đúng phạm vi owner đã chọn.

Hồ sơ này được freeze trước công bố. Nhánh đích `docs-ci-cd-20261017` chỉ được tạo sau khi hai reviewer độc lập APPROVE exact manifest và helper công bố; commit message của nhánh ghi manifest cùng hai approvals. Trạng thái công bố cuối được đối chiếu bằng [lịch sử commit của nhánh](https://github.com/nguyentronglinh045/pos-cafe/commits/docs-ci-cd-20261017) và receipt local `artifacts/project-ci-local/docs-published.json`, không tự nhận sự kiện sau freeze trong nội dung snapshot.

### TC-CICD-FIXTURE-DIAG18 — chẩn đoán cleanup, 18/10/2026

- Truy vết CICD-03/04 fixture diagnostics18; tooling, không user-facing use case.
- Chạy `node --test scripts/permission-fixture-diagnostics.test.mjs scripts/permission-ci1-harness.test.mjs`, rồi toàn bộ `scripts/*.test.mjs` trên source candidate; không cài hoặc nối DB trong local regression.
- Đổi từng nhóm field → đúng bit; multiple drifts OR; ACL+same-surface column reorder →130; outer surface reorder →128; unchanged→0. Malformed/duplicates/oversize/cycle/depth/count và unknown/private strings phải bounded/opaque, không thành PASS.
- Dùng chính bodies cleanup read/financial/identity với fake DB/fault injection: body và finally đều lỗi vẫn chạy đúng thứ tự và giữ cả hai; chạy chính semanticCatalogHash với fake inventory, ACL/routine/effective-grant drift vẫn đổi hash.
- Duyệt đủ255mask qua permission reporter→CI marker→facts; giữ ordinals1..19, code24..278=23+mask; invalid999 bị từ chối, không private strings. Primary READ drift cùng identity catalogmask phải giữ hai private details và chọn catalogmask ở marker.
- Sau hai reviewer APPROVE exact candidate, actual light CI rồi backend manual cùng SHA. Body/assertion PASS không thể thay hook/suite/cleanup FAIL; pilot4cases không thay full backend gates. Ghi source/run/attempt và không gán diagnostic mới hồi cứu cho backend18.

### TC-CICD-PRIVATE-PROOF18 — CICD-03/04

Kiểm exactbinding/inventory/memberbytes/hash; cap/cap+1 và globalpriorcipherbudget; duplicate/casecollision/traversal/ADS/Windowsreserved/trailingdot-space/link/reparse/changedfile/preexistingoutput phải refuse. FakeGPG kiểm partialplaintext + exitfail/timeout/oversize, thiếu hoặc contradictory auth/key/integrity status phải không extract. BảnGPG thật với synthetickey phải roundtrip và reject wrongkey/tamper/truncate, giữ finite receipts. ActualprotectedC phải kiểm ACL trước write; unitmodel không thay actualWindowsACL. Sau open chạy lại existing graph/execution verifiers để nhận acceptance; thiếu ref không được gọi packagePASS là fullgatePASS. Keygen/Actions upload/fullrun chưa thuộc helper test và cần gates riêng; quotaunknown phải vẫnBLOCKED_UPLOAD.
# Bổ sung kiểm CI-only current main — 18/10/2026

CI04: kiểm Git headers actualparentsordered[base,head], source==GITHUB_SHA và khácbase/head; stale/missing webhookmergeSHA không tự làm sai proof đúng. Negative missing/extra/duplicate/reversed/wrongparent, HEADcheckout, missingbase và message/signature parent-looking đều refuse. Kiểm branch policy JSON beforeapply/currentbaseline, appID15368/checkcontext/strict/admin/PRcount0/noforce-delete readback; existingredPR phảiBLOCKED, mainmerge chỉ sau exactgreen. Previewenvrequiredownerreview/mainonly/nobypass đọc trước tokenuse; approval thực hiện trong quyền Preview owner đã cấp, ghi rõ operator acting-on-behalf thay vì nhận owner đã đọc source.

CI-main03 regression giữ637unitcases, chỉ đổi helper đường dẫn Tailwind sang cross-platform; actualLinuxCI là kiểm chứng hành vi helper+assertions. Thêm Node negative kiểm bindingGuard ordinal4/6 và Error enumerablekeys chỉ bindingGuard, không copy privateevent. ActualPR prephaseblock cần diagnostic mới; Nodefake không thay proof source/PR thực.

Preview regressions: missing/Production/unknown env cancel và build refuse; Preview child env exactmock/blankSupabase không token/inheritedVITE; payload closed khôngtarget/projectSettings/env/files; sai repo/source/run/attempt/PRCI/failedCI/pin/live-main drift refuse trướcPOST; thiếucredential/projectlink/repoID/system-env refuse. SauPOST kiểm nulltarget (missing không hợp lệ), project/sha/meta/READY, ERROR/BLOCKED/CANCELED, timeout không POSTlại, production target/alias drift và observed protection drift đều FAIL; API raw secret/error không được in. Mock API test chỉ là unit, không deploymentPASS. Sau source CI/review actual manual workflow cầnGETproject/POSTPreview/poll/URL và beforeafterproduction evidence; protected401/redirect ghi cầnlogin, không nhận rendered smoke.

TC-CICD01/02/03/05 áp profile9phase: kiểm đủ9phase/canonical source&lock, toàn65unit files và3tooling files theo main thực tế, coverage90; actual smoke discovery66, pass35 và đúng31applicabilityskip nếu source giữ nguyên. Case/file thiếu/thừa, skip/retry/only bất ngờ, hookFAIL, sai SHA/run/attempt/PRhead, source mutation hoặc raw secret/title/path lạ SHALL không PASS. Main-specific Node suite không import backend permission thiếu trên main. Kiểm Chromium wrapper/discovery/preflight/fullsmoke cùng config. Kiểm trusted release pins canonical Git, app/test/SQL/package/lock/base Playwright không đổi so base; production false. Chạy push/PR trên candidate rồi main sau merge; UI/PERM/PIN/HP1 và backend stub giữ NOT_RUN/deferred. Preview smoke thực tế chỉ sau đúng sourceCI PASS, credential/target được kiểm và sensitive review.


Preview02 negative controls: đổi giá trị hoặc presence redirect/redirectStatusCode/gitBranch của production/unknown alias phải ROUTING FAIL; alias Preview mới target=PREVIEW và environment=preview không đổi production digest; environment=production,target=PREVIEW hoặc environment=preview,target=PRODUCTION phải refuse. Test malformed routing values trước POST; giữ các negative đã có và unknown conservative pin. Căn cứ https://openapi.vercel.sh/ GET /v9/projects/{idOrName}, enum field-specific, không normalize mất raw presence.
