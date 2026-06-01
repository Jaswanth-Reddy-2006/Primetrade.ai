import React from 'react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-surface border border-steel p-6 relative rounded-2xl shadow-smoothLg">
        {/* Clean Indicator bar */}
        <div className="text-[10px] font-mono text-cyanAccent uppercase tracking-widest mb-2 font-bold">
          SYSTEM CONFIRMATION
        </div>

        <h3 className="text-lg font-bold text-cobalt uppercase tracking-tight mb-2">
          {title}
        </h3>
        
        <p className="text-sm text-slate-600 mb-6 leading-relaxed font-semibold">
          {message}
        </p>

        {/* Smooth Button Layout */}
        <div className="flex justify-end space-x-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 border border-steel text-slate-700 hover:text-cobalt text-xs font-mono font-bold uppercase tracking-wider hover:bg-canvas transition-all duration-300 rounded-xl cursor-pointer"
          >
            Cancel
          </button>
          
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-crimsonError text-white text-xs font-mono font-bold uppercase tracking-wider hover:bg-red-700 transition-all duration-300 shadow-smooth hover:-translate-y-0.5 active:translate-y-0 rounded-xl cursor-pointer"
          >
            CONFIRM DELETE
          </button>
        </div>
      </div>
    </div>
  );
};
