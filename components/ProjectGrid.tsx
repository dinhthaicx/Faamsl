
import React from 'react';
import { 
  Briefcase, 
  Calendar, 
  UserSquare2, 
  ArrowRight, 
  Clock, 
  Target, 
  DollarSign, 
  Phone, 
  ExternalLink,
  Zap,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Project, Staff } from '../types';

interface ProjectGridProps {
  projects: Project[];
  staff: Staff[];
  onSelectProject: (p: Project) => void;
  onEditProject: (p: Project) => void;
  canManage: boolean;
  calculateWorkProgress: (p: Project) => number;
  calculatePaymentProgress: (p: Project) => number;
}

const ProjectGrid: React.FC<ProjectGridProps> = ({ 
  projects, 
  staff, 
  onSelectProject, 
  onEditProject, 
  canManage,
  calculateWorkProgress,
  calculatePaymentProgress
}) => {
  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'Completed': return { 
        style: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', 
        icon: CheckCircle2,
        label: 'Hoàn thành'
      };
      case 'Delayed': return { 
        style: 'text-rose-400 bg-rose-500/10 border-rose-500/20', 
        icon: AlertCircle,
        label: 'Tạm hoãn'
      };
      case 'Construction': return { 
        style: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20', 
        icon: Zap,
        label: 'Thi công'
      };
      case 'Testing': return { 
        style: 'text-purple-400 bg-purple-500/10 border-purple-500/20', 
        icon: ExternalLink,
        label: 'Nghiệm thu'
      };
      default: return { 
        style: 'text-gray-400 bg-gray-500/10 border-gray-500/20', 
        icon: Clock,
        label: 'Kế hoạch'
      };
    }
  };

  return (
    <div className="flex flex-wrap gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700 justify-center lg:justify-start">
      {projects.map(project => {
        const workProgress = calculateWorkProgress(project);
        const payProgress = calculatePaymentProgress(project);
        const statusCfg = getStatusConfig(project.status);

        // Lấy tất cả staffIds từ tất cả các stages
        const allStaffIds = project.stages.flatMap(s => s.staffIds || []);
        const uniqueIds = Array.from(new Set(allStaffIds));
        const assignedStaffObjects = staff.filter(s => uniqueIds.includes(s.id));

        return (
          <div 
            key={project.id} 
            className="group bg-gray-900 rounded-[2rem] border border-gray-800 shadow-2xl hover:shadow-amber-500/5 hover:border-gray-700 transition-all duration-500 flex flex-col relative overflow-hidden"
            style={{ width: '300px', height: '420px' }}
          >
            {/* Header Status */}
            <div className="p-6 pb-2 flex justify-between items-start shrink-0">
              <div className="w-10 h-10 bg-gray-800 text-gray-500 rounded-xl flex items-center justify-center transition-all duration-500 group-hover:bg-gray-700 group-hover:text-amber-500 border border-gray-700">
                <Briefcase size={20} />
              </div>
              <div className={`px-3 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest border flex items-center gap-1.5 shadow-sm ${statusCfg.style}`}>
                <statusCfg.icon size={10} />
                {statusCfg.label}
              </div>
            </div>

            {/* Content Body */}
            <div className="px-6 flex-1 flex flex-col min-h-0">
              <div className="mb-2">
                <h3 
                  onClick={() => onSelectProject(project)}
                  className="text-base font-black text-white tracking-tight leading-tight uppercase cursor-pointer hover:text-amber-500 transition-colors line-clamp-2 mb-2"
                >
                  {project.name}
                </h3>
                
                <div className="space-y-1.5">
                  <div className="flex items-center text-gray-400">
                    <UserSquare2 size={12} className="mr-2 opacity-50" />
                    <span className="text-[10px] font-bold uppercase truncate tracking-tight">{project.customerName}</span>
                  </div>
                  <a 
                    href={`tel:${project.customerPhone}`}
                    className="flex items-center text-gray-500 hover:text-amber-500 transition-colors group/phone"
                  >
                    <Phone size={12} className="mr-2 opacity-50 group-hover/phone:animate-bounce" />
                    <span className="text-[10px] font-black tracking-widest underline decoration-gray-800 underline-offset-4">{project.customerPhone || 'N/A'}</span>
                  </a>
                </div>
              </div>

              {/* Real Technical Progress Indicators */}
              <div className="space-y-4 py-4 mt-auto">
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest">
                    <span className="text-gray-500 flex items-center">
                      <Target size={10} className="mr-1.5 text-amber-500" /> Tiến độ thi công
                    </span>
                    <span className="text-gray-100">{workProgress}%</span>
                  </div>
                  <div className="w-full bg-gray-800 h-2.5 rounded-full overflow-hidden border border-gray-700/50 p-[1px]">
                    <div 
                      className="h-full timeline-gradient rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(34,197,94,0.3)]" 
                      style={{ width: `${workProgress}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest">
                    <span className="text-gray-500 flex items-center">
                      <DollarSign size={10} className="mr-1.5 text-emerald-500" /> Tài chính đã thu
                    </span>
                    <span className="text-gray-100">{payProgress}%</span>
                  </div>
                  <div className="w-full bg-gray-800 h-2.5 rounded-full overflow-hidden border border-gray-700/50 p-[1px]">
                    <div 
                      className="h-full timeline-gradient rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(234,179,8,0.3)]" 
                      style={{ width: `${payProgress}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Assigned Staff with Avatars */}
              <div className="mt-4 pt-4 border-t border-gray-800 flex items-center justify-between shrink-0 mb-4">
                <div className="flex -space-x-2">
                  {assignedStaffObjects.map((s, idx) => (
                    <div 
                      key={s.id} 
                      title={s.name} 
                      className="w-8 h-8 rounded-xl bg-gray-800 border-2 border-gray-900 flex items-center justify-center text-[9px] font-black text-gray-400 shadow-xl transition-all hover:-translate-y-2 hover:z-10 overflow-hidden"
                    >
                      {s.avatar ? (
                        <img src={s.avatar} className="w-full h-full object-cover" alt={s.name} />
                      ) : (
                        <span>{s.name[0]}</span>
                      )}
                    </div>
                  ))}
                  {assignedStaffObjects.length === 0 && (
                     <div className="w-8 h-8 rounded-xl bg-gray-800 border-2 border-gray-900 flex items-center justify-center text-[8px] font-black text-gray-600">
                       --
                     </div>
                  )}
                </div>
                <div className="flex items-center space-x-1.5 text-gray-500">
                  <Calendar size={10} />
                  <span className="text-[9px] font-black uppercase tracking-tight">{project.deadline}</span>
                </div>
              </div>
            </div>

            {/* Call to Action Button */}
            <button 
              onClick={(e) => { e.stopPropagation(); onSelectProject(project); }} 
              className="w-full py-4 bg-gray-800 group-hover:bg-amber-500 text-gray-400 group-hover:text-white font-black text-[9px] uppercase tracking-[0.3em] transition-all duration-300 flex items-center justify-center space-x-2 shrink-0 border-t border-gray-800 group-hover:border-amber-400"
            >
              <span>CHI TIẾT DỰ ÁN</span>
              <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default ProjectGrid;
