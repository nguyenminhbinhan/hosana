# Hosana Studio — Full-stack Artistic Band Website & CMS

Website nghệ thuật dành cho ban nhạc **Hosana Studio**, xây dựng theo kiến trúc tách biệt **React.js (Vite)** và **Node.js (Express)**, tích hợp quản trị nội dung CRUD (`/admin`), xác thực bảo mật (`/login`), tổng hợp âm thanh Web Audio API và quản lý hình ảnh qua **Cloudinary** (thư mục mặc định `hosana`).

## Cấu trúc dự án

```text
hosana/
├── .env.example
├── .gitignore
├── package.json
├── README.md
├── assets/
│   └── logo.jpg
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── config/
│       ├── controllers/
│       ├── data/hosana-db.json
│       ├── middleware/
│       ├── routes/
│       └── services/
└── frontend/
    ├── .env.example
    ├── package.json
    ├── index.html
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── components/
        ├── config/
        ├── context/
        ├── pages/
        ├── services/
        └── styles/
```

## Các trang giao diện (Frontend Routes)

- `/` — Trang chủ nghệ thuật (Hero, tiêu điểm sân khấu, show sắp tới, chỉ số ban nhạc)
- `/band` — Nghệ thuật & Band (Câu chuyện nghệ thuật và đội hình thành viên)
- `/instruments` — Nhạc cụ (Lọc nhóm, thông số kỹ thuật, nghe thử âm sắc Web Audio API)
- `/shows` — Show diễn (Lọc sắp diễn ra / đã diễn ra, xem setlist, chuyển sang đặt vé)
- `/audio` — Âm thanh (Phát nhạc trực tiếp & tổng hợp âm thanh kèm spectrum visualizer)
- `/contact` — Liên hệ & Booking (Thông tin studio và form gửi yêu cầu về backend)
- `/login` — Đăng nhập quản trị viên
- `/admin` — Trang quản trị CMS đầy đủ Thêm / Sửa / Xóa cho cả 6 mục + Cloudinary (`hosana`) + Xuất/Nhập JSON

## Cài đặt & Chạy Localhost

### 1. Cấu hình biến môi trường
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```
Trong `backend/.env`, cập nhật `ADMIN_PASSWORD_HASH` (hỗ trợ `scrypt$salt$hash` hoặc bcrypt `$2b$...`), `JWT_SECRET`, và thông số Cloudinary của bạn.

Tạo nhanh password hash `scrypt` bằng Node.js:
```bash
node -e "const c=require('crypto');const s=c.randomBytes(16).toString('hex');const h=c.scryptSync('MAT_KHAU_MANH',s,64).toString('hex');console.log('scrypt$'+s+'$'+h)"
```

### 2. Cài đặt dependencies & Chạy
```bash
npm run install:all
npm run dev:backend   # Chạy tại http://localhost:4000
npm run dev:frontend  # Chạy tại http://localhost:5173
```
