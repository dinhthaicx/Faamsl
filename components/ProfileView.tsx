
import React, { useState, useRef } from 'react';
import { User, Mail, Phone, ShieldCheck, Check, Camera, Shield, Key, Lock, Eye, EyeOff, UserCircle, AlertCircle } from 'lucide-react';
import { Staff } from '../types';

interface Props {
  currentUser: Staff;
  onUpdateProfile: (updated: Staff) => void;
}

const ProfileView: React.FC<Props> = ({ currentUser, onUpdateProfile }) => {
  const [formData, setFormData] = useState<Staff>(currentUser);
  const [isSaved, setIsSaved] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ current: '', new: '', confirm: '' });
  const [showPasswords, setShowPasswords] = useState({ current: false, new: false, confirm: false });
  const [pwdError, setPwdError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmitProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError('');
    setPwdSuccess(false);

    if (passwordForm.current !== currentUser.password) {
      setPwdError('Mật khẩu hiện tại không chính xác!');
      return;
    }

    if (passwordForm.new.length < 3) {
      setPwdError('Mật khẩu mới phải có ít nhất 3 ký tự!');
      return;
    }

    if (passwordForm.new !== passwordForm.confirm) {
      setPwdError('Xác nhận mật khẩu mới không khớp!');
      return;
    }

    // Cập nhật mật khẩu trong hồ sơ
    const updatedUser = { ...currentUser, password: passwordForm.new };
    onUpdateProfile(updatedUser);
    
    setPwdSuccess(true);
    setPasswordForm({ current: '', new: '', confirm: '' });
    setTimeout(() => setPwdSuccess(false), 5000);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFormData({ ...formData, avatar: reader.result as string });
      reader.readAsDataURL(file);
    }
  };

  const togglePwdVisibility = (key: keyof typeof showPasswords) => {
    setShowPasswords(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-5xl mx-auto space-y-10 pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="space-y-8">
          {/* Avatar Card */}
          <div className="bg-gray-900 p-12 rounded-[3rem] border border-gray-800 shadow-2xl flex flex-col items-center text-center">
            <div className="relative mb-8">
              <div className="w-40 h-40 bg-gray-950 rounded-[2.5rem] flex items-center justify-center font-black text-5xl text-indigo-500 shadow-inner border-4 border-gray-800 overflow-hidden">
                {formData.avatar ? <img src={formData.avatar} className="w-full h-full object-cover" /> : formData.name[0]}
              </div>
              <button onClick={() => fileInputRef.current?.click()} className="absolute -bottom-2 -right-2 bg-indigo-600 p-4 rounded-2xl shadow-xl text-white hover:scale-110 transition-all"><Camera size={20} /></button>
              <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleAvatarChange} />
            </div>
            <h3 className="text-2xl font-black text-white mb-2 uppercase tracking-tight">{formData.name}</h3>
            <div className="px-4 py-1.5 bg-gray-800 text-amber-500 rounded-full text-[10px] font-black uppercase tracking-widest border border-gray-700 mb-10"><Shield size={12} className="mr-2 inline" /> {formData.role}</div>
            <div className="w-full pt-8 border-t border-gray-800 space-y-4">
              <div className="flex justify-between text-[11px] font-black uppercase tracking-widest"><span className="text-gray-600">Username</span><span className="text-gray-300">{formData.username}</span></div>
              <div className="flex justify-between text-[11px] font-black uppercase tracking-widest"><span className="text-gray-600">Trạng thái</span><span className="text-emerald-500">Dark Engine v2</span></div>
            </div>
          </div>

          {/* Quick Help Card */}
          <div className="bg-gray-900 p-8 rounded-[2.5rem] border border-gray-800 shadow-xl opacity-60">
             <div className="flex items-center gap-4 mb-4 text-amber-500">
                <ShieldCheck size={20} />
                <h4 className="text-[11px] font-black uppercase tracking-widest">Bảo mật tài khoản</h4>
             </div>
             <p className="text-[10px] font-medium text-gray-500 leading-relaxed uppercase">Luôn giữ mật khẩu an toàn và không chia sẻ tài khoản ERP cho người khác để đảm bảo tính toàn vẹn của dữ liệu dự án.</p>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-10">
          {/* Personal Info Form */}
          <form onSubmit={handleSubmitProfile} className="bg-gray-900 p-12 rounded-[3rem] border border-gray-800 shadow-2xl space-y-10">
            <div className="flex items-center space-x-4 border-b border-gray-800 pb-8">
              <div className="p-3 bg-gray-800 text-indigo-500 rounded-2xl border border-gray-700 shadow-lg"><UserCircle size={28} /></div>
              <h3 className="text-lg font-black text-white uppercase tracking-tight">Thông tin cá nhân</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="md:col-span-2 space-y-2">
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Họ và tên hiển thị</label>
                <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-6 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none focus:border-indigo-500 text-white font-black" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Email liên hệ</label>
                <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-6 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none focus:border-indigo-500 text-white font-bold" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Số điện thoại</label>
                <input type="text" value={formData.phone || ''} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full px-6 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none focus:border-indigo-500 text-white font-black" />
              </div>
            </div>
            <div className="pt-8 border-t border-gray-800 flex items-center justify-between">
              {isSaved && <div className="text-emerald-500 font-black text-[10px] uppercase tracking-widest animate-pulse">Cập nhật hồ sơ thành công!</div>}
              <button type="submit" className="px-12 py-4 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 shadow-xl text-xs uppercase tracking-widest active:scale-95 ml-auto transition-all">CẬP NHẬT HỒ SƠ</button>
            </div>
          </form>

          {/* Change Password Form */}
          <form onSubmit={handleUpdatePassword} className="bg-gray-900 p-12 rounded-[3rem] border border-gray-800 shadow-2xl space-y-10">
            <div className="flex items-center space-x-4 border-b border-gray-800 pb-8">
              <div className="p-3 bg-gray-800 text-rose-500 rounded-2xl border border-gray-700 shadow-lg"><Lock size={28} /></div>
              <h3 className="text-lg font-black text-white uppercase tracking-tight">Thay đổi mật khẩu</h3>
            </div>
            
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Mật khẩu hiện tại</label>
                <div className="relative">
                   <input 
                    type={showPasswords.current ? "text" : "password"} 
                    value={passwordForm.current} 
                    onChange={e => setPasswordForm({...passwordForm, current: e.target.value})}
                    className="w-full px-6 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none focus:border-rose-500 text-white font-black" 
                  />
                  <button type="button" onClick={() => togglePwdVisibility('current')} className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors">
                    {showPasswords.current ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Mật khẩu mới</label>
                  <div className="relative">
                    <input 
                      type={showPasswords.new ? "text" : "password"} 
                      value={passwordForm.new} 
                      onChange={e => setPasswordForm({...passwordForm, new: e.target.value})}
                      className="w-full px-6 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none focus:border-rose-500 text-white font-black" 
                    />
                    <button type="button" onClick={() => togglePwdVisibility('new')} className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors">
                      {showPasswords.new ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Xác nhận mật khẩu mới</label>
                  <div className="relative">
                    <input 
                      type={showPasswords.confirm ? "text" : "password"} 
                      value={passwordForm.confirm} 
                      onChange={e => setPasswordForm({...passwordForm, confirm: e.target.value})}
                      className="w-full px-6 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none focus:border-rose-500 text-white font-black" 
                    />
                    <button type="button" onClick={() => togglePwdVisibility('confirm')} className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors">
                      {showPasswords.confirm ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {pwdError && (
              <div className="flex items-center gap-3 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-500 text-[11px] font-black uppercase tracking-widest">
                <AlertCircle size={16} /> {pwdError}
              </div>
            )}

            {pwdSuccess && (
              <div className="flex items-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-500 text-[11px] font-black uppercase tracking-widest">
                <Check size={16} strokeWidth={4} /> Mật khẩu đã được thay đổi thành công!
              </div>
            )}

            <div className="pt-8 border-t border-gray-800 flex justify-end">
              <button type="submit" className="px-12 py-4 bg-gray-800 hover:bg-rose-600 text-gray-400 hover:text-white font-black rounded-2xl shadow-xl text-xs uppercase tracking-widest active:scale-95 transition-all">ĐỔI MẬT KHẨU</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfileView;
