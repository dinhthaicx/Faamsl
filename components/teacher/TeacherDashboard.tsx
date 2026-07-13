import React from 'react';
import { Users, FileText, ClipboardCheck, GraduationCap, Sparkles, ArrowRight } from 'lucide-react';
import { Store } from '../../App';
import { User } from '../../types';
import { StatCard, SubjectBadge } from '../shared/ui';
import { isAIEnabled } from '../../services/geminiService';

const TeacherDashboard: React.FC<{
  store: Store;
  me: User;
  onNavigate: (t: 'classes' | 'exams' | 'submissions') => void;
}> = ({ store, me, onNavigate }) => {
  const myClasses = store.classes.filter((c) => c.teacherId === me.id);
  const myExams = store.exams.filter((e) => e.teacherId === me.id);
  const myClassIds = myClasses.map((c) => c.id);
  const myStudents = store.users.filter(
    (u) => u.role === 'student' && u.classId && myClassIds.includes(u.classId),
  );
  const relevantSubs = store.submissions.filter((s) =>
    myExams.some((e) => e.id === s.examId),
  );
  const pendingGrade = relevantSubs.filter((s) => s.status === 'submitted').length;

  return (
    <div className="max-w-6xl mx-auto space-y-7">
      <div>
        <h1 className="text-2xl font-black text-slate-800">Xin chào, {me.name}! 👋</h1>
        <p className="text-slate-500 font-medium">Đây là tổng quan hoạt động giảng dạy của bạn.</p>
      </div>

      {!isAIEnabled() && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
          <Sparkles className="text-amber-500 mt-0.5 shrink-0" size={20} />
          <p className="text-sm text-amber-800 font-medium">
            Tính năng <b>AI tạo đề & chấm bài</b> cần khóa Gemini API. Hãy đặt biến
            <code className="mx-1 px-1.5 py-0.5 bg-amber-100 rounded">GEMINI_API_KEY</code>
            (file <code className="px-1 bg-amber-100 rounded">.env.local</code>) rồi chạy lại. Bạn vẫn có thể tạo đề thủ công.
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<Users className="text-white" size={22} />} color="bg-indigo-500" label="Lớp học" value={myClasses.length} />
        <StatCard icon={<GraduationCap className="text-white" size={22} />} color="bg-emerald-500" label="Học sinh" value={myStudents.length} />
        <StatCard icon={<FileText className="text-white" size={22} />} color="bg-violet-500" label="Đề thi" value={myExams.length} />
        <StatCard icon={<ClipboardCheck className="text-white" size={22} />} color="bg-rose-500" label="Chờ chấm" value={pendingGrade} />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <button onClick={() => onNavigate('classes')} className="text-left bg-white border border-slate-200 rounded-2xl p-5 hover:border-indigo-300 hover:shadow-md transition-all group">
          <Users className="text-indigo-500 mb-3" size={24} />
          <p className="font-black text-slate-800 flex items-center gap-2">Quản lý lớp & học sinh <ArrowRight size={16} className="opacity-0 group-hover:opacity-100 transition" /></p>
          <p className="text-sm text-slate-500 mt-1">Tạo lớp, thêm danh sách học sinh và cấp tài khoản.</p>
        </button>
        <button onClick={() => onNavigate('exams')} className="text-left bg-white border border-slate-200 rounded-2xl p-5 hover:border-indigo-300 hover:shadow-md transition-all group">
          <Sparkles className="text-violet-500 mb-3" size={24} />
          <p className="font-black text-slate-800 flex items-center gap-2">Tạo đề thi bằng AI <ArrowRight size={16} className="opacity-0 group-hover:opacity-100 transition" /></p>
          <p className="text-sm text-slate-500 mt-1">Ra lệnh cho AI soạn đề Toán, Tiếng Việt, Tiếng Anh.</p>
        </button>
        <button onClick={() => onNavigate('submissions')} className="text-left bg-white border border-slate-200 rounded-2xl p-5 hover:border-indigo-300 hover:shadow-md transition-all group">
          <ClipboardCheck className="text-rose-500 mb-3" size={24} />
          <p className="font-black text-slate-800 flex items-center gap-2">Chấm bài & xem điểm <ArrowRight size={16} className="opacity-0 group-hover:opacity-100 transition" /></p>
          <p className="text-sm text-slate-500 mt-1">AI tự chấm trắc nghiệm và tự luận, bạn duyệt lại.</p>
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-5">
        <h3 className="font-black text-slate-800 mb-4">Đề thi gần đây</h3>
        {myExams.length === 0 ? (
          <p className="text-sm text-slate-400 py-6 text-center">Chưa có đề thi nào. Hãy tạo đề đầu tiên!</p>
        ) : (
          <div className="space-y-2">
            {myExams.slice(-5).reverse().map((e) => (
              <div key={e.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50">
                <div className="flex items-center gap-3 min-w-0">
                  <SubjectBadge subject={e.subject} skill={e.skill} />
                  <span className="font-bold text-slate-700 truncate">{e.title}</span>
                </div>
                <span className="text-xs text-slate-400 font-medium shrink-0">{e.questions.length} câu</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherDashboard;
