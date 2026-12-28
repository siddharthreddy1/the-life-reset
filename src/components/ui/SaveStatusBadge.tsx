import { AlertCircle, Check, Loader2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function SaveStatusBadge({ compact = false }: { compact?: boolean }) {
  const { saveStatus, retrySave } = useApp();

  if (saveStatus.state === 'idle') {
    return (
      <span
        role="status"
        aria-live="polite"
        className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]"
      >
        <Check className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
        <span>{compact ? 'Local' : 'Saved on this device'}</span>
      </span>
    );
  }

  if (saveStatus.state === 'saving') {
    return (
      <span
        role="status"
        aria-live="polite"
        className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]"
      >
        <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent)]" aria-hidden="true" />
        <span>Saving…</span>
      </span>
    );
  }

  if (saveStatus.state === 'saved') {
    return (
      <span
        role="status"
        aria-live="polite"
        className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]"
      >
        <Check className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
        <span>{compact ? 'Saved' : 'Saved on this device'}</span>
      </span>
    );
  }

  return (
    <span
      role="alert"
      className="inline-flex flex-wrap items-center gap-2 text-xs text-[var(--danger)]"
    >
      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span className="max-w-[260px] leading-tight">
        {compact ? 'Save error' : saveStatus.message}
      </span>
      <button
        type="button"
        onClick={retrySave}
        className="underline font-medium hover:opacity-80"
      >
        Retry
      </button>
    </span>
  );
}
