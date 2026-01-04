
import React, { useRef, useState, useEffect } from 'react';
import { X, Briefcase, User as UserIcon, DollarSign, Calculator, PlusCircle, Search, MinusCircle, CheckCircle2, Trash2, MessageSquare, Send, Plus, Phone, MapPin, ImageIcon, FileIcon, ShieldCheck, Zap, CreditCard, Package, FileText, Edit3, Users, Calendar, Clock, AlertCircle } from 'lucide-react';
import { Project, Device, Staff, ProjectStage, PaymentStage, Attachment, Category, AssignedDevice, Quotation, WarrantyItem } from '../types';

interface ProjectDetailProps {
  project: Project;
  onClose: () => void;
  devices: Device[];
  quotes: Quotation[];
  categories: Category[];
  staff: Staff[];
  currentUser: Staff;
  canManage: boolean;
  formatCurrency: (amount: number) => string;
  calculateWorkProgress: (p: Project) => number;
  calculatePaymentProgress: (p: Project) => number;
  calculateHandoverValue: (p: Project) => number;
  handleUpdateStatus: (projectId: string, status: Project['status'], extra?: Partial<Project>) => void;
  handleToggleStage: (projectId: string, stageId: string, status: ProjectStage['status']) => void;
  handleUpdateStageStaff: (projectId: string, stageId: string, staffIds: string[]) => void;
  handleAddPaymentStage: (projectId: string, name: string, amount: number) => void;
  handleUpdatePaymentStage: (projectId: string, paymentId: string, name: string, amount: number) => void;
  handleDeletePaymentStage: (projectId: string, paymentId: string) => void;
  handleTogglePaymentStatus: (paymentId: string) => void;
  handleAddAssignedDevice: (device: Device) => void;
  handleUpdateDeviceQuantity: (deviceId: string, delta: number) => void;
  handleFileUpload: (ownerId: string, e: React.ChangeEvent<HTMLInputElement>, target: 'stage' | 'payment') => void;
  handleDeleteAttachment: (ownerId: string, attId: string, target: 'stage' | 'payment') => void;
  handleAddComment: (text: string) => void;
  setZoomImage: (url: string | null) => void;
  onDeleteProject: (projectId: string) => void;
  onCreateQuotation?: (project: Project) => void;
  onOpenQuotation?: (quoteId: string) => void;
  updateProjectInState?: (projectId: string, updates: Partial<Project>) => void; // Pass this if available or handle internally
}

