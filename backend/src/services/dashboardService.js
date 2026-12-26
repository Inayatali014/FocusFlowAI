import { ScheduleBlock, Task } from '../models/index.js'
import { toSafeScheduleItem } from '../utils/scheduleSerializer.js'
import { toSafeTask } from '../utils/taskSerializer.js'
import { getProductivityInsights } from './insightsService.js'
import { getWorkloadIntelligence } from './workloadService.js'

function taskDueDateStr(dueAt) {
  if (!dueAt) return null
  const dt = new Date(dueAt)
  if (Number.isNaN(dt.getTime())) return null
  return dt.toISOString().slice(0, 10)
}

/**
 * Aggregates real, authenticated dashboard data by reusing
 * Module 3 (insightsService) and Module 4 (workloadService).
 */
export async function getDashboardOverview(userId) {
  const [insights, workload, allTasks] = await Promise.all([
    getProductivityInsights(userId, { period: 'week' }),
    getWorkloadIntelligence(userId),
    Task.find({ userId })
      .sort({ updatedAt: -1, createdAt: -1 })
      .lean(),
  ])

  const todayStr = workload.todayStr
  const taskMap = new Map(allTasks.map((t) => [String(t._id), t]))

  const todaysBlocksRaw = await ScheduleBlock.find({
    userId,
    date: todayStr,
  })
    .sort({ startMinutes: 1 })
    .lean()

  const todaysSchedule = todaysBlocksRaw.map((doc) =>
    toSafeScheduleItem(doc, taskMap)
  )

  const activeTasks = allTasks.filter((t) => t.status !== 'Completed')
  const completedTasks = allTasks.filter((t) => t.status === 'Completed')
  const inProgressTasks = activeTasks.filter((t) => t.status === 'In Progress')
  const overdueTasks = activeTasks.filter((t) => {
    const d = taskDueDateStr(t.dueAt)
    return Boolean(d && d < todayStr)
  })
  const dueTodayTasks = activeTasks.filter((t) => taskDueDateStr(t.dueAt) === todayStr)
  const highPriorityPending = activeTasks.filter(
    (t) => t.priority === 'High' || t.priority === 'Urgent'
  )

  // Recently completed (last 5 real completions)
  const recentlyCompleted = [...completedTasks]
    .sort((a, b) => {
      const tA = new Date(a.completedAt || a.updatedAt || 0).getTime()
      const tB = new Date(b.completedAt || b.updatedAt || 0).getTime()
      return tB - tA
    })
    .slice(0, 5)
    .map(toSafeTask)

  // Upcoming / urgent deadlines (overdue first, then soonest due date)
  const upcomingDeadlines = [...activeTasks]
    .sort((a, b) => {
      const dA = taskDueDateStr(a.dueAt)
      const dB = taskDueDateStr(b.dueAt)
      if (!dA && !dB) return 0
      if (!dA) return 1
      if (!dB) return -1
      return dA.localeCompare(dB)
    })
    .slice(0, 6)
    .map(toSafeTask)

  // Build real 7-day weeklyActivity merging Module 4 schedule hours + Module 3 task trends
  const trendByDate = new Map(
    (insights.trends?.buckets || []).map((b) => [b.key, b])
  )

  const weeklyActivity = workload.daily.map((day) => {
    const trend = trendByDate.get(day.date)
    return {
      date: day.date,
      day: day.weekday,
      label: day.label,
      isToday: day.isToday,
      isWorkingDay: day.isWorkingDay,
      deepFocus: Number((day.scheduledFocusMinutes / 60).toFixed(1)),
      meetings: Number((day.meetingMinutes / 60).toFixed(1)),
      tasksPlanned: trend?.planned || 0,
      tasksCompleted: trend?.completed || 0,
      workloadHours: Number((day.estimatedWorkloadMinutes / 60).toFixed(1)),
      capacityHours: Number((day.availableCapacityMinutes / 60).toFixed(1)),
      riskLevel: day.riskLevel,
    }
  })

  const todayRecord =
    workload.daily.find((d) => d.isToday) || {
      availableCapacityMinutes: 0,
      estimatedWorkloadMinutes: 0,
      remainingCapacityMinutes: 0,
      utilizationPercent: 0,
      riskLevel: 'Balanced',
    }

  // Real deterministic alerts derived strictly from user records
  const alerts = []
  if (overdueTasks.length > 0) {
    alerts.push({
      id: 'alert-overdue',
      type: 'danger',
      title: `${overdueTasks.length} overdue ${overdueTasks.length === 1 ? 'task needs' : 'tasks need'} attention`,
      description: `Review or reschedule "${overdueTasks[0].title}"${
        overdueTasks.length > 1 ? ` and ${overdueTasks.length - 1} more` : ''
      } to clear deadline risk.`,
      actionLabel: 'View tasks',
      actionPath: '/tasks',
    })
  }
  if (todayRecord.riskLevel === 'Overloaded') {
    alerts.push({
      id: 'alert-overloaded-today',
      type: 'danger',
      title: `Today is overloaded (${todayRecord.utilizationPercent}% capacity)`,
      description: todayRecord.reasons[0] || 'Estimated work exceeds available hours.',
      actionLabel: 'Open Workload',
      actionPath: '/workload',
    })
  } else if (workload.summary.overloadedDaysCount > 0) {
    alerts.push({
      id: 'alert-overloaded-week',
      type: 'warning',
      title: `${workload.summary.overloadedDaysCount} overloaded ${
        workload.summary.overloadedDaysCount === 1 ? 'day' : 'days'
      } this week`,
      description:
        'Check Workload Intelligence to rebalance work across lighter days.',
      actionLabel: 'Inspect workload',
      actionPath: '/workload',
    })
  }
  if (dueTodayTasks.length > 0) {
    alerts.push({
      id: 'alert-due-today',
      type: 'warning',
      title: `${dueTodayTasks.length} ${dueTodayTasks.length === 1 ? 'task is' : 'tasks are'} due today`,
      description: `Top item: "${dueTodayTasks[0].title}".`,
      actionLabel: 'Open planner',
      actionPath: '/planner',
    })
  }
  for (const rec of workload.recommendations) {
    if (alerts.length >= 4) break
    if (rec.id === 'rec-overdue' && overdueTasks.length > 0) continue
    if (rec.id === 'rec-rebalance' && todayRecord.riskLevel === 'Overloaded') continue
    alerts.push({
      id: rec.id,
      type: rec.severity === 'critical' ? 'danger' : rec.severity,
      title: rec.title,
      description: rec.description,
      actionLabel: rec.actionLabel,
      actionPath: rec.actionPath,
    })
  }

  return {
    todayStr,
    timezone: workload.preferences.timezone,
    preferences: workload.preferences,
    taskStats: {
      totalTasks: allTasks.length,
      activeTasks: activeTasks.length,
      completedTasks: completedTasks.length,
      pendingTasks: activeTasks.length,
      inProgressTasks: inProgressTasks.length,
      overdueTasks: overdueTasks.length,
      dueTodayTasks: dueTodayTasks.length,
      highPriorityPending: highPriorityPending.length,
      completionRate: insights.overview.completionRate,
      onTimeCompletionRate: insights.overview.onTimeCompletionRate,
      weekCompletedTasks: insights.overview.completedTasks,
    },
    capacity: {
      todayAvailableMinutes: todayRecord.availableCapacityMinutes,
      todayWorkloadMinutes: todayRecord.estimatedWorkloadMinutes,
      todayRemainingMinutes: todayRecord.remainingCapacityMinutes,
      todayUtilizationPercent: todayRecord.utilizationPercent,
      todayRiskLevel: todayRecord.riskLevel,
      weekAvailableMinutes: workload.summary.availableCapacityMinutes,
      weekWorkloadMinutes: workload.summary.totalEstimatedWorkloadMinutes,
      weekUtilizationPercent: workload.summary.utilizationPercent,
      weekRiskLevel: workload.summary.riskLevel,
      overloadedDaysCount: workload.summary.overloadedDaysCount,
    },
    weeklyActivity,
    todaysSchedule,
    upcomingDeadlines,
    recentlyCompleted,
    alerts,
    workloadSummary: workload.summary,
    productivitySummary: {
      label: insights.range.label,
      completionRate: insights.overview.completionRate,
      onTimeCompletionRate: insights.overview.onTimeCompletionRate,
      adherenceRate: insights.scheduleAdherence.adherenceRate,
      hasAdherenceData: insights.scheduleAdherence.hasData,
    },
  }
}
