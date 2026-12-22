# Biên bản phát hành, áp SQL và nghiệm thu giới hạn số lần nhập sai PIN

Change: [`add-employee-pin-attempt-limit`](../../../../openspec/changes/archive/2026-12-22-add-employee-pin-attempt-limit/proposal.md). Biên bản này ghi PINL-T09, PINL-T10, PINL-T11, PINL-T13, PINL-T14, PINL-T15 (gồm TC-PINL-33 trên domain demo) và TC-PINL-35 của PINL-T11 trong [tasks.md](../../../../openspec/changes/archive/2026-12-22-add-employee-pin-attempt-limit/tasks.md). Giờ ghi theo giờ Việt Nam (UTC+7).

Môi trường: database staging của dự án (không dùng database gốc), bản Preview dùng staging và domain demo `pos-cafe-azure.vercel.app`, cũng dùng staging. Dữ liệu thử nằm trên quán thử #0032; nhân viên thử "Thu ngân thử PINL" do Linh tạo ngày 20/12/2026. AI không biết PIN đúng của nhân viên nào. AI chỉ nhập PIN sai `000000` trên bản Preview (riêng ngày 22/12/2026 cả trên domain demo, theo yêu cầu của Linh) và đọc database ở chế độ chỉ đọc qua SQL Editor; Linh nhập PIN đúng, Store Key và đặt PIN mới. Biên bản không ghi PIN, token, khóa hay URL staging.

Trạng thái (22/12/2026): TC-PINL-32, TC-PINL-33 và TC-PINL-35 đạt. Tài liệu gốc trong `docs/` đã cập nhật, change đã archive.

## PINL-T09 — Phát hành giao diện (20/12/2026)

