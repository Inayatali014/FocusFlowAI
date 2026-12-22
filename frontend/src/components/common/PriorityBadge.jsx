const PRIORITY_STYLES = {
  High: 'border-[var(--ff-danger-border)] bg-[var(--ff-danger-soft)] text-[var(--ff-danger)]',
  Medium:
    'border-[var(--ff-warning-border)] bg-[var(--ff-warning-soft)] text-[var(--ff-warning)]',
  Low: 'border-[var(--ff-accent-secondary-border)] bg-[var(--ff-accent-secondary-soft)] text-[var(--ff-accent-secondary-text)]',
}

export function PriorityBadge({ priority = 'Medium' }) {
  const style = PRIORITY_STYLES[priority] || PRIORITY_STYLES.Medium
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${style}`}
    >
      {priority}
    </span>
  )
}
