# Tài liệu Tổng quan Dự án — Hosana Studio Full-stack

> Tài liệu tổng hợp toàn bộ kiến trúc, đề tài, công nghệ, cấu trúc module, chức năng, cơ sở dữ liệu, dịch vụ lưu trữ và bảo mật của dự án **Hosana Studio**.

---

## 1. Đề tài & Mục tiêu Dự án

- **Tên dự án:** Hosana Studio — Website Nghệ thuật & Hệ thống Quản trị Nội dung (CMS) cho Ban nhạc.
- **Đề tài:** Xây dựng cổng thông tin nghệ thuật trình diễn trực tiếp (Live Band, Acoustic Soul, Ambient & Studio Production) kết hợp hệ thống quản trị nội dung động (CMS) toàn diện:
  - Trình bày bản sắc thị giác sân khấu tông tối nghệ thuật (*Dark Stage Charcoal `#101013`*, *Warm Neon Gold `#f7c65e`*, *Neon Crimson `#ef2b4f`*, *Stage Ivory `#f7f4ee`* — lấy cảm hứng trực tiếp từ logo [logo.jpg](assets/logo.jpg)).
  - Tích hợp trải nghiệm âm thanh tương tác trực tiếp trên trình duyệt (nghe thử âm sắc nhạc cụ và phát nhạc trực tuyến qua **Web Audio API** + trình phát `<audio>`).
  - Cung cấp hệ thống quản trị `/login` và `/admin` cho phép **Thêm / Sửa / Xóa** toàn bộ nội dung động, quản lý đơn đặt lịch (Booking), sao lưu/khôi phục JSON, quản lý nhiều tài khoản Admin và tải/chọn hình ảnh trên **Cloudinary**.
- **Kiến trúc:** Full-stack tách biệt hoàn toàn giữa **Frontend (SPA React.js)** và **Backend (RESTful API Node.js + Express)**.

---

## 2. Công nghệ & Thư viện Sử dụng

### 2.1. Frontend (`frontend/`)
| Công nghệ / Thư viện | Phiên bản (`package.json`) | Vai trò |
| :--- | :--- | :--- |
| **React & React DOM** | `^18.3.1` | Xây dựng giao diện người dùng dạng component & quản lý state |
| **Vite & `@vitejs/plugin-react`** | `^5.4.11` / `^4.3.4` | Công cụ build và đóng gói SPA tốc độ cao |
| **React Router DOM** | `^6.28.0` | Định tuyến 8 trang độc lập phía client & bảo vệ route quản trị |
| **Bootstrap & Bootstrap Icons** | `^5.3.3` / `^1.11.3` | Hệ thống lưới responsive, thành phần UI và bộ biểu tượng |
| **Web Audio API & HTML5 Canvas** | Native Browser API | Tổng hợp âm thanh nhạc cụ/ambient thời gian thực và vẽ hiệu ứng ánh sáng/phổ tần số |
| **Google Fonts** | CDN | `Cormorant Garamond`, `Playfair Display`, `Be Vietnam Pro`, `JetBrains Mono` (hỗ trợ đầy đủ tiếng Việt) |

### 2.2. Backend (`backend/`)
| Công nghệ / Thư viện | Phiên bản (`package.json`) | Vai trò |
| :--- | :--- | :--- |
| **Node.js (ESM)** | `"type": "module"` | Môi trường thực thi JavaScript phía server |
| **Express** | `^4.21.2` | Framework xây dựng RESTful API & pipeline middleware |
| **mysql2** | `^3.11.5` | Kết nối **TiDB Cloud** (giao thức MySQL) với connection pool, TLS & transaction |
| **Cloudinary SDK (`cloudinary`)** | `^2.5.1` | Tích hợp tải ảnh, ký chữ ký upload và duyệt thư mục ảnh `hosana` |
| **jsonwebtoken** | `^9.0.2` | Ký & xác thực JWT (`HS256`) cho phiên quản trị |
| **cookie-parser** | `^1.4.7` | Đọc/ghi HTTP-only cookie (`hosana_token`) |
| **multer** | `^1.4.5-lts.1` | Xử lý `multipart/form-data` (memory storage) giới hạn 5MB cho upload ảnh |
| **helmet** | `^8.0.0` | Thiết lập các HTTP security header |
| **cors** | `^2.8.5` | Kiểm soát truy cập cross-origin theo `CLIENT_ORIGIN` |
| **express-rate-limit** | `^7.5.0` | Giới hạn tần suất request chống brute-force & spam |
| **dotenv** | `^16.4.7` | Nạp biến môi trường từ `backend/.env` |
| **Node `crypto` & `node:test`** | Built-in | Băm mật khẩu (`scryptSync`), so sánh an toàn (`timingSafeEqual`), sinh UUID và chạy test tích hợp |

