import { Check, RotateCcw, Sparkles } from 'lucide-react'
import { useFocusFlow } from '../../context/focusFlowStore'
import { EmptyState } from '../common/EmptyState'
import { Card } from '../ui/Card'

export function AiRecommendations() {
  const {
    recommendations,
    applyRecommendation,
    dismissRecommendation,
    restoreRecommendations,
  } = useFocusFlow()

  const visibleRecs = recommendations.filter((rec) => !rec.dismissed)
  const featured = visibleRecs[0]

  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-[var(--ff-text-primary)]">
          AI Recommendations
        </h3>
        {visibleRecs.length > 0 && (
          <span className="text-[11px] font-medium text-[var(--ff-text-secondary)]">
            {visibleRecs.length} active{' '}
            {visibleRecs.length === 1 ? 'suggestion' : 'suggestions'}
          </span>
        )}
      </div>

      {!featured ? (
        <EmptyState
          icon={Sparkles}
          title="Recommendations cleared"
          description="You've reviewed all current AI workflow optimizations."
          actionLabel="Restore suggestions"
          onAction={restoreRecommendations}
        />
      ) : (
        <div className="ff-subsurface rounded-xl p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ff-accent-secondary-text)]" />
              <h4 className="text-sm font-semibold text-[var(--ff-text-primary)]">
                {featured.title}
              </h4>
            </div>
            <span className="rounded-md bg-[var(--ff-accent-primary-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ff-accent-primary-text)]">
              {featured.impactLabel}
            </span>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-[var(--ff-text-secondary)]">
            {featured.description}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {featured.applied ? (
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--ff-success-border)] bg-[var(--ff-success-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ff-success)]">
                  <Check className="h-3.5 w-3.5" />
                  Applied to Schedule
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => applyRecommendation(featured.id)}
                  className="rounded-xl border border-[var(--ff-accent-secondary-border)] bg-[var(--ff-accent-secondary-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ff-accent-secondary-text)] transition hover:brightness-105"
                >
                  {featured.actionLabel}
                </button>
              )}

              <button
                type="button"
                onClick={() => dismissRecommendation(featured.id)}
                className="ff-btn-ghost px-2.5 py-1.5 text-xs"
              >
                Dismiss
              </button>
            </div>

            {visibleRecs.length > 1 && (
              <button
                type="button"
                onClick={() => dismissRecommendation(featured.id)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--ff-accent-secondary-text)] hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                Next tip ({visibleRecs.length - 1} more)
              </button>
            )}
          </div>
        </div>
      )}
    </Card>
  )
}
