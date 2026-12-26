import { AlertCircle, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { AiRecommendations } from '../../components/dashboard/AiRecommendations'
import { NextTaskCard } from '../../components/dashboard/NextTaskCard'
import { StatsGrid } from '../../components/dashboard/StatsGrid'
import { TodaysSchedule } from '../../components/dashboard/TodaysSchedule'
import { UpcomingDeadlines } from '../../components/dashboard/UpcomingDeadlines'
import { WeeklyProductivityChart } from '../../components/dashboard/WeeklyProductivityChart'
import { WelcomeBanner } from '../../components/dashboard/WelcomeBanner'
import { useFocusFlow } from '../../context/focusFlowStore'

export function OverviewPage() {
  const { dashboardError, refreshDashboard } = useFocusFlow()
  const [highlightNextTask, setHighlightNextTask] = useState(false)

  function handleFocusNextTask() {
    const el = document.getElementById('what-should-i-do-now')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
    setHighlightNextTask(true)
    setTimeout(() => setHighlightNextTask(false), 1800)
  }

  return (
    <div className="space-y-5">
      {dashboardError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--ff-danger-border)] bg-[var(--ff-danger-soft)] px-4 py-3 text-xs text-[var(--ff-danger)]"
        >
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {dashboardError}
          </span>
          <button
            type="button"
            onClick={refreshDashboard}
            className="ff-btn-secondary px-3 py-1.5 text-xs"
          >
            <RefreshCw className="h-3 w-3" />
            Retry
          </button>
        </div>
      )}

      <WelcomeBanner onFocusNextTask={handleFocusNextTask} />

      <StatsGrid />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <WeeklyProductivityChart />
        </div>
        <div className="lg:col-span-5">
          <TodaysSchedule />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <NextTaskCard isHighlighted={highlightNextTask} />
          <AiRecommendations />
        </div>
        <div className="lg:col-span-5">
          <UpcomingDeadlines />
        </div>
      </div>
    </div>
  )
}
