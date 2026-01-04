
import React, { useState } from 'react';
import { UserPlus, Search, Phone, MapPin, Trash2, Edit2, UserSquare2, X, Check, History } from 'lucide-react';
import { Customer, Staff } from '../types';

interface Props {
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  currentUser: Staff;
}

const CustomerView: React.FC<Props> = ({ customers, setCustomers, currentUser }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [formData, setFormData] = useState<Partial<Customer>>({});

  const canManage = currentUser.permissions.canManageCustomers || currentUser.role === 'Admin';
  const filteredCustomers = customers.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.phone.includes(searchTerm));

  const handleOpenModal = (cus?: Customer) => {
    if (!canManage) return;
    if (cus) {
      setEditingCustomer(cus);
      setFormData(cus);
    } else {
      setEditingCustomer(null);
      setFormData({ name: '', phone: '', address: '', note: '' });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.name?.trim() || !formData.phone?.trim()) return;
    if (editingCustomer) {
      setCustomers(prev => prev.map(c => c.id === editingCustomer.id ? { ...c, ...formData } as Customer : c));
    } else {
      setCustomers(prev => [{ id: 'cus-' + Math.random().toString(36).substr(2, 5), name: formData.name!, phone: formData.phone!, address: formData.address || '', note: formData.note, createdAt: new Date().toLocaleDateString('vi-VN') }, ...prev]);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-10">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight uppercase">Danh sách Khách hàng</h2>
          <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest mt-1">Cơ sở dữ liệu đối tác FAAM SOLAR</p>
        </div>
        <div className="flex flex-wrap gap-3 w-full lg:w-auto">
          <div className="relative flex-1 lg:min-w-[350px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
            <input type="text" placeholder="Tìm tên hoặc số điện thoại..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-gray-900 border border-gray-800 rounded-2xl outline-none focus:border-amber-500 shadow-xl text-sm font-bold text-gray-200" />
          </div>
          {canManage && (
            <button onClick={() => handleOpenModal()} className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl font-black shadow-xl shadow-indigo-500/20 text-xs uppercase tracking-widest">
              <UserPlus size={18} />
              <span>Thêm khách hàng</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredCustomers.map(cus => (
          <div key={cus.id} className="bg-gray-900 p-8 rounded-[2.5rem] border border-gray-800 shadow-2xl hover:border-gray-700 transition-all group">
            <div className="flex justify-between items-start mb-6">
              <div className="p-4 bg-gray-800 text-gray-500 group-hover:bg-amber-500 group-hover:text-white transition-all rounded-2xl border border-gray-700 shadow-lg"><UserSquare2 size={24} /></div>
              {canManage && (
                <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-all">
                  <button onClick={() => handleOpenModal(cus)} className="p-2 text-gray-500 hover:text-amber-500"><Edit2 size={16} /></button>
                  <button onClick={() => setCustomers(prev => prev.filter(c => c.id !== cus.id))} className="p-2 text-gray-500 hover:text-rose-500"><Trash2 size={16} /></button>
                </div>
              )}
            </div>
            <h3 className="text-lg font-black text-white mb-6 uppercase tracking-tight">{cus.name}</h3>
            <div className="space-y-3 mb-8">
              <div className="flex items-center text-gray-400 text-xs font-bold uppercase"><Phone size={14} className="mr-3 text-amber-500" /> {cus.phone}</div>
              <div className="flex items-center text-gray-500 text-[11px] font-medium uppercase"><MapPin size={14} className="mr-3 text-rose-500" /> <span className="truncate">{cus.address}</span></div>
              <div className="flex items-center text-[10px] text-gray-600 font-black uppercase tracking-widest"><History size={12} className="mr-3" /> Ngày tạo: {cus.createdAt}</div>
            </div>
            <div className="pt-6 border-t border-gray-800"><p className="text-[10px] text-gray-500 font-bold uppercase italic leading-relaxed">{cus.note || 'Không có ghi chú.'}</p></div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-950/90 backdrop-blur-md z-[300] flex items-center justify-center p-4">
          <div className="bg-gray-900 w-full max-w-lg rounded-[2.5rem] border border-gray-800 shadow-2xl animate-in zoom-in-95">
            <div className="px-10 py-6 border-b border-gray-800 flex justify-between items-center">
              <h3 className="text-xl font-black text-white uppercase tracking-tight">{editingCustomer ? 'Sửa thông tin' : 'Khách hàng mới'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-white"><X size={24} /></button>
            </div>
            <div className="p-10 space-y-6">
              <div>
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1 block">Tên khách hàng *</label>
                <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none text-white font-bold" />
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1 block">Số điện thoại *</label>
                <input type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none text-white font-black" />
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1 block">Địa chỉ</label>
                <input type="text" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none text-white font-medium" />
              </div>
            </div>
            <div className="px-10 py-8 bg-gray-900 border-t border-gray-800 flex justify-end gap-3 rounded-b-[2.5rem]">
              <button onClick={() => setIsModalOpen(false)} className="px-6 py-2 text-gray-500 font-black text-[10px] uppercase">Hủy</button>
              <button onClick={handleSave} className="px-12 py-3 bg-amber-500 text-white font-black rounded-2xl shadow-xl shadow-amber-500/10 text-xs uppercase tracking-widest">Lưu khách hàng</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerView;
