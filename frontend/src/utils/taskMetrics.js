export function computeDashboardMetrics(
  tasks,
  schedule,
  dailyFocusGoalHours = 5,
  extraFocusMinutes = 0
) {
  const totalTasks = tasks.length
  const completedTasks = tasks.filter((task) => task.completed).length
  const pendingTasks = totalTasks - completedTasks
  const completionRate =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  const highPriorityPending = tasks.filter(
    (task) => !task.completed && task.priority === 'High'
  ).length

  // Base deep focus minutes today: 4h 10m (250m) + extra minutes from completed focus blocks/sessions
  const completedScheduleBonus = schedule
    .filter((item) => item.status === 'Completed')
    .reduce((acc, item) => acc + (parseInt(item.durationLabel, 10) || 0), 0)

  const focusMinutesToday = 250 + completedScheduleBonus + extraFocusMinutes
  const focusGoalMinutes = dailyFocusGoalHours * 60
  const focusProgressPercent = Math.min(
    100,
    Math.round((focusMinutesToday / focusGoalMinutes) * 100)
  )

  // Productivity score reacts smoothly to task completion rate and focus consistency
  const baseScore = 72
  const completionContribution = Math.round(completionRate * 0.22)
  const focusContribution = Math.round((focusProgressPercent / 100) * 8)
  const productivityScore = Math.min(
    99,
    baseScore + completionContribution + focusContribution - 5
  )

  // Remaining deep work capacity today
  const remainingMinutes = Math.max(45, 255 - extraFocusMinutes)

  return {
    totalTasks,
    completedTasks,
    pendingTasks,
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
