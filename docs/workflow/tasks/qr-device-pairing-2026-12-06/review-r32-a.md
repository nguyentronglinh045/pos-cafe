Báo cáo reviewer A, vòng spec 32

Lưu nguyên văn báo cáo của subagent reviewer ngày 15/12/2026. AI điều phối chỉ bỏ thụt lề khi chuyển và thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: CHANGES_REQUESTED**

Reviewer A, vòng spec 32. Candidate `30dc428`, nền `1414f24`. Hai finding chặn (A-104, A-105) và năm ghi chú không chặn.

## Tóm tắt theo 7 mục cần kiểm

1. **DEC-QRP-17 so với lời Linh:**
   - Các câu trích đúng nguyên văn: "CA-01: theo phương án A", câu về production và "ok giữ thiết kế hiện tại, ghi spec CA-01 và CA-03".
   - Phần AI đề xuất được tách rõ: phanh khẩn cấp ghi là "đề xuất của AI", và cách hiểu câu 6 ghi là "AI hiểu".
   - Câu 6 đủ làm căn cứ "đã chấp nhận". Lý do: tin AI gửi ngay trước câu 4 (transcript dòng 1277) kết thúc bằng "Bạn chốt phương án gọn này thì mình ghi vào spec (cùng với CA-01)", và câu 6 khớp đúng lời mời đó. Phần "giữ thiết kế hiện tại" thì trả lời câu 5, không phải CA-03.
   - Còn hai chỗ lệch nhỏ, xem A-106.
2. **CA-01:** QRP-R3, design mục Ảnh PNG, TC-QRP-05, traceability, UC-QRP-02 bước 2 và code (`pairingImageTitle`, `wrapCanvasText(..., 2)`, "…", thứ tự tiêu đề → QR → giờ hết hạn → hướng dẫn) khớp nhau. TC-QRP-21 không cần đổi: tiêu đề chỉ thêm tên quán, không có Store Key, và test code đã đổi `nameLines` thành `titleLines`. Còn hai điểm nhỏ ở A-107 và A-110.
3. **CA-03:**
   - Proposal (What Changes, Impact, DEC-QRP-12), design (bước 7, Hoàn tác, Rủi ro), TC-QRP-23 (ghi chú, (c2), (f)), QRP-T07 và QRP-T16 nhất quán về hướng đi.
   - Không còn câu "QRP-T16 bật `VITE_QR_PAIRING=1`" theo nghĩa còn hiệu lực. DEC-QRP-12 giữ câu cũ nhưng có ghi chú DEC-QRP-17 ngay sau.
   - Còn sót: spec QRP-R11 dòng 215 (A-104), usecases.md (A-107) và danh sách hash của QRP-T16 (A-108).
4. **Scenario mới:**
   - Thông báo trong scenario "Phanh khẩn cấp" trùng `PAIRING_UNAVAILABLE` ở design dòng 310 và ở code `src/core/pairingErrors.ts:9`.
   - Scenario "Luồng nhập Store Key khi tắt cờ" có TC-QRP-23 (f) trỏ tới, nhưng ca này không chạy được như đang viết (A-105).
   - Vế "máy khác vẫn ghép được bằng Store Key" chưa có ca kiểm, chỉ là suy luận trong traceability (A-109).
5. **Code khi tắt cờ:** đúng spec mới.
   - `StorePairingScreen.tsx:58,93`: `current = qrPairing ? startPairingAttempt(...) : null`, và `leave()` chỉ bỏ lượt khi `qrPairing` bật.
   - So với `29852a5`: `if (loading) return`, `setNotice(null)`, toast "Đã ghép thiết bị" và chuyển `passcode` đều giữ như cũ. Lỗi lượt cũ chạy nền vẫn còn đúng như design bước 7 mô tả.
   - Đã có test thành phần `qrPairingFlow.test.tsx:465` ("with the flag off the key flow keeps today's exits"), nhưng test này bấm "Quay lại", không bấm "Tạo quán mới", và ở mức thành phần chứ không phải E2E.
