import React, { useMemo, useState } from 'react';
import {
  GraduationCap, LogOut, FileText, Clock, CheckCircle2, PlayCircle, Loader2, Sparkles, Award,
} from 'lucide-react';
import { Store } from '../../App';
import { User, Exam, Submission, Assignment, AI_GRADED_TYPES } from '../../types';
import { Btn, SubjectBadge } from '../shared/ui';
import ExamTaker from './ExamTaker';
import ResultView from './ResultView';
import { gradeAnswer, generateOverallFeedback, isAIEnabled } from '../../services/geminiService';

const round = (n: number) => Math.round(n * 100) / 100;

const StudentApp: React.FC<{ store: Store; me: User; onLogout: () => void }> = ({ store, me, onLogout }) => {
  const [taking, setTaking] = useState<{ exam: Exam; assignment: Assignment } | null>(null);
  const [viewing, setViewing] = useState<Submission | null>(null);
  const [grading, setGrading] = useState(false);

  const myClass = store.classes.find((c) => c.id === me.classId);

  // Bài được giao cho lớp của học sinh
  const assignments = useMemo(
    () => store.assignments.filter((a) => a.classId === me.classId),
    [store.assignments, me.classId],
  );
  const mySubs = store.submissions.filter((s) => s.studentId === me.id);
  const examById = (id: string) => store.exams.find((e) => e.id === id);
  const submissionFor = (examId: string) => mySubs.find((s) => s.examId === examId);

  const pending = assignments.filter((a) => !submissionFor(a.examId));
  const done = assignments.filter((a) => submissionFor(a.examId));

  const handleSubmit = async (submission: Submission) => {
    // Lưu ngay
    let all = [...store.submissions, submission];
    store.setSubmissions(all);
    setTaking(null);

    // Tự động chấm phần AI nếu có và đã cấu hình
    const exam = examById(submission.examId);
    const hasAI = exam?.questions.some((q) => AI_GRADED_TYPES.includes(q.type));
    if (exam && hasAI && isAIEnabled()) {
      setGrading(true);
      let working = { ...submission, answers: [...submission.answers] };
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
      store.setSubmissions(all.map((s) => (s.id === working.id ? working : s)));
      setGrading(false);
      setViewing(working);
    } else {
      // Toàn trắc nghiệm: đã có điểm ngay
      setViewing(submission);
    }
  };

  if (taking) {
    return (
      <ExamTaker
        exam={taking.exam}
        studentId={me.id}
        studentName={me.name}
        classId={me.classId}
        assignmentId={taking.assignment.id}
        onSubmit={handleSubmit}
        onCancel={() => setTaking(null)}
      />
    );
  }

  const avg = done.length
    ? round(done.reduce((s, a) => { const sub = submissionFor(a.examId)!; return s + (sub.score / sub.maxScore) * 10; }, 0) / done.length)
    : 0;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-4 lg:px-8 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-xl flex items-center justify-center">
            <GraduationCap className="text-white" size={22} />
          </div>
          <div>
            <p className="font-black text-slate-800 leading-tight">EduExam AI</p>
            <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-wide">Học sinh · {myClass?.name || 'Chưa có lớp'}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden sm:block text-sm font-bold text-slate-600">{me.name}</span>
          <button onClick={onLogout} className="p-2.5 rounded-xl bg-rose-50 text-rose-500 hover:bg-rose-100"><LogOut size={18} /></button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-4 lg:p-8 space-y-7">
        <div>
          <h1 className="text-2xl font-black text-slate-800">Xin chào, {me.name}! 📚</h1>
          <p className="text-slate-500 font-medium">Hoàn thành các bài kiểm tra được giao và xem điểm của bạn.</p>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 text-center">
            <p className="text-3xl font-black text-amber-500">{pending.length}</p>
            <p className="text-xs font-bold text-slate-400 uppercase mt-1">Cần làm</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-5 text-center">
            <p className="text-3xl font-black text-emerald-500">{done.length}</p>
            <p className="text-xs font-bold text-slate-400 uppercase mt-1">Đã làm</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-5 text-center">
            <p className="text-3xl font-black text-indigo-500 flex items-center justify-center gap-1"><Award size={24} />{avg || '–'}</p>
            <p className="text-xs font-bold text-slate-400 uppercase mt-1">Điểm TB (/10)</p>
          </div>
        </div>

        {grading && (
          <div className="bg-violet-50 border border-violet-200 rounded-2xl p-4 flex items-center gap-3">
            <Loader2 className="animate-spin text-violet-600" size={20} />
            <p className="text-sm font-bold text-violet-700">AI đang chấm bài của bạn...</p>
          </div>
        )}

        {/* Bài cần làm */}
        <section>
          <h2 className="font-black text-slate-800 mb-3 flex items-center gap-2"><Clock size={18} className="text-amber-500" /> Bài cần làm ({pending.length})</h2>
          {pending.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-8 text-center text-slate-400 text-sm">
              Tuyệt vời! Bạn đã hoàn thành mọi bài được giao. 🎉
            </div>
          ) : (
            <div className="space-y-3">
              {pending.map((a) => {
                const exam = examById(a.examId);
                if (!exam) return null;
                const overdue = a.dueDate && new Date(a.dueDate) < new Date();
                return (
                  <div key={a.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <SubjectBadge subject={exam.subject} skill={exam.skill} />
                        {a.dueDate && <span className={`text-xs font-bold ${overdue ? 'text-rose-500' : 'text-slate-400'}`}>Hạn: {new Date(a.dueDate).toLocaleDateString('vi-VN')}</span>}
                      </div>
                      <p className="font-black text-slate-800">{exam.title}</p>
                      <p className="text-xs text-slate-400 font-medium mt-0.5">{exam.questions.length} câu · {exam.durationMinutes} phút</p>
                    </div>
                    <Btn onClick={() => setTaking({ exam, assignment: a })} className="bg-emerald-600 hover:bg-emerald-700"><PlayCircle size={18} /> Làm bài</Btn>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Bài đã làm */}
        <section>
          <h2 className="font-black text-slate-800 mb-3 flex items-center gap-2"><CheckCircle2 size={18} className="text-emerald-500" /> Bài đã làm ({done.length})</h2>
          {done.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-8 text-center text-slate-400 text-sm">Chưa có bài nào hoàn thành.</div>
          ) : (
            <div className="space-y-3">
              {done.map((a) => {
                const exam = examById(a.examId);
                const sub = submissionFor(a.examId)!;
                if (!exam) return null;
                const pct = sub.maxScore ? (sub.score / sub.maxScore) : 0;
                const grade10 = round(pct * 10);
                return (
                  <div key={a.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1"><SubjectBadge subject={exam.subject} skill={exam.skill} />
                        {sub.status === 'submitted'
                          ? <span className="text-xs font-bold text-amber-600">Chờ giáo viên chấm</span>
                          : <span className="text-xs font-bold text-emerald-600">Đã có điểm</span>}
                      </div>
                      <p className="font-black text-slate-800">{exam.title}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className={`text-2xl font-black ${grade10 >= 5 ? 'text-emerald-600' : 'text-rose-500'}`}>{grade10}<span className="text-sm text-slate-400">/10</span></p>
                      </div>
                      <Btn variant="soft" onClick={() => setViewing(sub)}>Xem bài</Btn>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {viewing && (
        <ResultView submission={viewing} exam={examById(viewing.examId)!} onClose={() => setViewing(null)} />
      )}
    </div>
  );
};

export default StudentApp;
