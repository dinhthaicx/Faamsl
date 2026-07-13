// ===================================================================
// Dịch vụ AI (Google Gemini): Tạo đề thi & Chấm bài tự động
// ===================================================================
import { GoogleGenAI, Type } from '@google/genai';
import {
  Exam, Question, Subject, EnglishSkill, QuestionType, Answer,
  SUBJECT_LABELS, SKILL_LABELS,
} from '../types';
import { uid } from './database';

const API_KEY = (typeof process !== 'undefined' && process.env?.API_KEY) || '';

let ai: GoogleGenAI | null = null;
function getAI(): GoogleGenAI {
  if (!ai) ai = new GoogleGenAI({ apiKey: API_KEY });
  return ai;
}

export const isAIEnabled = (): boolean => !!API_KEY;

// --------------------- Schema cho đề thi ---------------------
const questionSchema = {
  type: Type.OBJECT,
  properties: {
    type: {
      type: Type.STRING,
      description:
        'Một trong: multiple_choice, true_false, short_answer, essay, listening, speaking',
    },
    prompt: { type: Type.STRING, description: 'Nội dung câu hỏi' },
    options: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Các phương án (chỉ với multiple_choice/true_false)',
    },
    correctAnswer: {
      type: Type.STRING,
      description: 'Đáp án đúng (text của phương án đúng, hoặc đáp án mẫu)',
    },
    points: { type: Type.NUMBER, description: 'Điểm cho câu hỏi này' },
    audioScript: {
      type: Type.STRING,
      description: 'Văn bản đọc thành tiếng cho câu hỏi Nghe (nếu có)',
    },
    passage: {
      type: Type.STRING,
      description: 'Đoạn văn / ngữ liệu đọc hiểu (nếu có)',
    },
    explanation: { type: Type.STRING, description: 'Giải thích đáp án' },
    sampleAnswer: {
      type: Type.STRING,
      description: 'Đáp án mẫu cho câu tự luận/viết/nói',
    },
  },
  required: ['type', 'prompt', 'points'],
};

const examSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    description: { type: Type.STRING },
    questions: { type: Type.ARRAY, items: questionSchema },
  },
  required: ['title', 'questions'],
};

export interface GenerateExamParams {
  subject: Subject;
  skill?: EnglishSkill;
  grade?: string;
  topic: string;              // Yêu cầu của giáo viên (ra lệnh cho AI)
  numQuestions: number;
  questionTypes: QuestionType[];
  difficulty: 'easy' | 'medium' | 'hard';
}

/** Giáo viên ra lệnh cho AI tạo đề thi. */
export async function generateExam(
  params: GenerateExamParams,
): Promise<{ title: string; description: string; questions: Question[] }> {
  if (!isAIEnabled()) {
    throw new Error(
      'Chưa cấu hình API Key của Gemini. Vui lòng đặt GEMINI_API_KEY để dùng tính năng AI.',
    );
  }

  const subjectName = SUBJECT_LABELS[params.subject];
  const skillName = params.skill ? SKILL_LABELS[params.skill] : '';
  const diffMap = { easy: 'dễ', medium: 'trung bình', hard: 'khó' };

  const skillGuide = params.skill
    ? `\nKỹ năng trọng tâm: ${skillName}.` +
      (params.skill === 'listening'
        ? ' Mỗi câu Nghe PHẢI có "audioScript" là đoạn hội thoại/bài nghe bằng tiếng Anh để đọc thành tiếng, kèm câu hỏi.'
        : '') +
      (params.skill === 'reading'
        ? ' Cung cấp "passage" là đoạn văn tiếng Anh, sau đó đặt câu hỏi đọc hiểu.'
        : '') +
      (params.skill === 'speaking'
        ? ' Tạo câu hỏi dạng "speaking" yêu cầu học sinh nói, kèm "sampleAnswer" làm mẫu.'
        : '') +
      (params.skill === 'writing'
        ? ' Tạo câu hỏi dạng "essay" yêu cầu viết, kèm "sampleAnswer" và tiêu chí.'
        : '')
    : '';

  const prompt = `Bạn là chuyên gia ra đề thi giáo dục Việt Nam. Hãy tạo một đề thi hoàn chỉnh.

Môn học: ${subjectName}${skillName ? ` (${skillName})` : ''}
Khối lớp: ${params.grade || 'phổ thông'}
Yêu cầu nội dung: ${params.topic}
Số câu hỏi: ${params.numQuestions}
Loại câu hỏi mong muốn: ${params.questionTypes.join(', ')}
Độ khó: ${diffMap[params.difficulty]}${skillGuide}

QUY TẮC:
- Trả về đúng số câu yêu cầu.
- Với trắc nghiệm: cung cấp 4 phương án trong "options" và "correctAnswer" trùng khớp với 1 phương án.
- Với Đúng/Sai: "options" = ["Đúng", "Sai"], "correctAnswer" là 1 trong 2.
- Với tự luận/viết/nói: cung cấp "sampleAnswer" rõ ràng để chấm.
- Tổng điểm các câu nên bằng 10.
- Toàn bộ nội dung dùng tiếng Việt (trừ ngữ liệu tiếng Anh nếu là môn Tiếng Anh).`;

  const response = await getAI().models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: examSchema,
    },
  });

  const data = JSON.parse(response.text || '{}');
  const questions: Question[] = (data.questions || []).map((q: any) => ({
    id: uid('q-'),
    type: normalizeType(q.type),
    prompt: q.prompt || '',
    options: q.options,
    correctAnswer: q.correctAnswer,
    points: typeof q.points === 'number' ? q.points : 1,
    audioScript: q.audioScript,
    passage: q.passage,
    explanation: q.explanation,
    sampleAnswer: q.sampleAnswer,
  }));

  return {
    title: data.title || params.topic,
    description: data.description || '',
    questions,
  };
}

