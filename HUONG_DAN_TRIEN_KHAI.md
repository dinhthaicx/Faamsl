# 🎓 HƯỚNG DẪN TRIỂN KHAI HỆ THỐNG EduExam AI

Tài liệu hướng dẫn đưa ứng dụng ra chạy thực tế trên hosting/tên miền riêng hoặc máy tính cục bộ.

---

## 📂 1. Cấu trúc thư mục
```text
/eduexam/ (Thư mục gốc)
├── index.html          # Giao diện chính
├── index.tsx           # Khởi tạo React
├── App.tsx             # Component gốc + quản lý dữ liệu
├── types.ts            # Định nghĩa dữ liệu
├── thai.php            # BACKEND đồng bộ dữ liệu (tùy chọn)
├── metadata.json       # Cấu hình
├── components/         # Giao diện: AuthView, teacher/, student/, shared/
├── services/           # database.ts, geminiService.ts
└── data/               # (Tự tạo) Nơi backend lưu file .json
```

---

## 💻 2. Chạy ở máy tính cục bộ (Dev)
**Yêu cầu:** Node.js
```bash
npm install
echo "GEMINI_API_KEY=KHOA_CUA_BAN" > .env.local   # bật AI
npm run dev
```
Mở trình duyệt: `http://localhost:3000/`

Build bản tĩnh để tải lên hosting:
```bash
npm run build     # tạo thư mục dist/
```

---

## 🌐 3. Triển khai lên Hosting (Tên miền riêng)

### Cách A — Bản build tĩnh (khuyên dùng)
1. Chạy `npm run build`, lấy toàn bộ nội dung thư mục `dist/`.
2. Tải lên `public_html` qua File Manager/FTP.
3. Để bật AI khi chạy tĩnh: mở `index.html` trong bản build, tìm dòng
   `window.process = { env: { API_KEY: "" } };` và dán khóa Gemini vào giữa dấu ngoặc kép.

### Cách B — Kèm backend PHP để đồng bộ nhiều thiết bị
Giáo viên và học sinh thường dùng máy khác nhau, nên cần backend để chia sẻ dữ liệu:
1. Tải cả bản build **và** file `thai.php` lên cùng thư mục trên hosting có hỗ trợ PHP.
2. Tạo thư mục `data`, cấp quyền ghi **775** hoặc **777** (Chmod) để server lưu dữ liệu.
3. Ứng dụng tự gọi `thai.php?action=load` khi khởi động và `?action=save` khi có thay đổi.
4. Nên bật `https://` để bảo mật.

> Nếu không có PHP, ứng dụng vẫn chạy bằng **LocalStorage** — dữ liệu lưu trên chính trình duyệt đó.

---

## 🔑 4. Cấu hình khóa Gemini API (tính năng AI)
Cần cho **AI tạo đề** và **AI chấm bài**:
1. Vào [Google AI Studio](https://aistudio.google.com/app/apikey) tạo API Key.
2. Khi chạy dev: đặt trong `.env.local` biến `GEMINI_API_KEY=...`.
3. Khi chạy tĩnh: dán vào `index.html` như mục 3A.

> Không có khóa AI: vẫn tạo đề thủ công, làm bài và chấm trắc nghiệm bình thường; chỉ tắt phần AI soạn đề/chấm tự luận.

---

## 🛡️ 5. Bảo mật thư mục dữ liệu
Tạo file `data/.htaccess` để chặn truy cập trực tiếp các file JSON:
```apache
Order deny,allow
Deny from all
```

---

## 🧭 6. Cách sử dụng nhanh
1. **Giáo viên**: mở app → tab *Đăng ký Giáo viên* → tạo tài khoản → đăng nhập.
2. Vào **Lớp học** → tạo lớp → thêm học sinh (nhận username & mật khẩu).
3. Vào **Đề thi** → *Tạo đề thi* → nhập yêu cầu cho AI → lưu → **Giao bài** cho lớp.
4. **Học sinh**: đăng nhập bằng tài khoản được cấp → làm bài → xem điểm & nhận xét.
5. Giáo viên vào **Bài nộp & Chấm** để AI chấm tự luận và duyệt điểm.

---
*Chúc bạn vận hành EduExam AI thành công!*
