Báo cáo reviewer B, vòng spec 16

Lưu nguyên văn báo cáo của subagent reviewer ngày 09/12/2026. AI điều phối chỉ thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: CHANGES_REQUESTED.**
- **B-56 và B-57 đã đóng.** TC-07 (f4) nay bắt được ba bản hiện thực sai mình nêu ở vòng 15, và các kỳ vọng mới chạy được với Playwright.
- **A-69 mới đóng một phần trong phạm vi của B.** Proposal vẫn nói luồng Store Key chỉ đổi "hai điểm", nhưng R5 còn tắt cả ô Store Key, mà hiện nay ô này vẫn sửa được trong lượt ghép. Đây là B-58 (chặn).
- **A-70 đã đóng.**
- **Có thêm hai ghi chú không chặn:** B-59 và B-60.

Mình chỉ đọc, không sửa file nào trong hai repo. Để đối chiếu báo cáo vòng 15 nguyên văn, mình ghi hai file tạm ngoài repo:
- `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\my-r15-b.md`: báo cáo vòng 15, trích từ transcript.
- `C:\Users\nguye\AppData\Local\Temp\claude\s\992633370098\scratchpad\extract_r15.py`: script dùng để trích.

**Kiểm candidate**
- **Lúc bắt đầu (09/12/2026 07:49:58 +0700):** `sha256sum -c` trên manifest r16 cho 39/39 OK. Bản chụp `qrp-r16` cũng 39/39 OK. SHA của file manifest bắt đầu bằng `f39bccb1506398f1`. Repo docs ở HEAD `ada0307`, nhánh `docs-qr-device-pairing-20261206`.
- **Lúc kết thúc (09/12/2026 07:55:50 +0700):** vẫn 39/39 OK.
- **Diff `qrp-r15` với `qrp-r16`:** 9 file. Gồm hai báo cáo vòng 15 mới, hồ sơ task, design, proposal, spec, tasks, testplan và usecases.
- **`openspec validate add-qr-device-pairing --strict`:** trả "Change 'add-qr-device-pairing' is valid".
- **`review-r15-b.md`:** khớp nguyên văn báo cáo vòng 15 của mình. Chỉ khác dòng ghi chú của điều phối và ký tự xuống dòng ở cuối file.

## B-56, B-57

| Finding | Trạng thái | Căn cứ |
|---|---|---|
| B-56 (chặn) TC-07 (f4) không bắt được bản hiện thực sai | Đóng | Xem phần kiểm từng bản hiện thực sai và phần kiểm cơ chế Playwright ngay dưới bảng. |
| B-57 UC-03 nói trang mới luôn vào màn nhập PIN | Đóng | usecases.md:136 nay ghi "đi theo điều hướng hiện có, thường là màn nhập PIN". Câu này khớp design.md:342 và kịch bản baseline "Mở lại app sau khi đã ghép" (openspec/specs/store-onboarding/spec.md:44–60). |

**Ba bản hiện thực sai của B-56 nay đều bị bắt** (testplan.md:119, 129):
- **Không ẩn nút khi lượt lỗi:** (f4-e) cho lượt lỗi lúc 31 giây, rồi kiểm nút và câu mạng chậm biến mất, câu lỗi hiện ra, các điều khiển bật lại.
- **Chỉ đổi màn mà không tải lại trang:** biến đánh dấu trên `window` vẫn còn, nên ca trượt. Ở (f4-a), mock trả thành công lúc 40 giây. Kết quả này làm mới query phiên quán theo kiểu `onSuccess` ở mức hook (useSessionFlow.ts:44–52), rồi App.tsx:65 chuyển màn chào sang màn PIN. Lúc 41 giây, bản sai này trượt thêm lần nữa.
- **Gọi `history.back`:**
  - Nếu trang lùi về about:blank thì ca trượt vì không hiện màn chào.
  - Nếu lùi trong cùng tài liệu thì biến đánh dấu vẫn còn.

