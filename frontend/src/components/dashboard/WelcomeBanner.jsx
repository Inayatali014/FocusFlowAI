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
  const { user, metrics } = useFocusFlow()
  const [now] = useState(() => new Date())
  const headerDate = formatHeaderDate(now)
  const greeting = getTimeOfDayGreeting(now)
  const firstName = user.name.split(' ')[0]

  return (
    <Card className="ff-welcome-gradient p-5 sm:p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
        {/* Left: Eyebrow, Greeting, Supporting Context */}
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
            {metrics.highPriorityPending > 0
              ? `${metrics.highPriorityPending} high-priority ${
                  metrics.highPriorityPending === 1 ? 'task is' : 'tasks are'
                } aligned with your morning focus window.`
              : 'All high-priority tasks are cleared for today.'}
          </p>
        </div>

        {/* Right: Separated Key Metric + Primary Action */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:shrink-0 lg:justify-end lg:gap-5">
          <div className="ff-subsurface flex items-center justify-between gap-4 rounded-xl px-4 py-3 sm:justify-start">
            <div>
              <p className="text-[11px] font-medium text-[var(--ff-text-secondary)]">
                Deep Work Capacity
              </p>
              <p className="mt-0.5 text-xl font-bold tracking-tight tabular-nums text-[var(--ff-text-primary)]">
                {formatDuration(metrics.remainingCapacityMinutes)}
              </p>
            </div>
            <span className="rounded-md bg-[var(--ff-accent-primary-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ff-accent-primary-text)]">
              Available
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
