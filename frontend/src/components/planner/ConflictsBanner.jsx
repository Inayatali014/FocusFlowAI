import { AlertTriangle, Loader2, Sparkles } from 'lucide-react'

export function ConflictsBanner({
  conflicts = [],
  onResolveWithAi,
  aiAvailable,
  aiBusy,
}) {
  if (conflicts.length === 0) return null

  const hasError = conflicts.some((c) => c.severity === 'error')

  return (
    <div
      role="alert"
      className={`rounded-2xl border p-4 ${
        hasError
          ? 'border-[var(--ff-danger-border)] bg-[var(--ff-danger-soft)]'
          : 'border-[var(--ff-warning-border)] bg-[var(--ff-warning-soft)]'
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-2.5">
          <AlertTriangle
            className={`mt-0.5 h-4 w-4 shrink-0 ${
              hasError ? 'text-[var(--ff-danger)]' : 'text-[var(--ff-warning)]'
            }`}
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[var(--ff-text-primary)]">
              {conflicts.length} scheduling{' '}
              {conflicts.length === 1 ? 'conflict' : 'conflicts'} detected
            </p>
            <ul className="space-y-0.5 text-xs text-[var(--ff-text-secondary)]">
              {conflicts.slice(0, 3).map((conflict) => (
                <li key={conflict.id}>• {conflict.message}</li>
              ))}
              {conflicts.length > 3 && (
                <li className="text-[11px] text-[var(--ff-text-muted)]">
                  + {conflicts.length - 3} more
                </li>
              )}
            </ul>
          </div>
        </div>

        <button
          type="button"
          onClick={onResolveWithAi}
          disabled={!aiAvailable || aiBusy}
          className="ff-btn-secondary shrink-0 self-start px-3 py-1.5 text-xs disabled:opacity-55"
        >
          {aiBusy ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5 text-[var(--ff-accent-secondary-text)]" />
          )}
          <span>Resolve with AI</span>
        </button>
      </div>
    </div>
  )
}
