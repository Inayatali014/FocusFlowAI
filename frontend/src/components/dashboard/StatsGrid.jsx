import {
  CheckCircle2,
  Clock3,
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
      id: 'total-tasks',
      label: 'TOTAL TASKS',
      value: String(metrics.totalTasks),
      badge: `${metrics.completionRate}% done`,
      badgeTone: 'text-[#B8A8FF]',
      caption: 'Active across today & this week',
      icon: ListTodo,
      iconTone: 'border-[#795BFF]/35 bg-[#795BFF]/15 text-[#A794FF]',
      progress: metrics.completionRate,
      progressColor: 'bg-[#795BFF]',
    },
    {
      id: 'completed-tasks',
      label: 'COMPLETED TASKS',
      value: String(metrics.completedTasks),
      badge: '+18% vs last wk',
      badgeTone: 'rounded-md bg-[#27C990]/15 px-2 py-0.5 text-[#27C990]',
      caption: '5 tasks finished ahead of estimate',
      icon: CheckCircle2,
      iconTone: 'border-[#27C990]/35 bg-[#27C990]/15 text-[#27C990]',
      progress: metrics.completionRate,
      progressColor: 'bg-[#27C990]',
    },
    {
      id: 'pending-tasks',
      label: 'PENDING TASKS',
      value: String(metrics.pendingTasks),
      badge: `${metrics.highPriorityPending} High`,
      badgeTone: 'rounded-md bg-[#F5A442]/15 px-2 py-0.5 text-[#F5A442]',
      caption: 'Remaining in active sprint queue',
      icon: Clock3,
      iconTone: 'border-[#F5A442]/35 bg-[#F5A442]/15 text-[#F5A442]',
      progress:
        metrics.totalTasks > 0
          ? Math.round((metrics.pendingTasks / metrics.totalTasks) * 100)
          : 0,
      progressColor: 'bg-[#F5A442]',
    },
    {
      id: 'focus-hours',
      label: 'FOCUS HOURS',
      value: formatDuration(metrics.focusMinutesToday),
      badge: `Goal: ${user.dailyFocusGoalHours}h`,
      badgeTone: 'rounded-md border border-[#303750] bg-[#191E32] px-2 py-0.5 text-[#9BA4BE]',
      caption: `${metrics.focusProgressPercent}% of daily deep-work goal`,
      icon: Timer,
      iconTone: 'border-[#37B9E9]/35 bg-[#37B9E9]/15 text-[#37B9E9]',
      progress: metrics.focusProgressPercent,
      progressColor: 'bg-[#37B9E9]',
    },
    {
      id: 'productivity-score',
      label: 'PRODUCTIVITY SCORE',
      value: `${metrics.productivityScore}%`,
      badge: metrics.scoreDelta,
      badgeTone: 'rounded-md bg-[#27C990]/15 px-2 py-0.5 text-[#27C990]',
      caption: 'Top 10% consistency (30-day baseline)',
      icon: TrendingUp,
      iconTone: 'border-[#27C990]/35 bg-[#27C990]/15 text-[#27C990]',
      progress: metrics.productivityScore,
      progressColor: 'bg-gradient-to-r from-[#795BFF] to-[#27C990]',
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {statCards.map((stat) => {
        const Icon = stat.icon
        return (
          <Card key={stat.id} hover className="flex flex-col justify-between p-4 sm:p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold tracking-wider text-[#9BA4BE] uppercase">
                  {stat.label}
                </span>
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${stat.iconTone}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </div>
              </div>

              <div className="mt-3.5 flex items-baseline justify-between gap-2">
                <span className="text-2xl font-bold tracking-tight text-[#F5F6FC] sm:text-[26px]">
                  {stat.value}
                </span>
                <span className={`text-[11px] font-semibold ${stat.badgeTone}`}>
                  {stat.badge}
                </span>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <ProgressBar
                value={stat.progress}
                colorClass={stat.progressColor}
                label={stat.label}
              />
              <p className="text-[11px] leading-snug text-[#9BA4BE]">
                {stat.caption}
              </p>
            </div>
          </Card>
        )
      })}
    </div>
  )
}
