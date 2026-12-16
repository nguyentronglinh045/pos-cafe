Báo cáo reviewer A, vòng spec 36

Lưu nguyên văn báo cáo của subagent reviewer ngày 15/12/2026. AI điều phối chỉ bỏ thụt lề khi chuyển và thêm dòng này. Bảng xử lý ghi chú nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: APPROVE**

Reviewer A, vòng spec 36. Review commit `98ee285` (DEC-QRP-19) so với `5fe79e8`, đối chiếu code `dc8d936`. Không có finding chặn; có ba ghi chú không chặn, A-121 đến A-123.

## Kết quả theo 4 mục cần kiểm

1. **DEC-QRP-19 so với lời Linh: đúng.**
   - Nửa đầu câu Linh gửi ("panel vẫn hiện cảnh báo… Spec không nói rõ chỗ này nên mình chưa sửa") là Linh trích lại báo cáo của AI. DEC ghi phần này là điều AI thấy khi tự thử trên mock, như vậy là đúng.
   - Yêu cầu của Linh được ghi đúng ý: "đổi cảnh báo thành lưu ý để không bị bắt bẻ câu chữ hay cách hiển thị".
   - Ba phương án ghi đúng. Lựa chọn của Linh, "lưu ý chung, giữ khung vàng", ghi đúng.
   - Còn hai chi tiết nhỏ về nguồn của câu chữ, xem A-123.
2. **Câu lưu ý trong spec, use case, testplan, design và code: nhất quán.**
   - Câu mới khớp đúng từng byte ở proposal, spec QRP-R1 (dòng 19), UC-QRP-01 bước 4, TC-QRP-01, code `PairingQrPanel.tsx:15` và E2E `qr-pairing-panel.spec.ts`. Tôi đã kiểm bằng `grep -c -F` với một chuỗi duy nhất: mỗi file đúng 1 lần khớp.
   - Lưu ý hiện ở mọi trạng thái: trong code `dc8d936`, phần tử `<p data-testid="pairing-warning">` (dòng 133–135) render không điều kiện, còn khung giờ, nút và QR đều nằm sau `showing`/`link`. Lớp màu giữ khung vàng (`border-[#fde68a] bg-[#fffbeb] text-[#92400e]`). Panel chỉ được render khi `visibleSection === "pairing" && devicePairing && canPair` (`GeneralSettingsDrawer.tsx:302`), nên "mọi trạng thái của panel" đúng với phạm vi của panel.
   - Design dòng 252 ("lưu ý `pairing-warning` (khung vàng, hiện ở mọi trạng thái của panel; DEC-QRP-19)") và TC-QRP-18 (a) ("`pairing-warning` vẫn hiện lưu ý") khớp với test thành phần mới `PairingQrPanel.test.tsx:245–246`.
3. **Câu cảnh báo cũ: không còn trong change.**
   - Chuỗi "Ai có mã này" chỉ còn trong phần Nguồn của DEC-QRP-19, trích có chủ đích. Code `dc8d936` cũng không còn chuỗi này (`git grep` trên `src`, `tests`, `ui-audit` không có kết quả).
   - Chữ "cảnh báo" còn ba chỗ, không chỗ nào mâu thuẫn: tiêu đề và phần Nguồn của DEC-QRP-19, dòng trạng thái đầu proposal (mô tả việc đổi cảnh báo thành lưu ý), và proposal dòng 264 (cảnh báo PIN sai quá 5 lần, không liên quan).
   - `tasks.md:161` chỉ nêu testid `pairing-warning`, không có câu chữ.
4. **Câu "Ảnh PNG không có câu này": đúng.**
   - `pairingQrImage.ts` không có chuỗi lưu ý hay chuỗi cảnh báo nào.
   - `paintPairingImage` chỉ vẽ dòng tiêu đề, QR, dòng giờ hết hạn và dòng hướng dẫn.
   - Test TC-QRP-21 trong code đã chốt `texts` đúng bằng ba loại chữ đó. Spec QRP-R3 cũng không liệt kê lưu ý trong ảnh.

## Ghi chú (không chặn)

**A-121: hồ sơ task chưa ghi DEC-QRP-19.**
- Vị trí: `docs/workflow/tasks/qr-device-pairing-2026-12-06.md`. `98ee285` không sửa file này; grep `DEC-QRP-19` không có kết quả.
- Vấn đề: hai lần trước, DEC-QRP-17 và DEC-QRP-18 đều có dòng ở mục Trạng thái, Bước tiếp theo và danh sách báo cáo review. DEC-QRP-19 chưa có dòng nào.
- Câu sửa đề xuất:
  - Mục Trạng thái: "Ngày 15/12/2026 Linh chọn đổi cảnh báo trong panel QR thành lưu ý chung, giữ khung vàng (DEC-QRP-19); code ở `dc8d936`; vòng spec 36 kiểm phần ghi này."
  - Bước 1: thêm "vòng spec cho DEC-QRP-19 (từ vòng 36) `APPROVE`".

