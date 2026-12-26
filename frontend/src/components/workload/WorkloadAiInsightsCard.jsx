import {
  AlertCircle,
  AlertTriangle,
  ArrowRightLeft,
  CheckCircle2,
  Loader2,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from '../ui/Card'

export function WorkloadAiInsightsCard({
  aiStatus,
  aiResult,
  loading,
  error,
  hasData,
  onGenerate,
}) {
  const isAvailable = Boolean(aiStatus?.available)
  const insights = aiResult?.insights || null

  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--ff-accent-primary-border)] bg-[var(--ff-accent-primary-soft)] text-[var(--ff-accent-primary-text)]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-[var(--ff-text-primary)]">
                AI Workload Insights
              </h3>
              <span className="rounded-md bg-[var(--ff-accent-primary-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ff-accent-primary-text)]">
                Advisory · Requires Approval
              </span>
            </div>
            <p className="text-[11px] text-[var(--ff-text-secondary)]">
              Interprets backend-calculated capacity and risk data via Gemini AI.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onGenerate}
          disabled={!isAvailable || loading}
          className="ff-btn-primary self-start px-4 py-2 text-xs disabled:opacity-50 sm:self-center"
        >
          {loading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Analyzing...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5" />
              <span>{insights ? 'Regenerate' : 'Analyze Workload'}</span>
            </>
          )}
        </button>
      </div>

      {!isAvailable && (
        <div className="rounded-xl border border-dashed border-[var(--ff-border)] bg-[var(--ff-bg-secondary)]/55 p-4 text-xs text-[var(--ff-text-secondary)]">
          AI workload insights are unavailable because{' '}
          <code className="font-mono text-[var(--ff-text-primary)]">
            GEMINI_API_KEY
          </code>{' '}
          is not configured on the server. All capacity calculations and risk
          indicators remain fully functional.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-3 flex items-start gap-2 rounded-xl border border-[var(--ff-danger-border)] bg-[var(--ff-danger-soft)] px-3.5 py-2.5 text-xs text-[var(--ff-danger)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {isAvailable && !insights && !error && (
        <div className="ff-subsurface rounded-xl p-4 text-xs text-[var(--ff-text-secondary)]">
          {!hasData || aiResult?.insufficientData
            ? aiResult?.message ||
              'Add active tasks or schedule time blocks to analyze workload risks with Gemini AI.'
            : 'Click "Analyze Workload" to get explanations and redistribution suggestions. Nothing changes automatically.'}
        </div>
      )}

      {insights && (
        <div className="space-y-4">
          <div className="ff-subsurface rounded-xl p-4">
            <p className="text-sm leading-relaxed text-[var(--ff-text-primary)]">
              {insights.summary}
            </p>
            {insights.deadlineRisks && (
              <p className="mt-2 text-xs leading-relaxed text-[var(--ff-text-secondary)]">
                {insights.deadlineRisks}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {insights.overloadExplanations?.length > 0 && (
              <div className="rounded-xl border border-[var(--ff-warning-border)] bg-[var(--ff-warning-soft)] p-3.5">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--ff-warning)]">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Why Capacity Is Tight
                </p>
                <ul className="space-y-1.5 text-xs text-[var(--ff-text-primary)]">
                  {insights.overloadExplanations.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            )}

            {insights.priorityRecommendations?.length > 0 && (
              <div className="rounded-xl border border-[var(--ff-accent-primary-border)] bg-[var(--ff-accent-primary-soft)] p-3.5">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--ff-accent-primary-text)]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Priority Focus
                </p>
                <ul className="space-y-1.5 text-xs text-[var(--ff-text-primary)]">
                  {insights.priorityRecommendations.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            )}

            {insights.redistributionSuggestions?.length > 0 && (
              <div className="rounded-xl border border-[var(--ff-accent-secondary-border)] bg-[var(--ff-accent-secondary-soft)] p-3.5">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--ff-accent-secondary-text)]">
                  <ArrowRightLeft className="h-3.5 w-3.5" />
                  Rebalance Ideas
                </p>
                <ul className="space-y-1.5 text-xs text-[var(--ff-text-primary)]">
                  {insights.redistributionSuggestions.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--ff-border-soft)] pt-3">
            <Link to="/tasks" className="ff-btn-secondary px-3.5 py-1.5 text-xs">
              Review Tasks
            </Link>
            <Link to="/planner" className="ff-btn-primary px-3.5 py-1.5 text-xs">
              Adjust Schedule in Planner
            </Link>
          </div>
        </div>
      )}
    </Card>
  )
}
