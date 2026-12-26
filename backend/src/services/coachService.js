import crypto from 'node:crypto'
import mongoose from 'mongoose'
import {
  CoachConversation,
  ScheduleBlock,
  Task,
  User,
} from '../models/index.js'
import { TASK_CATEGORIES, TASK_PRIORITIES } from '../models/Task.js'
import { AppError } from '../utils/AppError.js'
import { toSafeUser } from '../utils/userSerializer.js'
import { generateGeminiJson, getGeminiStatus } from './geminiClient.js'
import { getProductivityInsights } from './insightsService.js'
import { getDaySchedule, scheduleTask } from './plannerService.js'
import {
  addDays,
  intervalsOverlap,
  isValidDateStr,
  isValidTimeStr,
  localDateTimeToUtc,
  timeToMinutes,
} from './schedulingEngine.js'
import { addSubtask, createTask, updateTask } from './taskService.js'
import {
  classifyRiskLevel,
  getWorkloadIntelligence,
} from './workloadService.js'

const ALLOWED_ACTION_TYPES = new Set([
  'create_task',
  'update_priority',
  'update_deadline',
  'schedule_task',
  'add_subtasks',
])

const COACH_SYSTEM_INSTRUCTION = `You are the FocusFlow AI Productivity Coach.
You help authenticated users make concrete decisions using their real tasks, schedule, productivity trends, workload capacity, and goals.

STRICT RULES:
1. Rely ONLY on the factual context JSON provided by the backend. NEVER invent numbers, completion rates, focus hours, trends, or task titles.
2. If a metric or source is unavailable (e.g., tracked focus sessions hasData=false, or no scheduled history), state that explicitly in one short phrase.
3. Lead directly with the answer using exact task titles, dates, times, and numbers from context. NO filler intros ("Great question!", "I'd be happy to help!"), NO generic motivational fluff, NO repetitive paragraphs.
4. Keep "reply" concise and crisp (bullet points or 2-4 tight sentences unless the user asks for depth).
5. For recommendations (max 3), explain concretely what to do, why based on the user's real data, the benefit, and the next step.
6. For proposedActions (max 3), ONLY use supported types:
   - "create_task": { title, description?, category?, priority?, estimatedMinutes?, dueDate? }
   - "update_priority": { taskId, priority }
   - "update_deadline": { taskId, dueDate } (YYYY-MM-DD)
   - "schedule_task": { taskId, date, startTime, endTime } (YYYY-MM-DD, HH:MM — ONLY for tasks where isScheduled=false, matching estimatedMinutes, avoiding conflicts in upcomingSchedule)
   - "add_subtasks": { taskId, subtasks: string[] }
   ONLY use exact taskId values from context.tasks. Never fabricate IDs.
7. Return valid JSON ONLY matching:
{
  "reply": "string",
  "recommendations": [{ "title": "string", "why": "string", "benefit": "string", "actionHint": "string" }],
  "proposedActions": [{ "type": "...", "label": "short button label", "summary": "exact change description", "payload": {} }]
}
Use empty arrays when no recommendations or actions are genuinely warranted.`