**A-122: vế "hiện ở mọi trạng thái" mới có ca kiểm cho trạng thái tạm dừng.**
- Vị trí: `testplan.md` (TC-QRP-01, TC-QRP-18) và `traceability.md` (ghi chú QRP-R1).
- Vấn đề:
  - Spec và DEC liệt kê bốn trạng thái: đang có mã, đang tạo mã, lỗi, tạm dừng.
  - Testplan chỉ kiểm hai: đang có mã (TC-QRP-01) và tạm dừng (TC-QRP-18 (a)). Test code cũng chỉ thêm phép kiểm cho trạng thái tạm dừng.
  - Code hiện render lưu ý không điều kiện nên hành vi đang đúng, nhưng chưa có ca nào bắt được nếu sau này lưu ý bị đặt sau `showing`.
  - Traceability chưa ghi vế này kiểm ở đâu.
- Câu sửa đề xuất:
  - Thêm vào mong đợi của TC-QRP-18 (g), giai đoạn "Đang tạo mã QR…", và của một ca lỗi tạo mã (ví dụ TC-QRP-18 (d1) hoặc (f)): "`pairing-warning` vẫn hiện lưu ý (DEC-QRP-19)".
  - Thêm vào traceability phần QRP-R1: "Lưu ý hiện ở mọi trạng thái của panel kiểm ở TC-QRP-01, TC-QRP-18 (a), (g), (d1)."

**A-123: DEC-QRP-19 chưa ghi ai soạn câu chữ, và chưa có dòng Hệ quả.**
- Vị trí: `proposal.md:357–359`.
- Vấn đề:
  - Câu lưu ý mới là câu xem trước AI đưa ra lúc hỏi. Linh chọn phương án, không viết hay sửa câu. DEC chỉ ghi "Câu mới: …", không nói rõ điều này.
  - Phương án (2) Linh chọn không nói "luôn hiện" bằng chữ, khác với (1). Ý "hiện ở mọi trạng thái" suy ra từ chữ "lưu ý chung", đối lập với (3) "ẩn khi không có mã". Đây là cách AI hiểu lựa chọn của Linh.
  - DEC-QRP-17 và -18 đều có dòng Hệ quả liệt kê artifact đã sửa; DEC-QRP-19 chưa có.
- Câu sửa đề xuất:
  - "Câu mới do AI đưa ra khi hỏi và Linh chọn phương án kèm câu này: '…'. AI hiểu 'lưu ý chung' là hiện ở mọi trạng thái của panel, như phương án (1) và trái với phương án (3)."
  - Thêm "Hệ quả: QRP-R1 và scenario của nó, UC-QRP-01 bước 4 và bảng đầu ra, design mục Panel Cài đặt, TC-QRP-01, TC-QRP-18 (a)."

## Lệnh đã chạy (chỉ đọc)

- Trên `D:/Workspace/pos-cafe-de-tai-docs-local`:
  - `git log --oneline -4 98ee285`; `git diff --stat 5fe79e8 98ee285`; `git diff --word-diff=plain 5fe79e8 98ee285 -- openspec docs/workflow/tasks/qr-device-pairing-2026-12-06.md`.
  - `git show 98ee285:<artifact>`, grep `cảnh báo|Ai có mã|pairing-warning|lưu ý "` trên bảy artifact và hồ sơ; grep `DEC-QRP-1[789]` trong hồ sơ; xem TC-QRP-01 và ghi chú QRP-R1 trong traceability.
  - `grep -c -F "<câu lưu ý>"` trên proposal, spec, usecases, testplan ở `98ee285`.
- Trên worktree code:
  - `git log --oneline -3 dc8d936`; `git show dc8d936`; `git show dc8d936:src/app/drawers/admin/PairingQrPanel.tsx` (dòng 105–175).
  - Grep `PairingQrPanel` trong `src` (`GeneralSettingsDrawer.tsx:302–304`).
  - Grep `warning|Ai có|Lưu ý` trong `src/app/drawers/admin/pairingQrImage.ts`.
  - `grep -c -F` câu lưu ý trên `PairingQrPanel.tsx` và `qr-pairing-panel.spec.ts`; `git grep "Ai có mã này" dc8d936 -- src tests ui-audit`.

## Giới hạn

- Không chạy `openspec validate`, vitest, smoke hay UI audit.
- Không đối chiếu transcript cho lời Linh, ba phương án và câu xem trước. Tôi dùng bản nguyên văn coordinator gửi.
- Không kiểm nội dung lịch sử đã gộp ở tag `archive/docs-qr-device-pairing-20261206`.
- Tôi đọc `pairingQrImage.ts` từ cây làm việc của worktree; `dc8d936` không sửa file này.
