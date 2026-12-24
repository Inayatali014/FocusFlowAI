import { CalendarCheck2, Info } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from '../ui/Card'
import { ProgressBar } from '../ui/ProgressBar'

export function ScheduleAdherenceCard({ data }) {
  return (
    <Card className="flex flex-col justify-between p-5 sm:p-6">
      <div>
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarCheck2
              className="h-4 w-4 text-[var(--ff-accent-secondary-text)]"
              aria-hidden="true"
            />
            <h3 className="text-base font-semibold text-[var(--ff-text-primary)]">
              Schedule Adherence
            </h3>
          </div>
          {data.hasData && data.adherenceRate !== null && (
            <span className="rounded-md bg-[var(--ff-accent-secondary-soft)] px-2 py-0.5 text-xs font-bold tabular-nums text-[var(--ff-accent-secondary-text)]">
              {data.adherenceRate}%
            </span>
          )}
        </div>

        {!data.hasData ? (
          <div className="rounded-xl border border-dashed border-[var(--ff-border)] bg-[var(--ff-bg-secondary)]/55 p-4 text-xs text-[var(--ff-text-secondary)]">
            <p className="font-semibold text-[var(--ff-text-primary)]">
              Insufficient planner history
            </p>
            <p className="mt-1 leading-relaxed">{data.note}</p>
            <Link
              to="/planner"
              className="mt-3 inline-block font-semibold text-[var(--ff-accent-secondary-text)] hover:underline"
            >
              Open Smart Planner →
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <ProgressBar
              value={data.adherenceRate || 0}
              heightClass="h-2"
              colorClass={
                data.adherenceRate >= 80
                  ? 'bg-[var(--ff-success)]'
                  : data.adherenceRate >= 50
                    ? 'bg-[var(--ff-accent-secondary)]'
                    : 'bg-[var(--ff-warning)]'
              }
              label="Schedule adherence percentage"
            />

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="ff-subsurface rounded-xl p-3">
                <p className="text-[11px] text-[var(--ff-text-secondary)]">
                  Planned Tasks
                </p>
                <p className="mt-1 text-lg font-bold tabular-nums text-[var(--ff-text-primary)]">
                  {data.plannedTasks}
                </p>
              </div>
              <div className="ff-subsurface rounded-xl p-3">
                <p className="text-[11px] text-[var(--ff-text-secondary)]">
                  Completed Planned
                </p>
                <p className="mt-1 text-lg font-bold tabular-nums text-[var(--ff-success)]">
                  {data.completedPlannedTasks}
                </p>
              </div>
              <div className="ff-subsurface rounded-xl p-3">
                <p className="text-[11px] text-[var(--ff-text-secondary)]">
                  Incomplete / Missed
                </p>
                <p className="mt-1 text-lg font-bold tabular-nums text-[var(--ff-warning)]">
                  {data.incompletePlannedTasks}
                </p>
              </div>
              <div className="ff-subsurface rounded-xl p-3">
                <p className="text-[11px] text-[var(--ff-text-secondary)]">
                  Unplanned Done
                </p>
                <p className="mt-1 text-lg font-bold tabular-nums text-[var(--ff-text-primary)]">
                  {data.completedUnplannedTasks}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      <p className="mt-4 flex items-start gap-1.5 border-t border-[var(--ff-border-soft)] pt-3 text-[11px] text-[var(--ff-text-muted)]">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>
          Rescheduling history is not yet recorded by Smart Planner, so
          reschedule counts are omitted rather than estimated.
        </span>
      </p>
    </Card>
  )
}
