
import React, { useState } from 'react';
import { Sun, LogIn, UserPlus, Lock, User, Mail, ShieldCheck, Loader2 } from 'lucide-react';
import { Staff, Permissions } from '../types';

interface Props {
  onLogin: (staff: Staff) => void;
  staffList: Staff[];
  onRegisterAdmin: (staff: Staff) => void;
}

const AuthView: React.FC<Props> = ({ onLogin, staffList, onRegisterAdmin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    password: '',
    email: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Mô phỏng độ trễ xử lý
    await new Promise(resolve => setTimeout(resolve, 800));

    if (isLogin) {
      const user = staffList.find(s => s.username === formData.username && s.password === formData.password);
      if (user) {
        onLogin(user);
      } else {
        setError('Tên đăng nhập hoặc mật khẩu không chính xác!');
      }
    } else {
      if (formData.password !== formData.confirmPassword) {
        setError('Mật khẩu xác nhận không khớp!');
      } else if (staffList.some(s => s.username === formData.username)) {
        setError('Tên đăng nhập đã tồn tại!');
      } else {
        const newAdmin: Staff = {
          id: 's-' + Math.random().toString(36).substr(2, 5),
          name: formData.name,
          username: formData.username,
          password: formData.password,
          email: formData.email,
          role: 'Admin',
          // Fixed: Added missing technical and financial progress permissions
          permissions: {
            canViewDashboard: true, canManageCategories: true, canManageDevices: true,
            canManageCustomers: true, canManageQuotes: true, canManageSettings: true,
            canManageStaff: true, canManageProjects: true, canManageMasterStages: true,
            canManageTechnicalProgress: true, canManageFinancialProgress: true
          }
        };
        onRegisterAdmin(newAdmin);
        setIsLogin(true);
        alert('Đăng ký tài khoản Quản trị thành công! Vui lòng đăng nhập.');
      }
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-950 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-amber-500/10 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-500/10 blur-[120px] rounded-full"></div>

      <div className="w-full max-w-md p-8 relative z-10 animate-in fade-in zoom-in duration-500">
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-amber-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-amber-500/20">
            <Sun className="text-white fill-white" size={40} />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tighter uppercase mb-2">FAAM SOLAR ERP</h1>
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">Hệ thống quản lý năng lượng sạch</p>
        </div>

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-8 shadow-2xl">
          <div className="flex bg-slate-900/50 p-1.5 rounded-2xl mb-8">
            <button 
              onClick={() => setIsLogin(true)} 
              className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${isLogin ? 'bg-amber-500 text-white shadow-lg' : 'text-slate-400'}`}
            >
              Đăng nhập
            </button>
            <button 
              onClick={() => setIsLogin(false)} 
              className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${!isLogin ? 'bg-amber-500 text-white shadow-lg' : 'text-slate-400'}`}
            >
              Đăng ký Admin
            </button>
          </div>

          <form onSubmit={handleAuth} className="space-y-5">
            {!isLogin && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Họ và tên</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                  <input 
                    required type="text" 
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    placeholder="VD: Nguyễn Văn A" 
                    className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl outline-none focus:border-amber-500 text-white font-bold transition-all text-sm" 
                  />
                </div>
              </div>
            )}

            {!isLogin && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                  <input 
                    required type="email" 
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    placeholder="admin@faamsolar.vn" 
                    className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl outline-none focus:border-amber-500 text-white font-bold transition-all text-sm" 
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Tên đăng nhập</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input 
                  required type="text" 
                  value={formData.username}
                  onChange={e => setFormData({...formData, username: e.target.value})}
                  placeholder="Username" 
                  className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl outline-none focus:border-amber-500 text-white font-bold transition-all text-sm" 
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Mật khẩu</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input 
                  required type="password" 
                  value={formData.password}
                  onChange={e => setFormData({...formData, password: e.target.value})}
                  placeholder="••••••••" 
                  className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl outline-none focus:border-amber-500 text-white font-bold transition-all text-sm" 
                />
              </div>
            </div>

            {!isLogin && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Xác nhận mật khẩu</label>
                <div className="relative">
                  <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                  <input 
                    required type="password" 
                    value={formData.confirmPassword}
                    onChange={e => setFormData({...formData, confirmPassword: e.target.value})}
                    placeholder="••••••••" 
                    className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl outline-none focus:border-amber-500 text-white font-bold transition-all text-sm" 
                  />
                </div>
              </div>
            )}

            {error && <p className="text-rose-500 text-[11px] font-bold text-center px-4 animate-bounce">{error}</p>}

            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-5 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl font-black text-xs uppercase tracking-[0.3em] shadow-xl shadow-amber-500/20 transition-all active:scale-95 flex items-center justify-center space-x-3"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <>
                  {isLogin ? <LogIn size={20} /> : <UserPlus size={20} />}
                  <span>{isLogin ? 'Đăng nhập ngay' : 'Tạo tài khoản Admin'}</span>
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-8">
          © 2025 FAAM SOLAR ENERGY SOLUTIONS
        </p>
      </div>
    </div>
  );
};

export default AuthView;
