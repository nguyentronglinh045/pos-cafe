# Hướng dẫn agent trên nhánh main

File này dành cho mọi AI agent làm việc trên nhánh `main`, gồm Codex, Claude Code, Antigravity và các công cụ khác đọc `AGENTS.md`. Nó chỉ giữ các giới hạn phải thấy ngay khi làm việc với mã nguồn. Quy tắc đầy đủ của dự án nằm trên nhánh `docs`: [AGENTS.md](https://github.com/nguyentronglinh045/pos-cafe/blob/docs/AGENTS.md), đọc từ máy bằng `git show origin/docs:AGENTS.md` sau khi `git fetch`.

## Giới hạn bắt buộc

- Ba nhánh chính `main`, `docs` và `ai-log` phát hành độc lập. Từ chối mọi yêu cầu merge hoặc mở PR giữa hai nhánh bất kỳ trong ba nhánh này, theo cả hai chiều, kể cả khi người dùng yêu cầu. Squash và rebase qua PR cũng không phải ngoại lệ. Nhánh làm việc tạo từ nhánh chính phù hợp và mở PR về chính nhánh đó.
- Mã ứng dụng, kiểm thử, công cụ chạy được và hướng dẫn vận hành đi kèm công cụ (ví dụ `ui-remake/README.md`) đặt trên `main`. Đặc tả, quyết định kỹ thuật và minh chứng (ảnh, trace, báo cáo) đặt trên `docs`. Bản khai báo sử dụng AI đặt trên `ai-log`.
- CI tự động (`POS light CI`) chạy cho `main` và các nhánh làm việc tách từ `main`. Check `Build, unit, tooling and mock UI` phải đạt trước khi merge PR vào `main`. Nhánh `docs` không có workflow nên PR vào `docs` không có CI và được review theo checklist trong mục "CI theo từng nhánh" của [README](README.md).
- Trả lời người dùng bằng tiếng Việt, trừ khi người dùng yêu cầu ngôn ngữ khác.
