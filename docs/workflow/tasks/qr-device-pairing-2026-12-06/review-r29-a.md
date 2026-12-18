Báo cáo reviewer A, vòng spec 29

Lưu nguyên văn báo cáo của subagent reviewer ngày 14/12/2026. AI điều phối chỉ thêm dòng này. Bảng xử lý finding nằm ở [hồ sơ task](../qr-device-pairing-2026-12-06.md#xử-lý-review).

**Kết luận: APPROVE**

Cả bốn finding vòng 28 đều đã đóng: A-93 và A-94 (chặn), A-95 và A-96 (không chặn). Hai điểm mới, dòng trạng thái "code cục bộ bắt đầu" và mục PostgreSQL trong Việc chờ Linh, đều khớp transcript phiên chính và trạng thái git. Vòng này có hai ghi chú không chặn mới, A-97 và A-98.

**Kiểm manifest**
- Lúc bắt đầu, 09:36:07 ngày 14/12/2026: file manifest `qrp-candidate-r29.sha256` có SHA bắt đầu bằng `b2a8e8b5dd86a990`. Cả 64/64 file OK. HEAD là `438099c`. Bản làm việc trùng từng byte với snapshot `qrp-r29`.
- Lúc kết thúc, 09:39:48 ngày 14/12/2026: SHA manifest vẫn bắt đầu bằng `b2a8e8b5dd86a990`, 64/64 OK, HEAD vẫn `438099c`. `git status` chỉ có sáu file sửa và `review-r28-a.md` mới, đúng như điều phối nêu.

So với `qrp-r28`, các file thay đổi là `docs/roadmap.md`, `docs/workflow/tasks/README.md`, hồ sơ, proposal.md và tasks.md. Có thêm `review-r28-a.md`. Riêng `design.md` không đổi.

## Kiểm bốn finding vòng 28

**A-93 (chặn): đã đóng.** Bước hỏi lại Linh nay có ở đủ các chỗ tôi đề xuất:
- tasks.md:236, trong "Điều kiện bắt đầu" của QRP-T15: "AI hỏi lại Linh và được Linh đồng ý trước bước ghi đầu tiên lên staging (DEC-QRP-15)".
- tasks.md:5: có thêm vế "và sau khi AI hỏi lại Linh và được Linh đồng ý…".
- Mục phạm vi của hồ sơ (hồ sơ:107, ở vòng 28 là dòng 106).
- Bước tiếp theo mục 4 (hồ sơ:128).

Dòng "Phạm vi và quyền" của QRP-T15 vẫn chỉ ghi "chạy sau khi vòng code QRP-T14 đạt". Dòng này không mâu thuẫn với điều kiện bắt đầu, vì nó nêu một điều kiện cần chứ không nói là đủ. Đề xuất vòng 28 cũng chỉ yêu cầu sửa điều kiện bắt đầu. Như vậy tasks và DEC-QRP-15 không còn ghi khác nhau về điều kiện bắt đầu của QRP-T15.

**A-94 (chặn): đã đóng.** Hồ sơ:61 nay ghi: "Bộ spec đã được Linh duyệt ngày 14/12/2026 (DEC-QRP-15). Code cục bộ bắt đầu cùng ngày ở một phiên Claude Code riêng, chưa có kết quả; chưa phát hành." Chữ "bản nháp" không còn. Câu này khớp proposal:3 và DEC-QRP-15. Phần "code cục bộ bắt đầu" được kiểm ở mục điểm mới 1 bên dưới.

**A-95 (không chặn): đã đóng.** Proposal:308 nay ghi "với 22 file đã đổi; trong đó spec trích `ci/release-policy.json`, `StoreKeyRotationPanel.tsx` và `OwnerCreateRequestScreen.tsx`, ngoài ra `AGENTS.md` cũng đổi." Tôi kiểm lại bằng git cục bộ, không fetch:
- `origin/main` là `6f17840`.
- `git diff --name-only 29852a5 origin/main` cho đúng 22 file.
- Đối chiếu 22 file đó với bảy artifact, spec chỉ trích đúng ba file đã nêu.
- `README.md` gốc có đổi trên main, nhưng spec chỉ trích `tests/contracts/README.md` (tasks.md:78), và file này không nằm trong 22 file.

Câu mới đúng và không còn đọc như danh sách đầy đủ.

**A-96 (không chặn): đã đóng.** DEC-QRP-15 (proposal:306) và hồ sơ:105 nay ghi phần sửa gồm: dòng trạng thái, câu ghi người chấp nhận, DEC-QRP-15, quy tắc đối chiếu lại mã và bước hỏi lại Linh trước khi ghi lên staging; không đổi yêu cầu, thiết kế hay ca kiểm. Tôi đối chiếu với `git diff HEAD` của bảy artifact:
- Dòng trạng thái: proposal:3, tasks.md:3, tasks.md:10 và tasks.md:16. Các câu ở proposal:312 và 318, cùng dòng giao QRP-T01 ở tasks.md:40, chỉ ghi lại việc duyệt đã xảy ra, nên xếp vào nhóm này là hợp lý.
- Câu ghi người chấp nhận: design.md:389 và proposal:227 (DEC-QRP-12).
- Quy tắc đối chiếu lại mã: tasks.md:17 và proposal:308.
- Bước hỏi lại: tasks.md:5 và tasks.md:236.
- Thêm mới DEC-QRP-15.

Không có thay đổi nào nằm ngoài các nhóm trên. Không có yêu cầu SHALL/MUST, ca kiểm hay thiết kế kỹ thuật nào bị đổi.

## Hai điểm mới

**1. Dòng trạng thái "code cục bộ bắt đầu cùng ngày" và "đang code": đúng.**
- Transcript phiên chính: lúc 02:26 UTC ngày 14/12, AI đề xuất phiên riêng "Code ghép điện thoại bằng mã QR (QRP-T01–T14)". Kết quả công cụ ghi "The user chose "New session"". Phiên code khởi động lúc 02:32 UTC (09:32 giờ VN). Lúc 02:34 UTC phiên code gửi câu hỏi PostgreSQL và báo đang làm tiếp các task không cần database.
- Git cục bộ (chỉ đọc): đã có nhánh `feat/qr-device-pairing-20261214` trong worktree riêng, với commit `2a0b314` lúc 09:37:48 ngày 14/12/2026, "feat(qr): script spike magic link cho QRP-T01".
- Các dòng trạng thái ở hồ sơ:61, tasks.md:3, roadmap:39 và chỉ mục README:3 vì vậy đúng sự thật. Chúng không phóng đại: tasks.md vẫn ghi các task khác "chưa xong", hồ sơ ghi "chưa có kết quả; chưa phát hành".
- Thông tin thêm, không phải finding: commit `2a0b314` có sau lúc tạo candidate (09:35:53). Khi ghi kết quả vòng 29 hoặc commit, nên đối chiếu lại câu "chưa có kết quả" với trạng thái phiên code lúc đó.
- Hồ sơ không ghi "Linh chọn phiên riêng". Đó là lựa chọn của Linh trên thẻ, không phải phạm vi mới. Không ghi cũng không sai.

**2. Mục PostgreSQL trong Việc chờ Linh (hồ sơ:120): đúng.**
- Nội dung khớp tin của phiên code (transcript, 02:34 UTC): máy chưa có PostgreSQL, Docker hay WSL, và Smart App Control đang bật.
- Câu "theo QRP-T03, chờ Linh cho phép trước khi cài" đúng với tasks.md:80. Dòng đó yêu cầu báo những gì cần cài, nơi cài, ổ đĩa và dung lượng, rồi chờ Linh cho phép. Tin của phiên code đã nêu đủ các ý đó cho phương án (a) và (b).
- Mục này không ghi lựa chọn nào, nên không vượt quá việc Linh chưa trả lời. Transcript tới lúc kiểm chưa có câu trả lời của Linh.

**Ghi chú cho lúc Linh trả lời (không phải finding).** Nếu Linh chọn (a) PGlite, môi trường sẽ khác điều QRP-T03 ghi ("database cô lập theo `tests/contracts/README.md`: API và DSN loopback"). Ba ca TC-QRP-07 (b) và TC-QRP-09 (f1), (f2) sẽ chưa chạy được. QRP-T15 lấy input là "QRP-T03… đã đạt cục bộ", nên QRP-T03 chưa thể tính là đạt cho tới khi ba ca này chạy trên PostgreSQL thật. Điều này khớp câu AI đã nói với Linh trong chat. Khi ghi lựa chọn của Linh vào hồ sơ, nên ghi cả hệ quả này.

## Kiểm khác
- Tìm "chưa code", "chờ duyệt", "chờ Linh duyệt", "bản nháp" và "chưa làm" trong bảy artifact, roadmap, chỉ mục và hồ sơ. Không còn dòng trạng thái hiện hành nào ghi spec chờ duyệt hay chưa code. Các chỗ còn lại là bảng lịch sử (hồ sơ:526, 547), câu "chưa có kết quả" của lượt ghép, hoặc trạng thái của change giới hạn PIN. Riêng proposal:3 xem A-98.
- Hồ sơ:106 ghi kết quả vòng 28 (`CHANGES_REQUESTED`, A-93 và A-94 chặn, A-95 và A-96 ghi chú). Dòng danh sách báo cáo vòng 28 ghi "sáu mươi ba file". Bảng "Finding vòng 28" (hồ sơ:555) nêu đúng nội dung và cách xử lý từng mục. Cả ba chỗ đều đúng.
- `review-r28-a.md` đúng nguyên văn: so với báo cáo trích từ transcript của tôi, chỉ khác dòng ghi chú điều phối ở dòng 3–4 và ký tự xuống dòng cuối file. File trong repo trùng với snapshot.
- `openspec validate add-qr-device-pairing --strict`: "Change 'add-qr-device-pairing' is valid". Câu "đạt… tới vòng 29" ở hồ sơ:62 vì vậy đúng.
- `trace_check.py` chạy từ scratchpad: OK.

## Finding mới

**A-97 (không chặn): một cụm từ lặp ở mục phạm vi của hồ sơ.**
- **Vị trí:** hồ sơ:107, "trước bước ghi đầu tiên lên staging, AI hỏi lại Linh và được Linh đồng ý trước bước ghi đầu tiên lên staging (DEC-QRP-15)".
- **Vấn đề:** cụm "trước bước ghi đầu tiên lên staging" xuất hiện hai lần trong cùng một vế. Nghĩa vẫn đúng.
- **Sửa đề xuất:** "trước bước ghi đầu tiên lên staging, AI hỏi lại Linh và phải được Linh đồng ý (DEC-QRP-15)."

**A-98 (không chặn): dòng trạng thái của proposal chưa theo kịp các chỗ khác.**
- **Vị trí:** proposal:3, "Trạng thái ngày 14/12/2026: **đặc tả đã duyệt, chưa triển khai**".
- **Vấn đề:** vòng này đổi trạng thái ở hồ sơ, tasks.md, roadmap và chỉ mục thành "code cục bộ bắt đầu cùng ngày" hoặc "đang code", nhưng không đổi proposal:3. Trong bộ tài liệu này, "triển khai" vừa dùng theo nghĩa hiện thực (proposal:312 cũ ghi "giao triển khai"), vừa theo nghĩa đưa lên môi trường (tasks.md:5 ghi "triển khai Edge Function"). Hiểu theo nghĩa nào thì "chưa triển khai" cũng chưa sai, vì chưa có gì xong hay được đưa lên. Nhưng đọc cạnh tasks.md:3, câu này dễ hiểu thành chưa bắt đầu code.
- **Sửa đề xuất:** "đặc tả đã duyệt; code cục bộ bắt đầu cùng ngày, chưa phát hành". Một cách khác là giữ nguyên, và lần sau khi đổi trạng thái thì đổi đồng thời cả năm chỗ.

Báo cáo không chứa Store Key, token, mã ghép hay PIN thật.
