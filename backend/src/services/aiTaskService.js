import { SchedulingPreference, Task } from '../models/index.js'
import { TASK_CATEGORIES, TASK_PRIORITIES } from '../models/Task.js'
import { AppError } from '../utils/AppError.js'
import { generateGeminiJson, getGeminiStatus } from './geminiClient.js'
import { getTodayDateStr } from './schedulingEngine.js'

export function getAiTaskStatus() {
  const status = getGeminiStatus()
  return {
    available: status.available,
    provider: status.provider,
    model: status.model,
    message: status.available
      ? `AI task suggestions enabled via Gemini (${status.model}).`
      : 'AI suggestions are unavailable because GEMINI_API_KEY is not configured on the server.',
  }
}

function buildTaskSuggestionPrompt({ title, description, dueDate, context }) {
  return [
    'Analyze this task using the user context below and recommend:',
    `1. category (strictly one of: ${TASK_CATEGORIES.join(', ')})`,
    `2. priority (strictly one of: ${TASK_PRIORITIES.join(', ')}. Judge urgency strictly against todayDate=${context.todayStr}: due within 24h or overdue -> High/Urgent; no deadline -> judge by impact keywords, usually Medium/Low)`,
    '3. estimatedMinutes (realistic integer multiple of 5 between 15 and 240: quick reply/check-in 15-20m, routine task 30-45m, focused work 60-90m, deep technical/creative deliverable 120-240m)',
    '4. suggestedSubtasks (array of 0 to 4 concrete, actionable steps if estimatedMinutes >= 45 or task is multi-step; otherwise [])',
    '5. rationale (1 concise, direct sentence referencing the deadline or workload context when relevant — no fluff)',
    '',
    'Respond with JSON matching exactly:',
    '{ "category": "...", "priority": "...", "estimatedMinutes": 45, "suggestedSubtasks": ["..."], "rationale": "..." }',
    '',
    'USER CONTEXT:',
    JSON.stringify(context),
    '',
    'TASK:',
    `Title: ${title}`,
    `Description: ${description || '(none)'}`,
    `Due date: ${dueDate || '(none)'}`,
  ].join('\n')
}

function validateAiOutput(parsed) {
  if (!parsed || typeof parsed !== 'object') {
    throw new AppError('AI provider returned an unexpected response.', 502)
  }

  const category = TASK_CATEGORIES.includes(parsed.category)
    ? parsed.category
    : null
  const priority = TASK_PRIORITIES.includes(parsed.priority)
    ? parsed.priority
    : null
  const rawMinutes = Number(parsed.estimatedMinutes)
  const estimatedMinutes =
    Number.isFinite(rawMinutes) && rawMinutes >= 5 && rawMinutes <= 480
      ? Math.max(5, Math.min(480, Math.round(rawMinutes / 5) * 5))
      : null
  const suggestedSubtasks = Array.isArray(parsed.suggestedSubtasks)
    ? parsed.suggestedSubtasks
        .filter((item) => typeof item === 'string' && item.trim())
        .map((item) => item.trim().slice(0, 140))
        .slice(0, 4)
    : []
  const rationale =
    typeof parsed.rationale === 'string'
      ? parsed.rationale.trim().slice(0, 240)
      : ''

  if (!category && !priority && !estimatedMinutes) {
    throw new AppError(
      'Gemini AI did not return valid task suggestions.',
      502
    )
  }

  return {
    category,
    priority,
    estimatedMinutes,
    suggestedSubtasks,
    rationale,
  }
}

async function loadUserTaskContext(userId) {
  if (!userId) {
    return {
      todayStr: getTodayDateStr('UTC'),
      timezone: 'UTC',
      activeTasksCount: 0,
      overdueTasksCount: 0,
      highPriorityActiveCount: 0,
    }
  }

  const [pref, activeTasks] = await Promise.all([
    SchedulingPreference.findOne({ userId }).select('timezone').lean(),
    Task.find({ userId, status: { $ne: 'Completed' } })
      .select('priority dueAt category')
      .lean(),
  ])

  const timezone = pref?.timezone || 'UTC'
  const todayStr = getTodayDateStr(timezone)
  let overdueTasksCount = 0
  let highPriorityActiveCount = 0
  const categoryCounts = {}

  for (const t of activeTasks) {
    const cat = t.category || 'Other'
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1
    if (t.priority === 'High' || t.priority === 'Urgent') {
      highPriorityActiveCount += 1
    }
    if (t.dueAt && new Date(t.dueAt).toISOString().slice(0, 10) < todayStr) {
      overdueTasksCount += 1
    }
  }

  return {
    todayStr,
    timezone,
    activeTasksCount: activeTasks.length,
    overdueTasksCount,
    highPriorityActiveCount,
    categoryCounts,
  }
}

export async function generateTaskSuggestions(payload = {}, userId = null) {
  const title = String(payload.title ?? '').trim()
  const description = String(payload.description ?? '').trim()
  const dueDate = String(payload.dueDate ?? '').trim()

  if (!title) {
    throw new AppError(
      'Enter a task title before requesting AI suggestions.',
      400
    )
  }

  const status = getGeminiStatus()
  if (!status.available) {
    return {
      available: false,
      provider: null,
      model: null,
      message:
        'AI suggestions are unavailable because GEMINI_API_KEY is not configured on the server.',
      suggestions: null,
    }
  }

  const context = await loadUserTaskContext(userId)

  const result = await generateGeminiJson({
    systemInstruction:
      'You are FocusFlow AI, a precise, practical productivity assistant. Base urgency on the provided todayDate and due date. Return strictly valid JSON with no markdown fences or extra commentary.',
    prompt: buildTaskSuggestionPrompt({ title, description, dueDate, context }),
    temperature: 0.2,
  })

  return {
    available: true,
    provider: result.provider,
    model: result.model,
    message: 'Optional AI suggestions generated by Gemini.',
    suggestions: validateAiOutput(result.data),
  }
}
