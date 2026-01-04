
import React, { useState } from 'react';
import { UserPlus, Mail, Shield, X, Check, Edit2, Trash2, Lock, ShieldAlert, Users, Eye, EyeOff, UserCheck, CheckCircle2, Circle, Zap, DollarSign } from 'lucide-react';
import { Staff, Permissions } from '../types';

interface Props {
  staff: Staff[];
  setStaff: React.Dispatch<React.SetStateAction<Staff[]>>;
  currentUser: Staff;
}

const StaffView: React.FC<Props> = ({ staff, setStaff, currentUser }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [showPwd, setShowPwd] = useState(false);
  
  const defaultPermissions: Permissions = {
    canViewDashboard: true,
    canManageCategories: false,
    canManageDevices: false,
    canManageCustomers: true,
    canManageQuotes: true,
    canManageSettings: false,
    canManageStaff: false,
    canManageProjects: true,
    canManageMasterStages: false,
    canManageTechnicalProgress: false,
    canManageFinancialProgress: false
  };

  const [formData, setFormData] = useState<Partial<Staff>>({
    name: '',
    username: '',
    password: '',
    email: '',
    role: 'Nhân viên',
    permissions: defaultPermissions
  });

  const canManageStaff = currentUser.permissions.canManageStaff;

  const handleOpenModal = (person?: Staff) => {
    if (!canManageStaff) return;
    if (person) {
      setEditingStaff(person);
      setFormData(person);
    } else {
      setEditingStaff(null);
      setFormData({
        name: '',
        username: '',
        password: '',
        email: '',
        role: 'Nhân viên',
        permissions: defaultPermissions
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.name?.trim() || !formData.username?.trim() || !formData.password?.trim()) {
      alert('Điền đầy đủ thông tin!');
      return;
    }
    if (editingStaff) {
      setStaff(prev => prev.map(s => s.id === editingStaff.id ? { ...s, ...formData } as Staff : s));
    } else {
      setStaff(prev => [...prev, { id: 's-' + Math.random().toString(36).substr(2, 5), ...formData } as Staff]);
    }
    setIsModalOpen(false);
  };

  const togglePermission = (key: keyof Permissions) => {
    if (formData.role === 'Admin') return;
    setFormData(prev => ({
      ...prev,
      permissions: { ...prev.permissions!, [key]: !prev.permissions![key] }
    }));
  };

  const permissionLabels: {key: keyof Permissions, label: string, icon?: any}[] = [
    { key: 'canViewDashboard', label: 'Dashboard' },
    { key: 'canManageProjects', label: 'Dự án Solar' },
    { key: 'canManageTechnicalProgress', label: 'Tiến độ thi công', icon: Zap },
    { key: 'canManageFinancialProgress', label: 'Tài chính dự án', icon: DollarSign },
    { key: 'canManageCategories', label: 'Danh mục' },
    { key: 'canManageDevices', label: 'Kho thiết bị' },
    { key: 'canManageCustomers', label: 'Khách hàng' },
    { key: 'canManageQuotes', label: 'Lập báo giá' },
    { key: 'canManageSettings', label: 'Cài đặt' },
    { key: 'canManageStaff', label: 'Nhân sự' },
  ];

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight uppercase">Nhân sự & Phân quyền</h2>
          <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest mt-1">Hệ thống phân cấp FAAM SOLAR</p>
        </div>
        {canManageStaff && (
          <button 
            onClick={() => handleOpenModal()}
            className="flex items-center space-x-3 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-2xl font-black shadow-xl transition-all text-xs uppercase tracking-widest"
          >
            <UserPlus size={18} />
            <span>Thêm tài khoản</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {staff.map(person => (
          <div key={person.id} className="bg-gray-900 p-10 rounded-[2.5rem] border border-gray-800 shadow-2xl group relative hover:border-gray-700 transition-all">
            {canManageStaff && (
              <div className="absolute top-6 right-6 flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => handleOpenModal(person)} className="p-2 text-gray-500 hover:text-indigo-400"><Edit2 size={16} /></button>
                <button onClick={() => setStaff(prev => prev.filter(s => s.id !== person.id))} className="p-2 text-gray-500 hover:text-rose-500"><Trash2 size={16} /></button>
              </div>
            )}
            
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-6">
                <div className={`w-24 h-24 rounded-[2rem] flex items-center justify-center font-black text-3xl shadow-2xl border-4 border-gray-950 ${person.role === 'Admin' ? 'bg-amber-500/10 text-amber-500' : 'bg-indigo-500/10 text-indigo-500'}`}>
                  {person.avatar ? <img src={person.avatar} className="w-full h-full object-cover rounded-[2rem]" /> : person.name[0]}
                </div>
                <div className={`absolute -bottom-1 -right-1 p-2 rounded-xl shadow-xl border-2 border-gray-950 ${person.role === 'Admin' ? 'bg-amber-500 text-white' : 'bg-indigo-500 text-white'}`}>
                  {person.role === 'Admin' ? <Shield size={16} /> : <Users size={16} />}
                </div>
              </div>

              <h3 className="text-xl font-black text-white mb-1 uppercase tracking-tight">{person.name}</h3>
              <p className={`text-[10px] font-black uppercase tracking-[0.2em] mb-6 ${person.role === 'Admin' ? 'text-amber-500' : 'text-indigo-500'}`}>{person.role}</p>

              <div className="w-full pt-6 border-t border-gray-800">
                 <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-4">Permissions:</p>
                 <div className="flex flex-wrap gap-1.5 justify-center">
                   {permissionLabels.map(p => person.permissions[p.key] && (
                     <span key={p.key} className="px-3 py-1 bg-gray-800 text-gray-400 rounded-lg text-[8px] font-black uppercase tracking-widest border border-gray-700 flex items-center gap-1">
                       {p.icon && <p.icon size={8}/>} {p.label}
                     </span>
                   ))}
                 </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-950/90 backdrop-blur-md z-[300] flex items-center justify-center p-4">
          <div className="bg-gray-900 w-full max-w-4xl rounded-[2.5rem] shadow-2xl border border-gray-800 flex flex-col max-h-[94vh] animate-in zoom-in-95">
            <div className="px-10 py-6 border-b border-gray-800 flex justify-between items-center bg-gray-900/50">
              <h3 className="text-xl font-black text-white uppercase tracking-tight">Cấu hình Nhân sự</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-white"><X size={24} /></button>
            </div>
            <div className="p-10 overflow-y-auto grid grid-cols-1 lg:grid-cols-2 gap-10">
               <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Họ tên nhân viên *</label>
                    <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none focus:border-indigo-500 text-white font-bold" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Username *</label>
                      <input type="text" value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none text-white font-black" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Mật khẩu *</label>
                      <input type={showPwd ? "text" : "password"} value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none text-white font-black" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Vai trò</label>
                    <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value as any})} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none font-black text-indigo-400">
                      <option value="Nhân viên">Nhân viên</option>
                      <option value="Admin">Admin (Toàn quyền)</option>
                    </select>
                  </div>
               </div>
               <div className="bg-gray-950 p-8 rounded-[2rem] border border-gray-800 space-y-4">
                  <h4 className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-4">Phân quyền chi tiết:</h4>
                  <div className="grid grid-cols-1 gap-2">
                    {permissionLabels.map(p => (
                      <button key={p.key} onClick={() => togglePermission(p.key)} className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${formData.permissions?.[p.key] ? 'bg-gray-900 border-indigo-500/50 text-white shadow-xl shadow-indigo-500/5' : 'bg-transparent border-gray-800 text-gray-600 opacity-40'}`}>
                         <span className="text-[10px] font-black uppercase tracking-tight">{p.label}</span>
                         {formData.permissions?.[p.key] ? <CheckCircle2 size={16} className="text-indigo-500" /> : <Circle size={16} />}
                      </button>
                    ))}
                  </div>
               </div>
            </div>
            <div className="px-10 py-8 border-t border-gray-800 bg-gray-900/50 flex justify-end gap-3 rounded-b-[2.5rem]">
               <button onClick={() => setIsModalOpen(false)} className="px-6 py-2.5 text-gray-500 font-black text-[10px] uppercase">Hủy</button>
               <button onClick={handleSave} className="px-12 py-3 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 shadow-xl text-xs uppercase tracking-widest active:scale-95">Lưu tài khoản</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffView;
