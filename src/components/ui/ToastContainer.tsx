import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-20 lg:bottom-6 right-4 left-4 sm:left-auto z-50 flex flex-col gap-2 pointer-events-none no-print"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.tone === 'success'
            ? CheckCircle2
            : toast.tone === 'error' || toast.tone === 'warning'
            ? AlertCircle
            : Info;
        const iconClass =
          toast.tone === 'success'
            ? 'text-[var(--success)]'
            : toast.tone === 'error'
            ? 'text-[var(--danger)]'
            : toast.tone === 'warning'
            ? 'text-[var(--accent)]'
            : 'text-[var(--text-muted)]';

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center gap-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-3 text-sm text-[var(--text)] shadow-[var(--shadow)] sm:min-w-[260px] sm:max-w-[380px] animate-soft-in"
          >
            <Icon className={`h-4 w-4 shrink-0 ${iconClass}`} aria-hidden="true" />
            <span className="flex-1 leading-snug">{toast.text}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
