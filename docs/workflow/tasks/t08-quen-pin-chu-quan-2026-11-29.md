# T08 · Quên PIN chủ quán ngày 29/11/2026

Mã nguồn Quên PIN được commit tại `0f58aeef65348cfb843920d24446b9f064a070bf` trên nhánh `feat/t08-forgot-owner-pin-20261129`. [PR #61](https://github.com/nguyentronglinh045/pos-cafe/pull/61) có head `e0e459b090b82ccf419dab52c0a74a6206a2ee50` và đã merge vào `main` tại `55a713eada005324399ac3694d5aa87ffbdfdf70` ngày 29/11/2026. Source này đã triển khai trên Supabase staging và hai Protected Preview. TC-OWNER-56 đạt cho quán thử #0032. Nhánh tài liệu `docs-t08-forgot-owner-pin-20261129` ở worktree riêng, dựa trên `d315941a04e7418e98222187e5c65e599cb245b5`.

## Quyết định và phạm vi

Linh đồng ý dùng API riêng để máy đã ghép kiểm tài khoản đang chọn. API `canResetOwnerPin` chỉ trả trường `eligible`. Danh sách trước PIN giữ ID và tên. Khi hiện nút, chủ quán dùng mã gửi về email đăng ký của quán và đặt PIN mới gồm sáu chữ số. Cả giao diện và phản hồi không trả địa chỉ, kể cả dạng che. Máy chưa ghép đi qua luồng Store Key trước.

Phương án còn lại là bổ sung dấu đủ điều kiện vào mỗi dòng danh sách trước PIN. API riêng giữ định dạng danh sách và chỉ trả thông tin cho ID được hỏi. Kết quả `true` vẫn cho phép máy đã ghép suy ra tài khoản nào là chủ của quán đó. Quyết định được Linh xác nhận trong chat ngày 29/11/2026.

API gửi mã xác thực phiên quán và chữ ký IP của gateway. Mã có mục đích `owner_pin_reset`, thời hạn 10 phút và khóa sau năm lần sai. API đặt PIN lại xác thực phiên quán và kiểm chủ quán, quán, email đăng ký và mã còn hiệu lực. Giao dịch cập nhật hash PIN, xóa cờ buộc đổi, thu hồi phiên nhân viên của chủ, phát tín hiệu thay đổi quyền và ghi audit `owner_pin_reset`. Phiên ghép thiết bị và phiên của nhân viên khác giữ nguyên. Khi mất phản hồi, giao diện thử lại cùng dữ liệu và ID. SQL trả kết quả gốc của lần đã thành công theo TC-OWNER-96(c).

## Kiểm chứng local

| Phép kiểm | Kết quả và phạm vi |
| --- | --- |
| Build và Vitest | Build local thành công. Vitest 4.1.10 đạt 1.282/1.282 trên 121 tệp, gồm thông báo lỗi PIN cũ và các nhánh hộp thoại mới. |
| Gateway và cấu hình Preview | `node --test scripts/owner-otp-gateway.test.mjs scripts/project-preview.test.mjs` đạt 40/40 trên Node 24.16.0. Bản Supabase Protected Preview có cờ giao diện. Edge chỉ phục vụ tính năng khi cờ máy chủ được bật. |
| PostgreSQL và Edge | PostgreSQL 16.15 loopback chạy đạt 7 ca con, báo cáo Node tổng 8/8 tính cả ca cha. Dữ liệu tổng hợp, quyền service-only, mô phỏng Auth, worker và hộp thư giả. Kiểm nhận diện đúng quán, tài khoản ngoài phạm vi và quán tạm ngưng, phát đúng một OTP, giữ mã khi PIN sai dạng hoặc trùng PIN hiện tại, giới hạn mã sai, replay, PIN cũ bị từ chối, PIN mới có hiệu lực và chỉ thu hồi phiên chủ. Deno 2.9.6 kiểm type của Edge từ cache có sẵn. |
| Trình duyệt | Playwright 1.62.1 đạt 5/5 với dữ liệu mock. Luồng kiểm nút theo tài khoản, gửi mã, đặt PIN, từ chối PIN cũ và mở POS bằng PIN mới. Profile dọc đổi sang ngang trước khi vào POS. |
| UI Audit | Selftest đạt mốc 23 finding. Audit mock hoàn tất 78/78 cặp trạng thái và kích thước trên Chromium, gồm 9 cặp của Quên PIN, với 0 finding. Biên nhận và báo cáo giữ tại `ui-audit/out/status.json` và `ui-audit/report.md` trong worktree code. |
| Review độc lập | Hai subagent duyệt các phạm vi máy chủ và giao diện/tích hợp. Reviewer máy chủ kiểm quyền RPC, khóa giao dịch, mail, replay và Preview. Reviewer giao diện kiểm danh sách, phạm vi xác thực, trạng thái hộp thoại và retry. Reviewer tài liệu yêu cầu phân biệt tên action `verifyOwnerPinReset` với thao tác logic `resetOwnerPin`, rồi duyệt sau khi sửa thiết kế. Các lượt review đọc mã và đối chiếu phép kiểm hiện có. |

Để lặp lại contract DB, tạo một database tổng hợp tên `pos_cafe_t06_contract_t08pin` với hậu tố chỉ gồm chữ thường hoặc số trên PostgreSQL dành riêng, địa chỉ `127.0.0.1`. Đặt `POS_CAFE_T06_TEST_DSN` và `POS_CAFE_T08_TEST_DSN` cùng trỏ vào DB đó, chạy `node tests/contracts/ownerProvisioning.setup.local.mjs`, rồi áp dụng lần lượt `owner-store-key-rotation.sql`, `owner-store-key-rotation-otp.sql`, `owner-store-key-rotation-mail.sql`, `owner-store-key-forgot.sql`, `owner-store-key-forgot-receipt.sql` và `owner-forgot-pin.sql` trong `supabase/candidate`. Chạy `node --test tests/contracts/forgotOwnerPin.local.test.mjs`. Chạy smoke bằng `node node_modules/@playwright/test/cli.js test tests/smoke/forgot-owner-pin.spec.ts --workers=1`.

## Đường đọc code khi bàn giao

1. `PasscodeScreen.tsx` dùng kết quả `canResetOwnerPin` của tài khoản đang chọn để quyết định hiện nút. `ForgotOwnerPinDialog.tsx` giữ request ID và dữ liệu xác minh khi kết quả chưa rõ.
2. `api/owner-otp.js` ký IP cho yêu cầu gửi mã. `supabase/functions/owner-provisioning/handler.ts` xác thực phiên ghép, gửi thư qua worker và chuyển yêu cầu đặt PIN tới RPC.
3. `supabase/candidate/owner-forgot-pin.sql` kiểm đối tượng, đổi PIN và thu hồi phiên. `tests/contracts/forgotOwnerPin.local.test.mjs` kiểm replay, phiên của chủ và phiên của thu ngân.

Đường đọc được cung cấp cùng bàn giao. Phần đọc code trực tiếp của chủ dự án đang chờ xác nhận.

## Trạng thái nghiệm thu

- TC-OWNER-56 đạt trên staging cho quán thử #0032 và hai phiên ghép độc lập cùng source `55a713e`. [Kết quả nghiệm thu](#nghiệm-thu-tc-owner-56)
- TC-OWNER-57, TC-OWNER-58 và TC-OWNER-59 đạt trên staging cho quán thử #0032 cùng source `55a713e`. [Kết quả từng ca](#nghiệm-thu-tc-owner-57-đến-tc-owner-59)
- TC-OWNER-98(b) đạt trên staging. B dùng Quên PIN qua email mới và vào POS bằng PIN mới. Phiên buộc đổi PIN trên máy A bị thu hồi. [Kết quả nghiệm thu](#cập-nhật-staging-cho-tc-owner-98b)
- Trình tự đăng ký schema, Edge, worker và Protected Preview nằm trong [`scripts/project-preview.README.md` của đúng commit](https://github.com/nguyentronglinh045/pos-cafe/blob/0f58aeef65348cfb843920d24446b9f064a070bf/scripts/project-preview.README.md#L111). Sau khi PR được duyệt và merge, Protected Preview cần CI push thành công của đúng HEAD `main` và phê duyệt môi trường Preview. [Workflow](https://github.com/nguyentronglinh045/pos-cafe/blob/0f58aeef65348cfb843920d24446b9f064a070bf/.github/workflows/frontend-preview.yml)

## Tiền kiểm staging ngày 29/11/2026

| Phần kiểm | Kết quả |
| --- | --- |
| Nguồn phát hành | `main@64fcc84` tại thời điểm tiền kiểm. Quy tắc triển khai Preview chỉ cho nhánh `main`, có người duyệt và không cho admin bỏ qua phê duyệt. |
| Cấu hình Vercel | Dashboard của project `pos-cafe` hiển thị ba tên biến `POS_PREVIEW_*` nền và ba tên biến runtime của gateway trong phạm vi Preview. Không thấy `POS_PREVIEW_OWNER_RECOVERY`. Lượt này chỉ kiểm tên biến và phạm vi. Bộ deploy sẽ đối chiếu giá trị và cấu hình bảo vệ khi chạy. |
| Dự án và SQL | Dashboard xác nhận dự án `pos-cafe-permission-staging` khỏe. Một truy vấn `SELECT` kiểm `owner_claim_rotation_key_mail()`, `owner_claim_rotation_otp_mail()` và `owner_confirm_forgot_store_key_receipt(uuid)` đều tồn tại. `owner_can_reset_pin(uuid,uuid)` chưa có. Chưa áp SQL. |
| Edge và worker | `owner-provisioning` đang có bản deploy, cấu hình Verify JWT with legacy secret đang tắt. Tên secret SMTP, worker và `POS_CAFE_FORGOT_STORE_KEY_ENABLED` hiện diện. `POS_CAFE_FORGOT_OWNER_PIN_ENABLED` chưa có. Lượt cron `pos-cafe-owner-work` đang hoạt động, lần thành công quan sát được là 17:41 ngày 29/11/2026 UTC+7, và có 0 thư `queued` hoặc `sending` khi đo. Lượt cron này xác nhận lần chạy của scheduler. Cần probe HTTP worker đã ký sau khi thay bundle. |
| Quán thử | #0032 ở trạng thái `active`, có tài khoản vai trò chủ và có email đăng ký. Hồ sơ cũ xác nhận đã dùng cho TC-OWNER-112 trên hai profile. Lượt này chỉ đọc metadata và chưa xác nhận hai máy đang ghép hay quyền truy cập hộp thư của quán. [Hồ sơ quán thử](tc-owner-112-staging-2026-11-25.md) |

### CI của PR #61

- Lượt `0f58aee` thất bại tại `permission-full-target-policy.test.mjs`. Chính sách release còn giữ SHA-256 của gateway trước thay đổi. [CI nhánh](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/46253402410) · [CI PR](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/46253440971)
- `d3d04a5` cập nhật đúng SHA-256 của byte Git chuẩn trong `ci/release-policy.json`. Kiểm chính sách, gateway và Preview đạt 42/42 local. Reviewer độc lập chạy kiểm chính sách và đối chiếu lại SHA-256. Cả hai lượt hosted qua kiểm hash rồi dừng tại pha `ui-tools`. [CI nhánh](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/46253873734) · [CI PR](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/46253878066)
- `e0e459b` cập nhật test `ui-audit/runtime.test.mjs` để đối chiếu đúng cả 26 trạng thái, gồm ba trạng thái Quên PIN mới. Runtime đạt 18/18, toàn bộ nhóm `ui-tools` đạt 103/103 local. Smoke theo cấu hình CI chạy local đạt 74 ca, 37 ca skip theo phạm vi từng viewport. Reviewer độc lập xác nhận test giữ thứ tự, toàn bộ viewport và các kiểm tra cũ. Cả hai lượt hosted đạt 18/18 bước, gồm smoke và UI Audit. PR #61 đang mở, GitHub báo `CLEAN` và `MERGEABLE` với base `main@64fcc84`. [CI nhánh](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/46254738990) · [CI PR](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/46254742685)

### Trình tự mở đợt nghiệm thu

1. Sau khi có bản merge đã qua push CI, xác nhận đúng commit `main`, dự án Supabase staging, môi trường GitHub Preview và hộp thư quán thử do người nghiệm thu kiểm soát. Rà lại thay đổi chưa phát hành trong bundle `owner-provisioning`, gồm bản vá header của PR #53 nếu vẫn chưa lên staging. Giữ lại phiên bản Edge trước cập nhật để phục hồi nếu đường cũ bị ảnh hưởng.
2. Áp riêng `owner-forgot-pin.sql` sau khi đối chiếu các SQL nền đã có. Kiểm quyền RPC dành cho `service_role` và các bảng/chỉ mục. Triển khai đúng bundle Edge với cờ Quên PIN còn tắt, giữ chế độ JWT hiện có. Kiểm endpoint cũ và worker đã ký trước khi bật cờ.
3. Bật cờ Quên PIN trong cửa sổ thử đã duyệt, tạo Protected Preview `data_mode=supabase` từ đúng HEAD `main` có push CI đạt và ghi lại deployment ID. Khi dừng đợt thử, đối chiếu thư `queued`, `sending`, `unknown` và xử lý hoặc ghi nhận trước khi tắt cờ vì worker Quên PIN dùng chung cờ này.

### Kịch bản TC-OWNER-56 trên hai máy

1. A và B dùng cùng source Protected Preview và cùng quán thử. Dùng hai thiết bị hoặc hai profile trình duyệt độc lập, hoặc hai origin Protected Preview từ đúng cùng SHA. Trên mỗi URL, kiểm máy đã ghép đúng quán. Nếu phiên ghép trước thuộc URL khác, ghép lại trên URL mới bằng Store Key hiện hành. Trên A về màn chọn nhân viên. Trên B đăng nhập chủ bằng PIN hiện tại và giữ phiên mở.
2. Trên A chọn thu ngân để xác nhận nút vắng, rồi chọn chủ quán và bấm **Quên mã PIN**. Bấm gửi một lần. Linh kiểm thư tại hộp thư đăng ký, đối chiếu có một thư và tự dùng mã trong thời hạn 10 phút. Không ghi OTP, PIN, Store Key hoặc địa chỉ email vào hồ sơ.
3. Trên A đặt PIN mới sáu chữ số và quay lại màn PIN. Trên B quay lại tab hoặc thực hiện kiểm lại phiên để xác nhận phiên chủ cũ hết hiệu lực. Hai máy vẫn ở quán đã ghép. Trên mỗi máy thử PIN cũ một lần để xác nhận bị từ chối, rồi dùng PIN mới để vào POS.
4. Đối chiếu một audit `owner_pin_reset`, trạng thái gửi thư và việc thu hồi phiên chủ mà không ghi dữ liệu nhạy cảm. Biên bản lưu số quán thử, thời điểm, deployment ID, ngày kiểm, kết quả trên A/B và người thực hiện. Nếu thiếu hộp thư, fixture hoặc bản Preview đúng SHA, giữ kết quả là chưa chạy.

## Merge và phát hành staging ngày 29/11/2026

- Linh yêu cầu merge PR #61, đợi CI `main` đạt, triển khai staging và kiểm thư OTP thật cùng PIN mới trên hai máy. GitHub đã merge thành `55a713eada005324399ac3694d5aa87ffbdfdf70`. Hai parent là `64fcc84` và `e0e459b`. Git tree `2d9758e0601d2f5b646b983a68d18c5001adee43` trùng với head PR đã qua kiểm. [CI push main](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/46256487246)
- Tiền kiểm chỉ đọc xác nhận #0032 có nhãn quán thử TC-OWNER-112, trạng thái active, một tài khoản chủ, hai hàng phiên ghép và địa chỉ nhận thư khớp hộp thư thử đã đăng nhập. Quán có Store Key hiện hành từ thư cũ. Chưa chứng minh hai máy đang dùng Preview mới. SQL nền có, RPC Quên PIN chưa có, cron worker hoạt động và tổng thư đang chờ, đang gửi hoặc chưa rõ là 0 tại lúc đo.
- Đã giữ bản ZIP Edge đang phục vụ. SHA-256 ZIP `454a411ee1814861a176929619f5219e8838c9b154992efb20fe3b0865cad0cc`. Cả năm tệp khớp source phục hồi `0aa9345` sau chuẩn hóa LF và dòng cuối. Bản merge thay `handler.ts` và `index.ts` so với source này. Đã rà nguồn áp SQL và hai tệp Edge từ đúng SHA `55a713e`, đối chiếu SHA-256 với Git. Hai subagent kiểm riêng đường deploy, nguồn phục hồi, điều kiện ACL, worker và tiêu chí nhận thư.
- CI push main `46256487246/1` đạt 18/18 bước và xác nhận source giữ nguyên. `main` vẫn trỏ đúng SHA merge khi deploy. Migration `owner-forgot-pin.sql` từ đúng SHA, SHA-256 `2bb5ace27dca732b801272a43980cdf404cc99d5847ee74017f5de68bbc97e40`, đã áp trong một giao dịch. Hậu kiểm ghi 7 RPC public chỉ dành cho `service_role`, 3 hàm private, đúng cấu hình `search_path`, 3 bảng private có RLS, 3 ràng buộc đã xác thực, 5 khóa PK/FK và 2 chỉ mục thời gian hợp lệ.
- Đã cập nhật riêng Edge `owner-provisioning` lúc 18:36 UTC+7 khi cờ Quên PIN còn vắng. ZIP tải lại có SHA-256 `7636c060a67d9ccb2a430b95b590822a82449ddb3a809b146381d3a2330ca7aa`. Cả năm tệp khớp Git sau chuẩn hóa LF và dòng cuối. `verify_jwt` legacy vẫn tắt. `getCreateStatus` T06 trả HTTP 200 `not_accepted` cho ID thử cũ trước và sau deploy. Nhịp cron 18:37 có đúng một phản hồi `pg_net` trong cửa sổ đối chiếu, HTTP 200 `ok:true`. Sau đó thêm `POS_CAFE_FORGOT_OWNER_PIN_ENABLED=1` và đọc lại thấy cờ Quên Store Key vẫn hiện diện.
- Đã dispatch hai lượt `data_mode=supabase` để dùng hai origin và hai phiên ghép tách biệt trên Chrome thử. Cả hai lấy `55a713e` và dùng CI main đã đạt. [Protected Preview A](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/46258252380) · [Protected Preview B](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/46258302573)
- Cả hai lượt có phê duyệt môi trường `Preview` và biên nhận `READY`. A là `dpl_H6y7Sm1yin1Rj69HCb3vPFVRYUxb`, B là `dpl_GnyMCLzE4vCVJKqBxNdvfRvJzsGT`. Hai biên nhận cùng `55a713e`, cùng dự án Supabase staging, Auth và permission readiness đạt. Bảo vệ Preview và định tuyến Production không đổi. Nhịp cron 18:40 UTC+7 sau bật cờ có một HTTP 200 `ok:true` ở cửa sổ đối chiếu.
- A và B đều vào màn chọn nhân viên của #0032. DB xác nhận đúng hai `auth.sessions` khác nhau mới sinh sau khi A sẵn sàng. Trên A, nút Quên PIN vắng khi chọn thu ngân và hiện với chủ quán. Hộp thoại không hiển thị địa chỉ nhận. B đang đợi đăng nhập.
- Bấm gửi đúng một lần lúc 18:43:45 UTC+7. DB ghi đúng một `pin_reset_otp` ở trạng thái `submitted` lúc 18:43:57, có mốc cấp phép gửi, đã xóa bản mã và challenge còn `active`. Gmail hộp thư thử hiện đúng một thư mới đúng mục đích. Codex điền OTP vào A và chưa nhập PIN mới. Đợi Linh thực hiện bước đổi credential trên trình duyệt. Chưa có kết quả PIN cũ, PIN mới trên A/B, thu hồi phiên và audit sau đổi.

### Kết quả sau khi Linh xác nhận đặt PIN

- Linh trực tiếp nhập PIN mới và bấm **Đặt lại PIN** trên A. A hiển thị “Đã đặt PIN mới. Vui lòng đăng nhập lại.”. Lượt xác nhận lúc 18:48:18 UTC+7 ghi đúng một audit `owner_pin_reset` với `actor_kind=owner` và `detail` rỗng. OTP chuyển `used`, cờ buộc đổi PIN đã tắt, bốn phiên nhân viên chủ cũ được thu hồi tại mốc reset và hai phiên ghép Auth còn nguyên.
- Codex chọn đúng thẻ Chủ quán và dùng dãy Linh mô tả để thử mở khoá một lần trên A và một lần trên B. Cả hai hiển thị “PIN không đúng. Vui lòng thử lại.”. DB chưa có phiên nhân viên chủ mới sau mốc reset. Khi đo, Codex chưa có xác nhận đây là PIN cũ.
- Hậu kiểm chỉ đọc xác nhận A/B cùng chọn chủ còn active của #0032, trùng đối tượng của challenge đã dùng. Hash có định dạng bcrypt hợp lệ. Thân hàm reset và hàm đăng nhập trên staging khớp mã nguồn. Hai trigger trước UPDATE của `employees` cập nhật thời điểm và giữ định danh tenant, không tham chiếu hash PIN. Không đối chiếu giá trị PIN thô trong SQL. Phần nhận OTP, audit và thu hồi phiên có bằng chứng. TC-OWNER-56 vẫn chưa đạt bước đăng nhập bằng PIN mới trên hai máy. Bước tiếp theo là Linh trực tiếp nhập lại cùng PIN trên A để loại trừ sai khác khi nhập.

### Xác nhận PIN mới trên hai máy

- Linh xác nhận lại dãy PIN thử. Codex thử một lần trên mỗi máy, chọn Chủ quán của #0032. A và B cùng rời màn PIN, hiển thị đăng nhập Chủ quán và mở POS trực tiếp mà không yêu cầu đổi PIN lần nữa.
- Hậu kiểm chỉ đọc xác nhận đúng hai phiên nhân viên chủ mới đang hoạt động, loại `normal`, cùng revision hiện hành. Hai phiên ghép riêng còn đủ. Vẫn có đúng một audit `owner_pin_reset`, chi tiết rỗng, một challenge `used` và bốn phiên chủ cũ bị thu hồi. Không phát thêm OTP hoặc đặt lại lần hai ở lượt này.
- Kết quả đăng nhập với PIN mới trên A/B đạt sau khi Linh xác nhận lại dãy. Tại mốc này, hai lượt từ chối trước đó chưa được tính vì chưa có xác nhận dãy đã thử là PIN cũ.

### Nghiệm thu TC-OWNER-56

**Đạt trên staging cho quán thử #0032 ngày 29/11/2026.** Linh xác nhận dãy đã bị từ chối ở lượt đầu trên A và B là PIN thực sự của chủ quán ngay trước lần đặt lại. Hai lượt này đều diễn ra sau khi A báo đặt PIN thành công và staging đã ghi audit. Kết quả được đối chiếu với hai lượt đăng nhập thành công sau đó bằng PIN mới. Cả hai phép kiểm dùng một lần đặt lại trên source `55a713e`.

| Tiêu chí | Bằng chứng staging |
| --- | --- |
| Mã tới email đăng ký | Một thư Quên PIN nhận được trong Gmail hộp thư thử. DB ghi một lần gửi `submitted` và challenge `used`. |
| PIN cũ bị từ chối | A và B cùng chọn đúng Chủ quán #0032 và đều trả “PIN không đúng”. Hậu kiểm ngay sau hai lượt thấy 0 phiên chủ mới. |
| PIN mới hoạt động trên hai máy | Cả A và B vào POS với vai trò Chủ quán. DB xác nhận hai phiên chủ mới loại `normal`, cùng revision hiện hành, và vẫn có hai phiên ghép riêng. |
| Thu hồi phiên và audit | Bốn phiên chủ cũ bị thu hồi khi đặt lại. Có đúng một audit `owner_pin_reset` với tác nhân chủ quán và chi tiết rỗng. |

Kết quả áp dụng cho TC-OWNER-56 trên hai Protected Preview đã ghi ở trên.

### Nghiệm thu TC-OWNER-57 đến TC-OWNER-59

Codex chạy ba ca ngày 29/11/2026 trên quán thử #0032, dùng Protected Preview A và Supabase staging của `55a713e`. Các lệnh API dùng phiên ghép Auth thật. Truy vấn chỉ đọc đối chiếu challenge, bộ đếm và audit từ 19:35 đến 19:36 UTC+7.

| Ca | Kết quả | Bằng chứng staging |
| --- | --- | --- |
| TC-OWNER-57 · PIN mới sai dạng | Đạt | Gửi một OTP từ Preview A và nhận đúng một thư mới. Với cùng OTP còn hiệu lực, gọi `verifyOwnerPinReset` lần lượt bằng PIN năm chữ số và PIN sáu ký tự chứa chữ. Cả hai trả HTTP 400 `A_REQUEST_INVALID`. Trước và sau hai lượt, challenge vẫn `active` và còn hạn, `failed_attempts=0`, không có bản ghi thử mã mới. Số audit `owner_pin_reset` và revision của chủ quán giữ nguyên. |
| TC-OWNER-58 · Thu ngân không có lối Quên PIN | Đạt | Trên Preview A, chọn thu ngân demo và xác nhận nút Quên PIN vắng. API danh sách trước PIN chỉ trả `id` và `name`. `canResetOwnerPin` trả HTTP 200 với đúng `{"eligible":false}`. Gọi trực tiếp Edge có chữ ký để yêu cầu mã cho thu ngân trả HTTP 403 `OWNER_ROLE_REQUIRED`. Cơ sở dữ liệu ghi 0 yêu cầu, 0 challenge và 0 thư phát thêm từ lượt đó. Sau đó, chủ quán và quản lý có `employee.manage` lần lượt dùng `permission_admin_reset_pin` đặt lại PIN cho một thu ngân thử riêng, không cần OTP. Hai lần đều có audit `credentialChanged=true` và thu ngân thử đều đăng nhập được bằng PIN vừa đặt. |
| TC-OWNER-59 · Quản lý không đổi được PIN chủ quán | Đạt | Quản lý thử đã đăng nhập và có `employee.manage`. Gửi yêu cầu `permission_admin_reset_pin` với một PIN khác cho chủ cùng quán. HTTP 200 chứa lỗi nghiệp vụ `OWNER_PROTECTED`. Audit đúng yêu cầu ghi `reset_pin`, `denied` và `credentialChanged=false`. Revision của chủ giữ nguyên và PIN hiện hành vẫn đăng nhập được sau khi bị từ chối. |

Hậu kiểm xác nhận tài khoản quản lý và thu ngân tạo riêng cho lượt thử đều đã ngừng hoạt động, còn 0 phiên hoạt động. Cả 5 phiên nhân viên mở trong lượt thử được thu hồi và phiên ghép riêng của trình chạy kiểm thử đã đăng xuất. PIN của thu ngân demo giữ nguyên.

### Tiền kiểm TC-OWNER-98(b)

Ở lượt tiền kiểm trước khi phát hành T09 ngày 29/11/2026, tài khoản chủ quán thử #0032 mở được Cài đặt chung trên Protected Preview B của `55a713e`. Giao diện khi đó chưa có mục Chuyển quyền. Truy vấn chỉ đọc xác nhận RPC nhận diện Quên PIN hiện diện, bảng `private.owner_action_proofs` chưa có, không tìm thấy hàm chuyển quyền theo tên trong schema `public` hoặc `private`, và nhật ký staging chưa ghi lần `ownership_transferred` nào.

Điều kiện để chạy ca là có luồng Chuyển quyền từ Cài đặt, xác minh email của chủ hiện tại A để cấp chứng thực theo phiên, rồi xác minh email mới của B và hoàn tất `transferOwnership`. Giao dịch phải gắn quán với email mới, hạ quyền A, nâng B lên `owner`, bật cờ buộc đổi PIN cho B và thu hồi phiên của cả hai. [Xác minh email ở bước 14.3](../../../openspec/changes/add-owner-account-and-store-provisioning/tasks.md#14-đổi-email-chủ) · [Các bước chuyển quyền ở mục 15](../../../openspec/changes/add-owner-account-and-store-provisioning/tasks.md#15-chuyển-quyền-sở-hữu-cửa-hàng)

Sau lần chuyển quyền thật, ca mới kiểm được A đăng nhập bằng PIN của B, chỉ nhận phiên buộc đổi PIN và không thể thực hiện thao tác cần xác minh email chủ. B phải nhận OTP qua email mới, đặt lại PIN và vào POS trực tiếp. Phiên hạn chế do A mở phải bị thu hồi. Contract local với dữ liệu tổng hợp đã kiểm việc reset xóa cờ buộc đổi PIN và thu hồi phiên chủ. TC-OWNER-56 đã kiểm Quên PIN qua email của chủ hiện tại trên staging. Hai kết quả này chưa kiểm được trạng thái sau chuyển quyền.

[Đặc tả REQ-OWNER-11](../../../openspec/changes/add-owner-account-and-store-provisioning/specs/owner-account/spec.md#requirement-req-owner-11--quên-pin-chỉ-dành-cho-chủ-quán) · [Kế hoạch kiểm thử](../../../openspec/changes/add-owner-account-and-store-provisioning/testplan.md)

### Cập nhật staging cho TC-OWNER-98(b)

Ngày 29/11/2026, `main@a2049f5` đạt CI 18/18 và được phát hành lên hai Protected Preview Supabase. SQL và Edge Chuyển quyền đã triển khai. Hai Preview ghép độc lập vào cùng quán thử #0041. A đăng nhập chủ. B đăng nhập thu ngân bằng tài khoản thử đã tạo trong quán, trước khi chuyển quyền.

A xác minh bằng OTP qua hộp thư đã đăng ký. Linh nhập OTP của B và xác nhận chuyển quyền trên máy A. Hai máy về màn chọn nhân viên và vẫn ghép quán #0041. PostgreSQL ghi một lần chuyển quyền, hai thư thông báo `submitted` và thu hồi hai phiên `normal` cũ. A có vai trò `cashier`. B có vai trò `owner`, quán trỏ đúng hộp thư mới của B và cờ buộc đổi PIN đang bật.

Máy A đăng nhập bằng PIN cũ của tài khoản B và dừng ở màn **Đổi PIN tạm**. Phiên `required_pin_change` bị chặn vào POS và Cài đặt. Phép kiểm quyền chuyển chủ trong PostgreSQL trả `PIN_CHANGE_REQUIRED`. Phiên này được giữ mở trên máy A. Trên máy B, tài khoản B có nút **Quên mã PIN**. OTP khôi phục có đúng địa chỉ B theo hash và trạng thái SMTP `submitted`.

**Kết quả ngày 29/11/2026: Đạt.** Linh nhập OTP và đặt PIN thử mới trên máy B. PostgreSQL xác nhận OTP chuyển sang `used`, nhật ký ghi `owner_pin_reset`, cờ `pin_change_required` của B thành `false`, và thời điểm thu hồi phiên hạn chế của máy A khớp với sự kiện đặt lại PIN. Phép kiểm quyền với phiên cũ trả `EMPLOYEE_SESSION_REQUIRED`.

Ở lần quan sát đầu sau khi đặt lại PIN, máy A vẫn hiển thị màn **Đổi PIN tạm** ở tab nền. Khi đưa tab lên trước, máy A đã về màn chọn nhân viên và báo phiên hết hiệu lực. Máy A từ chối PIN cũ của B và vẫn ghép quán #0041. Trên máy B, Codex kiểm lại PIN mới vào thẳng POS, mở được Cài đặt và PostgreSQL xác nhận một phiên chủ `normal` đang hoạt động. [PR #62 · Chuyển quyền sở hữu](https://github.com/nguyentronglinh045/pos-cafe/pull/62)
