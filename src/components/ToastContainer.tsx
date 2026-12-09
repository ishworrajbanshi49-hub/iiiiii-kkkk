import { AlertCircle, AlertTriangle, CheckCircle2, X } from 'lucide-react';
import type { ToastItem } from '../types';

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-4 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const toneClass =
          toast.type === 'error'
            ? 'bg-[#1D1216] border-red-500/50 text-red-100'
            : toast.type === 'warning'
              ? 'bg-[#1C170E] border-amber-500/50 text-amber-100'
              : 'bg-[#101B14] border-emerald-500/50 text-emerald-100';

        const Icon =
          toast.type === 'error'
            ? AlertCircle
            : toast.type === 'warning'
              ? AlertTriangle
              : CheckCircle2;

        const iconColor =
          toast.type === 'error'
            ? 'text-red-400'
            : toast.type === 'warning'
              ? 'text-amber-400'
              : 'text-emerald-400';

        return (
          <div
            key={toast.id}
            className={`${toneClass} border px-4 py-3 rounded-xl shadow-2xl flex items-start gap-3 text-xs sm:text-sm font-medium pointer-events-auto transition-all duration-200`}
          >
            <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${iconColor}`} />
            <span className="flex-1 leading-relaxed">{toast.message}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="text-slate-400 hover:text-white transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
