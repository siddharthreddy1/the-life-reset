export function BrandMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="24" stroke="var(--accent)" strokeWidth="2.2" strokeOpacity="0.65" />
      <circle cx="32" cy="32" r="14" stroke="var(--text)" strokeWidth="1.6" strokeOpacity="0.85" />
      <circle cx="32" cy="32" r="4" fill="var(--accent)" />
    </svg>
  );
}
