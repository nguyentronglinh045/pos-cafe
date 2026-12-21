# Truy vết ghép điện thoại bằng mã QR

R là requirement trong [spec](specs/store-onboarding/spec.md), UC là [use case](usecases.md), TC là [ca kiểm thử](testplan.md). Mọi requirement truy về FR-02. QRP-R1, QRP-R8 và QRP-R9 còn truy về NFR-02 (cô lập theo quán, chặn quán tạm ngưng).

| Requirement | Use case | Test case |
|---|---|---|
| QRP-R1 — Hiện mã ghép trong Cài đặt | UC-QRP-01 | TC-QRP-01, TC-QRP-02, TC-QRP-07, TC-QRP-09, TC-QRP-10, TC-QRP-15, TC-QRP-16, TC-QRP-18, TC-QRP-19, TC-QRP-20 |
| QRP-R2 — Tự làm mới có giới hạn | UC-QRP-01 | TC-QRP-03, TC-QRP-08, TC-QRP-18 |
| QRP-R3 — Sao chép và tải ảnh mã | UC-QRP-02 | TC-QRP-05, TC-QRP-06, TC-QRP-21 |
| QRP-R4 — Link mã giữ địa chỉ web chính | UC-QRP-01, UC-QRP-03, UC-QRP-05 | TC-QRP-04, TC-QRP-07, TC-QRP-14, TC-QRP-21, TC-QRP-25, TC-QRP-28, TC-QRP-29 |
| QRP-R5 — Ghép máy chưa ghép bằng link mã | UC-QRP-03, UC-QRP-04 | TC-QRP-04, TC-QRP-07, TC-QRP-09, TC-QRP-11, TC-QRP-12, TC-QRP-14, TC-QRP-19, TC-QRP-20, TC-QRP-21, TC-QRP-22, TC-QRP-25, TC-QRP-27, TC-QRP-29 |
| QRP-R6 — Nhập ảnh mã trên màn ghép | UC-QRP-04 | TC-QRP-05, TC-QRP-13, TC-QRP-19, TC-QRP-26, TC-QRP-28, TC-QRP-30 |
| QRP-R7 — Máy đã ghép không dùng mã | UC-QRP-04, UC-QRP-05 | TC-QRP-14 |
| QRP-R8 — Mã hết hiệu lực | UC-QRP-01, UC-QRP-03 | TC-QRP-03, TC-QRP-08, TC-QRP-09, TC-QRP-10, TC-QRP-11, TC-QRP-12, TC-QRP-16, TC-QRP-22 |
| QRP-R9 — Giới hạn đổi mã và dọn dữ liệu | UC-QRP-01, UC-QRP-03 | TC-QRP-03, TC-QRP-11, TC-QRP-12, TC-QRP-17, TC-QRP-20, TC-QRP-27 |
| QRP-R10 — Gợi ý khi ghép trong trình duyệt của ứng dụng | UC-QRP-03 | TC-QRP-19, TC-QRP-24 |
| QRP-R11 — Cờ bật tắt, bản mock và phạm vi phát hành | UC-QRP-01, UC-QRP-03, UC-QRP-04 | TC-QRP-12, TC-QRP-23, TC-QRP-26, TC-QRP-27, TC-QRP-29 |

Ghi chú theo vế của requirement:
- **QRP-R1:**
  - Phiên Auth đã bị xóa khi đổi key, kể cả token làm mới cùng giây với `applied_at`, JWT thiếu `session_id`, `session_id` không phải UUID và phiên của quán khác, kiểm ở TC-QRP-09 (c1)–(c6) và (d).
  - Lượt đổi key đang chạy, kể cả khi phiên người gọi đã bị xóa ở pha `dispatch`, kiểm ở TC-QRP-09 (b1), (b2).
  - Định nghĩa lượt đổi key đang chạy, đọc dưới khóa dòng quán ở bước kiểm lại trước khi trả phiên, kiểm ở TC-QRP-09 (e1)–(e7). Thứ tự với bước bắt đầu lượt đổi key khi chạy đồng thời kiểm ở TC-QRP-09 (f1), (f2).
  - Dòng hướng dẫn trên panel kiểm ở TC-QRP-01.
  - Lưu ý hiện ở mọi trạng thái của panel (DEC-QRP-19) kiểm ở TC-QRP-01 (đang có mã), TC-QRP-18 (g) (đang tạo mã), (d1) (lỗi) và (a) (tạm dừng).
