
import React, { useState } from 'react';
import { Plus, Edit2, Trash2, X, Check, GitMerge } from 'lucide-react';
import { MasterStage, Staff } from '../types';

interface Props {
  masterStages: MasterStage[];
  setMasterStages: React.Dispatch<React.SetStateAction<MasterStage[]>>;
  currentUser: Staff;
}

const MasterStageView: React.FC<Props> = ({ masterStages, setMasterStages, currentUser }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStage, setEditingStage] = useState<MasterStage | null>(null);
  const [formData, setFormData] = useState({ name: '', order: 0 });

  const canManage = currentUser.permissions.canManageMasterStages || currentUser.role === 'Admin';

  const handleOpenModal = (stage?: MasterStage) => {
    if (!canManage) return;
    if (stage) {
      setEditingStage(stage);
      setFormData({ name: stage.name, order: stage.order });
    } else {
      setEditingStage(null);
      setFormData({ name: '', order: masterStages.length + 1 });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.name.trim()) return;
    if (editingStage) {
      setMasterStages(prev => prev.map(s => s.id === editingStage.id ? { ...s, ...formData } : s).sort((a, b) => a.order - b.order));
    } else {
      setMasterStages(prev => [...prev, { id: 'ms-' + Math.random().toString(36).substr(2, 9), ...formData }].sort((a, b) => a.order - b.order));
    }
    setIsModalOpen(false);
  };

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight">Quy trình thi công chuẩn</h2>
          <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest mt-1">Cấu trúc hóa tiến trình Solar</p>
        </div>
        {canManage && (
          <button onClick={() => handleOpenModal()} className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl font-black shadow-xl text-xs uppercase tracking-widest transition-all">
            <Plus size={18} />
            <span className="ml-2">Thêm bước thi công</span>
          </button>
        )}
      </div>

      <div className="bg-gray-900 rounded-[3rem] border border-gray-800 shadow-2xl overflow-hidden">
        <div className="p-10 space-y-4">
          {masterStages.map((stage, index) => (
            <div key={stage.id} className="group flex items-center justify-between p-6 bg-gray-950 border border-gray-800 rounded-2xl hover:border-gray-700 transition-all shadow-xl">
              <div className="flex items-center space-x-6">
                 <div className="w-12 h-12 bg-gray-900 text-amber-500 rounded-2xl border border-gray-800 flex items-center justify-center font-black text-lg shadow-xl">{index + 1}</div>
                 <div>
                    <h3 className="font-black text-white uppercase tracking-tight text-sm mb-1">{stage.name}</h3>
                    <p className="text-[10px] font-black text-gray-600 uppercase tracking-[0.2em]">Thứ tự ưu tiên: {stage.order}</p>
                 </div>
              </div>
              {canManage && (
                <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-all">
                  <button onClick={() => handleOpenModal(stage)} className="p-2 text-gray-500 hover:text-amber-500"><Edit2 size={16} /></button>
                  <button onClick={() => setMasterStages(prev => prev.filter(s => s.id !== stage.id))} className="p-2 text-gray-500 hover:text-rose-500"><Trash2 size={16} /></button>
                </div>
              )}
            </div>
          ))}
          {masterStages.length === 0 && <div className="py-32 text-center text-gray-800 opacity-20"><GitMerge size={80} className="mx-auto" /></div>}
        </div>
        <div className="px-10 py-6 bg-gray-950 border-t border-gray-800 flex items-center space-x-4">
           <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
           <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest">Toàn bộ dự án Solar sẽ tự động kế thừa quy trình này.</p>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-950/90 z-[300] flex items-center justify-center p-4">
          <div className="bg-gray-900 w-full max-w-md rounded-[2.5rem] border border-gray-800 p-10 shadow-2xl animate-in zoom-in-95">
             <div className="flex justify-between items-center mb-8">
               <h3 className="text-xl font-black text-white uppercase tracking-tight">{editingStage ? 'Sửa bước' : 'Thêm bước'}</h3>
               <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-white"><X size={24} /></button>
             </div>
             <div className="space-y-6">
                <div>
                   <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block ml-1">Tên giai đoạn *</label>
                   <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none text-white font-bold" />
                </div>
                <div>
                   <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block ml-1">Thứ tự thực hiện</label>
                   <input type="number" value={formData.order} onChange={e => setFormData({ ...formData, order: parseInt(e.target.value) })} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none text-indigo-400 font-black text-xl" />
                </div>
                <div className="grid grid-cols-2 gap-4 pt-4">
                   <button onClick={() => setIsModalOpen(false)} className="py-4 bg-gray-800 text-gray-500 font-black text-[10px] uppercase">Hủy</button>
                   <button onClick={handleSave} className="py-4 bg-indigo-600 text-white font-black text-[10px] uppercase shadow-xl shadow-indigo-600/10">LƯU QUY TRÌNH</button>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MasterStageView;
