# Sửa nhanh D04, D10 và tắt tự điền ô Store Key — 18/12/2026

Nguồn code trước khi sửa: `main@6be3cb37c9ef7bd80f8907f358618da5d6f2fbec` (sau PR #118). Bản sửa: [PR #120](https://github.com/nguyentronglinh045/pos-cafe/pull/120), nhánh `fix/small-quality-fixes-20261218`, commit `ded6a45` (D04), `e6b5049` (D10), `53bc751` (ô Store Key). Linh merge PR #120 ngày 18/12/2026 thành `main@2e2d9bd2a743134238164b0890c076faeb06596a`.

## Đề bài

Sau khi sửa D07, D09 ([hồ sơ](defect-d07-d09-2026-12-18.md)), Linh hỏi còn lỗi nào xử lý nhanh được, ưu tiên nhanh gọn. Ba mục được chọn:

| Mã | Nguồn phát hiện | Nội dung lúc phát hiện |
| --- | --- | --- |
| D04 | SonarQube Community Build 26.12 quét cục bộ trên `86c9fd2`, 18/12/2026 | 10 issue Critical `typescript:S2871` trong `src/` (không tính test): gọi `sort()` không truyền hàm so sánh |
| D10 | Lượt đo độ phủ trên máy Windows, 18/12/2026 | Ca "cấu hình Vite của dự án chỉ bật HTTP mock khi DEV=true" trong `ownerOtpMiddleware.test.ts` quá thời gian chờ 5 giây ở lần chạy đầu (khởi động Vite thật, khoảng 5,7 giây khi cache nguội); chạy lại đạt, CI không gặp |
| — | [Chạy tay Owner Create của Lâm, 12/12/2026, phát hiện 2](../../../owner-create-chay-tay-2026-12-12/ket-qua-chay-tay.md#phát-hiện) | Chrome gợi ý tự điền Store Key cũ ở ô Ghép thiết bị; người dùng có thể chọn nhầm key của quán khác. Lâm đề xuất `autocomplete="off"` |

Mã D04, D10 theo danh sách defect của mục kiểm thử nộp cổng ngày 18/12/2026; góp ý của Lâm không có mã trong danh sách đó.

<a id="dec-df-02"></a>
## DEC-DF-02 — Gộp ba sửa nhỏ vào một PR vào `main`

- Trạng thái: đã chấp nhận.
- Ngày chốt: 18/12/2026.
- Người đề xuất / người chốt: Linh yêu cầu sửa ô Store Key và hỏi có push thẳng lên `main` được không. AI kiểm bảo vệ nhánh: `main` bắt buộc đi qua PR (không yêu cầu lượt phê duyệt) và 6 check (`Build, unit, tooling and mock UI`, Lint, Secret scan, CodeQL ×2, Dependency advisories), áp cả admin, nên không push thẳng được. Linh thấy một PR chỉ cho autocomplete thì tốn công; AI đề xuất gộp với D04 và D10; Linh chọn "Làm PR gộp".
- Phương án khác đã nêu: thêm GD-03 (chữ Sơ đồ bàn 12 px) vào cùng PR, cần Linh chốt trước; D05 (7 Blocker) và D06 (211 Critical ngoài `src/`) không gộp vì phải phân loại từng chỗ.
- Cách sửa D04: không dùng `localeCompare` như thông điệp của SonarQube gợi ý, vì thứ tự theo ngôn ngữ máy có thể làm lệch chuỗi so khớp payload ghi (`writePayload.ts`), chữ ký tùy chọn món và thứ tự mã quyền đã lưu. Dùng hàm so sánh cho cùng thứ tự với `sort()` mặc định của chuỗi.
- Phần chưa giao: D05, D06, GD-03, GD-04.

<a id="thay-doi"></a>
## Thay đổi trên `main` (PR #120)

| Commit | Tệp | Nội dung |
| --- | --- | --- |
| `ded6a45` | [`sortText.ts` dòng 5–6](https://github.com/nguyentronglinh045/pos-cafe/blob/2e2d9bd/src/core/sortText.ts#L5-L6) | Thêm `compareCodeUnits(left, right)`: `left < right ? -1 : left > right ? 1 : 0`, tức so theo đơn vị mã UTF-16 như `sort()` mặc định |
| `ded6a45` | [`sortText.test.ts`](https://github.com/nguyentronglinh045/pos-cafe/blob/2e2d9bd/src/core/sortText.test.ts) | 2 ca: thứ tự bằng `sort()` mặc định với chữ hoa, chữ có dấu, số, emoji, chuỗi rỗng; trả 0 khi bằng và đổi dấu khi đảo vế |
| `ded6a45` | [`mock/permissionAdminRepo.ts` dòng 94](https://github.com/nguyentronglinh045/pos-cafe/blob/2e2d9bd/src/adapters/mock/permissionAdminRepo.ts#L94), [dòng 252](https://github.com/nguyentronglinh045/pos-cafe/blob/2e2d9bd/src/adapters/mock/permissionAdminRepo.ts#L252); [`supabase/permissionAdminRepo.ts` dòng 168](https://github.com/nguyentronglinh045/pos-cafe/blob/2e2d9bd/src/adapters/supabase/permissionAdminRepo.ts#L168); [`OwnerEmailReceipts.tsx` dòng 45](https://github.com/nguyentronglinh045/pos-cafe/blob/2e2d9bd/src/app/drawers/admin/OwnerEmailReceipts.tsx#L45); [`permissionOverrides.ts` dòng 19](https://github.com/nguyentronglinh045/pos-cafe/blob/2e2d9bd/src/core/permissionOverrides.ts#L19); [`writePayload.ts` dòng 50](https://github.com/nguyentronglinh045/pos-cafe/blob/2e2d9bd/src/core/writePayload.ts#L50); [`permissionEmployeeFlow.ts` dòng 111](https://github.com/nguyentronglinh045/pos-cafe/blob/2e2d9bd/src/features/admin/permissionEmployeeFlow.ts#L111) (2 lệnh); [`orderFlow.ts` dòng 99, 163, 164](https://github.com/nguyentronglinh045/pos-cafe/blob/2e2d9bd/src/features/pos/orderFlow.ts#L99) | Truyền `compareCodeUnits` cho 11 lệnh `sort()`: 10 chỗ theo báo cáo SonarQube và lệnh sắp chuỗi JSON cuối `normalizedDraft` (`orderFlow.ts` dòng 164), cùng dạng nhưng không có trong báo cáo |
| `e6b5049` | [`ownerOtpMiddleware.test.ts` dòng 308](https://github.com/nguyentronglinh045/pos-cafe/blob/2e2d9bd/src/adapters/mock/ownerOtpMiddleware.test.ts#L308) | Giới hạn thời gian riêng của ca khởi động Vite: 20 giây |
| `53bc751` | [`StorePairingScreen.tsx` dòng 134–135](https://github.com/nguyentronglinh045/pos-cafe/blob/2e2d9bd/src/app/screens/StorePairingScreen.tsx#L134-L135) | Ô Store Key: `autoComplete="off"`, `spellCheck: false`, `autoCapitalize: "characters"` |
| `53bc751` | [`demoCopyPolish.test.tsx` dòng 131–132](https://github.com/nguyentronglinh045/pos-cafe/blob/2e2d9bd/src/app/demoCopyPolish.test.tsx#L131-L132) | Kiểm thuộc tính `autocomplete="off"` và `spellcheck="false"` của ô Store Key |

<a id="bang-chung"></a>
## Biên bản kiểm chứng

| Kiểm | Môi trường | Kết quả |
| --- | --- | --- |
| `npx tsc -b` | Máy Windows của Linh, Node 24.16.0 | Đạt |
| `eslint` các tệp đổi | Máy Windows của Linh | Đạt |
| `npx vitest run` | Máy Windows của Linh | Không chạy được: Smart App Control đang bật và chặn `@rolldown/binding-win32-x64-msvc` (log Code Integrity 20:31). AI không tắt Smart App Control |
| CI của PR #120 | GitHub Actions, lượt POS light CI [50305809332](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50305809332) | 16/16 check đạt; pha `unit` chạy 1.487/1.487 ca đạt (1.485 ca trước đó và 2 ca mới của `sortText.test.ts`) |
| Sau merge, `main@2e2d9bd` | GitHub Actions | POS light CI (lượt [50310295567](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50310295567)), Security scan, Code quality, Container image đạt; Frontend Preview đang xếp hàng khi ghi |

<a id="gioi-han"></a>
## Giới hạn

- Số 10 issue `typescript:S2871` lấy từ báo cáo SonarQube quét cục bộ ngày 18/12/2026, chưa đưa lên nhánh `docs`; tổng 11 lệnh `sort()` đổi đối chiếu được bằng diff của PR #120.
- Lúc ghi hồ sơ chưa quét lại SonarQube. Cập nhật 18/12/2026: quét lại `main@2e2d9bd` cho `src/` 0 Blocker, 0 Critical, toàn kho giảm đúng 10 issue ([hồ sơ M08](sonarqube-m08-2026-12-18.md#ket-qua)).
- D10 không tái hiện được trong CI; bản sửa chỉ nâng giới hạn thời gian và chưa chạy lại lượt đo độ phủ trên Windows.
- `autocomplete="off"` là gợi ý cho trình duyệt; Chrome có thể vẫn hiện gợi ý tự điền. Chưa kiểm tay trên Chrome.
- Danh sách defect nộp cổng ngày 18/12/2026 ghi trạng thái theo bản bàn giao `86c9fd2` (D04, D10 mở).

<a id="review"></a>
## Review độc lập

Subagent Claude Code (AI review, 18/12/2026), chỉ đọc, cho code `6be3cb3..2e2d9bd` và bản nháp hồ sơ: APPROVE, không có ý chặn. Reviewer xác nhận 11 lệnh đổi đều sắp mảng chuỗi không có ô trống nên thứ tự không đổi, không còn `sort()` thiếu hàm so sánh trong `src/` ngoài test, và số dòng trong các link khớp `2e2d9bd`. Ý không chặn đã sửa: câu về bảo vệ nhánh (bắt buộc PR nhưng không yêu cầu lượt phê duyệt), CI sau merge, câu chữ trong `report-source-map.md`, giới hạn về nguồn số SonarQube. Ý không chặn để lần sau: `descendingCodeUnits` trong `src/adapters/mock/permissionAdminRepo.ts` và hàm so sánh trong `src/core/permissionOverrides.ts` làm cùng việc với `compareCodeUnits`, có thể dùng chung.
