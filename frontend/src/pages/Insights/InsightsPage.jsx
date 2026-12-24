import { AlertCircle, Loader2, RefreshCw } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { AiInsightsCard } from '../../components/insights/AiInsightsCard'
import { DeadlinePerformanceCard } from '../../components/insights/DeadlinePerformanceCard'
import { FocusAnalysisCard } from '../../components/insights/FocusAnalysisCard'
import { InsightsCharts } from '../../components/insights/InsightsCharts'
import { InsightsFilterBar } from '../../components/insights/InsightsFilterBar'
import { InsightsKpiGrid } from '../../components/insights/InsightsKpiGrid'
import { ScheduleAdherenceCard } from '../../components/insights/ScheduleAdherenceCard'
import { insightsApi } from '../../services/apiClient'
import { addDaysStr, getTodayDateStr } from '../../utils/plannerDateUtils'

export function InsightsPage() {
  const [period, setPeriod] = useState('week')
  const [customStart, setCustomStart] = useState(() =>
    addDaysStr(getTodayDateStr(), -13)
  )
  const [customEnd, setCustomEnd] = useState(() => getTodayDateStr())
  const [appliedRange, setAppliedRange] = useState({
    period: 'week',
    startDate: '',
    endDate: '',
  })
  const [customError, setCustomError] = useState('')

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

  const loadInsights = useCallback(async (params) => {
    setLoading(true)
    setError('')
    try {
      const response = await insightsApi.getOverview(params)
      setData(response)
      // Reset AI card when period changes so insights stay aligned with displayed numbers
      setAiResult(null)
      setAiError('')
    } catch (err) {
      setError(err?.message || 'Unable to load productivity analytics.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    const params =
      appliedRange.period === 'custom'
        ? {
            period: 'custom',
            startDate: appliedRange.startDate,
            endDate: appliedRange.endDate,
          }
        : { period: appliedRange.period }

    insightsApi
      .getOverview(params)
      .then((response) => {
        if (!active) return
        setData(response)
        setError('')
        setAiResult(null)
        setAiError('')
      })
      .catch((err) => {
        if (!active) return
        setError(err?.message || 'Unable to load productivity analytics.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [appliedRange])

  useEffect(() => {
    let active = true
    insightsApi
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

  function handlePeriodChange(nextPeriod) {
    setPeriod(nextPeriod)
    setCustomError('')
    if (nextPeriod !== 'custom') {
      setLoading(true)
      setError('')
      setAppliedRange({ period: nextPeriod, startDate: '', endDate: '' })
    }
  }

  function handleApplyCustom() {
    setCustomError('')
    if (!customStart || !customEnd) {
      setCustomError('Please select both start and end dates.')
      return
    }
    if (customStart > customEnd) {
      setCustomError('Start date cannot be after end date.')
      return
    }
    setLoading(true)
    setError('')
    setAppliedRange({
      period: 'custom',
      startDate: customStart,
      endDate: customEnd,
    })
  }

  function handleRefresh() {
    const params =
      appliedRange.period === 'custom'
        ? {
            period: 'custom',
            startDate: appliedRange.startDate,
            endDate: appliedRange.endDate,
          }
        : { period: appliedRange.period }
    loadInsights(params)
  }

  async function handleGenerateAi() {
    setAiLoading(true)
    setAiError('')
    try {
      const payload =
        appliedRange.period === 'custom'
          ? {
              period: 'custom',
              startDate: appliedRange.startDate,
              endDate: appliedRange.endDate,
            }
          : { period: appliedRange.period }
      const result = await insightsApi.generateAiInsights(payload)
      setAiResult(result)
    } catch (err) {
      setAiError(
        err?.message || 'Unable to generate AI productivity insights right now.'
      )
    } finally {
      setAiLoading(false)
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-[var(--ff-text-primary)]">
          Productivity Intelligence
        </h2>
        <p className="mt-1 text-xs text-[var(--ff-text-secondary)]">
          Factual task, deadline, and schedule analytics paired with optional
          Gemini AI insights.
        </p>
      </div>

      <InsightsFilterBar
        period={period}
        onPeriodChange={handlePeriodChange}
        customStart={customStart}
        customEnd={customEnd}
        onCustomStartChange={setCustomStart}
        onCustomEndChange={setCustomEnd}
        onApplyCustom={handleApplyCustom}
        rangeLabel={data?.range?.label}
        loading={loading}
        onRefresh={handleRefresh}
        customError={customError}
      />

      {error ? (
        <div
          role="alert"
          className="ff-card flex flex-col items-center justify-center gap-3 rounded-2xl p-8 text-center"
        >
          <AlertCircle className="h-6 w-6 text-[var(--ff-danger)]" />
          <p className="text-sm font-semibold text-[var(--ff-text-primary)]">
            Could not load productivity insights
          </p>
          <p className="max-w-md text-xs text-[var(--ff-text-secondary)]">
            {error}
          </p>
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
          <span>Calculating productivity metrics...</span>
        </div>
      ) : data ? (
        <div className="space-y-5">
          {/* A. Factual KPI Overview */}
          <InsightsKpiGrid
            overview={data.overview}
            comparison={data.comparison}
          />

          {/* B. Trends & Planned vs Completed Charts */}
          <InsightsCharts
            trends={data.trends}
            scheduleAdherence={data.scheduleAdherence}
          />

          {/* C. Deadline Performance */}
          <DeadlinePerformanceCard data={data.deadlinePerformance} />

          {/* D. Schedule Adherence & Focus / Time Analysis */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <ScheduleAdherenceCard data={data.scheduleAdherence} />
            <FocusAnalysisCard data={data.focusAnalysis} />
          </div>

          {/* E. AI-Powered Productivity Insights (clearly separated from facts) */}
          <AiInsightsCard
            aiStatus={aiStatus}
            aiResult={aiResult}
            loading={aiLoading}
            error={aiError}
            hasEnoughData={data.dataQuality?.hasEnoughHistoryForAi}
            onGenerate={handleGenerateAi}
          />
        </div>
      ) : null}
    </div>
  )
}
