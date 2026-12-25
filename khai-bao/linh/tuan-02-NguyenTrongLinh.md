# Khai báo sử dụng AI — Nguyễn Trọng Linh — Tuần 02

Tuần 02: 12–18/10/2026. Bản khai bổ sung, soạn ngày 25/12/2026 từ lịch sử trao đổi với AI, hồ sơ trên nhánh `docs` và lịch sử commit.

Công cụ sử dụng: Codex.

### AI-T02-LINH-01 — Nghiệm thu phân quyền và PIN trên local

**Yêu cầu đã giao**

Linh giao chạy tiếp các ca đổi PIN còn lại, sau đó chạy bộ kiểm phân quyền đầy đủ trên cùng một bản mã nguồn, làm tuần tự và báo kết quả sau từng bước.

**AI đã làm**

Codex chạy TC-PIN-01 đến TC-PIN-09 với 41/41 ca SQL, 10/10 ca trình duyệt và 1.173 ca unit. Bộ kiểm phân quyền chạy qua 27 giai đoạn, gồm 60 ca với 726 biến thể, đạt trên Supabase local. Trong quá trình này, một bộ kết quả bị loại vì công cụ ghi nhầm danh mục trước bước chuẩn bị dữ liệu, và một lượt kiểm PIN bị bác vì cách kiểm rò rỉ PIN chưa chặt; Codex sửa công cụ kiểm rồi chạy lại trên bản mới. Kết quả là nghiệm thu kỹ thuật ở local, chưa phải nghiệm thu trên môi trường triển khai. [TC-PIN-01 đến 09](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/implementation-log/permission-pin-tc01-09-closeout-2026-10-12.md) · [Bộ kiểm phân quyền](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/implementation-log/permission-perm60-2026-10-12.md) · [Bản mã nguồn cuối](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/workflow/tasks/permission-close2-source31-2026-10-13.md)

### AI-T02-LINH-02 — Thiết kế sao lưu, khôi phục và đường chạy trên môi trường triển khai

**Yêu cầu đã giao**

Linh giao làm tiếp phần chuẩn bị phát hành theo từng bước. Khi phép thử sao lưu dừng, Linh chọn áp dụng phương án sao lưu được đề xuất, yêu cầu sửa đặc tả và công cụ rồi kiểm lại tuần tự, không đẩy mã lên GitHub.

**AI đã làm**

Codex khảo sát chỉ đọc cơ sở dữ liệu và thử khôi phục bản sao lưu ở local. Bản sao lưu cũ chỉ đạt 74/75 phép so nên không đủ điều kiện dùng. Thử nghiệm local cho thấy bộ đếm số thứ tự có thể tăng trong lúc sao lưu. Codex sửa đặc tả, công cụ và bộ kiểm theo phương án Linh chọn, sau đó viết thiết kế cho đường chạy trên môi trường triển khai. Phần sao lưu mới và chuyển đổi trên cơ sở dữ liệu thật chưa thực hiện. Ngày 14/10, dữ liệu kiểm thử tích lũy trong WSL và Docker do các lượt chạy của AI làm đầy ổ đĩa, nên các bước sau chuyển sang kiểm trên Windows. [Sao lưu, bản thứ hai](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/workflow/tasks/permission-backup-v2-2026-10-14.md) · [Đường chạy triển khai](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/workflow/tasks/permission-hosted-path-2026-10-14.md) · [Sự cố ổ đĩa](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/workflow/tasks/disk-incident-2026-10-14.md)

### AI-T02-LINH-03 — Rà điều kiện phát hành và kiểm chứng trên Windows

**Yêu cầu đã giao**

Linh yêu cầu khảo sát phần phân quyền đã đủ điều kiện đưa lên chưa, chọn kiểm trên Windows trước, giữ Tailwind 3 trong lúc chờ bản vá và duyệt sửa kiểm thử màn hình ngang, dọc. Linh yêu cầu mỗi lần thử kết nối cơ sở dữ liệu chỉ chạy một lượt, dừng khi có lỗi, và chỉ báo cáo phần đã hoàn thành cụ thể.

**AI đã làm**

Codex chạy lại trên Windows: 1.173 ca unit, 489 ca công cụ, kiểm kiểu và build đạt; smoke đạt 44 ca, bỏ qua 37 ca theo kích thước màn hình; bộ đo giao diện không có lỗi mới, còn 6 báo nhầm. Codex viết công cụ chạy kiểm thử trên Linux và chương trình thử kết nối Supabase chỉ đọc. Bản đầu của chương trình này lỗi do cách AI đặt quyền tệp và gọi PowerShell, bản thứ hai đạt 13/13 phép tự kiểm và lượt đọc Supabase đạt. Kết luận khi đó là chưa đủ điều kiện phát hành. Mã nguồn và hồ sơ được lưu thành hai commit minh chứng. [Kiểm trên Windows](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/implementation-log/permission-windows-verification-2026-10-15.md) · [Tổng hợp tiến độ](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/implementation-log/permission-weekly-progress-2026-10-16.md) · [Commit mã nguồn](https://github.com/nguyentronglinh045/pos-cafe/commit/43921c7ebd957bf926bb45411eed849874ade446) · [Commit hồ sơ](https://github.com/nguyentronglinh045/pos-cafe/commit/d62aa4b50a44fbbf69796d37d9f0dda62b3cd805)

### AI-T02-LINH-04 — Thiết lập CI/CD cho dự án

**Yêu cầu đã giao**

Linh giao dựng CI nhẹ tự chạy theo PR và lần đẩy mã, phần kiểm backend nặng chạy tay, bản Preview chạy tay và chờ duyệt, Production khóa. Linh giới hạn số lần sửa một lỗi lặp lại là hai lần và chọn giữ khóa phần chạy trên môi trường triển khai.

**AI đã làm**

Codex viết workflow CI, workflow Preview thủ công, bộ kiểm cho các workflow và tài liệu vận hành. PR #4 đạt 637 ca unit, 36 ca công cụ, 46 ca Node và 35 ca smoke. PR #5 thêm luồng Preview với 63 ca Node. Trên bản Preview, 3/3 ca giả lập đạt, gồm ca thanh toán đơn 35.000₫, khách đưa 50.000₫, tiền thừa 15.000₫. [PR #4](https://github.com/nguyentronglinh045/pos-cafe/pull/4) · [PR #5](https://github.com/nguyentronglinh045/pos-cafe/pull/5) · [Hồ sơ CI/CD](https://github.com/nguyentronglinh045/pos-cafe/blob/f39a575f26d273b45ee3329f2f7ca9cccf14115d/docs/workflow/tasks/project-ci-cd-completion-2026-10-18.md)