**Cơ chế Playwright và mock trong bộ nhớ chạy được với các kỳ vọng mới**
- **`page.clock` qua lần tải lại:** trong playwright-core 1.60.0 cài ở repo chính, bộ điều khiển đồng hồ ghi lại các lệnh `install`, `pauseAt`, `runFor` và `fastForward`. Khi trang tải lại, init script chạy lại các lệnh đó (`_replayLogOnce`). Vì vậy giờ giả đi tiếp sau khi tải lại, còn timer của tài liệu cũ mất theo tài liệu. Repo đã dùng `page.clock.install` và `fastForward` ở tests/smoke/owner-create-otp-phase1.spec.ts:14, 49.
- **Sự kiện `load` và biến trên `window`:** tài liệu mới không còn biến đánh dấu. Test cần bắt đầu chờ `page.waitForEvent('load')` trước khi bấm nút.
- **Giữ request bằng `page.route`:** repo đã có tiền lệ ở tests/owner-create/owner-create-closeout.spec.ts:90. Smoke chạy bằng `npm run dev` (playwright.config.ts:5–15), nên mẫu route phải khớp request module `jsqr` của Vite, không phải tên chunk lúc build.
- **Mock trong bộ nhớ:** ở chế độ mock, mỗi lần tải trang dựng lại state với `state.paired = false` (runtimePorts.ts:70–71). Sau khi tải lại, app về màn chào, và lời gọi đang bị giữ mất theo tài liệu cũ.

## A-69, A-70 trong phạm vi B

**A-69: đóng một phần.**
- Spec R4 không còn câu "luồng nhập Store Key giữ nguyên".
- Phần về "Quay lại" và "Chưa có quán? Tạo quán mới" khớp code: hai nút này chỉ có `disabled={rePairingStore}` (StorePairingScreen.tsx:58, 105). Biến `loading` ở dòng 51 không áp cho hai nút này.
- Câu ở proposal.md:38, "Requirement … baseline giữ nguyên", vẫn đúng, vì requirement baseline không nói gì về điều khiển trong lượt ghép.
- Phần còn thiếu ghi ở B-58.

**A-70: đóng.**
- Câu báo mới giống nhau ở spec.md:101, 119; design.md:206; usecases.md:136; tasks.md:138; testplan.md:129 và bảng hồ sơ. Không còn câu cũ.
- Câu "App không có service worker" ở design.md:342 khớp code. Mình chạy `git grep` tại 29852a5: không có `navigator.serviceWorker`, plugin PWA hay workbox. Kết quả duy nhất khớp chữ "service worker" là script CI `permission-runtime-service-worker.mjs`, không liên quan trình duyệt.
- Hành vi khi mạng vẫn treo được ghi giống `CompatibilityUpdateGate` (App.tsx:25–30). Ghi như vậy là đúng.

## Finding mới

### B-58: proposal liệt kê thiếu thay đổi ở luồng Store Key (chặn)

**Vị trí:**
- proposal.md:28: "Luồng nhập Store Key giữ nguyên, trừ hai điểm…".
- spec.md:93: câu tóm tắt "tắt các nút rời màn ghép".

**Đối chiếu:**
- Code: StorePairingScreen.tsx:84, `TextField … disabled={rePairingStore}`.
- spec.md:101.
- design.md:11.
- tasks.md:138.

**Tình huống:**
- Hiện nay ô Store Key chỉ bị tắt khi `rePairingStore`, nên trong lượt ghép bằng key người dùng vẫn sửa được ô này. Bấm Enter thì bị chặn ở dòng 33 (`if (loading) return`).
- R5, design.md:11 và T07 tắt ô Store Key trong mọi lượt ghép. Design.md:11 cũng ghi đúng là hiện nay ô này "chỉ tắt khi `rePairingStore`".
- Proposal thì nói luồng key chỉ đổi hai điểm và không nhắc ô Store Key. Câu tóm tắt ở R4 cũng bỏ ô này.
- Vì vậy proposal mâu thuẫn với design, spec và tasks, và khẳng định sai về code. Đây cũng là loại vấn đề mà A-69 đã chặn. Người đọc proposal, kể cả Linh khi xác nhận QRP-T00, sẽ thấy phạm vi thay đổi hẹp hơn thực tế.

