# 18 ca F04 / T11 để Linh duyệt

**Trạng thái toàn bộ: NOT_RUN.** Đây là kỳ vọng cho luồng mới. Khi triển khai, ghi file test, phiên bản, môi trường, vai trò, số đo và kết quả thật bên cạnh mỗi ca. Kết quả mock cũ chỉ mô tả baseline.

**Dữ liệu chung.** Mỗi biến thể bắt đầu từ fixture độc lập: quán A/B tách biệt, bàn B01 có trạng thái đã biết, cà phê 30.000 đồng + sữa 5.000 đồng mỗi ly, ghi chú “ít đá”, 2 ly = 70.000 đồng. Dùng phiên thử với quyền ghi trong ca. So chênh lệch từ số đếm trước ca; đối soát bằng ID đơn/khoản thu của giao dịch. Đếm riêng thao tác ghi, dữ liệu nghiệp vụ và yêu cầu in. Kiểm qua UI và backend ở ca có ghi hai tầng.

### TC-F04-01 — Đi thẳng vào chọn món

UI · F04-R1, F04-R2 · UC-F04-01

- **Thực hiện.** Đăng nhập lần lượt Chủ, Quản lý, Thu ngân theo mặc định. Mở Mang đi.
- **Mong đợi.** Thực đơn và giỏ rỗng hiện ngay. Không có danh sách mở, thẻ Đã thanh toán/Hôm nay, bước Tạo mới, lịch sử hay nút in.

### TC-F04-02 — Giỏ rỗng và món chưa hợp lệ

UI + hợp đồng · F04-R2, F04-R4 · UC-F04-01, UC-F04-02

- **Thực hiện.** Thử đi tiếp với 0 dòng, rồi thử món có nhóm bắt buộc nhưng chưa chọn. Kiểm giỏ rỗng tại ranh giới ghi.
- **Mong đợi.** UI chặn đi tiếp cho tới khi hợp lệ. Hợp đồng từ chối giỏ rỗng, 0 đơn/thu. Giữ phân biệt lỗi UI với mã kiểm nội dung INVALID_ORDER_ITEMS hoặc lỗi hình dạng INVALID_WRITE_REQUEST theo lớp kiểm.

### TC-F04-03 — Chọn, sửa và chuyển màn

UI + tích hợp · F04-R2, F04-R4 · UC-F04-01, UC-F04-02

- **Thực hiện.** Chọn 2 cà phê, mỗi ly thêm sữa, ghi “ít đá”. Bấm Thanh toán. Đọc số đếm và kiểm tra màn một máy khác cùng quán.
- **Mong đợi.** Tổng 70.000, số lượng 2, đúng tùy chọn/ghi chú. Chưa có đăng ký K, đơn, khoản thu, hóa đơn, phiếu bếp hoặc đơn mở mới.

### TC-F04-04 — Quay lại rồi đổi món

UI · F04-R2, F04-R3 · UC-F04-01

- **Thực hiện.** Tại màn thu tiền của giỏ 70.000 bấm Quay lại. Xem từng trường, sửa còn 1 ly, rồi bấm Thanh toán lần nữa.
- **Mong đợi.** Giữ đúng món/2 ly/thêm sữa/ít đá lúc quay lại. Tổng lần sau 35.000, không nhân đôi dòng và chưa có ghi.

### TC-F04-05 — Thoát hoặc F5 trước xác nhận

E2E · F04-R3 · UC-F04-01

- **Thực hiện.** Lặp riêng bốn tổ hợp: đang chọn món hoặc đang thu tiền, thoát hẳn hoặc F5. Vào lại Mang đi.
- **Mong đợi.** Cả bốn lần được giỏ rỗng. 0 đơn, 0 thu, 0 bill, 0 K. Thêm lần khóa POS/đổi người, đổi quán: không lộ giỏ của phiên trước.

### TC-F04-06 — Ranh giới tiền mặt

UI + tích hợp · F04-R4 · UC-F04-02

- **Thực hiện.** Dùng giỏ 70.000. Nhập 0 rồi 69.999. Kiểm cùng điều kiện ở lớp nghiệp vụ. Thử lại với 70.000.
- **Mong đợi.** Hai giá trị đầu chưa đủ, không cho thu; PAYMENT_AMOUNT_TOO_LOW nếu gửi nghiệp vụ, 0 ghi bán hàng. Với 70.000 được chốt một lần, tiền thừa 0.

### TC-F04-07 — Chốt toàn đơn và đối soát

