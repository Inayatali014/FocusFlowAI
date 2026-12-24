import { Calendar, Check, Clock, Plus } from 'lucide-react'
import { TASK_STATUSES } from '../../data/taskConfig'
import { formatDuration, getDueMeta } from '../../utils/dateUtils'
import { CategoryBadge } from '../common/CategoryBadge'
import { PriorityBadge } from '../common/PriorityBadge'
import { SubtaskProgress } from './SubtaskProgress'

const COLUMN_ACCENT = {
  'To Do': 'bg-[var(--ff-text-muted)]',
  'In Progress': 'bg-[var(--ff-accent-secondary)]',
  Completed: 'bg-[var(--ff-success)]',
}

export function TaskKanbanView({
  tasks,
  onToggleComplete,
  onStatusChange,
  onOpenDetail,
  onQuickCreateInStatus,
  busyTaskId,
}) {
  return (
    <div className="overflow-x-auto pb-2">
      <div className="grid min-w-[780px] grid-cols-3 gap-4 lg:min-w-0">
        {TASK_STATUSES.map((columnStatus) => {
          const columnTasks = tasks.filter(
            (task) => task.status === columnStatus
          )

          return (
            <section
              key={columnStatus}
              aria-label={`${columnStatus} tasks`}
              className="flex min-h-[340px] flex-col rounded-2xl border border-[var(--ff-border-soft)] bg-[var(--ff-bg-secondary)]/55 p-3"
            >
              <div className="mb-3 flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2 w-2 rounded-full ${COLUMN_ACCENT[columnStatus]}`}
                    aria-hidden="true"
                  />
                  <h3 className="text-xs font-semibold tracking-wide text-[var(--ff-text-primary)] uppercase">
                    {columnStatus}
                  </h3>
                  <span className="rounded-md bg-[var(--ff-bg-card)] px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-[var(--ff-text-secondary)]">
                    {columnTasks.length}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onQuickCreateInStatus(columnStatus)}
                  aria-label={`Add task to ${columnStatus}`}
                  className="ff-btn-ghost p-1"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex-1 space-y-2.5">
                {columnTasks.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[var(--ff-border)] px-3 py-8 text-center text-xs text-[var(--ff-text-muted)]">
                    No tasks in {columnStatus}
                  </div>
                ) : (
                  columnTasks.map((task) => {
                    const isCompleted = task.status === 'Completed'
                    const dueMeta = getDueMeta(task.dueDate, isCompleted)
                    const isBusy = busyTaskId === task.id

                    const dueTone =
                      dueMeta.key === 'overdue'
                        ? 'text-[var(--ff-danger)] font-semibold'
                        : dueMeta.key === 'today'
                          ? 'text-[var(--ff-warning)] font-semibold'
                          : 'text-[var(--ff-text-secondary)]'

                    return (
                      <article
                        key={task.id}
                        className={`ff-card ff-card-hover rounded-xl p-3.5 ${
                          isBusy ? 'opacity-60' : ''
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onToggleComplete(task.id)}
                            aria-label={
                              isCompleted
                                ? `Reopen "${task.title}"`
                                : `Complete "${task.title}"`
                            }
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                              isCompleted
                                ? 'border-[var(--ff-success)] bg-[var(--ff-success-soft)] text-[var(--ff-success)]'
                                : 'border-[var(--ff-border)] bg-[var(--ff-bg-input)] text-transparent hover:border-[var(--ff-accent-primary)]'
                            }`}
                          >
                            <Check className="h-2.5 w-2.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => onOpenDetail(task)}
                            className="min-w-0 flex-1 text-left focus:outline-none"
                          >
                            <h4
                              className={`text-sm font-semibold leading-snug ${
                                isCompleted
                                  ? 'text-[var(--ff-text-secondary)] line-through'
                                  : 'text-[var(--ff-text-primary)]'
                              }`}
                            >
                              {task.title}
                            </h4>
                            {task.description && (
                              <p className="mt-1 line-clamp-2 text-xs text-[var(--ff-text-secondary)]">
                                {task.description}
                              </p>
                            )}
                          </button>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-1.5">
                          <PriorityBadge priority={task.priority} />
                          <CategoryBadge category={task.category} />
                        </div>

                        {task.subtasks.length > 0 && (
                          <div className="mt-3">
                            <SubtaskProgress subtasks={task.subtasks} />
                          </div>
                        )}

                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--ff-border-soft)] pt-2.5">
                          <div className="flex flex-wrap items-center gap-2 text-[11px]">
                            <span
                              className={`inline-flex items-center gap-1 ${dueTone}`}
                            >
                              <Calendar className="h-3 w-3" aria-hidden="true" />
                              {dueMeta.label}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[var(--ff-text-secondary)]">
                              <Clock className="h-3 w-3" aria-hidden="true" />
                              {formatDuration(task.estimatedMinutes)}
                            </span>
                          </div>

                          <select
                            aria-label={`Move "${task.title}" status`}
                            value={task.status}
                            disabled={isBusy}
                            onChange={(e) =>
                              onStatusChange(task.id, e.target.value)
                            }
                            className="rounded-lg border border-[var(--ff-border)] bg-[var(--ff-bg-input)] px-2 py-1 text-[10px] font-medium text-[var(--ff-text-secondary)] focus:border-[var(--ff-accent-primary)] focus:outline-none"
                          >
                            {TASK_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </article>
                    )
                  })
                )}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
