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
        <h3 className="text-base font-semibold text-[#F5F6FC]">
          AI Recommendations
        </h3>
        {visibleRecs.length > 0 && (
          <span className="text-[11px] font-medium text-[#9BA4BE]">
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
        <div className="rounded-xl border border-[#303750]/90 bg-[#191E32]/75 p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#37B9E9]" />
              <h4 className="text-sm font-semibold text-[#F5F6FC]">
                {featured.title}
              </h4>
            </div>
            <span className="rounded-md bg-[#795BFF]/15 px-2 py-0.5 text-[11px] font-semibold text-[#B8A8FF]">
              {featured.impactLabel}
            </span>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-[#9BA4BE]">
            {featured.description}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {featured.applied ? (
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#27C990]/35 bg-[#27C990]/15 px-3.5 py-1.5 text-xs font-semibold text-[#27C990]">
                  <Check className="h-3.5 w-3.5" />
                  Applied to Schedule
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => applyRecommendation(featured.id)}
                  className="rounded-xl border border-[#37B9E9]/35 bg-[#12263A]/85 px-3.5 py-1.5 text-xs font-semibold text-[#F5F6FC] transition hover:border-[#37B9E9]/70 hover:bg-[#17324C]"
                >
                  {featured.actionLabel}
                </button>
              )}

              <button
                type="button"
                onClick={() => dismissRecommendation(featured.id)}
                className="text-xs font-medium text-[#9BA4BE] transition hover:text-[#F5F6FC]"
              >
                Dismiss
              </button>
            </div>

            {visibleRecs.length > 1 && (
              <button
                type="button"
                onClick={() => dismissRecommendation(featured.id)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#37B9E9] hover:underline"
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