- **QRP-R2:** mã đang hiện không bị thay trước giờ hết hạn và mã mới được lấy lúc hết hạn, kiểm ở TC-QRP-03 (a) và TC-QRP-18 (h). Dừng làm mới sau 30 phút không thao tác, kể cả mốc đúng 30 phút và thao tác sau khi đã dừng, kiểm ở TC-QRP-18 (a), (a'), (a''). Trường hợp tab bị ẩn kiểm ở TC-QRP-18 (b), (b'), (b''). Một lời gọi tại một thời điểm và không tự gọi lại sau lỗi kiểm ở TC-QRP-18 (d1), (d2), (e). Thời gian chờ 20 giây của lời gọi tạo mã kiểm ở TC-QRP-18 (f), (f'). Đóng panel khi lời gọi còn chạy kiểm ở TC-QRP-18 (g), (g'). Quét mã ở những giây cuối mà yêu cầu tới server sau giờ hết hạn kiểm ở TC-QRP-08. Kiểm lại quyền không thay mã đang hiện (DEC-QRP-25) kiểm ở TC-QRP-18 (i).
- **QRP-R3:** vế "không có sao chép link" kiểm ở TC-QRP-06 (c). Dòng "Ghép máy vào quán <tên quán>" kiểm ở TC-QRP-05 (DEC-QRP-17).
- **QRP-R4:**
  - Origin cấu hình và origin đang mở kiểm ở TC-QRP-28. Origin domain chính trên bản đã phát hành kiểm ở TC-QRP-29 (a).
  - Xử lý khi fragment đổi trong trang kiểm ở TC-QRP-14 (b), (c).
  - Site URL không đổi kiểm ở TC-QRP-25.
- **QRP-R5:**
  - Mỗi tab chỉ một lượt ghép, dùng chung cho key, link và ảnh, và trạng thái các điều khiển trong lượt, kiểm ở TC-QRP-07 (e), (f1)–(f3).
  - Bỏ lượt bằng "Quay lại" hoặc "Chưa có quán? Tạo quán mới" thì tải lại trang, kể cả khi không ghi được màn đích, và bấm khi không có lượt thì chuyển màn như hiện nay, kiểm ở TC-QRP-07 (f4), gồm lượt bằng link, key và ảnh. Gỡ ngay lúc bấm phiên do trang ghi, kể cả khi tab khác đã làm mới phiên đó; giữ phiên do tab khác ghép; chặn trang cũ ghi phiên, gửi yêu cầu mang phiên và phát sự kiện phiên, và không dùng cặp token sau lúc bấm, dù cặp token về trước hay sau lúc bấm, kiểm ở TC-QRP-07 (f5). Gọi `beginPairingAttempt` và `abandonPairingAttempt` đúng lúc, lớp che có nút "Tải lại" nằm trên thông báo, bỏ qua kết quả về muộn của lượt, và chỉ mở màn đích khi app còn ở màn chào, kiểm ở TC-QRP-07 (f6).
  - Server tạo phiên, kiểm lại và thu hồi phiên khi không đạt, kiểm ở TC-QRP-12 (j)–(m), TC-QRP-09 (e), (f) và TC-QRP-07 (c), (g)–(i). Lượt đổi key đã `applied` không chặn đổi mã hay kiểm lại, kiểm ở TC-QRP-09 (e9), (g). Phản hồi chỉ có cặp token và số quán, kiểm ở TC-QRP-27 (a). Phiên tạo ở server dùng được với `setSession` trên máy khác, kiểm trên staging ở TC-QRP-25 (a), (f).
  - Tab ở màn tạo quán kiểm ở TC-QRP-14 (h1)–(h4).
  - Đăng xuất khi `setSession` lỗi hoặc khi đọc phiên quán lỗi sau `setSession`, kể cả khi đăng xuất cũng lỗi, kiểm ở TC-QRP-12 (n), (h), (h2). Lỗi mạng ở bước kiểm hợp đồng mở màn yêu cầu cập nhật, kiểm ở TC-QRP-12 (h4). Thời gian chờ 20 giây của yêu cầu đổi mã kiểm ở TC-QRP-12 (i).
