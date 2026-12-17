# Image Docker của bản demo mock

Image chứa frontend POS Cafe ở chế độ mock: dữ liệu nằm trong trình duyệt, không cần Supabase hay khóa nào. Dùng để chạy thử ứng dụng trên máy có Docker. Bản nối DB staging vẫn triển khai qua Vercel như mô tả trong `scripts/project-preview.README.md`.

```sh
docker build -t pos-cafe-demo .
docker run --rm -p 8080:8080 pos-cafe-demo
```

Mở `http://localhost:8080`. Lần build đầu tải hai image nền và các gói npm, ước tính trên 1 GB dung lượng đĩa; chưa đo trên máy nhóm.

Workflow `Container image` build image này, chạy container và kiểm trang chủ, bundle, route của SPA, API 404 và user không phải root. Image không được đẩy lên registry.
