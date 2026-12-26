import { Task } from '../models/index.js'
import { AppError } from '../utils/AppError.js'
import { generateGeminiJson, getGeminiStatus } from './geminiClient.js'
import { getProductivityInsights } from './insightsService.js'

const SYSTEM_INSTRUCTION = [
  'You are FocusFlow AI Productivity Intelligence Analyst.',
  'Analyze strictly the factual productivity metrics and task examples provided by the backend.',
  'NEVER invent, extrapolate, or alter any numerical statistics or task titles.',
  'Name specific overdue or upcoming tasks when provided rather than speaking generically.',
  'If a metric is null or hasData is false, treat it as unavailable—never fabricate a value.',
  'Keep observations direct, concise, calm, and practical—no filler intros or generic motivation.',
  'Return strictly valid JSON with no markdown code fences or prose outside the JSON.',
].join(' ')

function sanitizeStringArray(arr, maxItems = 4, maxLen = 200) {
  if (!Array.isArray(arr)) return []
  return arr
    .filter((item) => typeof item === 'string' && item.trim())
    .map((item) => item.trim().slice(0, maxLen))
    .slice(0, maxItems)
}

function buildInsightsPrompt(analytics, taskExamples) {
  const payload = {
    period: analytics.range.label,
    todayDate: analytics.range.todayStr,
    dayCount: analytics.range.dayCount,
    overview: analytics.overview,
    comparisonToPreviousPeriod: analytics.comparison,
    deadlinePerformance: analytics.deadlinePerformance,
    scheduleAdherence: {
      hasData: analytics.scheduleAdherence.hasData,
      plannedTasks: analytics.scheduleAdherence.plannedTasks,
      completedPlannedTasks: analytics.scheduleAdherence.completedPlannedTasks,
      incompletePlannedTasks: analytics.scheduleAdherence.incompletePlannedTasks,
      completedUnplannedTasks: analytics.scheduleAdherence.completedUnplannedTasks,
      adherenceRate: analytics.scheduleAdherence.adherenceRate,
    },
    focusAnalysis: {
      hasData: analytics.focusAnalysis.hasData,
      sessionCount: analytics.focusAnalysis.sessionCount,
      totalTrackedMinutes: analytics.focusAnalysis.totalTrackedMinutes,
    },
    categoryBreakdown: analytics.categoryBreakdown.slice(0, 5),
    trendBuckets: (analytics.trends?.buckets || []).slice(-14).map((b) => ({
      label: b.label,
      completed: b.completed,
      pending: b.pending,
      planned: b.planned,
      completedPlanned: b.completedPlanned,
    })),
    taskExamples,
  }

  return [
    'Analyze this user productivity snapshot and return JSON matching exactly:',
    '{',
    '  "summary": "2 concise sentences summarizing overall productivity using only provided facts.",',
    '  "positivePatterns": ["up to 3 short bullet strings"],',
    '  "decliningPatterns": ["up to 3 short bullet strings, empty array if none evident"],',
    '  "bottlenecks": ["up to 3 short recurring bottlenecks based on overdue/late/unplanned facts"],',
    '  "deadlineObservations": "1-2 concise sentences about deadline handling.",',
    '  "recommendations": ["up to 4 actionable, realistic recommendations"],',
    '  "nextPeriodFocus": "1 concise sentence suggesting the single best improvement for the next period."',
    '}',
    '',
    'FACTUAL METRICS (do not invent any numbers outside this object):',
    JSON.stringify(payload, null, 2),
  ].join('\n')
}

function validateInsightsOutput(raw) {
  if (!raw || typeof raw !== 'object') {
    throw new AppError('Gemini AI returned an unexpected insights format.', 502)
  }

  const summary =
    typeof raw.summary === 'string' && raw.summary.trim()
      ? raw.summary.trim().slice(0, 420)
      : ''

  if (!summary) {
    throw new AppError('Gemini AI did not return a valid summary.', 502)
  }

  return {
    summary,
    positivePatterns: sanitizeStringArray(raw.positivePatterns, 3),
    decliningPatterns: sanitizeStringArray(raw.decliningPatterns, 3),
    bottlenecks: sanitizeStringArray(raw.bottlenecks, 3),
    deadlineObservations:
      typeof raw.deadlineObservations === 'string'
        ? raw.deadlineObservations.trim().slice(0, 300)
        : '',
    recommendations: sanitizeStringArray(raw.recommendations, 4),
    nextPeriodFocus:
      typeof raw.nextPeriodFocus === 'string'
        ? raw.nextPeriodFocus.trim().slice(0, 260)
        : '',
  }
}

export function getInsightsAiStatus() {
  const status = getGeminiStatus()
  return {
    available: status.available,
    provider: status.provider,
    model: status.model,
    message: status.available
      ? `AI productivity analysis enabled via Gemini (${status.model}).`
      : 'AI insights are unavailable because GEMINI_API_KEY is not configured on the server.',
  }
}

export async function generateAiProductivityInsights(userId, query = {}) {
  const status = getGeminiStatus()
  if (!status.available) {
    return {
      available: false,
      insufficientData: false,
      provider: null,
      model: null,
      message:
        'AI insights are unavailable because GEMINI_API_KEY is not configured on the server.',
      insights: null,
    }
  }

  const analytics = await getProductivityInsights(userId, query)

  if (!analytics.dataQuality.hasEnoughHistoryForAi) {
    return {
      available: true,
      insufficientData: true,
      provider: status.provider,
      model: status.model,
      periodLabel: analytics.range.label,
      message:
        'Not enough activity in this period yet to generate reliable AI insights. Add or complete at least 2 tasks (or scheduled slots) and try again.',
      insights: null,
    }
  }

  const activeTasks = await Task.find({
    userId,
    status: { $ne: 'Completed' },
    dueAt: { $ne: null },
  })
    .select('title priority dueAt category')
    .sort({ dueAt: 1 })
    .limit(12)
    .lean()

  const todayStr = analytics.range.todayStr
  const taskExamples = {
    overdueTasks: activeTasks
      .filter((t) => new Date(t.dueAt).toISOString().slice(0, 10) < todayStr)
      .slice(0, 5)
      .map((t) => ({
        title: t.title,
        priority: t.priority,
        dueDate: new Date(t.dueAt).toISOString().slice(0, 10),
      })),
    upcomingTasks: activeTasks
      .filter((t) => new Date(t.dueAt).toISOString().slice(0, 10) >= todayStr)
      .slice(0, 5)
      .map((t) => ({
        title: t.title,
        priority: t.priority,
        dueDate: new Date(t.dueAt).toISOString().slice(0, 10),
      })),
  }

  const result = await generateGeminiJson({
    systemInstruction: SYSTEM_INSTRUCTION,
    prompt: buildInsightsPrompt(analytics, taskExamples),
    temperature: 0.2,
  })

  return {
    available: true,
    insufficientData: false,
    provider: result.provider,
    model: result.model,
    periodLabel: analytics.range.label,
    generatedAt: new Date().toISOString(),
    message: 'AI interpretation generated from your factual metrics.',
    insights: validateInsightsOutput(result.data),
  }
}
