# Ma trận truy vết giới hạn số lần nhập sai PIN

Viết ngày 20/12/2026. Cột trái là requirement trong `specs/`. "Requirement sửa" là requirement "Chọn nhân viên và xác minh PIN" của capability `employee-session`, được thay ở mục MODIFIED của [spec delta](specs/employee-session/spec.md). Q-PINL-16 và Q-PINL-17 đã chốt ngày 20/12/2026 (DEC-PIN-10, DEC-PIN-11), nên các ca phụ thuộc không còn dấu chờ. Bảy điểm của PINL-T00 cũng đã chốt (DEC-PIN-12, DEC-PIN-13); không còn ca nào chờ câu hỏi mở. Ngày 20/12/2026 thêm DEC-PIN-14: PINL-R6 đổi tên và nội dung, TC-PINL-08, 32, 33 sửa, thêm TC-PINL-36. Ngày 21/12/2026 thêm TC-PINL-08 (g) và TC-PINL-23 (e) theo review độc lập phần SQL ([PR #137](https://github.com/nguyentronglinh045/pos-cafe/pull/137)).

## Requirement, use case và test case

| Requirement | Nội dung ngắn | FR/NFR | Use case | Test case |
| --- | --- | --- | --- | --- |
| Requirement sửa | Chọn nhân viên và xác minh PIN, thêm tình huống đang bị chặn | FR-03 | UC-PINL-01, UC-PINL-02 | TC-PINL-01, 10, 32 |
| PINL-R1 | Đếm số lần sai theo từng nhân viên ở database | FR-03, NFR-02 | UC-PINL-01 | TC-PINL-01, 02, 12, 23, 26, 29, 32 |
| PINL-R2 | Cảnh báo từ lần sai thứ 6 | FR-03 | UC-PINL-01 | TC-PINL-02, 03, 10, 16, 19, 32, 33 |
| PINL-R3 | Chặn 10 phút ở lần sai thứ 10 | FR-03 | UC-PINL-01, UC-PINL-02, UC-PINL-03 | TC-PINL-04, 06, 10, 11, 13, 16, 19, 23, 26, 29, 30, 32, 33 |
| PINL-R4 | Màn nhập PIN khi nhân viên bị chặn | FR-03 | UC-PINL-02, UC-PINL-04 | TC-PINL-05, 10, 17, 20, 25, 26, 32, 33, 34 |
| PINL-R5 | Lối tự đổi PIN của chủ quán dùng chung bộ đếm | FR-03 | UC-PINL-03 | TC-PINL-07, 13, 14, 18 |
| PINL-R6 | Đặt PIN mới và trạng thái chặn (DEC-PIN-14) | FR-03, FR-05 | UC-PINL-02, UC-PINL-03, UC-PINL-04 | TC-PINL-08, 10, 15, 27, 32, 33, 36 |
| PINL-R7 | Lưu trữ và bảo vệ trạng thái đếm | NFR-02 | UC-PINL-06 | TC-PINL-24, 25, 36 |
| PINL-R8 | Không còn lối cũ đi vòng qua bộ đếm | FR-03 | UC-PINL-06 | TC-PINL-27, 28 |
| PINL-R9 | Phát hành giao diện trước, tương thích hai chiều | FR-03 | UC-PINL-01, UC-PINL-06 | TC-PINL-16, 17, 21, 28, 31, 33, 35 |
| PINL-R10 | Ô PIN ở quản lý nhân viên chỉ nhận chữ số, tối đa 6 ký tự | FR-05 | UC-PINL-05 | TC-PINL-09, 22 |

## Chiều ngược lại: use case nào được test nào phủ

| Use case | Test case |
| --- | --- |
| UC-PINL-01 — Nhân viên nhập PIN để mở phiên | TC-PINL-01, 02, 03, 04, 06, 10, 11, 12, 16, 17, 19, 21, 23, 25, 26, 29, 31, 32, 33 |
| UC-PINL-02 — Nhập PIN khi nhân viên đang bị chặn | TC-PINL-05, 10, 11, 16, 17, 20, 25, 26, 30, 32, 33, 34 |
| UC-PINL-03 — Chủ quán tự đổi PIN | TC-PINL-07, 13, 14, 16, 18 |
| UC-PINL-04 — Đặt PIN mới cho nhân viên đang bị chặn | TC-PINL-08, 10, 15, 32, 36 |
| UC-PINL-05 — Nhập PIN ở màn quản lý nhân viên | TC-PINL-09, 14, 22 |
| UC-PINL-06 — Người vận hành áp và gỡ SQL giới hạn PIN | TC-PINL-24, 27, 28, 35, 36 |

## Luồng ngoại lệ và mã lỗi

Mỗi mã lỗi trong luồng ngoại lệ của usecases.md có ít nhất một ca. Mã mới khai ở [design.md mục Mã lỗi](design.md).

| Mã lỗi hoặc kết quả | Use case | Mới hay có sẵn | Test case |
| --- | --- | --- | --- |
| `INVALID_PIN` có `details` | UC-PINL-01, UC-PINL-03 | Có sẵn, thêm `details` | TC-PINL-02, 03, 13, 16, 18, 19 |
| `INVALID_PIN` không `details` | UC-PINL-01 | Có sẵn | TC-PINL-12, 16, 28, 29, 31 |
| `EMPLOYEE_PIN_LOCKED` | UC-PINL-01, UC-PINL-02, UC-PINL-03 | Mới | TC-PINL-04, 05, 06, 11, 13, 15, 16, 17, 18, 19, 21, 23, 26 |
| `AUTH_REQUIRED` | UC-PINL-01 | Có sẵn | TC-PINL-12, 17 |
| `STORE_SUSPENDED` | UC-PINL-01 | Có sẵn | TC-PINL-12, 17 |
| `EMPLOYEE_ROLE_UNAVAILABLE` | UC-PINL-01 | Có sẵn | TC-PINL-01, 17 |
| `PERMISSION_UPDATE_UNAVAILABLE` | UC-PINL-01 | Có sẵn | TC-PINL-17 |
| `INVALID_EMPLOYEE_REQUEST` | UC-PINL-03, UC-PINL-05 | Có sẵn | TC-PINL-14 |
| `EMPLOYEE_VERSION_CONFLICT` | UC-PINL-03, UC-PINL-04 | Có sẵn | TC-PINL-14, 15 |
| `FORBIDDEN` | UC-PINL-03, UC-PINL-04 | Có sẵn | TC-PINL-14, 15 |
| `EMPLOYEE_SESSION_REQUIRED` | UC-PINL-03 | Có sẵn | TC-PINL-14 |
| `ADMIN_REQUEST_REUSED` | UC-PINL-03 (gửi lại `requestId` khác nội dung) | Có sẵn | TC-PINL-14 |
| Kết quả `noop` | UC-PINL-03, UC-PINL-04 | Có sẵn | TC-PINL-07, 15 |
| `PIN_REUSE_NOT_ALLOWED` | UC-PINL-04 | Có sẵn | TC-PINL-15 |
| `A_OTP_INVALID`, `A_OTP_EXPIRED`, `A_OTP_ATTEMPTS_EXCEEDED` | UC-PINL-04 | Có sẵn, mã của port Quên PIN ([ownerRecovery.ts dòng 7](https://github.com/nguyentronglinh045/pos-cafe/blob/62a8937/src/ports/ownerRecovery.ts#L7)), không thuộc `AppErrorCode` | TC-PINL-15 |
| `PERMISSION_CEILING_EXCEEDED`, `OWNER_PROTECTED` | UC-PINL-04 | Có sẵn | TC-PINL-15 |
| Lỗi kiểm biểu mẫu `pin`, `confirmPin`, `currentPin` | UC-PINL-05 | Có sẵn, không qua `AppError` | TC-PINL-09 |
| `PINL_LEGACY_PIN_PATH_OPEN` | UC-PINL-06 | Mới, mã lỗi SQL của người vận hành | TC-PINL-27 |
| `PINL_BASE_FUNCTION_DRIFT` | UC-PINL-06 | Mới, mã lỗi SQL của người vận hành | TC-PINL-28 |
| `PINL_ALREADY_APPLIED` | UC-PINL-06 | Mới, mã lỗi SQL của người vận hành | TC-PINL-28 |
| `PINL_NOT_APPLIED` | UC-PINL-06 | Mới, mã lỗi SQL của người vận hành | TC-PINL-28, 36 |
| `PINL_LOCK_HOLDS_DRIFT` | UC-PINL-06 | Mới, mã lỗi SQL của người vận hành | TC-PINL-36 |
| `PINL_LOCK_HOLDS_NOT_APPLIED` | UC-PINL-06 | Mới, mã lỗi SQL của người vận hành | TC-PINL-36 |

## Bốn nhóm kiểm thử

| Nhóm | Test case |
| --- | --- |
| Luồng chính | TC-PINL-01 đến 10 |
| Luồng ngoại lệ | TC-PINL-11 đến 18 |
| Giá trị biên | TC-PINL-19 đến 23 |
| Quyền và bảo mật, kể cả gọi thẳng RPC và kiểm trên bản chạy | TC-PINL-24 đến 36; các ca gọi thẳng RPC khác: TC-PINL-12, 13, 14, 15 |

## Ba dòng tổng kết bắt buộc

| Chỉ số | Số | Đạt |
| --- | --- | --- |
| Requirement chưa có **test case** nào | **0** | Đạt |
| Use case chưa có **test case** nào | **0** | Đạt |
| Requirement chưa có **use case** nào | **0** | Đạt |

## Phần chưa phủ bằng kiểm tự động

- TC-PINL-33 trên domain demo cần Linh nhập PIN (DEC-PIN-08 câu 15); AI chỉ đọc database. Riêng lượt ngày 22/12/2026, AI nhập các lần PIN sai theo yêu cầu của Linh (xem biên bản nghiệm thu).
- TC-PINL-32 cần Linh nhập PIN đúng và đặt PIN mới cho nhân viên thử trên staging; AI chỉ nhập PIN sai `000000`.
- TC-PINL-23 chỉ chạy trong CI PostgreSQL 16; chạy cục bộ không thay được kết quả CI.
- TC-PINL-35 là rà soát biên bản, không phải test chạy được; đã rà ngày 22/12/2026, đạt.
