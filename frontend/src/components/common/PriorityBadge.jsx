const PRIORITY_STYLES = {
  Urgent:
    'border-[var(--ff-danger-border)] bg-[var(--ff-danger-soft)] text-[var(--ff-danger)]',
  High: 'border-[var(--ff-warning-border)] bg-[var(--ff-warning-soft)] text-[var(--ff-warning)]',
  Medium:
    'border-[var(--ff-border)] bg-[var(--ff-bg-secondary)] text-[var(--ff-text-secondary)]',
  Low: 'border-[var(--ff-border-soft)] bg-transparent text-[var(--ff-text-muted)]',
}

export function PriorityBadge({ priority = 'Medium' }) {
  const style = PRIORITY_STYLES[priority] || PRIORITY_STYLES.Medium
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${style}`}
    >
      {priority}
    </span>
  )
}
