export function ProgressBar({
  value = 0,
  colorClass = 'bg-[var(--ff-accent-primary)]',
  trackClass = 'bg-[var(--ff-bg-muted)]',
  heightClass = 'h-1.5',
  label,
}) {
  const clamped = Math.max(0, Math.min(100, value))
  return (
    <div
      className={`w-full overflow-hidden rounded-full ${trackClass} ${heightClass}`}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label || 'Progress'}
    >
      <div
        className={`h-full rounded-full transition-all duration-300 ease-out ${colorClass}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  )
}
