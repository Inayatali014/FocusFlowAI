import { Check, Clock, Lock, Sparkles } from 'lucide-react'
import { BLOCK_TYPE_STYLES } from '../../data/plannerConfig'
import { formatDuration } from '../../utils/dateUtils'
import {
  formatHourTick,
  formatShortWeekday,
  getCurrentLocalMinutes,
  getTodayDateStr,
  timeStrToMinutes,
} from '../../utils/plannerDateUtils'
import { PriorityBadge } from '../common/PriorityBadge'
import { Card } from '../ui/Card'

const HOUR_HEIGHT = 60

function ScheduleEntryCard({ item, hasConflict, onSelect, compact = false }) {
  const isTask = item.itemType === 'task'
  const isCompleted = item.status === 'Completed'

  const baseTone = hasConflict
    ? 'border-[var(--ff-danger)] bg-[var(--ff-danger-soft)]'
    : isTask
      ? isCompleted
        ? 'border-[var(--ff-success-border)] bg-[var(--ff-success-soft)]'
        : 'border-[var(--ff-accent-primary-border)] bg-[var(--ff-accent-primary-soft)]'
      : BLOCK_TYPE_STYLES[item.blockType] || BLOCK_TYPE_STYLES.Other

  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      className={`w-full rounded-xl border px-2.5 py-2 text-left transition hover:brightness-105 focus:outline-none ${baseTone}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            {isCompleted && (
              <Check className="h-3 w-3 shrink-0 text-[var(--ff-success)]" />
            )}
            {item.fixed && (
              <Lock
                className="h-3 w-3 shrink-0 text-[var(--ff-text-muted)]"
                aria-label="Fixed commitment"
              />
            )}
            {item.aiSuggested && (
              <Sparkles
                className="h-3 w-3 shrink-0 text-[var(--ff-accent-secondary-text)]"
                aria-label="AI suggested"
              />
            )}
            <span
              className={`truncate font-semibold text-[var(--ff-text-primary)] ${
                compact ? 'text-[11px]' : 'text-xs'
              } ${isCompleted ? 'line-through opacity-75' : ''}`}
            >
              {item.title}
            </span>
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-[var(--ff-text-secondary)]">
            <span className="font-mono">
              {item.startTime}–{item.endTime}
            </span>
            {!compact && (
              <span className="inline-flex items-center gap-0.5">
                <Clock className="h-2.5 w-2.5" aria-hidden="true" />
                {formatDuration(item.durationMinutes)}
              </span>
            )}
            {!compact && (
              <span>{isTask ? 'Task' : item.blockType}</span>
            )}
          </div>
        </div>

        {!compact && isTask && item.task?.priority && (
          <PriorityBadge priority={item.task.priority} />
        )}
      </div>
    </button>
  )
}

export function PlannerCalendar({
  viewMode,
  activeDate,
  weekDates,
  items,
  conflicts,
  preferences,
  onSelectItem,
  onSelectDay,
}) {
  const todayStr = getTodayDateStr()
  const conflictIds = new Set(conflicts.flatMap((c) => c.itemIds || []))

  const workStartMin = timeStrToMinutes(preferences?.workStartTime || '09:00')
  const workEndMin = timeStrToMinutes(preferences?.workEndTime || '17:30')
  const startHour = Math.max(0, Math.floor(workStartMin / 60) - 1)
  const endHour = Math.min(23, Math.ceil(workEndMin / 60) + 1)

  if (viewMode === 'day') {
    const dayItems = items
      .filter((item) => item.date === activeDate)
      .sort((a, b) => a.startMinutes - b.startMinutes)

    const minStart = dayItems.reduce(
      (min, item) => Math.min(min, Math.floor(item.startMinutes / 60)),
      startHour
    )
    const maxEnd = dayItems.reduce(
      (max, item) => Math.max(max, Math.ceil(item.endMinutes / 60)),
      endHour
    )

    const rangeStartHour = Math.max(0, minStart)
    const rangeEndHour = Math.min(24, Math.max(rangeStartHour + 6, maxEnd))
    const hours = Array.from(
      { length: rangeEndHour - rangeStartHour },
      (_, i) => rangeStartHour + i
    )
    const totalHeight = hours.length * HOUR_HEIGHT
    const timelineOriginMin = rangeStartHour * 60
    const nowMin = getCurrentLocalMinutes()
    const showNowLine =
      activeDate === todayStr &&
      nowMin >= timelineOriginMin &&
      nowMin <= rangeEndHour * 60

    return (
      <Card className="overflow-hidden p-4 sm:p-5">
        {dayItems.length === 0 ? (
          <div className="mb-4 rounded-xl border border-dashed border-[var(--ff-border)] bg-[var(--ff-bg-secondary)]/50 px-4 py-3 text-center text-xs text-[var(--ff-text-secondary)]">
            No scheduled items yet for this day. Schedule a task or add a time
            block to begin.
          </div>
        ) : null}

        <div className="relative overflow-x-auto">
          <div
            className="relative min-w-[300px]"
            style={{ height: `${totalHeight}px` }}
          >
            {/* Hour grid lines */}
            {hours.map((hour, index) => {
              const isWorkingHour =
                hour * 60 >= workStartMin && hour * 60 < workEndMin
              return (
                <div
                  key={hour}
                  className={`absolute right-0 left-0 flex items-start border-t border-[var(--ff-border-soft)] ${
                    isWorkingHour ? '' : 'bg-[var(--ff-bg-secondary)]/35'
                  }`}
                  style={{
                    top: `${index * HOUR_HEIGHT}px`,
                    height: `${HOUR_HEIGHT}px`,
                  }}
                >
                  <span className="w-14 shrink-0 -translate-y-2.5 pr-2 text-right font-mono text-[10px] font-medium text-[var(--ff-text-muted)] sm:w-16 sm:text-[11px]">
                    {formatHourTick(hour)}
                  </span>
                </div>
              )
            })}

            {/* Current time indicator */}
            {showNowLine && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-0 left-14 z-20 flex items-center sm:left-16"
                style={{
                  top: `${((nowMin - timelineOriginMin) / 60) * HOUR_HEIGHT}px`,
                }}
              >
                <span className="h-2 w-2 -translate-x-1 rounded-full bg-[var(--ff-danger)]" />
                <div className="h-[1.5px] flex-1 bg-[var(--ff-danger)]" />
              </div>
            )}

            {/* Scheduled items */}
            <div className="absolute top-0 right-1 bottom-0 left-14 sm:left-16">
              {dayItems.map((item) => {
                const topPx =
                  ((item.startMinutes - timelineOriginMin) / 60) * HOUR_HEIGHT
                const heightPx = Math.max(
                  38,
                  (item.durationMinutes / 60) * HOUR_HEIGHT - 4
                )
                return (
                  <div
                    key={item.id}
                    className="absolute right-0 left-1 z-10 overflow-hidden"
                    style={{
                      top: `${topPx + 2}px`,
                      height: `${heightPx}px`,
                    }}
                  >
                    <div className="h-full">
                      <ScheduleEntryCard
                        item={item}
                        hasConflict={conflictIds.has(item.id)}
                        onSelect={onSelectItem}
                        compact={heightPx < 54}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </Card>
    )
  }

  // Week View: responsive 7-day grid on xl/lg, stacked cards on mobile/tablet
  const workingDays = preferences?.workingDays || [1, 2, 3, 4, 5]

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-7">
      {weekDates.map((dateStr) => {
        const meta = formatShortWeekday(dateStr)
        const isToday = dateStr === todayStr
        const [y, m, d] = dateStr.split('-').map(Number)
        const dow = new Date(Date.UTC(y, m - 1, d, 12, 0, 0)).getUTCDay()
        const isWorkingDay = workingDays.includes(dow)

        const dayItems = items
          .filter((item) => item.date === dateStr)
          .sort((a, b) => a.startMinutes - b.startMinutes)

        return (
          <Card
            key={dateStr}
            className={`flex min-h-[160px] flex-col p-3 ${
              isToday
                ? 'border-[var(--ff-accent-secondary-border)] ring-1 ring-[var(--ff-accent-secondary-border)]'
                : !isWorkingDay
                  ? 'opacity-75'
                  : ''
            }`}
          >
            <button
              type="button"
              onClick={() => onSelectDay(dateStr)}
              className="mb-2.5 flex items-center justify-between border-b border-[var(--ff-border-soft)] pb-2 text-left transition hover:text-[var(--ff-accent-primary-text)]"
            >
              <div>
                <span className="text-[11px] font-medium text-[var(--ff-text-secondary)]">
                  {meta.weekday}
                </span>
                <p
                  className={`text-sm font-bold ${
                    isToday
                      ? 'text-[var(--ff-accent-secondary-text)]'
                      : 'text-[var(--ff-text-primary)]'
                  }`}
                >
                  {meta.dayNum}
                </p>
              </div>
              {dayItems.length > 0 && (
                <span className="rounded-md bg-[var(--ff-bg-secondary)] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-[var(--ff-text-secondary)]">
                  {dayItems.length}
                </span>
              )}
            </button>

            <div className="flex-1 space-y-2">
              {dayItems.length === 0 ? (
                <p className="py-4 text-center text-[11px] text-[var(--ff-text-muted)]">
                  {isWorkingDay ? 'Open' : 'Off day'}
                </p>
              ) : (
                dayItems.map((item) => (
                  <ScheduleEntryCard
                    key={item.id}
                    item={item}
                    hasConflict={conflictIds.has(item.id)}
                    onSelect={onSelectItem}
                    compact
                  />
                ))
              )}
            </div>
          </Card>
        )
      })}
    </div>
  )
}
