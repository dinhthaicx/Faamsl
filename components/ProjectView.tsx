
import React, { useState, useMemo } from 'react';
import { Plus, Search, X, Check, User, Phone, MapPin, Calendar, FileText, Layout, Filter, Users, UserCheck, ChevronDown, CheckCircle2 } from 'lucide-react';
import { Project, Customer, Staff, ProjectStage, ProjectComment, Attachment, Device, PaymentStage, MasterStage, Category, Quotation } from '../types';
import ProjectGrid from './ProjectGrid';
import ProjectDetail from './ProjectDetail';

const filterTabs = [
  { id: 'All', label: 'Tất cả' },
  { id: 'Survey', label: 'Khảo sát' },
  { id: 'Construction', label: 'Thi công' },
  { id: 'Handover', label: 'Nghiệm thu' },
  { id: 'Unpaid', label: 'Chưa thu đủ' },
  { id: 'Paid', label: 'Đã tất toán' },
  { id: 'InWarranty', label: 'Bảo hành' },
];

interface Props {
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  staff: Staff[];
  devices: Device[];
  quotes: Quotation[];
  currentUser: Staff;
  masterStages: MasterStage[];
  categories: Category[];
  onCreateQuotation?: (project: Project) => void;
  onOpenQuotation?: (quoteId: string) => void;
}

