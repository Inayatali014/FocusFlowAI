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
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-wider text-[#37B9E9] uppercase">
            <span>{headerDate}</span>
            <span aria-hidden="true">·</span>
            <span>Peak Focus Window</span>
          </div>

          <h2 className="text-xl font-bold tracking-tight text-[#F5F6FC] sm:text-2xl">
            {greeting}, {firstName}. You have{' '}
            <span className="whitespace-nowrap">
              {formatDuration(metrics.remainingCapacityMinutes)}
            </span>{' '}
            of deep work capacity today.
          </h2>

          <p className="text-xs text-[#9BA4BE] sm:text-sm">
            {metrics.highPriorityPending > 0
              ? `${metrics.highPriorityPending} high-priority ${
                  metrics.highPriorityPending === 1 ? 'task is' : 'tasks are'
                } aligned with your cognitive peak.`
              : 'All high-priority tasks are cleared. Great momentum today.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onFocusNextTask}
          className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-[#37B9E9]/35 bg-[#12263A]/85 px-4 py-2.5 text-xs font-semibold text-[#F5F6FC] shadow-lg shadow-[#37B9E9]/10 transition hover:border-[#37B9E9]/70 hover:bg-[#17324C] lg:self-center"
        >
          <Sparkles className="h-4 w-4 text-[#37B9E9]" />
          <span>What Should I Do Now?</span>
        </button>
      </div>
    </Card>
  )
}
