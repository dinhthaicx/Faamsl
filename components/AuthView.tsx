import React, { useState } from 'react';
import { GraduationCap, LogIn, UserPlus, Lock, User, Mail, Loader2, BookOpenCheck } from 'lucide-react';
import { User as AppUser } from '../types';
import { uid } from '../services/database';

interface Props {
  users: AppUser[];
  onLogin: (user: AppUser) => void;
  onRegisterTeacher: (user: AppUser) => void;
}

const AuthView: React.FC<Props> = ({ users, onLogin, onRegisterTeacher }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '', username: '', password: '', email: '', confirm: '',
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));

    if (mode === 'login') {
      const u = users.find(
        (x) => x.username.toLowerCase() === form.username.toLowerCase() && x.password === form.password,
      );
      if (u) onLogin(u);
      else setError('Sai tên đăng nhập hoặc mật khẩu!');
    } else {
      if (form.password !== form.confirm) setError('Mật khẩu xác nhận không khớp!');
      else if (users.some((x) => x.username.toLowerCase() === form.username.toLowerCase()))
        setError('Tên đăng nhập đã tồn tại!');
      else {
        onRegisterTeacher({
          id: uid('u-'),
          name: form.name,
          username: form.username,
          password: form.password,
          email: form.email,
          role: 'teacher',
          createdAt: new Date().toISOString(),
        });
        setMode('login');
        setError('');
        alert('Đăng ký giáo viên thành công! Vui lòng đăng nhập.');
      }
    }
    setLoading(false);
  };

  const ic = 'absolute left-4 top-1/2 -translate-y-1/2 text-slate-400';
  const inp =
    'w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-indigo-500 focus:bg-white text-slate-800 font-medium text-sm transition-all';

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-emerald-50 relative overflow-hidden px-4">
      <div className="absolute top-[-10%] left-[-5%] w-[35%] h-[35%] bg-indigo-300/30 blur-[120px] rounded-full" />
      <div className="absolute bottom-[-10%] right-[-5%] w-[35%] h-[35%] bg-emerald-300/30 blur-[120px] rounded-full" />

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-3xl flex items-center justify-center mx-auto mb-5 shadow-2xl shadow-indigo-500/30">
            <GraduationCap className="text-white" size={42} />
          </div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight mb-1">EduExam AI</h1>
          <p className="text-slate-500 text-sm font-semibold">
            Tạo đề thi · Tổ chức thi · Chấm bài bằng AI
          </p>
        </div>

        <div className="bg-white border border-slate-100 rounded-[2rem] p-8 shadow-xl shadow-slate-200/60">
          <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-7">
            <button
              onClick={() => { setMode('login'); setError(''); }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-wide transition-all ${
                mode === 'login' ? 'bg-white text-indigo-600 shadow' : 'text-slate-400'
              }`}
            >
              Đăng nhập
            </button>
            <button
              onClick={() => { setMode('register'); setError(''); }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-wide transition-all ${
                mode === 'register' ? 'bg-white text-indigo-600 shadow' : 'text-slate-400'
              }`}
            >
              Đăng ký Giáo viên
            </button>
          </div>

          <form onSubmit={submit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div className="relative">
                  <User className={ic} size={18} />
                  <input required placeholder="Họ và tên" className={inp}
                    value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="relative">
                  <Mail className={ic} size={18} />
                  <input required type="email" placeholder="Email" className={inp}
                    value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
              </>
            )}
            <div className="relative">
              <User className={ic} size={18} />
              <input required placeholder="Tên đăng nhập" className={inp}
                value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
            </div>
            <div className="relative">
              <Lock className={ic} size={18} />
              <input required type="password" placeholder="Mật khẩu" className={inp}
                value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            {mode === 'register' && (
              <div className="relative">
                <Lock className={ic} size={18} />
                <input required type="password" placeholder="Xác nhận mật khẩu" className={inp}
                  value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} />
              </div>
            )}

            {error && <p className="text-rose-500 text-xs font-bold text-center">{error}</p>}

            <button type="submit" disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-90 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-indigo-500/25 transition-all active:scale-95 flex items-center justify-center gap-2.5">
              {loading ? <Loader2 className="animate-spin" size={20} /> : (
                <>
                  {mode === 'login' ? <LogIn size={18} /> : <UserPlus size={18} />}
                  <span>{mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'}</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 flex items-start gap-2.5 text-slate-400">
            <BookOpenCheck size={16} className="mt-0.5 shrink-0" />
            <p className="text-[11px] leading-relaxed">
              Giáo viên tự đăng ký tài khoản. Học sinh đăng nhập bằng tài khoản do giáo viên tạo trong lớp.
            </p>
          </div>
        </div>

        <p className="text-center text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-7">
          © 2026 EduExam AI · Nền tảng thi trực tuyến
        </p>
      </div>
    </div>
  );
};

export default AuthView;
