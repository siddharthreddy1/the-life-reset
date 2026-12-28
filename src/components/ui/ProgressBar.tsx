interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  tone?: 'accent' | 'success';
  size?: 'sm' | 'md';
  showSkipped?: number;
}

export function ProgressBar({
  value,
  max = 100,
  label,
  tone = 'accent',
  size = 'sm',
  showSkipped = 0,
}: ProgressBarProps) {
  const safeMax = max <= 0 ? 1 : max;
  const primaryPct = Math.min(100, Math.max(0, (value / safeMax) * 100));
  const skippedPct =
    showSkipped > 0 ? Math.min(100 - primaryPct, Math.max(0, (showSkipped / safeMax) * 100)) : 0;
  const heightClass = size === 'md' ? 'h-2.5' : 'h-1.5';
  const fillClass = tone === 'success' ? 'bg-[var(--success)]' : 'bg-[var(--accent)]';

  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-[var(--surface-sunken)] border border-[var(--border)] flex ${heightClass}`}
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={Math.round(safeMax)}
      aria-label={label ?? 'Progress'}
    >
      <div
        className={`h-full transition-all duration-300 ${fillClass}`}
        style={{ width: `${primaryPct}%` }}
      />
      {skippedPct > 0 && (
        <div
          className="h-full bg-[var(--text-muted)]/35 transition-all duration-300"
          style={{ width: `${skippedPct}%` }}
          title={`${showSkipped} skipped for now`}
        />
      )}
    </div>
  );
}
