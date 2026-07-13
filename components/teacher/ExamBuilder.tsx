import React, { useState } from 'react';
import {
  Sparkles, Loader2, Plus, Trash2, ChevronLeft, Save, Wand2, Volume2, BookOpen,
} from 'lucide-react';
import {
  Exam, Question, Subject, EnglishSkill, QuestionType, User,
  SUBJECT_LABELS, SKILL_LABELS, QUESTION_TYPE_LABELS,
} from '../../types';
import { uid } from '../../services/database';
import { generateExam, isAIEnabled, GenerateExamParams } from '../../services/geminiService';
import { Btn, Field, inputClass } from '../shared/ui';
import { speak } from '../shared/speech';

interface Props {
  me: User;
  initial?: Exam | null;
  onSave: (exam: Exam) => void;
  onCancel: () => void;
}

const allTypes: QuestionType[] = ['multiple_choice', 'true_false', 'short_answer', 'essay', 'listening', 'speaking'];

const ExamBuilder: React.FC<Props> = ({ me, initial, onSave, onCancel }) => {
  const [subject, setSubject] = useState<Subject>(initial?.subject || 'math');
  const [skill, setSkill] = useState<EnglishSkill | undefined>(initial?.skill);
  const [grade, setGrade] = useState(initial?.grade || '');
  const [title, setTitle] = useState(initial?.title || '');
  const [description, setDescription] = useState(initial?.description || '');
  const [duration, setDuration] = useState(initial?.durationMinutes || 45);
  const [questions, setQuestions] = useState<Question[]>(initial?.questions || []);

  // Tham số AI
  const [topic, setTopic] = useState('');
  const [numQ, setNumQ] = useState(10);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [qTypes, setQTypes] = useState<QuestionType[]>(['multiple_choice']);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const toggleType = (t: QuestionType) =>
    setQTypes((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

  const runAI = async () => {
    setError('');
    if (!topic.trim()) { setError('Hãy nhập yêu cầu nội dung cho AI.'); return; }
    if (qTypes.length === 0) { setError('Chọn ít nhất một loại câu hỏi.'); return; }
    setGenerating(true);
    try {
      const params: GenerateExamParams = {
        subject, skill, grade, topic, numQuestions: numQ, questionTypes: qTypes, difficulty,
      };
      const result = await generateExam(params);
      if (!title) setTitle(result.title);
      if (!description) setDescription(result.description);
      setQuestions((prev) => [...prev, ...result.questions]);
    } catch (e: any) {
      setError(e?.message || 'Lỗi tạo đề bằng AI.');
    } finally {
      setGenerating(false);
    }
  };

  // ---- Chỉnh sửa câu hỏi thủ công ----
  const addManual = (type: QuestionType) => {
    const q: Question = {
      id: uid('q-'),
      type,
      prompt: '',
      points: 1,
      options: type === 'multiple_choice' ? ['', '', '', ''] : type === 'true_false' ? ['Đúng', 'Sai'] : undefined,
    };
    setQuestions((prev) => [...prev, q]);
  };
  const updateQ = (id: string, patch: Partial<Question>) =>
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, ...patch } : q)));
  const removeQ = (id: string) => setQuestions((prev) => prev.filter((q) => q.id !== id));

  const totalPoints = questions.reduce((s, q) => s + (q.points || 0), 0);

  const save = () => {
    if (!title.trim()) { setError('Nhập tiêu đề đề thi.'); return; }
    if (questions.length === 0) { setError('Đề thi cần ít nhất một câu hỏi.'); return; }
    const exam: Exam = {
      id: initial?.id || uid('e-'),
      title: title.trim(),
      subject,
      skill: subject === 'english' ? skill : undefined,
      grade,
      description,
      durationMinutes: duration,
      questions,
      teacherId: me.id,
      createdAt: initial?.createdAt || new Date().toISOString(),
    };
    onSave(exam);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <button onClick={onCancel} className="flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-indigo-600">
        <ChevronLeft size={18} /> Hủy / Quay lại
      </button>

      <div>
        <h1 className="text-2xl font-black text-slate-800">{initial ? 'Chỉnh sửa đề thi' : 'Tạo đề thi mới'}</h1>
        <p className="text-slate-500 font-medium">Ra lệnh cho AI soạn đề, hoặc tự thêm câu hỏi.</p>
      </div>

      {/* Thông tin chung */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Môn học">
            <select className={inputClass} value={subject} onChange={(e) => { setSubject(e.target.value as Subject); setSkill(undefined); }}>
              {(Object.keys(SUBJECT_LABELS) as Subject[]).map((s) => <option key={s} value={s}>{SUBJECT_LABELS[s]}</option>)}
            </select>
          </Field>
          {subject === 'english' && (
            <Field label="Kỹ năng">
              <select className={inputClass} value={skill || ''} onChange={(e) => setSkill((e.target.value || undefined) as EnglishSkill)}>
                <option value="">— Tổng hợp —</option>
                {(Object.keys(SKILL_LABELS) as EnglishSkill[]).map((s) => <option key={s} value={s}>{SKILL_LABELS[s]}</option>)}
              </select>
            </Field>
          )}
          <Field label="Khối lớp">
            <input className={inputClass} value={grade} onChange={(e) => setGrade(e.target.value)} placeholder="VD: Lớp 9" />
          </Field>
          <Field label="Thời gian (phút)">
            <input type="number" className={inputClass} value={duration} onChange={(e) => setDuration(Number(e.target.value))} />
          </Field>
        </div>
        <Field label="Tiêu đề đề thi">
          <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="VD: Kiểm tra 15 phút - Phương trình bậc hai" />
        </Field>
        <Field label="Mô tả / Hướng dẫn (tùy chọn)">
          <input className={inputClass} value={description} onChange={(e) => setDescription(e.target.value)} />
        </Field>
      </div>

      {/* Tạo bằng AI */}
      <div className="bg-gradient-to-br from-violet-50 to-indigo-50 border border-violet-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Wand2 className="text-violet-600" size={22} />
          <h3 className="font-black text-slate-800">Ra lệnh cho AI soạn đề</h3>
          {!isAIEnabled() && <span className="text-xs font-bold text-amber-600 bg-amber-100 px-2 py-0.5 rounded-lg">Cần API Key</span>}
        </div>
        <Field label="Yêu cầu nội dung (prompt)">
          <textarea rows={2} className={inputClass} value={topic} onChange={(e) => setTopic(e.target.value)}
            placeholder="VD: Soạn đề về giải phương trình bậc hai một ẩn, có bài toán thực tế..." />
        </Field>
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Số câu hỏi"><input type="number" className={inputClass} value={numQ} onChange={(e) => setNumQ(Number(e.target.value))} /></Field>
          <Field label="Độ khó">
            <select className={inputClass} value={difficulty} onChange={(e) => setDifficulty(e.target.value as any)}>
              <option value="easy">Dễ</option><option value="medium">Trung bình</option><option value="hard">Khó</option>
            </select>
          </Field>
        </div>
        <div>
          <p className="text-xs font-bold text-slate-600 mb-2">Loại câu hỏi</p>
          <div className="flex flex-wrap gap-2">
            {allTypes.map((t) => (
              <button key={t} onClick={() => toggleType(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  qTypes.includes(t) ? 'bg-violet-600 text-white' : 'bg-white text-slate-500 border border-slate-200'
                }`}>
                {QUESTION_TYPE_LABELS[t]}
              </button>
            ))}
          </div>
        </div>
        {error && <p className="text-rose-500 text-sm font-bold">{error}</p>}
        <Btn onClick={runAI} disabled={generating} className="bg-violet-600 hover:bg-violet-700">
          {generating ? <><Loader2 className="animate-spin" size={18} /> Đang soạn đề...</> : <><Sparkles size={18} /> Soạn đề bằng AI</>}
        </Btn>
      </div>

      {/* Danh sách câu hỏi */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-black text-slate-800">Câu hỏi ({questions.length}) · Tổng {totalPoints} điểm</h3>
        </div>

        <div className="space-y-4">
          {questions.map((q, idx) => (
            <QuestionEditor key={q.id} q={q} idx={idx} subject={subject}
              onChange={(patch) => updateQ(q.id, patch)} onRemove={() => removeQ(q.id)} />
          ))}
        </div>

        <div className="mt-5 pt-4 border-t border-slate-100">
          <p className="text-xs font-bold text-slate-500 mb-2">Thêm câu hỏi thủ công</p>
          <div className="flex flex-wrap gap-2">
            {allTypes.map((t) => (
              <button key={t} onClick={() => addManual(t)} className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center gap-1">
                <Plus size={14} /> {QUESTION_TYPE_LABELS[t]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 sticky bottom-4">
        <Btn variant="ghost" onClick={onCancel}>Hủy</Btn>
        <Btn onClick={save}><Save size={18} /> Lưu đề thi</Btn>
      </div>
    </div>
  );
};

// --------- Trình soạn 1 câu hỏi ----------
const QuestionEditor: React.FC<{
  q: Question; idx: number; subject: Subject;
  onChange: (patch: Partial<Question>) => void; onRemove: () => void;
}> = ({ q, idx, onChange, onRemove }) => {
  return (
    <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-600 font-black text-sm flex items-center justify-center">{idx + 1}</span>
          <span className="text-xs font-bold text-slate-500 bg-white border border-slate-200 px-2 py-1 rounded-lg">{QUESTION_TYPE_LABELS[q.type]}</span>
        </div>
        <div className="flex items-center gap-2">
          <input type="number" value={q.points} onChange={(e) => onChange({ points: Number(e.target.value) })}
            className="w-16 px-2 py-1 text-sm border border-slate-200 rounded-lg text-center font-bold" title="Điểm" />
          <span className="text-xs text-slate-400">điểm</span>
          <button onClick={onRemove} className="text-rose-400 hover:text-rose-600"><Trash2 size={16} /></button>
        </div>
      </div>

      {/* Ngữ liệu đọc hiểu (nếu có) */}
      {q.passage !== undefined && (
        <div className="mb-2 flex items-start gap-2">
          <BookOpen size={16} className="text-slate-400 mt-2 shrink-0" />
          <textarea rows={2} value={q.passage} onChange={(e) => onChange({ passage: e.target.value })}
            placeholder="Đoạn văn đọc hiểu (tùy chọn)" className={inputClass} />
        </div>
      )}

      {/* Audio script cho nghe */}
      {q.type === 'listening' && (
        <div className="mb-2">
          <div className="flex items-center gap-2 mb-1">
            <Volume2 size={15} className="text-emerald-500" />
            <span className="text-xs font-bold text-slate-500">Văn bản đọc thành tiếng (audio script)</span>
            {q.audioScript && <button onClick={() => speak(q.audioScript!)} className="text-xs text-emerald-600 font-bold hover:underline">▶ Nghe thử</button>}
          </div>
          <textarea rows={2} value={q.audioScript || ''} onChange={(e) => onChange({ audioScript: e.target.value })}
            placeholder="Nội dung bài nghe (tiếng Anh)" className={inputClass} />
        </div>
      )}

      <textarea rows={2} value={q.prompt} onChange={(e) => onChange({ prompt: e.target.value })}
        placeholder="Nội dung câu hỏi..." className={inputClass + ' mb-2'} />

      {/* Phương án trắc nghiệm / đúng sai */}
      {(q.type === 'multiple_choice' || q.type === 'true_false') && (
        <div className="space-y-2">
          {(q.options || []).map((opt, i) => (
            <div key={i} className="flex items-center gap-2">
              <button onClick={() => onChange({ correctAnswer: opt })}
                className={`w-6 h-6 rounded-full border-2 shrink-0 flex items-center justify-center text-xs font-black ${
                  q.correctAnswer === opt && opt ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 text-transparent'
                }`} title="Đánh dấu đáp án đúng">✓</button>
              <input value={opt}
                onChange={(e) => {
                  const opts = [...(q.options || [])];
                  const wasCorrect = q.correctAnswer === opts[i];
                  opts[i] = e.target.value;
                  onChange({ options: opts, correctAnswer: wasCorrect ? e.target.value : q.correctAnswer });
                }}
                placeholder={`Phương án ${i + 1}`} className={inputClass + ' py-2'} />
              {q.type === 'multiple_choice' && (
                <button onClick={() => onChange({ options: (q.options || []).filter((_, x) => x !== i) })} className="text-slate-300 hover:text-rose-500"><Trash2 size={15} /></button>
              )}
            </div>
          ))}
          {q.type === 'multiple_choice' && (
            <button onClick={() => onChange({ options: [...(q.options || []), ''] })} className="text-xs font-bold text-indigo-600 flex items-center gap-1"><Plus size={14} /> Thêm phương án</button>
          )}
        </div>
      )}

      {/* Đáp án mẫu cho tự luận/nói/viết */}
      {(q.type === 'essay' || q.type === 'short_answer' || q.type === 'speaking') && (
        <div className="mt-2">
          <span className="text-xs font-bold text-slate-500">Đáp án mẫu / tiêu chí chấm (AI dùng để chấm)</span>
          <textarea rows={2} value={q.sampleAnswer || ''} onChange={(e) => onChange({ sampleAnswer: e.target.value })}
            placeholder="Gợi ý đáp án đúng để AI đối chiếu..." className={inputClass + ' mt-1'} />
        </div>
      )}
    </div>
  );
};

export default ExamBuilder;