E2E + backend · F04-R4, F04-R6 · UC-F04-02, UC-F04-03

- **Thực hiện.** Thu 100.000 cho giỏ 70.000, tắt in. Đối chiếu ID đơn và payment, các dòng, bàn B01, danh sách mở và lịch sử.
- **Mong đợi.** Một đơn paid/takeaway/bàn null, 1 khoản thu 70.000, nhận 100.000, thừa 30.000, snapshot khớp. Không mở in, không báo bàn trống, trạng thái B01 không đổi; không có đơn mở trung gian nhìn thấy.

### TC-F04-08 — In bill sau thành công

UI + tích hợp · F04-R4, F04-R6 · UC-F04-02, UC-F04-03

- **Thực hiện.** Bật in và thu đủ. Đối chiếu bill với giao dịch. Đóng/hủy hộp thoại in. Lặp với bộ in không sẵn sàng sau khi đã thu.
- **Mong đợi.** Chỉ kết quả thành công ban đầu được mở bill, đúng số bill/số tiền/món và nhãn mang đi. Hủy/lỗi in không đổi trạng thái, không thu lại. Trước thành công và khi bị từ chối không in.

### TC-F04-09 — Lịch sử chung và bộ lọc

E2E · F04-R6 · UC-F04-03

- **Thực hiện.** Chuẩn bị một đơn tại bàn B01 đã trả và hoàn thành một đơn mang đi cùng quán, cùng ngày, cả hai trên trang mặc định đầu tiên. Mở Lịch sử mặc định, lọc Mang đi + Đã thanh toán và xem chi tiết.
- **Mong đợi.** Mặc định có cả hai, đúng nhãn B01 và Mang đi. Lọc còn đúng đơn mang đi theo ID, món, tiền, thời điểm. Không giả định số thứ tự dòng bằng số bill.

### TC-F04-10 — Hai quyền hiệu lực và điều chỉnh cá nhân

UI + tích hợp quyền · F04-R1 · UC-F04-01, UC-F04-02

- **Thực hiện.** Chạy độc lập 4 tổ hợp tạo/thu: có–có, có–thiếu, thiếu–có, thiếu–thiếu. Thử phục vụ mặc định, phục vụ được cấp thu và thu ngân bị rút quyền tạo.
- **Mong đợi.** Chỉ tổ hợp đủ hai quyền vào, đi tiếp và chốt được. Phục vụ có đủ quyền làm được. Với ba tổ hợp thiếu quyền, kiểm cả điều hướng trực tiếp trong POS và lời gọi nghiệp vụ bằng phiên thử: từ chối, 0 đơn/thu.

### TC-F04-11 — Quyền thay đổi trong lúc làm

UI + tích hợp quyền · F04-R1, F04-R3, F04-R4 · UC-F04-01, UC-F04-02

- **Thực hiện.** Lần lượt rút quyền tạo hoặc thu sau khi vào chọn món và sau khi sang Thanh toán. Thử xác nhận với phiên đã mất quyền, rồi thử phiên hết hạn. Lặp với K đã đăng ký nhưng còn pending: rút từng quyền trước khi thực thi hoặc khôi phục. Lượt khác rút quyền sau khi K đã applied.
- **Mong đợi.** Chặn thao tác theo quyền mới, không để lại nháp cho người sau, không ghi hay in. Từ chối do mất quyền hoặc phiên theo mã FORBIDDEN / EMPLOYEE_SESSION_REQUIRED tương ứng. K pending bị chặn nếu thiếu một quyền, không phát sinh đơn/thu/in. K đã applied vẫn giữ nguyên kết quả gốc; đọc/phát lại K tuân quyền thao tác hiện hành của quán. Không tự in.

### TC-F04-12 — Giá và thực đơn đổi trong lúc khách trả

tích hợp + UI · F04-R4 · UC-F04-02

- **Thực hiện.** Sau khi hiển thị 70.000, đổi cà phê từ 30.000 sang 32.000. Lượt riêng: ngừng bán cà phê hoặc tùy chọn sữa trước xác nhận.
- **Mong đợi.** PRICE_CHANGED, MENU_ITEM_UNAVAILABLE hoặc OPTION_VALUE_UNAVAILABLE theo lượt. 0 đơn/thu/phiếu in. Sau khi người dùng xem lại giá mới và xác nhận giỏ hợp lệ, tổng mới 74.000 với 2 ly.

### TC-F04-13 — Ghi nguyên tử khi có lỗi

tích hợp backend · F04-R4 · UC-F04-02

