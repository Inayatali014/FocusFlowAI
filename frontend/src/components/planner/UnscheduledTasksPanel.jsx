import { CalendarPlus, Clock, Loader2, Sparkles } from 'lucide-react'
import { formatDuration, getDueMeta } from '../../utils/dateUtils'
import { PriorityBadge } from '../common/PriorityBadge'
import { Card } from '../ui/Card'

export function UnscheduledTasksPanel({
  tasks = [],
  onScheduleManual,
  onSuggestSlot,
  aiAvailable,
  suggestingTaskId,
}) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-[var(--ff-text-primary)]">
          Unscheduled Tasks
        </h3>
        <span className="rounded-md bg-[var(--ff-bg-secondary)] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[var(--ff-text-secondary)]">
          {tasks.length}
        </span>
      </div>

      {tasks.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[var(--ff-border)] px-3 py-6 text-center text-xs text-[var(--ff-text-muted)]">
          All active tasks are scheduled.
        </p>
      ) : (
        <div className="max-h-[340px] space-y-2.5 overflow-y-auto pr-0.5">
          {tasks.map((task) => {
            const dueMeta = getDueMeta(task.dueDate, false)
            const isSuggesting = suggestingTaskId === task.id
            const dueTone =
              dueMeta.key === 'overdue'
                ? 'text-[var(--ff-danger)] font-semibold'
                : dueMeta.key === 'today'
                  ? 'text-[var(--ff-warning)] font-semibold'
                  : 'text-[var(--ff-text-secondary)]'

            return (
              <div
                key={task.id}
                className="ff-subsurface rounded-xl p-3 transition hover:border-[var(--ff-accent-primary-border)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="min-w-0 flex-1 text-xs font-semibold text-[var(--ff-text-primary)]">
                    {task.title}
                  </p>
                  <PriorityBadge priority={task.priority} />
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px]">
                  <span className={dueTone}>{dueMeta.label}</span>
                  <span aria-hidden="true" className="text-[var(--ff-text-muted)]">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 text-[var(--ff-text-secondary)]">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {formatDuration(task.estimatedMinutes)}
                  </span>
                </div>

                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onScheduleManual(task)}
                    className="ff-btn-secondary flex-1 px-2.5 py-1.5 text-[11px]"
                  >
                    <CalendarPlus className="h-3 w-3" />
                    Schedule
                  </button>
                  <button
                    type="button"
                    onClick={() => onSuggestSlot(task)}
                    disabled={!aiAvailable || isSuggesting}
                    title={
                      aiAvailable
                        ? 'Suggest best time slot with Gemini AI'
                        : 'Configure GEMINI_API_KEY to enable AI suggestions'
                    }
                    className="inline-flex items-center gap-1 rounded-xl border border-[var(--ff-accent-secondary-border)] bg-[var(--ff-accent-secondary-soft)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--ff-accent-secondary-text)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isSuggesting ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Sparkles className="h-3 w-3" />
                    )}
                    AI Slot
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </Card>
  )
}
