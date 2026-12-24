const STATUS_STYLES = {
  Overdue:
    'border-[var(--ff-danger-border)] bg-[var(--ff-danger-soft)] text-[var(--ff-danger)]',
  'High Risk':
    'border-[var(--ff-danger-border)] bg-[var(--ff-danger-soft)] text-[var(--ff-danger)]',
  'Due Today':
    'border-[var(--ff-warning-border)] bg-[var(--ff-warning-soft)] text-[var(--ff-warning)]',
  'Due Soon':
    'border-[var(--ff-warning-border)] bg-[var(--ff-warning-soft)] text-[var(--ff-warning)]',
  'On Track':
    'border-[var(--ff-success-border)] bg-[var(--ff-success-soft)] text-[var(--ff-success)]',
  Completed:
    'border-[var(--ff-success-border)] bg-[var(--ff-success-soft)] text-[var(--ff-success)]',
  'In Progress':
    'border-[var(--ff-accent-secondary-border)] bg-[var(--ff-accent-secondary-soft)] text-[var(--ff-accent-secondary-text)]',
  Active:
    'border-[var(--ff-accent-primary-border)] bg-[var(--ff-accent-primary-soft)] text-[var(--ff-accent-primary-text)]',
  'AI Block':
    'border-[var(--ff-accent-secondary-border)] bg-[var(--ff-accent-secondary-soft)] text-[var(--ff-accent-secondary-text)]',
  'To Do':
    'border-[var(--ff-border)] bg-[var(--ff-bg-secondary)] text-[var(--ff-text-secondary)]',
  Upcoming:
    'border-[var(--ff-border)] bg-[var(--ff-bg-secondary)] text-[var(--ff-text-secondary)]',
  'No Date':
    'border-[var(--ff-border-soft)] bg-transparent text-[var(--ff-text-muted)]',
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
