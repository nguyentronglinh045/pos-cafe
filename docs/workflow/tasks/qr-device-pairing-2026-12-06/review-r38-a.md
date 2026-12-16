Báo cáo reviewer A, vòng spec 38

Báo cáo của subagent reviewer ngày 15/12/2026 được giữ nguyên văn. AI điều phối chỉ bỏ thụt lề khi chuyển và thêm dòng này. Bảng xử lý ghi chú nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: APPROVE**

Reviewer A, vòng spec 38. Mình chỉ đọc commit `acc3302` so với `e26ec7b` trên nhánh `docs-qr-device-pairing-20261206`. Không sửa, không commit, không fetch hay push.

**Tám finding vòng 37 đều đã đóng:**
- **A-124:** đóng.
  - testplan.md:563 có ghi chú lượt chạy ngày 15/12/2026 trong phần tiền điều kiện.
  - Mục truy vấn quyền (:584) có ghi chú "AI chạy qua Claude in Chrome theo DEC-QRP-20".
  - tasks.md:41 có câu "AI gõ lệnh và đọc trực tiếp báo cáo cục bộ; script không in token nên không cần che. Khóa vẫn chỉ do Linh nhập."
  - Phần Hệ quả của DEC-QRP-20 đã có TC-QRP-25.
- **A-125:** đóng.
  - Ca (c) ghi chuỗi 0 và 1 cấp được phiên, chuỗi 2 bắt đầu muộn nhất thì lỗi, và ghi rõ chưa xác định nguyên nhân.
  - Mục đối chiếu chỉ dùng (b) làm bằng chứng token bị thay, còn (c) chỉ cho thấy các lượt chồng nhau có thể làm một lượt lỗi.
- **A-126:** đóng. Bản ghi có "18 trong 38 dòng", giờ từ 22:37:19 đến 22:37:22, hai dòng WARNING, và ghi không đọc được dòng của bước (a). Các số này khớp transcript L5685.
- **A-127:** đóng.
  - 15:17:23Z khớp tên file và ps1 dòng 11.
  - `runSpike` lúc 15:30:55Z, trước tin "Đã dán khóa" lúc 15:31:01Z.
  - Ghi chú banner của tab cũ khớp: tab SQL Editor (id 1543001899) có trước tab trang trạng thái (id 1543001902).
  - Số lượt ghi đúng 9 `verifyOtp` và 3 lượt làm mới.
- **A-128:** đóng. "Minimum interval per user 60 giây" đã có trong biên bản, kèm quan sát ở (b) và (c). `doc-tu-dashboard.md:26` cũng đã có dòng này.
- **A-129:** đóng. Design đã sửa đúng các chỗ: :89, :144 (`type: "magiclink"`), :166, :191 (giữ `{8,512}`), tiêu đề :369, ":374 chưa kiểm" chỉ còn cho phần suy luận, bỏ câu :378.
- **A-130:** đóng. Hồ sơ đã sửa đủ bốn dòng: :57, :116, bước 1a và bước 3.
- **A-131:** đóng.
  - Lời trích đã giữ " ?".
  - Trình tự tách theo giờ: Linh hỏi lúc 14:10Z, AI đọc Dashboard 14:25–14:27Z, Linh trả lời "Đồng ý" lúc 15:16Z. Các mốc khớp transcript L4758, L4903–L5178 và L5299.
  - Đã thêm việc đọc log Auth và lý do bỏ bước hộp thư.
  - Việc dọn "Untitled query" đã vào mục Việc chờ Linh.

**`review-r37-a.md`:** mình so phần thân với tham số SubagentHandback vòng 37 lấy từ transcript của mình. Sau khi thay đường dẫn thư mục nháp bằng `<scratchpad>`, hai bản trùng khớp từng ký tự (`equal: True`, không có dòng diff). Phần đầu chỉ có tiêu đề và dòng giải thích. Neo `#xử-lý-review` khớp với tiêu đề `## Xử lý review` ở hồ sơ dòng 146.

**Khóa và bí mật:**
- Diff không có `eyJ…`, `sb_secret_…` hay `sb_publishable_…` có giá trị, không có URL `supabase.co`, UUID hay chuỗi dài từ 40 ký tự.
- Đoạn `ineckiash` trong mẫu grep của báo cáo vòng 37 là một phần project ref. Project ref này đã có sẵn trong nhiều file docs trước commit này, ví dụ `docs/architecture-diagrams.md` và `docs/critical-flows.md`, nên commit không làm lộ thêm.
- Commit không có trailer Co-Authored-By.

**Phát hiện mới:**

**A-132 (không chặn): lý do thử lại ở design bước 7 vẫn dựa vào cách hiểu cũ về ca (c).**
- **Chỗ lệch:** design.md:144 vẫn ghi "Lý do thử lại: token của lần trước có thể đã bị lượt của máy khác thay (TC-QRP-25 (b), (c))". Biên bản giờ ghi nguyên nhân lỗi ở (c) chưa xác định.
- **Đề xuất:** sửa thành "Lý do thử lại: token chưa dùng có thể bị lượt `generateLink` sau thay (TC-QRP-25 (b)), và các lượt chạy chồng nhau có thể làm một lượt lỗi (TC-QRP-25 (c))."

**A-133 (không chặn): câu Hệ quả còn gọi theo tên mục cũ.**
- **Chỗ lệch:** proposal.md, phần Hệ quả của DEC-QRP-20, vẫn ghi "thay bằng cách chia việc trên", trong khi mục phía trên đã đổi tên thành "Trình tự".
- **Đề xuất:** sửa thành "thay bằng trình tự trên".

**Lệnh đã chạy (chỉ đọc):**
- `git log --oneline -3 acc3302`.
- `git diff --stat` và `git diff --word-diff=plain e26ec7b acc3302`.
- `git show acc3302:<file>`: design, proposal, testplan, hồ sơ, `review-r37-a.md`, `review-r36-a.md`.
- `git grep "^## Xử lý review"`.
- `git grep -c ineckiash` trên `e26ec7b` và `acc3302`.
- `git diff e26ec7b acc3302 | grep -iE` với mẫu khóa, URL, UUID và chuỗi dài.
- `git show -s acc3302`.
- `cat` file `doc-tu-dashboard.md`.
- Script `python -I` so phần thân `review-r37-a.md` với tham số SubagentHandback trong transcript của mình. Bản lưu tạm ở `<scratchpad>/review/r38-*`.

**Giới hạn:**
- Không chạy `openspec validate` trên `acc3302`. Dòng hồ sơ ghi vòng 37 đạt validate là AI điều phối tự báo.
- Không truy cập staging.
- Mốc giờ chỉ đối chiếu qua transcript và metadata file.
