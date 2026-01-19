
import React, { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export type ToastType = 'error' | 'success' | 'info';

interface ToastProps {
  message: string;
  type: ToastType;
  onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const icons = {
    error: <AlertCircle className="text-red-400" size={18} />,
    success: <CheckCircle2 className="text-emerald-400" size={18} />,
    info: <Info className="text-blue-400" size={18} />,
  };

  const colors = {
    error: 'border-red-500/20 bg-red-500/10',
    success: 'border-emerald-500/20 bg-emerald-500/10',
    info: 'border-blue-500/20 bg-blue-500/10',
  };

  return (
    <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[300] animate-in fade-in slide-in-from-top-4 duration-500">
      <div className={`px-5 py-3 rounded-full border backdrop-blur-2xl flex items-center gap-3 shadow-2xl glass-shine ${colors[type]}`}>
        {icons[type]}
        <span className="text-xs font-black uppercase tracking-widest text-white/90">{message}</span>
        <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full transition-colors">
          <X size={14} className="text-white/40" />
        </button>
      </div>
    </div>
  );
};

export default Toast;