const ProjectDetail: React.FC<ProjectDetailProps> = ({
  project, onClose, devices, quotes, categories, staff, currentUser, canManage, formatCurrency,
  calculateWorkProgress, calculatePaymentProgress, calculateHandoverValue,
  handleUpdateStatus, handleToggleStage, handleUpdateStageStaff, handleAddPaymentStage, handleUpdatePaymentStage,
  handleDeletePaymentStage, handleTogglePaymentStatus, 
  handleAddAssignedDevice, handleUpdateDeviceQuantity, handleFileUpload, handleDeleteAttachment,
  handleAddComment, setZoomImage, onDeleteProject, onCreateQuotation, onOpenQuotation,
  updateProjectInState
}) => {
  const [commentText, setCommentText] = useState('');
  const [deviceSearch, setDeviceSearch] = useState('');
  const [showDeviceSearch, setShowDeviceSearch] = useState(false);
  const [showWarrantyModal, setShowWarrantyModal] = useState(false);
  const [warrantyMonths, setWarrantyMonths] = useState(project.warrantyMonths || 12);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentForm, setPaymentForm] = useState({ name: '', amount: 0, id: '' });
  const [isEditingPayment, setIsEditingPayment] = useState(false);

  // Warranty Items State
  const [newWarrantyItem, setNewWarrantyItem] = useState({ name: '', months: 12 });

  const stageFileRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});
  const paymentFileRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});
  const commentEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    commentEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [project.comments]);

  const handleFinishProject = () => {
    handleUpdateStatus(project.id, 'Completed', { 
      handoverDate: new Date().toLocaleDateString('vi-VN'),
      warrantyMonths 
    });
    setShowWarrantyModal(false);
  };

  const onSendComment = () => {
    if (!commentText.trim()) return;
    handleAddComment(commentText);
    setCommentText('');
  };

  const filteredDevices = devices.filter(d => 
    d.name.toLowerCase().includes(deviceSearch.toLowerCase()) || 
    d.sku.toLowerCase().includes(deviceSearch.toLowerCase())
  );

  const canManageFin = currentUser.permissions.canManageFinancialProgress || currentUser.role === 'Admin';
  const canManageTech = currentUser.permissions.canManageTechnicalProgress || currentUser.role === 'Admin';

  const AttachmentGrid = ({ attachments, ownerId, targetType }: { attachments?: Attachment[], ownerId: string, targetType: 'stage' | 'payment' }) => {
    if (!attachments || attachments.length === 0) return null;
    return (
      <div className="flex flex-wrap gap-2 mt-2">
        {attachments.map(att => (
          <div key={att.id} className="group relative w-14 h-14 rounded-lg border border-gray-800 overflow-hidden bg-gray-950">
            {att.type === 'image' ? (
              <img src={att.url} className="w-full h-full object-cover cursor-zoom-in" onClick={() => setZoomImage(att.url)} />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-1 text-gray-700 text-[7px] text-center">
                <FileIcon size={12} className="mb-0.5" />
                <span className="truncate w-full">{att.name}</span>
              </div>
            )}
            <button 
              onClick={(e) => { e.stopPropagation(); handleDeleteAttachment(ownerId, att.id, targetType); }} 
              className="absolute top-0.5 right-0.5 p-0.5 bg-rose-600 rounded-md text-white opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 size={8} />
            </button>
          </div>
        ))}
      </div>
    );
  };

  const handleAddStaffToStage = (stageId: string, staffId: string) => {
    const stage = project.stages.find(s => s.id === stageId);
    if (!stage) return;
    if (stage.staffIds.includes(staffId)) return;
    handleUpdateStageStaff(project.id, stageId, [...stage.staffIds, staffId]);
  };

  const handleRemoveStaffFromStage = (stageId: string, staffId: string) => {
    const stage = project.stages.find(s => s.id === stageId);
    if (!stage) return;
    handleUpdateStageStaff(project.id, stageId, stage.staffIds.filter(id => id !== staffId));
  };

  const handleAddWarrantyItem = () => {
    if (!newWarrantyItem.name.trim()) return;
    const item: WarrantyItem = {
      id: `war-${Date.now()}`,
      name: newWarrantyItem.name,
      durationMonths: newWarrantyItem.months,
      startDate: project.handoverDate || new Date().toLocaleDateString('vi-VN')
    };
    const updatedItems = [...(project.warrantyItems || []), item];
    handleUpdateStatus(project.id, project.status, { warrantyItems: updatedItems });
    setNewWarrantyItem({ name: '', months: 12 });
  };

  const handleRemoveWarrantyItem = (id: string) => {
    const updatedItems = project.warrantyItems?.filter(i => i.id !== id);
    handleUpdateStatus(project.id, project.status, { warrantyItems: updatedItems });
  };

  return (
    <div className="fixed inset-0 bg-gray-950/95 backdrop-blur-md z-[300] flex items-center justify-center lg:p-4 animate-in fade-in duration-300">
      <div className="bg-gray-900 w-full max-w-[1600px] h-full lg:h-[94vh] lg:rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden border border-gray-800 relative">
         
         <div className="px-6 py-3 border-b border-gray-800 flex justify-between items-center bg-gray-900 shrink-0 z-50">
            <div className="flex items-center space-x-4">
               <div className="p-2 bg-gray-800 text-amber-500 rounded-xl border border-gray-700 shadow-xl"><Briefcase size={20}/></div>
               <div>
                  <h3 className="text-base font-black text-white tracking-tight uppercase leading-tight mb-0.5">{project.name}</h3>
                  <div className="flex items-center gap-3 text-gray-500 text-[8px] font-black uppercase tracking-widest">
                    <span className="flex items-center text-indigo-400"><UserIcon size={10} className="mr-1.5"/> {project.customerName}</span>
                    <span className="flex items-center"><Phone size={10} className="mr-1.5 text-rose-500"/> {project.customerPhone}</span>
                  </div>
               </div>
            </div>
            <div className="flex items-center space-x-2">
              {project.quotationId ? (
                <button 
                  onClick={() => onOpenQuotation?.(project.quotationId!)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-[8px] font-black uppercase tracking-widest shadow-xl flex items-center gap-2"
                >
                  <FileText size={14} /> XEM BÁO GIÁ
                </button>
              ) : onCreateQuotation && (
                <button 
                  onClick={() => onCreateQuotation(project)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-[8px] font-black uppercase tracking-widest shadow-xl flex items-center gap-2"
                >
                  <FileText size={14} /> TẠO BÁO GIÁ
                </button>
              )}
              {calculateWorkProgress(project) === 100 && project.status !== 'Completed' && (
                <button onClick={() => setShowWarrantyModal(true)} className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl text-[8px] font-black uppercase tracking-widest shadow-xl animate-pulse">BÀN GIAO</button>
              )}
              <button onClick={onClose} className="p-2 bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white rounded-xl border border-gray-700 transition-all"><X size={20}/></button>
            </div>
         </div>

         <div className="flex-1 overflow-hidden flex flex-col lg:flex-row bg-gray-950">
            {/* Left: Content */}
            <div className="lg:w-[65%] h-full overflow-y-auto custom-scrollbar p-6 space-y-10 border-r border-gray-800">
                {/* Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="p-4 bg-gray-900 rounded-[1.2rem] border border-gray-800 shadow-xl">
                    <p className="text-[7px] font-black text-gray-600 uppercase mb-1 tracking-widest">Thi công</p>
                    <div className="flex items-center justify-between">
                       <p className="text-xl font-black text-white">{calculateWorkProgress(project)}%</p>
                       <div className="w-14 h-1 bg-gray-800 rounded-full overflow-hidden"><div className="timeline-gradient h-full" style={{width: `${calculateWorkProgress(project)}%`}}></div></div>
                    </div>
                  </div>
                  <div className="p-4 bg-gray-900 rounded-[1.2rem] border border-gray-800 shadow-xl">
                    <p className="text-[7px] font-black text-gray-600 uppercase mb-1 tracking-widest">Thu hồi</p>
                    <div className="flex items-center justify-between">
                       <p className="text-xl font-black text-white">{calculatePaymentProgress(project)}%</p>
                       <div className="w-14 h-1 bg-gray-800 rounded-full overflow-hidden"><div className="timeline-gradient h-full" style={{width: `${calculatePaymentProgress(project)}%`}}></div></div>
                    </div>
                  </div>
                  <div className="p-4 bg-indigo-600 rounded-[1.2rem] shadow-xl text-white">
                    <p className="text-[7px] font-black text-indigo-200 uppercase mb-1 tracking-widest">Vật tư</p>
                    <div className="flex items-center justify-between">
                       <p className="text-base font-black">{formatCurrency(calculateHandoverValue(project))}</p>
                       <Package size={18} className="opacity-30" />
                    </div>
                  </div>
                </div>

                {/* Section: Technical Stages */}
                <div className="space-y-3">
                  <h4 className="text-[8px] font-black text-gray-600 uppercase tracking-[0.4em] flex items-center px-1"><Zap size={10} className="mr-2 text-amber-500" /> Kỹ thuật</h4>
                  <div className="grid grid-cols-1 gap-4">
                    {project.stages.map(stage => (
                      <div key={stage.id} className="bg-gray-900 p-6 rounded-[2rem] border border-gray-800 shadow-xl group">
                         <div className="flex items-center justify-between gap-4 mb-4">
                            <div className="flex items-center gap-6 flex-1">
                               <div className="w-24 shrink-0">
                                  <select 
                                    value={stage.status} 
                                    onChange={(e) => handleToggleStage(project.id, stage.id, e.target.value as any)}
                                    className={`w-full py-2 rounded-xl text-[8px] font-black uppercase tracking-widest border border-gray-700 outline-none transition-all ${stage.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400' : stage.status === 'in_progress' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-gray-800 text-gray-500'}`}
                                  >
                                    <option value="pending">Chờ</option>
                                    <option value="in_progress">Đang lắp</option>
                                    <option value="completed">Xong</option>
                                  </select>
                               </div>
                               <div className="flex-1">
                                  <h5 className="text-[11px] font-black text-white uppercase leading-tight tracking-tight">{stage.name}</h5>
                               </div>
                            </div>
                            <div className="flex items-center gap-2">
                               <input type="file" ref={el => { stageFileRefs.current[stage.id] = el; }} onChange={(e) => handleFileUpload(stage.id, e, 'stage')} hidden accept="image/*" />
                               <button onClick={() => stageFileRefs.current[stage.id]?.click()} className="p-2.5 bg-gray-800 hover:bg-gray-700 text-gray-500 hover:text-amber-500 border border-gray-700 rounded-xl shadow-lg">
                                 <ImageIcon size={16} />
                               </button>
                            </div>
                         </div>

                         {/* Staff Assignment List */}
                         <div className="space-y-3 pt-3 border-t border-gray-800/50">
                            <div className="flex flex-wrap gap-2">
                               {stage.staffIds.map(sid => {
                                 const s = staff.find(x => x.id === sid);
                                 if (!s) return null;
                                 return (
                                   <div key={sid} className="flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 px-2 py-1.5 rounded-xl group/staff">
                                      {s.avatar ? (
                                        <img src={s.avatar} className="w-5 h-5 rounded-md object-cover" />
                                      ) : (
                                        <div className="w-5 h-5 bg-indigo-600 rounded-md flex items-center justify-center text-[7px] font-black text-white">{s.name[0]}</div>
                                      )}
                                      <span className="text-[8px] font-black text-indigo-400 uppercase tracking-tight">{s.name}</span>
                                      {canManageTech && (
                                        <button onClick={() => handleRemoveStaffFromStage(stage.id, sid)} className="text-gray-600 hover:text-rose-500 transition-colors">
                                           <X size={12} />
                                        </button>
                                      )}
                                   </div>
                                 );
                               })}
                               {canManageTech && (
                                 <div className="relative group/add">
                                    <select 
                                      className="absolute inset-0 opacity-0 cursor-pointer w-full"
                                      value=""
                                      onChange={(e) => handleAddStaffToStage(stage.id, e.target.value)}
                                    >
                                       <option value="" disabled>Thêm...</option>
                                       {staff.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                    </select>
                                    <button className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-800 border border-gray-700 rounded-xl text-[8px] font-black text-gray-500 hover:text-indigo-400 hover:border-indigo-500/30 transition-all">
                                       <Plus size={10} /> THÊM NHÂN VIÊN
                                    </button>
                                 </div>
                               )}
                            </div>
                         </div>

                         <AttachmentGrid attachments={stage.attachments} ownerId={stage.id} targetType="stage" />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section: Material Handover */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between px-1">
                    <h4 className="text-[8px] font-black text-gray-600 uppercase tracking-[0.4em] flex items-center"><Package size={10} className="mr-2 text-indigo-500" /> Bàn giao vật tư</h4>
                    <div className="relative">
                       <button onClick={() => setShowDeviceSearch(!showDeviceSearch)} className="flex items-center gap-2 px-4 py-1.5 bg-indigo-600 text-white rounded-lg text-[8px] font-black uppercase shadow-xl active:scale-95">
                         <Plus size={12} /> Xuất kho
                       </button>
                       {showDeviceSearch && (
                         <div className="absolute right-0 top-full mt-2 w-72 bg-gray-900 border border-gray-800 rounded-xl shadow-2xl z-[100] p-3 animate-in slide-in-from-top-2">
                            <input type="text" value={deviceSearch} onChange={e => setDeviceSearch(e.target.value)} placeholder="Tìm thiết bị..." className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg outline-none text-[9px] text-white font-bold mb-3" />
                            <div className="max-h-60 overflow-y-auto space-y-1.5 custom-scrollbar">
                               {filteredDevices.map(d => (
                                 <button key={d.id} onClick={() => { handleAddAssignedDevice(d); setShowDeviceSearch(false); }} className="w-full text-left p-2 hover:bg-gray-800 border border-transparent hover:border-gray-700 rounded-lg flex items-center gap-3 group transition-all">
                                    <img src={d.image} className="w-8 h-8 rounded-md object-cover flex-shrink-0" />
                                    <div className="flex-1 min-w-0">
                                       <p className="text-[9px] font-black text-white uppercase truncate">{d.name}</p>
                                       <p className="text-[8px] text-gray-600 font-bold">{formatCurrency(d.sellingPrice)}</p>
                                    </div>
                                    <Plus size={12} className="text-indigo-500 opacity-0 group-hover:opacity-100" />
                                 </button>
                               ))}
                            </div>
                         </div>
                       )}
                    </div>
                  </div>
                  <div className="bg-gray-900 rounded-[1.2rem] border border-gray-800 shadow-xl overflow-hidden">
                    <table className="w-full text-left text-[9px]">
                      <thead>
                        <tr className="bg-gray-800/50 text-gray-500 font-black uppercase tracking-widest">
                           <th className="px-5 py-3">Thiết bị</th>
                           <th className="px-5 py-3 text-center">SL</th>
                           <th className="px-5 py-3 text-right">Tổng</th>
                           <th className="px-5 py-3 w-8"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-800">
                        {project.assignedDevices?.map(item => {
                          const d = devices.find(x => x.id === item.deviceId);
                          return (
                            <tr key={item.deviceId} className="hover:bg-gray-800/30 transition-colors">
                               <td className="px-5 py-2.5">
                                  <div className="flex items-center gap-3">
                                     <img src={d?.image} className="w-8 h-8 rounded-md object-cover border border-gray-800" />
                                     <p className="font-black text-gray-200 uppercase truncate max-w-[150px]">{d?.name}</p>
                                  </div>
                               </td>
                               <td className="px-5 py-2.5 text-center">
                                  <div className="flex items-center justify-center gap-2">
                                     <button onClick={() => handleUpdateDeviceQuantity(item.deviceId, -1)} className="text-gray-600 hover:text-rose-500"><MinusCircle size={14}/></button>
                                     <span className="font-black text-white">{item.quantity}</span>
                                     <button onClick={() => handleUpdateDeviceQuantity(item.deviceId, 1)} className="text-gray-600 hover:text-indigo-500"><PlusCircle size={14}/></button>
                                  </div>
                               </td>
                               <td className="px-5 py-2.5 text-right text-indigo-400 font-black">{formatCurrency((d?.sellingPrice || 0) * item.quantity)}</td>
                               <td className="px-5 py-2.5"><button onClick={() => handleUpdateDeviceQuantity(item.deviceId, -99999)} className="text-gray-700 hover:text-rose-500"><Trash2 size={12}/></button></td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Section: Payments */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between px-1">
                    <h4 className="text-[8px] font-black text-gray-600 uppercase tracking-[0.4em] flex items-center"><CreditCard size={10} className="mr-2 text-emerald-500" /> Tài chính đợt thu</h4>
                    <button onClick={() => { setPaymentForm({ name: '', amount: 0, id: '' }); setIsEditingPayment(false); setShowPaymentModal(true); }} className="px-4 py-1.5 bg-gray-900 border border-gray-800 text-gray-500 hover:text-emerald-500 rounded-lg text-[8px] font-black uppercase shadow-xl transition-all">
                      Thêm đợt
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {project.payments.map(payment => (
                      <div key={payment.id} className={`p-4 rounded-[1.2rem] border transition-all ${payment.isPaid ? 'bg-emerald-600/10 border-emerald-500/30' : 'bg-gray-900 border-gray-800 shadow-xl'}`}>
                         <div className="flex justify-between items-start mb-3">
                            <div>
                               <h5 className={`text-[8px] font-black uppercase tracking-widest ${payment.isPaid ? 'text-emerald-400' : 'text-gray-500'}`}>{payment.name}</h5>
                               <p className="text-lg font-black text-white">{formatCurrency(payment.amount)}</p>
                            </div>
                            <div className="flex gap-1.5">
                               {canManageFin && !payment.isPaid && (
                                 <>
                                   <button onClick={() => { setPaymentForm({ name: payment.name, amount: payment.amount, id: payment.id }); setIsEditingPayment(true); setShowPaymentModal(true); }} className="p-1.5 bg-gray-800 text-gray-500 hover:text-indigo-400 rounded-lg"><Edit3 size={12} /></button>
                                   <button onClick={() => handleDeletePaymentStage(project.id, payment.id)} className="p-1.5 bg-gray-800 text-gray-500 hover:text-rose-500 rounded-lg"><Trash2 size={12} /></button>
                                 </>
                               )}
                               <button onClick={() => handleTogglePaymentStatus(payment.id)} className={`px-3 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest transition-all ${payment.isPaid ? 'bg-emerald-500 text-white shadow-lg' : 'bg-gray-800 text-gray-400'}`}>
                                 {payment.isPaid ? 'ĐÃ THU' : 'THU'}
                               </button>
                            </div>
                         </div>
                         <div className="flex items-center gap-2">
                           <input type="file" ref={el => { paymentFileRefs.current[payment.id] = el; }} onChange={(e) => handleFileUpload(payment.id, e, 'payment')} hidden accept="image/*" />
                           <button onClick={() => paymentFileRefs.current[payment.id]?.click()} className="p-1.5 bg-gray-800 text-gray-500 hover:text-emerald-500 rounded-lg"><ImageIcon size={14} /></button>
                           <AttachmentGrid attachments={payment.attachments} ownerId={payment.id} targetType="payment" />
                         </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section: Advanced Warranty Management */}
                <div className="space-y-4 pb-10">
                   <div className="flex items-center justify-between px-1">
                      <h4 className="text-[8px] font-black text-gray-600 uppercase tracking-[0.4em] flex items-center"><ShieldCheck size={10} className="mr-2 text-amber-500" /> Hệ thống Bảo hành & Bảo trì</h4>
                   </div>
                   
                   <div className="bg-gray-900 rounded-[2rem] border border-gray-800 shadow-2xl p-8 space-y-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                         <div className="space-y-4">
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block ml-1">Thời gian bảo hành tổng (tháng)</label>
                            <div className="flex items-center gap-4">
                               <input 
                                  type="number" 
                                  value={warrantyMonths} 
                                  onChange={e => {
                                    const val = Number(e.target.value);
                                    setWarrantyMonths(val);
                                    handleUpdateStatus(project.id, project.status, { warrantyMonths: val });
                                  }} 
                                  className="w-24 px-5 py-3 bg-gray-800 border border-gray-700 rounded-xl outline-none text-xl font-black text-amber-500" 
                               />
                               <div className="flex flex-col">
                                  <span className="text-[10px] font-black text-white uppercase">{project.handoverDate ? 'Đã kích hoạt' : 'Chưa kích hoạt'}</span>
                                  <span className="text-[8px] font-bold text-gray-600 uppercase">Ngày bắt đầu: {project.handoverDate || 'Khi hoàn thành'}</span>
                               </div>
                            </div>
                         </div>

                         <div className="bg-gray-950 p-6 rounded-2xl border border-gray-800 flex items-center gap-4">
                            <div className="w-12 h-12 bg-amber-500/10 text-amber-500 rounded-2xl flex items-center justify-center border border-amber-500/20"><Clock size={24} /></div>
                            <div>
                               <p className="text-[10px] font-black text-white uppercase tracking-tight">Trạng thái bảo hành</p>
                               {project.status === 'Completed' ? (
                                  <p className="text-[9px] font-bold text-emerald-500 uppercase">Đang trong thời hạn</p>
                               ) : (
                                  <p className="text-[9px] font-bold text-gray-600 uppercase italic">Tự động kích hoạt sau bàn giao</p>
                               )}
                            </div>
                         </div>
                      </div>

                      {/* Detailed Warranty Items */}
                      <div className="space-y-4 border-t border-gray-800 pt-8">
                         <div className="flex items-center justify-between">
                            <p className="text-[9px] font-black text-gray-600 uppercase tracking-widest">Hạng mục bảo hành chi tiết</p>
                            <span className="bg-gray-800 px-2 py-0.5 rounded text-[8px] font-black text-gray-500">{project.warrantyItems?.length || 0} mục</span>
                         </div>

                         <div className="space-y-2">
                            {project.warrantyItems?.map(item => (
                               <div key={item.id} className="flex items-center justify-between p-4 bg-gray-950 border border-gray-800 rounded-2xl group/item hover:border-gray-700 transition-all">
                                  <div className="flex items-center gap-4">
                                     <div className="w-8 h-8 bg-gray-900 rounded-xl flex items-center justify-center text-[10px] font-black text-amber-500 border border-gray-800">{item.durationMonths}T</div>
                                     <div>
                                        <p className="text-xs font-black text-white uppercase tracking-tight">{item.name}</p>
                                        <p className="text-[8px] font-bold text-gray-600 uppercase">Bắt đầu: {item.startDate}</p>
                                     </div>
                                  </div>
                                  <button onClick={() => handleRemoveWarrantyItem(item.id)} className="p-2 text-gray-700 hover:text-rose-500 opacity-0 group-hover/item:opacity-100 transition-all"><Trash2 size={16}/></button>
                               </div>
                            ))}

                            {/* Add New Warranty Item Form */}
                            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 pt-4">
                               <div className="md:col-span-3">
                                  <input 
                                    type="text" 
                                    placeholder="Tên hạng mục (vd: Tấm pin Jinko 550W)..." 
                                    value={newWarrantyItem.name}
                                    onChange={e => setNewWarrantyItem({...newWarrantyItem, name: e.target.value})}
                                    className="w-full px-5 py-3 bg-gray-800 border border-gray-700 rounded-xl outline-none text-[11px] font-bold text-white placeholder:text-gray-600" 
                                  />
                               </div>
                               <div className="md:col-span-1">
                                  <input 
                                    type="number" 
                                    placeholder="Tháng" 
                                    value={newWarrantyItem.months}
                                    onChange={e => setNewWarrantyItem({...newWarrantyItem, months: Number(e.target.value)})}
                                    className="w-full px-5 py-3 bg-gray-800 border border-gray-700 rounded-xl outline-none text-[11px] font-black text-amber-500" 
                                  />
                               </div>
                               <button 
                                 onClick={handleAddWarrantyItem}
                                 className="w-full bg-amber-500 hover:bg-amber-600 text-white font-black rounded-xl text-[9px] uppercase tracking-widest shadow-xl transition-all active:scale-95"
                               >
                                 THÊM MỤC
                               </button>
                            </div>
                         </div>
                      </div>
                   </div>
                </div>
            </div>

            {/* Right: Chat Section */}
            <div className="lg:w-[35%] h-full flex flex-col bg-gray-900 no-print">
                <div className="px-6 py-4 border-b border-gray-800 flex items-center justify-between bg-gray-900/50">
                   <h4 className="text-[8px] font-black text-white uppercase tracking-[0.4em] flex items-center"><MessageSquare size={14} className="mr-3 text-indigo-500" /> Thảo luận</h4>
                   <span className="bg-gray-800 text-[8px] font-black text-gray-600 px-2 py-0.5 rounded-md uppercase">{project.comments?.length || 0}</span>
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6 bg-gray-950/20">
                   {project.comments?.map(comment => (
                     <div key={comment.id} className={`flex flex-col ${comment.staffId === currentUser.id ? 'items-end' : 'items-start'}`}>
                        <div className="flex items-center gap-2 mb-1 px-1 text-[7px] font-black text-gray-700 uppercase">
                          <span>{comment.staffName}</span>
                          <span>• {comment.timestamp.split(', ')[1]}</span>
                        </div>
                        <div className={`px-4 py-3 rounded-[1.2rem] text-[13px] leading-snug max-w-[90%] shadow-xl ${comment.staffId === currentUser.id ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-gray-800 text-gray-200 border border-gray-700 rounded-tl-none'}`}>
                          {comment.content}
                        </div>
                     </div>
                   ))}
                   <div ref={commentEndRef} />
                </div>
                <div className="p-4 bg-gray-900 border-t border-gray-800">
                  <div className="relative flex items-end gap-2">
                     <textarea 
                        value={commentText} 
                        onChange={e => setCommentText(e.target.value)} 
                        rows={1} 
                        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onSendComment(); } }}
                        className="flex-1 px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl outline-none focus:border-indigo-500 text-white text-xs transition-all resize-none shadow-inner" 
                        placeholder="Thảo luận..."
                     ></textarea>
                     <button 
                        onClick={onSendComment} 
                        disabled={!commentText.trim()} 
                        className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center shadow-xl active:scale-95 disabled:opacity-20 transition-all shrink-0"
                     >
                       <Send size={18} />
                     </button>
                  </div>
                </div>
            </div>
         </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-gray-950/90 z-[500] flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-[2rem] w-full max-w-sm border border-gray-800 p-8 shadow-2xl animate-in zoom-in-95">
             <h3 className="text-lg font-black uppercase tracking-tight text-white mb-6">{isEditingPayment ? 'Chỉnh sửa đợt' : 'Thêm đợt thu'}</h3>
             <div className="space-y-5">
                <div>
                   <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-1.5 block ml-1">Tên đợt thu</label>
                   <input type="text" value={paymentForm.name} onChange={e => setPaymentForm({...paymentForm, name: e.target.value})} className="w-full px-5 py-3.5 bg-gray-800 border border-gray-700 rounded-xl outline-none text-white font-bold" />
                </div>
                <div>
                   <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-1.5 block ml-1">Số tiền (VNĐ)</label>
                   <input type="number" value={paymentForm.amount} onChange={e => setPaymentForm({...paymentForm, amount: Number(e.target.value)})} className="w-full px-5 py-3.5 bg-gray-800 border border-gray-700 rounded-xl outline-none text-emerald-500 text-xl font-black" />
                </div>
                <div className="grid grid-cols-2 gap-3 pt-3">
                   <button onClick={() => setShowPaymentModal(false)} className="py-3.5 bg-gray-800 text-gray-500 font-black text-[9px] uppercase rounded-xl">Huỷ</button>
                   <button 
                    onClick={() => { 
                      if (isEditingPayment) handleUpdatePaymentStage(project.id, paymentForm.id, paymentForm.name, paymentForm.amount);
                      else handleAddPaymentStage(project.id, paymentForm.name, paymentForm.amount);
                      setShowPaymentModal(false); 
                    }} 
                    className="py-3.5 bg-indigo-600 text-white font-black text-[9px] uppercase rounded-xl"
                   >
                     {isEditingPayment ? 'Lưu' : 'Thêm'}
                   </button>
                </div>
             </div>
          </div>
        </div>
      )}

      {/* Warranty Modal */}
      {showWarrantyModal && (
        <div className="fixed inset-0 bg-gray-950/95 z-[500] flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-[2.5rem] w-full max-w-sm border border-gray-800 p-10 shadow-2xl animate-in zoom-in-95">
             <div className="flex items-center gap-4 mb-6 text-emerald-500">
               <ShieldCheck size={40} />
               <h3 className="text-xl font-black uppercase tracking-tight text-white">Bàn giao</h3>
             </div>
             <div className="space-y-6">
                <div>
                   <label className="text-[9px] font-black text-gray-600 uppercase tracking-widest mb-2 block ml-1">Tháng bảo hành</label>
                   <input type="number" value={warrantyMonths} onChange={e => setWarrantyMonths(Number(e.target.value))} className="w-full px-5 py-3.5 bg-gray-800 border border-gray-700 rounded-xl outline-none text-2xl font-black text-emerald-500" />
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2">
                   <button onClick={() => setShowWarrantyModal(false)} className="py-3.5 bg-gray-800 text-gray-500 font-black text-[9px] uppercase rounded-xl">Quay lại</button>
                   <button onClick={handleFinishProject} className="py-3.5 bg-emerald-500 text-white font-black text-[9px] uppercase rounded-xl">Hoàn tất</button>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDetail;
