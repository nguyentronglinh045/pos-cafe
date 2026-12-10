# Khai báo sử dụng AI — Trần Thị Lâm — Tuần 09

### AI-T09-LAM-01 — Chạy lại bộ smoke Owner Create 10/10, viết kiểm thử UI hết hạn OTP 5/5 trên 5 kích thước và lập hồ sơ LAM-RERUN-01

**Yêu cầu đã giao**

Lâm giao ChatGPT / AI agent chạy lại bộ kiểm thử E2E `smoke:owner-create` trên nhánh `lam-tuan-8` (commit `ac85c0c`) trong môi trường Linux đã có Chromium tương thích để bổ sung phần E2E bị thiếu trình duyệt ở tuần 8, đồng thời viết bài kiểm thử giao diện cho trạng thái OTP hết hạn trên cả 5 kích thước màn hình (1366×768, 1024×600, 844×390, 740×360, 390×844), chạy lại kiểm thử mô hình Vitest và `npm run build`. Lâm yêu cầu lưu đủ tệp trace, ảnh chụp, `metadata.txt` và báo cáo Word có mục khai báo hỗ trợ AI, đồng thời ghi chú rõ bài kiểm UI hết hạn OTP dùng đồng hồ ảo chứ chưa thay thế việc chờ 10 phút thực tế hay chạm tay trên thiết bị vật lý.

**AI đã làm**

AI agent cấu hình Chromium 148.0.7778.0 chạy đạt 10/10 ca `smoke:owner-create` gốc trong 40,8 giây (sinh 10 tệp `trace.zip`), viết và chạy `owner-create-otp-expiry-rerun.spec.ts` đạt 5/5 ca trong 9,9 giây (sinh 5 ảnh PNG, xác nhận cảnh báo hết hạn, mở khóa nút Gửi lại và chiều cao nút 44px), chạy đạt 38/38 test mô hình Vitest (`TC-OWNER-19`, `TC-OWNER-31`, `TC-OWNER-32`) cùng `npm run build`, rồi xuất `metadata.txt` và `bao-cao-chay-lai-lam-tuan8.docx` (bản 41.838 byte có khai báo hỗ trợ AI). [PR #74](https://github.com/nguyentronglinh045/pos-cafe/pull/74) · [Metadata đợt chạy lại](https://github.com/nguyentronglinh045/pos-cafe/blob/199d1f5fd7a422b37ab54c1616c690a943cb2820/lamtuan9/ho-so-chay-lai-lam-owner-create-2026-12-01/metadata.txt)

### AI-T09-LAM-02 — Kiểm tra đóng gói minh chứng tuần 9, rà soát độc lập, mở và chuẩn hóa PR #74 về nhánh docs

**Yêu cầu đã giao**

Lâm giao Codex kiểm tra gói minh chứng chạy lại Owner Create tuần 9, tạo nhánh làm việc từ `docs`, hỏi xác nhận trước khi push chỉ với tác giả `TranThiLam24tx` và mở PR #74 về nhánh `docs` (giữ tệp `.spec.ts` làm phụ lục tái hiện trên `docs`, không trộn sang `main`). Sau khi có nhận xét review PR #74, Lâm chốt bỏ bản Word 35.381 byte bị thiếu đoạn khai báo AI, chỉ giữ bản chính thức 41.838 byte có khai báo hỗ trợ AI và đổi tên thư mục `Lamtuan9/` thành chữ thường `lamtuan9/`.

**AI đã làm**

Codex đối chiếu mã băm SHA-256 và xác nhận toàn bộ 10 tệp trace chỉ gọi `127.0.0.1`, chạy rà soát độc lập (`review_lam_week09`), lập biên bản bàn giao và biên bản rà soát, mở PR #74 bằng tài khoản `TranThiLam24tx`, sau đó loại bỏ bản Word trùng thiếu khai báo AI, chuẩn hóa gói 19 tệp trong `lamtuan9/` và cập nhật chỉ mục qua các commit từ `735b290` đến `08e6710` (hợp nhất tại `199d1f5`). [PR #74](https://github.com/nguyentronglinh045/pos-cafe/pull/74) · [Biên bản bàn giao tuần 9](https://github.com/nguyentronglinh045/pos-cafe/blob/199d1f5fd7a422b37ab54c1616c690a943cb2820/docs/workflow/tasks/lam-owner-create-week09-2026-12-05.md)
