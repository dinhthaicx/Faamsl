
import React, { useState } from 'react';
import { Plus, Edit2, Trash2, X, Check, Layers } from 'lucide-react';
import { Category, Device, Staff } from '../types';

interface Props {
  categories: Category[];
  setCategories: React.Dispatch<React.SetStateAction<Category[]>>;
  devices: Device[];
  currentUser: Staff;
}

const CategoryView: React.FC<Props> = ({ categories, setCategories, devices, currentUser }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '' });

  const canManage = currentUser.permissions.canManageCategories || currentUser.role === 'Admin';

  const handleOpenModal = (cat?: Category) => {
    if (!canManage) return;
    if (cat) {
      setEditingCategory(cat);
      setFormData({ name: cat.name, description: cat.description });
    } else {
      setEditingCategory(null);
      setFormData({ name: '', description: '' });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.name.trim()) return;

    if (editingCategory) {
      setCategories(prev => prev.map(c => c.id === editingCategory.id ? { ...c, ...formData } : c));
    } else {
      const newCat: Category = {
        id: Math.random().toString(36).substr(2, 9),
        ...formData
      };
      setCategories(prev => [...prev, newCat]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (!canManage) return;
    if (confirm('XÁC NHẬN XOÁ: Bạn có chắc chắn muốn xoá danh mục này? Toàn bộ liên kết thiết bị sẽ bị ảnh hưởng.')) {
      setCategories(prev => prev.filter(c => c.id !== id));
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight">Quản lý danh mục</h2>
          <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest mt-1">Phân loại thiết bị Solar thông minh</p>
        </div>
        {canManage && (
          <button 
            onClick={() => handleOpenModal()}
            className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl font-black shadow-xl shadow-indigo-500/10 transition-all text-xs uppercase tracking-widest"
          >
            <Plus size={18} />
            <span>Thêm danh mục</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {categories.map(cat => {
          const deviceCount = devices.filter(d => d.categoryId === cat.id).length;
          return (
            <div key={cat.id} className="bg-gray-900 p-8 rounded-[2.5rem] border border-gray-800 shadow-xl group hover:border-gray-700 transition-all">
              <div className="flex justify-between items-start mb-6">
                <div className="bg-gray-800 text-amber-500 p-4 rounded-2xl border border-gray-700 group-hover:bg-amber-500 group-hover:text-white transition-all">
                  <Layers size={24} />
                </div>
                {canManage && (
                  <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => handleOpenModal(cat)}
                      className="p-2 text-gray-500 hover:text-indigo-400 transition-colors"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button 
                      onClick={() => handleDelete(cat.id)}
                      className="p-2 text-gray-500 hover:text-rose-500 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
              </div>
              <h3 className="text-xl font-black text-white mb-2 uppercase tracking-tight">{cat.name}</h3>
              <p className="text-gray-500 text-[11px] font-medium mb-8 min-h-[40px] leading-relaxed uppercase">{cat.description}</p>
              <div className="flex items-center justify-between pt-6 border-t border-gray-800">
                <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest">Kho thiết bị</span>
                <span className="bg-gray-800 text-gray-300 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-gray-700">{deviceCount} mặt hàng</span>
              </div>
            </div>
          );
        })}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-950/80 backdrop-blur-sm flex items-center justify-center z-[200] p-4">
          <div className="bg-gray-900 w-full max-w-md rounded-[2.5rem] shadow-2xl border border-gray-800 animate-in zoom-in-95 duration-200">
            <div className="px-8 py-6 border-b border-gray-800 flex justify-between items-center rounded-t-[2.5rem]">
              <h3 className="text-lg font-black text-white uppercase tracking-tight">
                {editingCategory ? 'Sửa danh mục' : 'Danh mục mới'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-white transition-colors">
                <X size={24} />
              </button>
            </div>
            <div className="p-8 space-y-6">
              <div>
                <label className="block text-[10px] font-black text-gray-500 uppercase mb-2 ml-1 tracking-widest">Tên danh mục *</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none focus:border-amber-500 text-white font-bold transition-all"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-500 uppercase mb-2 ml-1 tracking-widest">Mô tả phân loại</label>
                <textarea 
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none focus:border-amber-500 text-white font-medium h-32 resize-none"
                ></textarea>
              </div>
            </div>
            <div className="px-8 py-6 border-t border-gray-800 flex justify-end space-x-4 rounded-b-[2.5rem]">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-6 py-2 text-gray-500 font-black text-[10px] uppercase tracking-widest"
              >
                Hủy
              </button>
              <button 
                onClick={handleSave}
                className="px-8 py-3 bg-amber-500 text-white font-black rounded-2xl hover:bg-amber-600 shadow-xl shadow-amber-500/10 transition-all text-xs uppercase tracking-widest"
              >
                Lưu danh mục
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryView;
