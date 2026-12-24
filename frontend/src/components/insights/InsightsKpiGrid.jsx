import {
  AlertCircle,
  CalendarCheck2,
  CheckCircle2,
  Clock3,
  ListTodo,
  TrendingUp,
} from 'lucide-react'
import { Card } from '../ui/Card'
import { ProgressBar } from '../ui/ProgressBar'

function formatDelta(value, suffix = '') {
  if (value === null || value === undefined) return null
  if (value === 0) return `No change vs prev`
  const sign = value > 0 ? '+' : ''
  return `${sign}${value}${suffix} vs prev`
}

export function InsightsKpiGrid({ overview, comparison }) {
  const completionDeltaText = formatDelta(comparison?.completionRateDelta, ' pts')
  const completedDeltaText = formatDelta(comparison?.completedDelta)

  const cards = [
    {
      id: 'total',
      label: 'Total Tasks',
      value: String(overview.totalTasks),
      meta:
        overview.totalTasks === 0
          ? 'No tasks in period'
          : `${overview.completedTasks} done · ${overview.pendingTasks} pending`,
      metaTone: 'text-[var(--ff-text-secondary)]',
      icon: ListTodo,
      progress: null,
    },
    {
      id: 'completed',
      label: 'Completed',
      value: String(overview.completedTasks),
      meta: completedDeltaText || 'Tasks completed in period',
      metaTone:
        comparison?.completedDelta > 0
          ? 'text-[var(--ff-success)]'
          : comparison?.completedDelta < 0
            ? 'text-[var(--ff-warning)]'
            : 'text-[var(--ff-text-secondary)]',
      icon: CheckCircle2,
      progress: null,
    },
    {
      id: 'pending',
      label: 'Pending',
      value: String(overview.pendingTasks),
      meta: 'Active in selected period',
      metaTone: 'text-[var(--ff-text-secondary)]',
      icon: Clock3,
      progress: null,
    },
    {
      id: 'overdue',
      label: 'Overdue',
      value: String(overview.overdueTasks),
      meta:
        overview.totalOverdueAllTime > overview.overdueTasks
          ? `${overview.totalOverdueAllTime} overdue overall`
          : overview.overdueTasks > 0
            ? 'Past due date'
            : 'None overdue',
      metaTone:
        overview.overdueTasks > 0 || overview.totalOverdueAllTime > 0
          ? 'text-[var(--ff-danger)]'
          : 'text-[var(--ff-success)]',
      icon: AlertCircle,
      progress: null,
    },
    {
      id: 'completion-rate',
      label: 'Completion Rate',
      value:
        overview.completionRate !== null ? `${overview.completionRate}%` : '—',
      meta: completionDeltaText || (overview.totalTasks === 0 ? 'Needs tasks' : 'Of period tasks'),
      metaTone:
        overview.completionRate === null
          ? 'text-[var(--ff-text-muted)]'
          : 'text-[var(--ff-accent-secondary-text)]',
      icon: TrendingUp,
      progress: overview.completionRate,
      progressColor: 'bg-[var(--ff-accent-primary)]',
    },
    {
      id: 'ontime-rate',
      label: 'On-Time Rate',
      value:
        overview.onTimeCompletionRate !== null
          ? `${overview.onTimeCompletionRate}%`
          : '—',
      meta:
        overview.onTimeEligibleCount > 0
          ? `${overview.onTimeEligibleCount} dated completion${
              overview.onTimeEligibleCount === 1 ? '' : 's'
            }`
          : 'Needs dated completions',
      metaTone:
        overview.onTimeCompletionRate === null
          ? 'text-[var(--ff-text-muted)]'
          : overview.onTimeCompletionRate >= 80
            ? 'text-[var(--ff-success)]'
            : 'text-[var(--ff-warning)]',
      icon: CalendarCheck2,
      progress: overview.onTimeCompletionRate,
      progressColor:
        overview.onTimeCompletionRate !== null &&
        overview.onTimeCompletionRate >= 80
          ? 'bg-[var(--ff-success)]'
          : 'bg-[var(--ff-warning)]',
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <Card
            key={card.id}
            hover
            className="flex flex-col justify-between p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[var(--ff-text-secondary)]">
                {card.label}
              </span>
              <Icon
                className="h-4 w-4 shrink-0 text-[var(--ff-text-muted)]"
                aria-hidden="true"
              />
            </div>

            <div className="mt-3">
              <p className="text-2xl font-bold tracking-tight tabular-nums text-[var(--ff-text-primary)]">
                {card.value}
              </p>

              <div className="mt-2 space-y-1.5">
                {card.progress !== null && card.progress !== undefined && (
                  <ProgressBar
                    value={card.progress}
                    heightClass="h-1.5"
                    colorClass={card.progressColor}
                    label={card.label}
                  />
                )}
                <p className={`text-[11px] font-medium ${card.metaTone}`}>
                  {card.meta}
                </p>
              </div>
            </div>
          </Card>
        )
      })}
    </div>
  )
}
