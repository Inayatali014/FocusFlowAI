import mongoose from 'mongoose'
import { ScheduleBlock, SchedulingPreference, Task } from '../models/index.js'
import { AppError } from '../utils/AppError.js'
import {
  toSafePreference,
  toSafeScheduleItem,
} from '../utils/scheduleSerializer.js'
import { toSafeTask } from '../utils/taskSerializer.js'
import {
  addDays,
  computeFreeSlots,
  detectConflicts,
  findTaskOverlaps,
  getTodayDateStr,
  getWeekDates,
  isValidDateStr,
  isValidTimeStr,
  isValidTimezone,
  localDateTimeToUtc,
  timeToMinutes,
} from './schedulingEngine.js'

const BLOCK_TYPES = ['Focus Session', 'Break', 'Personal', 'Meeting', 'Other']
const ALLOWED_STATUSES = ['Scheduled', 'Active', 'Completed', 'Missed']

function assertObjectId(id, label = 'identifier') {
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${label}.`, 400)
  }
}

export async function getOrCreatePreferences(userId) {
  let pref = await SchedulingPreference.findOne({ userId })
  if (!pref) {
    pref = await SchedulingPreference.create({ userId })
  }
  return toSafePreference(pref)
}

export async function updatePreferences(userId, payload = {}) {
  const current = await getOrCreatePreferences(userId)
  const updates = {}

  if (payload.workingDays !== undefined) {
    if (
      !Array.isArray(payload.workingDays) ||
      payload.workingDays.length === 0 ||
      payload.workingDays.some(
        (d) => !Number.isInteger(Number(d)) || Number(d) < 0 || Number(d) > 6
      )
    ) {
      throw new AppError(
        'Working days must include at least one day (0=Sun to 6=Sat).',
        400
      )
    }
    updates.workingDays = [
      ...new Set(payload.workingDays.map((d) => Number(d))),
    ].sort((a, b) => a - b)
  }

  const nextStart =
    payload.workStartTime !== undefined
      ? String(payload.workStartTime).trim()
      : current.workStartTime
  const nextEnd =
    payload.workEndTime !== undefined
      ? String(payload.workEndTime).trim()
      : current.workEndTime

  if (!isValidTimeStr(nextStart) || !isValidTimeStr(nextEnd)) {
    throw new AppError('Working hours must use valid HH:MM format.', 400)
  }

  const startMin = timeToMinutes(nextStart)
  const endMin = timeToMinutes(nextEnd)
  if (endMin - startMin < 60) {
    throw new AppError(
      'Working end time must be at least 1 hour after start time.',
      400
    )
  }
  updates.workStartTime = nextStart
  updates.workEndTime = nextEnd

  if (payload.breakDurationMinutes !== undefined) {
    const val = Number(payload.breakDurationMinutes)
    if (!Number.isFinite(val) || val < 0 || val > 60) {
      throw new AppError('Break duration must be between 0 and 60 minutes.', 400)
    }
    updates.breakDurationMinutes = Math.round(val)
  }

  if (payload.focusSessionMinutes !== undefined) {
    const val = Number(payload.focusSessionMinutes)
    if (!Number.isFinite(val) || val < 15 || val > 180) {
      throw new AppError(
        'Focus session duration must be between 15 and 180 minutes.',
        400
      )
    }
    updates.focusSessionMinutes = Math.round(val)
  }

  if (payload.timezone !== undefined) {
    const tz = String(payload.timezone).trim()
    if (!isValidTimezone(tz)) {
      throw new AppError('Please provide a valid IANA time zone.', 400)
    }
    updates.timezone = tz
  }

  const saved = await SchedulingPreference.findOneAndUpdate(
    { userId },
    { $set: updates },
    { new: true, upsert: true, runValidators: true }
  )

  return toSafePreference(saved)
}

function buildTaskMap(tasks) {
  const map = new Map()
  for (const task of tasks) {
    map.set(String(task._id), task)
  }
  return map
}

function validateTimeRange(dateStr, startTime, endTime) {
  if (!isValidDateStr(dateStr)) {
    throw new AppError('Date must use valid YYYY-MM-DD format.', 400)
  }
  if (!isValidTimeStr(startTime) || !isValidTimeStr(endTime)) {
    throw new AppError('Start and end times must use HH:MM format.', 400)
  }
  const startMinutes = timeToMinutes(startTime)
  const endMinutes = timeToMinutes(endTime)
  if (endMinutes <= startMinutes) {
    throw new AppError('End time must be after start time.', 400)
  }
  if (endMinutes - startMinutes < 5) {
    throw new AppError('Scheduled duration must be at least 5 minutes.', 400)
  }
  return { startMinutes, endMinutes }
}

export async function getPlannerContext(userId, dates) {
  const preferences = await getOrCreatePreferences(userId)
  const [tasks, allScheduledItems] = await Promise.all([
    Task.find({ userId }).sort({ dueAt: 1, createdAt: -1 }).lean(),
    ScheduleBlock.find({ userId, date: { $in: dates } })
      .sort({ date: 1, startMinutes: 1 })
      .lean(),
  ])

  const allTaskScheduledDocs = await ScheduleBlock.find({
    userId,
    itemType: 'task',
    taskId: { $ne: null },
  })
    .select('taskId')
    .lean()

  const scheduledTaskIds = new Set(
    allTaskScheduledDocs.map((doc) => String(doc.taskId))
  )

  const taskMap = buildTaskMap(tasks)
  const safeItems = allScheduledItems.map((doc) =>
    toSafeScheduleItem(doc, taskMap)
  )
  const unscheduledTasks = tasks
    .filter(
      (task) =>
        task.status !== 'Completed' && !scheduledTaskIds.has(String(task._id))
    )
    .map(toSafeTask)

  const conflicts = detectConflicts(safeItems, taskMap, preferences)

  const freeSlotsByDate = {}
  for (const dateStr of dates) {
    freeSlotsByDate[dateStr] = computeFreeSlots(
      dateStr,
      safeItems,
      preferences,
      { minMinutes: 15, includeBuffer: true }
    )
  }

  return {
    preferences,
    tasks,
    taskMap,
    rawItems: allScheduledItems,
    items: safeItems,
    unscheduledTasks,
    scheduledTaskIds,
    conflicts,
    freeSlotsByDate,
  }
}

export async function getDaySchedule(userId, requestedDate) {
  const preferences = await getOrCreatePreferences(userId)
  const dateStr =
    requestedDate && isValidDateStr(requestedDate)
      ? requestedDate
      : getTodayDateStr(preferences.timezone)

  const ctx = await getPlannerContext(userId, [dateStr])
  return {
    date: dateStr,
    items: ctx.items,
    unscheduledTasks: ctx.unscheduledTasks,
    conflicts: ctx.conflicts,
    freeSlots: ctx.freeSlotsByDate[dateStr] || [],
    preferences: ctx.preferences,
  }
}

export async function getWeekSchedule(userId, requestedDate) {
  const preferences = await getOrCreatePreferences(userId)
  const anchor =
    requestedDate && isValidDateStr(requestedDate)
      ? requestedDate
      : getTodayDateStr(preferences.timezone)

  const dates = getWeekDates(anchor)
  const ctx = await getPlannerContext(userId, dates)

  return {
    startDate: dates[0],
    endDate: dates[6],
    dates,
    items: ctx.items,
    unscheduledTasks: ctx.unscheduledTasks,
    conflicts: ctx.conflicts,
    freeSlotsByDate: ctx.freeSlotsByDate,
    preferences: ctx.preferences,
  }
}

export async function checkConflictsForRange(userId, { date, startDate, endDate }) {
  const preferences = await getOrCreatePreferences(userId)
  let dates = []

  if (date && isValidDateStr(date)) {
    dates = [date]
  } else if (
    startDate &&
    endDate &&
    isValidDateStr(startDate) &&
    isValidDateStr(endDate) &&
    startDate <= endDate
  ) {
    let cursor = startDate
    while (cursor <= endDate && dates.length < 31) {
      dates.push(cursor)
      cursor = addDays(cursor, 1)
    }
  } else {
    dates = getWeekDates(getTodayDateStr(preferences.timezone))
  }

  const ctx = await getPlannerContext(userId, dates)
  return { dates, conflicts: ctx.conflicts }
}

export async function scheduleTask(userId, payload = {}) {
  const { taskId, date, startTime, endTime, allowConflicts = false } = payload
  assertObjectId(taskId, 'task ID')

  const task = await Task.findOne({ _id: taskId, userId })
  if (!task) {
    throw new AppError('Task not found.', 404)
  }

  if (task.status === 'Completed') {
    throw new AppError('Completed tasks cannot be newly scheduled.', 400)
  }

  const existingForTask = await ScheduleBlock.findOne({
    userId,
    itemType: 'task',
    taskId: task._id,
  })
  if (existingForTask) {
    throw new AppError(
      'This task is already scheduled. Edit its existing slot instead.',
      409
    )
  }

  const { startMinutes, endMinutes } = validateTimeRange(
    date,
    startTime,
    endTime
  )
  const preferences = await getOrCreatePreferences(userId)
  const dayItems = await ScheduleBlock.find({ userId, date }).lean()
  const safeDayItems = dayItems.map((doc) => toSafeScheduleItem(doc))

  const overlaps = findTaskOverlaps(
    { date, startMinutes, endMinutes },
    safeDayItems
  )
  if (overlaps.length > 0 && !allowConflicts) {
    throw new AppError(
      `This time overlaps with "${overlaps[0].title}" (${overlaps[0].startTime}–${overlaps[0].endTime}).`,
      409
    )
  }

  const startAt = localDateTimeToUtc(date, startTime, preferences.timezone)
  const endAt = localDateTimeToUtc(date, endTime, preferences.timezone)

  const created = await ScheduleBlock.create({
    userId,
    itemType: 'task',
    taskId: task._id,
    title: task.title,
    description: task.description || '',
    blockType: 'Focus Session',
    date,
    startTime,
    endTime,
    startMinutes,
    endMinutes,
    startAt,
    endAt,
    status: task.status === 'In Progress' ? 'Active' : 'Scheduled',
    fixed: false,
    aiSuggested: Boolean(payload.aiSuggested),
  })

  const taskMap = new Map([[String(task._id), task]])
  const safeItem = toSafeScheduleItem(created, taskMap)
  const conflicts = detectConflicts(
    [...safeDayItems, safeItem],
    taskMap,
    preferences
  )

  return { item: safeItem, conflicts }
}

export async function updateScheduledTask(userId, blockId, payload = {}) {
  assertObjectId(blockId, 'schedule entry ID')

  const block = await ScheduleBlock.findOne({
    _id: blockId,
    userId,
    itemType: 'task',
  })
  if (!block) {
    throw new AppError('Scheduled task entry not found.', 404)
  }

  const nextDate = payload.date !== undefined ? payload.date : block.date
  const nextStart =
    payload.startTime !== undefined ? payload.startTime : block.startTime
  const nextEnd = payload.endTime !== undefined ? payload.endTime : block.endTime
  const { startMinutes, endMinutes } = validateTimeRange(
    nextDate,
    nextStart,
    nextEnd
  )

  const preferences = await getOrCreatePreferences(userId)
  const dayItems = await ScheduleBlock.find({ userId, date: nextDate }).lean()
  const safeDayItems = dayItems.map((doc) => toSafeScheduleItem(doc))

  const overlaps = findTaskOverlaps(
    { date: nextDate, startMinutes, endMinutes },
    safeDayItems,
    new Set([String(block._id)])
  )
  if (overlaps.length > 0 && !payload.allowConflicts) {
    throw new AppError(
      `This time overlaps with "${overlaps[0].title}" (${overlaps[0].startTime}–${overlaps[0].endTime}).`,
      409
    )
  }

  block.date = nextDate
  block.startTime = nextStart
  block.endTime = nextEnd
  block.startMinutes = startMinutes
  block.endMinutes = endMinutes
  block.startAt = localDateTimeToUtc(
    nextDate,
    nextStart,
    preferences.timezone
  )
  block.endAt = localDateTimeToUtc(nextDate, nextEnd, preferences.timezone)

  if (payload.fixed !== undefined) {
    block.fixed = Boolean(payload.fixed)
  }

  if (payload.status !== undefined) {
    if (!ALLOWED_STATUSES.includes(payload.status)) {
      throw new AppError('Invalid schedule status.', 400)
    }
    block.status = payload.status
  }

  await block.save()

  let task = block.taskId
    ? await Task.findOne({ _id: block.taskId, userId })
    : null

  // Keep linked Task status in sync when updated via Smart Planner
  if (task && payload.status !== undefined) {
    const nextTaskStatus =
      block.status === 'Completed'
        ? 'Completed'
        : block.status === 'Active'
          ? 'In Progress'
          : block.status === 'Scheduled'
            ? 'To Do'
            : null
    if (nextTaskStatus && task.status !== nextTaskStatus) {
      task.status = nextTaskStatus
      task.completedAt =
        nextTaskStatus === 'Completed' ? new Date() : null
      await task.save()
    }
  }

  const taskLean = task ? (typeof task.toObject === 'function' ? task.toObject() : task) : null
  const taskMap = taskLean ? new Map([[String(taskLean._id), taskLean]]) : new Map()

  const updatedSafe = toSafeScheduleItem(block, taskMap)
  const otherItems = safeDayItems.filter((item) => item.id !== updatedSafe.id)
  const conflicts = detectConflicts(
    [...otherItems, updatedSafe],
    taskMap,
    preferences
  )

  return { item: updatedSafe, conflicts }
}

export async function removeScheduledTask(userId, blockId) {
  assertObjectId(blockId, 'schedule entry ID')

  const deleted = await ScheduleBlock.findOneAndDelete({
    _id: blockId,
    userId,
    itemType: 'task',
  })
  if (!deleted) {
    throw new AppError('Scheduled task entry not found.', 404)
  }

  return { id: String(deleted._id), taskId: deleted.taskId ? String(deleted.taskId) : null }
}

export async function createTimeBlock(userId, payload = {}) {
  const title = String(payload.title ?? '').trim()
  if (!title || title.length > 160) {
    throw new AppError('Time block title must be between 1 and 160 characters.', 400)
  }

  const description = String(payload.description ?? '').trim().slice(0, 1000)
  const blockType = BLOCK_TYPES.includes(payload.blockType)
    ? payload.blockType
    : 'Focus Session'
  const { date, startTime, endTime, allowConflicts = false } = payload
  const { startMinutes, endMinutes } = validateTimeRange(
    date,
    startTime,
    endTime
  )

  const preferences = await getOrCreatePreferences(userId)
  const dayItems = await ScheduleBlock.find({ userId, date }).lean()
  const safeDayItems = dayItems.map((doc) => toSafeScheduleItem(doc))

  const overlaps = findTaskOverlaps(
    { date, startMinutes, endMinutes },
    safeDayItems
  )
  if (overlaps.length > 0 && !allowConflicts) {
    throw new AppError(
      `This block overlaps with "${overlaps[0].title}" (${overlaps[0].startTime}–${overlaps[0].endTime}).`,
      409
    )
  }

  const created = await ScheduleBlock.create({
    userId,
    itemType: 'time_block',
    taskId: null,
    title,
    description,
    blockType,
    date,
    startTime,
    endTime,
    startMinutes,
    endMinutes,
    startAt: localDateTimeToUtc(date, startTime, preferences.timezone),
    endAt: localDateTimeToUtc(date, endTime, preferences.timezone),
    status: 'Scheduled',
    fixed: Boolean(payload.fixed ?? blockType === 'Meeting'),
    aiSuggested: false,
  })

  const safeItem = toSafeScheduleItem(created)
  const conflicts = detectConflicts(
    [...safeDayItems, safeItem],
    new Map(),
    preferences
  )
  return { item: safeItem, conflicts }
}

export async function updateTimeBlock(userId, blockId, payload = {}) {
  assertObjectId(blockId, 'time block ID')

  const block = await ScheduleBlock.findOne({
    _id: blockId,
    userId,
    itemType: 'time_block',
  })
  if (!block) {
    throw new AppError('Time block not found.', 404)
  }

  if (payload.title !== undefined) {
    const clean = String(payload.title).trim()
    if (!clean || clean.length > 160) {
      throw new AppError('Title must be between 1 and 160 characters.', 400)
    }
    block.title = clean
  }
  if (payload.description !== undefined) {
    block.description = String(payload.description).trim().slice(0, 1000)
  }
  if (payload.blockType !== undefined) {
    if (!BLOCK_TYPES.includes(payload.blockType)) {
      throw new AppError('Invalid block type.', 400)
    }
    block.blockType = payload.blockType
  }
  if (payload.fixed !== undefined) {
    block.fixed = Boolean(payload.fixed)
  }

  const nextDate = payload.date !== undefined ? payload.date : block.date
  const nextStart =
    payload.startTime !== undefined ? payload.startTime : block.startTime
  const nextEnd = payload.endTime !== undefined ? payload.endTime : block.endTime
  const { startMinutes, endMinutes } = validateTimeRange(
    nextDate,
    nextStart,
    nextEnd
  )

  const preferences = await getOrCreatePreferences(userId)
  const dayItems = await ScheduleBlock.find({ userId, date: nextDate }).lean()
  const safeDayItems = dayItems.map((doc) => toSafeScheduleItem(doc))

  const overlaps = findTaskOverlaps(
    { date: nextDate, startMinutes, endMinutes },
    safeDayItems,
    new Set([String(block._id)])
  )
  if (overlaps.length > 0 && !payload.allowConflicts) {
    throw new AppError(
      `This block overlaps with "${overlaps[0].title}" (${overlaps[0].startTime}–${overlaps[0].endTime}).`,
      409
    )
  }

  block.date = nextDate
  block.startTime = nextStart
  block.endTime = nextEnd
  block.startMinutes = startMinutes
  block.endMinutes = endMinutes
  block.startAt = localDateTimeToUtc(
    nextDate,
    nextStart,
    preferences.timezone
  )
  block.endAt = localDateTimeToUtc(nextDate, nextEnd, preferences.timezone)

  await block.save()

  const updatedSafe = toSafeScheduleItem(block)
  const otherItems = safeDayItems.filter((item) => item.id !== updatedSafe.id)
  const conflicts = detectConflicts(
    [...otherItems, updatedSafe],
    new Map(),
    preferences
  )
  return { item: updatedSafe, conflicts }
}

export async function deleteTimeBlock(userId, blockId) {
  assertObjectId(blockId, 'time block ID')
  const deleted = await ScheduleBlock.findOneAndDelete({
    _id: blockId,
    userId,
    itemType: 'time_block',
  })
  if (!deleted) {
    throw new AppError('Time block not found.', 404)
  }
  return { id: String(deleted._id) }
}

/**
 * Applies a user-approved AI proposal after re-validating every single action
 * against MongoDB ownership, task existence, valid time ranges, and overlap safety.
 */
export async function applyApprovedProposal(userId, payload = {}) {
  const actions = Array.isArray(payload.actions) ? payload.actions : []
  if (actions.length === 0) {
    throw new AppError('No schedule actions provided to apply.', 400)
  }

  const applied = []
  const skipped = []

  for (const action of actions) {
    try {
      if (action.action === 'reschedule' && action.scheduleId) {
        const res = await updateScheduledTask(userId, action.scheduleId, {
          date: action.date,
          startTime: action.startTime,
          endTime: action.endTime,
          allowConflicts: false,
        })
        applied.push(res.item)
      } else if (action.taskId) {
        const existing = await ScheduleBlock.findOne({
          userId,
          itemType: 'task',
          taskId: action.taskId,
        })
        if (existing) {
          if (existing.fixed) {
            skipped.push({
              taskId: action.taskId,
              title: existing.title,
              reason: 'Skipped because this scheduled task is marked fixed.',
            })
            continue
          }
          const res = await updateScheduledTask(userId, String(existing._id), {
            date: action.date,
            startTime: action.startTime,
            endTime: action.endTime,
            allowConflicts: false,
          })
          applied.push(res.item)
        } else {
          const res = await scheduleTask(userId, {
            taskId: action.taskId,
            date: action.date,
            startTime: action.startTime,
            endTime: action.endTime,
            allowConflicts: false,
            aiSuggested: true,
          })
          applied.push(res.item)
        }
      } else {
        skipped.push({
          reason: 'Missing valid taskId for proposed action.',
        })
      }
    } catch (error) {
      skipped.push({
        taskId: action.taskId || null,
        title: action.taskTitle || action.title || 'Task',
        reason: error.message || 'Could not apply action safely.',
      })
    }
  }

  return { applied, skipped }
}
