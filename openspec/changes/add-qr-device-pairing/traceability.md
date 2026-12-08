# Truy vết ghép điện thoại bằng mã QR

R là requirement trong [spec](specs/store-onboarding/spec.md), UC là [use case](usecases.md), TC là [ca kiểm thử](testplan.md). Mọi requirement truy về FR-02. QRP-R1, QRP-R8 và QRP-R9 còn truy về NFR-02 (cô lập theo quán, chặn quán tạm ngưng).

| Requirement | Use case | Test case |
|---|---|---|
| QRP-R1 — Hiện mã ghép trong Cài đặt | UC-QRP-01 | TC-QRP-01, TC-QRP-02, TC-QRP-07, TC-QRP-09, TC-QRP-10, TC-QRP-15, TC-QRP-16, TC-QRP-20 |
| QRP-R2 — Tự làm mới có giới hạn | UC-QRP-01 | TC-QRP-03, TC-QRP-18 |
| QRP-R3 — Sao chép và tải ảnh mã | UC-QRP-02 | TC-QRP-05, TC-QRP-06, TC-QRP-21 |
| QRP-R4 — Link mã giữ địa chỉ web chính | UC-QRP-01, UC-QRP-03, UC-QRP-05 | TC-QRP-04, TC-QRP-07, TC-QRP-14, TC-QRP-21, TC-QRP-25, TC-QRP-28, TC-QRP-29 |
| QRP-R5 — Ghép máy chưa ghép bằng link mã | UC-QRP-03, UC-QRP-04 | TC-QRP-04, TC-QRP-07, TC-QRP-11, TC-QRP-12, TC-QRP-19, TC-QRP-20, TC-QRP-21, TC-QRP-22, TC-QRP-25, TC-QRP-27, TC-QRP-29 |
| QRP-R6 — Nhập ảnh mã trên màn ghép | UC-QRP-04 | TC-QRP-05, TC-QRP-13, TC-QRP-19, TC-QRP-26, TC-QRP-28 |
| QRP-R7 — Máy đã ghép không dùng mã | UC-QRP-04, UC-QRP-05 | TC-QRP-14 |
| QRP-R8 — Mã hết hiệu lực | UC-QRP-01, UC-QRP-03 | TC-QRP-03, TC-QRP-08, TC-QRP-09, TC-QRP-10, TC-QRP-11, TC-QRP-16, TC-QRP-22 |
| QRP-R9 — Giới hạn đổi mã và dọn dữ liệu | UC-QRP-01, UC-QRP-03 | TC-QRP-03, TC-QRP-11, TC-QRP-12, TC-QRP-17, TC-QRP-20, TC-QRP-27 |
| QRP-R10 — Gợi ý khi ghép trong trình duyệt của ứng dụng | UC-QRP-03 | TC-QRP-19, TC-QRP-24 |
| QRP-R11 — Cờ bật tắt, bản mock và phạm vi phát hành | UC-QRP-01, UC-QRP-03, UC-QRP-04 | TC-QRP-12, TC-QRP-23, TC-QRP-26, TC-QRP-27, TC-QRP-29 |

Ghi chú theo vế của requirement:
- **QRP-R1:**
  - Phiên Auth đã bị xóa khi đổi key, kể cả token làm mới cùng giây với `applied_at`, JWT thiếu `session_id`, `session_id` không phải UUID và phiên của quán khác, kiểm ở TC-QRP-09 (c1)–(c6) và (d).
  - Lượt đổi key đang chạy, kể cả khi phiên người gọi đã bị xóa ở pha `dispatch`, kiểm ở TC-QRP-09 (b1), (b2).
