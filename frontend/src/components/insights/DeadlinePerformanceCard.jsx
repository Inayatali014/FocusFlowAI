import { Card } from '../ui/Card'

export function DeadlinePerformanceCard({ data }) {
  const historicalRows = [
    {
      label: 'Completed Early',
      value: data.completedEarly,
      tone: 'text-[var(--ff-success)]',
      dot: 'bg-[var(--ff-success)]',
    },
    {
      label: 'Completed On Time',
      value: data.completedOnTime,
      tone: 'text-[var(--ff-accent-secondary-text)]',
      dot: 'bg-[var(--ff-accent-secondary)]',
    },
    {
      label: 'Completed Late',
      value: data.completedLate,
      tone: 'text-[var(--ff-warning)]',
      dot: 'bg-[var(--ff-warning)]',
    },
    {
      label: 'Completed (No Deadline)',
      value: data.completedNoDeadline,
      tone: 'text-[var(--ff-text-secondary)]',
      dot: 'bg-[var(--ff-text-muted)]',
    },
  ]

  if (data.completedMissingTimestamp > 0) {
    historicalRows.push({
      label: 'Missing Completion Date',
      value: data.completedMissingTimestamp,
      tone: 'text-[var(--ff-text-muted)]',
      dot: 'bg-[var(--ff-border)]',
    })
  }

  const activeRows = [
    {
      label: 'Currently Overdue',
      value: data.currentlyOverdue,
      tone:
        data.currentlyOverdue > 0
          ? 'text-[var(--ff-danger)] font-semibold'
          : 'text-[var(--ff-text-secondary)]',
      dot:
        data.currentlyOverdue > 0
          ? 'bg-[var(--ff-danger)]'
          : 'bg-[var(--ff-text-muted)]',
    },
    {
      label: 'Upcoming Deadlines',
      value: data.upcomingDeadlines,
      tone: 'text-[var(--ff-text-primary)]',
      dot: 'bg-[var(--ff-accent-primary)]',
    },
    {
      label: 'Pending (No Deadline)',
      value: data.noDeadlinePending,
      tone: 'text-[var(--ff-text-secondary)]',
      dot: 'bg-[var(--ff-text-muted)]',
    },
  ]

  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-[var(--ff-text-primary)]">
          Deadline Performance
        </h3>
        <p className="mt-0.5 text-xs text-[var(--ff-text-secondary)]">
          Historical completion timing separated from currently active deadlines.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="ff-subsurface rounded-xl p-4">
          <p className="mb-3 text-[11px] font-semibold tracking-wider text-[var(--ff-text-secondary)] uppercase">
            Completed Tasks
          </p>
          <ul className="space-y-2.5">
            {historicalRows.map((row) => (
              <li
                key={row.label}
                className="flex items-center justify-between gap-3 text-xs"
              >
                <span className="flex items-center gap-2 text-[var(--ff-text-secondary)]">
                  <span
                    className={`h-2 w-2 rounded-full ${row.dot}`}
                    aria-hidden="true"
                  />
                  {row.label}
                </span>
                <span className={`font-semibold tabular-nums ${row.tone}`}>
                  {row.value}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="ff-subsurface rounded-xl p-4">
          <p className="mb-3 text-[11px] font-semibold tracking-wider text-[var(--ff-text-secondary)] uppercase">
            Active Queue
          </p>
          <ul className="space-y-2.5">
            {activeRows.map((row) => (
              <li
                key={row.label}
                className="flex items-center justify-between gap-3 text-xs"
              >
                <span className="flex items-center gap-2 text-[var(--ff-text-secondary)]">
                  <span
                    className={`h-2 w-2 rounded-full ${row.dot}`}
                    aria-hidden="true"
                  />
                  {row.label}
                </span>
                <span className={`font-semibold tabular-nums ${row.tone}`}>
                  {row.value}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  )
}
