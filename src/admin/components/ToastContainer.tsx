import React from 'react';
import { CheckCircle2, XCircle, Info, X } from 'lucide-react';

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export interface ToastContainerProps {
  toasts: Toast[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        let icon;
        let borderColor;
        let iconColor;

        switch (toast.type) {
          case 'success':
            icon = <CheckCircle2 className="w-5 h-5" />;
            borderColor = 'border-emerald-500/50';
            iconColor = 'text-emerald-500';
            break;
          case 'error':
            icon = <XCircle className="w-5 h-5" />;
            borderColor = 'border-red-500/50';
            iconColor = 'text-red-500';
            break;
          case 'info':
          default:
            icon = <Info className="w-5 h-5" />;
            borderColor = 'border-blue-500/50';
            iconColor = 'text-blue-500';
            break;
        }

        return (
          <div
            key={toast.id}
            className={`glass-card p-3 flex items-start gap-3 pointer-events-auto border-l-4 ${borderColor} animate-[slideInRight_0.3s_ease-out] shadow-lg bg-[var(--bg-card)]/90 backdrop-blur-md`}
          >
            <div className={`shrink-0 mt-0.5 ${iconColor}`}>
              {icon}
            </div>
            <div className="flex-1 text-sm font-medium text-[var(--text-primary)] pr-2">
              {toast.message}
            </div>
            <button
              onClick={() => onDismiss(toast.id)}
              className="shrink-0 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors p-1 rounded-md hover:bg-[var(--bg-card-hover)]"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}

      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
};
