function toDateInputString(dateValue) {
  if (!dateValue) return ''
  const date = new Date(dateValue)
  if (Number.isNaN(date.getTime())) return ''
  return date.toISOString().slice(0, 10)
}

export function toSafeSubtask(subtaskDoc) {
  const doc =
    typeof subtaskDoc.toObject === 'function'
      ? subtaskDoc.toObject()
      : subtaskDoc
  return {
    id: String(doc._id),
    title: doc.title,
    completed: Boolean(doc.completed),
    createdAt: doc.createdAt || null,
    updatedAt: doc.updatedAt || null,
  }
}

export function toSafeTask(taskDoc) {
  if (!taskDoc) return null
  const doc =
    typeof taskDoc.toObject === 'function' ? taskDoc.toObject() : taskDoc

  const subtasks = Array.isArray(doc.subtasks)
    ? doc.subtasks.map(toSafeSubtask)
    : []
  const subtasksCompleted = subtasks.filter((item) => item.completed).length
  const status = doc.status || 'To Do'
  const completed = status === 'Completed'
  const dueDate = toDateInputString(doc.dueAt)

  return {
    id: String(doc._id),
    title: doc.title,
    description: doc.description || '',
    category: doc.category || 'Work',
    priority: doc.priority || 'Medium',
    status,
    completed,
    completedAt: doc.completedAt || null,
    dueAt: doc.dueAt ? new Date(doc.dueAt).toISOString() : null,
    dueDate,
    estimatedMinutes: doc.estimatedMinutes ?? 45,
    deepWork: (doc.estimatedMinutes ?? 45) >= 45,
    subtasks,
    subtaskStats: {
      total: subtasks.length,
      completed: subtasksCompleted,
    },
    createdAt: doc.createdAt || null,
    updatedAt: doc.updatedAt || null,
  }
}