- **QRP-R6:**
  - Kiểm số điểm ảnh từ header trước khi giải mã ở TC-QRP-13 (g), (i), (j), (l)–(p).
  - Giới hạn 2048 ký tự kiểm ở TC-QRP-13 (k).
  - Nhận định dạng theo chữ ký đầu file khi MIME rỗng kiểm ở TC-QRP-13 (q).
  - Lỗi tải thư viện đọc ảnh kết thúc lượt ghép, kiểm ở TC-QRP-13 (r), chỉ ở test thành phần.
  - Nút "Chụp mã QR" chỉ trên màn cảm ứng và ảnh chụp đi cùng đường với ảnh chọn, kiểm ở TC-QRP-30 (a)–(c); camera thật mở được và ảnh độ phân giải cao, ở TC-QRP-30 (d), chưa chạy.
  - Thư viện đọc ảnh nằm trong gói tải ban đầu (DEC-QRP-24), kiểm ở TC-QRP-05 và TC-QRP-26.
- **QRP-R8:** lượt đổi key hoặc việc tạm ngưng quán xen vào sau bước đổi mã kiểm ở TC-QRP-09 (e2), (e3), (e5), (f1) và TC-QRP-12 (k), (k2), (m).
- **QRP-R9:**
  - Dọn mã hết hạn kiểm ở TC-QRP-03.
  - Từ chối khi không có IP đã ký kiểm ở TC-QRP-12 (c1)–(c5).
  - IPv4 dạng ánh xạ kiểm ở TC-QRP-17 bước 9.
- **QRP-R11:**
  - Bản demo trước và sau bước phát hành kiểm ở TC-QRP-23 (c2) và TC-QRP-27 (e1). Mỗi ca có mong đợi riêng cho hai giai đoạn.
  - Bốn action đang bị chặn trên demo vẫn bị chặn, và bốn action đang mở (gồm cặp quên Store Key mở từ 16/12/2026) vẫn được chuyển tiếp, kiểm ở TC-QRP-27 (e2), (e3).
  - Preview không đặt `VITE_PUBLIC_APP_ORIGIN` kiểm ở TC-QRP-23 (c1).
  - Dòng hướng dẫn của màn ghép, câu phụ ở màn chào và thông báo mất phiên theo cờ kiểm ở TC-QRP-23 (a), (d); dòng hướng dẫn không bị cắt ở khung 375 × 812 kiểm ở TC-QRP-23 (e).
  - Luồng nhập Store Key giữ hành vi cũ khi tắt cờ, trước QRP-T16, kiểm ở TC-QRP-23 (f). Phanh khẩn cấp phía server kiểm ở TC-QRP-23 (b) và TC-QRP-12 (e); vế Store Key vẫn ghép được không có ca riêng: luồng này gọi Supabase Auth trực tiếp (`pairStore` của `authRepo.ts`), không qua Edge Function. Việc gỡ cờ ở QRP-T16 kiểm bằng toàn bộ kiểm cục bộ chạy lại trong QRP-T16 (DEC-QRP-17).
  - Domain chính sau phát hành kiểm ở TC-QRP-29. Ca này không kiểm giới hạn thử sai PIN, vì change đó làm sau change này (DEC-QRP-13).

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
| `PAIRING_IMAGE_READER_UNAVAILABLE` | TC-QRP-13 |
| `PAIRING_ALREADY_PAIRED` | TC-QRP-14 |
| `FORBIDDEN` | TC-QRP-15, TC-QRP-20 |
| `EMPLOYEE_SESSION_REQUIRED` | TC-QRP-15, TC-QRP-20 |
| `AUTH_REQUIRED` | TC-QRP-09, TC-QRP-15 |
| `PIN_CHANGE_REQUIRED` | TC-QRP-15 |
| `EMPLOYEE_ROLE_UNAVAILABLE` | TC-QRP-15 |
| `INITIAL_SEED_NOT_READY` | TC-QRP-15 |
| `WRITE_PROTOCOL_UNSUPPORTED` (mã có sẵn, nhánh đổi mã) | TC-QRP-12 |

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
