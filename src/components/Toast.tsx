import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { ToastMessage } from '../types';

interface ToastStackProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  return (
    <div
      className="fixed bottom-20 md:bottom-6 right-4 left-4 sm:left-auto sm:w-96 z-50 flex flex-col gap-2 pointer-events-none"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const iconBg =
            toast.tone === 'alert'
              ? 'bg-[#FCECEB] text-[#C0392B]'
              : toast.tone === 'info'
                ? 'bg-[#FEF3E6] text-[#F28C28]'
                : 'bg-[#EAF4EE] text-[#1F5E3B]';

          const Icon =
            toast.tone === 'alert'
              ? AlertCircle
              : toast.tone === 'info'
                ? Info
                : CheckCircle2;

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto glass-panel flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border border-[#EAE0D2] shadow-[0_12px_30px_rgba(43,43,43,0.12)] text-sm text-[#2B2B2B]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
                  <Icon className="w-4 h-4" />
                </span>
                <span className="font-medium leading-snug">{toast.text}</span>
              </div>
              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                aria-label="Dismiss notification"
                className="min-w-[34px] min-h-[34px] rounded-xl flex items-center justify-center text-[#665E55] hover:bg-[#FFF8EE] cursor-pointer shrink-0 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
