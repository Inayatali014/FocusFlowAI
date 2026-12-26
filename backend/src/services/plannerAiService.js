import mongoose from 'mongoose'
import { ScheduleBlock, SchedulingPreference, Task, User } from '../models/index.js'
import { AppError } from '../utils/AppError.js'
import { generateGeminiJson, getGeminiStatus } from './geminiClient.js'
import {
  buildAssistantPrompt,
  buildConflictResolutionPrompt,
  buildDailyPlanPrompt,
  buildReschedulePrompt,
  buildTaskSlotPrompt,
  buildWeeklyPlanPrompt,
  getPlannerSystemInstruction,
} from './plannerPrompts.js'
import { getPlannerContext } from './plannerService.js'
import {
  addDays,
  getDayOfWeek,
  getTodayDateStr,
  getWeekDates,
  intervalsOverlap,
  isValidDateStr,
  isValidTimeStr,
  timeToMinutes,
} from './schedulingEngine.js'

function ensureGeminiAvailable() {
  const status = getGeminiStatus()
  if (!status.available) {
    throw new AppError(
      'Gemini AI is not configured. Add GEMINI_API_KEY to your .env file and restart the backend.',
      503
    )
  }
  return status
}

async function getUserPlanningMeta(userId) {
  const [pref, user] = await Promise.all([
    SchedulingPreference.findOne({ userId }).select('timezone').lean(),
    User.findById(userId).select('peakWindowStart peakWindowEnd').lean(),
  ])
  const timezone = pref?.timezone || 'UTC'
  const todayStr = getTodayDateStr(timezone)
  const peakWindow =
    user?.peakWindowStart && user?.peakWindowEnd
      ? `${user.peakWindowStart}–${user.peakWindowEnd}`
      : '09:00–11:30'
  return { timezone, todayStr, peakWindow }
}

/**
 * Validates every AI-generated scheduling action against real user-owned tasks,
 * non-completed state, already-scheduled state, valid time ranges, working hours,
 * and overlap constraints.
 */