function assertObjectId(id, label = 'identifier') {
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${label}.`, 400)
  }
}

function dateInTimezone(dateValue, timezone) {
  if (!dateValue) return null
  const dt = new Date(dateValue)
  if (Number.isNaN(dt.getTime())) return null
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone || 'UTC',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(dt)
  } catch {
    return dt.toISOString().slice(0, 10)
  }
}

function formatConversationSummary(doc) {
  const lastMsg =
    Array.isArray(doc.messages) && doc.messages.length > 0
      ? doc.messages[doc.messages.length - 1]
      : null
  return {
    id: String(doc._id),
    title: doc.title || 'New coaching chat',
    messageCount: Array.isArray(doc.messages) ? doc.messages.length : 0,
    lastMessagePreview: lastMsg
      ? String(lastMsg.content || '').slice(0, 90)
      : '',
    updatedAt: doc.updatedAt,
    createdAt: doc.createdAt,
  }
}

function formatConversationFull(doc) {
  return {
    id: String(doc._id),
    title: doc.title || 'New coaching chat',
    messages: (doc.messages || []).map((msg) => ({
      id: String(msg._id),
      role: msg.role,
      content: msg.content,
      recommendations: Array.isArray(msg.recommendations)
        ? msg.recommendations
        : [],
      proposedActions: Array.isArray(msg.proposedActions)
        ? msg.proposedActions
        : [],
      createdAt: msg.createdAt,
    })),
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  }
}

function computeGoalProgress(userDoc, allTasks, todaySchedule, workload) {
  const timezone = workload?.preferences?.timezone || 'UTC'
  const todayStr = workload?.todayStr || dateInTimezone(new Date(), timezone)
  const weekStart = workload?.range?.startDate || todayStr
  const weekEnd = workload?.range?.endDate || todayStr

  const dailyTaskGoal = userDoc?.dailyTaskGoal ?? 3
  const weeklyTaskGoal = userDoc?.weeklyTaskGoal ?? 10
  const dailyFocusGoalMinutes = userDoc?.dailyFocusGoalMinutes ?? 300

  let completedToday = 0
  let completedThisWeek = 0

  for (const task of allTasks) {
    if (task.status !== 'Completed') continue
    const completedDate = task.completedAt
      ? dateInTimezone(task.completedAt, timezone)
      : null
    if (!completedDate) continue
    if (completedDate === todayStr) completedToday += 1
    if (completedDate >= weekStart && completedDate <= weekEnd) {
      completedThisWeek += 1
    }
  }

  const todayScheduledFocusMinutes = (todaySchedule?.items || [])
    .filter((item) => item.blockType === 'Focus Session' || item.itemType === 'task')
    .reduce((sum, item) => sum + (item.durationMinutes || 0), 0)

  const todayCapacityMinutes =
    workload?.daily?.find((d) => d.date === todayStr)?.availableCapacityMinutes ?? 0
  const weekCapacityMinutes = workload?.summary?.availableCapacityMinutes ?? 0
  const activeTasksCount = workload?.summary?.activeTasksCount ?? 0

  const realismWarnings = []
  if (dailyFocusGoalMinutes > todayCapacityMinutes && todayCapacityMinutes > 0) {
    realismWarnings.push(
      `Your daily focus goal (${Math.round(dailyFocusGoalMinutes / 60 * 10) / 10}h) exceeds today's available working capacity (${Math.round(todayCapacityMinutes / 60 * 10) / 10}h).`
    )
  }
  const weekRemainingCapacityHours = Math.round(weekCapacityMinutes / 60 * 10) / 10
  if (workload?.summary?.riskLevel === 'Overloaded') {
    realismWarnings.push(
      `Your current week is overloaded (${workload.summary.utilizationPercent}% of ${weekRemainingCapacityHours}h capacity). Consider moderating task goals or deferring lower-priority items.`
    )
  }
  const remainingWeeklyNeeded = Math.max(0, weeklyTaskGoal - completedThisWeek)
  if (remainingWeeklyNeeded > activeTasksCount && activeTasksCount > 0) {
    realismWarnings.push(
      `You need ${remainingWeeklyNeeded} more completed tasks to hit your weekly goal, but only ${activeTasksCount} active tasks remain.`
    )
  }

  return {
    dailyTaskGoal,
    weeklyTaskGoal,
    dailyFocusGoalMinutes,
    completedToday,
    completedThisWeek,
    dailyTaskPercent: Math.min(
      100,
      Math.round((completedToday / Math.max(1, dailyTaskGoal)) * 100)
    ),
    weeklyTaskPercent: Math.min(
      100,
      Math.round((completedThisWeek / Math.max(1, weeklyTaskGoal)) * 100)
    ),
    todayScheduledFocusMinutes,
    todayFocusPercent: Math.min(
      100,
      Math.round(
        (todayScheduledFocusMinutes / Math.max(1, dailyFocusGoalMinutes)) * 100
      )
    ),
    focusNote: 'Based on scheduled focus blocks today (not live timer tracking).',
    isRealistic: realismWarnings.length === 0,
    realismWarnings,
  }
}

