import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { ToastMessage } from '../types';

interface ToastStackProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 md:bottom-6 right-4 left-4 sm:left-auto sm:w-96 z-50 flex flex-col gap-2 pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const icon =
          toast.tone === 'alert' ? (
            <AlertCircle className="w-5 h-5 text-[#C0392B] shrink-0" />
          ) : toast.tone === 'info' ? (
            <Info className="w-5 h-5 text-[#F28C28] shrink-0" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-[#1F5E3B] shrink-0" />
          );

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-white border border-[#EAE0D2] shadow-lg text-sm text-[#2B2B2B]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {icon}
              <span className="font-medium leading-snug">{toast.text}</span>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="min-w-[32px] min-h-[32px] rounded-lg flex items-center justify-center text-[#665E55] hover:bg-[#FFF8EE] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
