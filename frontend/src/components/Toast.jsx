import React from 'react';
import { FiCheckCircle, FiAlertTriangle, FiXCircle, FiInfo, FiX } from 'react-icons/fi';
import { useApp } from '../context/AppContext';

export default function Toast() {
  const { toast, triggerToast } = useApp();

  if (!toast.show) return null;

  const icons = {
    success: <FiCheckCircle className="text-emerald-500 w-5 h-5 flex-shrink-0" />,
    error: <FiXCircle className="text-rose-500 w-5 h-5 flex-shrink-0" />,
    warning: <FiAlertTriangle className="text-amber-500 w-5 h-5 flex-shrink-0" />,
    info: <FiInfo className="text-sky-500 w-5 h-5 flex-shrink-0" />,
  };

  const borders = {
    success: 'border-emerald-500/20 dark:border-emerald-500/30 bg-emerald-50/80 dark:bg-emerald-950/20',
    error: 'border-rose-500/20 dark:border-rose-500/30 bg-rose-50/80 dark:bg-rose-950/20',
    warning: 'border-amber-500/20 dark:border-amber-500/30 bg-amber-50/80 dark:bg-amber-950/20',
    info: 'border-sky-500/20 dark:border-sky-500/30 bg-sky-50/80 dark:bg-sky-950/20',
  };

  return (
    <div className="fixed top-20 right-4 z-50 animate-float max-w-sm w-full pointer-events-auto">
      <div className={`flex items-start gap-3 p-4 rounded-xl border backdrop-blur-md shadow-lg transition-all duration-300 ${borders[toast.type]}`}>
        {icons[toast.type]}
        
        <div className="flex-1 text-sm font-medium text-slate-800 dark:text-slate-200">
          {toast.message}
        </div>

        <button 
          onClick={() => triggerToast('', toast.type)} 
          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors p-0.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <FiX className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
