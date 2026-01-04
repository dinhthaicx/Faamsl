
import React, { useState, useRef } from 'react';
import { Plus, Edit2, Trash2, X, Check, Upload, Download, Package, DollarSign, FileDown, Search, BrainCircuit, Loader2, AlertTriangle, Smartphone, Camera } from 'lucide-react';
import { Device, Category, Staff } from '../types';
import { GoogleGenAI, Type } from "@google/genai";

interface Props {
  devices: Device[];
  setDevices: React.Dispatch<React.SetStateAction<Device[]>>;
  categories: Category[];
  currentUser: Staff;
}

const DeviceView: React.FC<Props> = ({ devices, setDevices, categories, currentUser }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDevice, setEditingDevice] = useState<Device | null>(null);
  const [formData, setFormData] = useState<Partial<Device>>({});
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageUploadRef = useRef<HTMLInputElement>(null);

  const canManage = currentUser.permissions.canManageDevices || currentUser.role === 'Admin';

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  const handleOpenModal = (device?: Device) => {
    if (!canManage) return;
    if (device) {
      setEditingDevice(device);
      setFormData(device);
    } else {
      setEditingDevice(null);
      setFormData({
        categoryId: categories[0]?.id || '',
        name: '',
        sku: 'DEV-' + Math.floor(1000 + Math.random() * 9000),
        image: 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=400&h=300&fit=crop',
        description: '',
        purchasePrice: 0,
        sellingPrice: 0,
        stock: 0,
        note: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.name?.trim()) {
      alert("Vui lòng nhập tên thiết bị!");
      return;
    }
    
    if (editingDevice) {
      setDevices(prev => prev.map(d => d.id === editingDevice.id ? { ...d, ...formData } as Device : d));
    } else {
      const newDevice: Device = {
        id: Math.random().toString(36).substr(2, 9),
        ...(formData as Device)
      };
      setDevices(prev => [...prev, newDevice]);
    }
    setIsModalOpen(false);
  };

  const confirmDelete = () => {
    if (deleteConfirmId) {
      setDevices(prev => prev.filter(d => d.id !== deleteConfirmId));
      setDeleteConfirmId(null);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, image: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDownloadTemplate = () => {
    const data = [
      {
        'STT': 1,
        'Category': 'Tấm pin năng lượng',
        'Tên thiết bị': 'Pin Jinko Solar 550W Tiger Pro',
        'SKU': 'JK-550-TP',
        'Hình ảnh': 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=400&h=300&fit=crop',
        'Mô tả': 'Tấm pin Mono Perc, hiệu suất 21.3%, bảo hành 12 năm.',
        'Giá nhập': 2500000,
        'Giá bán': 3200000,
        'Số lượng': 50,
        'Ghi chú': 'Hàng có sẵn tại kho HCM'
      }
    ];

    const ws = (window as any).XLSX.utils.json_to_sheet(data);
    const wb = (window as any).XLSX.utils.book_new();
    (window as any).XLSX.utils.book_append_sheet(wb, ws, "Danh sach thiet bi");
    (window as any).XLSX.writeFile(wb, "FAAM_SOLAR_Import_Template.xlsx");
  };

  const processWithAI = async (jsonData: any[]) => {
    if (jsonData.length === 0) return;
    setIsAiProcessing(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `
        Mapping Excel columns [${Object.keys(jsonData[0]).join(', ')}] to: name, sku, categoryName, purchasePrice, sellingPrice, stock, description, image, note.
        Categories: [${categories.map(c => c.name).join(', ')}].
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              sku: { type: Type.STRING },
              categoryName: { type: Type.STRING },
              purchasePrice: { type: Type.STRING },
              sellingPrice: { type: Type.STRING },
              stock: { type: Type.STRING },
              description: { type: Type.STRING },
              image: { type: Type.STRING },
              note: { type: Type.STRING },
            }
          }
        }
      });

      const mapping = JSON.parse(response.text || "{}");
      const imported: Device[] = jsonData.map((item: any) => {
        const catName = mapping.categoryName ? item[mapping.categoryName] : '';
        const foundCategory = categories.find(c => String(c.name).toLowerCase().includes(String(catName).toLowerCase()));
        return {
          id: Math.random().toString(36).substr(2, 9),
          categoryId: foundCategory?.id || categories[0]?.id || '',
          name: item[mapping.name] || 'Thiết bị mới',
          sku: item[mapping.sku] || 'DEV-' + Math.floor(1000 + Math.random() * 9000),
          image: item[mapping.image] || 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=400&h=300&fit=crop',
          description: item[mapping.description] || '',
          purchasePrice: Number(String(item[mapping.purchasePrice]).replace(/[^0-9.-]+/g,"")) || 0,
          sellingPrice: Number(String(item[mapping.sellingPrice]).replace(/[^0-9.-]+/g,"")) || 0,
          stock: Number(item[mapping.stock]) || 0,
          note: item[mapping.note] || 'AI Imported'
        };
      });

      setDevices(prev => [...prev, ...imported]);
      alert(`AI đã nhập ${imported.length} thiết bị.`);
    } catch (e) {
      alert("AI không thể xử lý. Hãy dùng file mẫu.");
    } finally {
      setIsAiProcessing(false);
    }
  };

  const handleExcelImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const data = new Uint8Array(event.target?.result as ArrayBuffer);
      const workbook = (window as any).XLSX.read(data, { type: 'array' });
      const ws = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = (window as any).XLSX.utils.sheet_to_json(ws);
      if (jsonData.length > 0) processWithAI(jsonData);
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-10">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight uppercase">Kho thiết bị Solar</h2>
          <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest mt-1">Quản lý linh kiện & vật tư năng lượng</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button 
            onClick={handleDownloadTemplate}
            className="flex items-center space-x-2 bg-gray-900 border border-gray-800 hover:border-amber-500 text-gray-400 hover:text-amber-500 px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl"
          >
            <FileDown size={18} />
            <span>File mẫu</span>
          </button>
          {canManage && (
            <>
              <input type="file" ref={fileInputRef} onChange={handleExcelImport} hidden accept=".xlsx,.xls" />
              <button 
                onClick={() => fileInputRef.current?.click()}
                disabled={isAiProcessing}
                className="flex items-center space-x-2 bg-gray-900 border border-indigo-900 hover:border-indigo-500 text-indigo-400 hover:text-indigo-400 px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl"
              >
                {isAiProcessing ? <Loader2 size={18} className="animate-spin" /> : <BrainCircuit size={18} />}
                <span>{isAiProcessing ? 'AI Processing...' : 'Import AI'}</span>
              </button>
              <button 
                onClick={() => handleOpenModal()}
                className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl text-[10px] font-black shadow-xl shadow-indigo-500/20 uppercase tracking-widest transition-all"
              >
                <Plus size={18} />
                <span>Thêm thiết bị</span>
              </button>
            </>
          )}
        </div>
      </div>

      <div className="bg-gray-900 rounded-[2.5rem] border border-gray-800 shadow-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-800/50 border-b border-gray-800 text-[9px] font-black uppercase text-gray-500 tracking-[0.2em]">
                <th className="px-8 py-5">Hình ảnh</th>
                <th className="px-8 py-5">Sản phẩm & SKU</th>
                <th className="px-8 py-5">Danh mục</th>
                <th className="px-8 py-5 text-right">Giá bán</th>
                <th className="px-8 py-5 text-center">Tồn kho</th>
                <th className="px-8 py-5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {devices.map(device => (
                <tr key={device.id} className="hover:bg-gray-800/50 transition-colors group">
                  <td className="px-8 py-5">
                    <img src={device.image} className="w-14 h-14 rounded-2xl object-cover border border-gray-800 shadow-xl group-hover:scale-105 transition-transform" />
                  </td>
                  <td className="px-8 py-5">
                    <p className="text-sm font-black text-gray-200 uppercase tracking-tight leading-tight">{device.name}</p>
                    <p className="text-[10px] text-gray-600 font-black uppercase tracking-widest mt-1">{device.sku}</p>
                  </td>
                  <td className="px-8 py-5">
                    <span className="px-3 py-1 bg-gray-800 text-indigo-400 rounded-lg border border-gray-700 text-[9px] font-black uppercase tracking-widest">
                      {categories.find(c => c.id === device.categoryId)?.name || 'N/A'}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-sm font-black text-right text-amber-500 tracking-tighter">{formatCurrency(device.sellingPrice)}</td>
                  <td className="px-8 py-5 text-center">
                    <span className={`text-sm font-black ${device.stock < 10 ? 'text-rose-500' : 'text-gray-400'}`}>{device.stock}</span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    {canManage && (
                      <div className="flex justify-end space-x-3">
                        <button onClick={() => handleOpenModal(device)} className="p-2 text-gray-600 hover:text-amber-500 transition-colors"><Edit2 size={16} /></button>
                        <button onClick={() => setDeleteConfirmId(device.id)} className="p-2 text-gray-600 hover:text-rose-500 transition-colors"><Trash2 size={16} /></button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {devices.length === 0 && (
            <div className="py-32 text-center flex flex-col items-center justify-center text-gray-800">
               <Package size={80} className="mb-6 opacity-10" />
               <p className="text-xs font-black uppercase tracking-[0.4em] opacity-30">Kho thiết bị trống</p>
            </div>
          )}
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-950/90 backdrop-blur-md z-[300] flex items-center justify-center p-4">
          <div className="bg-gray-900 w-full max-w-4xl rounded-[2.5rem] shadow-2xl border border-gray-800 flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-300">
            <div className="px-10 py-6 border-b border-gray-800 flex justify-between items-center rounded-t-[2.5rem]">
              <h3 className="text-xl font-black text-white uppercase tracking-tight">{editingDevice ? 'Chỉnh sửa' : 'Thêm mới'} thiết bị</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-white transition-colors"><X size={24} /></button>
            </div>
            <div className="p-10 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Tên thiết bị Solar *</label>
                  <input type="text" value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none focus:border-amber-500 text-white font-bold" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">SKU / Mã số</label>
                    <input type="text" value={formData.sku || ''} onChange={e => setFormData({...formData, sku: e.target.value})} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none text-white font-black" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Danh mục</label>
                    <select value={formData.categoryId || ''} onChange={e => setFormData({...formData, categoryId: e.target.value})} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none font-black text-indigo-400">
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Giá nhập kho</label>
                    <input type="number" value={formData.purchasePrice || 0} onChange={e => setFormData({...formData, purchasePrice: Number(e.target.value)})} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none text-gray-400 font-black" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Giá bán đề xuất</label>
                    <input type="number" value={formData.sellingPrice || 0} onChange={e => setFormData({...formData, sellingPrice: Number(e.target.value)})} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none font-black text-amber-500" />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Số lượng tồn kho</label>
                  <input type="number" value={formData.stock || 0} onChange={e => setFormData({...formData, stock: Number(e.target.value)})} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none font-black text-white" />
                </div>
              </div>
              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Hình ảnh thiết bị</label>
                  <div className="flex gap-2 mb-2">
                    <input type="text" value={formData.image || ''} onChange={e => setFormData({...formData, image: e.target.value})} className="flex-1 px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none text-white text-[11px]" placeholder="Nhập URL ảnh..." />
                    <input type="file" ref={imageUploadRef} onChange={handleImageUpload} hidden accept="image/*" />
                    <button 
                      onClick={() => imageUploadRef.current?.click()}
                      className="px-5 bg-gray-800 border border-gray-700 text-amber-500 rounded-2xl hover:bg-gray-700 transition-all flex items-center justify-center"
                      title="Tải ảnh lên từ máy"
                    >
                      <Camera size={20} />
                    </button>
                  </div>
                  <div className="w-full h-48 bg-gray-950 rounded-3xl border border-gray-800 flex items-center justify-center overflow-hidden shadow-inner group relative">
                    {formData.image ? (
                      <>
                        <img src={formData.image} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                           <button onClick={() => imageUploadRef.current?.click()} className="p-3 bg-white/10 backdrop-blur-md rounded-full text-white"><Upload size={20}/></button>
                        </div>
                      </>
                    ) : (
                      <Package className="text-gray-800" size={64} />
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Mô tả thông số kỹ thuật</label>
                  <textarea value={formData.description || ''} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none h-24 resize-none text-[11px] leading-relaxed text-gray-300"></textarea>
                </div>
              </div>
            </div>
            <div className="px-10 py-8 border-t border-gray-800 bg-gray-900/50 flex justify-end space-x-4 rounded-b-[2.5rem]">
              <button onClick={() => setIsModalOpen(false)} className="px-6 py-2.5 text-gray-500 font-black text-[10px] uppercase tracking-widest">Đóng</button>
              <button onClick={handleSave} className="px-12 py-3 bg-amber-500 text-white font-black rounded-2xl hover:bg-amber-600 shadow-xl shadow-amber-500/10 transition-all text-xs uppercase tracking-widest">Lưu thiết bị</button>
            </div>
          </div>
        </div>
      )}

      {deleteConfirmId && (
        <div className="fixed inset-0 bg-gray-950/90 z-[400] flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-[2.5rem] w-full max-w-md border border-gray-800 p-10 animate-in zoom-in-95">
             <div className="flex flex-col items-center text-center">
                <div className="w-20 h-20 bg-rose-500/10 text-rose-500 rounded-3xl flex items-center justify-center mb-6 border border-rose-500/20 shadow-xl shadow-rose-500/5">
                  <AlertTriangle size={40} />
                </div>
                <h3 className="text-xl font-black text-white uppercase tracking-tight mb-3">Xác nhận xóa?</h3>
                <p className="text-gray-500 text-sm font-medium mb-8">Hành động này sẽ loại bỏ thiết bị khỏi kho vĩnh viễn.</p>
                <div className="grid grid-cols-2 gap-4 w-full">
                   <button onClick={() => setDeleteConfirmId(null)} className="py-4 bg-gray-800 text-gray-500 font-black text-[10px] uppercase rounded-2xl transition-all">Hủy</button>
                   <button onClick={confirmDelete} className="py-4 bg-rose-600 text-white font-black text-[10px] uppercase rounded-2xl shadow-xl shadow-rose-600/10 active:scale-95">Xác nhận</button>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeviceView;
