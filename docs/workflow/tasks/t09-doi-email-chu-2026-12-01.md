# T09 · Đổi email chủ quán

Ngày 01/12/2026, Linh giao thực hiện luồng Đổi email độc lập theo cam kết F02. Phạm vi gồm đặc tả, triển khai, kiểm thử, review và kịch bản nghiệm thu staging. Lượt này chưa push, merge hoặc phát hành staging. [Cam kết sản phẩm F02](../../cam-ket-san-pham-va-metric-pos-cafe.md) · [Hồ sơ Chuyển quyền](t09-chuyen-quyen-so-huu-2026-11-29.md)

Ngày 03/12/2026, Linh chốt mục 14.7b theo bằng chứng staging và loopback đã ghi. [Phạm vi nghiệm thu và các nhánh còn thiếu bằng chứng](#chot-147b-20261203)

Ngày 11/12/2026, các ca loopback TC-OWNER-60 và TC-OWNER-63(d) cùng hai bộ contract Chuyển quyền và Đổi email được chạy lại trên `main@f8470e6` và đều đạt; hai nhánh staging tương ứng vẫn mở. [Kết quả chạy lại](#chay-lai-tuan-10-20261211)

Cũng ngày 11/12/2026, trên Protected Preview của `main@1b870ed`, phiên chủ mới không tra được biên nhận của chủ trước, và địa chỉ trước đổi tạo được quán dưới ID chủ mới. Hai phép kiểm này lấp hai phần staging còn thiếu nêu trên. [Kết quả staging](#f02-staging-tuan-10-20261211)

## Mốc nguồn

| Nguồn đã xác minh trên GitHub | Mốc |
| --- | --- |
| `main` | `a2049f5f3223880c67eec1533ff330e7cd3645d8`, merge PR #62 |
| `docs` | `526ac15bbd557ffff0cd0337eb2762942d3bb3a5`, merge PR #64 |
| PR #61 | `55a713eada005324399ac3694d5aa87ffbdfdf70`, merge Quên PIN chủ |

Hai worktree của task đặt trên đúng hai ref trên. Checkout gốc giữ nguyên các thay đổi đang làm. Nguồn tài liệu xuất phát từ [UC-OWNER-11](../../../openspec/changes/add-owner-account-and-store-provisioning/usecases.md#uc-owner-11--chủ-đổi-email), [REQ-OWNER-12](../../../openspec/changes/add-owner-account-and-store-provisioning/specs/owner-account/spec.md#requirement-req-owner-12--đổi-email-chủ) và [mục 14](../../../openspec/changes/add-owner-account-and-store-provisioning/tasks.md#14-đổi-email-chủ).

## Hiện trạng và khoảng thiếu

| Bước | Hiện trạng tại `main@a2049f5` và việc cần làm |
| --- | --- |
| 14.1 Cài đặt | Đã có lối Chuyển quyền dùng quyền owner đã xác minh và giữ form khi đổi tab. Thêm mục Đổi email riêng và giữ trạng thái form theo quán, phiên. [Cài đặt](https://github.com/nguyentronglinh045/pos-cafe/blob/a2049f5f3223880c67eec1533ff330e7cd3645d8/src/app/drawers/admin/GeneralSettingsDrawer.tsx#L159) |
| 14.2–14.4 OTP và chứng thực | Port thật và fixture mock chỉ có hợp đồng Chuyển quyền. Gateway ký IP và Edge đang chuyển action `verifyOwnerProof` vào handler Chuyển quyền. Bảng đã có mục đích `change_email` và `transfer`, nhưng chỉ Chuyển quyền ghi/đọc chứng thực. Hai OTP Đổi email cần mục đích, ràng buộc và lỗi riêng, cùng giới hạn chung. [Port](https://github.com/nguyentronglinh045/pos-cafe/blob/a2049f5f3223880c67eec1533ff330e7cd3645d8/src/ports/ownershipTransfer.ts) · [Mock](https://github.com/nguyentronglinh045/pos-cafe/blob/a2049f5f3223880c67eec1533ff330e7cd3645d8/src/adapters/mock/ownershipTransferFixture.ts) · [Gateway](https://github.com/nguyentronglinh045/pos-cafe/blob/a2049f5f3223880c67eec1533ff330e7cd3645d8/api/owner-otp.js#L35) · [Edge](https://github.com/nguyentronglinh045/pos-cafe/blob/a2049f5f3223880c67eec1533ff330e7cd3645d8/supabase/functions/owner-provisioning/handler.ts#L485) · [Candidate SQL](https://github.com/nguyentronglinh045/pos-cafe/blob/a2049f5f3223880c67eec1533ff330e7cd3645d8/supabase/candidate/owner-ownership-transfer.sql#L31) |
| 14.5 Commit | Chuyển quyền hiện hủy mã, đóng quyền giao key và đổi quyền cho một quán. Đổi email cần giữ danh tính chủ và hiệu lực trên toàn bộ tập quán, gồm hủy mã/chứng thực và chặn giao key cũ. Quên PIN đã lấy email qua liên kết chủ hiện hành và kiểm email của challenge. [Commit Chuyển quyền](https://github.com/nguyentronglinh045/pos-cafe/blob/a2049f5f3223880c67eec1533ff330e7cd3645d8/supabase/candidate/owner-ownership-transfer.sql#L242) · [Quên PIN](https://github.com/nguyentronglinh045/pos-cafe/blob/a2049f5f3223880c67eec1533ff330e7cd3645d8/supabase/candidate/owner-forgot-pin.sql#L168) |
| 14.6 Audit và thư báo | Enum audit đã có `owner_email_changed`. Chuyển quyền có hai thư theo audit của quán chuyển. Đổi email cần mỗi quán một dòng audit và một thư về hộp thư cũ cho cả lần đổi. [Schema nền](https://github.com/nguyentronglinh045/pos-cafe/blob/a2049f5f3223880c67eec1533ff330e7cd3645d8/supabase/candidate/owner-provisioning-schema.sql#L13) · [Thư Chuyển quyền](https://github.com/nguyentronglinh045/pos-cafe/blob/a2049f5f3223880c67eec1533ff330e7cd3645d8/supabase/candidate/owner-ownership-transfer.sql#L330) |
| 14.7 Kiểm chứng | Contract và smoke hiện có cho Chuyển quyền/Quên PIN. GitHub PR mô tả kiểm local trước merge. Biên bản docs ghi các kết quả staging về sau, gồm TC-OWNER-56…59 và TC-OWNER-98(b). Các kết quả đó xác lập mốc hồi quy, chưa có bằng chứng chạy tính năng Đổi email độc lập. [PR #61](https://github.com/nguyentronglinh045/pos-cafe/pull/61) · [PR #62](https://github.com/nguyentronglinh045/pos-cafe/pull/62) · [Quên PIN staging](t08-quen-pin-chu-quan-2026-11-29.md#trạng-thái-nghiệm-thu) · [Chuyển quyền staging](t09-chuyen-quyen-so-huu-2026-11-29.md#phát-hành-và-nghiệm-thu-staging) |

Checklist cũ để trống 14.3 và mô tả 15.1 phụ thuộc 14.3. Trên thực tế PR #62 đã đưa bảng dùng chung lên trước, cùng luồng Chuyển quyền. Mục 13 cũng còn ô trống dù biên bản đã ghi kết quả Quên PIN. Cập nhật riêng mục 14 để thể hiện nền đã có và phần Đổi email cần làm. Mục 15b và các ca phụ thuộc Reset dữ liệu tiếp tục theo phạm vi riêng.

## Quyết định nghiệp vụ

- Linh chọn ghi một audit cho từng quán bị ảnh hưởng ngày 01/12/2026. Một lần đổi xếp một thư về email cũ. [Quyết định 27](../../../openspec/changes/add-owner-account-and-store-provisioning/proposal.md#quyết-định-đã-chốt)
- Ngày 01/12/2026, Linh chốt phương án 2. Khóa lượt tạo của chủ hiện tại và đọc lại theo đồng hồ DB. Chỉ hoãn khi trạng thái là `accepted` và còn trước `lease_expires_at`. Lượt `unknown` hoặc đã hết lease giữ nguyên suất và trạng thái để đối soát. Nếu B vừa tạo xong thì tính B vào tập quán bị ảnh hưởng. TC-OWNER-63(e) vẫn tính mọi suất đang giữ của email đích.

## Kịch bản nghiệm thu staging

Trạng thái hiện tại là kịch bản chuẩn bị. Khi có lượt staging được duyệt, gắn biên bản với commit, CI push của đúng nguồn, ID Protected Preview, phiên bản Edge, kết quả kiểm ACL, bản sao lưu và thời điểm kiểm. Dùng hộp thư thử và quán tổng hợp. Không chép OTP, PIN, Store Key, token hoặc email đầy đủ vào biên bản.

1. Tạo A và B dưới cùng một email thử, C thuộc chủ đối chứng. Mở phiên chủ ở A và B, một phiên thu ngân ở B. Phân nhóm fixture trước khi gửi mã. Nhóm kiểm biên nhận dùng profile riêng để ghép B và giữ tab tạo quán với biên nhận chưa xác nhận lưu. Xác minh biên nhận thực sự còn quyền nhận lại key và còn hạn ngay trước khi A commit. Nhóm kiểm mã T06 cũ dùng bộ A/B riêng với mã tạo quán mới chưa xác minh. Nhóm kiểm hủy Chuyển quyền chuẩn bị người nhận POS hợp lệ tại B. Kiểm trạng thái phiên và lấy số liệu audit/outbox ban đầu.
2. Chạy TC-OWNER-61 và nhánh gọi trực tiếp TC-OWNER-77/88 trên fixture riêng. Hộp thư cũ chỉ nhận OTP khi email nhập khớp. Thử sai phiên, mục đích, hết hạn và nhân viên quản lý. Xác nhận phản hồi vắng email và màn Cài đặt sau khi chuyển qua tab hộp thư vẫn giữ bước theo đúng phiên.
3. Ở A chạy TC-OWNER-60 với hai OTP thật. Xác minh tại B và A cùng dùng địa chỉ mới, C giữ nguyên. Mỗi phiên chủ A, chủ B và thu ngân B đã mở trước đổi đều tải lại được màn đọc nghiệp vụ qua backend mà không nhập lại PIN. Trên profile thử riêng kiểm PIN và Store Key hiện tại tiếp tục dùng được. Đối soát một thư báo về hộp thư cũ, hai dòng audit A/B và không có audit ở C.
4. Chạy TC-OWNER-64 trên các nhóm đã chuẩn bị. Cấp mã Quên PIN của B, chứng thực/mã người nhận Chuyển quyền tại B hoặc OTP tạo quán chưa dùng theo nhánh tương ứng trước khi đổi từ A. Sau commit, nộp mã/chứng thực đã cấp, dùng biên nhận key B còn trong hạn và chạy đối chứng C. Đối chiếu kết quả từ chối, quyền nhận key đóng và đường tra chỉ trả trạng thái. Xin Quên Store Key cho cả hai hộp thư và Quên PIN cho A/B theo cửa sổ quota, rồi so thư mới, danh sách A/B và hiệu lực ghép. Chạy việc đặt PIN trong một lượt riêng sau khi đã chứng minh giữ phiên.
5. Chạy TC-OWNER-62 và 63(a–d) với fixture riêng theo từng nhánh, giữ giới hạn thư đã chốt. Chạy TC-OWNER-96(a) bằng cách làm mất phản hồi từ chính lần đã commit, rồi gửi lại đúng attempt trong cùng phiên. Thử cùng ID với OTP hoặc challenge khác, và thử lại sau khi phiên đã kết thúc. Đối soát số audit và thư. Chạy TC-OWNER-97 trên form trống và trong cả bốn bước. Đọc phản hồi và nhật ký trình duyệt ở nhánh thành công, lỗi và retry để phát hiện email do server trả về, kể cả dạng che. Email người dùng vừa gõ chỉ xuất hiện ở ô nhập tương ứng.
6. Chạy TC-OWNER-85(b), 99, 110(e) và 114 trên PostgreSQL/Edge loopback để điều khiển hai thứ tự commit và bước cho phép giao. Chạy biên OTP, đợi khóa, thư `sending`/`unknown` và TC-OWNER-63(e) với email đích đang giữ chỗ trên môi trường cô lập. Đính kèm kết quả và quyền RPC. Trên staging chỉ dùng fixture được duyệt để kiểm các nhánh quan sát được qua Preview, hộp thư thử và metadata DB. Ghi riêng từng nhánh và từng môi trường chưa chạy. [Ma trận giao thoa](../../../openspec/changes/add-owner-account-and-store-provisioning/testplan.md#uc-owner-11-giao-thoa)

## Kiểm bản nháp ngày 01/12/2026

OpenSpec 1.10.0 kiểm change với `--strict` và `git diff --check` đạt. Review độc lập chỉ đọc, trên bản tài liệu có SHA-256 `1f8cafbaa764e9e5b82884ca5ae9451f3cc8de281dc8004c03fc0576f610ca8e` của testplan và `c87827a588eedb2b7aadc31fdeaecb2d404a87e8024c8cc30e9a96a544ef5305` của hồ sơ này trước khi ghi biên nhận review.

| Phạm vi | Phát hiện vòng đầu và cách xử lý | Verdict vòng lại |
| --- | --- | --- |
| Nghiệp vụ và dữ liệu | Sửa điểm khóa một quán, quy định giữ ID/FK lịch sử, thêm đối chứng OTP trùng địa chỉ khác chủ, tách đóng thư còn chờ khỏi đóng biên nhận. | `APPROVE` phần khảo sát và đặc tả đã có căn cứ. |
| Ma trận và staging | Bổ sung biên OTP, quyền nhận key trước/sau commit, kiểm phản hồi và log, phiên POS qua backend và ca gửi lại sai phạm vi. | `APPROVE` phần ma trận và kịch bản đã có căn cứ. |

Tại mốc review trên, lựa chọn T06 còn mở. Linh đã chốt phương án 2 sau vòng review. Phần dưới ghi ứng viên local sau quyết định này.

## Kết quả ứng viên local ngày 01/12/2026

Ứng viên code nằm ở commit local `e5147b911f05bad7bfe844b71e79cf85dcdeff9b` trên nhánh `feat/owner-email-20261201`, dựa trên `main@a2049f5`. Tài liệu nằm trên nhánh local `docs-owner-email-20261201`, dựa trên `docs@526ac15`. Hai ref GitHub vẫn khớp khi kiểm lại trước khi chốt commit.

| Phép kiểm | Kết quả và phạm vi |
| --- | --- |
| PostgreSQL 16.15 và Edge | `tests/contracts/ownerEmailChange.local.test.mjs` đạt cả 16 ca con, 17/17 khi tính cả suite. Thử A/B cùng chủ, C đối chứng, B tạm ngưng, OTP hai bước, ràng buộc phiên và mục đích, xác nhận sau khi chứng thực hết hạn, năm lần sai, gửi lại, tranh chấp hai quán và quyền của sáu RPC. Auth và SMTP dùng fixture. |
| Điểm hết quyền ghi của T06 | `accepted` còn hạn trả 503 và giữ nguyên OTP/attempt. Giữ khóa operation đến sau hạn rồi gửi lại cùng attempt thành công dù trạng thái vẫn `accepted`. `unknown` đang trong lease vẫn cho đổi và giữ suất. Email đích có suất ở một trong hai trạng thái vẫn bị từ chối sau OTP đúng. |
| Tranh khóa và thời gian | Cho T06 thực sự ghi quán B trong khi Đổi email đang đợi. Sau khi tập quán thay đổi, lần thử lại lấy đủ A/B, đóng cửa sổ nhận key và thư key gốc còn chờ. Giữ khóa quá ba giây trả 503, chưa lưu kết quả và thử lại được khi nhả khóa. OTP hết hạn ngay trong lúc chờ được từ chối, mã mới cho phép tiếp tục. |
| Khôi phục và giao thư | Kiểm đường tìm A/B của Quên Store Key theo email mới, OTP Quên PIN đến email mới và mã cũ tại B bị hủy. Kiểm phiên chủ A/B trực tiếp qua RPC, một audit mỗi quán, một thư về email cũ. Hàng rào rotation `pending` và thư key `sending/unknown` chặn đến khi đủ điều kiện. Thư rotation `queued` giữ ID, đổi địa chỉ. Thư quên key loại đúng binding. Mã tạo quán cũ bị hủy, lượt tạo mới ở địa chỉ cũ có ID chủ khác. |
| Hồi quy backend | Chuyển quyền 8/8 và Quên PIN 8/8 trên schema chứa ứng viên. Deno 2.9.6 kiểm kiểu Edge và chạy đủ 4 test, gồm 2 bước con của T06. Khi lỗi riêng ở bước quét thư Đổi email, worker vẫn nhận việc Chuyển quyền và tra việc dữ liệu mẫu. |
| Giao diện và công cụ | Build đạt. Vitest 1.288/1.288. Smoke Playwright 84 đạt, 37 bỏ qua theo ma trận thiết bị có sẵn. Luồng Đổi email chạy ở cả năm project thiết bị. UI audit 35 trạng thái × 3 viewport, 105/105, 0 finding. Selftest 23 finding chuẩn. Gateway, Protected Preview, pin CI và runtime UI audit 62/62. |
| Review độc lập | Hai reviewer AI duyệt ứng viên local sau khi kiểm lại các sửa về thứ tự khóa FK, biên nhận phát OTP, xác thực trước khi khóa nhiều quán, phân loại lỗi gateway/Edge, đổi địa chỉ dưới cùng chứng thực và xử lý lỗi worker. Hai ca backend bổ sung sau review kiểm hai xác nhận đồng thời và đăng ký mới tại địa chỉ cũ. |

### Tái hiện và giới hạn nghiệm thu

1. Trên PostgreSQL 16 loopback trong DB mới đúng mẫu `pos_cafe_t06_contract_t09transferemail`, đặt `POS_CAFE_T06_TEST_DSN` tới fixture rồi chạy `node tests/contracts/ownerProvisioning.setup.local.mjs`. Áp theo thứ tự các candidate `owner-store-key-rotation.sql`, `owner-store-key-rotation-otp.sql`, `owner-store-key-rotation-mail.sql`, `owner-store-key-forgot.sql`, `owner-store-key-forgot-receipt.sql`, `owner-forgot-pin.sql`, `owner-ownership-transfer.sql`, `owner-email-change.sql`.
2. Dùng cùng DSN local cho `POS_CAFE_T09_TEST_DSN` và `POS_CAFE_EMAIL_TEST_DSN`. Chạy riêng từng file với `node --test`, lần lượt `tests/contracts/ownershipTransfer.local.test.mjs` và `tests/contracts/ownerEmailChange.local.test.mjs`. Fixture Quên PIN dùng DB loopback riêng theo mẫu tên T08. Hạn mức thư vẫn được thực thi trên fixture.
3. Đã dùng runtime sẵn trên máy. Vitest 4.1.10, Vite 8.2.1 và Playwright 1.62.1 khác các bản tương ứng trong lockfile của ref. Các số trên là kết quả local. Cần CI theo lockfile và staging có Auth/SMTP, Protected Preview, thiết bị và hộp thư thật trước khi ký nghiệm thu. Đối chiếu cả các tổ hợp race trong ma trận chưa chạy trực tiếp trên staging. Phần Reset dữ liệu giữ lịch riêng.

Sau khi kiểm, Linh đồng ý dọn DB fixture đã dừng, build và trace Playwright. Ba thư mục đã được kiểm tra và xóa, dung lượng trống ổ D tăng 140.189.696 byte. Báo cáo UI audit vẫn ở worktree code.

## Rà lại timeout từ màn POS ngày 01/12/2026

Lần rà sau phát hiện thời gian chờ HTTP chỉ bắt đầu sau khi `getSession()` hoàn tất. Hai ca tái hiện trước sửa đều giữ yêu cầu ở trạng thái chờ quá hạn. Adapter Đổi email hiện tính 18 giây cho phát mã và 20 giây cho xác minh từ lúc bắt đầu yêu cầu, gồm chờ phiên và đọc toàn bộ phản hồi. Nếu quá hạn, POS trả quyền điều khiển trên cùng màn hình. Chủ có thể thử lại đúng lần gửi hoặc xác minh lại từ đầu. Phiên trả muộn không phát HTTP. Phản hồi muộn bị bỏ qua cả khi trình duyệt chưa thực thi callback hẹn giờ. Khi xác nhận đã tới DB, biên nhận cùng attempt cho phép lấy lại kết quả trong phiên còn hợp lệ theo thời hạn lưu. Chọn xác minh lại từ đầu chỉ xóa form cục bộ.

Đối chứng local dùng đồng hồ điều khiển được, client Auth và HTTP giả, adapter thật và component Cài đặt. Tệp `src/adapters/supabase/ownerEmailChangeTimeout.test.ts` và `src/app/drawers/admin/OwnerEmailChangePanel.test.tsx` kiểm phiên treo, phiên trả sau khi bắt đầu lại, mất phản hồi ở bước cuối, xử lý header/body muộn, bật lại nút thao tác và gửi lại đúng payload. Kiểm lại trên Protected Preview với thiết bị thật ở bước 5 của kịch bản staging.

Sau sửa, cả 8 ca ở hai tệp adapter/giao diện và toàn bộ Vitest 1.294/1.294 đạt. TypeScript, OpenSpec strict và git diff --check đạt. Hai reviewer AI đã rà bản sửa. Lượt rà timeout này không chạy lại fixture PostgreSQL hay staging.

## F5 hoặc đóng POS sau khi bấm xác nhận

Chạy `node --test tests/contracts/ownerEmailReopen.local.test.mjs` trên Node 24, Chromium thật và PostgreSQL 16.15 loopback. Dùng recipe candidate ở trên với DB mới tên `pos_cafe_t06_contract_t09emailreopen`, đặt `POS_CAFE_EMAIL_TEST_DSN` trỏ tới DB đó và `POS_CAFE_REOPEN_PROFILE_DIR` tới thư mục riêng dành cho hồ sơ Chromium thử. Ca kiểm dùng màn Cài đặt và adapter Đổi email thật. Phần ghép máy/đăng nhập POS và danh tính thiết bị là fixture, thư được thu trong hộp thư thử của Edge. Trình duyệt được đặt offline khi mất xác nhận và dùng lại đúng origin, đúng hồ sơ sau khi có mạng. Nhánh đóng khởi động tiến trình Chromium mới.

| Thời điểm ngắt | Email qua DB tại A và B | Đối chứng từ phía chủ |
| --- | --- | --- |
| Trước khi xác nhận tới Edge | Cả hai dùng email cũ, mỗi quán 0 audit mới | Không xếp thư báo đổi. Yêu cầu OTP Quên mã PIN mới từ B gửi về email cũ. |
| Edge đã nhận, giao dịch đang chờ khóa | Trong ca thử, nhả khóa sau F5/đóng trình duyệt và giao dịch ghi thành công. Cả hai dùng email mới, mỗi quán 1 audit | Đúng một thư báo về email cũ. OTP Quên mã PIN mới từ B gửi về email mới. |
| Sau khi DB ghi, trước khi POS nhận phản hồi | Cả hai dùng email mới, mỗi quán 1 audit | Cùng kết quả thư như nhánh ghi thành công trong lúc trình duyệt đóng. |

Mỗi hàng chạy cả F5 lẫn đóng trình duyệt. Sau khi có mạng và vào lại Cài đặt, ô email hiện tại trống, nhập được, nút gửi mã bật khi nhập email hợp lệ. Browser không khôi phục nút retry và không tự phát OTP hoặc nộp lại xác nhận, kể cả khi nhận sự kiện online/focus. Tại mốc kiểm trước khi Linh chốt biên nhận 24 giờ, POS chưa có chức năng tra lại kết quả cũ sau F5. Khi nhận thư, phân biệt thư thông báo đổi thành công ở email cũ với OTP xác minh hai địa chỉ được phát trước khi bấm xác nhận. Có thể xin một mã Quên mã PIN mới cho tài khoản chủ trên máy đã ghép và xem hộp thư nhận mã. Chỉ xin mã rồi đóng hộp thoại sẽ giữ PIN hiện tại. Việc chưa nhận thư có thể do thời gian giao hoặc hạn mức, không đủ để kết luận địa chỉ nào đang dùng.

Trên Protected Preview, lặp lại F5 và đóng trình duyệt thật, xin OTP từ quán B sau khi giao dịch đã kết thúc, đối chiếu thư trên hộp thư thật với audit của từng quán. Khi thiết bị còn offline, việc tải lại được shell POS phụ thuộc vào tài nguyên có sẵn trên thiết bị.

Nguồn cuối chạy đạt cả 6 tình huống (7/7 nếu tính suite). Hai reviewer AI đã duyệt test và biên bản trong phạm vi local. Theo yêu cầu Linh, đã dừng DB, đóng Chromium và dọn fixture. Dung lượng trống ổ D tăng 572.825.600 byte.

## Biên nhận sau khi mở lại POS, Linh chốt 24 giờ ngày 01/12/2026

Khi chủ đã xác minh email hiện tại và POS nhận biên nhận phát mã cho email mới, server cấp tham chiếu ngẫu nhiên cho lượt đổi. Một lượt gắn với quán khởi tạo, chủ, nhân viên chủ đã bắt đầu và challenge của email mới. Các lần nhập sai rồi sửa mã vẫn thuộc lượt đó. Khi bị hạn mức hoặc hệ thống không phát OTP, cấp tham chiếu có cùng hình dạng và hạn tra. Nếu chưa từng ghi thành công, kết quả tra cho lượt có phát và lượt không phát OTP phải đồng dạng ít nhất tới hết hạn OTP danh nghĩa. Việc thiếu challenge thật không cho phép trả trạng thái cuối sớm hoặc tiết lộ có phát thư. Trước khi gửi bước xác nhận cuối, POS lưu mã tra cứu trên cùng hồ sơ trình duyệt để còn sau khi đóng hẳn. Phần lưu dành cho biên nhận không chứa OTP, email, chứng thực chính chủ hoặc PIN. Nếu không lưu được mã trên thiết bị, cần thông báo giới hạn tra lại trước khi gửi.

Khi có mạng, chủ trở lại mục Đổi email ở quán khởi tạo. Sau khi kiểm quyền của phiên chủ hiện hành, POS tự tra lượt đã lưu bằng một lời gọi chỉ đọc. Nếu POS yêu cầu đăng nhập lại, chủ có thể dùng PIN bình thường. Đây là quyền đọc tóm tắt kết quả được đề xuất cho cùng người khởi tạo. Hợp đồng gửi lại hành động với OTP, chứng thực và phiên gốc vẫn áp dụng cho hành động ghi. Mã tra cứu riêng lẻ không cấp quyền. Thu ngân hoặc người nhận chuyển quyền không đọc được biên nhận cũ. Máy dùng chung không hiện thông báo trước khi xác định đúng người. Xóa nội dung hiển thị và bộ nhớ đệm kết quả khi khóa phiên hoặc đổi người dùng. Tham chiếu không tồn tại, sai chủ, sai nhân viên hoặc sai quán có cùng phản hồi công khai, không tiết lộ biên nhận có tồn tại.

| Kết quả có thể xác minh | Nội dung tại Cài đặt |
| --- | --- |
| Giao dịch đổi email đã commit | “Đã đổi email thành công cho 2 quán lúc ….” Thời điểm do DB ghi. Số quán chốt trong cùng giao dịch với email, audit và kết quả. Đây là số quán ở thời điểm đổi. |
| Còn có thể hoàn tất hoặc chưa kết nối được | “Chưa xác định được kết quả.” Khi có mạng, cho kiểm tra lại. Màn POS và các thao tác khác vẫn dùng được theo quyền hiện hành. |
| Lượt đã kết thúc và chắc chắn không thể commit | “Lần này chưa đổi email cho quán nào.” Chỉ kết luận sau khi kiểm kết quả commit và trạng thái challenge nhất quán với giao dịch đang xử lý. Biên tra cứu phải đồng bộ với điểm ghi cuối, kể cả khi OTP hết hạn trong lúc giao dịch giữ khóa. |
| Hết thời gian giữ biên nhận hoặc mất mã trên máy | Khi server trả không khả dụng, hiện “Không còn biên nhận để tra cứu.” Nếu trên máy không còn mã, hiện “Chưa có biên nhận trên thiết bị này.” Không suy ra kết quả từ một bản ghi vắng mặt. |

Giữ biên nhận trong 24 giờ tính từ lúc máy chủ cấp mã tra cứu ở bước phát OTP cho email mới, để chủ đóng POS cuối ca có thể xem lại vào ca sau. Mốc này áp dụng cả khi lệnh xác nhận cuối chưa tới Edge. Thời hạn nhập OTP giữ nguyên. Máy chủ phải bảo toàn kết quả cho đến hết cửa sổ tra của biên nhận, độc lập với dọn attempt. Người dùng có thể xóa mã cục bộ bằng “Đã xem”. Sau khi mở lại, việc tra cứu không gửi lại lệnh xác nhận, không gửi OTP hay thư, không ghi audit đổi email. Nếu nhiều tab có nhiều lượt, lưu và tra theo từng tham chiếu để tránh gán thành công của lượt khác. Không trả số lượng hoặc địa chỉ ở các phản hồi chưa xác minh quyền.

Theo quyết định của Linh, mở rộng sáu ca F5/đóng POS hiện có để kiểm đọc kết quả sau khi đăng nhập lại, hai phía của mốc hết hạn khi commit đang chạy, hai lượt ở hai tab, tài khoản khác trên cùng máy, người đã mất quyền, cùng số audit/thư trước và sau khi đọc. Thử đóng POS sau khi xác nhận ở A, đăng nhập lại ở A và thấy tổng 2 quán. Dùng cùng tham chiếu tại B không đọc được. Đối chiếu audit A và B, một thư về email cũ và tổng lịch sử vẫn bằng 2 khi số quán của chủ thay đổi về sau. So sánh hình dạng, hạn và trạng thái tra cho nhánh có và không phát OTP khi chưa ghi nhận đổi. Ở mốc trước triển khai biên nhận, ứng viên chỉ có form trống khi mở lại và cơ chế replay dưới phiên gốc.

### Nghiệm thu biên nhận trên Protected Preview

1. Dùng A/B cùng chủ và C đối chứng. Ghi mốc audit và thư trước khi đổi. Tại A, ghi nhãn lượt ở bước nhập mã email mới để đối chiếu hai lượt ở hai tab.
2. Mỗi lần dùng bộ dữ liệu mới. Cắt mạng ngay trước khi gửi hoặc ngay sau khi backend ghi nhưng trước khi POS nhận phản hồi. Lặp cả F5 và đóng hẳn POS. Mở lại cùng hồ sơ, vào Cài đặt của A bằng phiên chủ. Khi đường tra còn lỗi, kiểm nút tra và form. Khi có mạng, đối chiếu nhãn lượt và số 2 nếu giao dịch đã thành công. Nếu chưa gửi, chờ hết hạn OTP để thấy chưa đổi.
3. Kiểm A/B mỗi quán một audit và một thư thông báo duy nhất về email cũ khi đổi thành công. Lượt chưa ghi có số tăng bằng 0. C đứng riêng. Tra nhiều lần không phát OTP, gửi thư hay xác nhận lại. Kiểm phản hồi, storage và màn hình khi mở lại không chứa email hoặc OTP.
4. Tra cận và sau 24 giờ trên fixture đã lên lịch. Kiểm Đã xem, đóng/mở lại, tài khoản khác trên máy chung và phiên chủ ở B dùng mã của A. Giữ phép điều khiển khóa, commit/rollback và tiến đồng hồ trong bộ kiểm loopback. Staging chưa thực hiện.

### Kết quả biên nhận 24 giờ trên ứng viên local ngày 01/12/2026

| Phép kiểm | Kết quả đã quan sát |
| --- | --- |
| Chromium → adapter thật → Edge → PostgreSQL 16.15 | 6/6 tình huống, 7/7 khi tính suite. Cắt trước giao, trong lúc chờ khóa và sau commit trước phản hồi, mỗi tình huống lặp với F5 và đóng hẳn rồi mở lại cùng hồ sơ. Khi mở lại, lượt tra đầu bị ngắt, form vẫn nhập được. Sau sự kiện có mạng, phiên chủ mới tự tra đúng tham chiếu và nhãn lượt. |
| Kết quả hai quán | Giao dịch thành công cho thấy 2 quán, DB đối chiếu email đang hiệu lực ở A/B, 1 audit mỗi quán và 1 thư báo. Không giao lệnh thì kết quả chờ chuyển thành chưa đổi sau hạn OTP, cả hai còn email cũ, 0 audit và 0 thư báo. Không gọi Quên PIN hoặc gửi lại xác nhận khi tra. Hai tab thực tế đọc cùng lượt và đồng bộ khi bấm Đã xem. |
| SQL và quyền | 20/20 gồm suite. Đúng chủ/nhân viên ở A đọc được sau đăng nhập lại. B, thu ngân, chủ khác và mã ngẫu nhiên có cùng phản hồi không khả dụng. Lượt có/không phát OTP chờ theo cùng mốc. Khi OTP hết hạn trong giao dịch đang mở, read thực sự chờ khóa rồi nhận changed sau commit, unchanged sau rollback. Tổng 2 giữ nguyên sau khi tập quán đổi và sau khi dọn attempt. Đúng 24 giờ server ngừng trả kết quả, kể cả trước lúc quét dọn. |
| UI, adapter và hồi quy | Build đạt. Vitest 1.298/1.298. Kiểm hai tham chiếu độc lập, cảnh báo khi thiết bị không lưu hoặc không xóa được, timeout tra 20 giây và thử lại chỉ đọc. Chuyển quyền 8/8, Quên PIN 8/8 trong DB fixture tách riêng. Deno Edge 4 test đạt. Gates gateway, preview và công cụ audit 60/60. |
| Kiểm toàn ứng dụng | Selftest của bộ đo nhận đủ 23 lỗi mẫu. UI audit hoàn tất 108/108 (36 trạng thái × 3 viewport), 0 finding. Smoke toàn bộ chạy riêng với 2 worker đạt 84 ca, 37 ca bỏ qua theo ma trận thiết bị. Một lượt trước đó có timeout ở helper chờ màn đăng nhập của ca quản trị trên phone-landscape. Ca đó và cả năm project Đổi email đều đạt ở lượt chạy riêng; chưa xác định nguyên nhân timeout lần đầu. |
| Review | Hai reviewer AI độc lập APPROVE cho DB/Edge và giao diện/adapter/ma trận. Vòng sửa gồm câu kiểm quyền 7 RPC, ràng buộc thời gian fixture OTP, tránh lộ ID thô trong khóa cục bộ, không ẩn thẻ khi xóa thất bại và đối chứng hai nhánh tranh commit. |

SHA-256 của candidate SQL `e262b9000941d252f1636945d577ab66ff6b154fda5286d7b6e51cd8bca8fd94`, Edge `c3da47d3fa76a8789bb7bdc2395f31a3e0b1b956eff0f7492ab06f5cc4491280`, bộ contract `5808b009449c69e170160ec8f03e8e69a4fc2b439506dd586fdf7e6e7fce8860`, và bộ Chromium mở lại `be35c30fe207a3cffbf0249c419b633102252e6d11f63085f7b2b6b6eef8a6ac`. Bắt đầu từ recipe PostgreSQL ở trên. Bộ Chromium cần DB theo mẫu `pos_cafe_t06_contract_t09emailreopen*` và `POS_CAFE_REOPEN_PROFILE_DIR` là thư mục hồ sơ dùng riêng cho fixture. Giao diện POS chạy local, danh tính thiết bị ghép và SMTP dùng fixture. Các mốc hết hạn dùng đồng hồ DB với dữ liệu thử đã điều chỉnh; chưa chạy nghiệm thu trên dịch vụ thật.

**Điểm đọc code.** Từ `OwnerEmailChangePanel.tsx` theo tham chiếu của bước OTP mới tới `OwnerEmailReceipts.tsx`, action `readOwnerEmailReceipt` và RPC `owner_read_email_change_receipt`. Đối chiếu nhánh ghi trong `owner_commit_email_change` với ca giữ giao dịch mở qua hạn OTP. Hướng dẫn này dành cho Linh tự xem hoặc dùng khi walkthrough; chưa ghi nhận buổi review trực tiếp của Linh.

### Kết quả trên Protected Preview ngày 02/12/2026

GitHub Preview #46805402771 đạt và ghi `READY` từ `main@17c6adf`, CI push #46608460588 lần 1. Linh duyệt môi trường Preview và mở phiên Chủ quán #0034. AI kiểm trên Chrome với Auth và SMTP thật của staging. Trước triển khai, AI đối chiếu bản sao lưu 2.059.429 byte, 1.775 mục và SHA-256. Edge v25 có đủ năm tệp khớp Git khi đối chiếu theo xuống dòng LF. Worker có chữ ký đạt phép thử, cờ tính năng bật và 7 RPC mới chỉ cấp thực thi cho `service_role`. Hậu kiểm trước ca thử ghi 0 thư chờ, đang gửi hoặc chưa rõ kết quả. [Lượt Protected Preview](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/46805402771)

| Ca kiểm | Kết quả staging |
| --- | --- |
| Mốc đối chứng | #0034 và #0035 đang active, có cùng chủ. #0041 là quán khác chủ. Audit Đổi email ban đầu bằng 0 ở cả ba quán. Hai địa chỉ cộng thẻ của hộp thư thử chưa có owner. |
| F5 ngay lúc xác nhận | Phiên Chrome tải lại ngay sau khi bấm Xác nhận. DB không ghi đổi, không tăng audit và không có thư báo. Sau khi nhập lại PIN, POS tra cùng nhãn lượt và báo “Chưa xác định được kết quả.” |
| Đóng tab và Offline với lượt chưa ghi | Đóng tab POS, mở một tab mới cùng hồ sơ và đăng nhập lại. Biên nhận cùng nhãn còn chờ và trường nhập email dùng được. Khi chọn Offline trong DevTools rồi F5, Chrome không tải được trang. Sau khi nối mạng và đăng nhập lại, POS tra lại lượt đó. Sau mốc hết hạn OTP, POS báo “Lần này chưa đổi email cho quán nào.” |
| Đổi email thành công | Lượt mới dùng một alias thử khác và OTP nhận qua Gmail. Sau xác nhận ở #0034, DB ghi cả #0034 và #0035 dùng email thử mới, biên nhận chốt số 2, mỗi quán một audit. #0041 có 0 audit Đổi email. Hộp thư cũ nhận đúng một thư báo, khớp một dòng thư `submitted` trong staging. |
| Phục hồi biên nhận thành công | Sau F5 và sau đóng tab rồi mở mới cùng hồ sơ, POS đều hiện đúng nhãn lượt cùng “Đã đổi email thành công cho 2 quán”. Sau đó cắt mạng bằng DevTools, F5 xác nhận trang không tải khi offline, nối lại và mở POS ở tab mới. Cả hai biên nhận tiếp tục hiển thị đúng và không hiện địa chỉ email. Đối chiếu DB sau F5 và đóng/mở tab cho thấy số audit và số thư báo giữ nguyên. |

Hai quán thử #0034 và #0035 hiện dùng alias thử mới. Lượt này đã kiểm được F5 và đóng tab POS. Phép cắt mạng của lượt thành công diễn ra sau khi UI đã báo thành công. Chưa có bằng chứng staging cho việc cắt đúng giữa commit và phản hồi, đóng cả tiến trình Chrome, mốc 24 giờ hoặc kiểm riêng storage trên trình duyệt staging. Các điểm đó giữ bằng chứng local ở phạm vi đã ghi. Không dùng các kết quả này để đóng toàn bộ mục 14.7b.

Hai reviewer độc lập duyệt phạm vi bằng chứng đã ghi. Một người kiểm nguồn, SQL, ACL và SMTP. Người còn lại kiểm thời điểm thao tác và giới hạn của các ca Chrome.

### Kiểm tiếp biên nhận ngày 02/12/2026

| Ca kiểm | Môi trường | Kết quả |
| --- | --- | --- |
| Tra lại trên tiến trình Chrome mở sau lần đổi | Protected Preview | Biên nhận thành công lúc 11:21 vẫn hiện “Đã đổi email thành công cho 2 quán” trong phiên chủ #0034 trên cùng hồ sơ. Windows ghi nhận tiến trình chính Chrome bắt đầu lúc 14:00. Lượt kiểm không trực tiếp điều khiển việc đóng Chrome. Giao diện biên nhận không hiện địa chỉ email. |
| Quyền thu ngân và “Đã xem” | Protected Preview | Bấm “Đã xem” cho lượt chưa đổi rồi đóng và mở tab, đăng nhập lại. Lượt đó vẫn ẩn, lượt thành công vẫn còn. Phiên “Thu ngân demo” của #0034 vào POS được nhưng không có mục Cài đặt hay biên nhận. Sau khi quay về vai trò chủ, biên nhận thành công hiện lại. |
| Biên nhận sát mốc 24 giờ, quyền đọc A/B | PostgreSQL 16.15 và Edge local | Chạy lại 20/20, trên cùng Git tree với Preview. Điều chỉnh thời điểm cấp của biên nhận thử trong DB loopback: ở tuổi 23 giờ 59 phút Edge vẫn trả kết quả lịch sử, kể cả khi đã dọn attempt. Khi đã chạm ngưỡng 24 giờ, Edge trả trạng thái không còn biên nhận trước và sau khi dọn bản ghi. Phiên chủ tại B cùng chủ, thu ngân tại A và mã tra không tồn tại đều nhận cùng trạng thái không còn biên nhận. |
| Mất phản hồi sau commit và dữ liệu trên máy | Chromium với adapter POS, Edge và PostgreSQL local | Chạy lại cả sáu ca, 7/7 tính cả bộ. Hai nhánh sau commit nhận xác nhận DB trước khi trình duyệt mất phản hồi. Sau F5 hoặc đóng cả Chrome rồi mở lại, đúng biên nhận báo 2 quán, form vẫn dùng được và chỉ tra kết quả. DB khớp email ở cả A/B, mỗi quán một audit và hộp thư giả nhận một thư báo. LocalStorage của tính năng chỉ có dấu vân tay phạm vi, mã tra và giá trị 1. Không có email trong dữ liệu hoặc giao diện biên nhận. |

Mốc 24 giờ tính từ lúc server cấp mã tra ở bước yêu cầu OTP cho email mới. Kiểm biên thời gian local có thể chạy trong vài giây. Lượt này không sửa thời điểm cấp của bất kỳ biên nhận staging nào. Trên Protected Preview chưa chặn được phản hồi đúng sau commit và chưa kiểm trực tiếp localStorage hoặc phiên chủ B. Kết quả của các ca đó được ghi theo môi trường local.

Bản chạy lại dùng Node 24.16.0, PostgreSQL 16.15 loopback và runtime Chromium đã có. Git tree của ứng viên local và Preview là `4bbb7bd147c7ac25dc4d9fdf435b4b1805a81bd9`. Log tóm tắt: `receipt-boundary-recheck.log` và `receipt-postcommit-recheck.log` trong thư mục fixture local của T09.

### Kiểm vùng lưu và phản hồi biên nhận trên staging ngày 02/12/2026

Trên Protected Preview từ `main@17c6adf`, Chrome DevTools mở đúng origin của POS trong phiên chủ quán #0034. Trong Application → Local Storage, bộ lọc tiền tố của tính năng trả đúng một mục. Khóa có dấu vân tay phạm vi 64 ký tự hex và mã tra dạng UUID. Tám ký tự đầu của mã tra khớp nhãn thẻ đang hiển thị. Giá trị là `1`. Mục này không chứa email, OTP, PIN hay chứng thực phiên.

Mở lại Cài đặt → Đổi email chủ quán tạo một yêu cầu tra mới tới Edge. Trong Network, ghi nhận `state=changed`, `shopCount=2`, `changedAt` và `refreshAfterMs`. Đối chiếu mã Edge của `readOwnerEmailReceipt`, phản hồi thành công trả đúng bốn trường này. Thẻ hiển thị thành công cho hai quán, không hiện địa chỉ email. Phép kiểm chỉ đọc biên nhận đang có.

Hai ca tiếp theo của mục 14.7b vẫn mở trên staging gồm tra từ phiên chủ #0035 và ngắt kết nối sau khi DB đã ghi nhưng trước khi POS nhận phản hồi. Bằng chứng local của hai ca này vẫn áp dụng trong phạm vi đã ghi.

### Đối chiếu giao diện giữa hai quán ngày 02/12/2026

Trên cùng Protected Preview từ `main@17c6adf`, phiên chủ ở #0034 trong Chrome vẫn hiện biên nhận thành công cho hai quán. Linh ghép một trình duyệt riêng với #0035 và mở phiên chủ. AI xác minh mã quán #0035 và vai trò Chủ quán, rồi mở Cài đặt → Đổi email chủ quán. POS hiện “Chưa có biên nhận trên thiết bị này”, có 0 thẻ biên nhận và không hiện địa chỉ email. Phép kiểm xác nhận kết quả trên giao diện của hai quán ở hai hồ sơ riêng, giữ nguyên ghép máy #0034.

Ca staging này dùng giao diện thông thường. Ca tương ứng trên Edge/PostgreSQL local dùng hai quán thử cùng chủ. Khi phiên chủ B gửi đúng mã tra do A tạo, máy chủ trả `unavailable`. Ca staging cắt phản hồi sau khi DB ghi và trước khi POS nhận kết quả vẫn mở trong mục 14.7b.

### Chuẩn bị Playwright trên Preview mới ngày 02/12/2026

Preview mới báo `READY` từ `main@17c6adf`, khớp CI #46608460588 lần 1 và cấu hình Supabase staging đã dùng ở lượt trước. Workflow xác minh Auth, permission contract, cấu hình bảo vệ và định tuyến production. Lượt #46847580728 dùng nhầm chế độ `supabase_rotation` và dừng ở cổng CONFIG trước khi tạo deployment. [Preview đúng cấu hình](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/46848100726)

Bộ Playwright được cấu hình để chuyển tiếp yêu cầu xác nhận thật tối đa một lần, chỉ cắt sau khi nhận `changed: true` từ Edge và tra cùng mã biên nhận sau F5. Hai bài tự kiểm loopback đạt ở chế độ định tuyến trong hồ sơ riêng và ở đúng một tab. Trước lượt thử, kiểm chỉ đọc tại staging thấy audit Đổi email ở #0034, #0035 và #0041 lần lượt là 1, 1 và 0.

Hồ sơ Chrome đã đăng nhập mở được Preview mới. Kết nối Playwright vào Chrome cá nhân bị Chrome từ chối bằng WebSocket 403 trước khi gắn bộ chặn. Chuyển sang hồ sơ Chrome for Testing riêng. Tại checkpoint này cửa sổ thử đang chờ đăng nhập Vercel, số xác nhận đổi email do runner chuyển tiếp bằng 0. Ca ngắt chính xác sau commit tiếp tục để mở trong 14.7b.

### Chạy lại tự động ngày 02/12/2026

Playwright mở trực tiếp bản Protected Preview #46848100726 của `main@17c6adf`. Điều hướng trả HTTP 200 trên đúng origin Vercel và vào màn POS chờ ghép máy. Phép kiểm cấu hình chặn POST ở cổng gửi OTP và Edge Đổi email. Không ghép thiết bị và không thực hiện một lượt đổi email trên staging.

Trên cùng Git tree `4bbb7bd147c7ac25dc4d9fdf435b4b1805a81bd9`, PostgreSQL/Edge loopback đạt 20/20 và Chromium đạt 6/6 tình huống, 7/7 nếu tính bộ cha. Hai ca mất phản hồi đúng sau commit đều đạt khi F5 hoặc đóng hẳn Chromium rồi mở lại. POS tra đúng lượt cho hai quán, trường email vẫn dùng được và biên nhận không hiện email. Dữ liệu thử đối chiếu mỗi quán một audit và một thông báo tới hộp thư cũ qua mailer giả. PostgreSQL thử đã dừng sau lượt chạy.

Phần mở link staging và phần thử lỗi có kiểm soát ở local được ghi theo đúng môi trường. Ca staging ngắt phản hồi sau commit vẫn mở trong 14.7b. Log tóm tắt local: `receipt-contract-unattended-20261202.log` và `receipt-chromium-unattended-20261202.log`.

### Kết quả cắt phản hồi sau khi lưu trên staging ngày 02/12/2026

Linh nhập và xác minh địa chỉ thử mới, sau đó bấm “Xác nhận đổi email” một lần từ #0034. Playwright chạy trên Protected Preview `main@17c6adf` và chuyển tiếp một yêu cầu. Edge trả HTTP 200 với `changed: true`. Playwright cắt phản hồi trước khi POS nhận, rồi tự F5. [Lượt Protected Preview](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/46848100726)

| Phép kiểm | Kết quả |
| --- | --- |
| Sau F5 | POS tra đúng biên nhận `4A23D2C5` từ Edge một lần và báo thành công cho 2 quán. Không lộ địa chỉ, không gửi lại yêu cầu và ô bắt đầu lượt mới dùng được. |
| Sau khi đóng hẳn Chromium | Sau ca F5, bộ kiểm đóng hẳn Chromium rồi mở lại cùng hồ sơ. Thiết bị vẫn ghép #0034, vào lại phiên chủ, tra cùng biên nhận qua HTTP 200 và thấy kết quả cho 2 quán. Ô bắt đầu lượt mới trống và dùng được. Không phát yêu cầu đổi hay OTP. |
| Supabase staging | Một biên nhận cho chủ của cả #0034 và #0035. Mỗi quán có đúng một audit `owner_email_changed` của lượt này. Quán đối chứng #0041 có 0 audit. Email đang có hiệu lực khác địa chỉ đã nhận thông báo. |
| Thư báo | Một lần gửi trong nhật ký mailer, trạng thái `submitted`. Tìm thấy đúng một thư “POS Cafe - Doi email chu quan” tương ứng trong hộp thư cũ. |

Phép tra SQL neo theo mã biên nhận và thời điểm ghi trên DB vì đồng hồ DB lệch so với log Playwright. Lần mở lại trên staging diễn ra sau F5. Ca đóng ngay tại điểm cắt trước F5 và biên 24 giờ vẫn có bằng chứng loopback từ cùng Git tree. Phép tra mã do quán A tạo từ phiên chủ quán B có bằng chứng Edge/PostgreSQL local trên hai quán thử cùng chủ. Biên bản này xác nhận các phép kiểm đã chạy và giữ mục 14.7b mở theo phạm vi còn lại.

Log Playwright và kết quả đọc biên nhận đã lọc được giữ cục bộ để đối chiếu.

## Ma trận nghiệm thu 14.7b ngày 02/12/2026

Đối chiếu `docs@625eccae` và `main@17c6adf`, Git tree `4bbb7bd147c7ac25dc4d9fdf435b4b1805a81bd9`. [Ma trận UC-OWNER-11](../../../openspec/changes/add-owner-account-and-store-provisioning/testplan.md#uc-owner-11-giao-thoa) · [Protected Preview](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/46848100726)

| Ca | Bằng chứng staging đã đối chiếu | Bằng chứng local / loopback đã đối chiếu | Còn thiếu hoặc cần fixture riêng |
| --- | --- | --- | --- |
| TC-OWNER-60 | Đổi thành công cho #0034 và #0035, audit tăng 1/1/0, hộp thư cũ nhận một thư. Đã dùng PIN hiện hành ở cả hai quán và ghép lại từng quán bằng Store Key gốc trong hồ sơ thử riêng. Quên Store Key có một thư cho email hiện hành với đúng A/B, email cũ có 0. Quên PIN của A/B ghi gửi về email hiện hành và đã thấy thư tương ứng trong hộp thư thử. Phiên chủ #0034, chủ #0035 và thu ngân #0035 đọc được RPC nghiệp vụ trước và sau đổi bằng nguyên thông tin phiên. | Giữ phiên chủ A/B qua RPC. Xin Quên PIN mới ở B và Quên Store Key, đối chiếu địa chỉ mới và tập quán A/B. SMTP dùng hộp thư giả. | Còn kiểm quyền ghép/PIN trên #0041. |
| TC-OWNER-60 · biên nhận | Một lượt F5 sau khi cắt phản hồi Edge HTTP 200 đã commit rồi đóng Chromium. Lượt khác đóng hẳn Chromium ngay tại điểm cắt trước F5. Mở lại cùng hồ sơ tra được đúng lượt, tổng 2 và form dùng được. Phiên chủ #0035 tra cùng mã của #0034 nhận `unavailable`. Một lượt đọc trên #0034 thấy bốn biên nhận khác nhau đang còn hạn. Cùng một biên nhận thật trả `changed` trước và `unavailable` sau hạn 24 giờ tự nhiên, còn biên nhận mới đối chứng vẫn `changed`. Đã kiểm vùng lưu của tính năng, phản hồi, Đã xem và phạm vi giao diện thu ngân/quán B. | Cả ba vị trí cắt với F5 và đóng hẳn. B, thu ngân, phiên đã mất quyền ở A và mã lạ nhận `unavailable`. Có đối chứng lượt chưa phát OTP, nhiều tab, lỗi lưu/xóa cục bộ, giữ tổng lịch sử sau thay đổi tập quán và dọn attempt. | Loopback kiểm phiên chủ cũ mất quyền, thiết bị từ chối lưu và phiên hợp lệ của chủ mới không tra được biên nhận còn hạn của chủ trước. Phép tra của chủ mới còn thiếu trên staging. Ngày 11/12/2026 đã kiểm phép tra này trên staging. [Kết quả](#f02-staging-tuan-10-20261211). Mốc đúng 24 giờ và ca giữ khóa dùng loopback. Staging đối chiếu trước và sau hạn thực tế. |
| TC-OWNER-61 | Email sai và đúng có cùng HTTP 202, cấu trúc phản hồi và bước tiếp theo. Email sai có 0 challenge, 0 thư, 0 chứng thực. Email đúng nhận một OTP và xác minh thành công. | Email sai trả HTTP 202 và không nhận thư. Email đúng cũng trả HTTP 202 và nhận OTP. | Đã đối chiếu nhánh email sai và đối chứng email đúng trong lượt ngày 03/12/2026. |
| TC-OWNER-62 | Lượt chưa commit sau F5 báo chưa đổi khi hết hạn OTP. Ngày 03/12/2026 dùng alias thử và bỏ qua OTP. Email hiện hành A/B, audit và thư báo đổi giữ nguyên khi mã hết hạn. | Nhánh trình duyệt không giao xác nhận ghi 0 audit và 0 thư báo, địa chỉ cả A/B giữ nguyên. | Đã kiểm nhánh bỏ qua OTP mới với hạn tự nhiên. |
| TC-OWNER-63(a–e) | Alias thử mới đổi thành công, đóng góp nhánh (c). Với (a), POS chặn địa chỉ hiện hành sau chuẩn hóa. Phép gọi gateway có chứng thực hợp lệ nhận HTTP 409 từ rào Edge và không phát mã. Với (b), một lần xác nhận với OTP hợp lệ ở #0043 tới email đang thuộc chủ #0044 trả HTTP 409 `NEW_EMAIL_UNAVAILABLE`. Chủ, địa chỉ, audit và số thư báo đổi đều giữ nguyên. Với (d), hai OTP thật và một xác nhận đổi #0043/#0045 thành công tới địa chỉ của chủ cũ #0044. Giữ danh tính chủ A/B, chủ mới C và tham chiếu nhật ký chuyển quyền. | Đích có quán bị chặn sau OTP ở (b). (d) giữ ID/FK lịch sử. Khi đăng ký lại bằng địa chỉ trước đổi, lượt tạo được `accepted` với ID chủ mới. (e) từ chối email đích giữ chỗ `accepted` hoặc `unknown`. | Lượt loopback bổ sung tạo xong quán, xác nhận danh tính chủ mới và giữ lịch sử cũ. Lượt tạo hoàn chỉnh còn thiếu trên staging. (e) dùng loopback để điều khiển tranh chấp trên suất giữ chỗ. |
| TC-OWNER-64 · 49/56/114 | Trên fixture riêng #0043/#0045 cùng chủ, #0044 đối chứng, B và C nhận lại key trước đổi. Sau đổi, B chỉ trả trạng thái khi còn hạn, C vẫn trả đúng key. Audit tăng 1/1/0 theo thứ tự A/B/C, một thư báo về hộp thư cũ. Trong lượt (d), ba OTP thật Quên PIN B, Chuyển quyền B và Tạo quán cho địa chỉ cũ bị hủy cùng chứng thực Chuyển quyền của B khi còn hơn sáu phút. B giữ phiên và dùng lại proof bị từ chối 400, không có thư mới. | Đã nộp lại OTP Quên PIN, Chuyển quyền và Tạo quán cũ, cả ba bị từ chối. OTP Chuyển quyền của C gửi về đúng email cũ của A/B vẫn dùng được. Kiểm rào SQL giao key trước/sau commit và thư key gốc `queued` khi B đã lưu key hoặc đã hết hạn nhận. | Nộp lại OTP cũ, đối chứng OTP Chuyển quyền C và thứ tự quyết định giao key đã kiểm ở loopback. Staging không nộp OTP có thể đặt lại PIN, chuyển quyền hoặc tạo thêm quán nếu rào có lỗi. |
| TC-OWNER-88 · 77/86/98(a) | Phiên thu ngân không thấy Cài đặt hoặc biên nhận. Phát OTP đích qua gateway và xác nhận qua Edge khi thiếu proof cùng trả HTTP 403. Bước phát cũng từ chối proof không tồn tại, của phiên khác, của quán khác và đã hết hạn tự nhiên. Xác nhận kết hợp sai quán và sai OTP trả 400. Trên #0044, chứng thực Chuyển quyền hợp lệ dùng để phát OTP Đổi email bị từ chối 403. Sau chuyển quyền, thu ngân và chủ mới đang buộc đổi PIN đều bị từ chối phát. | Contract kiểm proof sai mục đích tại bước phát và xác nhận. Quản lý, phiên bắt buộc đổi PIN và quán tạm ngưng bị chặn phát. OTP cấp khi proof hợp lệ vẫn dùng trong hạn riêng nếu đúng phiên và proof chưa bị hủy. B tạm ngưng vẫn thuộc tập bị đổi từ A. | Còn bước xác nhận với chứng thực sai mục đích và các phạm vi chưa có đối chứng riêng trên staging. Hành vi OTP đã phát còn hạn sau khi chỉ proof hết hạn có bằng chứng loopback. Kiểm vai trò quản lý, phiên hết hạn và quán gọi bị tạm ngưng theo fixture. |
| TC-OWNER-96(a) | Một xác nhận đã commit và bị cắt phản hồi. Sau F5 và mở lại Chromium, POS tra biên nhận qua đường đọc. | Gửi lại đúng attempt/challenge/OTP trả kết quả cũ trong contract. Đổi challenge bị từ chối. Phiên thử nghiệm đã được chuẩn bị thời gian còn lại ngắn và bị từ chối sau khi hết hạn theo đồng hồ DB loopback. Các nhánh về timeout adapter và tranh chấp dùng fixture. | Đã chạy trên staging replay đúng trong phiên gốc, đổi OTP hoặc challenge, phiên gốc bị thu hồi và phiên chủ mới. Xem kết quả dưới đây. Còn kiểm phiên hết hạn tự nhiên và các điểm trì hoãn transport trong fixture. Tra biên nhận 24 giờ bằng phiên mới ở A được kiểm theo hợp đồng riêng của TC-OWNER-60. |
| TC-OWNER-97 | Thẻ và form khi mở lại không lộ địa chỉ. Đã kiểm vùng lưu và phản hồi Edge của đường tra. Đã rà panel Đổi email đến bước nhập OTP mới, phản hồi đã thu và console. Quán #0043 qua kiểm màn ban đầu Quên PIN, Chuyển quyền và Đổi email cùng hai phản hồi kiểm điều kiện. Lượt 63(d) rà thêm giao diện và phản hồi Đổi email thành công. Phản hồi lỗi 63(b) chỉ có mã lỗi. | Component, adapter và Chromium kiểm việc không giữ email, OTP hay proof trong dữ liệu biên nhận và không phát lại khi mở. Bộ kiểm giao diện có 26 test Quên PIN, Đổi Store Key, Chuyển quyền và Đổi email đều đạt. | Preview đã duyệt không có mục Đổi Store Key. Còn các trạng thái lỗi, replay và giao thoa chưa được lấy mẫu. Reset dữ liệu thuộc 15b. |
| TC-OWNER-99 · 75/83/19/20/108 | Chưa có kết quả staging cho các nhánh này. | Đích mới bị chặn giữ mã X. Phát Y thành công hủy X. Chứng thực mới cùng quán thay chứng thực A, B giữ hiệu lực trước commit. Hai thứ tự chờ khóa B cho thấy phát trước bị hủy, đổi trước từ chối phát. Contract còn kiểm phạm vi, đếm sai, hết hạn khi chờ khóa và hai xác nhận đồng thời. | Đối chiếu trên staging các nhánh có fixture phù hợp. Hai thứ tự khóa, mốc 10 phút và counter chính xác dùng loopback. |
| TC-OWNER-85(b), 87(g/h), 110(e), 114 | Chưa có kết quả staging cho các nhánh điều khiển. | Contract có rào `pending`, thư ở `sending`/`unknown`, rotation `queued` giữ ID đổi địa chỉ, và bảo toàn binding C. Có nhánh T06 giữ chỗ và quán B commit khi A chờ. | Đối chiếu riêng từng thứ tự tranh chấp ghi, chuyển quán, tạo quán, cấp key và worker. Dùng PostgreSQL/Edge loopback theo kịch bản duyệt. Các nhánh phụ thuộc Reset dữ liệu thuộc 15b. |

Mốc 24 giờ bắt đầu khi server cấp mã tra ở bước yêu cầu OTP email mới. Log loopback trên cùng Git tree xác nhận ở 23 giờ 59 phút biên nhận còn đọc được sau khi dọn attempt. Tại ngưỡng 24 giờ, Edge trả `unavailable` cả trước lẫn sau khi dọn bản ghi. Lượt staging dùng thời gian tự nhiên.

Tại mốc lập ma trận, mục 14.7b vẫn mở. Kịch bản giao dùng staging cho đường quan sát được qua Preview, hộp thư và metadata. PostgreSQL/Edge loopback dùng cho các ca cần điều khiển đồng hồ, thứ tự khóa hoặc tiến độ worker.

### Tiền kiểm và lượt đóng trực tiếp trên Protected Preview ngày 02/12/2026

Đã đối chiếu PR #67, CI push #46608460588 lần 1 và Protected Preview #46848100726 cùng nguồn `main@17c6adf`. Origin dùng bởi runner trùng bản ghi trong job Preview và trả HTTP 200. Hồ sơ thử #0034 đã ghép và vào được mục Đổi email bằng quyền chủ. Biên bản fixture trước đó xác nhận #0034 và #0035 cùng chủ, #0041 là quán đối chứng. Chưa chạy lại truy vấn kiểm nhóm quán.

Ở lượt đầu, Playwright chờ mã quán trước khi mở Cài đặt, nên dừng trước bước xác nhận. Runner đã sửa để kiểm mã quán sau khi mở mục Đổi email. Bài tự kiểm transport loopback gửi đúng một yêu cầu, giữ phản hồi đã thành công, đóng Chromium khi trang HTTP fixture nhận 0 phản hồi và mở được cùng hồ sơ. Bài tự kiểm dùng HTTP fixture cục bộ.

Lượt staging kế tiếp vào được đúng mục Đổi email của #0034 và hết thời gian chờ xác nhận. Runner chưa chuyển tiếp lệnh xác nhận và chưa tạo bằng chứng đóng tại điểm cắt. Không suy ra trạng thái phát OTP chỉ từ log chạy này.

### Tra lại fixture trước hạn 24 giờ ngày 02/12/2026

Phiên Chủ quán #0034 tra lại đúng lượt của PR #67. Edge trả HTTP 200 với `state=changed`, số quán là 2 và `refreshAfterMs=83762824`, còn khoảng 23 giờ 16 phút trong cửa sổ tính từ lúc cấp mã tra. Giao diện hiển thị kết quả cho hai quán, form trống và nhập được. Thẻ không hiện email. Runner không ghi nhận yêu cầu đổi email hoặc OTP trong phép tra này.

Kết quả này xác nhận staging còn tra được trong hạn với một biên nhận có sẵn. Phép kiểm sát và tại ngưỡng 24 giờ hiện có từ PostgreSQL/Edge loopback trên cùng Git tree. Lượt này không điều chỉnh thời điểm cấp hoặc đồng hồ staging.

### Tra cùng mã bằng phiên chủ #0035 ngày 02/12/2026

Runner đã tra lượt gốc bằng phiên #0034 và giữ đúng tham chiếu trong bộ nhớ cho phép kiểm #0035. Hồ sơ Chromium riêng của #0035 mở cổng đăng nhập Protected Preview rồi đóng trước khi runner xác minh được phiên Chủ quán #0035. Chưa có yêu cầu tra từ phiên B và chưa có kết quả staging cho phép kiểm này. Edge/PostgreSQL loopback cùng Git tree đã xác nhận phiên chủ quán B bị từ chối khi gửi đúng mã do A tạo.

Hai reviewer AI đã đối chiếu ma trận, lần dừng khi chờ xác nhận, phép tra trước hạn của #0034 và phần minh chứng đã lọc. Sau review, ma trận thu hẹp kết quả TC-OWNER-61 và 88 theo đúng assertion. Runner được sửa để mở Cài đặt trước khi xác minh quán và đếm điều hướng trước khi đóng. Câu SELECT hậu kiểm đã qua rà tĩnh và chưa chạy trên staging. Mục 14.7b tiếp tục mở.

#### Lượt chạy riêng cho #0035

Đối chiếu lại remote, nguồn Preview và cú pháp runner. Lượt đối chứng dùng phiên Chủ quán #0034 đã được xác minh. Edge trả HTTP 200, `state=changed`, tổng 2 quán và còn 83.097.917 ms để tra. Form trống và dùng được. Runner chỉ tra kết quả. Cửa sổ #0035 đầu tiên bị chuyển khỏi origin Preview và hết thời gian chờ.

Runner đã mở được đúng Protected Preview với HTTP 200 cho một browser context thử tách riêng. Phương pháp dùng lại quyền vào deployment đã được xác thực của người thử trong bộ nhớ. Browser context #0035 khởi đầu không có dữ liệu POS hay phiên chủ từ #0034. Runner đối chiếu lượt đọc gần nhất ở #0034 với duy nhất một mã có cùng nhãn trong hồ sơ thử. Sau khi điều hướng thành công tới đúng origin Preview, runner hết 10 phút chờ giao diện phiên Chủ quán #0035. Chưa gửi yêu cầu tra cùng mã từ B. Điều kiện còn thiếu để chạy tiếp là ghép fixture #0035 nếu POS yêu cầu và mở phiên Chủ quán #0035.

Tại mốc đó, bằng chứng quyền đọc B trên staging vẫn chờ. Runner và các log đã lọc được giữ cục bộ.

#### Kết quả quyền tra từ #0035 trên staging

Trên cùng Protected Preview #46848100726, Playwright điền Store Key từ đúng thư cấp cho fixture B và xác minh màn khóa ghi quán #0035. Browser context thử riêng không nhận dữ liệu POS hay phiên chủ của #0034. Sau khi mở khóa, runner xác minh mục Đổi email của Chủ quán #0035 và xác nhận phiên còn quyền chủ trước và sau phép tra.

Đối chứng dương trước đó ở #0034 đã tra được biên nhận cho 2 quán, còn khoảng 23 giờ trong hạn. Runner lấy đúng tham chiếu duy nhất khớp nhãn của lượt đó trong hồ sơ thử và gửi từ phiên #0035. Edge trả HTTP 200, `{state: "unavailable"}` cho cả mã do #0034 tạo và một mã ngẫu nhiên không tồn tại. Phản hồi không có thêm trường. Runner không phát OTP, đổi email hay gửi thư. Log đã lọc được giữ cục bộ.

**Đạt nhánh từ chối ở quán khác cùng chủ trong TC-OWNER-60.** Tại mốc kiểm này, ca đóng Chromium ngay tại điểm cắt và các nhánh còn lại của 14.7b vẫn mở.

### Đóng Chromium ngay tại điểm cắt trên staging ngày 02/12/2026

Trên Protected Preview #46848100726 của `main@17c6adf`, truy vấn SELECT xác nhận chủ #0034 đứng tên đúng #0034 và #0035. Ba quán đều active và #0041 thuộc chủ khác. Audit ban đầu là 2/2/0. Địa chỉ đích là alias chưa dùng của cùng hộp thư thử. Runner mở phiên chủ #0034, đi đủ hai bước OTP và gửi một xác nhận qua POS.

Edge trả HTTP 200 với `changed: true`. Playwright giữ phản hồi và đóng Chromium ngay khi yêu cầu còn treo, trước khi POS nhận phản hồi. Runner ghi đúng một yêu cầu xác nhận chuyển tiếp, 0 phản hồi tới trình duyệt, 0 lượt tra tại điểm cắt và 0 điều hướng. Không chạy F5. Sau đó mở một tiến trình Chromium mới với cùng hồ sơ, vào lại phiên chủ #0034 và gửi truy vấn chỉ đọc đúng mã tra. Edge trả HTTP 200, `state=changed` và 2 quán. Form bắt đầu lượt mới trống và dùng được, thẻ không lộ địa chỉ. Không phát thêm OTP hoặc gửi lại xác nhận.

Hậu kiểm bằng SELECT neo đúng mã biên nhận và giao dịch ghi audit. #0034 tăng 1, #0035 tăng 1, #0041 tăng 0. Số audit sau lượt là 3/3/0. Alias mới có hiệu lực, có một bản ghi thư báo `submitted`. Hộp thư thử lọc đúng địa chỉ cũ, tiêu đề và mốc của lượt chạy cho đúng một thư báo đã nhận. Không thay đổi đồng hồ, cấu hình hoặc dữ liệu bằng SQL.

**Đạt nhánh đóng Chromium ngay sau commit trước khi POS nhận phản hồi.** Bằng chứng Playwright và đối soát DB/thư đã lọc được giữ local. Tại thời điểm ca đóng Chromium này, mục 14.7b vẫn mở cho replay cùng yêu cầu, các ngoại lệ OTP và các bước giao thoa. Biên nhận staging đã kiểm trong hạn. Kết quả sát và tại ngưỡng 24 giờ tiếp tục theo bằng chứng loopback.

### Gửi lại cùng yêu cầu sau khi mất phản hồi trên staging ngày 02/12/2026

Cả hai lượt chạy dùng Protected Preview #46848100726 từ `main@17c6adf`. SELECT trước từng lượt xác nhận chủ đứng tên đúng #0034 và #0035, #0041 là đối chứng khác chủ và alias đích chưa dùng. Mỗi lượt có một xác nhận ban đầu được Edge ghi thành công. Runner bỏ phản hồi HTTP 200 của lần ghi trước khi POS nhận.

| Lượt và phép kiểm | Kết quả |
| --- | --- |
| Lượt 1 · Thử lại cùng yêu cầu | POS hiện nút Thử lại cùng yêu cầu. Runner xác minh toàn bộ payload và phiên nhân viên khớp lần đầu. Edge trả đúng cùng body `changed: true` qua HTTP 200. POS hiện đổi email thành công. |
| Lượt 1 · Cùng attempt, thay OTP hoặc challenge | Hai yêu cầu đều trả HTTP 409 `A_ATTEMPT_ID_REUSED`. SELECT riêng sau ghi, sau replay đúng và sau từng biến thể đều giữ tổng audit 4/4/0, delta của giao dịch 1/1/0 và một thư báo `submitted`. Bộ lọc hộp thư theo địa chỉ cũ và cửa sổ lượt chạy cho đúng một thư. |
| Lượt 2 · Phiên gốc bị thu hồi | POS khóa phiên và RPC thu hồi trả thành công. Gửi đúng yêu cầu cũ bằng thông tin của phiên đã thu hồi trả HTTP 401 `EMPLOYEE_SESSION_REQUIRED`. |
| Lượt 2 · Phiên chủ mới ở #0034 | Runner xác minh phiên chủ mới khác phiên đầu. Gửi nguyên yêu cầu cũ trả HTTP 409 `A_ATTEMPT_ID_REUSED`. SELECT sau ghi và sau từng ca quyền đều giữ tổng audit 5/5/0, delta 1/1/0 và một thư báo `submitted`. Lượt này có đối chiếu DB cho thư báo. |

Runner lượt 1 hết thời gian chờ khi thao tác khóa do ngăn Cài đặt còn mở. Đã sửa thứ tự đóng ngăn rồi khóa, xác minh riêng RPC thu hồi qua POS và chạy lượt fixture mới dành cho hai biến thể phiên. Hai lần tăng số audit do hai lần đổi ban đầu. Các lần gửi lại không tăng audit hay bản ghi thư. DB chỉ dùng SELECT để kiểm chứng.

**Đạt trên staging hành vi gửi lại cùng yêu cầu của TC-OWNER-96(a) và các ca từ chối đã nêu.** Phiên hết hạn tự nhiên và các điểm trì hoãn headers/body hoặc callback của adapter thuộc phần kiểm còn lại. Mục 14.7b vẫn mở cho các nhánh còn thiếu theo ma trận.

### Kiểm OTP, email đích và riêng tư trên staging ngày 03/12/2026

Dùng Protected Preview #46848100726, `main@17c6adf`. SELECT trước chạy xác nhận chủ đứng tên đúng #0034/#0035, còn #0041 thuộc chủ khác. Tổng audit ban đầu là 5/5/0. AI nhập địa chỉ từ fixture, lấy OTP đúng lượt trong hộp thư thử và chuyển qua biểu mẫu loopback một lần. Không chép giá trị vào biên bản.

| Ca | Bằng chứng quan sát |
| --- | --- |
| TC-OWNER-61 | Qua POS, email sai và đúng dùng hai ID yêu cầu khác nhau, đều HTTP 202, cùng trường, cùng kiểu biên nhận và cùng bước nhập mã. SELECT đối chiếu email sai có 1 yêu cầu, 0 challenge, 0 thư và 0 chứng thực. Email đúng có 1 challenge, 1 thư `submitted` và 1 chứng thực sau khi nhập mã. Hộp thư có đúng một kết quả OTP mới. Dùng mã đúng với tham chiếu của lượt nhập sai trả HTTP 400 `A_OTP_UNAVAILABLE`. |
| TC-OWNER-62 | Phát một OTP tới alias thử hợp lệ và chủ động bỏ qua mã để mô phỏng gõ nhầm. Biên nhận đọc được `pending` rồi `unchanged` sau mốc OTP tự nhiên. SELECT xác nhận 2 quán giữ địa chỉ hiện hành, audit vẫn 5/5/0, 0 giao dịch đổi và 0 thư báo đổi. |
| TC-OWNER-63(a) | Địa chỉ hiện hành nhập chữ hoa và thêm khoảng trắng bị POS chặn sau chuẩn hóa. Form báo email không dùng được và không phát yêu cầu gửi mã mới. Chưa kiểm trực tiếp rào Edge của nhánh này. |
| TC-OWNER-88 · thiếu chứng thực | Gửi yêu cầu phát OTP đích qua gateway và yêu cầu xác nhận qua Edge khi thiếu proof. Cả hai trả HTTP 403 `OWNER_PROOF_REQUIRED`. Thiếu proof không tạo lượt phát cho alias thử. |
| TC-OWNER-97 · Đổi email | Rà chữ hiển thị của panel theo bốn bước, phản hồi công khai đã thu và console tới bước nhập mã mới. Không thấy địa chỉ, tên hộp thư hay miền đã đăng ký trong các bề mặt đã kiểm. Email người thử điền ở ô nhập được xử lý riêng trong phép kiểm. |

Hộp thư được phép dùng hiện không có chủ khác đang sở hữu quán, chủ không còn quán có lịch sử phù hợp, hoặc chủ không có quán nhưng có giữ chỗ cần thiết cho TC-OWNER-63(b/d/e). Kịch bản TC-OWNER-64 cần biên nhận tạo quán còn quyền nhận key. SELECT xác nhận #0035 hiện có 0 biên nhận thỏa điều kiện đó. Giữ riêng các nhánh fixture và tranh chấp trong ma trận. Mốc OTP của TC-OWNER-62 là khoảng 10 phút. Cửa sổ tra biên nhận 24 giờ thuộc kiểm thử khác.

### Kiểm khôi phục sau đổi email trên staging ngày 03/12/2026

Trên cùng bản Protected Preview, AI dùng fixture đã duyệt, mở quyền chủ của hai quán và chủ động xin thư qua giao diện POS. Câu SELECT hậu kiểm chỉ đọc dữ liệu. Ba tổng audit Đổi email giữ ở 5/5/0.

| Nhánh của TC-OWNER-60 | Bằng chứng quan sát |
| --- | --- |
| PIN và ghép máy | PIN hiện hành mở được phiên chủ #0034 và #0035. Một browser context mới ghép được #0035 bằng Store Key trong thư tạo quán gốc. Metadata ghi thế hệ key không tăng tại #0034/#0035/#0041. |
| Quên Store Key | POS trả HTTP 202 cho cả email hiện hành và email cũ. DB ghi một thư `submitted` tới email hiện hành, liên kết đúng #0034/#0035 với thế hệ key khớp. Hộp thư thử tìm thấy một thư tương ứng. Yêu cầu của email cũ được xử lý, DB ghi 0 thư. |
| Quên PIN | A và B mỗi quán nhận HTTP 202 khi xin mã qua POS, cách nhau theo cửa sổ 10 phút dùng chung của hộp thư. DB ghi một thư `submitted` tới email hiện hành cho từng quán. Hộp thư thử xác nhận trực tiếp thư của #0034. Bằng chứng gửi của #0035 hiện từ DB. |

Lượt này không đặt lại PIN, không cấp lại Store Key và không thực hiện thêm giao dịch Đổi email. TC-OWNER-60 còn kiểm ba phiên đã mở trước khi đổi, ghép lại #0034, quyền ghép/PIN quán đối chứng và đối chiếu thư #0035 trực tiếp. Các ca TC-OWNER-64 vẫn cần fixture chứa mã/chứng thực phát trước đổi và biên nhận tạo quán còn quyền nhận key. Log Playwright và kết quả SELECT đã lọc được giữ cục bộ.

Theo thời điểm cấp đọc bằng SELECT trên staging, biên nhận đã tra trước hạn dự kiến chạm 24 giờ khoảng 20:21 ngày 03/12/2026 (UTC+7). Tại lúc lập biên bản chưa quan sát kết quả staging sau hạn. Phép thử sát và đúng ngưỡng vẫn dựa trên PostgreSQL/Edge loopback của cùng Git tree. Mục 14.7b tiếp tục mở.

### Lượt chạy tự động bổ sung ngày 03/12/2026

Hai ref remote vẫn khớp `main@17c6adf` và `docs@625eccae`. Protected Preview #46848100726 được build từ `main@17c6adf`, Git tree `4bbb7bd147c7ac25dc4d9fdf435b4b1805a81bd9`. Lượt thử dùng đúng #0034/#0035 cùng chủ và #0041 đối chứng. AI thực hiện các thao tác POS, hộp thư thử và SELECT.

| Môi trường | Phép kiểm và kết quả |
| --- | --- |
| Staging · TC-OWNER-60 | Thư Quên PIN #0035 có đúng một kết quả trong cửa sổ gửi của lượt đã đối chiếu DB. Store Key từ thư cấp gốc #0034 ghép được trên browser context sạch. PIN hiện hành mở quyền chủ đúng #0034. Runner thu hồi phiên thử qua POS. |
| Staging · TC-OWNER-63(a) và 88 | Cùng email hiện hành sau chuẩn hóa, gateway có chứng thực đúng nhận HTTP 409 `NEW_EMAIL_UNAVAILABLE`. Chứng thực không tồn tại và chứng thực của phiên chủ khác tại cùng quán nhận HTTP 403 `OWNER_PROOF_REQUIRED` khi phát OTP đích. Đối chứng phiên gốc vẫn nhận 409 trước hạn. Sau khoảng 10 phút tự nhiên, chứng thực gốc nhận HTTP 403 dù phiên gốc còn quyền. Hậu kiểm có một OTP email hiện tại đã dùng, một chứng thực đã hết hạn, 0 yêu cầu phát tới email đích. |
| Loopback · bộ hiện có | PostgreSQL/Edge đạt 20/20 theo Node test. Chromium đạt 6/6 tình huống F5/đóng và mở lại, tương đương 7/7 khi tính bài kiểm cha. Chạy trên cây mã khớp Preview và PostgreSQL 16.15 cục bộ với mailer giả. |
| Loopback · TC-OWNER-99 | Bốn tình huống đạt. Đích bị từ chối giữ X, phát Y thành công hủy X và Y xác nhận được. Chứng thực mới từ phiên A khác chỉ thay chứng thực A trước commit. Hai thứ tự chờ khóa có thật trên B cho kết quả phát trước rồi mã bị hủy hoặc đổi trước rồi bị từ chối phát. Mỗi thứ tự ghi tổng hai audit A/B và một bản ghi thư báo. |
| Loopback · TC-OWNER-64/110(e) | Hai thứ tự tại rào SQL đạt. Thử quyền giao key gốc trước hoặc sau commit. Sau đổi, B chỉ đọc được trạng thái biên nhận, C vẫn đọc được dữ liệu giao key và không có audit đổi. Phép thử dừng ở rào SQL, chưa mô phỏng phản hồi HTTP đang trả về sau khi được cấp quyền. |

DB staging chỉ đọc khi đối chiếu. Email của hai quán giữ nguyên, audit 5/5/0, thế hệ Store Key 0/0/0. Không đặt lại PIN, cấp lại key hoặc xác nhận đổi email trong lượt bổ sung. Runner Chromium không hiển thị ban đầu bị điều hướng sang đăng nhập Preview và dừng trước thao tác POS. Đổi sang Chromium hiển thị trên cùng hồ sơ, xác nhận origin đúng và chạy đạt các phép thử trên.

**14.7b vẫn mở.** #0035 và #0041 không có biên nhận tạo quán còn quyền giao key cho TC-OWNER-64. Địa chỉ #0041 nằm ngoài hai hộp thư thử dùng trong lượt. Các địa chỉ đã có quán trong hai hộp thư thuộc ngoài nhóm ba quán đã duyệt, nên chưa dùng làm đích TC-OWNER-63(b). Chưa có fixture trạng thái (d) và (e). Còn phép giữ đồng thời các phiên chủ A/B và thu ngân B qua một lần commit, phần quyền và riêng tư ngoài các phép kiểm trên, cùng các nhánh giao thoa còn ghi trong ma trận. Khi tiền kiểm, cả năm biên nhận đổi đã ghi của #0034 vẫn trong hạn. Biên nhận cũ nhất trong số này dự kiến chạm 24 giờ khoảng 11:21 ngày 03/12/2026 (UTC+7). Phép tra staging sau hạn chưa chạy tại mốc này. Bằng chứng sát ngưỡng hiện có từ loopback.

Runner và các kết quả đã lọc được giữ local trong Git common dir.

### Giữ ba phiên trên staging và chuẩn bị fixture riêng ngày 03/12/2026

Protected Preview #46848100726 được build từ `main@17c6adf`. Bộ quán đang dùng #0034/#0035/#0041 dùng cho phép thử giữ phiên. Linh sau đó duyệt tạo một bộ fixture riêng bằng luồng Tạo quán của POS. AI xác nhận OTP thực nhận và dùng SELECT để đối chiếu từng quán, alias và lượt tạo. Quán A là #0043, B là #0045 cùng chủ, C là #0044 thuộc một chủ độc lập. Các giá trị xác thực ở trong bộ nhớ của phiên thử.

| Phép kiểm | Kết quả |
| --- | --- |
| TC-OWNER-60 · Giữ phiên | Lượt đầu đổi email thành công và có audit 1/1/0. Sau commit, phép đọc bằng runner thiếu header hợp đồng mà POS gửi. Probe chỉ đọc tái hiện HTTP 426. DB vẫn ghi cả ba phiên còn hiệu lực. Lượt chạy lại xác minh cùng RPC vận hành, tham số và header của ba phiên trước khi phát OTP. Sau đúng một xác nhận đổi, cả ba tiếp tục trả HTTP 200 và dữ liệu nghiệp vụ với nguyên thông tin phiên. Lượt chạy lại tăng audit 1/1/0 và hộp thư cũ nhận đúng một thư. Tổng audit hai lượt là 7/7/0, thế hệ key giữ 0/0/0. |
| TC-OWNER-88 · Sai quán | Chứng thực của #0034 dùng ở #0035 khi phát OTP đích trả HTTP 403, còn phiên đúng ở #0034 nhận 409 cho địa chỉ hiện hành. SELECT không thấy lượt phát OTP đích. Phép xác nhận kết hợp mã sai và phiên quán #0035 trả HTTP 400. Hai quán chỉ có thu ngân demo nên chưa có chứng thực Chuyển quyền đúng mục đích làm đối chứng tại đây. |
| TC-OWNER-64 · Nhận lại Store Key | B và C nhận được key trước đổi bằng đúng lượt tạo đã được chấp nhận. A đổi email một lần. Dùng lại chính lượt đó khi cả hai biên nhận còn hạn, B trả trạng thái `created` và C trả đúng key cũ. SELECT ghi quyền giao B đóng đúng thời điểm giao dịch đổi, còn C mở. Sau hai phép đọc, B còn 383 giây và C còn 274 giây trước hạn tự nhiên. A/B đổi đúng hai quán, audit A/B/C 1/1/0 và đúng một thư báo về hộp thư cũ. |
| TC-OWNER-64 · OTP cũ của B | POS nhận HTTP 202 cho Quên PIN. SELECT ghi 0 challenge và 0 thư, nên lượt staging chưa kiểm được hủy OTP Quên PIN cũ. Loopback đã xác nhận mã Quên PIN, Chuyển quyền và Tạo quán cũ bị từ chối. PIN, vai trò B và số lượt tạo giữ nguyên. OTP Chuyển quyền của C vẫn dùng được trong fixture cô lập. |
| TC-OWNER-64 · Thư key gốc còn chờ | Loopback đạt hai biến thể B đã lưu key hoặc biên nhận B hết hạn. Sau lần đổi, thư key gốc còn `queued` của B chuyển sang `failed_before_submit`, còn thư C vẫn chờ và quyền nhận lại key của C vẫn hoạt động. |
| Quyền và replay còn thiếu | Loopback kiểm proof Chuyển quyền không dùng được cho Đổi email. Quản lý, phiên phải đổi PIN và quán tạm ngưng không phát được OTP. Gửi lại đúng attempt trong cùng phiên thành công trước hạn, sau khi phiên thử hết hạn thì trả HTTP 401 và không tăng audit hoặc thư. |

Lượt đầu TC-OWNER-63(b) trên bộ quán riêng dừng ở HTTP 202, không có challenge hoặc thư và chưa xác nhận. Hạn mức theo giờ đang đủ 10 lượt. Giữ nguyên thời gian và cấu hình staging. Linh duyệt chuyển quyền riêng #0044 bằng POS sau khi kiểm xong (b), để chuẩn bị cho (d). Ca giữ chỗ (e) vẫn theo fixture loopback.

Trên staging đã tra biên nhận được cấp sớm nhất của #0034 khi còn hạn, Edge trả `changed` cho hai quán. Một biên nhận khác cùng phạm vi làm đối chứng. Runner giữ tham chiếu trong bộ nhớ và đóng Chromium trong thời gian chờ hạn tự nhiên khoảng 11:21 (UTC+7). Chưa có kết quả đọc sau hạn tại mốc này.

Mục 14.7b vẫn mở. Các log và đối soát lọc được giữ local. DB staging dùng SELECT cho kiểm chứng. Thay đổi thực tế diễn ra qua luồng POS của đúng fixture được duyệt.

## Địa chỉ đích đang thuộc chủ khác trên staging ngày 03/12/2026

Sau khi hạn mức gửi thư tự mở lại, thử TC-OWNER-63(b) từ quán #0043 với địa chỉ đang thuộc chủ #0044. Hai OTP đã được gửi và đối chiếu theo challenge. Playwright chuyển một lần xác nhận. Edge trả HTTP 409 `NEW_EMAIL_UNAVAILABLE` và POS báo email không dùng được. SELECT hậu kiểm thấy đúng một biên nhận chưa commit, #0043/#0045 vẫn cùng chủ và #0044 vẫn thuộc chủ độc lập. Audit theo thứ tự A/B/C giữ 1/1/0, không phát sinh thư báo đổi. Hai lượt review AI đều xác nhận phạm vi bằng chứng. Log local đã lọc `remaining-cohort-63b-staging-passed.ndjson` và `remaining-cohort-63b-postcheck.json`.

## Chuẩn bị chủ cũ của #0044 ngày 03/12/2026

Theo phê duyệt của Linh, POS tạo một thu ngân thường trong #0044 và chuyển quyền đúng một lần qua hai OTP thật. Trước chuyển quyền, dùng chứng thực Chuyển quyền còn hiệu lực để phát OTP Đổi email trả HTTP 403 `OWNER_PROOF_REQUIRED`. Sau chuyển quyền, phiên thu ngân của chủ cũ nhận HTTP 403 `OWNER_ROLE_REQUIRED` và phiên chủ mới ở bước đổi PIN bắt buộc nhận HTTP 403 `PIN_CHANGE_REQUIRED`. Không nộp PIN mới.

Đối soát SELECT xác nhận #0044 thuộc danh tính chủ mới, chủ cũ còn ghi nhận một sự kiện Chuyển quyền tại quán này, còn giữ địa chỉ làm đích thử, không còn quán hay lượt giữ chỗ. #0043/#0045 vẫn chung danh tính và địa chỉ trước thử, audit Đổi email A/B/C giữ 1/1/0. Log local đã lọc `remaining-cohort-transfer-staging-passed.ndjson` và `remaining-cohort-transfer-postcheck.json`.

## Rà riêng tư các màn liên quan trên staging ngày 03/12/2026

Ở #0043, Playwright rà màn đầu Quên PIN, Chuyển quyền và Đổi email, thêm trạng thái Chuyển quyền sau khi server trả kết quả kiểm điều kiện. Không thấy chuỗi có dạng địa chỉ email thường hoặc che bớt trong chữ hiển thị, ô nhập, thuộc tính đã kiểm, hai phản hồi HTTP 200 và console. Các thao tác chỉ mở màn và đọc điều kiện, runner không chuyển yêu cầu phát OTP hay xác nhận. Lượt đầu dừng khi không tìm thấy màn Đổi Store Key. Lượt sau xác nhận mục này vắng mặt trên Protected Preview đã duyệt và tiếp tục các màn còn lại. Không có kết quả staging cho màn Đổi Store Key trên lượt này. Bộ kiểm component trên cùng Git tree đạt 26 test ở bốn tệp Quên PIN, Đổi Store Key, Chuyển quyền và Đổi email. Log local `remaining-privacy-initial-staging-observed.ndjson` và `remaining-intersection-ui-fixtures-20261203.log`.

## Đổi tới email của chủ cũ và kiểm mã cũ trên staging ngày 03/12/2026

Trước TC-OWNER-63(d), SELECT xác nhận chủ cũ của #0044 còn giữ địa chỉ và một nhật ký Chuyển quyền, không còn quán hoặc suất tạo đang giữ. Phát và đối chiếu hai OTP thật. #0043 gửi đúng một xác nhận, Edge trả HTTP 200 `changed:true` và POS hiện hoàn tất. Hai quán #0043/#0045 về cùng địa chỉ đích và giữ nguyên danh tính chủ A/B. Danh tính chủ cũ #0044 còn trong DB, tham chiếu nhật ký chuyển quyền giữ nguyên. #0044 vẫn thuộc đúng chủ mới. Audit A/B/C tăng 1/1/0. Có đúng một bản ghi thư báo, đã gửi và thấy một thư tại hộp thư cũ. Ba quán giữ nguyên thế hệ key.

Để kiểm TC-OWNER-64, POS tạo đúng một thu ngân thử ở #0045 làm người nhận tiềm năng. Cùng lượt đổi trên, hai mã Quên PIN #0045 và Tạo quán của email A/B cũ, một mã người nhận Chuyển quyền #0045 và chứng thực Chuyển quyền tương ứng đều đã phát và còn hạn. Hậu kiểm ghi ba OTP `superseded` và chứng thực `cancelled` khi hạn ngắn nhất còn 419 giây. Dùng nguyên phiên chủ #0045 thử dùng chứng thực đó để phát mã lần nữa, Edge trả HTTP 400 `OWNER_PROOF_REQUIRED`, không phát sinh thư người nhận. Phiên, quyền, bản ghi chủ và audit Chuyển quyền của B giữ nguyên. Không có lượt xác nhận đặt lại PIN hoặc tạo quán từ các mã đó. Phép nộp lại OTP đã hủy và đối chứng OTP C có bằng chứng loopback riêng ở trên.

Log local đã lọc `remaining-cohort-63d-staging-passed.ndjson`, `remaining-cohort-63d-and-64-postcheck.json`, `remaining-old-transfer-b-staging-passed.ndjson`, `remaining-old-pin-b-staging-observed.ndjson` và `remaining-old-create-ab-staging-observed.ndjson`.

## Tra biên nhận sau hạn 24 giờ tự nhiên trên staging ngày 03/12/2026

Trên đúng Protected Preview, chọn bằng SELECT biên nhận đổi thành công của #0034 có hạn sớm nhất còn phù hợp và một biên nhận mới hơn để đối chứng. Tính hạn từ `issued_at`, lúc server cấp mã tra ở bước yêu cầu OTP mới. Biên nhận cũ vẫn trả `changed` và tổng hai quán lúc khoảng 10:17 (UTC+7). Mốc hết hạn ghi trong staging DB là 11:20:54. Khoảng 11:21, Playwright mở lại đúng nguồn Preview với chủ #0034. Cùng mã tra đọc từ bộ nhớ trả HTTP 200, chỉ có `state: unavailable`. Biên nhận mới hơn vẫn trả `changed` và tổng hai quán. Lượt chạy chỉ tra cứu, không xác nhận đổi hoặc phát OTP. Thời gian staging và dữ liệu biên nhận giữ nguyên. Ngưỡng chính xác tại 24 giờ và việc tra khi giao dịch còn giữ khóa có bằng chứng loopback riêng.

Log local đã lọc `remaining-24h-natural-staging-passed.ndjson`. Phép đọc bốn biên nhận còn hạn của #0034 dùng log local `remaining-staging-multiple-receipts-observed.json`.

<a id="chot-147b-20261203"></a>

## Chốt 14.7b theo phạm vi bằng chứng ngày 03/12/2026

Linh duyệt trong chat ngày 03/12/2026 việc đóng mục 14.7b cho UC-OWNER-11 theo bằng chứng staging và loopback trong biên bản này. Quyết định áp dụng cho Đổi email chủ quán độc lập. Trạng thái bằng chứng của từng nhánh vẫn theo ma trận và các phần dưới đây.

- **Staging** dùng Protected Preview gắn với `main@17c6adf`, Git tree `4bbb7bd147c7ac25dc4d9fdf435b4b1805a81bd9`. Luồng chính đổi cho hai quán cùng chủ, giữ phiên, dùng lại PIN và key, đối chiếu thư khôi phục, audit và quán đối chứng. Biên nhận đạt ca F5, đóng hẳn Chromium ngay sau commit, từ chối tra từ phiên chủ quán B và tra trước/sau hạn 24 giờ tự nhiên. Phạm vi đã kiểm còn gồm TC-OWNER-61/62, TC-OWNER-63(a–d), các nhánh nhận lại key và hủy OTP của TC-OWNER-64, replay của TC-OWNER-96(a) cùng các phép kiểm quyền và riêng tư đã liệt kê trong ma trận. [Protected Preview](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/46848100726)
- **Loopback và kiểm thử local** giữ bằng chứng cho ngưỡng đúng 24 giờ, các điểm cắt và ca giữ khóa cần điều khiển, TC-OWNER-63(e), thử lại OTP cũ, đối chứng OTP của C, rào giao Store Key, tranh chấp TC-OWNER-99 và các ca worker theo ma trận. Các phép kiểm component và adapter bổ sung bằng chứng riêng tư và timeout theo phạm vi local.

### Nhánh còn thiếu bằng chứng

| Ca | Phạm vi còn thiếu |
| --- | --- |
| TC-OWNER-60 | Staging còn phép ghép và PIN của quán đối chứng #0041. Ca phiên chủ mới tra biên nhận của chủ trước đã đạt ở loopback, còn thiếu trên staging. Ngày 11/12/2026, phiên chủ mới tra biên nhận của chủ trước nhận kết quả không còn biên nhận trên staging. [Kết quả](#f02-staging-tuan-10-20261211) |
| TC-OWNER-63(d/e) | Loopback đã kiểm đến lúc tạo xong quán bằng địa chỉ trước đổi và đối chiếu lịch sử. Còn thiếu lượt tương ứng trên staging. Nhánh (e) với lượt giữ chỗ `accepted` hoặc `unknown` có bằng chứng loopback. Ngày 11/12/2026, bước tạo quán bằng địa chỉ trước đổi đạt trên staging, trên fixture đổi tới địa chỉ mới. [Kết quả](#f02-staging-tuan-10-20261211) |
| TC-OWNER-64 và 110(e) | Nộp lại OTP cũ và đối chứng OTP Chuyển quyền C dùng bằng chứng loopback. Hai thứ tự giao key được kiểm tại rào SQL. Còn phép giữ phản hồi HTTP gốc sau khi quyền giao đã được cấp. Các nhánh hàng đợi và tranh khóa giữ phạm vi trong ma trận. |
| TC-OWNER-88 | Staging còn các đối chứng riêng ở bước xác nhận với chứng thực sai mục đích, sai phiên hoặc sai quán. Vai trò quản lý, quán tạm ngưng và OTP đã cấp còn hạn sau khi chứng thực hết hạn dùng bằng chứng loopback. |
| TC-OWNER-96(a) | Còn kiểm replay sau khi phiên nhân viên hết hạn tự nhiên trên staging và các điểm trì hoãn header, body hoặc callback chưa lấy mẫu. Các phép kiểm hạn phiên và timeout đã chạy ở local giữ phạm vi ghi trong ma trận. |
| TC-OWNER-97 | Protected Preview đã duyệt thiếu màn Đổi Store Key. Còn các trạng thái lỗi, replay và giao thoa chưa lấy mẫu. Các ca riêng tư phụ thuộc Reset dữ liệu thuộc 15b. |
| TC-OWNER-99 và giao thoa 85(b), 87(g/h), 114 | Các phép kiểm tranh khóa và trạng thái worker đã ghi dùng PostgreSQL/Edge loopback. Các nhánh tương ứng chưa có bằng chứng staging. |

Toàn bộ log, minh chứng và dữ liệu kiểm thử local của các lượt đã chạy được giữ nguyên. Biên bản dùng tên tệp minh chứng đã lọc để đối chiếu theo từng lượt.

<a id="kiem-bo-sung-147b-20261203"></a>

## Kiểm bổ sung hai ca sau khi chốt 14.7b ngày 03/12/2026

Linh giao chạy tự động hai ca trên fixture cô lập. Runner dùng Edge handler của dự án và PostgreSQL 16.15 trên loopback, từ Git tree `4bbb7bd147c7ac25dc4d9fdf435b4b1805a81bd9`. Luồng tạo user Auth và gửi thư sử dụng mô phỏng trong fixture. Kết quả 2/2 đạt. Phạm vi staging đã chốt qua PR #68 giữ theo quyết định ngày 03/12/2026.

| Ca | Kết quả loopback |
| --- | --- |
| TC-OWNER-60 · Phiên chủ mới tra biên nhận | Chủ cũ tra được biên nhận còn hạn của lần đổi hai quán. Sau Chuyển quyền thật trong fixture, chủ mới hoàn tất đổi PIN bắt buộc và đăng nhập bằng phiên chủ thường tại cùng quán. Một thao tác dành cho chủ trả HTTP 200. Cùng mã tra còn hạn của chủ trước trả HTTP 200 với `state: unavailable`. |
| TC-OWNER-63(d) · Tạo quán bằng địa chỉ trước đổi | Sau lần đổi của A/B tới địa chỉ của chủ đã rời quán C, Edge tiếp nhận OTP tạo quán từ địa chỉ cũ của A/B và trả `created`. PostgreSQL ghi đúng một quán mới dưới ID chủ mới và phiên chủ mới đăng nhập được. Danh tính chủ hiện hành của A/B/C và các tham chiếu trong audit trước đó giữ nguyên. |

Runner, log và hậu kiểm được giữ local theo tên `followup-receipt-and-reenrollment-loopback-20261203.test.mjs`, `followup-loopback-two-cases-20261203-142402.log` và `followup-loopback-two-cases-20261203-postcheck.json`.

<a id="chay-lai-tuan-10-20261211"></a>

## Chạy lại các ca loopback trên `main@f8470e6` ngày 11/12/2026

Linh giao chạy trước các ca tự động không cần hộp thư thật hoặc thông tin đăng nhập quán thử. Lượt này dùng mã nguồn `main@f8470e6fa1878a69803d0b0967a105863faf5972`, PostgreSQL 16.15 trên loopback và Edge handler của dự án. Ba DB fixture mới được tạo bằng `tests/contracts/ownerProvisioning.setup.local.mjs`, sau đó nạp tám candidate theo thứ tự ở mục [Tái hiện và giới hạn nghiệm thu](#tái-hiện-và-giới-hạn-nghiệm-thu). Luồng tạo user Auth và gửi thư dùng mô phỏng trong fixture.

| Bộ kiểm | Kết quả |
| --- | --- |
| Runner ngày 03/12 cho TC-OWNER-60 và TC-OWNER-63(d), chỉ đổi đường import và tên DB | 2/2 đạt. Chủ cũ tra được biên nhận "đã đổi" cho 2 quán. Sau Chuyển quyền thật, chủ mới qua được một thao tác dành cho chủ, còn cùng mã tra còn hạn của chủ cũ trả `state: unavailable`. Tạo quán bằng địa chỉ trước đổi trả `created`, quán mới thuộc ID chủ mới, ID chủ và audit cũ của A/B/C giữ nguyên. |
| `tests/contracts/ownershipTransfer.local.test.mjs` | 7 ca con, 8/8 khi tính cả suite. |
| `tests/contracts/ownerEmailChange.local.test.mjs` | 19 ca con, 20/20 khi tính cả suite, gồm ca "old enrollment OTP cannot reserve a shop; fresh enrollment uses a new owner identity" và ca biên nhận 24 giờ theo chủ. |
| `tests/smoke/owner-email-change.spec.ts` và `tests/smoke/ownership-transfer.spec.ts` trên dữ liệu mock | 10/10 đạt trên năm viewport. |

Lần chạy đầu của runner và bộ Chuyển quyền thất bại vì DB fixture mới chỉ có phần setup, chưa nạp tám candidate. Đầu ra test lúc chạy báo Edge trả HTTP 503 và kiểm quyền thấy 0/7 RPC Chuyển quyền dành cho `service_role`. Log test của lượt này không được giữ; log PostgreSQL ghi lỗi hàm chưa tồn tại. Sau khi nạp đủ theo thứ tự trên, cả hai bộ đạt. Server PostgreSQL đã dừng sau lượt chạy.

Phạm vi CI: runner và hai bộ contract loopback không thuộc workflow `POS light CI`, nên chỉ có kết quả local. Hai spec smoke mock nằm trong bước smoke của CI và đã đạt trong [CI push `main`](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/48339056986) trên đúng `f8470e6`. Lượt local dùng `node_modules` có sẵn trên máy, trong đó Playwright 1.62.1 khác bản ghi trong lockfile của ref.

Kết quả này xác nhận lại bằng chứng loopback của hai ca trên `main@f8470e6`. Hai nhánh staging trong bảng [Nhánh còn thiếu bằng chứng](#nhánh-còn-thiếu-bằng-chứng) vẫn mở: phiên chủ mới tra biên nhận của chủ trước trên staging và lượt tạo quán bằng địa chỉ trước đổi trên staging. Hai ca này cần hộp thư nhận OTP thật và thông tin ghép quán thử do Linh cung cấp. Runner và log được giữ local theo tên `followup-week10-20261211.test.mjs`, `followup-week10-20261211.log`, `transfer-contract-20261211.log`, `email-contract-20261211.log` và `pg-week10-20261211.log`.

<a id="f02-staging-tuan-10-20261211"></a>

## Hai nhánh staging của TC-OWNER-60 và TC-OWNER-63(d) ngày 11/12/2026

Linh giao chạy hai nhánh staging còn mở bằng alias thử của hộp thư sinh viên. Lượt chạy dùng Protected Preview của `main@1b870ed07bd9b61953e71f99887349c3476bdd73` trên staging, qua [workflow Preview](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/48753748591) do Linh duyệt. Bản demo công khai không bật Đổi email và Chuyển quyền nên không dùng cho lượt này. Linh tự nhập OTP, PIN, Store Key và ghép máy. AI điền email, tên, bấm nút và đọc kết quả trong trình duyệt tích hợp. Đối chiếu DB dùng câu `SELECT` chỉ đọc trên SQL Editor của staging sau khi Linh đăng nhập Supabase Dashboard.

Chuẩn bị: tạo quán thử #0052 "Quán thử T10 F02 P1" bằng alias `+f02a`, rồi đổi email chủ sang `+f02b` bằng hai OTP thật. Màn Đổi email của chủ hiện "Lượt C2FC1C49 · Đã đổi email thành công cho 1 quán", dùng làm đối chứng. Thêm nhân viên "Người nhận F02" vai trò Quản lý, vì Chuyển quyền chỉ liệt kê nhân viên khác chủ, đang hoạt động và không phải thu ngân mẫu. Chuyển quyền #0052 cho nhân viên này với email người nhận `+f02c`. OTP chủ gửi tới `+f02b` qua được bước xác minh, OTP người nhận xác nhận, người nhận đổi PIN bắt buộc rồi đăng nhập vai trò chủ.

| Ca | Kết quả staging |
| --- | --- |
| TC-OWNER-60 · Phiên chủ mới tra biên nhận | Trên cùng trình duyệt, chủ mới mở Đổi email chỉ thấy "Chưa có biên nhận trên thiết bị này.", vì biên nhận lưu cục bộ theo quán và nhân viên của chủ cũ. Để thử đường server, AI ghi cùng mã biên nhận vào vùng lưu của phiên chủ mới; công thức tên vùng được kiểm bằng cách tính lại đúng khóa đang có của chủ cũ. POS gửi phép tra bằng phiên chủ mới và hiện "Lượt C2FC1C49 · Không còn biên nhận để tra cứu." Theo `OwnerEmailReceipts.tsx` và adapter `ownershipTransferPort.ts`, câu này chỉ hiện khi adapter nhận phản hồi hợp lệ có `state: unavailable` cho đúng phiên nhân viên đang dùng. SELECT xác nhận dòng biên nhận vẫn gắn chủ cũ và nhân viên cũ, đã commit cho 1 quán. Quán #0052 thuộc ID chủ khác, nhân viên cũ thành `cashier`, người nhận là `owner`. |
| TC-OWNER-63(d) · Tạo quán bằng địa chỉ trước đổi | Lượt đổi trong fixture này tới địa chỉ chưa có bản ghi chủ, tức dạng (c). Phép đổi tới địa chỉ của chủ đã rời quán, dạng (d), đã đạt staging ngày 03/12/2026 ở #0043/#0045. Lượt này kiểm bước tạo quán bằng địa chỉ trước đổi. Sau khi bỏ ghép #0052 trên trình duyệt, tạo quán "Quán thử T10 F02 P2" bằng `+f02a` với một OTP thật. Quán #0053 được tạo, Linh ghép máy và đăng nhập vai trò chủ. SELECT thấy ba ID chủ khác nhau: chủ cũ giữ địa chỉ `+f02b` và 0 quán, chủ nhận quyền dùng `+f02c` và có #0052, chủ tạo lúc 13:53 UTC dùng `+f02a` và có #0053. Biên nhận C2FC1C49 vẫn gắn chủ cũ. Phép đối chiếu lịch sử chỉ gồm ID chủ và liên kết biên nhận, không kiểm audit hoặc tham chiếu nhật ký Chuyển quyền. |

Quan sát chưa xử lý: hai lần bấm vào ô email, một lần trong Đổi email và một lần trong Chuyển quyền, màn tạm báo "Chưa xác minh được quyền. Kiểm tra kết nối và thử lại." hoặc làm ô nhập mất focus. Sau vài giây màn tự hồi lại ở đúng bước nhưng mất chữ vừa gõ. Chưa tái hiện riêng và chưa xác định nguyên nhân.

Mã HTTP của phép tra: khung network của trình duyệt tích hợp không hiện request tới Supabase, nên AI đọc Resource Timing của trang. Token ghép #0052 đã sao lưu không còn mở được quán, chưa xác định nguyên nhân, nên Linh ghép lại #0052 bằng Store Key. Trên màn PIN, nhân viên "Chủ quán" cũ đăng nhập vào vai trò Thu ngân và không có mục Cài đặt. Linh đăng nhập lại bằng Người nhận F02, rồi lúc 14:08 UTC AI mở Đổi email. Sau lúc mở, Resource Timing chỉ có một mục dưới `/functions/v1/`, là `/functions/v1/owner-provisioning` (initiator `fetch`, `responseStatus` 200, khoảng 1.156 ms). Theo adapter `ownershipTransferPort.ts` và `OwnerEmailReceipts.tsx`, đây là request POST action `readOwnerEmailReceipt`. Thẻ hiện lại "Lượt C2FC1C49 · Không còn biên nhận để tra cứu." Resource Timing không cho đọc body, nên `state: unavailable` vẫn suy từ nhánh hiển thị trong code.

Giới hạn: lượt này không đối soát thư báo và audit. Preview chạy `main@1b870ed`, chưa có bản sửa nút sao chép của PR #83; hai ca không phụ thuộc nút này. TC-OWNER-60 vẫn còn phép ghép và PIN của quán đối chứng #0041, nhánh (e) của TC-OWNER-63 vẫn theo bằng chứng loopback. Quán #0052, #0053, khóa dự phòng token ghép trong trình duyệt và bản nháp SQL chưa lưu được giữ nguyên, chờ Linh quyết định dọn.