---

## 3. Dịch vụ Lưu trữ & Hạ tầng Triển khai (Storage & Hosting)

1. **Cơ sở dữ liệu chính (Production): TiDB Cloud (Serverless, MySQL-compatible)**
   - Kết nối qua TLS (`TLSv1.2+`), cấu hình bằng `DATABASE_URL` hoặc bộ biến `DB_HOST`, `DB_PORT` (`4000`), `DB_USER`, `DB_PASSWORD`, `DB_NAME` (`hosana`), `DB_SSL`.
   - Tự động tạo database ứng dụng `hosana` (tự tránh ghi vào schema hệ thống như `sys`, `mysql`), tự tạo bảng `hosana_store (store_key VARCHAR(64) PRIMARY KEY, payload LONGTEXT, updated_at TIMESTAMP)` và tự nạp dữ liệu mẫu ban đầu khi DB trống.
   - Mọi thao tác cập nhật dùng transaction (`BEGIN` → `SELECT ... FOR UPDATE` → `INSERT/UPDATE` → `COMMIT`) kết hợp hàng đợi ghi (`enqueueWrite`) chống xung đột dữ liệu.
2. **Cơ sở dữ liệu dự phòng (Local / Automated Testing): JSON Atomic File**
   - Đường dẫn `backend/src/data/hosana-db.json` (khi không cấu hình `DATABASE_URL` / `DB_HOST`).
   - Ghi nguyên tử bằng tệp tạm (`.tmp`) + `fs.rename()` nhằm tránh hỏng file khi ghi đồng thời.
3. **Lưu trữ Hình ảnh (Media Cloud Storage): Cloudinary**
   - Thư mục lưu trữ mặc định: **`hosana`** (`CLOUDINARY_FOLDER=hosana`).
   - Hỗ trợ upload từ server qua `upload_stream`, duyệt danh sách ảnh trong folder `hosana/` (`GET /api/media/list`), và cấp chữ ký upload an toàn không lộ `CLOUDINARY_API_SECRET` (`POST /api/media/sign`).
4. **Hạ tầng Deploy & Mã nguồn:**
   - **Frontend Hosting:** **Vercel** — cấu hình `frontend/vercel.json` rewrite mọi route SPA về `/index.html` để tránh lỗi 404 khi tải lại trang (`https://frontend-six-tau-v6lgkg5mk4.vercel.app`).
   - **Backend Hosting:** **Render** — chạy dịch vụ Node.js (`Root Directory: backend`, `https://hosana-studio-api.onrender.com`).
   - **Source Control:** **GitHub** (`https://github.com/nguyenminhbinhan/hosana.git`, nhánh `main`).

---

## 4. Cấu trúc Thư mục & Chi tiết Các Module