export async function buildCoachContext(userId) {
  const [userDoc, insights, workload, todaySchedule, allTasks] =
    await Promise.all([
      User.findById(userId).lean(),
      getProductivityInsights(userId, { period: 'week' }),
      getWorkloadIntelligence(userId),
      getDaySchedule(userId),
      Task.find({ userId })
        .select(
          'title description category priority status dueAt completedAt estimatedMinutes subtasks createdAt'
        )
        .sort({ status: 1, dueAt: 1, createdAt: -1 })
        .lean(),
    ])

  const todayStr = workload.todayStr
  const tomorrowStr = addDays(todayStr, 1)
  const dayAfterStr = addDays(todayStr, 2)

  // Fetch upcoming 3 days of blocks cleanly (including today) + all scheduled task IDs
  const [upcomingBlocks, scheduledTaskLinks] = await Promise.all([
    ScheduleBlock.find({
      userId,
      date: { $gte: todayStr, $lte: dayAfterStr },
    })
      .select('itemType taskId title blockType date startTime endTime startMinutes endMinutes status fixed')
      .sort({ date: 1, startMinutes: 1 })
      .lean(),
    ScheduleBlock.find({
      userId,
      itemType: 'task',
      taskId: { $ne: null },
    })
      .select('taskId date startTime endTime')
      .lean(),
  ])

  const scheduledByTaskId = new Map(
    scheduledTaskLinks.map((b) => [String(b.taskId), b])
  )

  const activeTasks = allTasks.filter((t) => t.status !== 'Completed')
  const completedTasks = allTasks.filter((t) => t.status === 'Completed')
  const goals = computeGoalProgress(userDoc, allTasks, todaySchedule, workload)

  const compactTasks = activeTasks.slice(0, 25).map((t) => {
    const id = String(t._id)
    const link = scheduledByTaskId.get(id)
    const dueDate = t.dueAt ? new Date(t.dueAt).toISOString().slice(0, 10) : null
    return {
      id,
      title: t.title,
      category: t.category,
      priority: t.priority,
      status: t.status,
      dueDate,
      isOverdue: Boolean(dueDate && dueDate < todayStr),
      estimatedMinutes: t.estimatedMinutes || 45,
      isScheduled: Boolean(link),
      scheduledDate: link?.date || null,
      scheduledTime: link ? `${link.startTime}–${link.endTime}` : null,
      subtaskCount: Array.isArray(t.subtasks) ? t.subtasks.length : 0,
      subtasksCompleted: Array.isArray(t.subtasks)
        ? t.subtasks.filter((s) => s.completed).length
        : 0,
    }
  })

  const recentlyCompleted = [...completedTasks]
    .sort((a, b) => new Date(b.completedAt || 0) - new Date(a.completedAt || 0))
    .slice(0, 5)
    .map((t) => ({
      title: t.title,
      completedDate: t.completedAt
        ? dateInTimezone(t.completedAt, workload.preferences.timezone)
        : null,
    }))

  const compactScheduleToday = (todaySchedule.items || []).map((item) => ({
    id: item.id,
    taskId: item.taskId || null,
    title: item.title,
    itemType: item.itemType,
    blockType: item.blockType,
    startTime: item.startTime,
    endTime: item.endTime,
    durationMinutes: item.durationMinutes,
    status: item.status,
  }))

  const upcomingSchedule = upcomingBlocks
    .filter((b) => b.date === tomorrowStr || b.date === dayAfterStr)
    .map((b) => ({
      date: b.date,
      title: b.title,
      itemType: b.itemType,
      blockType: b.blockType,
      startTime: b.startTime,
      endTime: b.endTime,
      status: b.status,
      fixed: Boolean(b.fixed),
    }))

  return {
    user: toSafeUser(userDoc),
    todayStr,
    tomorrowStr,
    timezone: workload.preferences.timezone,
    preferences: workload.preferences,
    goals,
    tasksSummary: {
      total: allTasks.length,
      active: activeTasks.length,
      completed: completedTasks.length,
      completedToday: goals.completedToday,
      completedThisWeek: goals.completedThisWeek,
      overdue: workload.summary.overdueTasksCount,
      approaching: workload.summary.approachingDeadlineCount,
      highPriorityActive: workload.summary.highPriorityActiveCount,
      unscheduledNoDue: workload.summary.unscheduledNoDueCount,
    },
    tasks: compactTasks,
    recentlyCompleted,
    scheduleToday: compactScheduleToday,
    upcomingSchedule,
    freeSlotsToday: (todaySchedule.freeSlots || []).slice(0, 6),
    conflictsToday: (todaySchedule.conflicts || []).map((c) => ({
      type: c.type,
      severity: c.severity,
      message: c.message,
    })),
    insights: {
      periodLabel: insights.range.label,
      overview: insights.overview,
      comparison: insights.comparison,
      deadlinePerformance: insights.deadlinePerformance,
      scheduleAdherence: {
        hasData: insights.scheduleAdherence.hasData,
        plannedTasks: insights.scheduleAdherence.plannedTasks,
        completedPlannedTasks: insights.scheduleAdherence.completedPlannedTasks,
        incompletePlannedTasks: insights.scheduleAdherence.incompletePlannedTasks,
        adherenceRate: insights.scheduleAdherence.adherenceRate,
        note: insights.scheduleAdherence.note,
      },
      focusAnalysis: {
        hasData: insights.focusAnalysis.hasData,
        totalTrackedMinutes: insights.focusAnalysis.totalTrackedMinutes || 0,
        note:
          insights.focusAnalysis.note ||
          'No live tracked focus session records exist yet.',
      },
    },
    workload: {
      summary: workload.summary,
      daily: (workload.daily || []).map((d) => ({
        date: d.date,
        label: d.label,
        weekday: d.weekday,
        estimatedWorkloadMinutes: d.estimatedWorkloadMinutes,
        availableCapacityMinutes: d.availableCapacityMinutes,
        remainingCapacityMinutes: d.remainingCapacityMinutes,
        utilizationPercent: d.utilizationPercent,
        riskLevel: d.riskLevel,
      })),
      forecastSummary: {
        riskLevel: workload.forecast.riskLevel,
        utilizationPercent: workload.forecast.utilizationPercent,
        overloadedDaysCount: workload.forecast.overloadedDaysCount,
        availableCapacityMinutes: workload.forecast.availableCapacityMinutes,
        totalEstimatedWorkloadMinutes:
          workload.forecast.totalEstimatedWorkloadMinutes,
      },
      atRiskTasks: (workload.atRiskTasks || []).slice(0, 6),
    },
  }
}

function buildSuggestedQuestions(context) {
  const questions = ['What should I focus on today?']
  if (context.tasksSummary.overdue > 0) {
    questions.push('Am I falling behind on any important tasks?')
  }
  if (
    context.workload.summary.riskLevel === 'Overloaded' ||
    context.workload.summary.overloadedDaysCount > 0
  ) {
    questions.push('Why does my upcoming week look overloaded?')
    questions.push('How can I distribute my workload more effectively?')
  } else {
    questions.push('Which tasks should I prioritize this week?')
    questions.push('Help me create a realistic plan for tomorrow.')
  }
  questions.push('How has my productivity changed recently?')
  questions.push('What should I improve this week?')
  return questions.slice(0, 5)
}

