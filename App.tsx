
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Layers, Smartphone, FileText, Users, Settings,
  LogOut, Sun, UserSquare2, Lock, ChevronRight, Briefcase, GitMerge, ShieldCheck,
  CloudCheck, CloudOff, Loader2
} from 'lucide-react';
import { ViewType, Category, Device, Staff, Quotation, CompanyInfo, QuotationSettings, Customer, Permissions, Project, MasterStage, ProjectStage, PaymentStage } from './types';
import { DB, DB_KEYS } from './services/database';
import AuthView from './components/AuthView';
import DashboardView from './components/DashboardView';
import CategoryView from './components/CategoryView';
import DeviceView from './components/DeviceView';
import QuotationView from './components/QuotationView';
import ProjectView from './components/ProjectView';
import StaffView from './components/StaffView';
import SettingsView from './components/SettingsView';
import CustomerView from './components/CustomerView';
import ProfileView from './components/ProfileView';
import MasterStageView from './components/MasterStageView';
import WarrantyListView from './components/WarrantyListView';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<ViewType>('dashboard');
  const [isInitializing, setIsInitializing] = useState(true);
  const [isSynced, setIsSynced] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<Staff | null>(null);
  
  const [categories, setCategories] = useState<Category[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [quotes, setQuotes] = useState<Quotation[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [masterStages, setMasterStages] = useState<MasterStage[]>([]);
  const [selectedQuoteId, setSelectedQuoteId] = useState<string | null>(null);

  const [companyInfo, setCompanyInfo] = useState<CompanyInfo>({
    name: 'CÔNG TY CỔ PHẦN FAAM SOLAR',
    address: 'Khu Công Nghệ Cao, Quận 9, TP. Thủ Đức, TP. Hồ Chí Minh',
    hotline: '0901 234 567',
    email: 'info@faamsolar.vn',
    website: 'www.faamsolar.vn',
    representativeName: 'Trần Minh Quang',
    representativeRole: 'Tổng Giám Đốc',
    logo: ''
  });
  
  // Fix: Added missing properties (headerTextColor, tableHeaderBgColor, tableHeaderTextColor) 
  // to match the QuotationSettings interface in types.ts.
  const [quoteSettings, setQuoteSettings] = useState<QuotationSettings>({
    title: 'BẢNG BÁO GIÁ HỆ THỐNG ĐIỆN MẶT TRỜI',
    defaultVatRate: 10,
    footerNotes: '* Báo giá có hiệu lực trong vòng 15 ngày kể từ ngày ký.\n* Bảo hành tấm pin 12 năm vật lý, 25 năm hiệu suất.\n* Thời gian thi công: 3-5 ngày sau khi ký hợp đồng.',
    bankInfo: 'STK: 12345678910 - Ngân hàng Techcombank - Chi nhánh Đông Sài Gòn',
    primaryColor: '#f8fafc',
    accentColor: '#94a3b8',
    headerTextColor: '#64748b',
    tableHeaderBgColor: '#0f172a',
    tableHeaderTextColor: '#ffffff',
    signatureLeftTitle: 'Người lập báo giá',
    signatureRightTitle: 'Đại diện FAAM SOLAR',
    showQrCode: true,
    showBankInfo: true,
    fontFamily: 'Inter',
    titleFontSize: 24,
    contentFontSize: 11,
    tableFontSize: 10,
    footerFontSize: 9,
    signatureFontSize: 12,
    nationalMottoFontSize: 10
  });

  useEffect(() => {
    const initData = async () => {
      try {
        const data = await DB.getAll();
        
        let initialStaff = data.staff || [];
        if (initialStaff.length === 0) {
          initialStaff = [
            {
              id: 's-admin',
              name: 'Trần Minh Quang',
              username: 'admin',
              password: '123',
              role: 'Admin',
              avatar: 'https://i.pravatar.cc/150?u=s-admin',
              email: 'quang.tm@faamsolar.vn',
              permissions: {
                canViewDashboard: true, canManageCategories: true, canManageDevices: true,
                canManageCustomers: true, canManageQuotes: true, canManageSettings: true,
                canManageStaff: true, canManageProjects: true, canManageMasterStages: true,
                canManageTechnicalProgress: true, canManageFinancialProgress: true
              }
            },
            {
              id: 's-tech1',
              name: 'Lê Văn Kỹ',
              username: 'kythuat',
              password: '123',
              role: 'Nhân viên',
              avatar: 'https://i.pravatar.cc/150?u=s-tech1',
              email: 'ky.lv@faamsolar.vn',
              permissions: {
                canViewDashboard: true, canManageCategories: false, canManageDevices: true,
                canManageCustomers: false, canManageQuotes: false, canManageSettings: false,
                canManageStaff: false, canManageProjects: true, canManageMasterStages: false,
                canManageTechnicalProgress: true, canManageFinancialProgress: false
              }
            }
          ];
          await DB.save(DB_KEYS.STAFF, initialStaff);
        }
        setStaff(initialStaff);

        let initialCats = data.categories || [];
        if (initialCats.length === 0) {
          initialCats = [
            { id: 'cat-1', name: 'Tấm pin Solar', description: 'Các dòng pin Mono, Poly chính hãng' },
            { id: 'cat-2', name: 'Biến tần (Inverter)', description: 'Inverter hòa lưới, Hybrid, Off-grid' },
            { id: 'cat-3', name: 'Pin lưu trữ (ESS)', description: 'Hệ thống lưu trữ Lithium' },
            { id: 'cat-4', name: 'Vật tư phụ', description: 'Cáp DC, MC4, tủ điện, Rail nhôm' }
          ];
          await DB.save(DB_KEYS.CATEGORIES, initialCats);
        }
        setCategories(initialCats);

        let initialDevices = data.devices || [];
        if (initialDevices.length === 0) {
          initialDevices = [
            {
              id: 'd-1', categoryId: 'cat-1', name: 'Pin Jinko Solar 550W', sku: 'JK-550-TP',
              image: 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=400&h=300&fit=crop',
              description: 'Tấm pin Mono Perc hiệu suất cao 21.3%',
              purchasePrice: 2400000, sellingPrice: 3150000, stock: 120, note: 'Bảo hành 12 năm'
            },
            {
              id: 'd-2', categoryId: 'cat-2', name: 'Inverter Deye 5kW Hybrid', sku: 'DEYE-5K-HB',
              image: 'https://images.unsplash.com/photo-1592833159155-c62df1b3562a?w=400&h=300&fit=crop',
              description: 'Inverter Hybrid 1 pha, hỗ trợ pin lưu trữ',
              purchasePrice: 18500000, sellingPrice: 24500000, stock: 15, note: 'Dòng bán chạy'
            },
            {
              id: 'd-3', categoryId: 'cat-3', name: 'Pin Lithium SVE 5kWh', sku: 'SVE-5000',
              image: 'https://images.unsplash.com/photo-1620714223084-8fcacc6dfd8d?w=400&h=300&fit=crop',
              description: 'Pin lưu trữ LiFePO4, 6000 chu kỳ sạc xả',
              purchasePrice: 22000000, sellingPrice: 29000000, stock: 8, note: 'Chuẩn treo tường'
            }
          ];
          await DB.save(DB_KEYS.DEVICES, initialDevices);
        }
        setDevices(initialDevices);

        let initialMasterStages = data.masterstages || [];
        if (initialMasterStages.length === 0) {
          initialMasterStages = [
            { id: 'ms-1', name: 'Khảo sát hiện trạng', order: 1 },
            { id: 'ms-2', name: 'Thiết kế & Bóc tách VT', order: 2 },
            { id: 'ms-3', name: 'Giao hàng vật tư', order: 3 },
            { id: 'ms-4', name: 'Lắp đặt hệ thống', order: 4 },
            { id: 'ms-5', name: 'Nghiệm thu & Bàn giao', order: 5 }
          ];
          await DB.save(DB_KEYS.MASTER_STAGES, initialMasterStages);
        }
        setMasterStages(initialMasterStages);

        let initialCus = data.customers || [];
        if (initialCus.length === 0) {
          initialCus = [
            { id: 'cus-1', name: 'Nguyễn Văn Hùng', phone: '0988123456', address: '123 Lê Lợi, Quận 1, HCM', createdAt: '10/01/2025' },
            { id: 'cus-2', name: 'Trần Thị Mai', phone: '0912777888', address: '456 Nguyễn Huệ, Quận 1, HCM', createdAt: '15/01/2025' }
          ];
          await DB.save(DB_KEYS.CUSTOMERS, initialCus);
        }
        setCustomers(initialCus);

        let initialPrjs = data.projects || [];
        if (initialPrjs.length === 0) {
          initialPrjs = [
            {
              id: 'PRJ-8899', name: 'Hệ thống 5kWp - Mr. Hùng', customerId: 'cus-1',
              customerName: 'Nguyễn Văn Hùng', customerPhone: '0988123456', 
              customerAddress: '123 Lê Lợi, Quận 1, HCM', totalValue: 85000000,
              createdAt: '12/01/2025', deadline: '30/01/2025', status: 'Construction',
              stages: initialMasterStages.map(ms => ({
                id: `st-${ms.id}`, name: ms.name, staffIds: [ms.order % 2 === 0 ? 's-admin' : 's-tech1'],
                status: ms.order < 3 ? 'completed' : ms.order === 3 ? 'in_progress' : 'pending',
                isCompleted: ms.order < 3, attachments: []
              })),
              payments: [
                { id: 'p-1', name: 'Tạm ứng (30%)', amount: 25500000, isPaid: true, paidAt: '12/01/2025', attachments: [] },
                { id: 'p-2', name: 'Giao hàng (50%)', amount: 42500000, isPaid: false, attachments: [] },
                { id: 'p-3', name: 'Nghiệm thu (20%)', amount: 17000000, isPaid: false, attachments: [] }
              ],
              assignedDevices: [
                { deviceId: 'd-1', quantity: 10 },
                { deviceId: 'd-2', quantity: 1 }
              ],
              comments: [
                { id: 'c-1', staffId: 's-admin', staffName: 'Trần Minh Quang', content: 'Đã nhận tiền cọc đợt 1.', timestamp: '12/01/2025, 10:00:00' }
              ]
            },
            {
              id: 'PRJ-7711', name: 'Hệ thống Hybrid 10kWp - Ms. Mai', customerId: 'cus-2',
              customerName: 'Trần Thị Mai', customerPhone: '0912777888',
              customerAddress: '456 Nguyễn Huệ, Quận 1, HCM', totalValue: 180000000,
              createdAt: '01/12/2024', deadline: '20/12/2024', status: 'Completed',
              handoverDate: '20/12/2024', warrantyMonths: 12,
              stages: initialMasterStages.map(ms => ({
                id: `st-m-${ms.id}`, name: ms.name, staffIds: ['s-tech1'],
                status: 'completed', isCompleted: true, attachments: []
              })),
              payments: [
                { id: 'pm-1', name: 'Tất toán hợp đồng', amount: 180000000, isPaid: true, paidAt: '20/12/2024', attachments: [] }
              ],
              assignedDevices: [{ deviceId: 'd-1', quantity: 20 }, { deviceId: 'd-3', quantity: 2 }],
              comments: []
            }
          ];
          await DB.save(DB_KEYS.PROJECTS, initialPrjs);
        }
        setProjects(initialPrjs);

        if (data.companyinfo) setCompanyInfo(data.companyinfo);
        if (data.quotesettings) setQuoteSettings(data.quotesettings);
        if (data.quotes) setQuotes(data.quotes);

        const savedUser = sessionStorage.getItem('faam_current_user');
        if (savedUser) {
          const user = JSON.parse(savedUser);
          const freshUser = initialStaff.find((s: Staff) => s.id === user.id);
          if (freshUser) {
            setCurrentUser(freshUser);
            setIsLoggedIn(true);
          }
        }
      } catch (e) {
        console.error("Initialization failed:", e);
      } finally {
        setIsInitializing(false);
      }
    };

    initData();
  }, []);

  const sync = async (key: string, data: any) => {
    setIsSynced(false);
    await DB.save(key, data);
    setTimeout(() => setIsSynced(true), 300);
  };

  useEffect(() => { if (!isInitializing) sync(DB_KEYS.CATEGORIES, categories); }, [categories]);
  useEffect(() => { if (!isInitializing) sync(DB_KEYS.DEVICES, devices); }, [devices]);
  useEffect(() => { if (!isInitializing) sync(DB_KEYS.STAFF, staff); }, [staff]);
  useEffect(() => { if (!isInitializing) sync(DB_KEYS.QUOTES, quotes); }, [quotes]);
  useEffect(() => { if (!isInitializing) sync(DB_KEYS.PROJECTS, projects); }, [projects]);
  useEffect(() => { if (!isInitializing) sync(DB_KEYS.CUSTOMERS, customers); }, [customers]);
  useEffect(() => { if (!isInitializing) sync(DB_KEYS.MASTER_STAGES, masterStages); }, [masterStages]);
  useEffect(() => { if (!isInitializing) sync(DB_KEYS.COMPANY_INFO, companyInfo); }, [companyInfo]);
  useEffect(() => { if (!isInitializing) sync(DB_KEYS.QUOTE_SETTINGS, quoteSettings); }, [quoteSettings]);

  const handleLogin = (user: Staff) => {
    setCurrentUser(user);
    setIsLoggedIn(true);
    sessionStorage.setItem('faam_current_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsLoggedIn(false);
    sessionStorage.removeItem('faam_current_user');
  };

  const renderView = () => {
    if (!currentUser) return null;
    switch (activeView) {
      case 'dashboard': return <DashboardView categories={categories} devices={devices} quotes={quotes} customers={customers} projects={projects} />;
      case 'categories': return <CategoryView categories={categories} setCategories={setCategories} devices={devices} currentUser={currentUser} />;
      case 'devices': return <DeviceView devices={devices} setDevices={setDevices} categories={categories} currentUser={currentUser} />;
      case 'master-stages': return <MasterStageView masterStages={masterStages} setMasterStages={setMasterStages} currentUser={currentUser} />;
      case 'customers': return <CustomerView customers={customers} setCustomers={setCustomers} currentUser={currentUser} />;
      case 'projects': return (
        <ProjectView 
          projects={projects} setProjects={setProjects} customers={customers} setCustomers={setCustomers} 
          staff={staff} devices={devices} quotes={quotes} currentUser={currentUser} masterStages={masterStages} 
          categories={categories} 
          onCreateQuotation={(p) => {
            setActiveView('quotes');
          }}
          onOpenQuotation={(quoteId) => {
            setSelectedQuoteId(quoteId);
            setActiveView('quotes');
          }}
        />
      );
      case 'quotes': return (
        <QuotationView 
          quotes={quotes} onSaveQuote={(q) => setQuotes(prev => [q, ...prev])} 
          setQuotes={setQuotes} devices={devices} categories={categories} customers={customers} 
          currentStaff={currentUser} staff={staff} companyInfo={companyInfo} settings={quoteSettings} 
          initialActiveQuote={quotes.find(q => q.id === selectedQuoteId)}
        />
      );
      case 'staff': return <StaffView staff={staff} setStaff={setStaff} currentUser={currentUser} />;
      case 'settings': return <SettingsView companyInfo={companyInfo} setCompanyInfo={setCompanyInfo} quoteSettings={quoteSettings} setQuoteSettings={setQuoteSettings} />;
      case 'profile': return (
        <ProfileView 
          currentUser={currentUser} 
          onUpdateProfile={(updated) => {
            setCurrentUser(updated);
            setStaff(prev => prev.map(s => s.id === updated.id ? updated : s));
            sessionStorage.setItem('faam_current_user', JSON.stringify(updated));
          }} 
        />
      );
      case 'warranty': return <WarrantyListView projects={projects} staff={staff} devices={devices} categories={categories} quotes={quotes} currentUser={currentUser} setProjects={setProjects} />;
      default: return <DashboardView categories={categories} devices={devices} quotes={quotes} customers={customers} projects={projects} />;
    }
  };

  if (isInitializing) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-gray-950">
        <Loader2 className="text-amber-500 animate-spin" size={48} />
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <AuthView 
        onLogin={handleLogin} 
        staffList={staff} 
        onRegisterAdmin={(newAdmin) => {
          setStaff(prev => [...prev, newAdmin]);
        }} 
      />
    );
  }

  const navItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Tổng quan', permission: 'canViewDashboard' },
    { id: 'projects', icon: Briefcase, label: 'Dự án Solar', permission: 'canManageProjects' },
    { id: 'warranty', icon: ShieldCheck, label: 'Bảo hành', permission: 'canManageProjects' },
    { id: 'master-stages', icon: GitMerge, label: 'Quy trình', permission: 'canManageMasterStages' },
    { id: 'categories', icon: Layers, label: 'Danh mục', permission: 'canManageCategories' },
    { id: 'devices', icon: Smartphone, label: 'Kho thiết bị', permission: 'canManageDevices' },
    { id: 'customers', icon: UserSquare2, label: 'Khách hàng', permission: 'canManageCustomers' },
    { id: 'quotes', icon: FileText, label: 'Báo giá', permission: 'canManageQuotes' },
    { id: 'staff', icon: Users, label: 'Nhân viên', permission: 'canManageStaff' },
    { id: 'settings', icon: Settings, label: 'Cài đặt', permission: 'canManageSettings' },
  ];

  return (
    <div className="flex h-screen bg-gray-950 overflow-hidden font-sans text-gray-200">
      <aside className="hidden lg:flex w-72 bg-gray-900 border-r border-gray-800 flex-col shrink-0 no-print">
        <div className="p-8 flex items-center space-x-3">
          <div className="w-12 h-12 bg-gray-800 rounded-xl flex items-center justify-center border border-gray-700">
            <Sun className="text-amber-500 fill-amber-500" size={24} />
          </div>
          <div><span className="text-xl font-black tracking-tighter block leading-none text-white">FAAM SOLAR</span><span className="text-[10px] text-gray-500 font-bold tracking-[0.2em] uppercase">Enterprise ERP</span></div>
        </div>
        <nav className="flex-1 px-4 py-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
             const hasAcc = currentUser?.permissions[item.permission as keyof Permissions] === true || currentUser?.role === 'Admin';
             return (
              <button 
                key={item.id} 
                onClick={() => hasAcc && setActiveView(item.id as ViewType)} 
                className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition-all duration-300 ${!hasAcc ? 'opacity-20 cursor-not-allowed' : activeView === item.id ? 'bg-gray-800 text-white shadow-xl border border-gray-700' : 'text-gray-500 hover:bg-gray-800 hover:text-white'}`}
              >
                <div className="flex items-center space-x-3"><item.icon size={20} /><span className="font-bold text-sm tracking-tight">{item.label}</span></div>
                {item.permission && !(currentUser?.permissions[item.permission as keyof Permissions] === true || currentUser?.role === 'Admin') && <Lock size={12} className="opacity-40" />}
              </button>
             );
          })}
        </nav>
        <div className="p-4 border-t border-gray-800 space-y-2">
           <button onClick={() => setActiveView('profile')} className={`w-full group bg-gray-800/30 hover:bg-gray-800 p-4 rounded-2xl flex items-center justify-between transition-all border border-transparent ${activeView === 'profile' ? 'border-gray-700 bg-gray-800' : ''}`}>
              <div className="flex items-center space-x-3 min-w-0">
                {currentUser?.avatar ? (
                  <img src={currentUser.avatar} className="w-10 h-10 rounded-lg object-cover" />
                ) : (
                  <div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center font-black text-gray-300 shrink-0">{currentUser?.name[0]}</div>
                )}
                <div className="min-w-0 text-left">
                  <p className="text-sm font-bold truncate group-hover:text-amber-500 transition-colors text-gray-200">{currentUser?.name}</p>
                  <p className="text-[10px] text-gray-500 font-bold uppercase">{currentUser?.role}</p>
                </div>
              </div>
              <ChevronRight size={16} className={`text-gray-600 group-hover:text-amber-500 transition-all ${activeView === 'profile' ? 'rotate-90' : '0'}`} />
           </button>
           {/* Fix: changed handleLogout to onClick prop on the button element */}
           <button onClick={handleLogout} className="w-full flex items-center justify-center space-x-2 py-3 text-gray-600 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all font-black text-[10px] uppercase tracking-widest">
             <LogOut size={16} />
             <span>Đăng xuất</span>
           </button>
        </div>
      </aside>
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 lg:h-20 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-4 lg:px-10 shrink-0 no-print">
          <div className="flex items-center space-x-4">
            <h1 className="text-lg lg:text-2xl font-black text-white tracking-tight uppercase">{navItems.find(i => i.id === activeView)?.label || 'Hồ sơ'}</h1>
            <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border transition-all ${isSynced ? 'bg-gray-800 text-emerald-400 border-emerald-900/50' : 'bg-gray-800 text-amber-400 border-amber-900/50'}`}>
              {isSynced ? <CloudCheck size={12} /> : <Loader2 size={12} className="animate-spin" />}
              <span>{isSynced ? 'Dark Engine v2' : 'Syncing...'}</span>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <button onClick={() => DB.clearAll()} className="text-[10px] font-black text-gray-700 hover:text-rose-500 uppercase tracking-widest transition-colors">Dọn dẹp DB</button>
          </div>
        </header>
        <section className="flex-1 overflow-auto p-4 lg:p-10 bg-gray-950">{renderView()}</section>
      </main>
    </div>
  );
};

export default App;
