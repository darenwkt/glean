import React, { useEffect } from 'react';
import { CheckCircle, Info, AlertTriangle } from 'lucide-react';

interface ToastProps {
  message: string;
  type?: 'success' | 'info' | 'error';
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 2500);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2.5 px-4 py-3 bg-slate-900/90 border border-slate-700/80 text-white rounded-xl shadow-2xl backdrop-blur-md animate-fade-in text-xs font-medium">
      {type === 'success' && <CheckCircle className="w-4 h-4 text-emerald-400" />}
      {type === 'info' && <Info className="w-4 h-4 text-blue-400" />}
      {type === 'error' && <AlertTriangle className="w-4 h-4 text-red-400" />}
      <span>{message}</span>
    </div>
  );
};
