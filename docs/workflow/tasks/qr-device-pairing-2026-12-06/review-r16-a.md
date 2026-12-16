Báo cáo reviewer A, vòng spec 16

Lưu nguyên văn báo cáo của subagent reviewer ngày 09/12/2026. AI điều phối chỉ thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: CHANGES_REQUESTED.** Spec R4 đã hết mâu thuẫn và A-70 đã đóng. A-69 vẫn mở ở một chỗ. Câu sửa mới ở proposal ghi "Luồng nhập Store Key giữ nguyên, trừ hai điểm", nhưng change này còn đổi một điểm thứ ba trong lượt ghép bằng key: tắt ô Store Key. Câu gợi ý sửa của tôi ở vòng 15 cũng bỏ sót điểm này. Phần sửa chỉ cần thêm vài chữ. Về B-56 và B-57, trong phạm vi tôi kiểm, cả hai đã đóng.

## Candidate

- Lệnh `sha256sum -c` với manifest r16 (39 file) cho 39/39 OK lúc 09/12/2026 07:48:09 và lúc 07:52:12, khi kết thúc. SHA-256 của file manifest: `f39bccb1…ad55`.
- Repo docs đang ở HEAD `ada0307` và còn phần sửa chưa commit. Code đối chiếu ở `29852a5`.
- Diff giữa `qrp-r15` và `qrp-r16` gồm 9 file. Ngoài hai báo cáo vòng 15, thay đổi chỉ nằm ở các chỗ mà bảng "Finding vòng 15" đã kê.

## Finding vòng 15 của reviewer A

| Finding | Trạng thái | Ghi chú |
|---|---|---|
| A-69 (chặn) | Còn mở, chặn | Spec R4 (spec.md:93) đã đúng: chỉ giữ nguyên định dạng key, cách kiểm key và Store Key của quán, phần lượt ghép bằng key thì dẫn sang QRP-R5. Còn proposal.md:28 vẫn liệt kê thiếu, xem bên dưới. |
| A-70 | Đóng | Câu mới "Mạng đang chậm. Bạn có thể đợi thêm, hoặc kiểm tra mạng rồi tải lại ứng dụng để thử lại." đã thay đủ ở spec R5 và scenario, UC-03, design mục Client, tasks, TC-07 và hồ sơ. Grep không còn câu cũ. Ghi chú rủi ro ở design.md:342 viết đúng: app không có service worker, nên bấm nút khi mạng vẫn treo thì trình duyệt hiện trang lỗi của chính nó, giống màn yêu cầu cập nhật hiện có. |

**Phần A-69 còn mở**

- **Vị trí:**
  - proposal.md:28, câu "Luồng nhập Store Key giữ nguyên, trừ hai điểm: trong lượt ghép, "Quay lại" và "Chưa có quán? Tạo quán mới" bị tắt (hiện nay bấm được), và lượt chạy quá 30 giây thì hiện nút "Tải lại ứng dụng"";
  - tasks.md:18 (mục QRP-T00);
  - hồ sơ `qr-device-pairing-2026-12-06.md`:85 (Việc chờ Linh).
- **Tình huống:**
  - Hiện nay, trong lúc nút đang hiện "Đang ghép...", ô Store Key vẫn nhập được, vì ô này chỉ tắt khi `rePairingStore` (StorePairingScreen.tsx:84 ở `29852a5`).
  - Change này tắt ô key trong mọi lượt ghép, kể cả lượt bằng key. Điều đó được ghi ở spec.md:101 (R5), design.md:11 (câu "Hiện ô key, "Quay lại" và "Tạo quán mới" chỉ tắt khi `rePairingStore`"), tasks.md:138 và usecases.md:136. TC-07 (f4-b) ở testplan.md:129 cũng kiểm ô Store Key bị tắt.
  - Như vậy proposal tự mâu thuẫn với design trong cùng change: proposal nói ngoài hai điểm thì luồng key giữ nguyên.
  - Tasks.md:18 và hồ sơ:85 không khẳng định danh sách đã đủ. Nhưng đây là danh sách Linh dựa vào để xác nhận ở QRP-T00, nên Linh sẽ duyệt mà không thấy thay đổi này.
  - "Ghép thiết bị" và "Quên Store Key?" hiện đã tắt khi `loading` (dòng 96 và 102), nên không phải điểm đổi thêm. Thêm ô key là danh sách đủ.
