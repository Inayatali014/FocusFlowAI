import { CalendarX2, Check, Loader2 } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useFocusFlow } from '../../context/focusFlowStore'
import { formatDuration } from '../../utils/dateUtils'
import { EmptyState } from '../common/EmptyState'
import { PriorityBadge } from '../common/PriorityBadge'
import { StatusBadge } from '../common/StatusBadge'
import { Card } from '../ui/Card'

export function TodaysSchedule() {
  const { schedule, dashboardLoading, searchQuery, changeTaskStatus } =
    useFocusFlow()

  const filteredSchedule = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return schedule
    return schedule.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.blockType || '').toLowerCase().includes(q)
    )
  }, [schedule, searchQuery])

  return (
    <Card className="flex h-full flex-col p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-[var(--ff-text-primary)]">
          Today&apos;s Schedule
        </h3>
        <Link
          to="/planner"
          className="text-xs font-semibold text-[var(--ff-accent-secondary-text)] transition hover:underline"
        >
          Open planner
        </Link>
      </div>

      {dashboardLoading && schedule.length === 0 ? (
        <div className="flex flex-1 items-center justify-center gap-2 py-10 text-xs text-[var(--ff-text-secondary)]">
          <Loader2 className="h-4 w-4 animate-spin text-[var(--ff-accent-primary)]" />
          <span>Loading schedule...</span>
        </div>
      ) : filteredSchedule.length === 0 ? (
        <div className="flex flex-1 items-center justify-center">
          <EmptyState
            icon={CalendarX2}
            title={
              searchQuery ? 'No matching blocks' : 'Nothing scheduled today'
            }
            description={
              searchQuery
                ? 'Try a different search filter.'
                : 'Schedule tasks or time blocks in Smart Planner to see them here.'
            }
          />
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredSchedule.map((item) => {
            const isTask = item.itemType === 'task'
            const isDone = item.status === 'Completed'
            const isActive = item.status === 'Active'

            const cardHighlight = isActive
              ? 'border-[var(--ff-accent-primary-border)] bg-[var(--ff-accent-primary-soft)]'
              : item.aiSuggested
                ? 'border-[var(--ff-accent-secondary-border)] bg-[var(--ff-accent-secondary-soft)]'
                : 'border-[var(--ff-border-soft)] bg-[var(--ff-bg-secondary)]/70'

            return (
              <div
                key={item.id}
                className={`rounded-xl border p-3.5 transition ${cardHighlight}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    {isTask && item.taskId && (
                      <button
                        type="button"
                        onClick={() =>
                          changeTaskStatus(
                            item.taskId,
                            isDone ? 'To Do' : 'Completed'
                          )
                        }
                        aria-label={`Mark ${item.title} as ${
                          isDone ? 'to do' : 'completed'
                        }`}
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                          isDone
                            ? 'border-[var(--ff-success)] bg-[var(--ff-success-soft)] text-[var(--ff-success)]'
                            : 'border-[var(--ff-border)] bg-[var(--ff-bg-card)] text-transparent hover:border-[var(--ff-accent-primary)]'
                        }`}
                      >
                        <Check className="h-3 w-3" />
                      </button>
                    )}

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="font-mono text-[11px] font-medium text-[var(--ff-text-secondary)]">
                          {item.startTime} – {item.endTime}
                        </span>
                        <span className="text-[11px] text-[var(--ff-text-muted)]">
                          · {formatDuration(item.durationMinutes)}
                        </span>
                      </div>
                      <p
                        className={`mt-0.5 truncate text-sm font-semibold ${
                          isDone
                            ? 'text-[var(--ff-text-secondary)] line-through'
                            : 'text-[var(--ff-text-primary)]'
                        }`}
                      >
                        {item.title}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span className="text-[11px] text-[var(--ff-text-secondary)]">
                          {isTask ? 'Scheduled Task' : item.blockType}
                        </span>
                        {isTask && item.task?.priority && (
                          <PriorityBadge priority={item.task.priority} />
                        )}
                      </div>
                    </div>
                  </div>

                  <StatusBadge
                    status={item.aiSuggested && !isDone ? 'AI Block' : item.status}
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </Card>
  )
}
