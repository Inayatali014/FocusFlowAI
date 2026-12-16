import { useState } from 'react'
import { AiRecommendations } from '../../components/dashboard/AiRecommendations'
import { NextTaskCard } from '../../components/dashboard/NextTaskCard'
import { StatsGrid } from '../../components/dashboard/StatsGrid'
import { TodaysSchedule } from '../../components/dashboard/TodaysSchedule'
import { UpcomingDeadlines } from '../../components/dashboard/UpcomingDeadlines'
import { WeeklyProductivityChart } from '../../components/dashboard/WeeklyProductivityChart'
import { WelcomeBanner } from '../../components/dashboard/WelcomeBanner'

export function OverviewPage() {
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
      {/* A. Welcome Section */}
      <WelcomeBanner onFocusNextTask={handleFocusNextTask} />

      {/* B. Productivity Statistic Cards */}
      <StatsGrid />

      {/* C. Weekly Productivity Chart & D. Today's Schedule */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <WeeklyProductivityChart />
        </div>
        <div className="lg:col-span-5">
          <TodaysSchedule />
        </div>
      </div>

      {/* G. What Should I Do Now?, F. AI Recommendations & E. Upcoming Deadlines */}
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
