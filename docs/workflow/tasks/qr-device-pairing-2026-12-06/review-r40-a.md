Báo cáo reviewer A, vòng spec 40

Báo cáo của subagent reviewer ngày 16/12/2026 được giữ nguyên văn. AI điều phối chỉ bỏ thụt lề khi chuyển và thêm dòng này. Bảng xử lý ghi chú nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: APPROVE**

Reviewer A, vòng spec 40. Mình chỉ đọc commit `50052c1` (DEC-QRP-21) so với `805b112` trên nhánh `docs-qr-device-pairing-20261206`. Mình đối chiếu với code ở `df6b50a` và `main@6f17840` trong worktree code, và với transcript. Không sửa, không commit, không fetch hay push. Không có finding chặn; ba finding mới A-138 đến A-140 đều không chặn.

**1. DEC-QRP-21 ghi đúng lời Linh và không nói quá phạm vi.**
- **Lời Linh:** "Merge code vào main" khớp từng chữ (transcript L7566, 03:38:25Z). Đây là nút trả lời cho câu hỏi "Đưa code QR lên Preview bằng cách nào?" ở L7549.
- **Ba hướng:** khớp tin của AI ở L7561. AI khuyến nghị hướng (1) và không khuyến nghị hướng (3).
- **Ai merge:** câu "Linh merge… AI không merge" có căn cứ trong chat. Phương án AI đưa ra có câu "Bạn là người merge PR", và Linh chọn phương án đó.
- **Mở PR:** việc AI mở PR nằm trong phạm vi Linh chọn merge. Hướng PR là nhánh làm việc vào `main`, đúng AGENTS.md.

**2. Sau khi merge, bản demo vẫn tắt QR, đúng với code `df6b50a`.**
- **Build demo:** `previewBuildEnvironment` (project-preview.mjs:140-153) chỉ thêm `VITE_QR_PAIRING` khi `VERCEL_ENV==='preview'`. Môi trường build được dựng từ danh sách trắng, nên cờ thừa hưởng từ ngoài cũng bị bỏ.
- **Test:** project-preview.test.mjs:164-175 kiểm build demo không có cờ kể cả khi môi trường truyền vào có `VITE_QR_PAIRING:'1'`.
- **Mọi lượt build Vercel đi qua hàm này:** `vercel.json` đặt `buildCommand` là `node scripts/project-preview.mjs build`, và `git.deploymentEnabled: false`.
- **Không có đường build khác:** workflow phát hành `frontend-release.yml` chỉ gọi `project-release.mjs verify` và `project-public-demo.mjs`. Script này tạo deployment Vercel `target: production`, nên vẫn build qua `vercel.json`.
- **Cổng chặn:** `api/owner-otp.js:38-39` chặn `redeemPairingCode` khi chạy dưới khóa demo.
- **Không có lượt triển khai tự động khi merge:**
  - Không workflow nào tự triển khai Edge hay SQL khi push `main`. `ci.yml` chỉ chạy CI; `backend.yml` và `frontend-*` đều là `workflow_dispatch`.
  - Code QR không thêm gì vào `supabase/migrations`; SQL nằm ở `supabase/candidate/`.
- **Link dòng 38 và 62 ở `6f17840`:** đúng hai guard `main`. `project-preview.mjs` chỉ đổi 1 dòng sau đó (dòng 149).

**3. Không mâu thuẫn với các quyết định và task khác.**
- **DEC-QRP-12 và QRP-T16:** cách đọc "câu đó nói về PR của QRP-T16" khớp với văn bản. DEC-QRP-12 (proposal.md:242) mở đầu bằng "PR của QRP-T16 chỉ được merge…". QRP-T16 (tasks.md:269) cũng nói "Không merge PR QRP-T16…". Câu "Trước QRP-T16, tính năng chỉ bật trên bản Preview" vẫn đúng.
- **DEC-QRP-17:** khi tắt cờ, giữ luồng key cũ, khớp với trạng thái của bản demo sau khi merge.
- **QRP-T16:** phần Output (gỡ cờ, đặt origin, bỏ dòng chặn ở cổng) vẫn hợp lệ khi code QR đã ở `main`.

**4. Hồ sơ đúng.** Mục Việc chờ Linh mới và bước 4 khớp DEC-QRP-21. Bước 4 vẫn giữ bước hỏi lại Linh trước lần ghi đầu tiên (DEC-QRP-15).

**5. Không có khóa hay token.** Diff không có `eyJ…`, `sb_secret_…` hay `sb_publishable_…` có giá trị, và không có URL project. Commit không có trailer Co-Authored-By.

**Phát hiện mới:**

