// ===================================================================
// EduExam AI - Định nghĩa dữ liệu (Data Model)
// Nền tảng tạo đề thi, tổ chức thi và chấm bài bằng AI
// ===================================================================

export type Role = 'teacher' | 'student';

export type Subject = 'math' | 'vietnamese' | 'english';

// Kỹ năng dành riêng cho môn Tiếng Anh
export type EnglishSkill = 'listening' | 'speaking' | 'reading' | 'writing';

export type QuestionType =
  | 'multiple_choice' // Trắc nghiệm 1 đáp án
  | 'true_false'      // Đúng / Sai
  | 'short_answer'    // Trả lời ngắn (tự luận ngắn)
  | 'essay'           // Tự luận / Viết đoạn văn
  | 'listening'       // Nghe (đề có audioScript đọc bằng giọng nói)
  | 'speaking';       // Nói (học sinh ghi âm / trả lời)

export interface User {
  id: string;
  name: string;
  username: string;
  password: string;
  role: Role;
  email?: string;
  classId?: string;     // Áp dụng cho học sinh: lớp đang theo học
  createdAt: string;
}

export interface Classroom {
  id: string;
  name: string;          // VD: "Lớp 9A1"
  teacherId: string;
  description?: string;
  joinCode: string;      // Mã lớp để học sinh tham gia
  createdAt: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  prompt: string;            // Nội dung câu hỏi
  options?: string[];        // Các phương án (trắc nghiệm)
  correctAnswer?: string;    // Đáp án đúng (dùng để chấm tự động)
  points: number;            // Điểm của câu
  audioScript?: string;      // Văn bản để đọc thành tiếng (môn Nghe)
  passage?: string;          // Đoạn văn / ngữ liệu đọc hiểu
  explanation?: string;      // Giải thích đáp án
  sampleAnswer?: string;     // Đáp án mẫu (tự luận / viết / nói) - dùng để AI chấm
}

export interface Exam {
  id: string;
  title: string;
  subject: Subject;
  skill?: EnglishSkill;       // Chỉ áp dụng môn Tiếng Anh
  grade?: string;             // Khối lớp, VD: "Lớp 9"
  description?: string;
  durationMinutes: number;
  questions: Question[];
  teacherId: string;
  createdAt: string;
}

export interface Assignment {
  id: string;
  examId: string;
  classId: string;
  assignedAt: string;
  dueDate?: string;
  title?: string;             // Tên hiển thị (cache từ đề thi)
}

export interface Answer {
  questionId: string;
  response: string;           // Đáp án học sinh chọn / nhập
  awardedPoints?: number;     // Điểm đạt được sau chấm
  aiFeedback?: string;        // Nhận xét của AI
  isCorrect?: boolean;        // Đúng/sai (câu chấm tự động)
}

export interface Submission {
  id: string;
  examId: string;
  assignmentId?: string;
  classId?: string;
  studentId: string;
  studentName?: string;
  answers: Answer[];
  score: number;              // Tổng điểm đạt được
  maxScore: number;           // Tổng điểm tối đa
  status: 'in_progress' | 'submitted' | 'graded';
  startedAt: string;
  submittedAt?: string;
  aiOverallFeedback?: string; // Nhận xét tổng quan của AI
}

// ===================== Hằng số hiển thị =====================

export const SUBJECT_LABELS: Record<Subject, string> = {
  math: 'Toán',
  vietnamese: 'Tiếng Việt',
  english: 'Tiếng Anh',
};

export const SKILL_LABELS: Record<EnglishSkill, string> = {
  listening: 'Nghe (Listening)',
  speaking: 'Nói (Speaking)',
  reading: 'Đọc (Reading)',
  writing: 'Viết (Writing)',
};

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  multiple_choice: 'Trắc nghiệm',
  true_false: 'Đúng / Sai',
  short_answer: 'Trả lời ngắn',
  essay: 'Tự luận',
  listening: 'Nghe hiểu',
  speaking: 'Nói',
};

// Loại câu hỏi cần AI chấm (không có đáp án cố định)
export const AI_GRADED_TYPES: QuestionType[] = ['essay', 'short_answer', 'speaking'];
