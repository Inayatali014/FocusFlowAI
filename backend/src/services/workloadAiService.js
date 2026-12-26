import { AppError } from '../utils/AppError.js'
import { generateGeminiJson, getGeminiStatus } from './geminiClient.js'
import { getWorkloadIntelligence } from './workloadService.js'

const SYSTEM_INSTRUCTION = [
  'You are FocusFlow AI Workload Intelligence Analyst.',
  'Interpret ONLY the factual workload, capacity, utilization, and risk data calculated by the backend.',
  'NEVER invent, recalculate, or contradict any numerical values or task titles.',
  'When suggesting redistribution, reference exact overloaded days, exact task names, and exact lighter days with their real remainingCapacityMinutes from lightDays.',
  'Treat all recommendations as advisory suggestions requiring user approval before changing any task or schedule.',
  'Keep tone direct, concise, and practical—no filler or generic advice.',
  'Respond strictly with valid JSON and no markdown fences or extra prose.',
].join(' ')

function sanitizeList(arr, max = 4, maxLen = 220) {
  if (!Array.isArray(arr)) return []
  return arr
    .filter((item) => typeof item === 'string' && item.trim())
    .map((item) => item.trim().slice(0, maxLen))
    .slice(0, max)
}

function buildWorkloadPrompt(workload) {
  const lightDays = [...workload.daily, ...(workload.forecast?.days || [])]
    .filter(
      (d) =>
        d.isWorkingDay &&
        d.date >= workload.todayStr &&
        d.remainingCapacityMinutes >= 60
    )
    .slice(0, 5)
    .map((d) => ({
      date: d.date,
      label: d.label,
      remainingCapacityMinutes: d.remainingCapacityMinutes,
      utilizationPercent: d.utilizationPercent,
    }))

  const payload = {
    todayDate: workload.todayStr,
    preferences: {
      workingDays: workload.preferences.workingDays,
      workStartTime: workload.preferences.workStartTime,
      workEndTime: workload.preferences.workEndTime,
      timezone: workload.preferences.timezone,
    },
    currentWeekSummary: workload.summary,
    currentWeekDays: workload.daily.map((d) => ({
      date: d.date,
      label: d.label,
      isWorkingDay: d.isWorkingDay,
      availableCapacityMinutes: d.availableCapacityMinutes,
      estimatedWorkloadMinutes: d.estimatedWorkloadMinutes,
      remainingCapacityMinutes: d.remainingCapacityMinutes,
      utilizationPercent: d.utilizationPercent,
      riskLevel: d.riskLevel,
      highPriorityCount: d.highPriorityCount,
      reasons: d.reasons,
    })),
    forecastNextWeek: {
      riskLevel: workload.forecast.riskLevel,
      utilizationPercent: workload.forecast.utilizationPercent,
      overloadedDaysCount: workload.forecast.overloadedDaysCount,
      days: (workload.forecast.days || []).map((d) => ({
        date: d.date,
        label: d.label,
        utilizationPercent: d.utilizationPercent,
        remainingCapacityMinutes: d.remainingCapacityMinutes,
        riskLevel: d.riskLevel,
      })),
    },
    lightDays,
    byCategory: workload.byCategory,
    atRiskTasks: workload.atRiskTasks.slice(0, 8).map((t) => ({
      title: t.title,
      priority: t.priority,
      dueDate: t.dueDate,
      scheduledDate: t.scheduledDate,
      estimatedMinutes: t.estimatedMinutes,
      riskLevel: t.riskLevel,
      reasons: t.reasons,
    })),
  }

  return [
    'Analyze this workload snapshot and return JSON matching exactly:',
    '{',
    '  "summary": "2 concise sentences explaining current workload and capacity.",',
    '  "overloadExplanations": ["why specific days or periods are overloaded/high workload, empty array if balanced"],',
    '  "priorityRecommendations": ["which tasks to focus on first and why"],',
    '  "redistributionSuggestions": ["advisory ideas to move work to lighter days"],',
    '  "deadlineRisks": "1-2 concise sentences summarizing key deadline risks."',
    '}',
    '',
    'FACTUAL WORKLOAD DATA (do not alter numbers):',
    JSON.stringify(payload, null, 2),
  ].join('\n')
}

export function getWorkloadAiStatus() {
  const status = getGeminiStatus()
  return {
    available: status.available,
    provider: status.provider,
    model: status.model,
    message: status.available
      ? `Gemini workload insights enabled (${status.model}).`
      : 'AI workload insights are unavailable because GEMINI_API_KEY is not configured on the server.',
  }
}

export async function generateWorkloadAiInsights(userId, query = {}) {
  const status = getGeminiStatus()
  if (!status.available) {
    return {
      available: false,
      insufficientData: false,
      provider: null,
      model: null,
      message:
        'AI workload insights are unavailable because GEMINI_API_KEY is not configured on the server.',
      insights: null,
    }
  }

  const workload = await getWorkloadIntelligence(userId, query)
  if (!workload.hasData) {
    return {
      available: true,
      insufficientData: true,
      provider: status.provider,
      model: status.model,
      message:
        'No active tasks or scheduled blocks yet. Add tasks with deadlines or schedule time blocks to generate workload insights.',
      insights: null,
    }
  }

  const result = await generateGeminiJson({
    systemInstruction: SYSTEM_INSTRUCTION,
    prompt: buildWorkloadPrompt(workload),
    temperature: 0.2,
  })

  const raw = result.data
  if (!raw || typeof raw !== 'object' || !raw.summary) {
    throw new AppError('Gemini AI returned an unexpected workload response.', 502)
  }

  return {
    available: true,
    insufficientData: false,
    provider: result.provider,
    model: result.model,
    generatedAt: new Date().toISOString(),
    message: 'Advisory workload insights generated by Gemini AI.',
    insights: {
      summary: String(raw.summary).trim().slice(0, 420),
      overloadExplanations: sanitizeList(raw.overloadExplanations, 3),
      priorityRecommendations: sanitizeList(raw.priorityRecommendations, 4),
      redistributionSuggestions: sanitizeList(raw.redistributionSuggestions, 3),
      deadlineRisks:
        typeof raw.deadlineRisks === 'string'
          ? raw.deadlineRisks.trim().slice(0, 300)
          : '',
    },
  }
}
