import React, { useMemo, useState } from 'react';
import { ClipboardCheck, Sparkles, Loader2, CheckCircle2, Clock } from 'lucide-react';
import { Store } from '../../App';
import { User, Submission, Exam, AI_GRADED_TYPES } from '../../types';
import { Btn, Modal, SubjectBadge, inputClass } from '../shared/ui';
import { gradeAnswer, generateOverallFeedback, isAIEnabled } from '../../services/geminiService';

const SubmissionsView: React.FC<{ store: Store; me: User }> = ({ store, me }) => {
  const myExamIds = useMemo(
    () => store.exams.filter((e) => e.teacherId === me.id).map((e) => e.id),
    [store.exams, me.id],
  );
  const subs = store.submissions
    .filter((s) => myExamIds.includes(s.examId) && s.status !== 'in_progress')
    .sort((a, b) => (b.submittedAt || '').localeCompare(a.submittedAt || ''));

  const [detail, setDetail] = useState<Submission | null>(null);
  const examOf = (id: string) => store.exams.find((e) => e.id === id);
  const studentName = (s: Submission) =>
    s.studentName || store.users.find((u) => u.id === s.studentId)?.name || 'Học sinh';

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-800">Bài nộp & Chấm điểm</h1>
        <p className="text-slate-500 font-medium">AI tự chấm trắc nghiệm và tự luận — bạn duyệt lại.</p>
      </div>

      {subs.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center">
          <ClipboardCheck className="mx-auto text-slate-300 mb-3" size={40} />
          <p className="font-bold text-slate-600">Chưa có bài nộp</p>
          <p className="text-sm text-slate-400">Bài làm của học sinh sẽ xuất hiện tại đây.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {subs.map((s) => {
            const exam = examOf(s.examId);
            return (
              <div key={s.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    {exam && <SubjectBadge subject={exam.subject} skill={exam.skill} />}
                    {s.status === 'graded'
                      ? <span className="text-xs font-bold text-emerald-600 flex items-center gap-1"><CheckCircle2 size={13} /> Đã chấm</span>
                      : <span className="text-xs font-bold text-amber-600 flex items-center gap-1"><Clock size={13} /> Chờ chấm</span>}
                  </div>
                  <p className="font-black text-slate-800">{studentName(s)}</p>
                  <p className="text-sm text-slate-500 truncate">{exam?.title}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-2xl font-black text-slate-800">{round(s.score)}<span className="text-sm text-slate-400">/{s.maxScore}</span></p>
                    <p className="text-[11px] text-slate-400 font-bold">điểm</p>
                  </div>
                  <Btn variant="soft" onClick={() => setDetail(s)}>Xem & Chấm</Btn>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {detail && (
        <GradeModal
          submission={detail}
          exam={examOf(detail.examId)!}
          studentName={studentName(detail)}
          onClose={() => setDetail(null)}
          onSave={(updated) => {
            store.setSubmissions(store.submissions.map((x) => (x.id === updated.id ? updated : x)));
            setDetail(updated);
          }}
        />
      )}
    </div>
  );
};

const GradeModal: React.FC<{
  submission: Submission; exam: Exam; studentName: string;
  onClose: () => void; onSave: (s: Submission) => void;
}> = ({ submission, exam, studentName, onClose, onSave }) => {
  const [sub, setSub] = useState<Submission>(submission);
  const [grading, setGrading] = useState(false);

  const setAwarded = (qid: string, pts: number, feedback?: string) => {
    setSub((prev) => {
      const answers = prev.answers.map((a) =>
        a.questionId === qid ? { ...a, awardedPoints: pts, aiFeedback: feedback ?? a.aiFeedback } : a,
      );
      const score = answers.reduce((s, a) => s + (a.awardedPoints || 0), 0);
      return { ...prev, answers, score };
    });
  };

  const runAIGrade = async () => {
    setGrading(true);
    let working = { ...sub, answers: [...sub.answers] };
    for (const q of exam.questions) {
      if (!AI_GRADED_TYPES.includes(q.type)) continue;
      const ans = working.answers.find((a) => a.questionId === q.id);
      if (!ans) continue;
      const { awardedPoints, feedback } = await gradeAnswer(q, ans.response);
      working.answers = working.answers.map((a) =>
        a.questionId === q.id ? { ...a, awardedPoints, aiFeedback: feedback } : a,
      );
    }
    working.score = working.answers.reduce((s, a) => s + (a.awardedPoints || 0), 0);
    working.aiOverallFeedback = await generateOverallFeedback(exam.title, working.score, working.maxScore);
    working.status = 'graded';
    setSub(working);
    onSave(working);
    setGrading(false);
  };

  const finalize = () => {
    onSave({ ...sub, status: 'graded' });
    onClose();
  };

  return (
    <Modal open onClose={onClose} title={`Chấm bài: ${studentName}`} wide>
      <div className="space-y-4">
        <div className="flex items-center justify-between bg-slate-50 rounded-xl p-4">
          <div>
            <p className="font-bold text-slate-700">{exam.title}</p>
            <p className="text-sm text-slate-400">Tổng điểm: {round(sub.score)}/{sub.maxScore}</p>
          </div>
          <Btn onClick={runAIGrade} disabled={grading || !isAIEnabled()} className="bg-violet-600 hover:bg-violet-700">
            {grading ? <><Loader2 className="animate-spin" size={18} /> Đang chấm...</> : <><Sparkles size={18} /> AI chấm tự luận</>}
          </Btn>
        </div>
        {!isAIEnabled() && <p className="text-xs text-amber-600 font-bold">⚠ Chưa cấu hình API Key — bạn cần chấm thủ công các câu tự luận.</p>}

        {exam.questions.map((q, i) => {
          const ans = sub.answers.find((a) => a.questionId === q.id);
          const isAuto = !AI_GRADED_TYPES.includes(q.type);
          return (
            <div key={q.id} className="border border-slate-200 rounded-xl p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="font-bold text-slate-800">Câu {i + 1}. <span className="text-xs text-slate-400">({q.points}đ)</span></p>
                <div className="flex items-center gap-1.5 shrink-0">
                  <input type="number" min={0} max={q.points} value={ans?.awardedPoints ?? 0}
                    onChange={(e) => setAwarded(q.id, Math.max(0, Math.min(q.points, Number(e.target.value))))}
                    className="w-16 px-2 py-1 text-sm border border-slate-200 rounded-lg text-center font-bold" />
                  <span className="text-xs text-slate-400">/{q.points}đ</span>
                </div>
              </div>
              {q.passage && <p className="text-xs text-slate-400 italic mt-1">{q.passage}</p>}
              <p className="text-slate-600 text-sm mt-1">{q.prompt}</p>

              <div className="mt-2 bg-slate-50 rounded-lg p-3">
                <p className="text-xs font-bold text-slate-400 mb-1">Bài làm của học sinh:</p>
                <p className="text-sm text-slate-700 whitespace-pre-wrap">{ans?.response || <span className="text-slate-300 italic">(Không trả lời)</span>}</p>
              </div>

              {isAuto ? (
                <p className={`text-xs font-bold mt-2 ${ans?.isCorrect ? 'text-emerald-600' : 'text-rose-500'}`}>
                  {ans?.isCorrect ? '✓ Đúng' : '✗ Sai'} · Đáp án: {q.correctAnswer}
                </p>
              ) : (
                ans?.aiFeedback && (
                  <div className="mt-2 bg-violet-50 rounded-lg p-3 border border-violet-100">
                    <p className="text-xs font-bold text-violet-600 flex items-center gap-1 mb-1"><Sparkles size={12} /> Nhận xét AI:</p>
                    <p className="text-sm text-violet-800">{ans.aiFeedback}</p>
                  </div>
                )
              )}
            </div>
          );
        })}

        {sub.aiOverallFeedback && (
          <div className="bg-indigo-50 rounded-xl p-4 border border-indigo-100">
            <p className="text-xs font-bold text-indigo-600 mb-1">Nhận xét tổng quan (AI):</p>
            <p className="text-sm text-indigo-800">{sub.aiOverallFeedback}</p>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Btn variant="ghost" onClick={onClose}>Đóng</Btn>
          <Btn onClick={finalize}><CheckCircle2 size={18} /> Hoàn tất chấm</Btn>
        </div>
      </div>
    </Modal>
  );
};

const round = (n: number) => Math.round(n * 100) / 100;

export default SubmissionsView;
