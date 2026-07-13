# 🎓 EduExam AI — Nền tảng tạo đề thi & chấm bài bằng AI

Phần mềm giúp **giáo viên** tạo đề thi, tổ chức kiểm tra/cuộc thi và **chấm bài tự động bằng AI**;
giúp **học sinh** làm bài, xem lại bài đã làm và biết điểm ngay.

## ✨ Tính năng chính

### Dành cho Giáo viên
- **Tự đăng ký tài khoản giáo viên** và đăng nhập.
- **Quản lý lớp học**: tạo lớp, thêm danh sách học sinh (từng em hoặc nhập hàng loạt), hệ thống tự cấp tài khoản đăng nhập cho học sinh.
- **Ra lệnh cho AI tạo đề**: nhập yêu cầu (chủ đề, số câu, độ khó, loại câu hỏi) → AI soạn đề hoàn chỉnh. Có thể chỉnh sửa thủ công.
- **Giao đề cho lớp** kèm hạn nộp.
- **Chấm bài bằng AI**: trắc nghiệm chấm tự động, tự luận/viết/nói được AI chấm và nhận xét; giáo viên duyệt lại và điều chỉnh điểm.

### Dành cho Học sinh
- Đăng nhập bằng tài khoản do giáo viên tạo.
- Xem các bài kiểm tra được giao, **làm bài** với đồng hồ đếm giờ.
- Xem **bài đã làm, điểm số và nhận xét của AI** cho từng câu.

### Bộ môn hỗ trợ
- **Toán**, **Tiếng Việt**, **Tiếng Anh**.
- Riêng **Tiếng Anh** có đủ 4 kỹ năng: **Nghe (Listening)**, **Nói (Speaking)**, **Đọc (Reading)**, **Viết (Writing)**.
  - Phần Nghe: hệ thống đọc nội dung thành tiếng (Text-to-Speech).
  - Phần Nói: học sinh ghi âm bằng micro (Speech-to-Text) hoặc gõ câu trả lời.

## 🧩 Loại câu hỏi
Trắc nghiệm, Đúng/Sai, Trả lời ngắn, Tự luận, Nghe hiểu, Nói.

## 🚀 Chạy ở máy cá nhân (Local)
**Yêu cầu:** Node.js

```bash
npm install
# Đặt khóa Gemini API để bật tính năng AI:
echo "GEMINI_API_KEY=KHOA_CUA_BAN" > .env.local
npm run dev
```

> Không có khóa AI vẫn dùng được toàn bộ chức năng tạo đề thủ công, làm bài và chấm trắc nghiệm.

## 🛠️ Công nghệ
React 19 + TypeScript + Vite + Tailwind CSS + lucide-react · AI: Google Gemini (`@google/genai`) ·
Lưu trữ: LocalStorage + đồng bộ tùy chọn qua backend PHP (`thai.php`).

Xem chi tiết triển khai lên hosting tại [HUONG_DAN_TRIEN_KHAI.md](./HUONG_DAN_TRIEN_KHAI.md).