- Code PINL-T03 đến PINL-T08b vào `main` qua [PR #134](https://github.com/nguyentronglinh045/pos-cafe/pull/134), commit merge `54df680`, sau khi CI đạt 19/19.
- Linh duyệt environment `production`; workflow phát hành chạy thành công, domain demo và bản Preview chạy build `54df680`. Lần phát hành `ee1ba2e` chạy trước đó bị hủy vì có bản mới hơn; `54df680` đã bao gồm commit đó.
- Kiểm staging chỉ đọc trước khi áp: MD5 `prosrc` của `permission_start_session` và `private.permission_pin_change` khớp khối kiểm của file áp; bảng `private.employee_pin_attempts` chưa có; `reset_employee_pin`, `start_employee_session` không gọi được từ `anon` hay `authenticated`; `seed_employee`, `verify_employee_pin` không còn.
- TC-PINL-31 (c) trên Preview `54df680`: AI chọn "Thu ngân demo" và nhập `000000` 12 lần lúc 21:05–21:07; lần nào cũng chỉ hiện "PIN không đúng. Vui lòng thử lại.", không có cảnh báo, không bị chặn. Log API ghi 12 lời gọi `permission_start_session` trong khoảng đó, đều HTTP 200. Linh nhập PIN đúng một lần và vào được POS (phiên lúc 21:13:00). **Đạt.**

## PINL-T10 — Áp `employee-pin-attempt-limit.sql` lên staging (20/12/2026, khoảng 21:15)

- Linh đồng ý ngay trước khi áp ("Đồng ý áp"). Một subagent reviewer độc lập (AI review) đọc file và kết quả kiểm, kết luận an toàn để áp.
- Nội dung chạy: file ở `main@54df680`, thêm `set local lock_timeout = '5s';` ngay sau `begin;`; dòng LF; SHA-256 `d132424055879374d2be661b10c544f26c54d5bd61eb2ac499562e800b5d22d7`. AI đặt nội dung thẳng vào editor bằng script, không gõ phím, để editor không chèn thụt lề. Kết quả: "Success. No rows returned".
- Kiểm sau khi áp, đều đạt: bảng có, 0 dòng; RLS bật, không policy; `anon`, `authenticated`, `service_role` không có quyền trên bảng; quyền gọi `permission_start_session` giữ như trước (chỉ `authenticated`); trigger `employees_pin_attempts_reset` bật; MD5 hai hàm `fe862808d9b2ffd6203577847e2db760` và `f718314cadf25f11648278c14137e6b9`; sáu hàm phụ có, không role client nào gọi được; `security definer` giữ nguyên; `lock_timeout` của phiên về 0.

## PINL-T11 — Nghiệm thu lần đầu trên Preview (20/12/2026)

TC-PINL-32 trên Preview `54df680`, trước khi có DEC-PIN-14:

| Bước | Kết quả | Đánh giá |
| --- | --- | --- |
| 1 | Lần 1–5: "PIN không đúng. Vui lòng thử lại."; lần 6: "… Bạn đã nhập sai 6 lần. Sai thêm 4 lần, đăng nhập bằng PIN sẽ bị chặn 10 phút."; lần 9: "… sai 9 lần. Sai thêm 1 lần …"; lần 10: "PIN của Thu ngân thử PINL đang bị chặn tới 21:37." và "Còn 9:59", bàn phím tắt | Đạt |
| 2 | `failed_count = 10`, `updated_at` 21:27:20, `locked_until` 21:37:20 (600 giây); cả bảng một dòng | Đạt |
| 3 | Tải lại trang, nhập sai một lần: hiện lại câu chặn tới 21:37, "Còn 9:25"; dòng đếm không đổi | Đạt |
| 4 | Linh đăng nhập nhân viên khác trên cùng máy, vào được POS | Đạt |
| 5 | Đặt PIN mới trong quản trị xóa dòng đếm ở server, nhưng màn PIN trên cùng máy vẫn khóa tới hết đếm ngược, vì trạng thái chặn nằm trong bộ nhớ trang | **Không đạt về giao diện** |

Ghi chú bước 5: log API ghi đặt PIN mới lúc 21:50:30, sau đó 10 lần đăng nhập sai lúc 21:50:58–21:51:37 (nhịp bấm tay) làm nhân viên thử bị chặn lại, rồi đặt PIN lúc 21:52:03 và 21:52:34. Sau khi AI tải lại tab, Linh đăng nhập bằng PIN mới, tạo phiên `normal` lúc 21:57:39 và bảng đếm về 0. 10 lần sai lúc 21:51 nhiều khả năng do nhập nhầm PIN.

Ghi nhận thêm: ngay sau khi tải lại trang, chọn nhân viên đang bị chặn chưa hiện trạng thái chặn; trạng thái chỉ hiện sau lần gửi PIN đầu tiên, vì máy chỉ biết qua phản hồi của server.

Kết quả bước 5 dẫn tới DEC-PIN-14: Linh chốt giữ chặn khi đặt PIN mới trong quản trị, chỉ chủ quán là ngoại lệ. Spec cập nhật ở `88168b8`, Linh duyệt ("Duyệt spec").

## PINL-T13 — SQL bổ sung giữ chặn (20/12/2026)

- [PR #136](https://github.com/nguyentronglinh045/pos-cafe/pull/136), commit `720e349`, merge vào `main` ở `10aa5c8` sau khi 18 check CI đạt, gồm `Build, unit, tooling and mock UI` và `PIN attempt limit SQL contracts on PostgreSQL 16`. Linh cho merge khi CI xanh.
- File mới `supabase/candidate/employee-pin-lock-holds.sql` và `employee-pin-lock-holds-rollback.sql`, dòng LF. MD5 thân hàm trigger sau khi áp: `fbd7c851cd72063175085dcc965035fb`. SHA-256 file áp trong git: `8d6e1fc829c9694d2d397f10519a241bacc6ebaf8fdd47735981b93994e658e8`.
- Mock `mockPermissionWritePin` theo cùng quy tắc; unit mock TC-PINL-08 (a), (f).
- Kiểm trên máy: test hợp đồng SQL trên PostgreSQL 16 thử (loopback, database nhân bản từ chuỗi nền) đạt 36/36, gồm TC-PINL-08 dưới thân hàm cũ và mới, TC-PINL-36 (1), (2, 3), (5); `vitest run src/adapters/mock` đạt 228/228.
- **Lệch so với task:** PINL-T13 ghi "review độc lập phần SQL", nhưng PR #136 được merge chỉ dựa trên test hợp đồng và CI. Linh không review code trước khi merge ngoài việc cho merge khi CI xanh.
- **Review độc lập bổ sung sau khi merge (21/12/2026, Linh yêu cầu).** Đây là **AI review**: một subagent Claude Code chỉ đọc, đối chiếu diff `54df680..720e349` (merge `10aa5c8` giống hệt) với DEC-PIN-14, PINL-R6, TC-PINL-08, TC-PINL-36. Kết luận `APPROVE`, không có lỗi chặn. Reviewer tự tính lại hai MD5, kiểm khối kiểm, transaction, quyền, các lối của chủ quán, lối quản trị không đổi được vai trò thành chủ quán (`OWNER_PROTECTED`), tranh chấp với lần sai thứ 10, thứ tự gỡ (file gỡ gốc `drop` hàm trigger, không kiểm MD5 của nó) và mock. Phát hiện:
  - minor: chưa có ca đặt lại PIN khi dòng chặn đã hết hạn nhưng chưa bị xóa (SQL và mock);
  - minor: chưa có ca tranh chấp ở 9 lần sai giữa lần sai thứ 10 và đặt lại PIN dưới thân hàm mới;
  - nit: repo không có `.gitattributes`; áp file từ bản checkout CRLF trên Windows làm MD5 lệch, file gỡ sẽ từ chối (an toàn nhưng chặn việc gỡ);
  - nit: hai lần áp chạy đồng thời báo lỗi PostgreSQL thay vì mã PINL;
  - nit: TC-PINL-23 (d) chỉ còn chạy với thân hàm mới.
- **Sửa theo review ([PR #137](https://github.com/nguyentronglinh045/pos-cafe/pull/137), Linh yêu cầu "Sửa luôn", merge vào `main` ở `f166067` ngày 21/12/2026 sau khi CI xanh 17/17).** Thêm vào TC-PINL-08 (DEC-PIN-14) ở cả test hợp đồng SQL và unit mock ca đặt lại PIN khi chặn đã hết hạn nhưng dòng còn: dòng giữ nguyên, lần đăng nhập sau bằng PIN mới vào được và xóa dòng. Thêm TC-PINL-23 (e): lần sai thứ 10 tranh chấp với đặt lại PIN theo hai thứ tự (lần sai trước thì giữ chặn, `locked_until` không đổi; đặt lại trước thì đếm lại từ 1), có trong danh sách tên ca bắt buộc của workflow `pin-attempt-limit-sql`. Thêm `.gitattributes` giữ LF cho `supabase/candidate/*.sql`. Không đổi file SQL nên staging không cần áp lại. Trên máy: test hợp đồng SQL 37/37, unit mock 229/229. Hai nit về áp đồng thời và TC-PINL-23 (d) giữ nguyên.

## PINL-T14 — Áp `employee-pin-lock-holds.sql` lên staging (21/12/2026)

- Kiểm chỉ đọc trước khi áp: MD5 thân `private.employee_pin_attempts_reset()` là `7f68bcc77b7c8dc471f294a1bf3aca15`, khớp khối kiểm; bảng đếm 0 dòng.
- Linh đồng ý ngay trước khi áp ("Đồng ý áp"). Nội dung chạy là file ở `main@10aa5c8`, SHA-256 khớp file trong git, dòng LF. Kết quả: "Success. No rows returned".
- Kiểm sau khi áp, đều đạt: MD5 thân hàm trigger `fbd7c851cd72063175085dcc965035fb`; `security definer`, `search_path=pg_catalog` giữ nguyên; trigger bật (`O`); `anon`, `authenticated`, `service_role` không có quyền `execute`; MD5 hai hàm `fe862808…` và `f718314c…` không đổi; bảng đếm 0 dòng; `lock_timeout` về 0.
- Giao diện không phát hành lại.

## PINL-T15 — Nghiệm thu lại TC-PINL-32 bước 5 đến 7 (21/12/2026)

Trên bản Preview `54df680` dùng staging đã áp hai file. Linh ghép lại quán #0032 trên tab Preview mới.

| Bước | Diễn biến | Đánh giá |
| --- | --- | --- |
| Chuẩn bị | AI nhập `000000` 10 lần; cảnh báo lần 6, lần 9 đúng câu; lần 10 hiện "đang bị chặn tới 09:24", "Còn 9:59". DB: `failed_count = 10`, `updated_at` 09:14:00, `locked_until` 09:24:00 | Đạt |
| 5 (a) | Linh đặt PIN mới lúc 09:14:43 (revision 4 lên 5) và lúc 09:21:14 (lên 6) khi đang bị chặn. DB vẫn `failed_count = 10`, chặn tới 09:24:00. Tải lại trang, chọn nhân viên thử, nhập PIN mới: hiện "đang bị chặn tới 09:24", "Còn 5:15"; dòng đếm không đổi | Đạt |
| 5 (b) | Sau 09:24, Linh đăng nhập nhân viên thử bằng PIN mới: phiên lúc 09:36:30, dòng đếm bị xóa | Đạt |
| 5 (c) | AI nhập `000000` 3 lần (`failed_count = 3`); Linh đặt PIN mới khác (revision lên 7): dòng đếm bị xóa; Linh đăng nhập ngay bằng PIN đó, phiên lúc 09:38:47 | Đạt |
| 6 | Không nhân viên nào của quán thử còn dòng đếm; cả bảng 0 dòng | Đạt |
| 7 | Linh đồng ý riêng ("Đồng ý chạy bước 7"). Script trong trang Preview gọi `permission_start_session` cho nhân viên thử với PIN `000000` và `Prefer: tx=rollback`, bằng phiên quán của trang. Phản hồi HTTP 200, `INVALID_PIN`, `failedAttempts: 1`; DB có `failed_count = 1`, không có phiên mới. Tức lời gọi vẫn được commit: kết quả an toàn (a) | Đạt |
| Dọn | Linh đăng nhập đúng một lần lúc 09:48:22; cả bảng 0 dòng | Xong |

Các lần không tính và ghi chú:

- Lần chặn đầu sáng 21/12 (08:32:53 tới 08:42:53) không dùng được cho 5 (a): Linh đặt PIN lúc 09:00:13, sau giờ hết chặn. Dòng chặn đã hết hạn được giữ lại như ghi chú trong file áp và bị xóa ở lần đăng nhập kế tiếp. AI chặn lại lúc 09:14 để làm lại 5 (a).
- Lần đăng nhập lúc 09:26:06 tạo phiên cho Chủ quán, không phải nhân viên thử (log API chỉ có một lời gọi `permission_start_session` sau 09:24 trước khi Linh làm lại). Sau khi tải lại trang, màn chọn nhân viên tô sẵn thẻ "Chủ quán"; dễ nhập PIN cho nhầm người. Điểm này ngoài phạm vi DEC-PIN-14, ghi lại để xem xét UX.
- Bước 7, lần gọi đầu thiếu header `x-pos-permission-contract: 2` mà ứng dụng luôn gửi; server trả HTTP 426 `WRITE_PROTOCOL_UNSUPPORTED` ở bước kiểm trước request, RPC chưa chạy, không có dòng đếm. Lần gọi thứ hai có header này. Script không in JWT, token hay khóa ra log hay chat. Trình duyệt không cho đọc header `Preference-Applied`; kết luận dựa trên dòng đếm.

## TC-PINL-33 — Nghiệm thu trên domain demo (21 và 22/12/2026)

Hai lượt chạy trên `pos-cafe-azure.vercel.app`, quán thử #0032, nhân viên "Thu ngân thử PINL".

**Lượt 1, 21/12/2026, bản `58f22e6`.** Lâm chạy bảy case theo kịch bản AI soạn (kịch bản giữ trên máy Linh, không lưu trong repo), ghi trong [báo cáo TC-PINL-33](../../../../lamtuan12/gioi%20han%20PIN/gioi%20han%20ma%20PIN.md) ([PR #149](https://github.com/nguyentronglinh045/pos-cafe/pull/149)). AI đối chiếu với database và log API, chỉ đọc:

- Giờ các lần đăng nhập thành công trong báo cáo khớp `private.employee_sessions`, lệch tối đa 1 giây. Case 1, 2, 3, 5, 6, 7 đạt.
- Case 4 không tính: lần đặt PIN lúc 21:31:55 có `outcome = noop`, `credential_changed = false`, tức PIN mới trùng PIN đang dùng. Màn hình vẫn báo "Đã đặt lại PIN. Nhân viên cần đăng nhập lại." nên người chạy không biết.
- Lần sai thứ 10 lúc 21:29:29 và bước 1.6 dùng một dãy không phải PIN đang dùng. PIN không đổi từ 09:38 đến 21:43; theo vị trí con trỏ trong video, cùng dãy đó bị từ chối lúc 21:41:13, khi đã hết chặn.
- Hai lần nhập lúc 21:40:01 và 21:40:25, khi mất mạng, không có trong log API nên không bị đếm.

**Lượt 2, 22/12/2026, bản `073a88a`.** Linh và AI chạy lại Case 4, đồng thời làm các bước 1 đến 4 của TC-PINL-33. Linh yêu cầu AI nhập các lần PIN sai trên domain demo. Đây là ngoại lệ cho riêng lượt này so với DEC-PIN-08 câu 15 (AI không nhập PIN trên demo). Linh nhập PIN chủ quán, đặt và nhập PIN mới.

| Bước TC-PINL-33 | Diễn biến | Đánh giá |
| --- | --- | --- |
| 1 | Lần 6: "PIN không đúng. Bạn đã nhập sai 6 lần. Sai thêm 4 lần, đăng nhập bằng PIN sẽ bị chặn 10 phút."; lần 5 chưa cảnh báo | Đạt |
| 2 | Lần 7, 8, 9 cảnh báo đúng số; lần 10: "PIN của Thu ngân thử PINL đang bị chặn tới 09:40.", "Còn 9:59" | Đạt |
| 3 | DB: `failed_count = 10`, `updated_at` 09:30:00, `locked_until` 09:40:00 (600 giây), khớp câu trên màn | Đạt |
| Đặt PIN mới khi đang bị chặn (DEC-PIN-14) | Đặt lúc 09:31:33, `applied`, revision 8 lên 9; dòng đếm và `locked_until` không đổi. Tải lại trang, Linh nhập PIN mới lúc 09:34:38: Linh xác nhận vẫn bị chặn (không có ảnh), DB không có phiên mới | Đạt |
| 4 | Linh nhập PIN mới lúc 09:49:52: vào POS, có phiên mới, cả bảng 0 dòng | Đạt |

Hai điểm lượt 2 không kiểm: PIN cũ bị từ chối sau khi đổi (không ai trong lượt chạy biết PIN đó), và đăng nhập ngay khi vừa hết chặn (Linh đăng nhập sau đó gần 10 phút).

Ảnh của lượt 2 nằm cạnh báo cáo, trong thư mục [chay-lai-case-4-2026-12-22](../../../../lamtuan12/gioi%20han%20PIN/chay-lai-case-4-2026-12-22/).

## TC-PINL-35 — Rà thứ tự phát hành (22/12/2026)

AI rà theo biên bản này, PINL-T01 trong tasks.md, lịch sử Git và các lượt chạy GitHub Actions.

| Mốc | Giờ | Nguồn |
| --- | --- | --- |
| Quên PIN chủ quán lên domain demo, build `8cd7595` | 20/12/2026, 11:41–11:43 | [Lượt phát hành](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50582075837) |
| Quên PIN nghiệm thu trên domain demo: gửi mã, đặt PIN mới, đăng nhập lại | 20/12/2026, 16:19:42, 16:20:18 và 16:20:51 | PINL-T01 |
| Giao diện giới hạn PIN lên domain demo, build `54df680` | 20/12/2026, 18:37–18:39 | [Lượt phát hành](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50620082235) |
| Áp `employee-pin-attempt-limit.sql`, file ở `main@54df680` | 20/12/2026, khoảng 21:15 | PINL-T10 |
| Áp `employee-pin-lock-holds.sql`, file ở `main@10aa5c8` (merge 20/12, 22:34) | 21/12/2026, sau khi PR #136 merge và trước 09:14 | PINL-T14, PINL-T15 |

| Điều kiện | Kết quả |
| --- | --- |
| Nghiệm thu Quên PIN trước khi phát hành giao diện | Đạt: 16:20 trước 18:37 |
| Phát hành giao diện trước khi áp SQL | Đạt: 18:39 trước khoảng 21:15 |
| File áp lấy từ commit trên `main` đã qua TC-PINL-28 | Đạt: file áp và file gỡ ở `54df680` trùng blob Git với commit `5d52eeb`, commit mà workflow hợp đồng SQL chạy đạt trước khi merge. File bổ sung ở `10aa5c8` trùng blob với `720e349`, commit đạt TC-PINL-36 |

Hai ghi chú: nội dung chạy ở PINL-T10 thêm một dòng `set local lock_timeout = '5s';` so với file trong Git (đã ghi ở mục đó). Giờ áp SQL ở PINL-T10 là giờ ước lượng, nhưng 12 lần sai của TC-PINL-31 (c) lúc 21:05–21:07 không bị cảnh báo hay chặn, tức SQL được áp sau 21:07. **Đạt.**

## CI của mã nguồn

Các lần chạy CI trên commit đầu nhánh của từng PR, tất cả đều đạt:

- [PR #134](https://github.com/nguyentronglinh045/pos-cafe/pull/134), commit `5d52eeb`: [POS light CI](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50616398367), [PIN attempt limit SQL contracts](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50616398385).
- [PR #136](https://github.com/nguyentronglinh045/pos-cafe/pull/136), commit `720e349`: [POS light CI](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50643323554), [PIN attempt limit SQL contracts](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50643323405).
- [PR #137](https://github.com/nguyentronglinh045/pos-cafe/pull/137), commit `82e9f94`: [POS light CI](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50720303526), [PIN attempt limit SQL contracts](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50720303610).

Hai bản demo dùng cho TC-PINL-33 đều chứa PR #134, #136 và #137. Từ `f166067` đến `58f22e6`, phần `src` và `supabase` chỉ đổi màn thanh toán; từ `58f22e6` đến `073a88a` chỉ đổi sơ đồ bàn và ngày của đơn đang mở.

- `58f22e6`: [POS light CI](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50803880778), [phát hành demo](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50805527584), đều đạt.
- `073a88a`: [POS light CI](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50838491865), [phát hành demo](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/50840550197), đều đạt.

## Việc còn lại

Code của change đã phát hành và nghiệm thu. Việc phát sinh sau khi đóng change, bản sửa câu báo ở [DEC-PIN-15](#dec-pin-15), cũng đã phát hành và kiểm trên demo ngày 22/12/2026.

Walkthrough code (đầu ra của PINL-T08b): không đề nghị trước khi merge PR #134; AI đề nghị khi bàn giao ngày 22/12/2026, đang chờ Linh trả lời.

Một điểm để Linh cân nhắc, chưa duyệt và nằm ngoài change này: khi chủ quán gỡ chặn bằng Quên PIN trên máy khác, máy đã hiện chặn vẫn đếm ngược tới hết giờ hoặc tới khi tải lại trang.

<a id="dec-pin-15"></a>

## DEC-PIN-15 — Câu báo khi đặt lại trùng PIN cũ (22/12/2026)

- **Quyết định:** khi quản trị đặt lại PIN trùng PIN đang dùng, màn quản lý nhân viên báo "PIN mới trùng PIN hiện tại; không có thay đổi." thay cho "Đã đặt lại PIN. Nhân viên cần đăng nhập lại.". Thay điểm 2 của DEC-PIN-14 ở riêng trường hợp này. Linh chọn "Sửa câu báo" ngày 22/12/2026, trả lời câu AI hỏi "Sửa câu báo khi đặt trùng PIN cũ?".
- **Lý do:** server trả `noop`, không đổi PIN và không đóng phiên của nhân viên, nên câu cũ sai. Câu này làm Case 4 lượt 1 của TC-PINL-33 bị hiểu nhầm là đạt.
- **AI cụ thể hóa:** dùng lại câu có sẵn của lối chủ quán tự đổi PIN (PMSG-S02). Nếu cùng lượt lưu có đổi tên, vai trò, quyền hoặc trạng thái thì hiện thêm "Đã lưu nhân viên.".
- **Phương án không chọn:** giữ câu cũ, vì tiếp tục gây hiểu nhầm; server báo lỗi khi PIN trùng, vì phải đổi SQL đã nghiệm thu.
- **Code:** commit [`1a4f034`](https://github.com/nguyentronglinh045/pos-cafe/commit/1a4f034202d896731204d28b101ee8a836cf9158), chỉ đổi giao diện, không đổi SQL; vào `main` qua [PR #152](https://github.com/nguyentronglinh045/pos-cafe/pull/152), merge `8b2d216`.
- **Kiểm chứng trên máy, dữ liệu mock:** test mới trong `src/app/drawers/admin/EmployeesDrawer.permission.test.tsx` đạt, và không đạt khi bỏ phần sửa. Toàn bộ 1660 test đơn vị, kiểm kiểu và build đạt.
- **Phát hành:** Linh duyệt phát hành bản `fecdf96` lên demo ngày 22/12/2026 ([POS light CI](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/51011905537), [phát hành demo](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/51013704792), đều đạt). Bản này còn chứa [PR #154](https://github.com/nguyentronglinh045/pos-cafe/pull/154) (nâng `parse5`, gói chỉ dùng khi chạy test) và [PR #156](https://github.com/nguyentronglinh045/pos-cafe/pull/156) (hủy hẹn giờ hiệu ứng rung khi rời màn nhập PIN).
- **Kiểm trên demo, bản `fecdf96`, 22/12/2026: đạt.** Ở quán thử #0032, Linh đăng nhập chủ quán, nhập lại đúng PIN đang dùng của "Thu ngân thử PINL" rồi lưu và báo lại; ngay sau đó AI thấy màn quản lý đang mở đúng nhân viên này. AI đọc thông báo và danh sách yêu cầu của trang: lúc 15:51:19 hiện "PIN mới trùng PIN hiện tại; không có thay đổi.", không có câu "Đã đặt lại PIN. Nhân viên cần đăng nhập lại."; trang gọi `permission_admin_reset_pin` một lần, HTTP 200, không gọi lệnh sửa thông tin nhân viên. Từ 15:51:22 bộ ghi còn thấy lớp phủ "Chưa xác minh được quyền. Kiểm tra kết nối và thử lại.", đã hết khi xem lại lúc 15:51:26; đây là cơ chế xác minh lại quyền có từ trước, không thuộc bản sửa này, và chưa xác định nguyên nhân cụ thể của lần hiện đó. Trường hợp vừa đổi thông tin vừa nhập trùng PIN chưa thử trên demo.