const ProjectView: React.FC<Props> = ({ 
  projects, setProjects, customers, setCustomers, staff, devices, quotes,
  currentUser, masterStages, categories, onCreateQuotation, onOpenQuotation
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('All');
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [zoomImage, setZoomImage] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [showCustomerList, setShowCustomerList] = useState(false);

  const canManageProjects = currentUser.permissions.canManageProjects || currentUser.role === 'Admin';

  const [formData, setFormData] = useState<Partial<Project>>({
    name: '',
    customerName: '',
    customerPhone: '',
    customerAddress: '',
    surveyNotes: '',
    totalValue: 0,
    deadline: '',
    stages: [],
    payments: [],
    assignedDevices: []
  });

  // Gán nhiều nhân viên: Record<stageId, staffId[]>
  const [stageAssignments, setStageAssignments] = useState<Record<string, string[]>>({});

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(amount);
  };

  const calculateWorkProgress = (p: Project) => {
    if (!p.stages || p.stages.length === 0) return 0;
    const completed = p.stages.filter(s => s.status === 'completed').length;
    return Math.round((completed / p.stages.length) * 100);
  };

  const calculatePaymentProgress = (p: Project) => {
    if (!p.totalValue || p.totalValue === 0) return 0;
    const totalPaid = p.payments?.filter(pay => pay.isPaid).reduce((acc, curr) => acc + curr.amount, 0) || 0;
    return Math.round((totalPaid / p.totalValue) * 100);
  };

  const checkWarrantyExpired = (p: Project) => {
    if (p.status !== 'Completed' || !p.handoverDate || !p.warrantyMonths) return false;
    const [d, m, y] = p.handoverDate.split('/').map(Number);
    const hDate = new Date(y, m - 1, d);
    const expiryDate = new Date(hDate.setMonth(hDate.getMonth() + p.warrantyMonths));
    return expiryDate < new Date();
  };

  const filteredProjects = useMemo(() => {
    return projects
      .filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            p.customerName.toLowerCase().includes(searchTerm.toLowerCase());
        
        const payProgress = calculatePaymentProgress(p);
        const isWarrantyExpired = checkWarrantyExpired(p);

        let matchesTab = true;
        if (activeTab === 'Survey') matchesTab = p.status === 'Planning';
        else if (activeTab === 'Construction') matchesTab = p.status === 'Construction';
        else if (activeTab === 'Handover') matchesTab = p.status === 'Completed';
        else if (activeTab === 'Unpaid') matchesTab = payProgress < 100;
        else if (activeTab === 'Paid') matchesTab = payProgress === 100;
        else if (activeTab === 'InWarranty') matchesTab = p.status === 'Completed' && !isWarrantyExpired;

        return matchesSearch && matchesTab;
      })
      .sort((a, b) => {
        const dateA = new Date(a.deadline.split('/').reverse().join('-')).getTime();
        const dateB = new Date(b.deadline.split('/').reverse().join('-')).getTime();
        return dateA - dateB;
      });
  }, [projects, searchTerm, activeTab]);

  const updateProjectInState = (projectId: string, updates: Partial<Project>) => {
    setProjects(prev => {
      const updated = prev.map(p => p.id === projectId ? { ...p, ...updates } : p);
      const active = updated.find(p => p.id === projectId);
      if (active) setActiveProject(active);
      return updated;
    });
  };

  const projectHandlers = {
    handleUpdateStatus: (id: string, s: Project['status'], extra?: Partial<Project>) => updateProjectInState(id, { status: s, ...extra }),
    
    handleToggleStage: (projectId: string, stageId: string, status: ProjectStage['status']) => {
      const project = projects.find(p => p.id === projectId);
      if (!project) return;
      const updatedStages = project.stages.map(s => 
        s.id === stageId ? { ...s, status, isCompleted: status === 'completed', completedAt: status === 'completed' ? new Date().toLocaleDateString('vi-VN') : undefined } : s
      );
      updateProjectInState(projectId, { stages: updatedStages });
    },

    // Sửa thêm bớt nhân viên trong công đoạn
    handleUpdateStageStaff: (projectId: string, stageId: string, staffIds: string[]) => {
      const project = projects.find(p => p.id === projectId);
      if (!project) return;
      const updatedStages = project.stages.map(s => 
        s.id === stageId ? { ...s, staffIds } : s
      );
      updateProjectInState(projectId, { stages: updatedStages });
    },

    handleAddPaymentStage: (projectId: string, name: string, amount: number) => {
      const project = projects.find(p => p.id === projectId);
      if (!project) return;
      const newPayment: PaymentStage = { id: `pay-${Date.now()}`, name, amount, isPaid: false, attachments: [] };
      updateProjectInState(projectId, { payments: [...(project.payments || []), newPayment] });
    },

    handleUpdatePaymentStage: (projectId: string, paymentId: string, name: string, amount: number) => {
      const project = projects.find(p => p.id === projectId);
      if (!project) return;
      const updated = project.payments.map(p => p.id === paymentId ? { ...p, name, amount } : p);
      updateProjectInState(projectId, { payments: updated });
    },

    handleDeletePaymentStage: (projectId: string, paymentId: string) => {
      const project = projects.find(p => p.id === projectId);
      if (!project) return;
      updateProjectInState(projectId, { payments: project.payments.filter(p => p.id !== paymentId) });
    },

    handleTogglePaymentStatus: (paymentId: string) => {
      if (!activeProject) return;
      const updated = activeProject.payments.map(p => 
        p.id === paymentId ? { ...p, isPaid: !p.isPaid, paidAt: !p.isPaid ? new Date().toLocaleDateString('vi-VN') : undefined } : p
      );
      updateProjectInState(activeProject.id, { payments: updated });
    },

    handleAddAssignedDevice: (device: Device) => {
      if (!activeProject) return;
      const assigned = activeProject.assignedDevices || [];
      const existing = assigned.find(d => d.deviceId === device.id);
      if (existing) {
        updateProjectInState(activeProject.id, { 
          assignedDevices: assigned.map(d => d.deviceId === device.id ? { ...d, quantity: d.quantity + 1 } : d) 
        });
      } else {
        updateProjectInState(activeProject.id, { 
          assignedDevices: [...assigned, { deviceId: device.id, quantity: 1 }] 
        });
      }
    },

    handleUpdateDeviceQuantity: (deviceId: string, delta: number) => {
      if (!activeProject) return;
      const updated = activeProject.assignedDevices?.map(d => 
        d.deviceId === deviceId ? { ...d, quantity: Math.max(0, d.quantity + delta) } : d
      ).filter(d => d.quantity > 0);
      updateProjectInState(activeProject.id, { assignedDevices: updated });
    },

    handleFileUpload: async (ownerId: string, e: React.ChangeEvent<HTMLInputElement>, target: 'stage' | 'payment') => {
      if (!activeProject) return;
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        const newAtt: Attachment = {
          id: `att-${Date.now()}`,
          name: file.name,
          url: base64,
          type: file.type.startsWith('image/') ? 'image' : 'file',
          uploadedAt: new Date().toLocaleString('vi-VN'),
          size: file.size
        };

        if (target === 'stage') {
          const updatedStages = activeProject.stages.map(s => 
            s.id === ownerId ? { ...s, attachments: [...(s.attachments || []), newAtt] } : s
          );
          updateProjectInState(activeProject.id, { stages: updatedStages });
        } else {
          const updatedPayments = activeProject.payments.map(p => 
            p.id === ownerId ? { ...p, attachments: [...(p.attachments || []), newAtt] } : p
          );
          updateProjectInState(activeProject.id, { payments: updatedPayments });
        }
      };
      reader.readAsDataURL(file);
    },

    handleDeleteAttachment: (ownerId: string, attId: string, target: 'stage' | 'payment') => {
      if (!activeProject) return;
      if (target === 'stage') {
        const updated = activeProject.stages.map(s => 
          s.id === ownerId ? { ...s, attachments: s.attachments?.filter(a => a.id !== attId) } : s
        );
        updateProjectInState(activeProject.id, { stages: updated });
      } else {
        const updated = activeProject.payments.map(p => 
          p.id === ownerId ? { ...p, attachments: p.attachments?.filter(a => a.id !== attId) } : p
        );
        updateProjectInState(activeProject.id, { payments: updated });
      }
    },

    handleAddComment: (text: string) => {
      if (!activeProject) return;
      const newComment: ProjectComment = {
        id: `com-${Date.now()}`,
        staffId: currentUser.id,
        staffName: currentUser.name,
        content: text,
        timestamp: new Date().toLocaleString('vi-VN')
      };
      updateProjectInState(activeProject.id, { comments: [...(activeProject.comments || []), newComment] });
    },

    onDeleteProject: (id: string) => {
      if (confirm('Bạn có chắc chắn muốn xoá dự án này?')) {
        setProjects(prev => prev.filter(p => p.id !== id));
        setActiveProject(null);
      }
    }
  };

  const handleSelectCustomer = (c: Customer) => {
    setFormData({
      ...formData,
      customerName: c.name,
      customerPhone: c.phone,
      customerAddress: c.address,
      customerId: c.id
    });
    setShowCustomerList(false);
  };

  const toggleStaffAssignment = (stageId: string, staffId: string) => {
    setStageAssignments(prev => {
      const current = prev[stageId] || [];
      if (current.includes(staffId)) {
        return { ...prev, [stageId]: current.filter(id => id !== staffId) };
      }
      return { ...prev, [stageId]: [...current, staffId] };
    });
  };

  const handleSaveProject = () => {
    if (!formData.name?.trim() || !formData.customerName?.trim() || !formData.customerPhone?.trim() || !formData.deadline?.trim()) {
      alert('Vui lòng điền đầy đủ thông tin bắt buộc (*)!');
      return;
    }

    if (editingProject) {
      updateProjectInState(editingProject.id, formData);
    } else {
      const newProject: Project = {
        id: 'PRJ-' + Math.floor(1000 + Math.random() * 8999),
        name: formData.name || '',
        customerId: formData.customerId || 'manual', 
        customerName: formData.customerName || '',
        customerPhone: formData.customerPhone || '',
        customerAddress: formData.customerAddress || '',
        surveyNotes: formData.surveyNotes || '',
        totalValue: formData.totalValue || 0,
        createdAt: new Date().toLocaleDateString('vi-VN'),
        deadline: formData.deadline || '',
        status: 'Planning',
        stages: masterStages.map(ms => ({
          id: `st-${ms.id}-${Date.now()}`,
          name: ms.name,
          staffIds: stageAssignments[ms.id] || [currentUser.id],
          status: 'pending',
          isCompleted: false,
          attachments: []
        })),
        payments: [
          { id: `p1-${Date.now()}`, name: 'Tạm ứng đợt 1 (30%)', amount: (formData.totalValue || 0) * 0.3, isPaid: false, attachments: [] },
          { id: `p2-${Date.now()}`, name: 'Thanh toán đợt 2 (40%)', amount: (formData.totalValue || 0) * 0.4, isPaid: false, attachments: [] },
          { id: `p3-${Date.now()}`, name: 'Quyết toán đợt cuối (30%)', amount: (formData.totalValue || 0) * 0.3, isPaid: false, attachments: [] },
        ],
        assignedDevices: [],
        comments: []
      };
      setProjects(prev => [newProject, ...prev]);
    }
    setIsModalOpen(false);
    setStageAssignments({});
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
        <div>
          <h2 className="text-xl lg:text-3xl font-black text-white tracking-tight uppercase leading-none mb-2">Dự án FAAM Solar</h2>
          <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.2em]">Quản lý thi công & tài chính</p>
        </div>
        <div className="flex flex-wrap gap-3 w-full lg:w-auto">
          <div className="relative flex-1 lg:min-w-[320px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
            <input 
              type="text" 
              placeholder="Tìm tên khách hàng hoặc dự án..." 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)} 
              className="w-full pl-12 pr-4 py-3 bg-gray-900 border border-gray-800 rounded-2xl outline-none focus:border-amber-500 text-sm font-bold text-gray-100 transition-all" 
            />
          </div>
          {canManageProjects && (
            <button 
              onClick={() => { setEditingProject(null); setFormData({name: '', customerName: '', customerPhone: '', customerAddress: '', totalValue: 0, deadline: ''}); setIsModalOpen(true); }} 
              className="flex items-center space-x-2 bg-amber-500 hover:bg-amber-600 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl transition-all active:scale-95"
            >
              <Plus size={20} />
              <span>Dự án mới</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-nowrap gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
        {filterTabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-2.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
              activeTab === tab.id 
                ? 'bg-amber-500 text-white' 
                : 'bg-gray-900 text-gray-500 hover:text-gray-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <ProjectGrid 
        projects={filteredProjects}
        staff={staff}
        onSelectProject={setActiveProject}
        onEditProject={(p) => { setEditingProject(p); setFormData(p); setIsModalOpen(true); }}
        canManage={canManageProjects}
        calculateWorkProgress={calculateWorkProgress}
        calculatePaymentProgress={calculatePaymentProgress}
      />

      {activeProject && (
        <ProjectDetail 
          project={activeProject}
          onClose={() => setActiveProject(null)}
          devices={devices}
          quotes={quotes}
          categories={categories}
          staff={staff}
          currentUser={currentUser}
          canManage={canManageProjects}
          formatCurrency={formatCurrency}
          calculateWorkProgress={calculateWorkProgress}
          calculatePaymentProgress={calculatePaymentProgress}
          calculateHandoverValue={(p) => p.assignedDevices?.reduce((acc, item) => acc + (item.quantity * (devices.find(x => x.id === item.deviceId)?.sellingPrice || 0)), 0) || 0}
          {...projectHandlers}
          setZoomImage={setZoomImage}
          onCreateQuotation={onCreateQuotation}
          onOpenQuotation={onOpenQuotation}
        />
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-950/90 backdrop-blur-md z-[400] flex items-center justify-center p-4">
          <div className="bg-gray-900 w-full max-w-4xl h-full lg:h-[90vh] rounded-[2.5rem] shadow-2xl flex flex-col border border-gray-800 animate-in zoom-in-95 duration-300 overflow-hidden">
            <div className="px-10 py-6 border-b border-gray-800 flex justify-between items-center bg-gray-900/50 shrink-0">
              <h3 className="text-xl font-black text-white uppercase tracking-tight">{editingProject ? 'Cập nhật Dự án' : 'Dự án mới'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-rose-500 transition-colors"><X size={28} /></button>
            </div>
            
            <div className="flex-1 overflow-y-auto custom-scrollbar p-10 space-y-10">
                {/* Section: Customer Info */}
                <div className="space-y-6">
                   <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 bg-indigo-500/10 text-indigo-500 rounded-lg flex items-center justify-center border border-indigo-500/20"><User size={16}/></div>
                      <h4 className="text-[10px] font-black text-white uppercase tracking-widest">Thông tin khách hàng</h4>
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="relative md:col-span-2">
                        <label className="block text-[10px] font-black text-gray-500 uppercase mb-2 tracking-widest ml-1">Tên khách hàng *</label>
                        <div className="relative group">
                           <input 
                             type="text" 
                             value={formData.customerName} 
                             onFocus={() => setShowCustomerList(true)}
                             onChange={e => setFormData({...formData, customerName: e.target.value})} 
                             className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none focus:border-amber-500 font-bold text-white pr-12" 
                             placeholder="Nhập hoặc chọn khách hàng..."
                           />
                           <button onClick={() => setShowCustomerList(!showCustomerList)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 group-hover:text-amber-500"><ChevronDown size={20}/></button>
                           {showCustomerList && (
                             <div className="absolute left-0 right-0 top-full mt-2 bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl z-[500] p-2 max-h-60 overflow-y-auto custom-scrollbar animate-in slide-in-from-top-2">
                               {customers.filter(c => c.name.toLowerCase().includes(formData.customerName?.toLowerCase() || '')).map(c => (
                                 <button key={c.id} onClick={() => handleSelectCustomer(c)} className="w-full text-left p-4 hover:bg-gray-700 rounded-xl flex items-center justify-between group transition-all">
                                   <div>
                                      <p className="text-sm font-bold text-white group-hover:text-amber-500">{c.name}</p>
                                      <p className="text-[10px] text-gray-500 font-bold uppercase">{c.phone}</p>
                                   </div>
                                   <UserCheck size={16} className="text-gray-600 opacity-0 group-hover:opacity-100" />
                                 </button>
                               ))}
                               {customers.length === 0 && <p className="p-4 text-center text-[10px] font-black text-gray-600 uppercase">Chưa có khách hàng nào</p>}
                             </div>
                           )}
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-gray-500 uppercase mb-2 tracking-widest ml-1">Số điện thoại *</label>
                        <input type="text" value={formData.customerPhone} onChange={e => setFormData({...formData, customerPhone: e.target.value})} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none focus:border-amber-500 font-bold text-white" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-gray-500 uppercase mb-2 tracking-widest ml-1">Hạn bàn giao (DD/MM/YYYY) *</label>
                        <input type="text" placeholder="30/01/2025" value={formData.deadline} onChange={e => setFormData({...formData, deadline: e.target.value})} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none focus:border-amber-500 font-bold text-white" />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-[10px] font-black text-gray-500 uppercase mb-2 tracking-widest ml-1">Địa chỉ thi công</label>
                        <input type="text" value={formData.customerAddress} onChange={e => setFormData({...formData, customerAddress: e.target.value})} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none focus:border-amber-500 font-bold text-white" />
                      </div>
                   </div>
                </div>

                {/* Section: Project Config */}
                <div className="space-y-6">
                   <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 bg-amber-500/10 text-amber-500 rounded-lg flex items-center justify-center border border-amber-500/20"><Layout size={16}/></div>
                      <h4 className="text-[10px] font-black text-white uppercase tracking-widest">Cấu hình dự án</h4>
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="md:col-span-2">
                        <label className="block text-[10px] font-black text-gray-500 uppercase mb-2 tracking-widest ml-1">Tên dự án Solar *</label>
                        <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none focus:border-amber-500 font-black text-white uppercase tracking-tight" placeholder="VD: HỆ THỐNG 5KWP - MR. HÙNG" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-gray-500 uppercase mb-2 tracking-widest ml-1">Tổng giá trị hợp đồng (VNĐ)</label>
                        <input type="number" value={formData.totalValue} onChange={e => setFormData({...formData, totalValue: Number(e.target.value)})} className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-2xl outline-none focus:border-amber-500 font-black text-amber-500 text-xl" />
                      </div>
                   </div>
                </div>

                {/* Section: Multi-Staff Assignment */}
                {!editingProject && (
                  <div className="space-y-6">
                    <div className="flex items-center gap-3 mb-2">
                       <div className="w-8 h-8 bg-emerald-500/10 text-emerald-500 rounded-lg flex items-center justify-center border border-emerald-500/20"><Users size={16}/></div>
                       <h4 className="text-[10px] font-black text-white uppercase tracking-widest">Gán nhân sự phụ trách (Có thể chọn nhiều)</h4>
                    </div>
                    <div className="space-y-4">
                       {masterStages.map(ms => (
                         <div key={ms.id} className="p-6 bg-gray-800/50 border border-gray-700 rounded-3xl space-y-4">
                            <div className="flex items-center gap-4">
                               <div className="w-8 h-8 bg-gray-900 rounded-xl flex items-center justify-center text-[10px] font-black text-amber-500 border border-gray-800">{ms.order}</div>
                               <span className="text-xs font-black text-white uppercase tracking-tight">{ms.name}</span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                               {staff.map(s => {
                                 const isSelected = (stageAssignments[ms.id] || []).includes(s.id);
                                 return (
                                   <button 
                                     key={s.id} 
                                     onClick={() => toggleStaffAssignment(ms.id, s.id)}
                                     className={`flex items-center gap-2 px-3 py-2 rounded-xl text-[9px] font-black uppercase transition-all border ${isSelected ? 'bg-indigo-600 text-white border-indigo-400 shadow-lg shadow-indigo-600/20' : 'bg-gray-900 text-gray-500 border-gray-800 hover:border-gray-700'}`}
                                   >
                                     {isSelected ? <CheckCircle2 size={12} /> : <div className="w-3 h-3 rounded-full border border-gray-700" />}
                                     {s.name}
                                   </button>
                                 );
                               })}
                            </div>
                         </div>
                       ))}
                    </div>
                  </div>
                )}
            </div>

            <div className="px-10 py-8 border-t border-gray-800 bg-gray-900 flex justify-end space-x-4 rounded-b-[2.5rem] shrink-0">
              <button onClick={() => setIsModalOpen(false)} className="px-8 py-3 text-gray-500 font-black text-xs uppercase tracking-widest hover:text-white">Đóng</button>
              <button onClick={handleSaveProject} className="px-14 py-4 bg-amber-500 text-white font-black rounded-2xl shadow-xl transition-all text-xs uppercase tracking-[0.2em] active:scale-95">LƯU DỰ ÁN</button>
            </div>
          </div>
        </div>
      )}

      {zoomImage && (
        <div className="fixed inset-0 bg-gray-950/98 z-[500] flex items-center justify-center p-8" onClick={() => setZoomImage(null)}>
           <img src={zoomImage} className="max-w-full max-h-full object-contain rounded-3xl shadow-2xl border border-white/10" />
        </div>
      )}
    </div>
  );
};

export default ProjectView;
