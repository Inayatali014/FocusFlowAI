import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatDuration } from '../../utils/dateUtils'
import { EmptyState } from '../common/EmptyState'
import { PriorityBadge } from '../common/PriorityBadge'
import { Card } from '../ui/Card'
import { WorkloadRiskBadge } from './WorkloadOverviewGrid'

export function WorkloadRiskSection({ atRiskTasks, recommendations, forecast }) {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* At-Risk Tasks */}
      <Card className="p-5 sm:p-6 lg:col-span-7">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-[var(--ff-text-primary)]">
              Deadline &amp; Workload Risks
            </h3>
            <p className="text-[11px] text-[var(--ff-text-secondary)]">
              Tasks overdue, approaching deadlines, or placed on overloaded days
            </p>
          </div>
          <Link
            to="/tasks"
            className="text-xs font-semibold text-[var(--ff-accent-secondary-text)] hover:underline"
          >
            Open tasks
          </Link>
        </div>

        {atRiskTasks.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            title="No deadline risks detected"
            description="Your active tasks fit within upcoming deadlines and working hours."
          />
        ) : (
          <div className="space-y-2.5">
            {atRiskTasks.map((task) => (
              <div
                key={task.id}
                className="ff-subsurface rounded-xl p-3.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-semibold text-[var(--ff-text-primary)]">
                        {task.title}
                      </span>
                      <PriorityBadge priority={task.priority} />
                    </div>
                    <p className="mt-1 text-[11px] text-[var(--ff-text-secondary)]">
                      {formatDuration(task.estimatedMinutes)}
                      {task.dueDate ? ` · Due ${task.dueDate}` : ''}
                      {task.scheduledDate
                        ? ` · Scheduled ${task.scheduledDate}`
                        : ' · Unscheduled'}
                    </p>
                  </div>
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                      task.riskLevel === 'Critical'
                        ? 'border-[var(--ff-danger-border)] bg-[var(--ff-danger-soft)] text-[var(--ff-danger)]'
                        : 'border-[var(--ff-warning-border)] bg-[var(--ff-warning-soft)] text-[var(--ff-warning)]'
                    }`}
                  >
                    {task.riskLevel}
                  </span>
                </div>
                <ul className="mt-2 space-y-0.5 text-[11px] text-[var(--ff-text-secondary)]">
                  {task.reasons.map((reason) => (
                    <li key={reason} className="flex items-start gap-1.5">
                      <AlertTriangle
                        className="mt-0.5 h-3 w-3 shrink-0 text-[var(--ff-warning)]"
                        aria-hidden="true"
                      />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Forecast & Actionable Rebalance Suggestions */}
      <Card className="flex flex-col justify-between p-5 sm:p-6 lg:col-span-5">
        <div>
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-[var(--ff-text-primary)]">
                Next Week Forecast
              </h3>
              <p className="text-[11px] text-[var(--ff-text-secondary)]">
                {formatDuration(forecast.totalEstimatedWorkloadMinutes)} of{' '}
                {formatDuration(forecast.availableCapacityMinutes)} capacity
              </p>
            </div>
            <WorkloadRiskBadge level={forecast.riskLevel} />
          </div>

          <div className="mb-5 grid grid-cols-7 gap-1.5">
            {forecast.days.map((day) => (
              <div
                key={day.date}
                title={`${day.label}: ${formatDuration(day.estimatedWorkloadMinutes)} / ${formatDuration(day.availableCapacityMinutes)} (${day.riskLevel})`}
                className={`rounded-lg border p-2 text-center ${
                  !day.isWorkingDay
                    ? 'border-[var(--ff-border-soft)] bg-[var(--ff-bg-secondary)]/40 opacity-70'
                    : day.riskLevel === 'Overloaded'
                      ? 'border-[var(--ff-danger-border)] bg-[var(--ff-danger-soft)]'
                      : day.riskLevel === 'High Workload'
                        ? 'border-[var(--ff-warning-border)] bg-[var(--ff-warning-soft)]'
                        : 'border-[var(--ff-border-soft)] bg-[var(--ff-bg-secondary)]/80'
                }`}
              >
                <p className="text-[10px] font-medium text-[var(--ff-text-secondary)]">
                  {day.weekday.slice(0, 2)}
                </p>
                <p className="mt-0.5 text-xs font-bold tabular-nums text-[var(--ff-text-primary)]">
                  {day.utilizationPercent}%
                </p>
              </div>
            ))}
          </div>

          <div className="border-t border-[var(--ff-border-soft)] pt-4">
            <h4 className="mb-2.5 text-xs font-semibold tracking-wider text-[var(--ff-text-secondary)] uppercase">
              Practical Adjustments
            </h4>
            {recommendations.length === 0 ? (
              <p className="text-xs text-[var(--ff-text-secondary)]">
                No urgent rebalancing needed right now.
              </p>
            ) : (
              <div className="space-y-2.5">
                {recommendations.map((rec) => (
                  <div key={rec.id} className="ff-subsurface rounded-xl p-3">
                    <p className="text-xs font-semibold text-[var(--ff-text-primary)]">
                      {rec.title}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-[var(--ff-text-secondary)]">
                      {rec.description}
                    </p>
                    <Link
                      to={rec.actionPath}
                      className="mt-2 inline-block text-[11px] font-semibold text-[var(--ff-accent-secondary-text)] hover:underline"
                    >
                      {rec.actionLabel} →
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}