6. **Phần đã duyệt:** không thấy mâu thuẫn mới với DEC-QRP-07, -13 hay -15. Điều kiện merge và phát hành của QRP-T16 giữ nguyên. Hash trong `ci/release-policy.json` có thể thiếu (A-108). Mục "Bước tiếp theo" chưa có bước review cho DEC-QRP-17 (A-106).
7. **Văn phong:** tiếng Việt thường. Vài chỗ diễn đạt mạnh hơn dữ kiện (A-106).

## Finding

**A-104 (chặn): QRP-R11 còn yêu cầu bật cờ cho Preview vô thời hạn.**
- Vị trí: `openspec/changes/add-qr-device-pairing/specs/store-onboarding/spec.md:215`, đối chiếu với dòng 218.
- Vấn đề: dòng 215 ghi "Script build SHALL bật `VITE_QR_PAIRING` cho bản Preview" mà không có mốc thời gian. Dòng 218 lại ghi từ bước phát hành "cờ `VITE_QR_PAIRING` SHALL được gỡ khỏi mã". Sau QRP-T16 không thể thỏa cả hai. QRP-T16 cũng ghi "bỏ đặt cờ trong `scripts/project-preview.mjs`" (tasks.md:248).
- Câu sửa đề xuất: "Trước bước phát hành, script build SHALL bật `VITE_QR_PAIRING` cho bản Preview. Script build MUST NOT đặt `VITE_PUBLIC_APP_ORIGIN` cho bản Preview."

**A-105 (chặn): TC-QRP-23 (f) không chạy được như đang viết và lệch với test đã có.**
- Vị trí: `testplan.md:535` và `:544`; `tasks.md:152`.
- Vấn đề:
  - (f) đòi "E2E mock với cờ tắt … khi `pairStore` của mock đang giữ".
  - Điểm điều khiển `hold` của mock chỉ được cài khi bật cờ (`src/app/runtimePorts.ts:81` truyền `pairingControl: env.qrPairing ? … : undefined`; dòng 139 có điều kiện `qrPairing && mockData`). Khi tắt cờ, `MockAuthRepo.pairStore` trả về ngay, nên E2E không tạo được lượt đang chờ nếu không sửa harness.
  - Code đã kiểm vế này bằng test thành phần (`qrPairingFlow.test.tsx:465`) và chỉ với nút "Quay lại".
  - Phụ: dòng ghi chú phạm vi ở `testplan.md:525` nằm giữa tiêu đề và dòng loại ca, khác định dạng các TC khác. (f) cũng đặt giữa (d) và (e) ở cả hai mục.
- Câu sửa đề xuất:
  - Thực hiện: "(f) Trước QRP-T16, test thành phần với cờ tắt: `pairStore` của port mock chờ một promise chưa trả. Nhập Store Key, bấm 'Ghép thiết bị', rồi bấm 'Quay lại'; lặp lại với 'Chưa có quán? Tạo quán mới'."
  - Mong đợi: "Không gọi `abandonPairingAttempt` và không tải lại trang; app sang màn chào hoặc màn tạo quán ngay, không có lớp 'Đang tải lại…'."
  - Định dạng: chuyển câu ghi chú xuống dưới dòng loại ca, và đặt (f) sau (e).

**A-106 (không chặn): mức chắc chắn khi ghi lời Linh chưa đồng đều.**
- Vị trí: `docs/workflow/tasks/qr-device-pairing-2026-12-06.md:112`; `proposal.md:327`, `:329`, `:331`; hồ sơ dòng 131–137.
- Vấn đề:
  - (a) Hồ sơ ghi như sự thật "Linh … chấp nhận phương án gỡ cờ … giữ cờ Edge làm phanh khẩn cấp", trong khi DEC ghi đây là cách AI hiểu câu 6.
  - (b) DEC mục 2 đặt câu "Sau khi gỡ cờ chạy lại toàn bộ kiểm cục bộ và một vòng AI review" vào phương án Linh chấp nhận. Tin hai bước (transcript dòng 1277) không có câu này; đây là phần AI cụ thể hóa.
  - (c) "Linh yêu cầu gộp gọn": thực ra Linh hỏi "có thể gộp gọn hơn không ?".
  - (d) Hai danh sách hệ quả lệch nhau: DEC dòng 331 thiếu QRP-T07 và proposal; hồ sơ thiếu proposal.
  - (e) "Bước tiếp theo" mục 1 vẫn là "đạt lại ở vòng 27", chưa có bước review spec cho DEC-QRP-17.
