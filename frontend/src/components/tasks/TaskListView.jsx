import { Calendar, Check, Clock, Pencil, Trash2 } from 'lucide-react'
import { TASK_STATUSES } from '../../data/taskConfig'
import { formatDuration, getDueMeta } from '../../utils/dateUtils'
import { CategoryBadge } from '../common/CategoryBadge'
import { PriorityBadge } from '../common/PriorityBadge'
import { Card } from '../ui/Card'
import { SubtaskProgress } from './SubtaskProgress'

export function TaskListView({
  tasks,
  onToggleComplete,
  onStatusChange,
  onOpenDetail,
  onEditTask,
  onDeleteRequest,
  busyTaskId,
}) {
  return (
    <Card className="overflow-hidden">
      <div className="divide-y divide-[var(--ff-border-soft)]">
        {tasks.map((task) => {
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
            <div
              key={task.id}
              className={`group flex flex-col gap-3 px-4 py-3.5 transition hover:bg-[var(--ff-bg-secondary)]/55 sm:flex-row sm:items-center sm:justify-between sm:px-5 ${
                isBusy ? 'opacity-60' : ''
              }`}
            >
              {/* Left: Checkbox + Core task info */}
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onToggleComplete(task.id)}
                  aria-label={
                    isCompleted
                      ? `Reopen "${task.title}"`
                      : `Complete "${task.title}"`
                  }
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                    isCompleted
                      ? 'border-[var(--ff-success)] bg-[var(--ff-success-soft)] text-[var(--ff-success)]'
                      : 'border-[var(--ff-border)] bg-[var(--ff-bg-input)] text-transparent hover:border-[var(--ff-accent-primary)]'
                  }`}
                >
                  <Check className="h-3 w-3" />
                </button>

                <button
                  type="button"
                  onClick={() => onOpenDetail(task)}
                  className="min-w-0 flex-1 text-left focus:outline-none"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`truncate text-sm font-semibold ${
                        isCompleted
                          ? 'text-[var(--ff-text-secondary)] line-through'
                          : 'text-[var(--ff-text-primary)] group-hover:text-[var(--ff-accent-primary-text)]'
                      }`}
                    >
                      {task.title}
                    </span>
                    <PriorityBadge priority={task.priority} />
                    <CategoryBadge category={task.category} />
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11px]">
                    <span className={`inline-flex items-center gap-1 ${dueTone}`}>
                      <Calendar className="h-3 w-3" aria-hidden="true" />
                      {dueMeta.label}
                    </span>

                    <span className="inline-flex items-center gap-1 text-[var(--ff-text-secondary)]">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {formatDuration(task.estimatedMinutes)}
                    </span>

                    <SubtaskProgress subtasks={task.subtasks} compact />
                  </div>
                </button>
              </div>

              {/* Right: Status select + Quiet row actions */}
              <div className="flex items-center justify-end gap-2 pl-8 sm:pl-0">
                <select
                  aria-label={`Status for "${task.title}"`}
                  value={task.status}
                  disabled={isBusy}
                  onChange={(e) => onStatusChange(task.id, e.target.value)}
                  className="ff-input w-auto px-2.5 py-1.5 text-[11px] font-medium"
                >
                  {TASK_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => onEditTask(task)}
                  aria-label={`Edit "${task.title}"`}
                  className="ff-btn-ghost p-1.5"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => onDeleteRequest(task)}
                  aria-label={`Delete "${task.title}"`}
                  className="rounded-lg p-1.5 text-[var(--ff-text-muted)] transition hover:bg-[var(--ff-danger-soft)] hover:text-[var(--ff-danger)]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
