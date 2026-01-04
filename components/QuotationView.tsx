
import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Eye, 
  Printer, 
  Trash2, 
  X, 
  PlusCircle, 
  MinusCircle, 
  FileText, 
  Search, 
  Sun, 
  Smartphone, 
  Check, 
  ShieldCheck, 
  MapPin, 
  Phone, 
  Globe, 
  Users2,
  MessageCircle,
  Link as LinkIcon,
  Download,
  Calendar,
  Building,
  Zap,
  Info,
  User as UserIcon,
  Loader2
} from 'lucide-react';
import { Quotation, Device, Category, Staff, CompanyInfo, QuotationSettings, Customer } from '../types';

interface Props {
  quotes: Quotation[];
  onSaveQuote: (quote: Quotation) => void;
  setQuotes: React.Dispatch<React.SetStateAction<Quotation[]>>;
  devices: Device[];
  categories: Category[];
  customers: Customer[];
  currentStaff: Staff;
  staff: Staff[];
  companyInfo: CompanyInfo;
  settings: QuotationSettings;
  initialActiveQuote?: Quotation | null;
}

const QuotationView: React.FC<Props> = ({ 
  quotes, 
  onSaveQuote, 
  setQuotes, 
  devices, 
  categories, 
  customers, 
  currentStaff, 
  staff, 
  companyInfo, 
  settings,
  initialActiveQuote = null
}) => {
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const [activeQuote, setActiveQuote] = useState<Quotation | null>(initialActiveQuote);
  const [isPrinting, setIsPrinting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [builderData, setBuilderData] = useState<Partial<Quotation>>({
    customerName: '',
    customerPhone: '',
    customerAddress: '',
    items: [],
    includeVat: false,
    vatRate: settings.defaultVatRate,
    status: 'Draft'
  });

  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);

  const canManage = currentStaff.permissions.canManageQuotes || currentStaff.role === 'Admin';

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  const calculateTotals = () => {
    const subTotal = builderData.items?.reduce((acc, i) => acc + i.total, 0) || 0;
    const vatAmount = builderData.includeVat ? subTotal * ((builderData.vatRate || 0) / 100) : 0;
    return { subTotal, vatAmount, grandTotal: subTotal + vatAmount };
  };

  const handlePrintQuotation = (quote: Quotation) => {
    setIsPrinting(true);
    setActiveQuote(quote);
    
    // Đợi 800ms để React render DOM và tải hình ảnh thiết bị trước khi mở hộp thoại in
    setTimeout(() => {
      window.print();
      setIsPrinting(false);
    }, 800);
  };

  const generateShareLink = (quote: Quotation) => {
    const baseUrl = window.location.origin + window.location.pathname;
    const json = JSON.stringify(quote);
    const encodedData = btoa(encodeURIComponent(json).replace(/%([0-9A-F]{2})/g, (match, p1) => 
      String.fromCharCode(parseInt(p1, 16))
    ));
    return `${baseUrl}#/view?q=${encodeURIComponent(encodedData)}`;
  };

  const handleSendZalo = (quote: Quotation) => {
    const phone = quote.customerPhone.replace(/\D/g, '');
    if (!phone) {
      alert("Khách hàng này chưa có số điện thoại!");
      return;
    }
    
    const shareLink = generateShareLink(quote);
    const summary = `CHÀO ${quote.customerName.toUpperCase()},\nFAAM SOLAR GỬI BẠN BÁO GIÁ ĐIỆN MẶT TRỜI:\n\n🔗 Click xem báo giá: ${shareLink}\n\n- Mã báo giá: ${quote.id}\n- Tổng thanh toán: ${formatCurrency(quote.grandTotal)}\n- Ngày lập: ${quote.date}\nTrân trọng cảm ơn!`;
    
    navigator.clipboard.writeText(summary).then(() => {
      alert("LINK BÁO GIÁ ĐÃ SẴN SÀNG!\n\nNội dung đã được sao chép. Bạn chỉ cần nhấn Dán (Ctrl+V) vào cửa sổ Zalo sắp mở.");
      window.open(`https://zalo.me/${phone}`, '_blank');
    });
  };

  const handleDelete = (id: string) => {
    if (!canManage) return;
    if (confirm('XÁC NHẬN XOÁ: Bạn có chắc chắn muốn xoá báo giá này? Hành động này không thể hoàn tác.')) {
      setQuotes(prev => prev.filter(q => q.id !== id));
    }
  };

  const handleAddItem = (device: Device) => {
    setBuilderData(prev => {
      const existing = prev.items?.find(i => i.deviceId === device.id);
      if (existing) {
        return {
          ...prev,
          items: prev.items?.map(i => i.deviceId === device.id ? { ...i, quantity: i.quantity + 1, total: (i.quantity + 1) * i.unitPrice } : i)
        };
      }
      return {
        ...prev,
        items: [...(prev.items || []), { deviceId: device.id, quantity: 1, unitPrice: device.sellingPrice, total: device.sellingPrice }]
      };
    });
  };

  const handleSelectCustomer = (cus: Customer) => {
    setBuilderData({
      ...builderData,
      customerName: cus.name,
      customerPhone: cus.phone,
      customerAddress: cus.address
    });
    setShowCustomerDropdown(false);
  };

  const handleSaveQuote = () => {
    if (!builderData.customerName || !builderData.customerPhone) {
      alert('Vui lòng nhập tên và số điện thoại khách hàng!');
      return;
    }
    const { subTotal, vatAmount, grandTotal } = calculateTotals();
    const newQuote: Quotation = {
      id: 'FAAM-' + Math.floor(10000 + Math.random() * 90000),
      customerName: builderData.customerName || '',
      customerPhone: builderData.customerPhone || '',
      customerAddress: builderData.customerAddress || '',
      items: builderData.items || [],
      includeVat: builderData.includeVat || false,
      vatRate: builderData.vatRate || settings.defaultVatRate,
      status: 'Draft',
      date: new Date().toLocaleDateString('vi-VN'),
      expiryDate: new Date(Date.now() + 15 * 86400000).toLocaleDateString('vi-VN'),
      subTotal, vatAmount, grandTotal,
      createdById: currentStaff.id
    };
    onSaveQuote(newQuote);
    setIsBuilderOpen(false);
  };

  const filteredDevices = devices.filter(d => d.name.toLowerCase().includes(searchTerm.toLowerCase()) || d.sku.toLowerCase().includes(searchTerm.toLowerCase()));

  const getCreatorName = (quote: Quotation) => {
    const creator = staff.find(s => s.id === quote.createdById);
    return creator ? creator.name : 'Người lập báo giá';
  };

  return (
    <div className="animate-in fade-in duration-700">
      {/* Loading Overlay khi chuẩn bị bản in */}
      {isPrinting && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[200] flex items-center justify-center no-print">
          <div className="bg-white px-8 py-6 rounded-2xl shadow-2xl flex flex-col items-center">
            <Loader2 className="text-amber-500 animate-spin mb-4" size={48} />
            <p className="font-black text-slate-800 uppercase tracking-widest text-sm">Đang chuẩn bị bản in PDF...</p>
            <p className="text-slate-400 text-xs mt-2 font-bold uppercase">Vui lòng không đóng trình duyệt</p>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 no-print">
        <div>
          <h2 className="text-xl lg:text-2xl font-black text-slate-800 tracking-tight uppercase">Quản lý Báo giá Solar</h2>
          <p className="text-slate-500 text-sm font-medium">Chọn sản phẩm & gửi link Zalo tự động mã hóa.</p>
        </div>
        {canManage && (
          <button onClick={() => {
            setBuilderData({ customerName: '', customerPhone: '', customerAddress: '', items: [], includeVat: false, vatRate: settings.defaultVatRate, status: 'Draft' });
            setIsBuilderOpen(true);
          }} className="w-full md:w-auto bg-amber-500 hover:bg-amber-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center space-x-3 active:scale-95 text-sm uppercase">
            <Plus size={20} strokeWidth={3} />
            <span>TẠO BÁO GIÁ MỚI</span>
          </button>
        )}
      </div>

      <div className="space-y-4 no-print">
        {quotes.map(quote => (
          <div key={quote.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between group hover:border-amber-400 transition-all duration-300 gap-6">
            <div className="flex items-center space-x-5 flex-1 w-full overflow-hidden">
              <div className="p-3 bg-amber-50 rounded-lg text-amber-500 group-hover:bg-amber-500 group-hover:text-white transition-all duration-300 shadow-inner">
                <FileText size={24} />
              </div>
              <div className="space-y-1 flex-1 min-w-0">
                <p className="font-bold text-slate-800 text-base truncate uppercase">{quote.customerName}</p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{quote.id} • {quote.date}</span>
                  <span className="text-[10px] font-black text-slate-500 bg-slate-50 px-2 py-0.5 rounded border border-slate-100 flex items-center"><Phone size={10} className="mr-1 text-amber-500" /> {quote.customerPhone}</span>
                  <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 flex items-center"><UserIcon size={10} className="mr-1" /> {getCreatorName(quote)}</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center justify-between w-full md:w-auto md:space-x-6 border-t md:border-t-0 pt-4 md:pt-0 border-slate-100">
              <div className="text-left md:text-right shrink-0">
                <p className="text-lg font-black text-amber-500 tracking-tighter">{formatCurrency(quote.grandTotal)}</p>
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Đã bao gồm VAT</p>
              </div>
              <div className="flex space-x-1">
                <button onClick={() => handleSendZalo(quote)} title="Gửi Zalo" className="p-2.5 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-xl transition-all shadow-sm"><MessageCircle size={18} /></button>
                <button onClick={() => setActiveQuote(quote)} title="Xem chi tiết" className="p-2 text-slate-400 hover:text-indigo-600 rounded-lg transition-all"><Eye size={18} /></button>
                <button onClick={() => handlePrintQuotation(quote)} title="In / Tải PDF" className="p-2 text-slate-400 hover:text-amber-600 rounded-lg transition-all"><Download size={18} /></button>
                {canManage && <button onClick={() => handleDelete(quote.id)} title="Xóa" className="p-2 text-slate-200 hover:text-rose-500 rounded-lg transition-all"><Trash2 size={18} /></button>}
              </div>
            </div>
          </div>
        ))}
        {quotes.length === 0 && (
          <div className="bg-white py-20 rounded-2xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-300">
             <FileText size={64} className="mb-4 opacity-20" />
             <p className="text-sm font-black uppercase tracking-widest">Chưa có báo giá nào được lập</p>
          </div>
        )}
      </div>

      {isBuilderOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-0 md:p-4 no-print overflow-hidden">
          <div className="bg-white w-full max-w-7xl rounded-none md:rounded-2xl shadow-2xl flex flex-col h-full md:h-[92vh]">
             <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 shrink-0">
               <h3 className="text-lg font-black text-slate-800 tracking-tight uppercase">Trình soạn báo giá Solar</h3>
               <button onClick={() => setIsBuilderOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors"><X size={24} /></button>
             </div>
             
             <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
               <div className="w-full lg:w-80 border-r border-slate-200 flex flex-col bg-slate-50/30 overflow-hidden">
                 <div className="p-4 border-b border-slate-200">
                   <div className="relative">
                     <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                     <input type="text" placeholder="Tìm thiết bị Solar..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl outline-none focus:border-amber-500 shadow-sm" />
                   </div>
                 </div>
                 <div className="flex-1 overflow-y-auto p-4 space-y-6">
                   {categories.map(cat => (
                     <div key={cat.id}>
                       <h4 className="text-[10px] font-black text-slate-400 uppercase mb-3 ml-1 tracking-widest">{cat.name}</h4>
                       <div className="space-y-2">
                         {filteredDevices.filter(d => d.categoryId === cat.id).map(device => (
                           <button key={device.id} onClick={() => handleAddItem(device)} className="w-full text-left p-3 bg-white border border-slate-200 rounded-xl hover:border-amber-400 transition-all flex items-center space-x-3 shadow-sm group">
                             <img src={device.image} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" /><div className="flex-1 overflow-hidden"><p className="text-[11px] font-bold text-slate-700 truncate">{device.name}</p><p className="text-[10px] text-amber-600 font-black">{formatCurrency(device.sellingPrice)}</p></div><PlusCircle size={14} className="text-slate-200 group-hover:text-amber-500" />
                           </button>
                         ))}
                       </div>
                     </div>
                   ))}
                 </div>
               </div>
               
               <div className="flex-1 bg-white overflow-y-auto p-6 lg:p-10">
                 <div className="max-w-4xl mx-auto space-y-8">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
                     <div className="space-y-1 relative">
                       <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Tên Khách hàng *</label>
                       <div className="relative">
                        <input type="text" value={builderData.customerName} onFocus={() => setShowCustomerDropdown(true)} onChange={e => setBuilderData({...builderData, customerName: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-amber-500 font-bold text-sm shadow-inner" />
                        <Users2 className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                        {showCustomerDropdown && customers.length > 0 && (
                          <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-slate-200 rounded-xl shadow-2xl z-20 max-h-60 overflow-y-auto">
                            {customers.filter(c => c.name.toLowerCase().includes(builderData.customerName?.toLowerCase() || '')).map(cus => (
                              <button key={cus.id} onClick={() => handleSelectCustomer(cus)} className="w-full text-left px-4 py-3 hover:bg-amber-50 flex items-center justify-between border-b border-slate-50 last:border-0 group"><p className="text-sm font-bold text-slate-800 group-hover:text-amber-600">{cus.name}</p><Check size={14} className="text-amber-500 opacity-0 group-hover:opacity-100" /></button>
                            ))}
                          </div>
                        )}
                       </div>
                     </div>
                     <div className="space-y-1">
                       <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Số điện thoại *</label>
                       <input type="text" value={builderData.customerPhone} onChange={e => setBuilderData({...builderData, customerPhone: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-amber-500 font-bold text-sm shadow-inner" />
                     </div>
                   </div>

                   <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm bg-white">
                     <table className="w-full text-left">
                       <thead className="bg-slate-900 text-[10px] font-black uppercase text-slate-300 tracking-wider">
                         <tr><th className="px-5 py-4">Mặt hàng Solar</th><th className="px-5 py-4 text-center">Số lượng</th><th className="px-5 py-4 text-right">Đơn giá</th><th className="px-5 py-4 text-right">Thành tiền</th><th className="px-5 py-4 w-10"></th></tr>
                       </thead>
                       <tbody className="divide-y divide-slate-100">
                         {builderData.items?.map(item => {
                           const d = devices.find(x => x.id === item.deviceId);
                           return (
                             <tr key={item.deviceId} className="text-[11px] group">
                               <td className="px-5 py-4"><div className="flex items-center space-x-3"><img src={d?.image} className="w-10 h-10 rounded-lg object-cover" /><div><p className="font-bold text-slate-800">{d?.name}</p></div></div></td>
                               <td className="px-5 py-4"><div className="flex items-center justify-center space-x-3 bg-slate-100 py-1.5 px-3 rounded-lg w-24 mx-auto"><button onClick={() => setBuilderData({...builderData, items: builderData.items?.map(x => x.deviceId === item.deviceId ? {...x, quantity: Math.max(1, x.quantity - 1), total: Math.max(1, x.quantity - 1) * x.unitPrice} : x)})}><MinusCircle size={16} /></button><span className="font-black">{item.quantity}</span><button onClick={() => setBuilderData({...builderData, items: builderData.items?.map(x => x.deviceId === item.deviceId ? {...x, quantity: x.quantity + 1, total: (x.quantity + 1) * x.unitPrice} : x)})}><PlusCircle size={16} /></button></div></td>
                               <td className="px-5 py-4 text-right">{formatCurrency(item.unitPrice)}</td><td className="px-5 py-4 text-right font-black text-amber-500">{formatCurrency(item.total)}</td><td className="px-5 py-4 text-right"><button onClick={() => setBuilderData({...builderData, items: builderData.items?.filter(x => x.deviceId !== item.deviceId)})} className="text-slate-200 hover:text-rose-500"><Trash2 size={16} /></button></td>
                             </tr>
                           );
                         })}
                       </tbody>
                     </table>
                   </div>
                 </div>
               </div>
             </div>
             
             <div className="px-8 py-5 border-t border-slate-100 bg-white flex justify-end gap-3 shadow-lg shrink-0">
               <button onClick={() => setIsBuilderOpen(false)} className="px-6 py-2.5 text-slate-500 font-bold text-sm uppercase tracking-widest hover:bg-slate-50 rounded-xl transition-all">Đóng</button>
               <button onClick={handleSaveQuote} className="px-12 py-3 bg-slate-900 text-white font-black rounded-xl hover:bg-slate-800 transition-all text-sm uppercase tracking-widest shadow-xl active:scale-95">LƯU & XUẤT BẢN</button>
             </div>
          </div>
        </div>
      )}

      {activeQuote && (
        <div className={`fixed inset-0 bg-white z-[100] overflow-y-auto ${activeQuote ? 'block' : 'hidden print-only'}`}>
          <div className="max-w-[210mm] mx-auto bg-white relative">
            {/* Tool bar no print */}
            <div className="sticky top-0 w-full p-4 bg-slate-900 text-white flex justify-between items-center no-print z-50 shadow-xl border-b border-white/10">
              <div className="flex items-center space-x-4">
                <div className="bg-amber-500 p-2 rounded-xl text-white shadow-lg"><Sun size={18} fill="white" /></div>
                <div>
                  <p className="font-black text-[10px] uppercase tracking-widest opacity-60">Báo giá trực tuyến</p>
                  <p className="font-bold text-xs uppercase tracking-tighter text-amber-500">{activeQuote.id}</p>
                </div>
              </div>
              <div className="flex space-x-2">
                <button onClick={() => handleSendZalo(activeQuote)} className="bg-blue-600 hover:bg-blue-700 px-6 py-2.5 rounded-xl text-white font-black text-[10px] uppercase tracking-widest flex items-center space-x-2 transition-all shadow-lg active:scale-95"><MessageCircle size={16} /><span>Gửi Zalo</span></button>
                <button onClick={() => window.print()} className="bg-white text-slate-900 hover:bg-slate-100 px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center space-x-2 transition-all shadow-lg active:scale-95"><Printer size={16} /><span>In Báo Giá</span></button>
                <button onClick={() => setActiveQuote(null)} className="p-2.5 hover:bg-white/10 rounded-xl transition-all"><X size={20} /></button>
              </div>
            </div>

            {/* A4 PRINT CONTENT */}
            <div className="print-template-container bg-white text-slate-900 p-[15mm]" style={{ fontFamily: settings.fontFamily }}>
              
              {/* TOP HEADER: Company on Left, Motto on Right */}
              <div className="flex justify-between items-start mb-8 border-b-2 border-slate-900 pb-6">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-slate-900 rounded-lg flex items-center justify-center text-amber-500">
                    <Sun fill="currentColor" size={32} />
                  </div>
                  <div>
                    <h1 className="text-sm font-black text-slate-900 leading-tight uppercase tracking-tight">{companyInfo.name}</h1>
                    <div className="text-[8px] font-bold text-slate-500 uppercase mt-1 space-y-0.5">
                      <p className="flex items-center"><MapPin size={8} className="mr-1 text-amber-500" /> {companyInfo.address}</p>
                      <p className="flex items-center"><Phone size={8} className="mr-1 text-amber-500" /> {companyInfo.hotline} • <Globe size={8} className="mx-1 text-amber-500" /> {companyInfo.website}</p>
                    </div>
                  </div>
                </div>
                <div className="text-center">
                  <h4 className="text-[10px] font-black uppercase tracking-tight">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</h4>
                  <p className="text-[9px] font-black border-b border-slate-900 inline-block pb-0.5 px-3">Độc lập - Tự do - Hạnh phúc</p>
                  <p className="text-[8px] font-bold text-slate-400 mt-2 italic uppercase">TP. HCM, ngày {activeQuote.date.split('/')[0]} tháng {activeQuote.date.split('/')[1]} năm {activeQuote.date.split('/')[2]}</p>
                </div>
              </div>

              {/* MAIN TITLE */}
              <div className="text-center mb-8">
                <h2 className="font-black uppercase tracking-tight leading-tight" style={{ color: settings.primaryColor, fontSize: `${settings.titleFontSize}px` }}>
                  {settings.title}
                </h2>
                <p className="text-[10px] font-black text-slate-400 mt-1 uppercase tracking-widest">Số: {activeQuote.id}/BG-FAAM</p>
              </div>

              {/* CUSTOMER SECTION */}
              <div className="mb-8" style={{ fontSize: `${settings.contentFontSize}px` }}>
                <div className="pl-0 py-1">
                  <div className="flex items-start">
                    <span className="text-[11px] font-black text-slate-900 uppercase tracking-widest w-24 shrink-0">Kính gửi:</span>
                    <div className="flex-1">
                      <p className="font-black text-slate-900 uppercase leading-none mb-3 tracking-tight border-b border-slate-100 pb-1" style={{ fontSize: `${settings.contentFontSize + 4}px` }}>
                        {activeQuote.customerName}
                      </p>
                      <div className="grid grid-cols-1 gap-2 text-slate-600 font-bold uppercase text-[10px]">
                        <p className="flex items-center"><Phone size={12} className="mr-3 text-slate-400" /> {activeQuote.customerPhone}</p>
                        <p className="flex items-start"><MapPin size={12} className="mr-3 text-slate-400 mt-0.5" /> <span>{activeQuote.customerAddress || 'Hệ thống điện năng lượng mặt trời'}</span></p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* PRODUCT TABLE */}
              <div className="mb-8 border border-slate-300 rounded-sm overflow-hidden bg-white" style={{ fontSize: `${settings.tableFontSize}px` }}>
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-100 border-b border-slate-300 text-[9px] font-black uppercase text-slate-700 tracking-wider">
                    <tr>
                      <th className="px-3 py-3 w-8 text-center border-r border-slate-300">STT</th>
                      <th className="px-3 py-3 w-20 text-center border-r border-slate-300">HÌNH ẢNH</th>
                      <th className="px-4 py-3 border-r border-slate-300">CHI TIẾT THIẾT BỊ & THÔNG SỐ KỸ THUẬT</th>
                      <th className="px-3 py-3 text-center w-12 border-r border-slate-300">SL</th>
                      <th className="px-4 py-3 text-right w-32 border-r border-slate-300">ĐƠN GIÁ</th>
                      <th className="px-4 py-3 text-right w-36">THÀNH TIỀN</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {activeQuote.items.map((item, idx) => {
                      const d = devices.find(x => x.id === item.deviceId);
                      return (
                        <tr key={idx}>
                          <td className="px-3 py-4 text-center font-bold text-slate-500 border-r border-slate-200">{idx + 1}</td>
                          <td className="px-3 py-4 border-r border-slate-200">
                            <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded p-1 mx-auto flex items-center justify-center">
                              <img src={d?.image} className="max-w-full max-h-full object-contain rounded-sm" alt={d?.name} />
                            </div>
                          </td>
                          <td className="px-4 py-4 align-top border-r border-slate-200">
                            <p className="font-black text-slate-900 uppercase tracking-tight mb-1 leading-tight">{d?.name}</p>
                            <div className="text-slate-500 font-bold uppercase text-[7.5px] leading-relaxed whitespace-pre-wrap">
                              {d?.description}
                            </div>
                            <p className="mt-2 text-[7px] font-black text-slate-300 tracking-widest uppercase">Mã: {d?.sku}</p>
                          </td>
                          <td className="px-3 py-4 text-center font-black text-slate-900 border-r border-slate-200">{item.quantity}</td>
                          <td className="px-4 py-4 text-right font-bold text-slate-500 border-r border-slate-200">{formatCurrency(item.unitPrice).replace('₫', '')}</td>
                          <td className="px-4 py-4 text-right font-black text-slate-900">{formatCurrency(item.total).replace('₫', '')}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot className="bg-slate-50 border-t border-slate-300">
                    <tr>
                      <td colSpan={4} rowSpan={3} className="px-5 py-5 align-top border-r border-slate-200">
                         <div className="flex items-start space-x-3">
                           <Info size={14} className="text-amber-500 mt-1" />
                           <div>
                              <p className="text-[9px] font-black uppercase text-slate-900 mb-1 tracking-widest underline decoration-amber-500 underline-offset-4">Thông tin thanh toán:</p>
                              <p className="text-[8px] font-bold text-slate-500 uppercase leading-relaxed max-w-sm whitespace-pre-wrap">
                                {settings.bankInfo}
                              </p>
                           </div>
                         </div>
                      </td>
                      <td className="px-4 py-2 text-right font-bold text-slate-500 uppercase text-[9px] border-r border-slate-200">Tạm tính:</td>
                      <td className="px-4 py-2 text-right font-black text-slate-700">{formatCurrency(activeQuote.subTotal)}</td>
                    </tr>
                    {activeQuote.includeVat && (
                      <tr>
                        <td className="px-4 py-2 text-right font-bold text-slate-500 uppercase text-[9px] border-r border-slate-200">VAT ({activeQuote.vatRate}%):</td>
                        <td className="px-4 py-2 text-right font-black text-slate-700">{formatCurrency(activeQuote.vatAmount)}</td>
                      </tr>
                    )}
                    <tr className="bg-slate-900">
                      <td className="px-4 py-4 text-right font-black uppercase text-amber-500 tracking-widest border-r border-white/10">TỔNG CỘNG:</td>
                      <td className="px-4 py-4 text-right font-black text-white tracking-tighter" style={{ fontSize: `${settings.tableFontSize + 8}px` }}>
                        {formatCurrency(activeQuote.grandTotal)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* TERMS & CONDITIONS */}
              <div className="mb-10 px-1">
                 <h4 className="text-[9px] font-black uppercase text-slate-900 mb-2 tracking-widest flex items-center">
                   <div className="w-1.5 h-1.5 bg-amber-500 mr-2"></div> Ghi chú & Hiệu lực báo giá:
                 </h4>
                 <div className="text-[8px] font-bold text-slate-500 leading-relaxed whitespace-pre-wrap uppercase tracking-tight border-l-2 border-slate-200 pl-4">
                    {settings.footerNotes}
                 </div>
              </div>

              {/* SIGNATURES SECTION */}
              <div className="grid grid-cols-2 gap-10 mt-12">
                 <div className="text-center">
                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-20">{settings.signatureLeftTitle}</p>
                    <p className="text-[11px] font-black uppercase text-slate-900 tracking-tight">{getCreatorName(activeQuote)}</p>
                    <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-1">Hệ thống FAAM Solar</p>
                 </div>
                 <div className="text-center relative">
                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-20">{settings.signatureRightTitle}</p>
                    <p className="text-[11px] font-black uppercase text-slate-900 tracking-tight">{companyInfo.representativeName}</p>
                    <p className="text-[8px] font-bold text-amber-500 uppercase tracking-widest mt-1">{companyInfo.representativeRole}</p>
                    
                    {/* Stamp overlay */}
                    <div className="absolute top-12 right-1/4 w-28 h-28 border-4 border-rose-600/10 rounded-full flex items-center justify-center -rotate-12 pointer-events-none opacity-20">
                      <div className="border-2 border-rose-600/10 rounded-full w-24 h-24 flex items-center justify-center p-2 text-center">
                        <span className="text-[7px] font-black text-rose-600/30 uppercase leading-none tracking-tighter">PHÒNG KINH DOANH<br/>FAAM SOLAR<br/>ĐÃ XÁC THỰC</span>
                      </div>
                    </div>
                 </div>
              </div>

              {/* QR CODE Verification */}
              {settings.showQrCode && (
                <div className="mt-20 flex justify-center border-t border-slate-50 pt-8">
                   <div className="text-center opacity-25 grayscale scale-75">
                      <div className="w-16 h-16 bg-white border border-slate-200 rounded-lg mx-auto flex items-center justify-center p-2 mb-2">
                        <LinkIcon size={24} className="text-slate-300" />
                      </div>
                      <p className="text-[7px] font-black text-slate-400 uppercase tracking-[0.3em]">Xác thực báo giá trực tuyến</p>
                   </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuotationView;
