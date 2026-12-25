# Khai báo sử dụng AI — Nguyễn Trọng Linh — Tuần 01

Tuần 01: 05–11/10/2026. Bản khai bổ sung, soạn ngày 25/12/2026 từ lịch sử trao đổi với AI, hồ sơ trên nhánh `docs` và lịch sử commit.

Công cụ sử dụng: Codex.

### AI-T01-LINH-01 — Rà điều kiện đóng phần phân quyền và khảo sát kênh phát hành

**Yêu cầu đã giao**

Linh giao Codex đọc lại hai cuộc trao đổi cũ về phân quyền, xác định việc còn lại để đóng phần này trước khi chia việc nhóm và ghi vấn đề kỹ thuật vào nhánh `docs`. Linh yêu cầu làm từng phạm vi nhỏ, có tác tử con kiểm lại. Linh đồng ý phương án kiểm quyền dựa trên cơ chế Supabase cung cấp, giao khảo sát kết nối cơ sở dữ liệu và yêu cầu thu hồi token có quyền quá rộng.

**AI đã làm**

Codex lập danh sách điều kiện đóng việc, khảo sát chỉ đọc quyền và kênh triển khai của Supabase, Edge, Storage và Vercel. Kết quả cho thấy bản Production khi đó ở commit cũ, chưa có Edge Function và chưa có sao lưu tự động. Codex sửa bộ chặn phát hành theo cơ chế quyền của nhà cung cấp; kiểm trên máy đạt 77/77 ca công cụ và 7/7 kịch bản chạy thật ở local. Tuần này không triển khai và không thay đổi cơ sở dữ liệu thật. [Rà điều kiện đóng](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/workflow/tasks/permission-closeout-review-2026-10-05.md) · [Bộ chặn phát hành](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/implementation-log/permission-provider-capability-guard-2026-10-06.md) · [Khảo sát Vercel](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/implementation-log/vercel-binding-inventory-2026-10-07.md)

### AI-T01-LINH-02 — Sửa lỗi ảnh món ở bản giả lập, soạn runbook và kiểm phân quyền trên local

**Yêu cầu đã giao**

Linh yêu cầu chạy kiểm thử tự động và kiểm thử giao diện, chọn mô hình cho tác tử con theo độ khó của việc, ưu tiên kết quả đúng. Khi hai ca smoke cùng lỗi, Linh chọn sửa lỗi ở bản giả lập rồi kiểm lại. Linh cho phép khôi phục dữ liệu thử để chạy tiếp.

**AI đã làm**

Codex tìm ra nguyên nhân thu ngân không mở được màn gọi món: hàm lấy ảnh của bản giả lập đòi quyền quản lý thực đơn. Codex sửa hàm này và thêm ca hồi quy, trước sửa thất bại, sau sửa đạt 9/9. Các lượt kiểm sau đó đạt 1.140 ca unit, 70 ca công cụ, build và 35 ca smoke; 31 ca smoke bỏ qua theo kích thước màn hình. Bộ đo giao diện vẫn báo 33 lỗi ngoài mốc so sánh, chuyển sang mục AI-T01-LINH-04. Codex soạn runbook phát hành ở mức nháp, chạy các bộ kiểm cô lập trên Supabase local và ca Realtime hai trình duyệt TC-PERM-55 qua 10 chu kỳ cấp và thu quyền. Lượt tín hiệu đầu tiên của ca này thất bại và chưa xác định được nguyên nhân; các lượt sau đạt. [Kiểm local và lỗi ảnh](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/implementation-log/permission-runbook-readiness-2026-10-08.md) · [Bộ kiểm cô lập](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/implementation-log/permission-isolated-gates-2026-10-08.md) · [Realtime](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/implementation-log/permission-realtime-execution-2026-10-08.md) · [Runbook nháp](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/runbooks/permission-release-runbook-2026-10-08.md)

### AI-T01-LINH-03 — Kiểm thử bắt buộc đổi PIN lần đầu, TC-PIN-10 đến TC-PIN-19

**Yêu cầu đã giao**

Linh giao làm từng phần nhỏ, tuần tự, báo xong ca này mới sang ca tiếp theo. Linh chốt cách phản hồi khi gọi ẩn danh, cho sửa hai câu thông báo lỗi và giao làm công cụ khôi phục PIN riêng cho người vận hành, không mở trong màn hình POS.

**AI đã làm**

Codex đối chiếu 19 ca TC-PIN với bộ kiểm hiện có và chỉ ra các biến thể chưa được phủ. Codex viết thêm bộ kiểm cho các tình huống mất phản hồi khi hoàn tất đổi PIN, hai thiết bị cùng đổi và phiên hết hạn trong lúc chờ khóa, rồi kiểm lần lượt TC-PIN-10 đến TC-PIN-19 trên Supabase local cô lập. Ví dụ TC-PIN-10 và TC-PIN-11 đạt 9/9 mỗi ca, TC-PIN-12 và TC-PIN-13 đạt 4/4 mỗi ca. Codex sửa hai câu thông báo, làm công cụ khôi phục PIN và viết hướng dẫn vận hành. TC-PIN-01 đến TC-PIN-09 chuyển sang tuần 02. Một lượt chạy toàn bộ tệp kiểm trình duyệt dừng giữa chừng vì TC-PIN-13 hết thời gian chờ; chạy riêng ca này thì đạt. Các kết quả chỉ có giá trị trên môi trường local. [Đối chiếu 19 ca](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/implementation-log/permission-pin-gate-inventory-2026-10-08.md) · [Mất phản hồi](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/implementation-log/permission-pin-ack-loss-2026-10-09.md) · [TC-PIN-10](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/implementation-log/permission-pin-tc10-closeout-2026-10-11.md) · [TC-PIN-18](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/implementation-log/permission-pin-tc18-closeout-2026-10-11.md) · [Công cụ khôi phục PIN](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/runbooks/owner-pin-recovery-operator-2026-10-11.md)

### AI-T01-LINH-04 — Sửa giao diện thanh toán, 11 cảnh báo giao diện và lỗi xóa món, xóa bàn

**Yêu cầu đã giao**

Linh cho sửa lỗi giao diện ở màn thanh toán và kiểm lại danh sách nhân viên trên điện thoại. Sau khi xem danh sách, Linh chọn sửa cả 11 cảnh báo trước khi phát hành và chọn sửa bộ đo cho các trường hợp báo nhầm. Linh yêu cầu làm tuần tự, báo từng mục.

**AI đã làm**

Codex xác định lỗi ở danh sách nhân viên là báo nhầm, sửa bố cục thanh toán trên màn hình thấp và tên đọc của ô chọn. Codex sửa vùng bấm, cỡ chữ và độ tương phản cho 11 nhóm cảnh báo; bộ đo không còn báo các nhóm này và 6/6 ca trên Chromium đạt. Codex sửa bộ đo, sau đó lượt đo còn 22 mục đều thuộc mốc so sánh cũ và không có lỗi mới. Codex cũng sửa lỗi ứng dụng gửi thừa mã nhân viên xóa khiến máy chủ từ chối thao tác xóa món và xóa bàn; sau sửa, hai ca liên quan, 1.160 ca unit và build đạt. [Giao diện thanh toán](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/implementation-log/permission-ui-closeout-2026-10-09.md) · [11 cảnh báo](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/implementation-log/permission-ui-warning-closeout-2026-10-09.md) · [Bộ đo](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/implementation-log/permission-ui-detector-closeout-2026-10-10.md) · [Xóa món, xóa bàn](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/implementation-log/permission-tombstone-actor-closeout-2026-10-10.md)