- Câu sửa đề xuất:
  - Hồ sơ: "Linh trả lời 'ok giữ thiết kế hiện tại, ghi spec CA-01 và CA-03' sau tin AI 'Bạn chốt phương án gọn này thì mình ghi vào spec'; AI hiểu là Linh chấp nhận phương án hai bước (gỡ cờ ở QRP-T16, giữ cờ Edge làm phanh khẩn cấp)."
  - DEC mục 2: tách câu kiểm lại thành "AI cụ thể hóa: sau khi gỡ cờ chạy lại …".
  - DEC: đổi thành "Linh thấy đề xuất ba giai đoạn dài dòng và hỏi có gộp gọn được không".
  - Bổ sung QRP-T07 và proposal vào cả hai danh sách hệ quả.
  - Thêm vào Bước tiếp theo: "Vòng spec cho DEC-QRP-17 (từ vòng 32) `APPROVE`."

**A-107 (không chặn): usecases.md chưa ghi mốc QRP-T16.**
- Vị trí: `usecases.md:14`, `:135`, `:175`, `:78`.
- Vấn đề:
  - Dòng 14 có tiền điều kiện "Build có `VITE_QR_PAIRING=1`", dòng 135 có luồng thay thế "Build tắt cờ", dòng 175 có "build bật cờ". Từ QRP-T16 không còn cờ, nên các câu này không còn đúng.
  - Luồng bỏ lượt bằng key ở UC-QRP-03 (khoảng dòng 138) không nói chỉ chạy khi bật cờ trước QRP-T16.
  - Bảng UC-QRP-02 dòng 78 ghi "Ảnh vẽ tên tối đa 2 dòng", còn design và code giới hạn 2 dòng cho cả dòng "Ghép máy vào quán <tên quán>".
- Câu sửa đề xuất:
  - Dòng 14: "Trước QRP-T16, build có `VITE_QR_PAIRING=1`; từ QRP-T16 cờ đã gỡ (DEC-QRP-17)."
  - Dòng 135: "**Trước QRP-T16, build tắt cờ:** …"
  - Dòng 175: "trước QRP-T16 build bật cờ".
  - Dòng 78: "Ảnh vẽ dòng 'Ghép máy vào quán <tên quán>' tối đa 2 dòng, phần dư thay bằng '…'."

**A-108 (không chặn): QRP-T16 chưa tính phạm vi gỡ cờ.**
- Vị trí: `tasks.md:245`, `:247`, `:252`; câu đầu file `tasks.md:7`.
- Vấn đề:
  - Gỡ cờ và cho smoke mặc định chạy với tính năng bật nhiều khả năng sửa thêm file có trong `trustedFiles`: `package.json` (script `smoke:qr-pairing` trỏ tới hai config đặt `VITE_QR_PAIRING`), có thể cả `tests/smoke/helpers.ts`, `playwright.config.ts`, `ci/smoke-applicability.json`. Dòng 252 chỉ liệt kê ba file.
  - "Một PR code nhỏ" không còn đúng.
  - Input thiếu DEC-QRP-17.
- Câu sửa đề xuất:
  - Dòng 252: "Hash mới của mọi file trong `trustedFiles` mà PR sửa, tối thiểu `scripts/project-preview.mjs`, `api/owner-otp.js`, `scripts/project-public-demo.mjs`, và `package.json` nếu đổi script smoke."
  - Đổi "Một PR code nhỏ" thành "Một PR code".
  - Input: "DEC-QRP-12, DEC-QRP-13, DEC-QRP-17, biên bản QRP-T15".

