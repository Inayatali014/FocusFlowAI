import { RefreshCw } from 'lucide-react'

const PERIOD_OPTIONS = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This Week' },
  { id: 'month', label: 'This Month' },
  { id: 'custom', label: 'Custom' },
]

export function InsightsFilterBar({
  period,
  onPeriodChange,
  customStart,
  customEnd,
  onCustomStartChange,
  onCustomEndChange,
  onApplyCustom,
  rangeLabel,
  loading,
  onRefresh,
  customError,
}) {
  return (
    <div className="ff-card flex flex-col gap-3 rounded-2xl p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Productivity time period"
          className="inline-flex flex-wrap rounded-xl border border-[var(--ff-border)] bg-[var(--ff-bg-input)] p-0.5"
        >
          {PERIOD_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => onPeriodChange(option.id)}
              aria-pressed={period === option.id}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                period === option.id
                  ? 'bg-[var(--ff-bg-card)] text-[var(--ff-text-primary)] shadow-sm'
                  : 'text-[var(--ff-text-secondary)] hover:text-[var(--ff-text-primary)]'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          {rangeLabel && (
            <span className="text-xs font-medium text-[var(--ff-text-secondary)]">
              {rangeLabel}
            </span>
          )}
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            aria-label="Refresh productivity analytics"
            className="ff-btn-secondary h-8 px-3 text-xs"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {period === 'custom' && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            onApplyCustom()
          }}
          className="flex flex-col gap-2.5 border-t border-[var(--ff-border-soft)] pt-3 sm:flex-row sm:items-end"
        >
          <div className="flex-1 sm:max-w-[190px]">
            <label
              htmlFor="insights-start-date"
              className="mb-1 block text-[11px] font-medium text-[var(--ff-text-secondary)]"
            >
              Start date
            </label>
            <input
              id="insights-start-date"
              type="date"
              value={customStart}
              onChange={(e) => onCustomStartChange(e.target.value)}
              className="ff-input px-3 py-1.5 text-xs"
            />
          </div>

          <div className="flex-1 sm:max-w-[190px]">
            <label
              htmlFor="insights-end-date"
              className="mb-1 block text-[11px] font-medium text-[var(--ff-text-secondary)]"
            >
              End date
            </label>
            <input
              id="insights-end-date"
              type="date"
              value={customEnd}
              onChange={(e) => onCustomEndChange(e.target.value)}
              className="ff-input px-3 py-1.5 text-xs"
            />
          </div>

          <button type="submit" className="ff-btn-primary h-8 px-4 text-xs">
            Apply Range
          </button>

          {customError && (
            <p
              role="alert"
              className="text-xs font-medium text-[var(--ff-danger)] sm:ml-2"
            >
              {customError}
            </p>
          )}
        </form>
      )}
    </div>
  )
}