- **Thực hiện.** Trên fixture cô lập, mô phỏng lỗi lúc ghi khoản thu sau khi bắt đầu xử lý món. Đọc lại đơn, dòng, tiền, lịch sử và trạng thái thao tác.
- **Mong đợi.** Giao dịch bán hàng không để sót đầu đơn, dòng món hay khoản thu; không có bill. Bản ghi kỹ thuật của thao tác nếu có được phân biệt với đơn kinh doanh.

### TC-F04-14 — Bấm đúp, phát lại và tranh chấp cùng K

UI + tích hợp backend · F04-R4, F04-R5 · UC-F04-02

- **Thực hiện.** Bấm xác nhận nhanh hai lần; thực thi đồng thời cùng K và nội dung. Phát lại sau thành công. Thử dùng K đó cho giỏ khác.
- **Mong đợi.** Cùng ý định chỉ có một đơn, một payment, tối đa một lần in ban đầu. Cùng K cho nội dung khác bị từ chối với IDEMPOTENCY_KEY_REUSED; kết quả gốc được giữ.

### TC-F04-15 — Mất phản hồi sau xác nhận và F5

E2E + tích hợp backend · F04-R5 · UC-F04-02

- **Thực hiện.** Tách ba lượt: chưa đăng ký được K, K đã đăng ký còn chờ, đã commit nhưng mất phản hồi. F5 sau gửi, mở tra cứu thao tác bằng phiên hợp lệ theo quy trình sẵn có.
- **Mong đợi.** Hiển thị kết quả chưa rõ khi chưa có bằng chứng. Không báo thành công/đã hủy chỉ vì mạng đứt. Với K đã có, tra và khôi phục theo trạng thái thực; tối đa 1 đơn/thu, không tự đăng ký lần hai hoặc tự in khi phát lại. Không tái dựng giỏ như một giao dịch mới. Đối chiếu thêm TC-F04-11 cho mất quyền giữa đăng ký và thực thi; không cho retry bằng quyền cũ.

### TC-F04-16 — Tách quyền xem, in lại và cô lập quán

UI + tích hợp quyền · F04-R1, F04-R6 · UC-F04-02, UC-F04-03

- **Thực hiện.** Thu bằng người có tạo + thu nhưng thiếu quyền lịch sử. Xem đơn bằng nhân viên quán A có quyền đọc nhưng thiếu quyền in lại; sau đó bằng người đủ quyền. Đối chiếu phạm vi của quán B.
- **Mong đợi.** Người thu hoàn tất được, quyền xem lịch sử vẫn độc lập. Người chỉ có quyền đọc xem được nhưng không in lại, người đủ quyền mới in lại được. Người quán B không đọc, in hay ghi giao dịch của A.

### TC-F04-17 — Hồi quy đơn cũ và tại bàn

E2E + backend · F04-R7 · UC-F04-01, UC-F04-02, UC-F04-03

- **Thực hiện.** Giữ 1 đơn mang đi mở từ trước và 1 đơn tại bàn B01. Tạo và bỏ một nháp mới, rồi tìm và thanh toán đơn cũ qua đường xử lý đơn đã lưu. Với B01, gửi món, trả theo món rồi trả hết. Lặp với nhân viên còn order.update và payment.take nhưng thiếu order.create: mở và thu đơn đã lưu theo quyền cũ, đồng thời không vào được luồng tạo mang đi mới.
- **Mong đợi.** Nháp mới độc lập. Đơn cũ giữ ID, tiền, quyền cũ và tất toán đúng một lần; đơn đã trả cũ vẫn tra được. Tại bàn vẫn gửi, tách, thu và cập nhật trạng thái bàn theo hợp đồng cũ.

### TC-F04-18 — Hoàn tất trên máy tính và điện thoại ngang

E2E + thiết bị thật · F04-R2, F04-R3, F04-R4, F04-R6, F04-R7 · UC-F04-01, UC-F04-02, UC-F04-03

- **Thực hiện.** Chạy chọn món → thu tiền → quay lại sửa → xác nhận → mở Lịch sử xem đúng giao dịch ở 1366×768, viewport 568×320 và điện thoại ngang thật. Ghi kích thước CSS, thiết bị và ảnh các thao tác chính.
- **Mong đợi.** Nhìn và chạm được món, tổng, Quay lại và xác nhận. Không có nút bị che hay phải xoay dọc; tiêu chí đề xuất duyệt là không cần cuộn ngang để thao tác chính, cho phép cuộn dọc. Ghi rõ phép kiểm mô phỏng và thiết bị thật riêng.