```text
hosana/
├── .env.example                 # Mẫu biến môi trường tham khảo ở thư mục gốc
├── .gitignore                   # Loại trừ node_modules, dist, log và toàn bộ file .env chứa secret
├── package.json                 # Script điều phối cài đặt/chạy/build/test cho monorepo
├── README.md                    # Hướng dẫn cài đặt và vận hành nhanh
├── PROJECT_OVERVIEW.md          # Tài liệu tổng quan kiến trúc & module dự án
├── assets/logo.jpg              # Logo gốc của ban nhạc Hosana Studio
├── backend/                     # Máy chủ API Node.js + Express
│   ├── .env.example             # Mẫu cấu hình Backend (Port, TiDB, JWT, Cloudinary)
│   ├── package.json
│   ├── tests/api.test.js        # Bộ kiểm thử tích hợp API & bảo mật (7 test suites)
│   └── src/
│       ├── server.js            # Điểm khởi chạy HTTP server & xử lý tắt máy chủ an toàn (SIGINT/SIGTERM)
│       ├── app.js               # Khởi tạo Express app, trust proxy, middleware bảo mật, routes & DB
│       ├── config/
│       │   ├── env.js           # Nạp & kiểm tra biến môi trường (JWT, Admin, TiDB, Cloudinary, CORS)
│       │   └── cloudinary.js    # Cấu hình Cloudinary SDK v2 & thư mục mặc định `hosana`
│       ├── middleware/
│       │   ├── auth.js          # `requireAuth` xác thực JWT (HS256) từ HTTP-only cookie hoặc Bearer header
│       │   ├── security.js      # Helmet, CORS theo `CLIENT_ORIGIN`, Rate Limiter (`login`, `booking`, `api`)
│       │   ├── validate.js      # Sanitize XSS đa vòng, validate payload CMS/Admin/Booking & kiểm tra magic bytes ảnh
│       │   └── errorHandler.js  # Xử lý lỗi 404 & lỗi tập trung (ẩn stack trace ở production)
│       ├── routes/
│       │   ├── index.js         # `GET /api/health` (báo trạng thái & storage mode) và gắn các nhóm route
│       │   ├── auth.routes.js   # Route đăng nhập, đăng xuất, `/me` và CRUD tài khoản Admin
│       │   ├── content.routes.js# Route lấy nội dung công khai, Export/Import JSON & CRUD 6 mục CMS
│       │   ├── media.routes.js  # Route quản lý Cloudinary (`/list`, `/sign`, `/upload`)
│       │   └── booking.routes.js# Route khách gửi booking & admin quản lý booking
│       ├── controllers/
│       │   ├── auth.controller.js    # Xác thực `scrypt` + `timingSafeEqual`, cấp JWT/cookie & CRUD nhiều tài khoản admin
│       │   ├── content.controller.js # Xử lý CRUD `home`, `band/story`, `band/members`, `instruments`, `shows`, `audio`, `contact`, Export/Import
│       │   ├── media.controller.js   # Điều phối ký upload, tải tệp và liệt kê ảnh Cloudinary
│       │   └── booking.controller.js # Tạo đơn đặt lịch mới, liệt kê, cập nhật trạng thái & xóa booking
│       ├── services/
│       │   ├── storage.service.js    # Lớp trừu tượng lưu trữ kép (TiDB Cloud Transaction & Atomic JSON) + seed dữ liệu mẫu
│       │   └── cloudinary.service.js # Giao tiếp API Cloudinary (upload buffer stream, sign params, list folder `hosana/`)
│       ├── utils/
│       │   └── url.js           # `isValidUrlOrEmpty` chặn URL độc hại (`javascript:`, `//evil.com`, ký tự điều khiển)
│       └── data/
│           └── hosana-db.json   # Dữ liệu mẫu JSON khởi tạo ban đầu cho môi trường local/test
└── frontend/                    # Ứng dụng giao diện React.js + Vite
    ├── .env.example             # Mẫu cấu hình Frontend (`VITE_API_BASE_URL`, `VITE_CLOUDINARY_*`)
    ├── index.html               # Trang HTML gốc, nạp Google Fonts & favicon `/logo.jpg`
    ├── vercel.json              # Cấu hình SPA rewrite trên Vercel
    ├── vite.config.js           # Cấu hình Vite server & bundler
    ├── public/logo.jpg          # Logo phục vụ trực tiếp ở đường dẫn `/logo.jpg`
    └── src/
        ├── main.jsx             # Điểm khởi chạy ReactDOM & nạp Bootstrap CSS/JS + `theme.css`
        ├── App.jsx              # Khung ứng dụng chính, tải dữ liệu từ API (kèm fallback `DEFAULT_CONTENT`) & định tuyến 8 trang
        ├── config/env.js        # Đọc biến `VITE_*` (không chứa secret)
        ├── styles/theme.css     # Hệ thống giao diện neon-noir nghệ thuật (hổ phách, đỏ thẫm, nền tối sân khấu)
        ├── context/
        │   └── AuthContext.jsx  # Quản lý trạng thái đăng nhập (`user`, `isAuthenticated`, `login`, `logout`, `syncUser`)
        ├── services/
        │   ├── api.js           # HTTP client giao tiếp Backend (`credentials: 'include'` + Bearer token), chuẩn hóa lỗi & fallback
        │   └── audioEngine.js   # Bộ tổng hợp Web Audio API (âm sắc 7 loại nhạc cụ, Ambient Drone) & trình phát `<audio>` + phân tích phổ tần số
        ├── utils/
        │   └── safeUrl.js       # `getSafeUrl`, `getSafeEmail`, `getSafeTel` ngăn XSS khi render link/ảnh
        ├── components/
        │   ├── Navbar.jsx       # Thanh điều hướng responsive, nút bật/tắt âm nền sân khấu & nút Đăng nhập/Quản trị
        │   ├── Footer.jsx       # Chân trang với thông tin liên hệ, điều hướng nhanh & mạng xã hội
        │   ├── ProtectedRoute.jsx       # Bảo vệ route `/admin`, chuyển hướng `/login` nếu chưa xác thực
        │   ├── CloudinaryPicker.jsx     # Modal chọn/tải ảnh lên thư mục `hosana` của Cloudinary hoặc nhập URL an toàn
        │   └── AdminAccountManager.jsx  # Giao diện xem, chỉnh sửa tài khoản/mật khẩu và tạo thêm tài khoản Admin
        └── pages/
            ├── HomePage.jsx     # `/` — Hero hạt sáng Canvas, tiêu điểm sân khấu, show sắp tới & điều hướng nhanh
            ├── BandPage.jsx     # `/band` — Câu chuyện nghệ thuật, giá trị cốt lõi & đội hình thành viên
            ├── InstrumentsPage.jsx # `/instruments` — Danh mục nhạc cụ, bộ lọc, modal thông số & nghe thử âm sắc
            ├── ShowsPage.jsx    # `/shows` — Lịch diễn, lọc Sắp diễn ra/Đã diễn ra, modal Setlist & nút Đặt vé chuyển sang `/contact`
            ├── AudioPage.jsx    # `/audio` — Phòng nghe Studio Jukebox kèm thanh phổ tần số Canvas thời gian thực
            ├── ContactPage.jsx  # `/contact` — Thông tin phòng thu & form đặt lịch/giữ chỗ (tự điền khi chuyển từ `/shows`)
            ├── LoginPage.jsx    # `/login` — Đăng nhập quản trị + tab Sửa / Tạo tài khoản Admin (yêu cầu xác thực)
            └── AdminPage.jsx    # `/admin` — Bảng điều khiển CMS 7 tab (6 mục nội dung + Tài khoản Admin), Xuất/Nhập JSON & Cloudinary