- **QRP-R2:** trường hợp tab bị ẩn kiểm ở TC-QRP-18 (b), (b').
- **QRP-R3:** vế "không có sao chép link" kiểm ở TC-QRP-06 (c).
- **QRP-R4:**
  - Origin cấu hình và origin đang mở kiểm ở TC-QRP-28. Origin domain chính trên bản đã phát hành kiểm ở TC-QRP-29 (a).
  - Xử lý khi fragment đổi trong trang kiểm ở TC-QRP-14 (b), (c).
  - Site URL không đổi kiểm ở TC-QRP-25.
- **QRP-R5:** mỗi máy chỉ một lượt đổi mã kiểm ở TC-QRP-07 (e).
- **QRP-R6:**
  - Kiểm số điểm ảnh từ header trước khi giải mã ở TC-QRP-13 (g), (i), (j), (l)–(p).
  - Giới hạn 2048 ký tự kiểm ở TC-QRP-13 (k).
- **QRP-R9:**
  - Dọn mã hết hạn kiểm ở TC-QRP-03.
  - Từ chối khi không có IP đã ký kiểm ở TC-QRP-12 (c1)–(c5).
- **QRP-R11:**
  - Bản demo trước và sau bước phát hành kiểm ở TC-QRP-23 (c2) và TC-QRP-27 (e1). Mỗi ca có mong đợi riêng cho hai giai đoạn.
  - Sáu action đang bị chặn trên demo vẫn bị chặn, và hai action đang mở vẫn được chuyển tiếp, kiểm ở TC-QRP-27 (e2), (e3).
  - Preview không đặt `VITE_PUBLIC_APP_ORIGIN` kiểm ở TC-QRP-23 (c1).
  - Domain chính sau phát hành, cùng bộ đếm và cảnh báo của giới hạn thử sai PIN ở đó, kiểm ở TC-QRP-29. Phần chặn 15 phút dựa vào biên bản của change giới hạn PIN.

## Use case và test case

| Use case | Test case |
|---|---|
| UC-QRP-01 | TC-QRP-01, TC-QRP-02, TC-QRP-03, TC-QRP-09, TC-QRP-10, TC-QRP-15, TC-QRP-16, TC-QRP-18, TC-QRP-20, TC-QRP-28, TC-QRP-29 |
| UC-QRP-02 | TC-QRP-05, TC-QRP-06, TC-QRP-21 |
| UC-QRP-03 | TC-QRP-04, TC-QRP-07, TC-QRP-08, TC-QRP-09, TC-QRP-10, TC-QRP-11, TC-QRP-12, TC-QRP-14, TC-QRP-16, TC-QRP-17, TC-QRP-19, TC-QRP-20, TC-QRP-21, TC-QRP-22, TC-QRP-23, TC-QRP-24, TC-QRP-25, TC-QRP-27, TC-QRP-29 |
| UC-QRP-04 | TC-QRP-05, TC-QRP-13, TC-QRP-14, TC-QRP-19, TC-QRP-28 |
| UC-QRP-05 | TC-QRP-14 |

TC-QRP-26 kiểm ràng buộc kiến trúc và gói tải nên **không có use case**. Ràng buộc này không phải thao tác của tác nhân nào. Nó được kiểm bằng test ranh giới và đọc kết quả build, đúng diện được phép trong chuẩn spec.

## Mã lỗi và test case

| Mã lỗi | Test case |
|---|---|
| `PAIRING_CODE_INVALID` | TC-QRP-08, TC-QRP-09, TC-QRP-10, TC-QRP-11, TC-QRP-16, TC-QRP-17, TC-QRP-27 |
| `PAIRING_STORE_SUSPENDED` | TC-QRP-10, TC-QRP-27 |
| `PAIRING_RATE_LIMITED` | TC-QRP-17, TC-QRP-27 |
| `PAIRING_UNAVAILABLE` | TC-QRP-07, TC-QRP-12, TC-QRP-15, TC-QRP-23, TC-QRP-27 |
| `PAIRING_ROTATION_PENDING` | TC-QRP-09 |
| `PAIRING_IMAGE_TOO_LARGE` | TC-QRP-13 |
| `PAIRING_IMAGE_UNREADABLE` | TC-QRP-13 |
| `PAIRING_IMAGE_NOT_POS` | TC-QRP-13 |
| `PAIRING_ALREADY_PAIRED` | TC-QRP-14 |
| `FORBIDDEN` | TC-QRP-15, TC-QRP-20 |
| `EMPLOYEE_SESSION_REQUIRED` | TC-QRP-15, TC-QRP-20 |
| `AUTH_REQUIRED` | TC-QRP-09, TC-QRP-15 |
| `PIN_CHANGE_REQUIRED` | TC-QRP-15 |
| `EMPLOYEE_ROLE_UNAVAILABLE` | TC-QRP-15 |
| `INITIAL_SEED_NOT_READY` | TC-QRP-15 |

## Tổng kết

| Chỉ số | Giá trị | Ngưỡng |
|---|---|---|
| Requirement chưa có test case | 0 | Phải bằng 0 |
| Use case chưa có test case | 0 | Phải bằng 0 |
| Requirement chưa có use case | 0 | Nên bằng 0 |
| Mã lỗi chưa có test case | 0 | Mỗi mã ít nhất 1 ca |

Bốn nhóm phủ:
- **Luồng chính:** TC-QRP-01 đến TC-QRP-07.
- **Ngoại lệ:** TC-QRP-08 đến TC-QRP-15.
- **Biên:** TC-QRP-16 đến TC-QRP-18, cùng các biến thể biên trong TC-QRP-11 và TC-QRP-13.
- **Quyền, bảo mật và thiết bị thật:** TC-QRP-19 đến TC-QRP-29.

Ma trận này chỉ chứng minh độ phủ của kế hoạch. Chưa có ca nào được chạy.