function normalizeType(t: string): QuestionType {
  const valid: QuestionType[] = [
    'multiple_choice', 'true_false', 'short_answer', 'essay', 'listening', 'speaking',
  ];
  return valid.includes(t as QuestionType) ? (t as QuestionType) : 'short_answer';
}

// --------------------- Chấm bài bằng AI ---------------------
const gradeSchema = {
  type: Type.OBJECT,
  properties: {
    awardedPoints: { type: Type.NUMBER },
    feedback: { type: Type.STRING },
  },
  required: ['awardedPoints', 'feedback'],
};

/** Chấm một câu trả lời tự luận / nói / viết bằng AI. */
export async function gradeAnswer(
  question: Question,
  response: string,
): Promise<{ awardedPoints: number; feedback: string }> {
  if (!isAIEnabled()) {
    return {
      awardedPoints: 0,
      feedback: 'Chưa cấu hình AI — cần giáo viên chấm thủ công.',
    };
  }
  if (!response?.trim()) {
    return { awardedPoints: 0, feedback: 'Học sinh chưa trả lời câu này.' };
  }

  const prompt = `Bạn là giáo viên chấm bài công tâm. Hãy chấm câu trả lời sau theo thang điểm tối đa ${question.points} điểm.

Câu hỏi: ${question.prompt}
${question.sampleAnswer ? `Đáp án mẫu / tiêu chí: ${question.sampleAnswer}` : ''}
Bài làm của học sinh: ${response}

Hãy cho điểm (awardedPoints từ 0 đến ${question.points}) và nhận xét ngắn gọn, mang tính xây dựng bằng tiếng Việt (feedback): chỉ ra điểm tốt và điểm cần cải thiện.`;

  try {
    const res = await getAI().models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json', responseSchema: gradeSchema },
    });
    const data = JSON.parse(res.text || '{}');
    let pts = Number(data.awardedPoints) || 0;
    pts = Math.max(0, Math.min(question.points, pts));
    return { awardedPoints: pts, feedback: data.feedback || '' };
  } catch (e: any) {
    return { awardedPoints: 0, feedback: 'Lỗi chấm AI: ' + (e?.message || e) };
  }
}

/** Sinh nhận xét tổng quan cho cả bài làm. */
export async function generateOverallFeedback(
  examTitle: string,
  score: number,
  maxScore: number,
): Promise<string> {
  if (!isAIEnabled()) return '';
  try {
    const res = await getAI().models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Học sinh vừa hoàn thành bài "${examTitle}" với ${score}/${maxScore} điểm. Hãy viết 2-3 câu nhận xét động viên và gợi ý hướng cải thiện bằng tiếng Việt.`,
    });
    return res.text || '';
  } catch {
    return '';
  }
}
