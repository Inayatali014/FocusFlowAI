import { formatDuration, getDueMeta } from './dateUtils'

const PRIORITY_WEIGHTS = {
  Urgent: 55,
  High: 40,
  Medium: 22,
  Low: 10,
}

const DEADLINE_WEIGHTS = {
  overdue: 45,
  today: 32,
  upcoming: 12,
  none: 6,
}

/**
 * Computes a deterministic recommendation for the next best task
 * based on priority, deadline urgency, status, and deep-work alignment.
 */
export function getNextTaskRecommendation(tasks, skippedTaskIds = []) {
  const pendingTasks = tasks.filter(
    (task) => !task.completed && task.status !== 'Completed'
  )
  if (pendingTasks.length === 0) {
    return null
  }

  const candidates = pendingTasks.filter(
    (task) => !skippedTaskIds.includes(task.id)
  )
  const pool = candidates.length > 0 ? candidates : pendingTasks

  const scored = pool
    .map((task) => {
      const dueMeta = getDueMeta(task.dueDate, false)
      const priorityScore = PRIORITY_WEIGHTS[task.priority] ?? 15
      const deadlineScore = DEADLINE_WEIGHTS[dueMeta.key] ?? 10
      const inProgressBonus = task.status === 'In Progress' ? 12 : 0
      const focusFitScore = task.deepWork ? 10 : 5
      const totalScore =
        priorityScore + deadlineScore + inProgressBonus + focusFitScore
      return { task, dueMeta, totalScore }
    })
    .sort((a, b) => b.totalScore - a.totalScore)

  const winner = scored[0]
  const confidence = Math.min(98, Math.max(72, winner.totalScore))

  let reason = ''
  if (winner.dueMeta.key === 'overdue') {
    reason = `Overdue task with ${winner.task.priority} priority. Tackling this first clears your immediate backlog risk.`
  } else if (winner.dueMeta.key === 'today') {
    reason = `Due today with ${winner.task.priority} priority. Starting now keeps your end-of-day schedule protected.`
  } else if (winner.task.priority === 'Urgent' || winner.task.priority === 'High') {
    reason = `${winner.task.priority}-priority task suited for a focused ${formatDuration(winner.task.estimatedMinutes)} block.`
  } else {
    reason = `Good fit for a ${formatDuration(winner.task.estimatedMinutes)} focus session based on your active queue.`
  }

  return {
    task: {
      ...winner.task,
      dueLabel: winner.dueMeta.label,
      deadlineStatus: winner.dueMeta.deadlineStatus,
    },
    reason,
    estimatedDuration: formatDuration(winner.task.estimatedMinutes),
    priority: winner.task.priority,
    confidenceScore: confidence,
    alternativesCount: pendingTasks.length,
  }
}
