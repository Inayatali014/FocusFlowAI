import mongoose from 'mongoose'
import { ScheduleBlock } from '../models/ScheduleBlock.js'
import {
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
  Task,
} from '../models/Task.js'
import { AppError } from '../utils/AppError.js'
import { toSafeTask } from '../utils/taskSerializer.js'

const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/
const PRIORITY_RANK = {
  Urgent: 4,
  High: 3,
  Medium: 2,
  Low: 1,
}

function assertValidObjectId(id, label = 'identifier') {
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${label}.`, 400)
  }
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function parseDueDate(rawValue) {
  if (rawValue === undefined) return undefined
  if (rawValue === null || rawValue === '') return null

  const str = String(rawValue).trim()
  if (DATE_ONLY_REGEX.test(str)) {
    // Store date-only deadlines at 12:00:00Z to avoid cross-timezone day shifts
    const [year, month, day] = str.split('-').map(Number)
    const parsed = new Date(Date.UTC(year, month - 1, day, 12, 0, 0, 0))
    if (
      parsed.getUTCFullYear() !== year ||
      parsed.getUTCMonth() !== month - 1 ||
      parsed.getUTCDate() !== day
    ) {
      throw new AppError('Please provide a valid due date.', 400)
    }
    return parsed
  }

  const parsed = new Date(str)
  if (Number.isNaN(parsed.getTime())) {
    throw new AppError('Please provide a valid due date.', 400)
  }
  return parsed
}

function normalizeTitle(rawTitle, fieldLabel = 'Task title', maxLen = 160) {
  const clean = String(rawTitle ?? '').trim()
  if (!clean) {
    throw new AppError(`${fieldLabel} is required.`, 400)
  }
  if (clean.length > maxLen) {
    throw new AppError(
      `${fieldLabel} cannot exceed ${maxLen} characters.`,
      400
    )
  }
  return clean
}

function normalizeDescription(rawDescription) {
  const clean = String(rawDescription ?? '').trim()
  if (clean.length > 2000) {
    throw new AppError('Description cannot exceed 2000 characters.', 400)
  }
  return clean
}

function normalizeCategory(rawCategory, fallback = 'Work') {
  if (rawCategory === undefined || rawCategory === null || rawCategory === '') {
    return fallback
  }
  const clean = String(rawCategory).trim()
  if (!TASK_CATEGORIES.includes(clean)) {
    throw new AppError(
      `Category must be one of: ${TASK_CATEGORIES.join(', ')}.`,
      400
    )
  }
  return clean
}

function normalizePriority(rawPriority, fallback = 'Medium') {
  if (rawPriority === undefined || rawPriority === null || rawPriority === '') {
    return fallback
  }
  const clean = String(rawPriority).trim()
  if (!TASK_PRIORITIES.includes(clean)) {
    throw new AppError(
      `Priority must be one of: ${TASK_PRIORITIES.join(', ')}.`,
      400
    )
  }
  return clean
}

function normalizeStatus(rawStatus, fallback = 'To Do') {
  if (rawStatus === undefined || rawStatus === null || rawStatus === '') {
    return fallback
  }
  const clean = String(rawStatus).trim()
  if (!TASK_STATUSES.includes(clean)) {
    throw new AppError(
      `Status must be one of: ${TASK_STATUSES.join(', ')}.`,
      400
    )
  }
  return clean
}

function normalizeEstimatedMinutes(rawMinutes, fallback = 45) {
  if (rawMinutes === undefined || rawMinutes === null || rawMinutes === '') {
    return fallback
  }
  const minutes = Number(rawMinutes)
  if (!Number.isFinite(minutes) || minutes < 5 || minutes > 480) {
    throw new AppError(
      'Estimated duration must be between 5 and 480 minutes.',
      400
    )
  }
  return Math.round(minutes)
}

function normalizeSubtasks(rawSubtasks) {
  if (!Array.isArray(rawSubtasks)) return []
  if (rawSubtasks.length > 50) {
    throw new AppError('A task cannot have more than 50 subtasks.', 400)
  }
  return rawSubtasks
    .map((item) => {
      if (typeof item === 'string') {
        const title = item.trim()
        return title ? { title: title.slice(0, 160), completed: false } : null
      }
      if (item && typeof item === 'object') {
        const title = String(item.title ?? '').trim()
        if (!title) return null
        return {
          title: title.slice(0, 160),
          completed: Boolean(item.completed),
        }
      }
      return null
    })
    .filter(Boolean)
}

function getTodayUtcBounds() {
  const now = new Date()
  const startOfToday = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0)
  )
  const endOfToday = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
      23,
      59,
      59,
      999
    )
  )
  return { startOfToday, endOfToday }
}

export async function listUserTasks(userId, query = {}) {
  const filter = { userId }

  if (query.status && query.status !== 'all') {
    const status = normalizeStatus(query.status)
    filter.status = status
  }

  if (query.priority && query.priority !== 'all') {
    const priority = normalizePriority(query.priority)
    filter.priority = priority
  }

  if (query.category && query.category !== 'all') {
    const category = normalizeCategory(query.category)
    filter.category = category
  }

  if (query.due && query.due !== 'all') {
    const { startOfToday, endOfToday } = getTodayUtcBounds()
    if (query.due === 'overdue') {
      filter.status = filter.status || { $ne: 'Completed' }
      filter.dueAt = { $ne: null, $lt: startOfToday }
    } else if (query.due === 'today') {
      filter.dueAt = { $gte: startOfToday, $lte: endOfToday }
    } else if (query.due === 'upcoming') {
      filter.dueAt = { $gt: endOfToday }
    } else if (query.due === 'none') {
      filter.dueAt = null
    }
  }

  if (query.search && String(query.search).trim()) {
    const safePattern = new RegExp(escapeRegex(String(query.search).trim()), 'i')
    filter.$or = [{ title: safePattern }, { description: safePattern }]
  }

  const sortBy = query.sortBy || 'createdAt'
  const sortOrder = query.sortOrder === 'asc' ? 1 : -1

  let dbSort = { createdAt: -1 }
  if (sortBy === 'dueDate' || sortBy === 'dueAt') {
    dbSort = { dueAt: sortOrder, createdAt: -1 }
  } else if (sortBy === 'estimatedMinutes' || sortBy === 'duration') {
    dbSort = { estimatedMinutes: sortOrder, createdAt: -1 }
  } else if (sortBy === 'createdAt') {
    dbSort = { createdAt: sortOrder }
  }

  const docs = await Task.find(filter).sort(dbSort).lean()

  if (sortBy === 'priority') {
    docs.sort((a, b) => {
      const diff =
        (PRIORITY_RANK[a.priority] || 0) - (PRIORITY_RANK[b.priority] || 0)
      if (diff !== 0) return diff * sortOrder
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
  } else if (sortBy === 'dueDate' || sortBy === 'dueAt') {
    // Keep undated tasks at the end regardless of ascending/descending order
    docs.sort((a, b) => {
      if (!a.dueAt && !b.dueAt) return 0
      if (!a.dueAt) return 1
      if (!b.dueAt) return -1
      return (
        (new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime()) * sortOrder
      )
    })
  }

  return docs.map(toSafeTask)
}

export async function getTaskSummary(userId) {
  const { startOfToday, endOfToday } = getTodayUtcBounds()
  const docs = await Task.find({ userId })
    .select('status priority dueAt')
    .lean()

  let total = 0
  let completed = 0
  let inProgress = 0
  let todo = 0
  let overdue = 0
  let dueToday = 0
  let urgentOrHighActive = 0

  for (const task of docs) {
    total += 1
    if (task.status === 'Completed') {
      completed += 1
      continue
    }
    if (task.status === 'In Progress') inProgress += 1
    else todo += 1

    if (task.priority === 'High' || task.priority === 'Urgent') {
      urgentOrHighActive += 1
    }

    if (task.dueAt) {
      const dueTime = new Date(task.dueAt).getTime()
      if (dueTime < startOfToday.getTime()) overdue += 1
      else if (dueTime <= endOfToday.getTime()) dueToday += 1
    }
  }

  return {
    total,
    active: total - completed,
    todo,
    inProgress,
    completed,
    overdue,
    dueToday,
    urgentOrHighActive,
  }
}

export async function getTaskById(userId, taskId) {
  assertValidObjectId(taskId, 'task ID')
  const task = await Task.findOne({ _id: taskId, userId })
  if (!task) {
    throw new AppError('Task not found.', 404)
  }
  return toSafeTask(task)
}

export async function createTask(userId, payload = {}) {
  const title = normalizeTitle(payload.title)
  const description = normalizeDescription(payload.description)
  const category = normalizeCategory(payload.category, 'Work')
  const priority = normalizePriority(payload.priority, 'Medium')
  const status = normalizeStatus(payload.status, 'To Do')
  const dueAt = parseDueDate(payload.dueDate ?? payload.dueAt) ?? null
  const estimatedMinutes = normalizeEstimatedMinutes(
    payload.estimatedMinutes,
    45
  )
  const subtasks = normalizeSubtasks(payload.subtasks)

  const task = await Task.create({
    userId,
    title,
    description,
    category,
    priority,
    status,
    dueAt,
    estimatedMinutes,
    subtasks,
    completedAt: status === 'Completed' ? new Date() : null,
  })

  return toSafeTask(task)
}

export async function updateTask(userId, taskId, payload = {}) {
  assertValidObjectId(taskId, 'task ID')

  const task = await Task.findOne({ _id: taskId, userId })
  if (!task) {
    throw new AppError('Task not found.', 404)
  }

  let changed = false

  if (payload.title !== undefined) {
    task.title = normalizeTitle(payload.title)
    changed = true
  }

  if (payload.description !== undefined) {
    task.description = normalizeDescription(payload.description)
    changed = true
  }

  if (payload.category !== undefined) {
    task.category = normalizeCategory(payload.category)
    changed = true
  }

  if (payload.priority !== undefined) {
    task.priority = normalizePriority(payload.priority)
    changed = true
  }

  if (payload.status !== undefined) {
    const nextStatus = normalizeStatus(payload.status)
    if (nextStatus === 'Completed' && task.status !== 'Completed') {
      task.completedAt = new Date()
    } else if (nextStatus !== 'Completed') {
      task.completedAt = null
    }
    task.status = nextStatus
    changed = true
  }

  if (payload.dueDate !== undefined || payload.dueAt !== undefined) {
    task.dueAt = parseDueDate(payload.dueDate ?? payload.dueAt)
    changed = true
  }

  if (payload.estimatedMinutes !== undefined) {
    task.estimatedMinutes = normalizeEstimatedMinutes(payload.estimatedMinutes)
    changed = true
  }

  if (!changed) {
    throw new AppError('No valid task fields provided for update.', 400)
  }

  await task.save()

  // Keep any linked Smart Planner ScheduleBlock in sync with task changes
  const blockSync = {
    title: task.title,
    description: task.description || '',
  }
  if (payload.status !== undefined) {
    blockSync.status =
      task.status === 'Completed'
        ? 'Completed'
        : task.status === 'In Progress'
          ? 'Active'
          : 'Scheduled'
  }
  await ScheduleBlock.updateMany(
    { userId, itemType: 'task', taskId: task._id },
    { $set: blockSync }
  )

  return toSafeTask(task)
}

export async function updateTaskStatus(userId, taskId, statusValue) {
  const nextStatus = normalizeStatus(statusValue)
  return updateTask(userId, taskId, { status: nextStatus })
}

export async function deleteTask(userId, taskId) {
  assertValidObjectId(taskId, 'task ID')
  const deleted = await Task.findOneAndDelete({ _id: taskId, userId })
  if (!deleted) {
    throw new AppError('Task not found.', 404)
  }
  // Prevent orphaned scheduled entries in Smart Planner / Dashboard / Workload
  await ScheduleBlock.deleteMany({ userId, taskId: deleted._id })
  return { id: String(deleted._id) }
}

export async function addSubtask(userId, taskId, payload = {}) {
  assertValidObjectId(taskId, 'task ID')
  const title = normalizeTitle(payload.title, 'Subtask title', 160)

  const task = await Task.findOne({ _id: taskId, userId })
  if (!task) {
    throw new AppError('Task not found.', 404)
  }
  if (task.subtasks.length >= 50) {
    throw new AppError('A task cannot have more than 50 subtasks.', 400)
  }

  task.subtasks.push({ title, completed: Boolean(payload.completed) })
  await task.save()
  return toSafeTask(task)
}

export async function updateSubtask(userId, taskId, subtaskId, payload = {}) {
  assertValidObjectId(taskId, 'task ID')
  assertValidObjectId(subtaskId, 'subtask ID')

  const task = await Task.findOne({ _id: taskId, userId })
  if (!task) {
    throw new AppError('Task not found.', 404)
  }

  const subtask = task.subtasks.id(subtaskId)
  if (!subtask) {
    throw new AppError('Subtask not found.', 404)
  }

  let changed = false
  if (payload.title !== undefined) {
    subtask.title = normalizeTitle(payload.title, 'Subtask title', 160)
    changed = true
  }
  if (payload.completed !== undefined) {
    subtask.completed = Boolean(payload.completed)
    changed = true
  }

  if (!changed) {
    throw new AppError('No valid subtask fields provided for update.', 400)
  }

  await task.save()
  return toSafeTask(task)
}

export async function deleteSubtask(userId, taskId, subtaskId) {
  assertValidObjectId(taskId, 'task ID')
  assertValidObjectId(subtaskId, 'subtask ID')

  const task = await Task.findOne({ _id: taskId, userId })
  if (!task) {
    throw new AppError('Task not found.', 404)
  }

  const subtask = task.subtasks.id(subtaskId)
  if (!subtask) {
    throw new AppError('Subtask not found.', 404)
  }

  subtask.deleteOne()
  await task.save()
  return toSafeTask(task)
}