**A-109 (không chặn): vế Store Key của scenario phanh khẩn cấp chưa có ca kiểm; câu Rủi ro còn lệch.**
- Vị trí: `spec.md:235`; `traceability.md:52`; `design.md:412`.
- Vấn đề:
  - "Máy khác vẫn ghép được bằng Store Key" chỉ dựa vào lập luận "luồng Store Key không đi qua action này". Lập luận đúng theo code: `SupabaseAuthRepo.pairStore` gọi thẳng `signInWithPassword`, và cờ Edge chỉ chặn `pairingConfig()`. Nhưng vế này vẫn là khẳng định, chưa có ca kiểm.
  - Design dòng 412 ghi "dùng Store Key như trước khi có tính năng". Sau QRP-T16, luồng key đã dùng cách bỏ lượt và tải lại, nên không còn "như trước".
- Câu sửa đề xuất: chọn một trong hai cách.
  - Thêm vào TC-QRP-23 (b): "cùng cấu hình cờ tắt, action và luồng `pairStore` bằng Store Key vẫn đạt".
  - Hoặc sửa traceability: "Vế Store Key không có ca riêng: luồng này gọi Auth trực tiếp, không qua Edge Function (`authRepo.ts` `pairStore`)."
  - Design dòng 412: đổi thành "người cần ghép máy dùng Store Key".

**A-110 (không chặn): TC-QRP-05 có dấu cách cuối có thể làm ca lỗi sai.**
- Vị trí: `testplan.md:92`.
- Vấn đề: ca ghi "dòng đầu bắt đầu bằng 'Ghép máy vào quán '", có dấu cách ở cuối. Nếu tên quán 120 ký tự là một từ liền, `wrapCanvasText` ngắt ngay sau "quán" và dòng đầu không có dấu cách cuối. Test code hiện dùng tên có dấu cách nên vẫn đạt.
- Câu sửa đề xuất: "… tên quán 120 ký tự có dấu cách giữa các từ, dòng đầu bắt đầu bằng 'Ghép máy vào quán' …", hoặc bỏ dấu cách cuối.

## Lệnh đã chạy (chỉ đọc)

- `git -C D:/Workspace/pos-cafe-de-tai-docs-local log --oneline -3 30dc428`; `git diff --stat 1414f24 30dc428`; `git diff --word-diff=plain 1414f24 30dc428`.
- `git show 30dc428:<file>` cho bảy artifact và hồ sơ. Bản tạm để grep nằm trong scratchpad, không nằm trong repo.
- Grep `VITE_QR_PAIRING`, "Build tắt cờ", "bật cờ", `POS_CAFE_QR_PAIRING_ENABLED`, `PAIRING_UNAVAILABLE`, "Ghép máy vào quán" trên toàn change.
- Đọc code ở worktree `5703932`: `StorePairingScreen.tsx` (so với `29852a5`), `useSessionFlow.ts`, `sessionFlow.ts`, `usePairingCodeRunner.ts`, `runtimePorts.ts`, `adapters/mock/devicePairingPort.ts`, `adapters/mock/authRepo.ts`, `adapters/supabase/authRepo.ts`, `pairingQrImage.ts`, `git show 5703932` (test ảnh), `qrPairingFlow.test.tsx:455–510`, `owner-provisioning/index.ts:92–104`, `ci/release-policy.json` (`trustedFiles`), `package.json` (scripts).
- Dùng Python để trích các lượt chat từ dòng 1200 trở đi của transcript JSONL, đối chiếu lời Linh và hai đề xuất của AI (dòng 1266 và 1277).

## Giới hạn

- Không chạy `openspec validate --strict`, vitest, smoke hay bất kỳ test nào. Mọi nhận định về hành vi code dựa trên đọc mã.
- Chỉ trích transcript từ dòng 1200, không đọc hết. Không xem tin AI giải thích CA-01/CA-03 lần đầu nếu tin đó nằm trước dòng 1200.
- Không kiểm `ci/smoke-applicability.json` và `tests/smoke/helpers.ts` có thật phải đổi khi gỡ cờ hay không, vì việc này phụ thuộc cách QRP-T16 làm. A-108 chỉ là cảnh báo.
- Không đọc lại toàn bộ design, testplan và proposal ngoài các đoạn liên quan đến diff và các chuỗi đã grep.
