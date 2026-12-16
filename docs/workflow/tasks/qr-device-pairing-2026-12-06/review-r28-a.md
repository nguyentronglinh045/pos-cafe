Báo cáo reviewer A, vòng spec 28

Lưu nguyên văn báo cáo của subagent reviewer ngày 14/12/2026. AI điều phối chỉ thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

Tôi kiểm manifest `qrp-candidate-r28.sha256` (SHA của file manifest bắt đầu bằng `cc4195872d35701d`) ở thư mục gốc docs hai lần trong ngày 14/12/2026:
- lúc bắt đầu, 09:25:48;
- lúc kết thúc, 09:28:50.

Cả hai lần đều khớp 63/63 file. HEAD là `438099c` trên nhánh `docs-qr-device-pairing-20261206`. Working tree khớp từng byte với snapshot `qrp-r28`.

Tại `438099c`, mọi file của candidate vòng 27 giữ nguyên, trừ hồ sơ task. Hồ sơ chỉ thêm kết quả vòng 27 và hai câu sửa theo A-92, đúng câu tôi đề xuất. Tôi không ghi file nào trong repo.

**Kết luận: CHANGES_REQUESTED.** Lời Linh được ghi đúng, và cách AI xử lý câu lệch về staging là đúng hướng. Còn hai finding chặn, mỗi cái chỉ cần sửa một câu:
- **A-93:** cam kết hỏi lại Linh trước khi ghi lên staging chưa có trong QRP-T15.
- **A-94:** hồ sơ còn ghi bộ spec là "bản nháp".

Ngoài ra có hai ghi chú không chặn (A-95, A-96).

## 1. Lời Linh và câu lệch về staging

Tôi đối chiếu với transcript phiên chính (giờ UTC, ngày 14/12/2026):
- 02:14:30: Linh hỏi "còn phần nào cần tôi quyết định không".
- 02:14:57: AI liệt kê ba việc. Ở việc 1, AI nói duyệt nghĩa là chấp nhận cả những phần AI đề xuất chưa có câu hỏi riêng, lấy ví dụ hai tab ghép hai quán cùng lúc. AI cũng nói sau khi duyệt thì AI code cục bộ và viết script QRP-T01 để Linh chạy. Cùng tin có câu "Duyệt spec **không** cho phép áp lên staging hay phát hành. Hai việc đó cần bạn giao riêng sau."
- 02:20:30: Linh trả lời "Duyệt, giao code". Câu này trùng nhãn nút AI đưa ra ("Duyệt, giao code" / "Chưa duyệt").

Các chỗ ghi đều khớp chat:
- DEC-QRP-15, khối "Linh duyệt bộ spec ngày 14/12/2026" trong hồ sơ, và QRP-T00 ghi đúng nguyên văn câu trả lời và đúng điều AI đã giải thích.
- Câu mới ở design.md:389 ("Linh duyệt cùng bộ spec") và DEC-QRP-12 không ghi quá ý Linh, vì AI đã nêu rõ đúng ví dụ hai tab ghép cùng lúc trước khi Linh duyệt.
- "Bộ được duyệt là bảy artifact của candidate vòng 27, có ở commit `438099c`" đúng: artifact ở HEAD trùng candidate vòng 27.

**Câu lệch về staging.** Theo DEC-QRP-14 mục 11, Linh đã "ok" cho việc áp staging và Preview sau khi review code. Tin ngày 14/12 lại nói việc này cần giao riêng.

DEC-QRP-15 (proposal.md:307) xử lý như sau:
- ghi rõ điểm lệch;
- giữ phạm vi của mục 11;
- hỏi lại Linh trước bước ghi đầu tiên lên staging ở QRP-T15.

Tôi thấy cách này đúng. Nó không thu hẹp điều Linh đã giao ngày 12/12, mà cũng không làm trái điều Linh được nghe lúc duyệt, vì Linh vẫn quyết trước khi có gì được ghi lên staging. QRP-T01 không bị ảnh hưởng: AI đã nêu QRP-T01 trong cùng tin, và Linh tự chạy script. Phần minh bạch trong DEC-QRP-15 đạt. Chỗ còn thiếu là cam kết này chưa được đưa vào tài liệu dùng để thực hiện, xem A-93.

## 2. Chỗ còn đọc thành "spec chờ duyệt"

Các chỗ đã đổi đúng:
- proposal:3 ("đặc tả đã duyệt");
- Câu hỏi phải chốt;
- tasks: đầu file, T00, T01;
- roadmap:39;
- chỉ mục `docs/workflow/tasks/README.md`;
- hồ sơ: Việc chờ Linh, Bước tiếp theo.

Các chỗ còn lại có chữ "chờ duyệt" hoặc "chờ Linh" đều không phải trạng thái của bộ spec:
- bảng lịch sử;
- câu mô tả finding cũ;
- phương án "chờ duyệt" của cách ghép ngược chiều ở design:350 và proposal:71.

Ngoại lệ là hồ sơ:61, xem A-94.

## 3. Ghi chú về `main`

