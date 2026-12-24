import { toSafeTask } from './taskSerializer.js'

export function toSafePreference(prefDoc) {
  const doc =
    prefDoc && typeof prefDoc.toObject === 'function'
      ? prefDoc.toObject()
      : prefDoc || {}

  return {
    workingDays:
      Array.isArray(doc.workingDays) && doc.workingDays.length > 0
        ? [...doc.workingDays].sort((a, b) => a - b)
        : [1, 2, 3, 4, 5],
    workStartTime: doc.workStartTime || '09:00',
    workEndTime: doc.workEndTime || '17:30',
    breakDurationMinutes:
      typeof doc.breakDurationMinutes === 'number'
        ? doc.breakDurationMinutes
        : 15,
    focusSessionMinutes:
      typeof doc.focusSessionMinutes === 'number'
        ? doc.focusSessionMinutes
        : 60,
    timezone: doc.timezone || 'UTC',
  }
}

export function toSafeScheduleItem(blockDoc, taskMap = null) {
  if (!blockDoc) return null
  const doc =
    typeof blockDoc.toObject === 'function' ? blockDoc.toObject() : blockDoc

  const taskIdStr = doc.taskId ? String(doc.taskId) : null
  const linkedTask =
    taskIdStr && taskMap ? taskMap.get(taskIdStr) || null : null

  const effectiveTitle = linkedTask ? linkedTask.title : doc.title
  const effectiveStatus =
    linkedTask && linkedTask.status === 'Completed'
      ? 'Completed'
      : doc.status || 'Scheduled'

  return {
    id: String(doc._id),
    itemType: doc.itemType || (taskIdStr ? 'task' : 'time_block'),
    taskId: taskIdStr,
    title: effectiveTitle,
    description:
      doc.description || (linkedTask ? linkedTask.description || '' : ''),
    blockType:
      doc.itemType === 'task'
        ? 'Focus Session'
        : doc.blockType || 'Focus Session',
    date: doc.date,
    startTime: doc.startTime,
    endTime: doc.endTime,
    startMinutes: doc.startMinutes,
    endMinutes: doc.endMinutes,
    durationMinutes: Math.max(0, doc.endMinutes - doc.startMinutes),
    startAt: doc.startAt ? new Date(doc.startAt).toISOString() : null,
    endAt: doc.endAt ? new Date(doc.endAt).toISOString() : null,
    status: effectiveStatus,
    fixed: Boolean(doc.fixed),
    aiSuggested: Boolean(doc.aiSuggested),
    task: linkedTask ? toSafeTask(linkedTask) : null,
    createdAt: doc.createdAt || null,
    updatedAt: doc.updatedAt || null,
  }
}