function buildQuickInsights(context) {
  const items = []
  if (context.tasksSummary.overdue > 0) {
    items.push({
      id: 'quick-overdue',
      severity: 'critical',
      title: `${context.tasksSummary.overdue} overdue ${context.tasksSummary.overdue === 1 ? 'task needs' : 'tasks need'} attention`,
      why: 'Overdue tasks carry forward into today and compete with newly scheduled work.',
      benefit: 'Clearing or rescheduling them restores an accurate daily capacity view.',
      actionHint: 'Ask the coach to help reprioritize or reschedule overdue items.',
      prompt: 'Am I falling behind on any important tasks and what should I tackle first?',
    })
  }
  if (context.workload.summary.riskLevel !== 'Balanced') {
    items.push({
      id: 'quick-workload',
      severity:
        context.workload.summary.riskLevel === 'Overloaded'
          ? 'critical'
          : 'warning',
      title: `This week is ${context.workload.summary.riskLevel.toLowerCase()} (${context.workload.summary.utilizationPercent}%)`,
      why: `Estimated effort is ${Math.round((context.workload.summary.totalEstimatedWorkloadMinutes / 60) * 10) / 10}h against ${Math.round((context.workload.summary.availableCapacityMinutes / 60) * 10) / 10}h working capacity.`,
      benefit: 'Spreading non-urgent tasks across lighter days protects deep focus time.',
      actionHint: 'Test moving a task using the What-If panel or ask for a rebalance plan.',
      prompt: 'Why is my week at risk of overload and how can I distribute work better?',
    })
  }
  if (context.conflictsToday.length > 0) {
    items.push({
      id: 'quick-conflict',
      severity: 'warning',
      title: `${context.conflictsToday.length} scheduling ${context.conflictsToday.length === 1 ? 'conflict' : 'conflicts'} today`,
      why: context.conflictsToday[0].message,
      benefit: 'Resolving overlaps keeps your plan executable without context-switching.',
      actionHint: 'Open Smart Planner or ask the coach to propose an alternative slot.',
      prompt: 'How should I resolve my scheduling conflicts today?',
    })
  }
  if (items.length === 0 && context.tasksSummary.active > 0) {
    items.push({
      id: 'quick-steady',
      severity: 'positive',
      title: 'Workload is balanced right now',
      why: `${context.tasksSummary.active} active ${context.tasksSummary.active === 1 ? 'task fits' : 'tasks fit'} within your available capacity (${context.workload.summary.utilizationPercent}%).`,
      benefit: 'Good opportunity to advance high-priority work ahead of deadlines.',
      actionHint: 'Ask the coach to turn your top priority into a focused plan for today.',
      prompt: 'What should I focus on today to make the strongest progress?',
    })
  }
  return items.slice(0, 3)
}

export async function getCoachOverview(userId) {
  const [context, convDocs] = await Promise.all([
    buildCoachContext(userId),
    CoachConversation.find({ userId })
      .sort({ updatedAt: -1 })
      .limit(15)
      .lean(),
  ])

  return {
    goals: context.goals,
    quickInsights: buildQuickInsights(context),
    suggestedQuestions: buildSuggestedQuestions(context),
    aiStatus: getGeminiStatus(),
    contextSummary: {
      todayStr: context.todayStr,
      activeTasksCount: context.tasksSummary.active,
      overdueTasksCount: context.tasksSummary.overdue,
      workloadRiskLevel: context.workload.summary.riskLevel,
      utilizationPercent: context.workload.summary.utilizationPercent,
      completionRate: context.insights.overview.completionRate,
      hasFocusTracking: context.insights.focusAnalysis.hasData,
    },
    conversations: convDocs.map(formatConversationSummary),
  }
}

export async function updateCoachGoals(userId, payload = {}) {
  const updates = {}

  if (payload.dailyTaskGoal !== undefined) {
    const val = Number(payload.dailyTaskGoal)
    if (!Number.isInteger(val) || val < 1 || val > 30) {
      throw new AppError('Daily task goal must be a whole number between 1 and 30.', 400)
    }
    updates.dailyTaskGoal = val
  }

  if (payload.weeklyTaskGoal !== undefined) {
    const val = Number(payload.weeklyTaskGoal)
    if (!Number.isInteger(val) || val < 1 || val > 150) {
      throw new AppError('Weekly task goal must be a whole number between 1 and 150.', 400)
    }
    updates.weeklyTaskGoal = val
  }

  if (payload.dailyFocusGoalMinutes !== undefined) {
    const val = Number(payload.dailyFocusGoalMinutes)
    if (!Number.isFinite(val) || val < 30 || val > 960) {
      throw new AppError('Daily focus goal must be between 30 and 960 minutes.', 400)
    }
    updates.dailyFocusGoalMinutes = Math.round(val)
  } else if (payload.dailyFocusGoalHours !== undefined) {
    const hours = Number(payload.dailyFocusGoalHours)
    if (!Number.isFinite(hours) || hours < 0.5 || hours > 16) {
      throw new AppError('Daily focus goal must be between 0.5 and 16 hours.', 400)
    }
    updates.dailyFocusGoalMinutes = Math.round(hours * 60)
  }

  if (Object.keys(updates).length === 0) {
    throw new AppError('Provide at least one goal field to update.', 400)
  }

  const saved = await User.findByIdAndUpdate(
    userId,
    { $set: updates },
    { new: true, runValidators: true }
  )
  if (!saved) {
    throw new AppError('User not found.', 404)
  }

  const [workload, todaySchedule, allTasks] = await Promise.all([
    getWorkloadIntelligence(userId),
    getDaySchedule(userId),
    Task.find({ userId }).select('status completedAt').lean(),
  ])

  return {
    user: toSafeUser(saved),
    goals: computeGoalProgress(saved, allTasks, todaySchedule, workload),
  }
}

export async function listConversations(userId) {
  const docs = await CoachConversation.find({ userId })
    .sort({ updatedAt: -1 })
    .limit(25)
    .lean()
  return docs.map(formatConversationSummary)
}

export async function createConversation(userId, title = 'New coaching chat') {
  const cleanTitle = String(title || 'New coaching chat').trim().slice(0, 120)
  const doc = await CoachConversation.create({
    userId,
    title: cleanTitle || 'New coaching chat',
    messages: [],
  })
  return formatConversationFull(doc)
}