function validateProposal({ rawData, proposalType, ctx, allowedDates, allowMultiplePerTask = false }) {
  if (!rawData || typeof rawData !== 'object') {
    throw new AppError('Gemini AI returned an unexpected proposal structure.', 502)
  }

  const allowedDateSet = new Set(allowedDates)
  const rawActions = Array.isArray(rawData.actions) ? rawData.actions : []
  const validatedActions = []
  const rejectedWarnings = []
  const acceptedIntervals = []
  const seenTaskIds = new Set()

  const workStart = timeToMinutes(ctx.preferences.workStartTime) ?? 540
  const workEnd = timeToMinutes(ctx.preferences.workEndTime) ?? 1050
  const workingDays = ctx.preferences.workingDays || [1, 2, 3, 4, 5]

  const existingById = new Map(
    ctx.rawItems.map((item) => [String(item._id), item])
  )

  for (const raw of rawActions) {
    if (!raw || typeof raw !== 'object') continue

    const taskId = raw.taskId ? String(raw.taskId) : null
    const task = taskId ? ctx.taskMap.get(taskId) : null
    if (!task) {
      rejectedWarnings.push('Ignored an AI suggestion referencing an unknown task.')
      continue
    }

    if (task.status === 'Completed') {
      rejectedWarnings.push(`Skipped completed task "${task.title}".`)
      continue
    }

    if (!allowMultiplePerTask && seenTaskIds.has(taskId)) {
      continue
    }

    const scheduleId = raw.scheduleId ? String(raw.scheduleId) : null
    const existingEntry = scheduleId ? existingById.get(scheduleId) : null

    if (
      !existingEntry &&
      raw.action !== 'reschedule' &&
      (proposalType === 'daily_plan' || proposalType === 'weekly_plan') &&
      ctx.scheduledTaskIds?.has(taskId)
    ) {
      rejectedWarnings.push(
        `Skipped "${task.title}" because it is already scheduled.`
      )
      continue
    }

    if (existingEntry?.fixed) {
      rejectedWarnings.push(
        `Skipped moving fixed item "${existingEntry.title}".`
      )
      continue
    }

    const dateStr = String(raw.date || '').trim()
    const startTime = String(raw.startTime || '').trim()
    const endTime = String(raw.endTime || '').trim()

    if (!isValidDateStr(dateStr) || !allowedDateSet.has(dateStr)) {
      rejectedWarnings.push(
        `Skipped "${task.title}": suggested date is outside the planning window.`
      )
      continue
    }

    if (!isValidTimeStr(startTime) || !isValidTimeStr(endTime)) {
      rejectedWarnings.push(
        `Skipped "${task.title}": invalid time format proposed.`
      )
      continue
    }

    const startMinutes = timeToMinutes(startTime)
    const endMinutes = timeToMinutes(endTime)
    if (endMinutes <= startMinutes || endMinutes - startMinutes < 5) {
      rejectedWarnings.push(
        `Skipped "${task.title}": end time must be after start time.`
      )
      continue
    }

    const warnings = []
    const dow = getDayOfWeek(dateStr)
    if (!workingDays.includes(dow)) {
      warnings.push('Falls on a non-working day.')
    } else if (startMinutes < workStart || endMinutes > workEnd) {
      warnings.push(
        `Outside working hours (${ctx.preferences.workStartTime}–${ctx.preferences.workEndTime}).`
      )
    }

    // Check overlap against existing non-moving items
    const existingConflict = ctx.rawItems.find((item) => {
      if (scheduleId && String(item._id) === scheduleId) return false
      if (item.date !== dateStr) return false
      return intervalsOverlap(
        startMinutes,
        endMinutes,
        item.startMinutes,
        item.endMinutes
      )
    })

    if (existingConflict && !allowMultiplePerTask) {
      rejectedWarnings.push(
        `Skipped "${task.title}" (${dateStr} ${startTime}–${endTime}): overlaps with "${existingConflict.title}".`
      )
      continue
    }

    // Check overlap against already-accepted proposed items (unless showing alternatives)
    if (!allowMultiplePerTask) {
      const proposalConflict = acceptedIntervals.find(
        (prev) =>
          prev.date === dateStr &&
          intervalsOverlap(startMinutes, endMinutes, prev.startMinutes, prev.endMinutes)
      )
      if (proposalConflict) {
        rejectedWarnings.push(
          `Skipped "${task.title}": overlapped another proposed slot.`
        )
        continue
      }
      acceptedIntervals.push({ date: dateStr, startMinutes, endMinutes })
      seenTaskIds.add(taskId)
    }

    if (task.dueAt) {
      const dueStr = new Date(task.dueAt).toISOString().slice(0, 10)
      if (dateStr > dueStr) {
        warnings.push(`Scheduled after deadline (${dueStr}).`)
      }
    }
    const estMinutes = Number(task.estimatedMinutes) || 45
    if (endMinutes - startMinutes < Math.round(estMinutes * 0.5)) {
      warnings.push(
        `Slot (${endMinutes - startMinutes}m) is shorter than estimated effort (${estMinutes}m).`
      )
    }

    validatedActions.push({
      action:
        raw.action === 'reschedule' && existingEntry ? 'reschedule' : 'schedule',
      scheduleId: existingEntry ? String(existingEntry._id) : null,
      taskId,
      taskTitle: task.title,
      priority: task.priority,
      category: task.category,
      estimatedMinutes: task.estimatedMinutes,
      date: dateStr,
      startTime,
      endTime,
      durationMinutes: endMinutes - startMinutes,
      reason:
        typeof raw.reason === 'string'
          ? raw.reason.trim().slice(0, 240)
          : '',
      warnings,
    })
  }

  const unscheduledTasks = Array.isArray(rawData.unscheduledTasks)
    ? rawData.unscheduledTasks
        .filter((item) => item?.taskId && ctx.taskMap.has(String(item.taskId)))
        .map((item) => {
          const task = ctx.taskMap.get(String(item.taskId))
          return {
            taskId: String(task._id),
            title: task.title,
            priority: task.priority,
            reason:
              typeof item.reason === 'string'
                ? item.reason.trim().slice(0, 240)
                : 'Could not fit in available free slots.',
          }
        })
    : []

  const aiWarnings = Array.isArray(rawData.warnings)
    ? rawData.warnings
        .filter((w) => typeof w === 'string' && w.trim())
        .map((w) => w.trim().slice(0, 240))
    : []

  return {
    proposalType,
    summary:
      typeof rawData.summary === 'string' && rawData.summary.trim()
        ? rawData.summary.trim().slice(0, 400)
        : 'Proposed schedule generated by Gemini AI.',
    actions: validatedActions,
    unscheduledTasks,
    warnings: [...aiWarnings, ...rejectedWarnings].slice(0, 10),
    needsClarification: Boolean(rawData.needsClarification),
    clarificationQuestion:
      typeof rawData.clarificationQuestion === 'string'
        ? rawData.clarificationQuestion.trim().slice(0, 280)
        : '',
  }
}

