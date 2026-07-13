import React from 'react';
import { Subject, EnglishSkill, SUBJECT_LABELS, SKILL_LABELS } from '../../types';

// Thẻ thống kê
export const StatCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color: string;
}> = ({ icon, label, value, color }) => (
  <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4 shadow-sm">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-2xl font-black text-slate-800">{value}</p>
      <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">{label}</p>
    </div>
  </div>
);

// Nhãn màu cho môn học
const subjectColors: Record<Subject, string> = {
  math: 'bg-blue-100 text-blue-700',
  vietnamese: 'bg-rose-100 text-rose-700',
  english: 'bg-emerald-100 text-emerald-700',
};

export const SubjectBadge: React.FC<{ subject: Subject; skill?: EnglishSkill }> = ({
  subject,
  skill,
}) => (
  <span
    className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${subjectColors[subject]}`}
  >
    {SUBJECT_LABELS[subject]}
    {skill ? ` · ${SKILL_LABELS[skill].split(' ')[0]}` : ''}
  </span>
);

// Modal đơn giản
export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  wide?: boolean;
}> = ({ open, onClose, title, children, wide }) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className={`bg-white rounded-3xl shadow-2xl w-full ${
          wide ? 'max-w-3xl' : 'max-w-lg'
        } max-h-[90vh] overflow-y-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-slate-100 sticky top-0 bg-white rounded-t-3xl">
          <h3 className="text-lg font-black text-slate-800">{title}</h3>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 font-bold"
          >
            ✕
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

export const Btn: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'ghost' | 'danger' | 'soft';
  }
> = ({ variant = 'primary', className = '', children, ...rest }) => {
  const styles = {
    primary: 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/20',
    soft: 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700',
    ghost: 'bg-slate-100 hover:bg-slate-200 text-slate-700',
    danger: 'bg-rose-50 hover:bg-rose-100 text-rose-600',
  };
  return (
    <button
      className={`px-4 py-2.5 rounded-xl font-bold text-sm transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${styles[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};

export const Field: React.FC<{
  label: string;
  children: React.ReactNode;
  hint?: string;
}> = ({ label, children, hint }) => (
  <div className="space-y-1.5">
    <label className="text-xs font-bold text-slate-600 ml-0.5">{label}</label>
    {children}
    {hint && <p className="text-[11px] text-slate-400">{hint}</p>}
  </div>
);

export const inputClass =
  'w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:bg-white text-slate-800 font-medium text-sm transition-all';
