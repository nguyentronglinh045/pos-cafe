# T09 · Chuyển quyền sở hữu cửa hàng

Ngày 29/11/2026, Linh giao rà đặc tả, use case và code trước khi triển khai Chuyển quyền, rồi chạy lại TC-OWNER-98(b) khi staging sẵn sàng. [Bản cam kết F02 trên cổng HCMUTE](https://projects-fit.hcmute.edu.vn/?view=student-mytopic&topic=436#topic-item-card-30) hiển thị GVHD đã xác nhận. Phạm vi lượt này là chuyển quyền và chứng thực theo phiên dùng chung. Đổi email chủ độc lập và Reset dữ liệu có checklist riêng.

## Rà trước khi triển khai

| Vấn đề | Cách xử lý |
| --- | --- |
| Chủ có thể chuyển tab sang hộp thư giữa lúc nhập OTP. Kiểm tra lại quyền khi trở về tab có thể làm mất biểu mẫu. | Giữ trạng thái biểu mẫu trong bộ nhớ theo phiên và quán. Ẩn điều khiển trong lúc xét lại quyền, xóa khi phiên/đối tượng thay đổi. |
| Kiểm tra nút Quên PIN của B có thể còn kết quả cũ khi B vừa được nâng lên chủ. | Làm mới kết quả nhận diện khi vào lại màn PIN hoặc trở về tab. Đối chiếu B trên phiên ghép độc lập. |
| Biên nhận gửi mã có thể tiết lộ email hiện tại nếu nhánh không gửi trả lại ID yêu cầu. | Hai nhánh đều tạo tham chiếu không đoán được và trả cùng cấu trúc. Chỉ nhánh khớp email mới tạo challenge và thư. |
| Quyền hoặc OTP có thể hết hạn trong khi chờ khóa. | Kiểm lại phiên và thời hạn sau khóa. Chứng thực email hiện tại phải còn hạn khi xin mã cho B. Sau khi phát, mã của B có hạn riêng và vẫn gắn với cùng phiên và chứng thực chưa bị thay hoặc hủy. |
| Thư chứa Store Key có thể đang chờ hoặc đang gửi khi đổi chủ. | Dùng hàng rào M-A đã chốt. Chờ nếu thư đang gửi, chưa rõ kết quả hoặc cấp lại key còn `pending`. Đổi lại người nhận của thư hỗ trợ rotation còn chờ. Loại đúng binding của quán khỏi thư Quên Store Key và đóng cửa sổ nhận key cũ. |
| Phiên A có thể bị Realtime thu hồi trước khi UI nhận phản hồi thành công. | Hiện xác nhận ở màn PIN nếu nhận biên nhận thành công từ đúng quán và phiên vừa hết hiệu lực. Giữ ghép thiết bị. Khi mất phản hồi, lần gửi lại qua phiên A đã thu hồi bị từ chối. |
| TC-OWNER-90 mô tả xóa A, trong khi đặc tả cho phép khóa và PERM-13 đã bỏ xóa cứng. | Làm rõ TC-OWNER-90 dùng thao tác khóa hiện có để chứng minh A không còn đăng nhập được. Thao tác đổi vai trò thông thường vẫn áp dụng PERM-13. |

Quyết định 32 mô tả rủi ro A có thể đổi PIN trước B nếu biết PIN của B. Khi đó khả năng dùng POS của A chỉ kết thúc khi B lấy lại tài khoản qua email mới. Hai bước email vẫn được kiểm độc lập. Các nhánh TC-OWNER-84 và TC-OWNER-85(a) dùng Reset dữ liệu phụ thuộc mục 15b.

## Triển khai ứng viên

- Candidate SQL `owner-ownership-transfer.sql` chạy sau T06/T08. Giới hạn theo email tính riêng cho từng mục đích OTP. Các lượt gửi dùng chung giới hạn theo địa chỉ mạng và trần toàn dự án. Chứng thực chỉ thuộc một phiên và chỉ người nhận đủ điều kiện trong cùng quán được dùng. Sau mã hợp lệ, SQL dùng cùng khóa suất quán với luồng tạo quán, đổi liên kết sở hữu, A thành thu ngân, B thành chủ và xóa quyền riêng. Giao dịch giữ PIN và Store Key, bật cờ buộc B đổi PIN, thu hồi phiên A/B, vô hiệu mã cũ của quán và xếp đúng hai thư thông báo.
- Cài đặt có mục Chuyển quyền cho phiên chủ đã xác minh. Bước kiểm trước khi gửi mã chỉ trả có hay không có người nhận đủ điều kiện. Sau khi xác minh chính chủ mới trả danh sách tên và ID. Thư và OTP dùng worker hiện có. Edge mặc định tắt luồng trừ khi bật `POS_CAFE_OWNER_TRANSFER_ENABLED=1`. Giao diện chức năng bật trên Protected Preview Supabase.
- Contract loopback chạy Edge và PostgreSQL với tài khoản, PIN và hộp thư tổng hợp. Ca TC-OWNER-98(b) mô phỏng A mở phiên hạn chế sau khi đã đổi chủ thật trong DB. B lấy OTP đúng hộp thư mới, đặt PIN, vào phiên `normal` và phiên hạn chế của A bị từ chối. Bằng chứng staging được ghi trong biên bản Quên PIN.

## Kiểm chứng cục bộ

Ứng viên code `16c0702` từ `main@55a713e`. Build với Node 24.16.0 và Deno check từ cache đều đạt. Vitest chạy lại với 4 worker đạt 1.286/1.286 trên 122 tệp. Lượt chạy đồng thời build và audit ban đầu có một timeout Vite ở test mock T06. Gateway, Preview, release policy và kiểm runtime UI Audit đạt 61/61. Smoke Playwright desktop và điện thoại ngang đạt 4/4 cho hai luồng Chuyển quyền và Quên PIN. UI Audit selftest xác nhận đủ 23 finding mẫu. Audit mock hoàn tất 90/90 cặp và có 0 finding, gồm 12 cặp của Chuyển quyền.

Contract PostgreSQL 16.15 và Edge đạt 8/8 gồm ca cha. Kiểm mẫu công khai bị loại, phiên thường bắt buộc, chứng thực không dùng qua phiên khác, hai điểm hết hạn phiên trong khi chờ khóa, quota 5 quán, hàng rào thư key và ca tương đương TC-OWNER-98(b). ACL ghi 7 RPC mới cho `service_role`, 0 cho `anon` và `authenticated`. OpenSpec strict đạt. Hai reviewer AI duyệt đúng source `16c0702` theo phạm vi SQL và Edge/giao diện/hồ sơ. [PR #62](https://github.com/nguyentronglinh045/pos-cafe/pull/62)

CI đầu tiên trên `16c0702` chạy 76 lượt smoke đạt, 40 lượt bỏ qua và 0 lỗi Playwright. Bộ kiểm từ chối báo cáo vì ba lượt bỏ qua mới của T09 nằm ngoài 37 lượt đã duyệt. Commit `74ec002` cho ca T09 chạy trên cả năm cấu hình màn hình, xoay máy về ngang trước khi vào POS ở cấu hình dọc. Commit chỉ đổi ca kiểm giao diện T09 và đã qua review riêng. Chạy lại bộ smoke cục bộ bằng cấu hình CI có 116 lượt, 79 đạt, 37 ngoại lệ đã duyệt và 0 lỗi. Bộ kiểm báo cáo chấp nhận đúng danh sách ca và ngoại lệ.

Hai lượt CI của `74ec002` qua smoke nhưng UI Audit chạm giới hạn 450 giây. Commit `b72eb7c` cho các màn Cài đặt chờ nút sẵn sàng thay cho 135 giây chờ cố định lặp theo viewport. Màn OTP người nhận chọn đúng tài khoản thử bằng nhãn của control. Ma trận giữ nguyên 90 cặp, nguồn kiểm không đổi trong lượt chạy, và baseline/detector cùng giới hạn 450 giây được giữ. Audit cục bộ chạy đủ 90/90 trong 280,7 giây, 0 lỗi thiết lập, 0 finding. Review độc lập xác nhận delta và hash runner/config đã cập nhật khớp nguồn.

Audit GitHub của `b72eb7c` thoát thành công sau khoảng 299 giây. Bộ đọc kết quả CI vẫn từ chối vì cấu hình chứa một mục chỉ dùng kế thừa và bộ đọc đòi kết quả cho mọi mục. `33f70af` giữ đúng 30 màn trong danh sách và giữ nguyên các bước đã phân giải của cả 90 cặp. Kiểm cục bộ bằng chính bộ đọc CI đạt 3/3 lượt màn bắt buộc đổi PIN và 90/90 lượt UI Audit, 0 lỗi và 0 finding.

Để chạy lại contract, khởi tạo PostgreSQL loopback bằng `tests/contracts/ownerProvisioning.setup.local.mjs` với `POS_CAFE_T06_TEST_DSN` trỏ vào database tổng hợp có tên bắt đầu bằng `pos_cafe_t06_contract_t09transfer`. Áp lần lượt các candidate rotation, rotation OTP, rotation mail, Quên Store Key, receipt Quên Store Key, Quên PIN rồi Chuyển quyền. Dùng cùng DSN cho `POS_CAFE_T09_TEST_DSN` và chạy `node --test tests/contracts/ownershipTransfer.local.test.mjs`.

## Phát hành và nghiệm thu staging

Kiểm đúng CI nguồn trên `main`, bản sao lưu staging, quyền RPC và bản Edge khớp nguồn trước khi bật cờ. Dùng quán thử mới, hai phiên ghép độc lập và hai hộp thư thử, gồm email đã đăng ký của A và email mới của B. Giữ phiên hạn chế do A mở để kiểm việc thu hồi sau reset của B. Không ghi địa chỉ email, OTP, PIN hay Store Key vào biên bản.

Linh duyệt merge PR #62 sau khi CI đạt và tiếp tục staging. Tiền kiểm chỉ đọc xác nhận Quên PIN đã có, worker thư đang hoạt động, hàng đợi không có thư chờ hoặc chưa rõ kết quả và schema Chuyển quyền chưa được áp dụng. Bản sao lưu ngày 29/11/2026 có 1.931.905 byte. `pg_restore` liệt kê 1.722 mục và đọc hết archive thành công trong lượt xác minh độc lập sau khi script báo lỗi ghi biên nhận. Biên nhận kiểm lại được giữ cùng bản sao lưu riêng. Chưa thực hiện restore.

CI nhánh và CI PR của `33f70af` đều đạt. PR #62 đã merge thành `main@a2049f5` với cây mã trùng ứng viên. CI từ lần push chính xác của `main` đạt 18/18. [CI PR](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/46275791247) · [CI main](https://github.com/nguyentronglinh045/pos-cafe/actions/runs/46277493532)

Đã áp candidate SQL 29/11/2026. Hậu kiểm có 7 RPC mới chỉ cấp `service_role`, 0 cho `anon` và `authenticated`, 4 bảng private bật RLS không cấp đọc cho các vai trò API, index thư thông báo và schema Quên PIN hiện diện. Hai tệp Edge thay đổi được đọc lại và khớp mã băm với `main@a2049f5`. Bản Edge giữ legacy JWT tắt, worker ký số trả HTTP 200 với `ok: true`, và Preview cũ vẫn hiện Quên mã PIN khi chọn chủ. Sau các bước đó đã bật cờ Chuyển quyền của staging, xác nhận digest của giá trị `1`. Hai workflow Protected Preview dùng đúng commit và CI nguồn đã đạt.

Hai Protected Preview đạt trạng thái `READY`, với cùng commit, cùng cấu hình Supabase staging và origin riêng. Hai phiên Preview ghép độc lập vào quán thử #0041. Linh nhập mã của B và xác nhận chuyển quyền. Đã xác minh đổi vai trò, liên kết email mới, hai thư thông báo và thu hồi hai phiên thường cũ.

**TC-OWNER-98(b) đạt trên staging ngày 29/11/2026.** Linh dùng OTP Quên PIN gửi vào email mới để đặt lại PIN trên máy B. Nhật ký `owner_pin_reset` khớp thời điểm thu hồi phiên `required_pin_change` trên máy A. Khi đưa tab A lên trước, máy báo phiên hết hiệu lực và về màn chọn nhân viên. PIN cũ bị từ chối, hai máy vẫn ghép quán #0041, và B vào POS bằng phiên chủ `normal`. TC-OWNER-90 được làm rõ theo đặc tả trong testplan. Kết quả nghiệm thu ở đây chỉ áp dụng cho TC-OWNER-98(b). [Biên bản Quên PIN](t08-quen-pin-chu-quan-2026-11-29.md#cập-nhật-staging-cho-tc-owner-98b) · [Testplan owner](../../../openspec/changes/add-owner-account-and-store-provisioning/testplan.md)
