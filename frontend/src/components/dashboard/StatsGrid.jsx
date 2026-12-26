import {
  AlertCircle,
  BarChart3,
  CalendarCheck2,
  CheckCircle2,
  ListTodo,
} from 'lucide-react'
import { useFocusFlow } from '../../context/focusFlowStore'
import { formatDuration } from '../../utils/dateUtils'
import { Card } from '../ui/Card'
import { ProgressBar } from '../ui/ProgressBar'

export function StatsGrid() {
  const { dashboardData } = useFocusFlow()
  const stats = dashboardData?.taskStats
  const capacity = dashboardData?.capacity

  const statCards = [
    {
      id: 'active-tasks',
      label: 'Active Tasks',
      value: stats ? String(stats.activeTasks) : '—',
      meta: stats
        ? `${stats.totalTasks} total · ${stats.inProgressTasks} in progress`
        : 'Loading...',
      metaTone: 'text-[var(--ff-text-secondary)]',
      icon: ListTodo,
      progress: stats?.completionRate ?? null,
      progressColor: 'bg-[var(--ff-accent-primary)]',
    },
    {
      id: 'completed-tasks',
      label: 'Completed Tasks',
      value: stats ? String(stats.completedTasks) : '—',
      meta: stats
        ? stats.completionRate !== null
          ? `${stats.completionRate}% weekly completion`
          : 'No tasks this week yet'
        : 'Loading...',
      metaTone: 'text-[var(--ff-success)]',
      icon: CheckCircle2,
      progress: null,
    },
    {
      id: 'overdue-tasks',
      label: 'Overdue Tasks',
      value: stats ? String(stats.overdueTasks) : '—',
      meta: stats
        ? stats.overdueTasks > 0
          ? `${stats.highPriorityPending} high / urgent active`
          : `${stats.dueTodayTasks} due today`
        : 'Loading...',
      metaTone:
        stats?.overdueTasks > 0
          ? 'text-[var(--ff-danger)]'
          : 'text-[var(--ff-text-secondary)]',
      icon: AlertCircle,
      progress: null,
    },
    {
      id: 'ontime-rate',
      label: 'On-Time Rate',
      value:
        stats?.onTimeCompletionRate !== null &&
        stats?.onTimeCompletionRate !== undefined
          ? `${stats.onTimeCompletionRate}%`
          : '—',
      meta: stats
        ? stats.onTimeCompletionRate !== null
          ? 'Dated tasks this week'
          : 'Needs dated completions'
        : 'Loading...',
      metaTone:
        stats?.onTimeCompletionRate === null
          ? 'text-[var(--ff-text-muted)]'
          : 'text-[var(--ff-accent-secondary-text)]',
      icon: CalendarCheck2,
      progress: stats?.onTimeCompletionRate ?? null,
      progressColor: 'bg-[var(--ff-accent-secondary)]',
    },
    {
      id: 'week-workload',
      label: 'Week Workload',
      value: capacity ? `${capacity.weekUtilizationPercent}%` : '—',
      meta: capacity
        ? `${formatDuration(capacity.weekWorkloadMinutes)} of ${formatDuration(capacity.weekAvailableMinutes)}`
        : 'Loading...',
      metaTone:
        capacity?.weekRiskLevel === 'Overloaded'
          ? 'text-[var(--ff-danger)]'
          : capacity?.weekRiskLevel === 'High Workload'
            ? 'text-[var(--ff-warning)]'
            : 'text-[var(--ff-success)]',
      icon: BarChart3,
      progress: capacity
        ? Math.min(100, capacity.weekUtilizationPercent)
        : null,
      progressColor:
        capacity?.weekRiskLevel === 'Overloaded'
          ? 'bg-[var(--ff-danger)]'
          : capacity?.weekRiskLevel === 'High Workload'
            ? 'bg-[var(--ff-warning)]'
            : 'bg-[var(--ff-success)]',
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {statCards.map((stat) => {
        const Icon = stat.icon
        return (
          <Card
            key={stat.id}
            hover
            className="flex flex-col justify-between p-4 sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[var(--ff-text-secondary)]">
                {stat.label}
              </span>
              <Icon
                className="h-4 w-4 shrink-0 text-[var(--ff-text-muted)]"
                aria-hidden="true"
              />
            </div>

            <div className="mt-3">
              <div className="text-2xl font-bold tracking-tight tabular-nums text-[var(--ff-text-primary)] sm:text-[26px]">
                {stat.value}
              </div>

              <div className="mt-2.5 space-y-2">
                {stat.progress !== null && (
                  <ProgressBar
                    value={stat.progress}
                    colorClass={stat.progressColor}
                    label={stat.label}
                  />
                )}
                <p className={`text-[11px] font-medium ${stat.metaTone}`}>
                  {stat.meta}
                </p>
              </div>
            </div>
          </Card>
        )
      })}
    </div>
  )
}
