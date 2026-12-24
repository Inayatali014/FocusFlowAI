import {
  AlertCircle,
  CheckCircle2,
  ListTodo,
  Timer,
  TrendingUp,
} from 'lucide-react'
import { useFocusFlow } from '../../context/focusFlowStore'
import { formatDuration } from '../../utils/dateUtils'
import { Card } from '../ui/Card'
import { ProgressBar } from '../ui/ProgressBar'

export function StatsGrid() {
  const { metrics, user } = useFocusFlow()

  const statCards = [
    {
      id: 'active-tasks',
      label: 'Active Tasks',
      value: String(metrics.activeTasks),
      meta: `${metrics.totalTasks} total · ${metrics.inProgressTasks} in progress`,
      metaTone: 'text-[var(--ff-text-secondary)]',
      icon: ListTodo,
      progress: metrics.completionRate,
      progressColor: 'bg-[var(--ff-accent-primary)]',
    },
    {
      id: 'completed-tasks',
      label: 'Completed Tasks',
      value: String(metrics.completedTasks),
      meta: `${metrics.completionRate}% completion rate`,
      metaTone: 'text-[var(--ff-success)]',
      icon: CheckCircle2,
      progress: null,
    },
    {
      id: 'overdue-tasks',
      label: 'Overdue Tasks',
      value: String(metrics.overdueTasks),
      meta:
        metrics.overdueTasks > 0
          ? `${metrics.highPriorityPending} high / urgent active`
          : `${metrics.dueTodayTasks} due today`,
      metaTone:
        metrics.overdueTasks > 0
          ? 'text-[var(--ff-danger)]'
          : 'text-[var(--ff-text-secondary)]',
      icon: AlertCircle,
      progress: null,
    },
    {
      id: 'focus-hours',
      label: 'Focus Hours',
      value: formatDuration(metrics.focusMinutesToday),
      meta: `${metrics.focusProgressPercent}% of ${user.dailyFocusGoalHours}h goal`,
      metaTone: 'text-[var(--ff-accent-secondary-text)]',
      icon: Timer,
      progress: metrics.focusProgressPercent,
      progressColor: 'bg-[var(--ff-accent-secondary)]',
    },
    {
      id: 'productivity-score',
      label: 'Productivity Score',
      value: `${metrics.productivityScore}%`,
      meta: `${metrics.scoreDelta} · 30d baseline`,
      metaTone: 'text-[var(--ff-success)]',
      icon: TrendingUp,
      progress: metrics.productivityScore,
      progressColor: 'bg-[var(--ff-success)]',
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