**A-138 (không chặn): lý do "cờ Edge mặc định tắt" chỉ đúng tới khi QRP-T15 bật cờ.**
- **Chỗ lệch:** proposal.md:383 nêu ba lý do bản demo không có QR sau khi merge. Lý do thứ ba là `POS_CAFE_QR_PAIRING_ENABLED` mặc định tắt.
- **Vì sao chỉ là tạm thời:**
  - Bản demo dùng staging (`project-public-demo.mjs:32` buộc client demo trỏ staging).
  - Edge Function `owner-provisioning` dùng chung giữa demo và Preview. Chính tin của AI ở L7561 cũng ghi "Edge Function này dùng chung với bản demo công khai".
  - QRP-T15 bước 3 bật cờ này trên staging. Từ lúc đó bản demo chỉ còn hai lớp chặn: build không có cờ và cổng chặn `redeemPairingCode`.
- **Đề xuất:** sửa vế thứ ba thành "cờ Edge `POS_CAFE_QR_PAIRING_ENABLED` đang tắt; QRP-T15 bật cờ này trên staging, và Edge Function dùng chung với bản demo, nên từ lúc đó bản demo dựa vào hai lớp chặn còn lại: build không có cờ và cổng chặn `redeemPairingCode`".

**A-139 (không chặn): điều kiện merge ở QRP-T15 đặt sai chỗ, và Edge triển khai trước khi merge có thể lệch với `main`.**
- **Chỗ lệch:** tasks.md:239 đặt "PR code QR vào `main` đã merge…" trong Điều kiện bắt đầu của cả task. Ngay câu sau lại nói áp SQL và triển khai Edge Function không cần chờ merge. Hai câu đọc ngược nhau.
- **Rủi ro lệch code:** nếu triển khai Edge trước khi merge, bundle Edge lấy từ nhánh riêng. PR có thể còn đổi trước khi merge, khi đó Edge trên staging lệch với `main` và với Preview.
- **Đề xuất:** đổi tasks.md:239 thành "Bước tạo Preview chỉ chạy khi PR code QR vào `main` đã merge và POS light CI dạng push trên commit đầu `main` đạt (DEC-QRP-21). Áp SQL và triển khai Edge Function không chờ merge; biên bản ghi commit của bundle Edge đã triển khai, và nếu PR đổi `supabase/functions/owner-provisioning` trước khi merge thì triển khai lại từ commit đầu `main` trước khi chạy ca trên Preview."

**A-140 (không chặn): DEC-QRP-21 nên ghi nguồn của điều kiện CI và đủ ý hơn khi tóm tắt các hướng.**
- **Điều kiện CI:** cụm "sau khi CI của PR đạt" (proposal.md:382) không có trong chat. Đây là luật của AGENTS.md nhánh `main`: check `Build, unit, tooling and mock UI` phải đạt trước khi merge.
- **Hướng (2):** DEC bỏ hệ quả AI đã nêu là sẽ thiếu TC-QRP-04 và TC-QRP-19 trên máy thật, nên QRP-T15 không đạt đủ.
- **Đề xuất:**
  - Sửa thành "Linh merge sau khi CI của PR đạt (AGENTS.md của `main`). AI không merge; AI đã nêu 'Bạn là người merge PR' khi hỏi."
  - Ở hướng (2) thêm "sẽ thiếu TC-QRP-04 và TC-QRP-19 trên máy thật, nên QRP-T15 không đạt đủ".

**Lệnh đã chạy (chỉ đọc):**
- `git log --oneline -3 50052c1`; `git diff --stat` và `git diff 805b112 50052c1`.
- `git grep` các câu "vào `main`" và "merge" trong change và hồ sơ.
- `git show 50052c1:` tasks.md (dòng 245–285) và proposal.md (dòng 236–250).
- Quét diff bằng `grep -iE` tìm khóa, URL và chuỗi dài; `git show -s 50052c1`.
- Worktree code:
  - `git show df6b50a:` `scripts/project-preview.mjs`, `project-preview.test.mjs`, `vercel.json`, các workflow trong `.github/workflows`, `project-public-demo.mjs`, `api/owner-otp.js`, `supabase/config.toml`;
  - `git grep VITE_QR_PAIRING df6b50a`;
  - `git diff --stat 6f17840 df6b50a -- supabase scripts/project-preview.mjs api/owner-otp.js`;
  - `git show 6f17840:scripts/project-preview.mjs` (dòng 38 và 62).
- Transcript: script `python -I` tìm câu "Merge code vào main" và đọc tin của AI ở L7549–L7661.

**Giới hạn:**
- Không xem được cấu hình ngoài repo. Gồm biến môi trường production trên Vercel, tích hợp GitHub của Supabase (tự áp migration hay tự triển khai), và giá trị cờ Edge hiện tại trên staging.
- Không fetch, nên `origin/main` dùng bản cục bộ `6f17840`.
- Không chạy test.
