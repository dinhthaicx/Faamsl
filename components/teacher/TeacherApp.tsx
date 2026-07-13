import React, { useState } from 'react';
import {
  LayoutDashboard, Users, FileText, ClipboardCheck, LogOut, GraduationCap, Menu, X,
} from 'lucide-react';
import { Store } from '../../App';
import { User } from '../../types';
import TeacherDashboard from './TeacherDashboard';
import ClassManager from './ClassManager';
import ExamsView from './ExamsView';
import SubmissionsView from './SubmissionsView';

type Tab = 'dashboard' | 'classes' | 'exams' | 'submissions';

const nav: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Tổng quan', icon: <LayoutDashboard size={20} /> },
  { id: 'classes', label: 'Lớp học', icon: <Users size={20} /> },
  { id: 'exams', label: 'Đề thi', icon: <FileText size={20} /> },
  { id: 'submissions', label: 'Bài nộp & Chấm', icon: <ClipboardCheck size={20} /> },
];

const TeacherApp: React.FC<{ store: Store; me: User; onLogout: () => void }> = ({
  store, me, onLogout,
}) => {
  const [tab, setTab] = useState<Tab>('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);

  const Sidebar = (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col h-full">
      <div className="p-6 flex items-center gap-3 border-b border-slate-100">
        <div className="w-11 h-11 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/25">
          <GraduationCap className="text-white" size={24} />
        </div>
        <div>
          <p className="font-black text-slate-800 leading-tight">EduExam AI</p>
          <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-wide">Giáo viên</p>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1.5">
        {nav.map((n) => (
          <button
            key={n.id}
            onClick={() => { setTab(n.id); setMobileOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              tab === n.id
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                : 'text-slate-500 hover:bg-slate-100'
            }`}
          >
            {n.icon}
            {n.label}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-100">
        <div className="flex items-center gap-3 px-2 mb-3">
          <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center font-black text-indigo-600">
            {me.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-700 truncate">{me.name}</p>
            <p className="text-[11px] text-slate-400 truncate">@{me.username}</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold text-rose-500 hover:bg-rose-50 transition-all"
        >
          <LogOut size={18} /> Đăng xuất
        </button>
      </div>
    </aside>
  );

  return (
    <div className="h-screen flex bg-slate-50 text-slate-800 overflow-hidden">
      <div className="hidden lg:block">{Sidebar}</div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setMobileOpen(false)} />
          <div className="relative z-50">{Sidebar}</div>
        </div>
      )}

      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="lg:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200">
          <button onClick={() => setMobileOpen(true)} className="p-2 rounded-lg bg-slate-100">
            <Menu size={20} />
          </button>
          <span className="font-black">EduExam AI</span>
          <button onClick={onLogout} className="p-2 rounded-lg bg-rose-50 text-rose-500">
            <LogOut size={18} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-6 lg:p-8">
          {tab === 'dashboard' && <TeacherDashboard store={store} me={me} onNavigate={setTab} />}
          {tab === 'classes' && <ClassManager store={store} me={me} />}
          {tab === 'exams' && <ExamsView store={store} me={me} />}
          {tab === 'submissions' && <SubmissionsView store={store} me={me} />}
        </div>
      </main>
    </div>
  );
};

export default TeacherApp;