**Đề xuất sửa:**
- Ở proposal.md:28, liệt kê đủ: ô Store Key, "Quay lại" và "Chưa có quán? Tạo quán mới" bị tắt trong lượt ghép (hiện nay sửa hoặc bấm được), và nút "Tải lại ứng dụng" sau 30 giây.
- Ở spec.md:93, chỉ dẫn sang "theo QRP-R5" mà không liệt kê, hoặc ghi đủ "tắt ô Store Key và các nút rời màn ghép".
- Ở QRP-T00 không bắt buộc hỏi Linh về ô Store Key. Nếu T00 là nơi Linh xác nhận mọi thay đổi của luồng key thì thêm ô này vào.

### B-59: TC-07 chỉ kiểm việc ẩn nút khi lượt bằng link lỗi (không chặn)

**Vị trí:** testplan.md:119, 129.

**Tình huống:** (f4-e) chỉ kiểm lượt bằng link lỗi sau 30 giây. Lượt bằng key đi qua `pairMutation` hiện có, với `onError` riêng ở StorePairingScreen.tsx:45–47. Lượt bằng ảnh có lỗi riêng `PAIRING_IMAGE_READER_UNAVAILABLE`. Một bản hiện thực chỉ xóa cờ "mạng chậm" trong nhánh đổi mã vẫn đạt TC-07, trong khi khi lượt key hoặc lượt ảnh lỗi sau 30 giây, nút và câu mạng chậm vẫn còn.

**Đề xuất sửa:** thêm hai biến thể, với cùng kỳ vọng như (f4-e):
- như (f4-b), nhưng mock `pairStore` báo lỗi lúc 31 giây;
- như (f4-c), nhưng gọi `route.abort()` cho request `jsqr` lúc 31 giây.

Nếu không thêm ca, ghi ở T07 rằng nút và câu mạng chậm suy ra từ một trạng thái lượt dùng chung cho key, link và ảnh.

### B-60: chưa ghi cách test E2E điều khiển mock trong bộ nhớ (không chặn)

**Vị trí:**
- design.md:35 (dòng `src/adapters/mock`);
- tasks.md:87–99 (QRP-T04);
- testplan.md:16.

**Tình huống:**
- Port mock chạy trong bộ nhớ của trang và được dựng lại mỗi lần tải trang (runtimePorts.ts:70–72). App không đưa port ra `window`.
- TC-07 (e), (f1)–(f4) cần ba việc mà spec chưa nói cách làm:
  - giữ lời gọi `redeemCode` hoặc `pairStore`;
  - trả kết quả ở mốc 31 hoặc 40 giây giả;
  - đếm "yêu cầu ghép" trên trang mới.
- Sau khi tải lại, mock được dựng lại. Vì vậy cấu hình giữ hay trả phải được nạp lại cho từng tài liệu, và bộ đếm của trang mới bắt đầu từ 0.

**Đề xuất sửa:** thêm vào đầu ra của QRP-T04 một điểm điều khiển chỉ dành cho test, chỉ có ở chế độ mock, gồm kế hoạch giữ hoặc trả theo giờ giả và nhật ký lời gọi. Có thể nạp bằng `page.addInitScript`, bằng cờ fixture như `ownerCreateFixture` (runtimePorts.ts:74), hoặc qua mock HTTP như `__pos_owner_mock`. Ghi rõ rằng bộ đếm của (f4) được đọc trên trang mới.

## Đã kiểm, không có finding

- **Hồ sơ task:** bảng "Finding vòng 15" (dòng 348–357) ghi đúng mức của B-56 và B-57. Dòng B-55 ghi "A, B: đóng ở vòng 15", khớp báo cáo vòng 15 của mình.
- **Câu "Hai điểm này chờ Linh xác nhận"** ở proposal và QRP-T00 (tasks.md:18) không mâu thuẫn với design, ngoài phần thiếu ô Store Key đã nêu ở B-58.
- **Đồng hồ giả bị dừng:** TanStack Query báo kết quả qua `setTimeout(0)`, nên test phải chạy đồng hồ từng bước nhỏ (`runFor`). Đây là chi tiết viết test, không phải lỗi spec. Repo đã làm như vậy ở tests/supabase/idempotencyLifecycle.spec.ts:31.
