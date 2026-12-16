import { CalendarX2, Check } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useFocusFlow } from '../../context/focusFlowStore'
import { EmptyState } from '../common/EmptyState'
import { PriorityBadge } from '../common/PriorityBadge'
import { StatusBadge } from '../common/StatusBadge'
import { Card } from '../ui/Card'
import { ProgressBar } from '../ui/ProgressBar'

export function TodaysSchedule() {
  const { schedule, searchQuery, toggleScheduleBlock } = useFocusFlow()

  const filteredSchedule = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return schedule
    return schedule.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q)
    )
  }, [schedule, searchQuery])

  return (
    <Card className="flex h-full flex-col p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-[#F5F6FC]">
          Today&apos;s Schedule
        </h3>
        <Link
          to="/planner"
          className="text-xs font-medium text-[#37B9E9] transition hover:text-[#66CCF2]"
        >
          Open planner
        </Link>
      </div>

      {filteredSchedule.length === 0 ? (
        <div className="flex flex-1 items-center justify-center">
          <EmptyState
            icon={CalendarX2}
            title="No matching schedule blocks"
            description="Adjust your search filter or quick-add a task to schedule a block."
          />
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredSchedule.map((item) => {
            const isActive = item.status === 'Active'
            const isAiBlock = item.status === 'AI Block'
            const isDone = item.status === 'Completed'

            const cardHighlight = isActive
              ? 'border-[#795BFF]/45 bg-gradient-to-r from-[#795BFF]/18 via-[#1D233A] to-[#191E32]'
              : isAiBlock
                ? 'border-[#37B9E9]/35 bg-gradient-to-r from-[#37B9E9]/10 via-[#191E32] to-[#191E32]'
                : 'border-[#303750]/80 bg-[#191E32]/75 hover:border-[#303750]'

            return (
              <div
                key={item.id}
                className={`rounded-xl border p-3.5 transition ${cardHighlight}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <button
                      type="button"
                      onClick={() => toggleScheduleBlock(item.id)}
                      aria-label={`Mark ${item.title} as ${
                        isDone ? 'active' : 'completed'
                      }`}
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                        isDone
                          ? 'border-[#27C990] bg-[#27C990]/20 text-[#27C990]'
                          : 'border-[#303750] bg-[#101322] text-transparent hover:border-[#795BFF]'
                      }`}
                    >
                      <Check className="h-3 w-3" />
                    </button>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="font-mono text-[11px] font-medium text-[#9BA4BE]">
                          {item.startTime} – {item.endTime}
                        </span>
                        <span className="text-[11px] text-[#9BA4BE]/70">
                          · {item.durationLabel}
                        </span>
                      </div>
                      <p
                        className={`mt-0.5 truncate text-sm font-semibold ${
                          isDone
                            ? 'text-[#9BA4BE] line-through'
                            : 'text-[#F5F6FC]'
                        }`}
                      >
                        {item.title}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span className="text-[11px] text-[#9BA4BE]">
                          {item.subtitle}
                        </span>
                        <PriorityBadge priority={item.priority} />
                      </div>
                    </div>
                  </div>

                  <StatusBadge status={item.status} />
                </div>

                {(item.progress > 0 || isActive) && (
                  <div className="mt-3 pl-8">
                    <ProgressBar
                      value={item.progress}
                      heightClass="h-1"
                      colorClass={
                        isDone
                          ? 'bg-[#27C990]'
                          : isAiBlock
                            ? 'bg-[#37B9E9]'
                            : 'bg-[#795BFF]'
                      }
                      label={`${item.title} progress`}
                    />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </Card>
  )
}
