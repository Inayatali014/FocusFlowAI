import { Sparkles } from 'lucide-react'
import { useState } from 'react'
import { useFocusFlow } from '../../context/focusFlowStore'
import {
  formatDuration,
  formatHeaderDate,
  getTimeOfDayGreeting,
} from '../../utils/dateUtils'
import { Card } from '../ui/Card'

export function WelcomeBanner({ onFocusNextTask }) {
  const { user, dashboardData } = useFocusFlow()
  const [now] = useState(() => new Date())
  const headerDate = formatHeaderDate(now)
  const greeting = getTimeOfDayGreeting(now)
  const firstName = user.name.split(' ')[0]

  const highPriorityPending = dashboardData?.taskStats?.highPriorityPending ?? 0
  const capacity = dashboardData?.capacity
  const remainingMin = capacity?.todayRemainingMinutes ?? 0
  const isOverloaded = capacity?.todayRiskLevel === 'Overloaded'

  return (
    <Card className="ff-welcome-gradient p-5 sm:p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold tracking-wider text-[var(--ff-accent-secondary-text)] uppercase">
            <span>{headerDate}</span>
            <span aria-hidden="true" className="text-[var(--ff-text-muted)]">
              ·
            </span>
            <span>Peak Focus: {user.peakWindow}</span>
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-[var(--ff-text-primary)] sm:text-[26px]">
            {greeting}, {firstName}
          </h2>

          <p className="text-sm text-[var(--ff-text-secondary)]">
            {!dashboardData
              ? 'Loading your daily summary...'
              : highPriorityPending > 0
                ? `${highPriorityPending} high/urgent ${
                    highPriorityPending === 1 ? 'task is' : 'tasks are'
                  } currently active.`
                : dashboardData.taskStats.activeTasks > 0
                  ? `${dashboardData.taskStats.activeTasks} active ${
                      dashboardData.taskStats.activeTasks === 1 ? 'task' : 'tasks'
                    } in your queue.`
                  : 'Your workspace is clear. Add a task to start planning.'}
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:shrink-0 lg:justify-end lg:gap-5">
          <div className="ff-subsurface flex items-center justify-between gap-4 rounded-xl px-4 py-3 sm:justify-start">
            <div>
              <p className="text-[11px] font-medium text-[var(--ff-text-secondary)]">
                {isOverloaded ? 'Over Capacity Today' : 'Remaining Today'}
              </p>
              <p
                className={`mt-0.5 text-xl font-bold tracking-tight tabular-nums ${
                  isOverloaded
                    ? 'text-[var(--ff-danger)]'
                    : 'text-[var(--ff-text-primary)]'
                }`}
              >
                {dashboardData
                  ? isOverloaded
                    ? `-${formatDuration(Math.abs(remainingMin))}`
                    : formatDuration(remainingMin)
                  : '—'}
              </p>
            </div>
            <span
              className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                isOverloaded
                  ? 'bg-[var(--ff-danger-soft)] text-[var(--ff-danger)]'
                  : capacity?.todayRiskLevel === 'High Workload'
                    ? 'bg-[var(--ff-warning-soft)] text-[var(--ff-warning)]'
                    : 'bg-[var(--ff-accent-primary-soft)] text-[var(--ff-accent-primary-text)]'
              }`}
            >
              {dashboardData ? capacity?.todayRiskLevel || 'Balanced' : 'Loading'}
            </span>
          </div>

          <button
            type="button"
            onClick={onFocusNextTask}
            className="ff-btn-primary px-4 py-3 text-xs sm:px-5"
          >
            <Sparkles className="h-4 w-4" />
            <span>What Should I Do Now?</span>
          </button>
        </div>
      </div>
    </Card>
  )
}