export async function getConversation(userId, conversationId) {
  assertObjectId(conversationId, 'conversation ID')
  const doc = await CoachConversation.findOne({
    _id: conversationId,
    userId,
  }).lean()
  if (!doc) {
    throw new AppError('Conversation not found.', 404)
  }
  return formatConversationFull(doc)
}

export async function deleteConversation(userId, conversationId) {
  assertObjectId(conversationId, 'conversation ID')
  const deleted = await CoachConversation.findOneAndDelete({
    _id: conversationId,
    userId,
  })
  if (!deleted) {
    throw new AppError('Conversation not found.', 404)
  }
  return { id: String(deleted._id) }
}

function sanitizeRecommendations(raw) {
  if (!Array.isArray(raw)) return []
  return raw
    .slice(0, 3)
    .map((item) => ({
      title: String(item?.title || '').trim().slice(0, 120),
      why: String(item?.why || '').trim().slice(0, 300),
      benefit: String(item?.benefit || '').trim().slice(0, 240),
      actionHint: String(item?.actionHint || '').trim().slice(0, 200),
    }))
    .filter((item) => item.title.length > 0)
}

function sanitizeProposedActions(raw, taskIdMap, scheduleToday = []) {
  if (!Array.isArray(raw)) return []
  const actions = []

  for (const candidate of raw.slice(0, 3)) {
    const type = String(candidate?.type || '').trim()
    if (!ALLOWED_ACTION_TYPES.has(type)) continue

    const payload = candidate?.payload || {}
    let cleanPayload = null
    let fallbackLabel = 'Apply suggestion'
    let fallbackSummary = ''

    if (type === 'create_task') {
      const title = String(payload.title || '').trim().slice(0, 160)
      if (!title) continue
      const category = TASK_CATEGORIES.includes(payload.category)
        ? payload.category
        : 'Work'
      const priority = TASK_PRIORITIES.includes(payload.priority)
        ? payload.priority
        : 'Medium'
      const est = Number(payload.estimatedMinutes)
      const estimatedMinutes =
        Number.isFinite(est) && est >= 5 && est <= 720 ? Math.round(est) : 45
      const dueDate =
        payload.dueDate && isValidDateStr(String(payload.dueDate))
          ? String(payload.dueDate)
          : null

      cleanPayload = {
        title,
        description: String(payload.description || '').trim().slice(0, 600),
        category,
        priority,
        estimatedMinutes,
        dueDate,
      }
      fallbackLabel = 'Create task'
      fallbackSummary = `Create "${title}" (${priority}, ${estimatedMinutes}m${dueDate ? `, due ${dueDate}` : ''})`
    } else if (type === 'update_priority') {
      const taskId = String(payload.taskId || '').trim()
      const task = taskIdMap.get(taskId)
      if (!task || !TASK_PRIORITIES.includes(payload.priority)) continue
      cleanPayload = {
        taskId,
        taskTitle: task.title,
        priority: payload.priority,
      }
      fallbackLabel = `Set ${payload.priority}`
      fallbackSummary = `Change "${task.title}" priority to ${payload.priority}`
    } else if (type === 'update_deadline') {
      const taskId = String(payload.taskId || '').trim()
      const task = taskIdMap.get(taskId)
      const dueDate = String(payload.dueDate || '').trim()
      if (!task || !isValidDateStr(dueDate)) continue
      cleanPayload = {
        taskId,
        taskTitle: task.title,
        dueDate,
      }
      fallbackLabel = 'Update deadline'
      fallbackSummary = `Move "${task.title}" deadline to ${dueDate}`
    } else if (type === 'schedule_task') {
      const taskId = String(payload.taskId || '').trim()
      const task = taskIdMap.get(taskId)
      const date = String(payload.date || '').trim()
      const startTime = String(payload.startTime || '').trim()
      const endTime = String(payload.endTime || '').trim()
      const startMin = timeToMinutes(startTime)
      const endMin = timeToMinutes(endTime)
      if (
        !task ||
        task.isScheduled ||
        !isValidDateStr(date) ||
        !isValidTimeStr(startTime) ||
        !isValidTimeStr(endTime) ||
        startMin === null ||
        endMin === null ||
        endMin <= startMin ||
        endMin - startMin < 5
      ) {
        continue
      }
      const hasTodayConflict = (scheduleToday || []).some((b) => {
        if (b.date && b.date !== date) return false
        const bStart = timeToMinutes(b.startTime)
        const bEnd = timeToMinutes(b.endTime)
        return (
          bStart !== null &&
          bEnd !== null &&
          intervalsOverlap(startMin, endMin, bStart, bEnd)
        )
      })
      if (hasTodayConflict) {
        continue
      }
      cleanPayload = {
        taskId,
        taskTitle: task.title,
        date,
        startTime,
        endTime,
      }
      fallbackLabel = 'Schedule task'
      fallbackSummary = `Schedule "${task.title}" on ${date} from ${startTime} to ${endTime}`
    } else if (type === 'add_subtasks') {
      const taskId = String(payload.taskId || '').trim()
      const task = taskIdMap.get(taskId)
      const subtasks = Array.isArray(payload.subtasks)
        ? payload.subtasks
            .map((s) => String(s || '').trim().slice(0, 140))
            .filter(Boolean)
            .slice(0, 6)
        : []
      if (!task || subtasks.length === 0) continue
      cleanPayload = {
        taskId,
        taskTitle: task.title,
        subtasks,
      }
      fallbackLabel = 'Add subtasks'
      fallbackSummary = `Add ${subtasks.length} subtasks to "${task.title}"`
    }

    if (!cleanPayload) continue

    actions.push({
      id: crypto.randomUUID(),
      type,
      label: String(candidate?.label || fallbackLabel).trim().slice(0, 48),
      summary: String(candidate?.summary || fallbackSummary).trim().slice(0, 260),
      payload: cleanPayload,
      applied: false,
      appliedAt: null,
    })
  }

  return actions
}

