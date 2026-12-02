# T09 · Đổi email chủ quán

Ngày 01/12/2026, Linh giao thực hiện luồng Đổi email độc lập theo cam kết F02. Phạm vi gồm đặc tả, triển khai, kiểm thử, review và kịch bản nghiệm thu staging. Lượt này chưa push, merge hoặc phát hành staging. [Cam kết sản phẩm F02](../../cam-ket-san-pham-va-metric-pos-cafe.md) · [Hồ sơ Chuyển quyền](t09-chuyen-quyen-so-huu-2026-11-29.md)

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
