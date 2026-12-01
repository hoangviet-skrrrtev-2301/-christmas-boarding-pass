# XMAS EXPRESS 2026 — Christmas Boarding Pass Invitation

One-page website thư mời bạn bè đi chơi Giáng sinh theo phong cách **Christmas Boarding Pass** gồm:
- Màn hình mở **phong bì dấu sáp vàng** kèm nhạc hộp Giáng sinh & hiệu ứng tuyết rơi nhiều lớp
- Ghép nhiều địa điểm theo thứ tự chặng + 12 hoạt động Noel
- **Đặc quyền VIP** cá nhân hóa cho từng thành viên trong nhóm
- Bốc **Thử thách Giáng sinh** in thẳng lên cuống vé
- Tải ảnh vé PNG, copy tin nhắn gửi Zalo/Messenger & **Bảng chốt kèo chung** (`/api/rsvp`)

## Chạy thử trên máy

```bash
npm install
npm run dev
```

## Bật đồng bộ "Bảng chốt kèo chung" cho cả nhóm trên Vercel (miễn phí, 30 giây)

Web đã tích hợp sẵn API `/api/rsvp` hỗ trợ **Upstash Redis / Vercel KV**:
1. Vào trang quản trị dự án trên [vercel.com](https://vercel.com) → chọn tab **Storage**.
2. Bấm **Create Database** → chọn **Upstash Redis** (gói Free) → bấm **Connect to Project**.
3. Sang tab **Deployments** → bấm **Redeploy** ở bản mới nhất là xong — từ lúc đó ai bấm **Đóng Dấu & Chốt Kèo** thì cả nhóm mở link đều thấy ngay!

## Tùy chỉnh nội dung

Mở `src/data/eventData.ts` để sửa nhanh tên nhóm, danh sách khách mời & đặc quyền VIP (`GUEST_PRESETS`), thử thách Noel (`CHRISTMAS_MISSIONS`), khung giờ, địa điểm và hoạt động.