export async function sendCoachMessage(userId, { conversationId, message }) {
  const cleanMessage = String(message || '').trim()
  if (!cleanMessage) {
    throw new AppError('Please enter a message for the coach.', 400)
  }
  if (cleanMessage.length > 2000) {
    throw new AppError('Message must be 2,000 characters or fewer.', 400)
  }

  let conversation = null
  if (conversationId) {
    assertObjectId(conversationId, 'conversation ID')
    conversation = await CoachConversation.findOne({
      _id: conversationId,
      userId,
    })
    if (!conversation) {
      throw new AppError('Conversation not found.', 404)
    }
  } else {
    conversation = new CoachConversation({
      userId,
      title: cleanMessage.slice(0, 60),
      messages: [],
    })
  }

  const context = await buildCoachContext(userId)
  const taskIdMap = new Map(context.tasks.map((t) => [t.id, t]))

  const recentHistory = conversation.messages.slice(-6).map((m) => ({
    role: m.role,
    content: String(m.content || '').slice(0, 500),
  }))

  const prompt = JSON.stringify(
    {
      userQuestion: cleanMessage,
      recentConversation: recentHistory,
      context,
    },
    null,
    2
  )

  const aiResult = await generateGeminiJson({
    systemInstruction: COACH_SYSTEM_INSTRUCTION,
    prompt,
    temperature: 0.25,
    timeoutMs: 25000,
  })

  const replyText = String(aiResult.data?.reply || '').trim()
  if (!replyText) {
    throw new AppError('Coach returned an empty response. Please try again.', 502)
  }

  const recommendations = sanitizeRecommendations(aiResult.data?.recommendations)
  const proposedActions = sanitizeProposedActions(
    aiResult.data?.proposedActions,
    taskIdMap,
    [
      ...context.scheduleToday.map((b) => ({ ...b, date: context.todayStr })),
      ...context.upcomingSchedule,
    ]
  )

  if (conversation.messages.length === 0) {
    conversation.title = cleanMessage.slice(0, 60)
  }

  conversation.messages.push({
    role: 'user',
    content: cleanMessage,
    recommendations: [],
    proposedActions: [],
  })

  conversation.messages.push({
    role: 'assistant',
    content: replyText,
    recommendations,
    proposedActions,
  })

  await conversation.save()

  return {
    conversation: formatConversationFull(conversation),
    model: aiResult.model,
    provider: aiResult.provider,
  }
}

export async function applyCoachAction(
  userId,
  { conversationId, messageId, actionId }
) {
  assertObjectId(conversationId, 'conversation ID')
  assertObjectId(messageId, 'message ID')

  if (!actionId) {
    throw new AppError('Action ID is required.', 400)
  }

  const conversation = await CoachConversation.findOne({
    _id: conversationId,
    userId,
  })
  if (!conversation) {
    throw new AppError('Conversation not found.', 404)
  }

  const message = conversation.messages.id(messageId)
  if (!message || message.role !== 'assistant') {
    throw new AppError('Assistant message not found.', 404)
  }

  const action = (message.proposedActions || []).find((a) => a.id === actionId)
  if (!action) {
    throw new AppError('Suggested action not found.', 404)
  }

  if (action.applied) {
    throw new AppError('This action has already been applied.', 409)
  }

  const payload = action.payload || {}
  let result = null

  if (action.type === 'create_task') {
    result = await createTask(userId, {
      title: payload.title,
      description: payload.description || '',
      category: payload.category || 'Work',
      priority: payload.priority || 'Medium',
      estimatedMinutes: payload.estimatedMinutes || 45,
      dueDate: payload.dueDate || null,
    })
  } else if (action.type === 'update_priority') {
    result = await updateTask(userId, payload.taskId, {
      priority: payload.priority,
    })
  } else if (action.type === 'update_deadline') {
    result = await updateTask(userId, payload.taskId, {
      dueDate: payload.dueDate,
    })
  } else if (action.type === 'schedule_task') {
    result = await scheduleTask(userId, {
      taskId: payload.taskId,
      date: payload.date,
      startTime: payload.startTime,
      endTime: payload.endTime,
      allowConflicts: false,
    })
  } else if (action.type === 'add_subtasks') {
    const updatedTasks = []
    for (const subtaskTitle of payload.subtasks || []) {
      updatedTasks.push(
        await addSubtask(userId, payload.taskId, { title: subtaskTitle })
      )
    }
    result = updatedTasks[updatedTasks.length - 1] || null
  } else {
    throw new AppError('Unsupported action type.', 400)
  }

  action.applied = true
  action.appliedAt = new Date()
  conversation.markModified('messages')
  await conversation.save()

  return {
    conversation: formatConversationFull(conversation),
    appliedAction: {
      id: action.id,
      type: action.type,
      label: action.label,
      applied: true,
      appliedAt: action.appliedAt,
    },
    result,
  }
}

