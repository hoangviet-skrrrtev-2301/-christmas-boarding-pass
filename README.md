# XMAS EXPRESS 2026 — Christmas Boarding Pass Invitation

One-page website thư mời bạn bè đi chơi Giáng sinh theo phong cách **Christmas Boarding Pass** kèm hiệu ứng tuyết rơi nhiều lớp, đếm ngược, chọn Thời gian / Địa điểm / Hoạt động, xuất ảnh vé PNG và chia sẻ nhanh vào nhóm chat.

## Chạy thử trên máy

```bash
npm install
npm run dev
```

## Tùy chỉnh nội dung của nhóm bạn

Mở file `src/data/eventData.ts` để chỉnh sửa nhanh:
- Tên nhóm, tiêu đề, ngày giờ đếm ngược (`EVENT_CONFIG`)
- Bảng màu Dress Code (`DRESS_CODE`)
- Các khung giờ hẹn (`TIME_OPTIONS`)
- Các địa điểm đi chơi (`LOCATION_OPTIONS`)
- Danh sách hoạt động (`ACTIVITY_OPTIONS`)

## Upload lên Vercel

1. Đẩy thư mục dự án này lên GitHub repository mới (hoặc chạy `npx vercel` ngay trong thư mục dự án).
2. Vào [vercel.com](https://vercel.com) → **Add New Project** → Chọn repo của bạn → Bấm **Deploy** (Vercel tự nhận diện Vite, không cần cấu hình thêm).
