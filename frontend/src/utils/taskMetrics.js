import { getDueMeta } from './dateUtils'

export function computeDashboardMetrics(
  tasks,
  schedule,
  dailyFocusGoalHours = 5,
  extraFocusMinutes = 0
) {
  const totalTasks = tasks.length
  const completedTasks = tasks.filter(
    (task) => task.completed || task.status === 'Completed'
  ).length
  const pendingTasks = totalTasks - completedTasks
  const completionRate =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  const inProgressTasks = tasks.filter(
    (task) => task.status === 'In Progress'
  ).length

  const highPriorityPending = tasks.filter(
    (task) =>
      !task.completed &&
      task.status !== 'Completed' &&
      (task.priority === 'High' || task.priority === 'Urgent')
  ).length

  const overdueTasks = tasks.filter((task) => {
    if (task.completed || task.status === 'Completed') return false
    return getDueMeta(task.dueDate, false).key === 'overdue'
  }).length

  const dueTodayTasks = tasks.filter((task) => {
    if (task.completed || task.status === 'Completed') return false
    return getDueMeta(task.dueDate, false).key === 'today'
  }).length

  const completedScheduleBonus = schedule
    .filter((item) => item.status === 'Completed')
    .reduce((acc, item) => acc + (parseInt(item.durationLabel, 10) || 0), 0)

  const focusMinutesToday = 250 + completedScheduleBonus + extraFocusMinutes
  const focusGoalMinutes = dailyFocusGoalHours * 60
  const focusProgressPercent = Math.min(
    100,
    Math.round((focusMinutesToday / focusGoalMinutes) * 100)
  )

  const baseScore = 72
  const completionContribution = Math.round(completionRate * 0.22)
  const focusContribution = Math.round((focusProgressPercent / 100) * 8)
  const productivityScore = Math.min(
    99,
    baseScore + completionContribution + focusContribution - 5
  )

  const remainingMinutes = Math.max(45, 255 - extraFocusMinutes)

  return {
    totalTasks,
    activeTasks: pendingTasks,
    completedTasks,
    pendingTasks,
    inProgressTasks,
    overdueTasks,
    dueTodayTasks,
    completionRate,
    highPriorityPending,
    focusMinutesToday,
    focusGoalMinutes,
    focusProgressPercent,
    productivityScore,
    scoreDelta: completionRate >= 58 ? '+6 pts' : '+4 pts',
    remainingCapacityMinutes: remainingMinutes,
  }
}