export async function evaluateWhatIfScenario(userId, payload = {}) {
  const type = String(payload.type || '').trim()
  const workload = await getWorkloadIntelligence(userId)
  const allDays = [...(workload.daily || []), ...(workload.forecast?.days || [])]
  const dayByDate = new Map(allDays.map((d) => [d.date, d]))

  if (type === 'add_task') {
    const date =
      payload.date && isValidDateStr(String(payload.date))
        ? String(payload.date)
        : workload.todayStr
    const estMinutes = Math.round(Number(payload.estimatedMinutes) || 120)
    if (estMinutes < 5 || estMinutes > 720) {
      throw new AppError('Estimated duration must be between 5 and 720 minutes.', 400)
    }
    const day = dayByDate.get(date)
    if (!day) {
      throw new AppError(
        'Selected date is outside the current 14-day planning window.',
        400
      )
    }

    const beforeWorkload = day.estimatedWorkloadMinutes
    const afterWorkload = beforeWorkload + estMinutes
    const capacity = day.availableCapacityMinutes
    const afterUtil =
      capacity > 0
        ? Math.round((afterWorkload / capacity) * 100)
        : afterWorkload > 0
          ? 100
          : 0
    const afterRisk = classifyRiskLevel(
      afterUtil,
      afterWorkload,
      capacity,
      day.isWorkingDay
    )

    const warnings = []
    if (!day.isWorkingDay) {
      warnings.push(`${day.label} is outside your configured working days.`)
    }
    if (afterWorkload > capacity && capacity > 0) {
      warnings.push(
        `Exceeds ${day.label} capacity by ${afterWorkload - capacity} minutes.`
      )
    }

    return {
      type,
      hypothetical: true,
      summary: `Adding a ${estMinutes}m task on ${day.label} changes utilization from ${day.utilizationPercent}% to ${afterUtil}% (${afterRisk}).`,
      feasible: day.isWorkingDay && afterWorkload <= capacity,
      before: {
        label: day.label,
        workloadMinutes: beforeWorkload,
        capacityMinutes: capacity,
        utilizationPercent: day.utilizationPercent,
        riskLevel: day.riskLevel,
      },
      after: {
        label: day.label,
        workloadMinutes: afterWorkload,
        capacityMinutes: capacity,
        utilizationPercent: afterUtil,
        riskLevel: afterRisk,
      },
      deadlineImpact: 'No existing deadlines modified (hypothetical only).',
      warnings,
    }
  }

  if (type === 'move_task' || type === 'postpone_task') {
    assertObjectId(payload.taskId, 'task ID')
    const task = await Task.findOne({ _id: payload.taskId, userId }).lean()
    if (!task) {
      throw new AppError('Task not found.', 404)
    }
    if (task.status === 'Completed') {
      throw new AppError('Completed tasks cannot be simulated for rescheduling.', 400)
    }

    const linkedBlock = await ScheduleBlock.findOne({
      userId,
      itemType: 'task',
      taskId: task._id,
    }).lean()

    const estMinutes = task.estimatedMinutes || 45
    const sourceDate =
      linkedBlock?.date ||
      (task.dueAt ? new Date(task.dueAt).toISOString().slice(0, 10) : null)

    let targetDate = null
    if (type === 'move_task') {
      if (!payload.targetDate || !isValidDateStr(String(payload.targetDate))) {
        throw new AppError('Please choose a valid target date (YYYY-MM-DD).', 400)
      }
      targetDate = String(payload.targetDate)
    } else {
      const daysToAdd = Math.max(1, Math.min(30, Math.round(Number(payload.days) || 2)))
      targetDate = addDays(sourceDate || workload.todayStr, daysToAdd)
    }

    const sourceDay = sourceDate ? dayByDate.get(sourceDate) : null
    const targetDay = dayByDate.get(targetDate)
    if (!targetDay) {
      throw new AppError(
        `Target date (${targetDate}) is outside the current 14-day planning window.`,
        400
      )
    }

    const afterTargetWorkload = targetDay.estimatedWorkloadMinutes + estMinutes
    const afterTargetUtil =
      targetDay.availableCapacityMinutes > 0
        ? Math.round(
            (afterTargetWorkload / targetDay.availableCapacityMinutes) * 100
          )
        : afterTargetWorkload > 0
          ? 100
          : 0
    const afterTargetRisk = classifyRiskLevel(
      afterTargetUtil,
      afterTargetWorkload,
      targetDay.availableCapacityMinutes,
      targetDay.isWorkingDay
    )

    const dueStr = task.dueAt
      ? new Date(task.dueAt).toISOString().slice(0, 10)
      : null
    const missesDeadline = Boolean(dueStr && targetDate > dueStr)
    const warnings = []
    if (missesDeadline) {
      warnings.push(
        `Moving "${task.title}" to ${targetDate} passes its current deadline (${dueStr}).`
      )
    }
    if (!targetDay.isWorkingDay) {
      warnings.push(`${targetDay.label} is outside your configured working days.`)
    }
    if (afterTargetWorkload > targetDay.availableCapacityMinutes && targetDay.availableCapacityMinutes > 0) {
      warnings.push(
        `${targetDay.label} would exceed capacity by ${afterTargetWorkload - targetDay.availableCapacityMinutes} minutes.`
      )
    }

    const sourceBeforeUtil = sourceDay?.utilizationPercent ?? null
    const sourceAfterWorkload = sourceDay
      ? Math.max(0, sourceDay.estimatedWorkloadMinutes - estMinutes)
      : null
    const sourceAfterUtil =
      sourceDay && sourceDay.availableCapacityMinutes > 0
        ? Math.round(
            (sourceAfterWorkload / sourceDay.availableCapacityMinutes) * 100
          )
        : null

    return {
      type,
      hypothetical: true,
      taskTitle: task.title,
      summary: `Moving "${task.title}" (${estMinutes}m) to ${targetDay.label} sets that day to ${afterTargetUtil}% utilization (${afterTargetRisk})${sourceBeforeUtil !== null && sourceAfterUtil !== null ? ` and reduces ${sourceDay.label} from ${sourceBeforeUtil}% to ${sourceAfterUtil}%` : ''}.`,
      feasible:
        targetDay.isWorkingDay &&
        afterTargetWorkload <= targetDay.availableCapacityMinutes &&
        !missesDeadline,
      before: {
        label: sourceDay ? sourceDay.label : targetDay.label,
        workloadMinutes: sourceDay
          ? sourceDay.estimatedWorkloadMinutes
          : targetDay.estimatedWorkloadMinutes,
        capacityMinutes: sourceDay
          ? sourceDay.availableCapacityMinutes
          : targetDay.availableCapacityMinutes,
        utilizationPercent: sourceDay
          ? sourceDay.utilizationPercent
          : targetDay.utilizationPercent,
        riskLevel: sourceDay ? sourceDay.riskLevel : targetDay.riskLevel,
      },
      after: {
        label: targetDay.label,
        workloadMinutes: afterTargetWorkload,
        capacityMinutes: targetDay.availableCapacityMinutes,
        utilizationPercent: afterTargetUtil,
        riskLevel: afterTargetRisk,
      },
      deadlineImpact: missesDeadline
        ? `At risk: ${targetDate} is after deadline ${dueStr}.`
        : dueStr
          ? `On time: still on or before deadline ${dueStr}.`
          : 'No deadline set on this task.',
      warnings,
    }
  }

  if (type === 'high_priority_feasibility') {
    const highTasks = await Task.find({
      userId,
      status: { $ne: 'Completed' },
      priority: { $in: ['High', 'Urgent'] },
    })
      .select('title priority estimatedMinutes dueAt')
      .lean()

    const totalHighMinutes = highTasks.reduce(
      (sum, t) => sum + (t.estimatedMinutes || 45),
      0
    )
    const remainingDays = (workload.daily || []).filter(
      (d) => d.date >= workload.todayStr && d.isWorkingDay
    )
    const remainingWeekCapacity = remainingDays.reduce(
      (sum, d) => sum + Math.max(0, d.availableCapacityMinutes),
      0
    )
    const remainingFreeMinutes = remainingDays.reduce(
      (sum, d) => sum + Math.max(0, d.remainingCapacityMinutes),
      0
    )
    const utilPercent =
      remainingWeekCapacity > 0
        ? Math.round((totalHighMinutes / remainingWeekCapacity) * 100)
        : totalHighMinutes > 0
          ? 100
          : 0
    const feasible = totalHighMinutes <= remainingWeekCapacity

    const warnings = []
    if (!feasible) {
      warnings.push(
        `High/Urgent tasks require ${totalHighMinutes}m, exceeding your remaining weekly capacity (${remainingWeekCapacity}m) by ${totalHighMinutes - remainingWeekCapacity}m.`
      )
    }
    const overdueHigh = highTasks.filter((t) => {
      if (!t.dueAt) return false
      return new Date(t.dueAt).toISOString().slice(0, 10) < workload.todayStr
    })
    if (overdueHigh.length > 0) {
      warnings.push(
        `${overdueHigh.length} high-priority ${overdueHigh.length === 1 ? 'task is' : 'tasks are'} already overdue.`
      )
    }

    return {
      type,
      hypothetical: true,
      summary:
        highTasks.length === 0
          ? 'You have no open High or Urgent priority tasks right now.'
          : feasible
            ? `Feasible: ${highTasks.length} High/Urgent tasks (${totalHighMinutes}m) fit within your remaining ${remainingWeekCapacity}m of working capacity this week.`
            : `Overcommitted: ${highTasks.length} High/Urgent tasks (${totalHighMinutes}m) exceed your remaining ${remainingWeekCapacity}m of working capacity this week.`,
      feasible,
      before: {
        label: 'Remaining week capacity',
        workloadMinutes: Math.max(0, remainingWeekCapacity - remainingFreeMinutes),
        capacityMinutes: remainingWeekCapacity,
        utilizationPercent:
          remainingWeekCapacity > 0
            ? Math.round(
                ((remainingWeekCapacity - remainingFreeMinutes) /
                  remainingWeekCapacity) *
                  100
              )
            : 0,
        riskLevel: workload.summary.riskLevel,
      },
      after: {
        label: 'High & Urgent tasks only',
        workloadMinutes: totalHighMinutes,
        capacityMinutes: remainingWeekCapacity,
        utilizationPercent: utilPercent,
        riskLevel: classifyRiskLevel(
          utilPercent,
          totalHighMinutes,
          remainingWeekCapacity,
          remainingWeekCapacity > 0
        ),
      },
      deadlineImpact:
        overdueHigh.length > 0
          ? `${overdueHigh.length} already past due.`
          : 'No High/Urgent tasks are overdue.',
      warnings,
    }
  }

  throw new AppError(
    'Unsupported scenario type. Use add_task, move_task, postpone_task, or high_priority_feasibility.',
    400
  )
}

// Keep unused import check clean (localDateTimeToUtc is exported by schedulingEngine)
export const _internal = { localDateTimeToUtc }
