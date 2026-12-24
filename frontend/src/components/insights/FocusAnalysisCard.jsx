import { Info, Timer } from 'lucide-react'
import { formatDuration } from '../../utils/dateUtils'
import { Card } from '../ui/Card'

export function FocusAnalysisCard({ data }) {
  return (
    <Card className="flex flex-col justify-between p-5 sm:p-6">
      <div>
        <div className="mb-4 flex items-center gap-2">
          <Timer
            className="h-4 w-4 text-[var(--ff-accent-primary-text)]"
            aria-hidden="true"
          />
          <h3 className="text-base font-semibold text-[var(--ff-text-primary)]">
            Focus &amp; Time Analysis
          </h3>
        </div>

        {!data.hasData ? (
          <div className="rounded-xl border border-dashed border-[var(--ff-border)] bg-[var(--ff-bg-secondary)]/55 p-4 text-xs text-[var(--ff-text-secondary)]">
            <p className="font-semibold text-[var(--ff-text-primary)]">
              No tracked focus sessions yet
            </p>
            <p className="mt-1 leading-relaxed">{data.note}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="ff-subsurface rounded-xl p-3">
              <p className="text-[11px] text-[var(--ff-text-secondary)]">
                Total Tracked
              </p>
              <p className="mt-1 text-lg font-bold tabular-nums text-[var(--ff-text-primary)]">
                {formatDuration(data.totalTrackedMinutes)}
              </p>
            </div>
            <div className="ff-subsurface rounded-xl p-3">
              <p className="text-[11px] text-[var(--ff-text-secondary)]">
                Sessions
              </p>
              <p className="mt-1 text-lg font-bold tabular-nums text-[var(--ff-accent-secondary-text)]">
                {data.sessionCount}
              </p>
            </div>
            <div className="ff-subsurface rounded-xl p-3">
              <p className="text-[11px] text-[var(--ff-text-secondary)]">
                Avg Duration
              </p>
              <p className="mt-1 text-lg font-bold tabular-nums text-[var(--ff-text-primary)]">
                {formatDuration(data.avgSessionMinutes)}
              </p>
            </div>
            <div className="ff-subsurface rounded-xl p-3">
              <p className="text-[11px] text-[var(--ff-text-secondary)]">
                On Completed Tasks
              </p>
              <p className="mt-1 text-lg font-bold tabular-nums text-[var(--ff-success)]">
                {formatDuration(data.completedTasksTimeMinutes)}
              </p>
            </div>
          </div>
        )}
      </div>

      <p className="mt-4 flex items-start gap-1.5 border-t border-[var(--ff-border-soft)] pt-3 text-[11px] text-[var(--ff-text-muted)]">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>
          Task time estimates are intentionally excluded from actual tracked
          focus metrics.
        </span>
      </p>
    </Card>
  )
}
