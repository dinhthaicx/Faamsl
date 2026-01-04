
import React, { useState, useEffect, useMemo } from 'react';
import { ShieldCheck, Search, Clock, Calendar, Phone, MapPin, ArrowRight, AlertTriangle, ShieldAlert, User as UserIcon, Briefcase, Zap } from 'lucide-react';
import { Project, Staff, Device, Category, Quotation, WarrantyItem } from '../types';
import ProjectDetail from './ProjectDetail';

interface Props {
  projects: Project[];
  staff: Staff[];
  devices: Device[];
  categories: Category[];
  quotes: Quotation[];
  currentUser: Staff;
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
}

const WarrantyListView: React.FC<Props> = ({ projects, staff, devices, categories, quotes, currentUser, setProjects }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const handoverProjects = useMemo(() => {
    return projects
      .filter(p => p.status === 'Completed' && p.handoverDate && p.warrantyMonths)
      .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.customerName.toLowerCase().includes(searchTerm.toLowerCase()))
      .sort((a, b) => {
         const getExp = (p: Project) => {
            const [d, m, y] = p.handoverDate!.split('/').map(Number);
            const date = new Date(y, m - 1, d);
            return new Date(date.setMonth(date.getMonth() + p.warrantyMonths!)).getTime();
         };
         return getExp(a) - getExp(b);
      });
  }, [projects, searchTerm]);

  const getWarrantyInfo = (startDateStr: string, months: number) => {
    const [d, m, y] = startDateStr.split('/').map(Number);
    const startDate = new Date(y, m - 1, d);
    const expiryDate = new Date(new Date(y, m - 1, d).setMonth(startDate.getMonth() + months));
    
    const diffTime = expiryDate.getTime() - currentTime.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let status: 'good' | 'warning' | 'expired' = 'good';
    if (diffDays <= 0) status = 'expired';
    else if (diffDays <= 90) status = 'warning';

    return {
      expiryDate: expiryDate.toLocaleDateString('vi-VN'),
      daysRemaining: diffDays,
      status
    };
  };

  const handleUpdateStatus = (projectId: string, status: Project['status'], extra?: Partial<Project>) => {
    setProjects(prev => prev.map(p => p.id === projectId ? { ...p, status, ...extra } : p));
    if (activeProject?.id === projectId) {
      setActiveProject(prev => prev ? { ...prev, status, ...extra } : null);
    }
  };

  return (
    <div className="animate-in fade-in duration-700">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-10">
        <div>
          <h2 className="text-xl lg:text-3xl font-black text-white tracking-tight uppercase leading-none mb-2">Bảo hành Solar</h2>
          <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.2em]">Hệ thống giám sát thời hạn thiết bị & hạng mục</p>
        </div>
        <div className="relative w-full lg:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
          <input 
            type="text" 
            placeholder="Tìm dự án hoặc khách hàng..." 
            value={searchTerm} 
            onChange={e => setSearchTerm(e.target.value)} 
            className="w-full pl-12 pr-4 py-3 bg-gray-900 border border-gray-800 rounded-2xl outline-none focus:border-emerald-500 shadow-xl text-sm font-bold text-gray-100 placeholder:text-gray-600 transition-all" 
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-20">
        {handoverProjects.map(project => {
          const mainWarranty = getWarrantyInfo(project.handoverDate!, project.warrantyMonths!);
          
          return (
            <div 
              key={project.id} 
              className={`group bg-gray-900 rounded-[2.5rem] border border-gray-800 shadow-2xl hover:border-emerald-500/30 transition-all duration-500 flex flex-col relative overflow-hidden ${mainWarranty.status === 'expired' ? 'opacity-50 grayscale' : ''}`}
            >
               {/* Sidebar Accent Color */}
               <div className={`absolute left-0 top-0 bottom-0 w-2 
                 ${mainWarranty.status === 'good' ? 'bg-emerald-500' : 
                   mainWarranty.status === 'warning' ? 'bg-amber-500' : 
                   'bg-rose-500'}`} />

               <div className="p-8 space-y-6">
                  <div className="flex justify-between items-start">
                    <div className="p-3 bg-gray-800 text-emerald-500 rounded-2xl border border-gray-700">
                      <ShieldCheck size={24} />
                    </div>
                    <div className={`px-4 py-2 rounded-xl text-[8px] font-black uppercase tracking-widest border flex items-center gap-2
                      ${mainWarranty.status === 'good' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                        mainWarranty.status === 'warning' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 
                        'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
                      {mainWarranty.status === 'expired' ? 'Hết hạn' : `Còn ${mainWarranty.daysRemaining} ngày`}
                    </div>
                  </div>

                  <div>
                    <h3 onClick={() => setActiveProject(project)} className="text-xl font-black text-white uppercase tracking-tight line-clamp-1 cursor-pointer hover:text-emerald-500 transition-colors mb-2">{project.name}</h3>
                    <div className="flex items-center gap-3 text-gray-500 text-[9px] font-black uppercase tracking-widest">
                       <span className="flex items-center text-indigo-400"><UserIcon size={12} className="mr-1.5"/> {project.customerName}</span>
                    </div>
                  </div>

                  {/* List of Detailed Device Warranty Countdowns */}
                  <div className="bg-gray-950/50 rounded-3xl p-5 border border-gray-800/50 space-y-4">
                     <p className="text-[8px] font-black text-gray-600 uppercase tracking-[0.2em] mb-2 border-b border-gray-800 pb-2">Đếm ngược hạng mục</p>
                     
                     <div className="space-y-3 max-h-40 overflow-y-auto custom-scrollbar pr-2">
                        {/* Always show main project warranty */}
                        <div className="space-y-1.5">
                           <div className="flex justify-between text-[9px] font-black uppercase">
                              <span className="text-white">Toàn hệ thống</span>
                              <span className={mainWarranty.status === 'good' ? 'text-emerald-500' : 'text-amber-500'}>{mainWarranty.daysRemaining} ngày</span>
                           </div>
                           <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                              <div className="h-full bg-emerald-500 rounded-full transition-all duration-1000" style={{ width: `${Math.max(5, Math.min(100, (mainWarranty.daysRemaining / (project.warrantyMonths! * 30)) * 100))}%` }}></div>
                           </div>
                        </div>

                        {project.warrantyItems?.map(item => {
                           const info = getWarrantyInfo(item.startDate!, item.durationMonths);
                           return (
                              <div key={item.id} className="space-y-1.5 opacity-80 hover:opacity-100 transition-opacity">
                                 <div className="flex justify-between text-[9px] font-black uppercase">
                                    <span className="text-gray-400 truncate max-w-[120px]">{item.name}</span>
                                    <span className={info.status === 'good' ? 'text-indigo-400' : 'text-rose-400'}>{info.daysRemaining} ngày</span>
                                 </div>
                                 <div className="h-1 bg-gray-800 rounded-full overflow-hidden">
                                    <div className={`h-full rounded-full transition-all duration-1000 ${info.status === 'good' ? 'bg-indigo-500' : 'bg-rose-500'}`} style={{ width: `${Math.max(5, Math.min(100, (info.daysRemaining / (item.durationMonths * 30)) * 100))}%` }}></div>
                                 </div>
                              </div>
                           );
                        })}
                     </div>
                  </div>

                  <div className="pt-4 flex items-center justify-between border-t border-gray-800">
                     <div className="flex items-center gap-2">
                        <Calendar size={12} className="text-gray-600" />
                        <span className="text-[9px] font-black text-gray-500 uppercase tracking-tighter">Bắt đầu: {project.handoverDate}</span>
                     </div>
                     <button onClick={() => setActiveProject(project)} className="p-3 bg-gray-800 hover:bg-emerald-500 text-gray-500 hover:text-white rounded-xl transition-all shadow-xl">
                        <ArrowRight size={16} />
                     </button>
                  </div>
               </div>
            </div>
          );
        })}
        {handoverProjects.length === 0 && (
          <div className="col-span-full py-32 flex flex-col items-center justify-center text-gray-800 opacity-20">
            <ShieldCheck size={120} className="mb-4" />
            <p className="text-lg font-black uppercase tracking-[0.5em]">Hệ thống bảo hành trống</p>
          </div>
        )}
      </div>

      {activeProject && (
        <ProjectDetail 
          project={activeProject}
          onClose={() => setActiveProject(null)}
          devices={devices}
          quotes={quotes}
          categories={categories}
          staff={staff}
          currentUser={currentUser}
          canManage={currentUser.role === 'Admin'}
          formatCurrency={(a) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(a)}
          calculateWorkProgress={(p) => 100}
          calculatePaymentProgress={(p) => 100}
          calculateHandoverValue={(p) => 0}
          handleUpdateStatus={handleUpdateStatus}
          handleToggleStage={() => {}}
          handleUpdateStageStaff={() => {}}
          handleAddPaymentStage={() => {}}
          handleUpdatePaymentStage={() => {}}
          handleDeletePaymentStage={() => {}}
          handleTogglePaymentStatus={() => {}}
          handleAddAssignedDevice={() => {}}
          handleUpdateDeviceQuantity={() => {}}
          handleFileUpload={() => {}}
          handleDeleteAttachment={() => {}}
          handleAddComment={() => {}}
          setZoomImage={() => {}}
          onDeleteProject={() => {}}
        />
      )}
    </div>
  );
};

export default WarrantyListView;
