# Khai báo sử dụng AI — Võ Văn Ngọc — Tuần 03

### AI-T03-NGOC-01 — Hoàn thiện giao diện B01 Sơ đồ bàn, tích hợp B02 Gọi món, soạn đặc tả OpenSpec và chạy 12 cổng kiểm chứng

**Yêu cầu đã giao**

Ngọc giao trợ lý AI hoàn thiện giao diện màn Sơ đồ bàn (`B01`) và tích hợp màn Gọi món (`B02`) theo thiết kế Stitch cùng hợp đồng tham chiếu chuẩn hóa đã duyệt (dùng chung `Palette A v1` và phông `Be Vietnam Pro` cục bộ kèm giấy phép OFL), đồng thời soạn các bộ đặc tả OpenSpec `remake-b01`, `remake-b02` và `week03-b01-b02`. Ngọc yêu cầu giữ nguyên màn Thanh toán (`B03`) theo nhánh `main`, tách riêng nhánh mã nguồn với nhánh tài liệu, bảo đảm dải chọn lầu ở `B01` hỗ trợ 1, 2, 5, 6 khu vực với nút chạm từ 44px trở lên, bảo toàn luồng nghiệp vụ gọi món/phân quyền ở `B02`, ghi trung thực cổng kiểm thủ công trên máy vật lý là `NOT_RUN` khi chụp tự nhiên bị quá thời gian chờ và phân loại rõ các phát hiện `ui-audit` ngoài phạm vi B01/B02.

**AI đã làm**

Trợ lý AI cập nhật cụm giao diện `B01` và `B02` (`ScaledFloorStage.tsx`, `OrderDrawer.tsx`, `OrderMenuPane.tsx`, `OrderCartPane.tsx`, `ModifierPickerPopup.tsx`, `DiscardDraftDialog.tsx`, `PortalDrawer.tsx`), tích hợp phông `Be Vietnam Pro` kèm `OFL.txt` và bộ kiểm thử Playwright cho `B01`, `B02`, tích hợp và theme dùng chung trên nhánh mã nguồn (`bbd5be7`); đồng thời soạn các bộ đặc tả OpenSpec `remake-b01`, `remake-b02`, `week03-b01-b02` và lưu bằng chứng 12 cổng kiểm chứng (642 unit test PASS, 149 browser test PASS, 35 smoke test PASS, 216 tổ hợp 27 viewport × 8 fixture ở B01, báo cáo phân loại `ui-audit`) trên nhánh tài liệu (`f6d54d1`). [Commit mã nguồn `bbd5be7`](https://github.com/nguyentronglinh045/pos-cafe/commit/bbd5be763196b12db45281d6314e2e835cdc0785) · [Commit tài liệu `f6d54d1`](https://github.com/nguyentronglinh045/pos-cafe/commit/f6d54d182c42f0c13eb832b6411affefbd4c9f03)
