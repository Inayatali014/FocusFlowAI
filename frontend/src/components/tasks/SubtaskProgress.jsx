import { CheckSquare } from 'lucide-react'
import { ProgressBar } from '../ui/ProgressBar'

export function SubtaskProgress({ subtasks = [], compact = false }) {
  const total = subtasks.length
  if (total === 0) return null

  const completed = subtasks.filter((item) => item.completed).length
  const percent = Math.round((completed / total) * 100)

  if (compact) {
    return (
      <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--ff-text-secondary)]">
        <CheckSquare className="h-3 w-3 text-[var(--ff-text-muted)]" />
        <span className="tabular-nums">
          {completed}/{total}
        </span>
      </div>
    )
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[11px] font-medium text-[var(--ff-text-secondary)]">
        <span>Subtasks</span>
        <span className="tabular-nums">
          {completed} of {total} completed ({percent}%)
        </span>
      </div>
      <ProgressBar
        value={percent}
        heightClass="h-1.5"
        colorClass={
          percent === 100
            ? 'bg-[var(--ff-success)]'
            : 'bg-[var(--ff-accent-primary)]'
        }
        label="Subtask completion progress"
      />
    </div>
  )
}
