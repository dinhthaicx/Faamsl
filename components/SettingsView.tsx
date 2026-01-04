
import React from 'react';
import { Building2, FileEdit, Check, Globe, Mail, Phone, MapPin, UserCheck, Briefcase, Palette, Type, Eye, Layout, ImageIcon, Sun, AlignCenter, Type as FontIcon, CreditCard, Info } from 'lucide-react';
import { CompanyInfo, QuotationSettings } from '../types';

interface Props {
  companyInfo: CompanyInfo;
  setCompanyInfo: React.Dispatch<React.SetStateAction<CompanyInfo>>;
  quoteSettings: QuotationSettings;
  setQuoteSettings: React.Dispatch<React.SetStateAction<QuotationSettings>>;
}

const SettingsView: React.FC<Props> = ({ companyInfo, setCompanyInfo, quoteSettings, setQuoteSettings }) => {
  const fontSizeOptions = [
    { label: 'Tiêu ngữ Quốc gia', key: 'nationalMottoFontSize', min: 6, max: 20 },
    { label: 'Tiêu đề báo giá', key: 'titleFontSize', min: 18, max: 48 },
    { label: 'Nội dung chung', key: 'contentFontSize', min: 8, max: 16 },
    { label: 'Bảng thiết bị', key: 'tableFontSize', min: 7, max: 14 },
    { label: 'Ghi chú / Footer', key: 'footerFontSize', min: 6, max: 12 },
    { label: 'Họ tên chữ ký', key: 'signatureFontSize', min: 10, max: 20 },
  ];

  const colorOptions = [
    { label: 'Màu tiêu đề chính', key: 'primaryColor' },
    { label: 'Màu nhấn (Accent)', key: 'accentColor' },
    { label: 'Màu chữ Header', key: 'headerTextColor' },
    { label: 'Nền đầu bảng', key: 'tableHeaderBgColor' },
    { label: 'Chữ đầu bảng', key: 'tableHeaderTextColor' },
  ];

  return (
    <div className="animate-in fade-in duration-500 max-w-7xl mx-auto space-y-12 pb-32">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-3xl font-black text-white tracking-tight uppercase">Cấu hình Hệ thống</h2>
          <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest mt-1">Cá nhân hóa thương hiệu & Báo giá FAAM SOLAR</p>
        </div>
        <div className="bg-gray-900 text-emerald-400 px-6 py-2 rounded-xl font-black text-[9px] uppercase tracking-widest border border-emerald-900/50 flex items-center space-x-2">
          <Check size={14} strokeWidth={4} />
          <span>Lưu tự động</span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
        <div className="xl:col-span-2 space-y-10">
          {/* Company Info */}
          <div className="bg-gray-900 p-10 rounded-[2.5rem] border border-gray-800 shadow-2xl space-y-8">
            <div className="flex items-center space-x-4 border-b border-gray-800 pb-6">
              <div className="p-3 bg-gray-800 text-amber-500 rounded-2xl border border-gray-700 shadow-lg"><Building2 size={24} /></div>
              <h3 className="text-lg font-black text-white uppercase tracking-tight">Thông tin doanh nghiệp</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Tên công ty Solar</label>
                <input type="text" value={companyInfo.name} onChange={e => setCompanyInfo({...companyInfo, name: e.target.value})} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none focus:border-amber-500 text-white font-bold" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Địa chỉ trụ sở</label>
                <input type="text" value={companyInfo.address} onChange={e => setCompanyInfo({...companyInfo, address: e.target.value})} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none text-white font-medium" />
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Đại diện pháp luật</label>
                <input type="text" value={companyInfo.representativeName} onChange={e => setCompanyInfo({...companyInfo, representativeName: e.target.value})} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none text-white font-black" />
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Chức vụ</label>
                <input type="text" value={companyInfo.representativeRole} onChange={e => setCompanyInfo({...companyInfo, representativeRole: e.target.value})} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none text-amber-500 font-bold" />
              </div>
            </div>
          </div>

          {/* Quotation Branding & Colors */}
          <div className="bg-gray-900 p-10 rounded-[2.5rem] border border-gray-800 shadow-2xl space-y-8">
            <div className="flex items-center space-x-4 border-b border-gray-800 pb-6">
              <div className="p-3 bg-gray-800 text-rose-500 rounded-2xl border border-gray-700 shadow-lg"><Palette size={24} /></div>
              <h3 className="text-lg font-black text-white uppercase tracking-tight">Thương hiệu & Màu sắc Báo giá</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
              <div className="md:col-span-2">
                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Tiêu đề bản báo giá</label>
                <input type="text" value={quoteSettings.title} onChange={e => setQuoteSettings({...quoteSettings, title: e.target.value})} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none focus:border-rose-500 text-white font-black uppercase" />
              </div>
              {colorOptions.map(color => (
                <div key={color.key} className="space-y-3">
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">{color.label}</label>
                  <div className="flex items-center gap-3">
                    <input 
                      type="color" 
                      value={(quoteSettings as any)[color.key]} 
                      onChange={e => setQuoteSettings({...quoteSettings, [color.key]: e.target.value})}
                      className="w-12 h-12 rounded-xl bg-gray-800 border border-gray-700 p-1 cursor-pointer"
                    />
                    <input 
                      type="text" 
                      value={(quoteSettings as any)[color.key]} 
                      onChange={e => setQuoteSettings({...quoteSettings, [color.key]: e.target.value})}
                      className="flex-1 px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl outline-none text-[11px] font-mono text-gray-400"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Typography */}
          <div className="bg-gray-900 p-10 rounded-[2.5rem] border border-gray-800 shadow-2xl space-y-8">
            <div className="flex items-center space-x-4 border-b border-gray-800 pb-6">
              <div className="p-3 bg-gray-800 text-indigo-500 rounded-2xl border border-gray-700 shadow-lg"><FontIcon size={24} /></div>
              <h3 className="text-lg font-black text-white uppercase tracking-tight">Kích thước chữ (In ấn A4)</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
              {fontSizeOptions.map(option => (
                <div key={option.key} className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">{option.label}</label>
                    <span className="text-[10px] font-black text-amber-500 bg-gray-800 px-3 py-1 rounded-lg border border-gray-700">{(quoteSettings as any)[option.key]}px</span>
                  </div>
                  <input 
                    type="range" min={option.min} max={option.max} 
                    value={(quoteSettings as any)[option.key]} 
                    onChange={e => setQuoteSettings({...quoteSettings, [option.key]: parseInt(e.target.value)})}
                    className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  />
                </div>
              ))}
              <div className="space-y-4">
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Font Family</label>
                <select value={quoteSettings.fontFamily} onChange={e => setQuoteSettings({...quoteSettings, fontFamily: e.target.value})} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none text-white font-black">
                   <option value="Inter">Inter UI (Hiện đại)</option>
                   <option value="'Times New Roman', serif">Hành chính (Times New Roman)</option>
                   <option value="'Arial', sans-serif">Phổ biến (Arial)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Quotation Content Details */}
          <div className="bg-gray-900 p-10 rounded-[2.5rem] border border-gray-800 shadow-2xl space-y-8">
            <div className="flex items-center space-x-4 border-b border-gray-800 pb-6">
              <div className="p-3 bg-gray-800 text-emerald-500 rounded-2xl border border-gray-700 shadow-lg"><FileEdit size={24} /></div>
              <h3 className="text-lg font-black text-white uppercase tracking-tight">Nội dung chi tiết báo giá</h3>
            </div>
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1 flex items-center">
                  <CreditCard size={12} className="mr-2" /> Thông tin tài khoản ngân hàng
                </label>
                <textarea 
                  value={quoteSettings.bankInfo} 
                  onChange={e => setQuoteSettings({...quoteSettings, bankInfo: e.target.value})} 
                  className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none focus:border-emerald-500 text-white font-medium h-24 resize-none leading-relaxed"
                  placeholder="STK: 123456789 - Ngân hàng Vietcombank - CN TP.HCM"
                ></textarea>
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1 flex items-center">
                  <Info size={12} className="mr-2" /> Ghi chú & Điều khoản (Footer)
                </label>
                <textarea 
                  value={quoteSettings.footerNotes} 
                  onChange={e => setQuoteSettings({...quoteSettings, footerNotes: e.target.value})} 
                  className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none focus:border-emerald-500 text-white font-medium h-32 resize-none leading-relaxed"
                  placeholder="* Báo giá có hiệu lực trong vòng 15 ngày..."
                ></textarea>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Tiêu đề bên ký khách hàng</label>
                  <input type="text" value={quoteSettings.signatureLeftTitle} onChange={e => setQuoteSettings({...quoteSettings, signatureLeftTitle: e.target.value})} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none text-white font-bold" />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Tiêu đề bên ký công ty</label>
                  <input type="text" value={quoteSettings.signatureRightTitle} onChange={e => setQuoteSettings({...quoteSettings, signatureRightTitle: e.target.value})} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none text-white font-bold" />
                </div>
              </div>
              <div className="flex flex-wrap gap-6 pt-4">
                 <button 
                  onClick={() => setQuoteSettings({...quoteSettings, showQrCode: !quoteSettings.showQrCode})}
                  className={`flex items-center gap-3 px-6 py-3 rounded-xl border transition-all ${quoteSettings.showQrCode ? 'bg-indigo-600/10 border-indigo-500 text-indigo-400' : 'bg-gray-800 border-gray-700 text-gray-500'}`}
                 >
                    <div className={`w-4 h-4 rounded border flex items-center justify-center ${quoteSettings.showQrCode ? 'bg-indigo-500 border-indigo-400' : 'border-gray-600'}`}>
                      {quoteSettings.showQrCode && <Check size={12} className="text-white" />}
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest">Hiển thị QR xác thực</span>
                 </button>
                 <button 
                  onClick={() => setQuoteSettings({...quoteSettings, showBankInfo: !quoteSettings.showBankInfo})}
                  className={`flex items-center gap-3 px-6 py-3 rounded-xl border transition-all ${quoteSettings.showBankInfo ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400' : 'bg-gray-800 border-gray-700 text-gray-500'}`}
                 >
                    <div className={`w-4 h-4 rounded border flex items-center justify-center ${quoteSettings.showBankInfo ? 'bg-emerald-500 border-emerald-400' : 'border-gray-600'}`}>
                      {quoteSettings.showBankInfo && <Check size={12} className="text-white" />}
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest">Hiển thị thông tin thanh toán</span>
                 </button>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Preview */}
        <div className="sticky top-10 h-fit space-y-8">
           <div className="bg-gray-900 p-8 rounded-[3rem] border border-gray-800 shadow-2xl space-y-6 relative overflow-hidden">
              <div className="absolute -right-10 -bottom-10 opacity-[0.03] rotate-12 pointer-events-none"><Sun size={250} /></div>
              <h4 className="text-[11px] font-black text-amber-500 uppercase tracking-[0.3em]">Mô phỏng Báo giá A4</h4>
              <p className="text-[10px] font-medium text-gray-500 leading-relaxed uppercase">Giao diện thực tế sẽ thay đổi theo các thông số màu sắc và kích thước bạn chọn.</p>
              
              <div className="aspect-[1/1.4] bg-white rounded-lg shadow-2xl p-6 scale-90 origin-top overflow-hidden">
                 {/* Header Mockup */}
                 <div className="flex justify-between items-start mb-6 pb-4 border-b border-gray-100">
                    <div className="w-10 h-10 bg-slate-900 rounded flex items-center justify-center text-amber-500"><Sun size={20} /></div>
                    <div className="text-[6px] text-slate-400 font-bold uppercase text-right space-y-1">
                       <div className="w-20 h-1.5 bg-slate-900 rounded ml-auto"></div>
                       <div className="w-16 h-1 bg-slate-200 rounded ml-auto"></div>
                       <div className="w-12 h-1 bg-slate-200 rounded ml-auto"></div>
                    </div>
                 </div>

                 {/* Title Mockup */}
                 <div className="text-center mb-6 space-y-2">
                    <div 
                      className="w-3/4 h-3 rounded mx-auto" 
                      style={{ backgroundColor: quoteSettings.primaryColor }}
                    ></div>
                    <div className="w-1/4 h-1.5 bg-slate-100 rounded mx-auto"></div>
                 </div>

                 {/* Table Mockup */}
                 <div className="border border-slate-200 rounded overflow-hidden mb-6">
                    <div className="h-4 w-full" style={{ backgroundColor: quoteSettings.tableHeaderBgColor }}></div>
                    <div className="p-2 space-y-2">
                       <div className="flex gap-2"><div className="w-4 h-4 bg-slate-50 rounded"></div><div className="flex-1 h-4 bg-slate-50 rounded"></div><div className="w-8 h-4 bg-slate-50 rounded"></div></div>
                       <div className="flex gap-2"><div className="w-4 h-4 bg-slate-50 rounded"></div><div className="flex-1 h-4 bg-slate-50 rounded"></div><div className="w-8 h-4 bg-slate-50 rounded"></div></div>
                       <div className="flex gap-2"><div className="w-4 h-4 bg-slate-50 rounded"></div><div className="flex-1 h-4 bg-slate-50 rounded"></div><div className="w-8 h-4 bg-slate-50 rounded"></div></div>
                    </div>
                 </div>

                 {/* Signature Mockup */}
                 <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-50">
                    <div className="space-y-1">
                       <div className="w-16 h-1 bg-slate-300 rounded mx-auto"></div>
                       <div className="h-10"></div>
                       <div className="w-20 h-1.5 bg-slate-900 rounded mx-auto"></div>
                    </div>
                    <div className="space-y-1">
                       <div className="w-16 h-1 bg-slate-300 rounded mx-auto"></div>
                       <div className="h-10"></div>
                       <div className="w-20 h-1.5 bg-slate-900 rounded mx-auto"></div>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
