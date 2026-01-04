# ☀️ HƯỚNG DẪN TRIEN KHAI HỆ THỐNG FAAM SOLAR ERP

Tài liệu này hướng dẫn bạn cách đưa ứng dụng từ môi trường AI Studio ra chạy thực tế trên tên miền riêng hoặc máy tính cục bộ.

---

## 📂 1. Cấu trúc thư mục chuẩn
Để ứng dụng chạy ổn định, bạn cần sắp xếp các file trên Hosting/Thư mục Web như sau:

```text
/faam-solar/ (Thư mục gốc)
├── index.html          # File giao diện chính
├── index.tsx           # File logic khởi tạo React
├── App.tsx             # Component gốc của ứng dụng
├── types.ts            # Định nghĩa dữ liệu
├── thai.php            # BACKEND xử lý lưu trữ dữ liệu
├── metadata.json       # Cấu hình hệ thống
├── components/         # Thư mục chứa các giao diện con (*.tsx)
├── services/           # Thư mục chứa database.ts
└── data/               # (Tự động tạo) Nơi chứa các file .json dữ liệu
```

---

## 💻 2. Triển khai trên Laragon (Máy tính cục bộ)
Đây là cách tốt nhất để bạn sử dụng nội bộ tại văn phòng mà không cần mua Hosting.

1.  **Mở Laragon:** Đảm bảo Apache và PHP đã được Start.
2.  **Tạo thư mục:** Vào `C:\laragon\www\`, tạo thư mục `faam-solar`.
3.  **Copy File:** Chép toàn bộ các file code vào thư mục vừa tạo.
4.  **Cấp quyền:** Đảm bảo thư mục không bị khóa (ReadOnly).
5.  **Truy cập:** Mở trình duyệt gõ: `http://localhost/faam-solar/`.

---

## 🌐 3. Triển khai lên Hosting Online (Tên miền riêng)
Dành cho việc quản lý từ xa qua điện thoại hoặc cho nhân viên đi công trình.

1.  **Mua Hosting:** Đăng nhập vào cPanel/DirectAdmin.
2.  **Upload:** Sử dụng "File Manager" hoặc FTP (như FileZilla) để tải toàn bộ code vào thư mục `public_html`.
3.  **Quyền ghi file (QUAN TRỌNG):**
    *   Tạo thư mục `data` (nếu chưa có).
    *   Chuột phải vào thư mục `data`, chọn **Permissions** (hoặc Chmod).
    *   Đặt giá trị là **775** hoặc **777** để Server có thể ghi dữ liệu khách hàng vào đó.
4.  **Cấu hình SSL:** Đảm bảo chạy bằng `https://` để bảo mật dữ liệu.

---

## 🔑 4. Cấu hình Gemini API Key
Để tính năng **AI Smart Import (Excel)** hoạt động trên server riêng:

1.  Truy cập [Google AI Studio](https://aistudio.google.com/app/apikey).
2.  Tạo một API Key mới.
3.  Trong file `index.html`, tìm đoạn:
    ```javascript
    window.process = { env: { API_KEY: "DÁN_KEY_CỦA_BẠN_VÀO_ĐÂY" } };
    ```
4.  Dán mã khóa của bạn vào giữa hai dấu ngoặc kép.

---

## 🛡️ 5. Bảo mật nâng cao
Vì hệ thống dùng file JSON để lưu trữ, hãy tạo thêm file `.htaccess` trong thư mục `data/` với nội dung sau để ngăn người lạ đọc file trực tiếp:

**File: `data/.htaccess`**
```apache
Order deny,allow
Deny from all
```

---

## ❓ 6. Các lỗi thường gặp
*   **Lỗi 404 (thai.php not found):** Kiểm tra lại đường dẫn trong file `services/database.ts`, mục `const API_URL = 'thai.php';`. Nếu bạn để trong thư mục con, hãy sửa lại cho đúng.
*   **Dữ liệu không lưu được:** Do server chưa cấp quyền ghi. Hãy thực hiện bước Chmod 777 cho thư mục `data`.
*   **Giao diện trắng xóa:** Mở F12 (Console), nếu báo lỗi liên quan đến `ImportMap`, hãy đảm bảo trình duyệt của bạn là Chrome/Edge phiên bản mới nhất.

---
*Chúc bạn vận hành hệ thống FAAM SOLAR thành công!*