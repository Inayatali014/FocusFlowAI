const STATUS_STYLES = {
  'High Risk':
    'border-[var(--ff-danger-border)] bg-[var(--ff-danger-soft)] text-[var(--ff-danger)]',
  'Due Soon':
    'border-[var(--ff-warning-border)] bg-[var(--ff-warning-soft)] text-[var(--ff-warning)]',
  'On Track':
    'border-[var(--ff-success-border)] bg-[var(--ff-success-soft)] text-[var(--ff-success)]',
  Active:
    'border-[var(--ff-accent-primary-border)] bg-[var(--ff-accent-primary-soft)] text-[var(--ff-accent-primary-text)]',
  'AI Block':
    'border-[var(--ff-accent-secondary-border)] bg-[var(--ff-accent-secondary-soft)] text-[var(--ff-accent-secondary-text)]',
  Completed:
    'border-[var(--ff-success-border)] bg-[var(--ff-success-soft)] text-[var(--ff-success)]',
  Upcoming:
    'border-[var(--ff-border)] bg-[var(--ff-bg-secondary)] text-[var(--ff-text-secondary)]',
}

export function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.Upcoming
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${style}`}
    >
      {status}
    </span>
  )
}