- **Đề xuất sửa:**
  1. proposal.md:28: "Luồng nhập Store Key giữ nguyên, trừ hai điểm: trong lượt ghép, ô Store Key, "Quay lại" và "Chưa có quán? Tạo quán mới" bị tắt (hiện nay vẫn dùng được trong lúc chờ), và lượt chạy quá 30 giây thì hiện nút "Tải lại ứng dụng"."
  2. tasks.md:18 và hồ sơ:85: thêm "ô Store Key" vào danh sách Linh xác nhận. Ở hồ sơ:85, đổi "tắt hai nút đó" thành "tắt ô key và hai nút đó".
  3. Không bắt buộc: ở spec.md:93, đổi "tắt các nút rời màn ghép" thành "tắt ô Store Key và các nút rời màn ghép". Như vậy phần tóm tắt sau dấu hai chấm không bị đọc thành danh sách đủ.

## Ý kiến về B-56 và B-57

- **B-56:** đóng, xét từ góc nghiệp vụ và độ nhất quán.
  - Ca (f4-e) bắt được bản hiện thực không ẩn nút khi lượt lỗi lúc 31 giây. Ca này cũng bắt được bản để trạng thái lượt khóa sau lỗi, vì kỳ vọng các điều khiển bật lại.
  - Biến đánh dấu trên `window` cùng sự kiện `load` phân biệt được tải lại thật với việc chỉ đổi màn về `landing`. Ở (f4-a), mock trả thành công lúc 40 giây và test kiểm lúc 41 giây, nên bắt được lượt cũ còn chạy nền.
  - Bản hiện thực đúng vẫn đạt mọi kỳ vọng, vì tải lại trang hủy request đang treo.
  - `PAIRING_UNAVAILABLE` từ bước đổi mã kết thúc lượt mà không đổi lại mã (design.md:293–295), nên (f4-e) có kết quả xác định.
  - Ghi chú, không phải finding: (f4-e) chỉ phủ lượt bằng link. Lượt bằng key báo lỗi ở helperText (StorePairingScreen.tsx:85), nhưng trạng thái lượt dùng chung cho cả hai, nên không cần thêm ca.
- **B-57:** đóng. Câu ở usecases.md:136 nay là "đi theo điều hướng hiện có, thường là màn nhập PIN", khớp design.md:342. Grep không còn câu nào hứa trang tải lại luôn vào màn nhập PIN.

## Kiểm thêm theo yêu cầu

- **Spec R4 mới so với baseline "Ghép thiết bị bằng Store Key"** (`openspec/specs/store-onboarding/spec.md`:43–61): không mâu thuẫn. Baseline chỉ quy định bốn điều:
  - ghép được bằng key;
  - lưu phiên ở client và chuyển sang bước chọn nhân viên;
  - mở lại app thì bỏ qua màn ghép;
  - ô key chỉ có placeholder.

  Baseline không nói gì về các nút trong lúc chờ. Lượt bằng key thành công vẫn vào bước chọn nhân viên. Nếu tải lại sau khi phiên đã được ghi, app đi theo điều hướng hiện có, khớp scenario "Mở lại app sau khi đã ghép". Requirement "Bảo mật Store Key" không bị ảnh hưởng.
- **proposal.md:38:** đúng. Delta chỉ có `## ADDED Requirements` (spec.md:1), nên khi archive, nội dung hai requirement baseline không đổi.
- **Các câu "giữ nguyên" khác về key:** đều đúng.
  - design.md:9: kiểm key bằng `signInWithPassword` và `storeNo` giữ nguyên.
  - design.md:299: change không sửa cách luồng key xử lý lỗi `getStoreSession`.
  - spec.md:115: lượt key chạy tiếp như cũ khi có link mở thêm.
  - hồ sơ:84: chữ "giữ nguyên" ở đây nói về giới hạn ở bước kiểm hợp đồng.

  Ngoài proposal.md:28 nêu trên, không còn câu nào khẳng định cả luồng Store Key không đổi.

## Finding mới

Không có. Phần còn lại vẫn tính vào A-69.

## Kiểm khác

- `review-r15-a.md` được lưu nguyên văn. Diff với bản gốc trích từ transcript chỉ khác dòng ghi chú của AI điều phối (dòng 3–4, ghi ngày 09/12/2026) và ký tự xuống dòng cuối file.
- `npx --no-install openspec validate add-qr-device-pairing --strict`: "Change 'add-qr-device-pairing' is valid".
- `trace_check.py` chạy với thư mục làm việc là scratchpad: kết quả OK.
- Tôi không ghi file nào trong repo, không gọi mạng và không đụng Supabase hay staging.
- Báo cáo không chứa Store Key, token, mã ghép hay PIN thật.
