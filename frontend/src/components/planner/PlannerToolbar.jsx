import {
  ChevronLeft,
  ChevronRight,
  Plus,
  SlidersHorizontal,
} from 'lucide-react'
import {
  formatDayHeading,
  formatWeekRange,
} from '../../utils/plannerDateUtils'

export function PlannerToolbar({
  viewMode,
  onViewModeChange,
  activeDate,
  weekDates,
  onPrev,
  onNext,
  onToday,
  onAddTimeBlock,
  onOpenPreferences,
}) {
  const label =
    viewMode === 'day'
      ? formatDayHeading(activeDate)
      : formatWeekRange(weekDates)

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {/* Date Navigation */}
      <div className="flex flex-wrap items-center gap-2">
        <div
          role="group"
          aria-label="Calendar view mode"
          className="inline-flex rounded-xl border border-[var(--ff-border)] bg-[var(--ff-bg-input)] p-0.5"
        >
          <button
            type="button"
            onClick={() => onViewModeChange('day')}
            aria-pressed={viewMode === 'day'}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              viewMode === 'day'
                ? 'bg-[var(--ff-bg-card)] text-[var(--ff-text-primary)] shadow-sm'
                : 'text-[var(--ff-text-secondary)] hover:text-[var(--ff-text-primary)]'
            }`}
          >
            Day
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('week')}
            aria-pressed={viewMode === 'week'}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              viewMode === 'week'
                ? 'bg-[var(--ff-bg-card)] text-[var(--ff-text-primary)] shadow-sm'
                : 'text-[var(--ff-text-secondary)] hover:text-[var(--ff-text-primary)]'
            }`}
          >
            Week
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onPrev}
            aria-label={viewMode === 'day' ? 'Previous day' : 'Previous week'}
            className="ff-btn-secondary h-8 w-8 p-0"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onToday}
            className="ff-btn-secondary h-8 px-3 text-xs"
          >
            Today
          </button>
          <button
            type="button"
            onClick={onNext}
            aria-label={viewMode === 'day' ? 'Next day' : 'Next week'}
            className="ff-btn-secondary h-8 w-8 p-0"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <h3 className="ml-1 text-sm font-semibold text-[var(--ff-text-primary)] sm:text-base">
          {label}
        </h3>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenPreferences}
          aria-label="Scheduling preferences"
          className="ff-btn-secondary h-9 px-3 text-xs"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Preferences</span>
        </button>

        <button
          type="button"
          onClick={onAddTimeBlock}
          className="ff-btn-primary h-9 px-3.5 text-xs"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Time Block</span>
        </button>
      </div>
    </div>
  )
}