```

---

## 5. Chức năng & Hệ thống API Endpoints

### 5.1. Nhóm Công khai (Public)
| Method & Endpoint | Chức năng |
| :--- | :--- |
| `GET /api/health` | Kiểm tra trạng thái hoạt động của API và chế độ lưu trữ (`tidb` hoặc `json`) |
| `GET /api/content` | Trả về dữ liệu công khai gồm `home`, `band`, `instruments`, `shows`, `audio`, `contact` (ẩn `bookings` & `admins`) |
| `POST /api/bookings` | Tiếp nhận yêu cầu đặt lịch diễn, giữ chỗ hoặc thu âm từ khách hàng (có rate-limit & validate) |

### 5.2. Nhóm Xác thực & Quản lý Tài khoản Admin (`/api/auth`)
| Method & Endpoint | Quyền | Chức năng |
| :--- | :--- | :--- |
| `POST /api/auth/login` | Public (Rate-limit) | Đăng nhập bằng `scrypt` + `timingSafeEqual`, cấp JWT (`HS256`) & HTTP-only cookie |
| `POST /api/auth/logout` | Public | Xóa cookie phiên đăng nhập |
| `GET /api/auth/me` | `requireAuth` | Lấy thông tin tài khoản admin đang đăng nhập |
| `GET /api/auth/admins` | `requireAuth` | Liệt kê danh sách tài khoản admin (ẩn `passwordHash`) |
| `POST /api/auth/admins` | `requireAuth` | Tạo thêm tài khoản admin mới (kiểm tra trùng username & mật khẩu >= 8 ký tự) |
| `PUT /api/auth/admins/:id` | `requireAuth` | Sửa username, tên hiển thị, mật khẩu (bắt buộc nhập đúng `currentPassword` để xác nhận) |
| `DELETE /api/auth/admins/:id` | `requireAuth` | Xóa tài khoản admin phụ (chặn tự xóa chính mình hoặc xóa tài khoản cuối cùng) |

### 5.3. Nhóm Quản trị Nội dung CMS, Booking & Cloudinary (`requireAuth`)
| Nhóm | Endpoints | Chức năng |
| :--- | :--- | :--- |
| **Trang chủ & Band** | `PUT /api/content/home`, `PUT /api/content/band/story`, `POST/PUT/DELETE /api/content/band/members(/:id)` | Cập nhật tiêu điểm, chỉ số, câu chuyện nghệ thuật & CRUD thành viên |
| **Nhạc cụ** | `POST/PUT/DELETE /api/content/instruments(/:id)` | CRUD nhạc cụ, nhóm thiết bị, `signalChain`, thông số `specs` & `soundProfile` |
| **Show diễn** | `POST/PUT/DELETE /api/content/shows(/:id)` | CRUD lịch diễn, địa điểm, giá vé, trạng thái, poster & `setlist` |
| **Âm thanh** | `POST/PUT/DELETE /api/content/audio(/:id)` | CRUD track phòng thu, BPM, tone (`key`), chế độ synth (`mode`) & link audio |
| **Liên hệ & Booking** | `PUT /api/content/contact`, `GET /api/bookings`, `PATCH/DELETE /api/bookings/:id` | Cập nhật thông tin phòng thu/MXH; xem, đổi trạng thái & xóa đơn booking |
| **Sao lưu JSON** | `GET /api/content/export`, `POST /api/content/import` | Xuất bản sao lưu JSON (loại trừ `admins`) và nhập/khôi phục dữ liệu có kiểm tra cấu trúc |
| **Cloudinary (`hosana`)** | `GET /api/media/list`, `POST /api/media/sign`, `POST /api/media/upload` | Liệt kê ảnh, cấp chữ ký upload và tải ảnh (<= 5MB) vào thư mục `hosana` |

---

## 6. Cơ chế An ninh mạng & Kiểm thử

- **Xác thực & Phiên làm việc:** Mật khẩu băm bằng `scrypt` + salt ngẫu nhiên 16 byte; kiểm tra username/hash qua SHA-256 + `crypto.timingSafeEqual`; JWT gắn cứng thuật toán `HS256` (chặn `alg: none`); cookie dùng `httpOnly: true`, `sameSite: 'none'` & `secure: true` ở môi trường `production` (hoạt động cross-domain Vercel ↔ Render), kết hợp Bearer token fallback.
- **Bảo vệ Secret:** Toàn bộ `JWT_SECRET`, `ADMIN_PASSWORD_HASH`, `DB_PASSWORD`, `CLOUDINARY_API_SECRET` chỉ tồn tại ở Backend và file `.env` (bị `.gitignore` loại trừ), tuyệt đối không xuất hiện trong Frontend hay mã build `dist/`.
- **Kiểm soát đầu vào & Chống XSS:**
  - Middleware `sanitizeInput` lọc đệ quy (tối đa 10 vòng chống payload lồng nhau như `<scr<script>ipt>`).
  - Bộ lọc URL `url.js` (Backend) và `safeUrl.js` (Frontend) chặn `javascript:`, `vbscript:`, `data:text/html`, protocol-relative `//evil.com` và ký tự điều khiển.
  - Upload ảnh (`uploadImageMiddleware`) kiểm tra đồng thời MIME type, phần mở rộng (`.jpg`, `.jpeg`, `.png`, `.webp`, `.gif`), **magic bytes thực tế của tệp nhị phân** và giới hạn dung lượng 5MB.
- **Chống tấn công hạ tầng:** `helmet`, `cors` chặt chẽ theo `CLIENT_ORIGIN` (loại bỏ wildcard `*`), `rate-limit` riêng cho `/api/auth/login` (10 lần/15 phút) và `/api/bookings` (20 lần/15 phút), và `errorHandler` ẩn stack trace ở production.
- **Kiểm thử tự động ([api.test.js](backend/tests/api.test.js)):** Gồm 7 bài test tích hợp xác minh `/api/health`, dữ liệu công khai, chặn `401` toàn bộ route ghi & JWT giả mạo, vòng đời CRUD CMS/Booking/Admin, lọc XSS/URL độc hại, kiểm tra magic bytes/dung lượng upload và Export/Import JSON.
