import { AlertTriangle, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useFocusFlow } from '../../context/focusFlowStore'
import { EmptyState } from '../common/EmptyState'
import { Card } from '../ui/Card'

export function AiRecommendations() {
  const { alerts, dismissAlert, restoreAlerts, dashboardData } = useFocusFlow()
  const featured = alerts[0]

  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-[var(--ff-text-primary)]">
          Priority Alerts &amp; Insights
        </h3>
        {alerts.length > 0 && (
          <span className="text-[11px] font-medium text-[var(--ff-text-secondary)]">
            {alerts.length} active {alerts.length === 1 ? 'alert' : 'alerts'}
          </span>
        )}
      </div>

      {!featured ? (
        <EmptyState
          icon={dashboardData?.taskStats?.totalTasks ? CheckCircle2 : Sparkles}
          title={
            dashboardData?.alerts?.length > 0
              ? 'Alerts dismissed'
              : 'All clear for now'
          }
          description={
            dashboardData?.alerts?.length > 0
              ? 'You dismissed current alerts derived from your tasks and workload.'
              : 'No overdue tasks or overloaded days detected.'
          }
          actionLabel={
            dashboardData?.alerts?.length > 0 ? 'Show alerts again' : undefined
          }
          onAction={
            dashboardData?.alerts?.length > 0 ? restoreAlerts : undefined
          }
        />
      ) : (
        <div
          className={`rounded-xl border p-4 ${
            featured.type === 'danger'
              ? 'border-[var(--ff-danger-border)] bg-[var(--ff-danger-soft)]'
              : featured.type === 'warning'
                ? 'border-[var(--ff-warning-border)] bg-[var(--ff-warning-soft)]'
                : 'border-[var(--ff-border-soft)] bg-[var(--ff-bg-secondary)]/80'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {featured.type === 'danger' || featured.type === 'warning' ? (
              <AlertTriangle
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  featured.type === 'danger'
                    ? 'text-[var(--ff-danger)]'
                    : 'text-[var(--ff-warning)]'
                }`}
              />
            ) : (
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ff-accent-secondary-text)]" />
            )}
            <div className="min-w-0 flex-1">
              <h4 className="text-sm font-semibold text-[var(--ff-text-primary)]">
                {featured.title}
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ff-text-secondary)]">
                {featured.description}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Link
                to={featured.actionPath || '/workload'}
                className="ff-btn-secondary px-3.5 py-1.5 text-xs"
              >
                {featured.actionLabel || 'Review'}
              </Link>
              <button
                type="button"
                onClick={() => dismissAlert(featured.id)}
                className="ff-btn-ghost px-2.5 py-1.5 text-xs"
              >
                Dismiss
              </button>
            </div>

            {alerts.length > 1 && (
              <button
                type="button"
                onClick={() => dismissAlert(featured.id)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--ff-accent-secondary-text)] hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                Next ({alerts.length - 1} more)
              </button>
            )}
          </div>
        </div>
      )}
    </Card>
  )
}
