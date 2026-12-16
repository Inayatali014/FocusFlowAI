import { formatDuration } from './dateUtils'

const PRIORITY_WEIGHTS = {
  High: 45,
  Medium: 24,
  Low: 10,
}

const DEADLINE_WEIGHTS = {
  'High Risk': 40,
  'Due Soon': 22,
  'On Track': 8,
}

/**
 * Computes a deterministic mock AI recommendation for the next best task
 * based on priority, deadline urgency, and deep-work alignment.
 */
export function getNextTaskRecommendation(tasks, skippedTaskIds = []) {
  const pendingTasks = tasks.filter((task) => !task.completed)
  if (pendingTasks.length === 0) {
    return null
  }

  const candidates = pendingTasks.filter(
    (task) => !skippedTaskIds.includes(task.id)
  )
  const pool = candidates.length > 0 ? candidates : pendingTasks

  const scored = pool
    .map((task) => {
      const priorityScore = PRIORITY_WEIGHTS[task.priority] ?? 15
      const deadlineScore = DEADLINE_WEIGHTS[task.deadlineStatus] ?? 10
      const focusFitScore = task.deepWork ? 14 : 6
      const totalScore = priorityScore + deadlineScore + focusFitScore
      return { task, totalScore }
    })
    .sort((a, b) => b.totalScore - a.totalScore)

  const winner = scored[0].task
  const confidence = Math.min(98, Math.max(76, scored[0].totalScore))

  let reason = ''
  if (winner.deadlineStatus === 'High Risk') {
    reason = `Highest urgency score: due ${winner.dueLabel} with High Risk status. Starting now protects your end-of-day buffer and fits your cognitive peak.`
  } else if (winner.priority === 'High') {
    reason = `High-priority deliverable aligned with your deep-focus capacity. Completing this now unlocks downstream team work before tomorrow's deadline.`
  } else {
    reason = `Best balance of priority and ${formatDuration(winner.estimatedMinutes)} focus fit for your current open block.`
  }

  return {
    task: winner,
    reason,
    estimatedDuration: formatDuration(winner.estimatedMinutes),
    priority: winner.priority,
    confidenceScore: confidence,
    alternativesCount: pendingTasks.length,
  }
}