export async function generateDailyPlan(userId, { date } = {}) {
  ensureGeminiAvailable()
  const { todayStr, peakWindow } = await getUserPlanningMeta(userId)
  const targetDate = date && isValidDateStr(date) ? date : todayStr
  const ctx = await getPlannerContext(userId, [targetDate])

  if (ctx.unscheduledTasks.length === 0) {
    return {
      proposalType: 'daily_plan',
      summary: 'All active tasks are already scheduled or completed.',
      actions: [],
      unscheduledTasks: [],
      warnings: [],
      needsClarification: false,
      clarificationQuestion: '',
    }
  }

  const { data } = await generateGeminiJson({
    systemInstruction: getPlannerSystemInstruction(),
    prompt: buildDailyPlanPrompt({
      date: targetDate,
      todayStr,
      peakWindow,
      contextData: ctx,
    }),
    temperature: 0.2,
  })

  return validateProposal({
    rawData: data,
    proposalType: 'daily_plan',
    ctx,
    allowedDates: [targetDate],
  })
}

export async function generateWeeklyPlan(userId, { date } = {}) {
  ensureGeminiAvailable()
  const { todayStr, peakWindow } = await getUserPlanningMeta(userId)
  const anchor = date && isValidDateStr(date) ? date : todayStr
  const dates = getWeekDates(anchor)
  const ctx = await getPlannerContext(userId, dates)

  if (ctx.unscheduledTasks.length === 0) {
    return {
      proposalType: 'weekly_plan',
      summary: 'All active tasks are already scheduled or completed for this week.',
      actions: [],
      unscheduledTasks: [],
      warnings: [],
      needsClarification: false,
      clarificationQuestion: '',
    }
  }

  const { data } = await generateGeminiJson({
    systemInstruction: getPlannerSystemInstruction(),
    prompt: buildWeeklyPlanPrompt({
      dates,
      todayStr,
      peakWindow,
      contextData: ctx,
    }),
    temperature: 0.25,
    timeoutMs: 35000,
  })

  return validateProposal({
    rawData: data,
    proposalType: 'weekly_plan',
    ctx,
    allowedDates: dates,
  })
}

export async function suggestTaskSlot(userId, { taskId, date } = {}) {
  ensureGeminiAvailable()
  if (!taskId || !mongoose.Types.ObjectId.isValid(taskId)) {
    throw new AppError('Valid taskId is required.', 400)
  }

  const task = await Task.findOne({ _id: taskId, userId }).lean()
  if (!task) {
    throw new AppError('Task not found.', 404)
  }
  if (task.status === 'Completed') {
    throw new AppError('Completed tasks do not need a scheduled slot.', 400)
  }

  const { todayStr, peakWindow } = await getUserPlanningMeta(userId)
  const anchor = date && isValidDateStr(date) ? date : todayStr
  const dates = Array.from({ length: 5 }, (_, i) => addDays(anchor, i))
  const ctx = await getPlannerContext(userId, dates)

  const { data } = await generateGeminiJson({
    systemInstruction: getPlannerSystemInstruction(),
    prompt: buildTaskSlotPrompt({
      task,
      dates,
      todayStr,
      peakWindow,
      contextData: ctx,
    }),
    temperature: 0.25,
  })

  return validateProposal({
    rawData: data,
    proposalType: 'task_slot',
    ctx,
    allowedDates: dates,
    allowMultiplePerTask: true,
  })
}

