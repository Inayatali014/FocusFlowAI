import {
  AlertCircle,
  CheckCircle2,
  Lightbulb,
  Loader2,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import { Card } from '../ui/Card'

export function AiInsightsCard({
  aiStatus,
  aiResult,
  loading,
  error,
  hasEnoughData,
  onGenerate,
}) {
  const isAvailable = Boolean(aiStatus?.available)
  const insights = aiResult?.insights || null

  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--ff-accent-primary-border)] bg-[var(--ff-accent-primary-soft)] text-[var(--ff-accent-primary-text)]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-[var(--ff-text-primary)]">
                AI Productivity Insights
              </h3>
              <span className="rounded-md bg-[var(--ff-accent-primary-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ff-accent-primary-text)]">
                AI Interpretation
              </span>
            </div>
            <p className="text-[11px] text-[var(--ff-text-secondary)]">
              Generated from the factual metrics above via Gemini AI.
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
              <span>{insights ? 'Regenerate Insights' : 'Generate Insights'}</span>
            </>
          )}
        </button>
      </div>

      {!isAvailable && (
        <div className="rounded-xl border border-dashed border-[var(--ff-border)] bg-[var(--ff-bg-secondary)]/55 p-4 text-xs text-[var(--ff-text-secondary)]">
          AI insights are unavailable because{' '}
          <code className="font-mono text-[var(--ff-text-primary)]">
            GEMINI_API_KEY
          </code>{' '}
          is not configured on the server. All factual metrics and charts above
          remain fully functional.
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
          {aiResult?.insufficientData || !hasEnoughData
            ? aiResult?.message ||
              'Not enough task or schedule activity in this period yet. Add or complete at least 2 tasks (or scheduled slots) to generate meaningful AI insights.'
            : 'Click "Generate Insights" to analyze your metrics for this period with Gemini AI.'}
        </div>
      )}

      {insights && (
        <div className="space-y-4">
          <div className="ff-subsurface rounded-xl p-4">
            <p className="text-sm leading-relaxed text-[var(--ff-text-primary)]">
              {insights.summary}
            </p>
            {insights.deadlineObservations && (
              <p className="mt-2 text-xs leading-relaxed text-[var(--ff-text-secondary)]">
                {insights.deadlineObservations}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {insights.positivePatterns?.length > 0 && (
              <div className="rounded-xl border border-[var(--ff-success-border)] bg-[var(--ff-success-soft)] p-3.5">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--ff-success)]">
                  <TrendingUp className="h-3.5 w-3.5" />
                  Positive Patterns
                </p>
                <ul className="space-y-1.5 text-xs text-[var(--ff-text-primary)]">
                  {insights.positivePatterns.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            )}

            {insights.decliningPatterns?.length > 0 && (
              <div className="rounded-xl border border-[var(--ff-warning-border)] bg-[var(--ff-warning-soft)] p-3.5">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--ff-warning)]">
                  <TrendingDown className="h-3.5 w-3.5" />
                  Watch Areas
                </p>
                <ul className="space-y-1.5 text-xs text-[var(--ff-text-primary)]">
                  {insights.decliningPatterns.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            )}

            {insights.bottlenecks?.length > 0 && (
              <div className="rounded-xl border border-[var(--ff-danger-border)] bg-[var(--ff-danger-soft)] p-3.5">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--ff-danger)]">
                  <AlertCircle className="h-3.5 w-3.5" />
                  Bottlenecks
                </p>
                <ul className="space-y-1.5 text-xs text-[var(--ff-text-primary)]">
                  {insights.bottlenecks.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {insights.recommendations?.length > 0 && (
            <div className="ff-subsurface rounded-xl p-4">
              <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--ff-text-primary)]">
                <Lightbulb className="h-3.5 w-3.5 text-[var(--ff-accent-secondary-text)]" />
                Practical Recommendations
              </p>
              <ul className="space-y-2 text-xs text-[var(--ff-text-secondary)]">
                {insights.recommendations.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--ff-accent-secondary-text)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {insights.nextPeriodFocus && (
            <div className="rounded-xl border border-[var(--ff-accent-primary-border)] bg-[var(--ff-accent-primary-soft)] px-4 py-3 text-xs text-[var(--ff-text-primary)]">
              <span className="font-semibold text-[var(--ff-accent-primary-text)]">
                Next period focus:
              </span>{' '}
              {insights.nextPeriodFocus}
            </div>
          )}
        </div>
      )}
    </Card>
  )
}
