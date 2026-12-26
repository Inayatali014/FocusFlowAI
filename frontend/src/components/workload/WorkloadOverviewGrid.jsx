import {
  AlertCircle,
  AlertTriangle,
  Clock,
  Gauge,
  Scale,
  Timer,
} from 'lucide-react'
import { formatDuration } from '../../utils/dateUtils'
import { Card } from '../ui/Card'
import { ProgressBar } from '../ui/ProgressBar'

const RISK_BADGE_STYLES = {
  Balanced:
    'border-[var(--ff-success-border)] bg-[var(--ff-success-soft)] text-[var(--ff-success)]',
  'High Workload':
    'border-[var(--ff-warning-border)] bg-[var(--ff-warning-soft)] text-[var(--ff-warning)]',
  Overloaded:
    'border-[var(--ff-danger-border)] bg-[var(--ff-danger-soft)] text-[var(--ff-danger)]',
}

export function WorkloadRiskBadge({ level = 'Balanced' }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
        RISK_BADGE_STYLES[level] || RISK_BADGE_STYLES.Balanced
      }`}
    >
      {level}
    </span>
  )
}

export function WorkloadOverviewGrid({ summary }) {
  const isOverloaded = summary.remainingCapacityMinutes < 0

  const cards = [
    {
      id: 'workload',
      label: 'Estimated Workload',
      value: formatDuration(summary.totalEstimatedWorkloadMinutes),
      meta: `${summary.activeTasksCount} active tasks`,
      metaTone: 'text-[var(--ff-text-secondary)]',
      icon: Timer,
      progress: null,
    },
    {
      id: 'capacity',
      label: 'Available Capacity',
      value: formatDuration(summary.availableCapacityMinutes),
      meta: 'After fixed time blocks',
      metaTone: 'text-[var(--ff-text-secondary)]',
      icon: Scale,
      progress: null,
    },
    {
      id: 'remaining',
      label: isOverloaded ? 'Over Capacity' : 'Remaining Capacity',
      value: isOverloaded
        ? `-${formatDuration(Math.abs(summary.remainingCapacityMinutes))}`
        : formatDuration(summary.remainingCapacityMinutes),
      meta: summary.riskLevel,
      metaTone:
        summary.riskLevel === 'Overloaded'
          ? 'text-[var(--ff-danger)]'
          : summary.riskLevel === 'High Workload'
            ? 'text-[var(--ff-warning)]'
            : 'text-[var(--ff-success)]',
      icon: Clock,
      progress: null,
    },
    {
      id: 'utilization',
      label: 'Utilization',
      value: `${summary.utilizationPercent}%`,
      meta:
        summary.overloadedDaysCount > 0
          ? `${summary.overloadedDaysCount} overloaded day${summary.overloadedDaysCount === 1 ? '' : 's'}`
          : 'This week',
      metaTone:
        summary.utilizationPercent > 100
          ? 'text-[var(--ff-danger)]'
          : summary.utilizationPercent > 80
            ? 'text-[var(--ff-warning)]'
            : 'text-[var(--ff-success)]',
      icon: Gauge,
      progress: Math.min(100, summary.utilizationPercent),
      progressColor:
        summary.utilizationPercent > 100
          ? 'bg-[var(--ff-danger)]'
          : summary.utilizationPercent > 80
            ? 'bg-[var(--ff-warning)]'
            : 'bg-[var(--ff-success)]',
    },
    {
      id: 'attention',
      label: 'Needs Attention',
      value: String(summary.tasksRequiringAttention),
      meta: `${summary.overdueTasksCount} overdue · ${summary.approachingDeadlineCount} due soon`,
      metaTone:
        summary.overdueTasksCount > 0
          ? 'text-[var(--ff-danger)]'
          : summary.approachingDeadlineCount > 0
            ? 'text-[var(--ff-warning)]'
            : 'text-[var(--ff-text-secondary)]',
      icon: summary.overdueTasksCount > 0 ? AlertCircle : AlertTriangle,
      progress: null,
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <Card
            key={card.id}
            hover
            className="flex flex-col justify-between p-4 sm:p-5"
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
                {card.progress !== null && (
                  <ProgressBar
                    value={card.progress}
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
