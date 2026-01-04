
import React from 'react';
import { Layers, Smartphone, FileText, TrendingUp, AlertTriangle, Zap, Sun, ShieldCheck, Users2, Briefcase, Clock } from 'lucide-react';
import { Category, Device, Quotation, Customer, Project } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface Props {
  categories: Category[];
  devices: Device[];
  quotes: Quotation[];
  customers: Customer[];
  projects: Project[];
}

const DashboardView: React.FC<Props> = ({ categories, devices, quotes, customers, projects }) => {
  const stats = [
    { label: 'Kho thiết bị', value: devices.length, icon: Smartphone, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    { label: 'Khách hàng', value: customers.length, icon: Users2, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { label: 'Đang thi công', value: projects.filter(p => p.status === 'Construction').length, icon: Briefcase, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
    { label: 'Hết bảo hành', value: projects.filter(p => p.status === 'Completed').length, icon: ShieldCheck, color: 'text-rose-500', bg: 'bg-rose-500/10' },
  ];

  const chartData = categories.map(cat => ({
    name: cat.name,
    count: devices.filter(d => d.categoryId === cat.id).length
  }));

  const COLORS = ['#f59e0b', '#10b981', '#6366f1', '#8b5cf6', '#ec4899', '#3b82f6'];

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      {/* Welcome Section */}
      <div className="relative overflow-hidden bg-gray-900 rounded-[2.5rem] p-8 lg:p-12 text-white flex flex-col md:flex-row items-center justify-between border border-gray-800 shadow-2xl">
         <div className="z-10 text-center md:text-left">
            <h2 className="text-3xl lg:text-4xl font-black mb-3 text-white tracking-tight">FAAM Solar System</h2>
            <p className="text-gray-500 text-sm lg:text-base max-w-md font-medium">Hệ thống quản lý năng lượng thông minh phiên bản Dark Mode v2.0</p>
            <div className="mt-8 flex flex-wrap gap-4 justify-center md:justify-start">
               <div className="bg-gray-800 border border-gray-700 px-6 py-3 rounded-2xl flex items-center space-x-3 transition-all hover:bg-gray-700">
                  <Zap className="text-amber-500" size={20} />
                  <div>
                    <p className="text-[10px] font-bold text-gray-500 uppercase">Hệ thống ổn định</p>
                    <p className="font-black text-lg text-white">99.9%</p>
                  </div>
               </div>
               <div className="bg-gray-800 border border-gray-700 px-6 py-3 rounded-2xl flex items-center space-x-3 transition-all hover:bg-gray-700">
                  <ShieldCheck className="text-emerald-500" size={20} />
                  <div>
                    <p className="text-[10px] font-bold text-gray-500 uppercase">Dự án hoàn tất</p>
                    <p className="font-black text-lg text-white">{projects.filter(p => p.status === 'Completed').length}</p>
                  </div>
               </div>
            </div>
         </div>
         <div className="absolute right-0 top-0 w-1/3 h-full opacity-[0.03] flex items-center justify-center pointer-events-none">
            <Sun size={400} strokeWidth={1} />
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-gray-900 p-8 rounded-[2.5rem] border border-gray-800 shadow-xl hover:translate-y-[-4px] transition-all duration-300">
            <div className="flex items-center justify-between mb-6">
              <div className={`${stat.bg} ${stat.color} p-4 rounded-2xl border border-gray-800`}>
                <stat.icon size={28} />
              </div>
            </div>
            <h3 className="text-gray-500 text-[10px] font-black uppercase tracking-widest">{stat.label}</h3>
            <p className="text-4xl font-black text-white mt-2 tracking-tighter">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 pb-20">
        <div className="bg-gray-900 p-8 rounded-[2.5rem] border border-gray-800 shadow-xl">
           <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-black text-white flex items-center uppercase tracking-tight">
               <Clock size={20} className="mr-3 text-amber-500" />
               Dự án gần đây
            </h3>
          </div>
          <div className="space-y-4">
             {projects.slice(0, 5).map(p => {
               const workProg = Math.round((p.stages.filter(s => s.isCompleted).length / p.stages.length) * 100);
               return (
                 <div key={p.id} className="p-5 bg-gray-800/50 rounded-2xl border border-gray-800 hover:border-gray-700 transition-all flex items-center justify-between group">
                    <div className="min-w-0 flex-1 mr-4">
                       <p className="text-sm font-black text-gray-200 group-hover:text-amber-500 transition-colors truncate uppercase">{p.name}</p>
                       <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{p.customerName} • {p.deadline}</p>
                    </div>
                    <div className="text-right shrink-0">
                       <p className="text-[10px] font-black text-gray-400 mb-1">{workProg}%</p>
                       <div className="w-24 bg-gray-900 h-2 rounded-full overflow-hidden border border-gray-700">
                          <div className="timeline-gradient h-full rounded-full shadow-[0_0_8px_rgba(34,197,94,0.3)]" style={{width: `${workProg}%`}}></div>
                       </div>
                    </div>
                 </div>
               );
             })}
          </div>
        </div>

        <div className="bg-gray-900 p-8 rounded-[2.5rem] border border-gray-800 shadow-xl">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-black text-white flex items-center uppercase tracking-tight">
               <Layers size={20} className="mr-3 text-indigo-500" />
               Thiết bị trong kho
            </h3>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1f2937" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#4b5563', fontSize: 10, fontWeight: 800}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#4b5563', fontSize: 10, fontWeight: 800}} />
                <Tooltip 
                  cursor={{fill: '#111827'}}
                  contentStyle={{ backgroundColor: '#111827', borderRadius: '16px', border: '1px solid #374151', padding: '12px', fontSize: '10px', fontWeight: '800', color: '#fff' }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]} barSize={32}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
