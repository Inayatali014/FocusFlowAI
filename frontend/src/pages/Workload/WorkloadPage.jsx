import { AlertCircle, Loader2, RefreshCw } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { WorkloadAiInsightsCard } from '../../components/workload/WorkloadAiInsightsCard'
import { WorkloadCharts } from '../../components/workload/WorkloadCharts'
import {
  WorkloadOverviewGrid,
  WorkloadRiskBadge,
} from '../../components/workload/WorkloadOverviewGrid'
import { WorkloadRiskSection } from '../../components/workload/WorkloadRiskSection'
import { workloadApi } from '../../services/apiClient'

export function WorkloadPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [aiStatus, setAiStatus] = useState({
    available: false,
    provider: null,
    model: null,
    message: '',
  })
  const [aiResult, setAiResult] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')

  useEffect(() => {
    let active = true
    workloadApi
      .getOverview()
      .then((response) => {
        if (!active) return
        setData(response)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        setError(err?.message || 'Unable to load workload intelligence.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    workloadApi
      .getAiStatus()
      .then((status) => {
        if (active) setAiStatus(status)
      })
      .catch(() => {
        if (active) {
          setAiStatus({
            available: false,
            provider: null,
            model: null,
            message: 'AI status unavailable.',
          })
        }
      })

    return () => {
      active = false
    }
  }, [])

  const handleRefresh = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await workloadApi.getOverview()
      setData(response)
    } catch (err) {
      setError(err?.message || 'Unable to load workload intelligence.')
    } finally {
      setLoading(false)
    }
  }, [])

  async function handleGenerateAi() {
    setAiLoading(true)
    setAiError('')
    try {
      const result = await workloadApi.generateAiInsights()
      setAiResult(result)
    } catch (err) {
      setAiError(err?.message || 'Unable to analyze workload with Gemini AI.')
    } finally {
      setAiLoading(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-bold tracking-tight text-[var(--ff-text-primary)]">
              Workload Intelligence
            </h2>
            {data?.summary && (
              <WorkloadRiskBadge level={data.summary.riskLevel} />
            )}
          </div>
          <p className="mt-1 text-xs text-[var(--ff-text-secondary)]">
            {data?.preferences
              ? `Based on your ${data.preferences.workStartTime}–${data.preferences.workEndTime} working hours (${data.preferences.timezone}).`
              : 'Compare estimated workload against your configured working capacity.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link to="/planner" className="ff-btn-secondary h-9 px-3 text-xs">
            Adjust Working Hours
          </Link>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="ff-btn-secondary h-9 px-3 text-xs"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="ff-card flex flex-col items-center justify-center gap-3 rounded-2xl p-8 text-center"
        >
          <AlertCircle className="h-6 w-6 text-[var(--ff-danger)]" />
          <p className="text-sm font-semibold text-[var(--ff-text-primary)]">
            Could not load workload data
          </p>
          <p className="text-xs text-[var(--ff-text-secondary)]">{error}</p>
          <button
            type="button"
            onClick={handleRefresh}
            className="ff-btn-secondary px-4 py-2 text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Try again
          </button>
        </div>
      ) : loading && !data ? (
        <div className="ff-card flex items-center justify-center gap-2.5 rounded-2xl py-20 text-xs text-[var(--ff-text-secondary)]">
          <Loader2 className="h-4 w-4 animate-spin text-[var(--ff-accent-primary)]" />
          <span>Analyzing workload and capacity...</span>
        </div>
      ) : data ? (
        <div className="space-y-5">
          <WorkloadOverviewGrid summary={data.summary} />

          <WorkloadCharts
            daily={data.daily}
            forecastDays={data.forecast.days}
            byCategory={data.byCategory}
          />

          <WorkloadRiskSection
            atRiskTasks={data.atRiskTasks}
            recommendations={data.recommendations}
            forecast={data.forecast}
          />

          <WorkloadAiInsightsCard
            aiStatus={aiStatus}
            aiResult={aiResult}
            loading={aiLoading}
            error={aiError}
            hasData={data.hasData}
            onGenerate={handleGenerateAi}
          />
        </div>
      ) : null}
    </div>
  )
}
