import React, { useEffect, useRef, useState } from 'react';
import {
  Clock, ChevronLeft, ChevronRight, Send, Volume2, Mic, MicOff, BookOpen, CheckCircle2,
} from 'lucide-react';
import { Exam, Question, Answer, Submission, AI_GRADED_TYPES } from '../../types';
import { uid } from '../../services/database';
import { Btn } from '../shared/ui';
import { speak, stopSpeaking, createRecognizer, isRecognitionSupported } from '../shared/speech';

interface Props {
  exam: Exam;
  studentId: string;
  studentName: string;
  classId?: string;
  assignmentId?: string;
  onSubmit: (submission: Submission) => void;
  onCancel: () => void;
}

const ExamTaker: React.FC<Props> = ({ exam, studentId, studentName, classId, assignmentId, onSubmit, onCancel }) => {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [idx, setIdx] = useState(0);
  const [startedAt] = useState(new Date().toISOString());
  const [timeLeft, setTimeLeft] = useState(exam.durationMinutes * 60);
  const [confirming, setConfirming] = useState(false);

  const q = exam.questions[idx];
  const maxScore = exam.questions.reduce((s, x) => s + x.points, 0);

  // Giữ giá trị answers mới nhất để timer tự nộp không dùng dữ liệu cũ (stale closure)
  const answersRef = useRef(answers);
  answersRef.current = answers;
  const submittedRef = useRef(false);

  useEffect(() => {
    const t = setInterval(() => setTimeLeft((v) => {
      if (v <= 1) { clearInterval(t); handleSubmit(); return 0; }
      return v - 1;
    }), 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setAns = (val: string) => setAnswers((p) => ({ ...p, [q.id]: val }));

  const handleSubmit = () => {
    if (submittedRef.current) return; // tránh nộp trùng
    submittedRef.current = true;
    const current = answersRef.current;
    const answerList: Answer[] = exam.questions.map((question) => {
      const response = current[question.id] || '';
      const isAuto = !AI_GRADED_TYPES.includes(question.type);
      let awardedPoints: number | undefined;
      let isCorrect: boolean | undefined;
      if (isAuto && (question.type === 'multiple_choice' || question.type === 'true_false')) {
        isCorrect = !!response && response === question.correctAnswer;
        awardedPoints = isCorrect ? question.points : 0;
      }
      return { questionId: question.id, response, awardedPoints, isCorrect };
    });

    const autoScore = answerList.reduce((s, a) => s + (a.awardedPoints || 0), 0);
    const hasAIPart = exam.questions.some((x) => AI_GRADED_TYPES.includes(x.type));

    const submission: Submission = {
      id: uid('s-'),
      examId: exam.id,
      assignmentId,
      classId,
      studentId,
      studentName,
      answers: answerList,
      score: autoScore,
      maxScore,
      status: hasAIPart ? 'submitted' : 'graded', // có tự luận thì chờ chấm; toàn trắc nghiệm thì chấm xong ngay
      startedAt,
      submittedAt: new Date().toISOString(),
    };
    stopSpeaking();
    onSubmit(submission);
  };

  const answeredCount = exam.questions.filter((x) => answers[x.id]?.trim()).length;
  const mm = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const ss = String(timeLeft % 60).padStart(2, '0');

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Thanh trên */}
      <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 lg:px-8 py-3 flex items-center justify-between">
        <button onClick={onCancel} className="flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-rose-500">
          <ChevronLeft size={18} /> Thoát
        </button>
        <p className="font-black text-slate-800 truncate px-3">{exam.title}</p>
        <div className={`flex items-center gap-1.5 font-black px-3 py-1.5 rounded-xl ${timeLeft < 60 ? 'bg-rose-100 text-rose-600' : 'bg-indigo-100 text-indigo-600'}`}>
          <Clock size={16} /> {mm}:{ss}
        </div>
      </header>

      <div className="max-w-3xl mx-auto p-4 lg:p-8">
        {/* Lưới điều hướng câu */}
        <div className="flex flex-wrap gap-2 mb-5">
          {exam.questions.map((x, i) => (
            <button key={x.id} onClick={() => setIdx(i)}
              className={`w-9 h-9 rounded-lg text-sm font-bold transition-all ${
                i === idx ? 'bg-indigo-600 text-white'
                : answers[x.id]?.trim() ? 'bg-emerald-100 text-emerald-700'
                : 'bg-white border border-slate-200 text-slate-400'
              }`}>{i + 1}</button>
          ))}
        </div>

        {/* Câu hỏi */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-black text-indigo-600">Câu {idx + 1} / {exam.questions.length}</span>
            <span className="text-xs font-bold text-slate-400">{q.points} điểm</span>
          </div>

          {q.passage && (
            <div className="mb-4 bg-slate-50 rounded-xl p-4 border-l-4 border-indigo-200">
              <p className="text-xs font-bold text-slate-400 flex items-center gap-1 mb-1"><BookOpen size={13} /> Đoạn văn</p>
              <p className="text-slate-700 text-sm whitespace-pre-wrap">{q.passage}</p>
            </div>
          )}

          {q.type === 'listening' && q.audioScript && (
            <div className="mb-4 bg-emerald-50 rounded-xl p-4 flex items-center gap-3">
              <button onClick={() => speak(q.audioScript!)} className="w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 hover:bg-emerald-600">
                <Volume2 size={22} />
              </button>
              <p className="text-sm text-emerald-700 font-medium">Bấm để nghe nội dung. Bạn có thể nghe lại nhiều lần.</p>
            </div>
          )}

          <p className="text-lg font-bold text-slate-800 mb-5 whitespace-pre-wrap">{q.prompt}</p>

          <AnswerInput q={q} value={answers[q.id] || ''} onChange={setAns} />
        </div>

        {/* Điều hướng */}
        <div className="flex items-center justify-between mt-5">
          <Btn variant="ghost" onClick={() => setIdx((i) => Math.max(0, i - 1))} disabled={idx === 0}>
            <ChevronLeft size={18} /> Câu trước
          </Btn>
          <span className="text-sm font-bold text-slate-400">Đã làm {answeredCount}/{exam.questions.length}</span>
          {idx < exam.questions.length - 1 ? (
            <Btn onClick={() => setIdx((i) => Math.min(exam.questions.length - 1, i + 1))}>Câu sau <ChevronRight size={18} /></Btn>
          ) : (
            <Btn onClick={() => setConfirming(true)} className="bg-emerald-600 hover:bg-emerald-700"><Send size={18} /> Nộp bài</Btn>
          )}
        </div>
      </div>

      {confirming && (
        <div className="fixed inset-0 z-30 bg-slate-900/50 flex items-center justify-center p-4" onClick={() => setConfirming(false)}>
          <div className="bg-white rounded-3xl p-7 max-w-sm w-full text-center" onClick={(e) => e.stopPropagation()}>
            <CheckCircle2 className="mx-auto text-emerald-500 mb-3" size={44} />
            <h3 className="font-black text-slate-800 text-lg">Nộp bài?</h3>
            <p className="text-sm text-slate-500 mt-1 mb-5">Bạn đã làm {answeredCount}/{exam.questions.length} câu. Sau khi nộp sẽ không sửa được.</p>
            <div className="flex gap-3">
              <Btn variant="ghost" onClick={() => setConfirming(false)} className="flex-1">Tiếp tục làm</Btn>
              <Btn onClick={handleSubmit} className="flex-1 bg-emerald-600 hover:bg-emerald-700">Nộp ngay</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ----- Ô nhập đáp án theo loại câu -----
const AnswerInput: React.FC<{ q: Question; value: string; onChange: (v: string) => void }> = ({ q, value, onChange }) => {
  const [recording, setRecording] = useState(false);
  const [rec, setRec] = useState<any>(null);

  const toggleRecord = () => {
    if (recording) { rec?.stop(); setRecording(false); return; }
    const r = createRecognizer('en-US', (text) => onChange(text), () => setRecording(false));
    if (!r) { alert('Trình duyệt không hỗ trợ ghi âm. Vui lòng gõ câu trả lời.'); return; }
    r.start(); setRec(r); setRecording(true);
  };

  if (q.type === 'multiple_choice' || q.type === 'true_false') {
    return (
      <div className="space-y-2.5">
        {(q.options || []).map((opt, i) => (
          <button key={i} onClick={() => onChange(opt)}
            className={`w-full text-left p-4 rounded-xl border-2 font-medium transition-all flex items-center gap-3 ${
              value === opt ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-200 hover:border-slate-300 text-slate-700'
            }`}>
            <span className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-black shrink-0 ${value === opt ? 'bg-indigo-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
              {String.fromCharCode(65 + i)}
            </span>
            {opt}
          </button>
        ))}
      </div>
    );
  }

  if (q.type === 'speaking') {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <button onClick={toggleRecord}
            className={`w-14 h-14 rounded-full flex items-center justify-center text-white shrink-0 ${recording ? 'bg-rose-500 animate-pulse' : 'bg-indigo-600 hover:bg-indigo-700'}`}>
            {recording ? <MicOff size={24} /> : <Mic size={24} />}
          </button>
          <p className="text-sm text-slate-500 font-medium">
            {isRecognitionSupported() ? (recording ? 'Đang ghi... bấm để dừng.' : 'Bấm micro và nói câu trả lời của bạn.') : 'Trình duyệt không hỗ trợ thu âm — hãy gõ câu trả lời bên dưới.'}
          </p>
        </div>
        <textarea rows={4} value={value} onChange={(e) => onChange(e.target.value)}
          placeholder="Nội dung bạn nói sẽ hiện ở đây (hoặc tự gõ)..."
          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-slate-800" />
      </div>
    );
  }

  // short_answer, essay, listening (trả lời viết)
  return (
    <textarea rows={q.type === 'essay' ? 8 : 3} value={value} onChange={(e) => onChange(e.target.value)}
      placeholder="Nhập câu trả lời của bạn..."
      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-slate-800" />
  );
};

export default ExamTaker;