Kiểm từ `D:/Workspace/pos-cafe`, không fetch:
- `origin/main` là `6f17840`. `29852a5` là tổ tiên của nó, cách 16 commit.
- `git diff --name-only 29852a5 origin/main` cho 22 file, trong đó có đủ bốn file DEC-QRP-15 nêu.
- Trong 22 file, spec chỉ trích `ci/release-policy.json`, `StoreKeyRotationPanel.tsx` và `OwnerCreateRequestScreen.tsx`. Chữ `README.md` trong spec là `tests/contracts/README.md`, không đổi. `AGENTS.md` là file hướng dẫn agent nên hợp lý khi nêu thêm.
- Các dòng `trustedFiles` mà spec trích (19–20, 27, 31, 75–76) không đổi.
- `StoreKeyRotationPanel.tsx` có dòng chèn ở đầu file và dòng bớt quanh 265. Các số dòng spec trích sau đó lệch, nhưng link trong spec đều ghim ở `29852a5`.

Cách xử lý "mỗi task đối chiếu lại, khẳng định nào không còn đúng thì dừng phần đó và báo, không tự sửa yêu cầu" không đổi yêu cầu nào. Quy tắc này ghi là "AI ghi thêm", không gắn tên Linh.

## 4. Phần sửa không đổi kỹ thuật

Diff so với `438099c` chỉ chạm vào: các dòng trạng thái, câu ghi người chấp nhận ở design.md:389 và DEC-QRP-12, DEC-QRP-15, hai dòng ở QRP-T00, dòng giao việc ở QRP-T01, và roadmap, chỉ mục, hồ sơ. Spec, use case, testplan và traceability không đổi.

Kiểm thêm:
- `openspec validate add-qr-device-pairing --strict`: valid.
- `trace_check.py` chạy từ scratchpad: OK.

## 5. `review-r27-a.md`

Khớp với báo cáo vòng 27 tôi trích lại từ transcript. Chỉ khác dòng ghi chú của điều phối (dòng 3–4) và ký tự xuống dòng cuối file.

## Finding

### A-93 (chặn): cam kết hỏi lại Linh trước khi ghi lên staging chỉ có ở DEC-QRP-15

**Vị trí:**
- tasks.md:230 (QRP-T15, "Phạm vi và quyền");
- Điều kiện bắt đầu của QRP-T15;
- tasks.md:5;
- hồ sơ:106 và Bước tiếp theo mục 4.

**Vấn đề:** DEC-QRP-15 ghi AI sẽ hỏi lại Linh trước bước ghi đầu tiên lên staging ở QRP-T15. Nhưng QRP-T15 vẫn chỉ ghi "Linh giao việc áp lên staging… chạy sau khi vòng code QRP-T14 đạt", và điều kiện bắt đầu chỉ là vòng code `APPROVE`. Các vị trí còn lại cũng không nhắc bước hỏi lại.

Người làm QRP-T15 theo tasks sẽ áp staging mà không hỏi. Như vậy hai chỗ ghi khác nhau về điều kiện bắt đầu của cùng một bước. Đây lại đúng là việc Linh được nghe lúc duyệt là "cần bạn giao riêng sau".

**Sửa đề xuất:**
- Thêm vào điều kiện bắt đầu của QRP-T15: "AI hỏi lại Linh và được Linh đồng ý trước bước ghi đầu tiên lên staging (DEC-QRP-15)".
- Thêm một vế tương ứng ở tasks.md:5, hồ sơ:106 và Bước tiếp theo mục 4.

### A-94 (chặn): hồ sơ còn ghi bộ spec là "bản nháp"

**Vị trí:** hồ sơ:61, "Bộ spec là bản nháp, **chưa code**, chưa phát hành."

**Vấn đề:** dòng đầu mục Trạng thái vẫn ghi "bản nháp", trái với proposal:3 ("đặc tả đã duyệt") và DEC-QRP-15. Câu này đọc thành bộ spec chưa được duyệt.

**Sửa đề xuất:** "Bộ spec đã được Linh duyệt ngày 14/12/2026 (DEC-QRP-15), **chưa code**, chưa phát hành."

### A-95 (không chặn): danh sách file đổi trên `main` đọc như đầy đủ

**Vị trí:** proposal.md:308.

**Vấn đề:** câu "có sửa `StoreKeyRotationPanel.tsx`, `OwnerCreateRequestScreen.tsx`, `ci/release-policy.json` và `AGENTS.md`" chỉ nêu 4 trong 22 file đã đổi.

**Sửa đề xuất:** "trong 22 file đã đổi, spec trích `ci/release-policy.json`, `StoreKeyRotationPanel.tsx`, `OwnerCreateRequestScreen.tsx`; ngoài ra `AGENTS.md` đổi".

### A-96 (không chặn): câu "chỉ đổi dòng trạng thái" hẹp hơn phần sửa thật

**Vị trí:** proposal.md, DEC-QRP-15 ("Phần ghi việc duyệt chỉ đổi dòng trạng thái, không đổi yêu cầu"); hồ sơ:102 ("chỉ đổi dòng trạng thái và thêm DEC-QRP-15").

**Vấn đề:** phần ghi này còn đổi câu ghi người chấp nhận ở design.md:389 và DEC-QRP-12. Nó cũng thêm quy tắc đối chiếu lại `main` ở QRP-T00 và cam kết hỏi lại trước khi ghi lên staging.

**Sửa đề xuất:** "chỉ đổi dòng trạng thái và câu ghi người chấp nhận, thêm DEC-QRP-15 và quy tắc đối chiếu lại mã; không đổi yêu cầu, thiết kế hay ca kiểm".

Báo cáo không chứa Store Key, token, mã ghép hay PIN thật.