export async function generateRescheduleProposal(
  userId,
  { date, reason } = {}
) {
  ensureGeminiAvailable()
  const { todayStr, peakWindow } = await getUserPlanningMeta(userId)
  const anchor = date && isValidDateStr(date) ? date : todayStr
  const dates = Array.from({ length: 5 }, (_, i) => addDays(anchor, i))
  const ctx = await getPlannerContext(userId, dates)

  const { data } = await generateGeminiJson({
    systemInstruction: getPlannerSystemInstruction(),
    prompt: buildReschedulePrompt({
      date: anchor,
      dates,
      reason: String(reason || '').trim().slice(0, 400),
      todayStr,
      peakWindow,
      contextData: ctx,
    }),
    temperature: 0.2,
  })

  return validateProposal({
    rawData: data,
    proposalType: 'reschedule',
    ctx,
    allowedDates: dates,
  })
}

export async function generateConflictResolutionProposal(
  userId,
  { date, view = 'week' } = {}
) {
  ensureGeminiAvailable()
  const { todayStr, peakWindow } = await getUserPlanningMeta(userId)
  const anchor = date && isValidDateStr(date) ? date : todayStr
  const dates = view === 'day' ? [anchor] : getWeekDates(anchor)
  const ctx = await getPlannerContext(userId, dates)

  if (ctx.conflicts.length === 0) {
    return {
      proposalType: 'resolve_conflicts',
      summary: 'No scheduling conflicts were detected for this period.',
      actions: [],
      unscheduledTasks: [],
      warnings: [],
      needsClarification: false,
      clarificationQuestion: '',
    }
  }

  const { data } = await generateGeminiJson({
    systemInstruction: getPlannerSystemInstruction(),
    prompt: buildConflictResolutionPrompt({
      conflicts: ctx.conflicts,
      dates,
      todayStr,
      peakWindow,
      contextData: ctx,
    }),
    temperature: 0.2,
  })

  return validateProposal({
    rawData: data,
    proposalType: 'resolve_conflicts',
    ctx,
    allowedDates: dates,
  })
}

export async function runPlanningAssistant(userId, { message, date } = {}) {
  ensureGeminiAvailable()
  const cleanMessage = String(message || '').trim()
  if (!cleanMessage) {
    throw new AppError('Please enter a planning question or request.', 400)
  }
  if (cleanMessage.length > 600) {
    throw new AppError('Request cannot exceed 600 characters.', 400)
  }

  const { todayStr, peakWindow } = await getUserPlanningMeta(userId)
  const anchor = date && isValidDateStr(date) ? date : todayStr
  const dates = Array.from({ length: 7 }, (_, i) => addDays(anchor, i))
  const ctx = await getPlannerContext(userId, dates)

  const { data } = await generateGeminiJson({
    systemInstruction: getPlannerSystemInstruction(),
    prompt: buildAssistantPrompt({
      message: cleanMessage,
      date: anchor,
      dates,
      todayStr,
      peakWindow,
      contextData: ctx,
    }),
    temperature: 0.25,
  })

  return validateProposal({
    rawData: data,
    proposalType: 'assistant',
    ctx,
    allowedDates: dates,
  })
}

export async function getPlannerAiStatus() {
  return getGeminiStatus()
}

export async function countScheduledTaskBlocks(userId) {
  return ScheduleBlock.countDocuments({ userId, itemType: 'task' })
}
