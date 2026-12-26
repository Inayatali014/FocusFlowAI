import { ScheduleBlock, SchedulingPreference, Task } from '../models/index.js'
import {
  addDays,
  getDayOfWeek,
  getTodayDateStr,
  getWeekDates,
  isValidDateStr,
  timeToMinutes,
} from './schedulingEngine.js'

const PRIORITY_HIGH_SET = new Set(['High', 'Urgent'])

function taskDueDateStr(dueAt) {
  if (!dueAt) return null
  const dt = new Date(dueAt)
  if (Number.isNaN(dt.getTime())) return null
  return dt.toISOString().slice(0, 10)
}

function formatShortDay(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0))
  return {
    weekday: dt.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }),
    label: dt.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    }),
  }
}

export function classifyRiskLevel(utilizationPercent, workloadMinutes, capacityMinutes, isWorkingDay) {
  if (workloadMinutes <= 0) return 'Balanced'
  if (!isWorkingDay || capacityMinutes <= 0) return 'Overloaded'
  if (utilizationPercent > 100) return 'Overloaded'
  if (utilizationPercent > 80) return 'High Workload'
  return 'Balanced'
}

export async function getWorkloadIntelligence(userId, query = {}) {
  const prefDoc = await SchedulingPreference.findOne({ userId }).lean()
  const preferences = {
    workingDays:
      Array.isArray(prefDoc?.workingDays) && prefDoc.workingDays.length > 0
        ? prefDoc.workingDays
        : [1, 2, 3, 4, 5],
    workStartTime: prefDoc?.workStartTime || '09:00',
    workEndTime: prefDoc?.workEndTime || '17:30',
    breakDurationMinutes:
      typeof prefDoc?.breakDurationMinutes === 'number'
        ? prefDoc.breakDurationMinutes
        : 15,
    focusSessionMinutes:
      typeof prefDoc?.focusSessionMinutes === 'number'
        ? prefDoc.focusSessionMinutes
        : 60,
    timezone: prefDoc?.timezone || 'UTC',
  }

  const todayStr = getTodayDateStr(preferences.timezone)
  const anchor =
    query.date && isValidDateStr(query.date) ? query.date : todayStr

  const currentWeekDates = getWeekDates(anchor)
  const nextWeekStart = addDays(currentWeekDates[6], 1)
  const forecastDates = Array.from({ length: 7 }, (_, i) =>
    addDays(nextWeekStart, i)
  )
  const allDates = [...currentWeekDates, ...forecastDates]
  const rangeStart = allDates[0]
  const rangeEnd = allDates[allDates.length - 1]

  const workStartMin = timeToMinutes(preferences.workStartTime) ?? 540
  const workEndMin = timeToMinutes(preferences.workEndTime) ?? 1050
  const rawDailyWorkingMinutes = Math.max(0, workEndMin - workStartMin)

  const [allTasks, blocks] = await Promise.all([
    Task.find({ userId })
      .select('title category priority status dueAt estimatedMinutes')
      .lean(),
    ScheduleBlock.find({
      userId,
      date: { $gte: rangeStart, $lte: rangeEnd },
    })
      .select('itemType taskId title blockType date startMinutes endMinutes status')
      .lean(),
  ])

  const activeTasks = allTasks.filter((t) => t.status !== 'Completed')
  const taskMap = new Map(allTasks.map((t) => [String(t._id), t]))

  // Track which tasks are already scheduled somewhere in the 14-day window
  // (also fetch any scheduled taskIds outside this range to avoid double counting)
  const scheduledTaskBlocksAll = await ScheduleBlock.find({
    userId,
    itemType: 'task',
    taskId: { $ne: null },
  })
    .select('taskId date')
    .lean()
  const scheduledDateByTaskId = new Map(
    scheduledTaskBlocksAll.map((b) => [String(b.taskId), b.date])
  )

  const blocksByDate = new Map()
  for (const b of blocks) {
    if (!blocksByDate.has(b.date)) blocksByDate.set(b.date, [])
    blocksByDate.get(b.date).push(b)
  }

  // Group unscheduled active tasks by due date
  const unscheduledDueByDate = new Map()
  let unscheduledNoDueCount = 0
  let unscheduledNoDueMinutes = 0
  let overdueTasksCount = 0
  let approachingDeadlineCount = 0
  let highPriorityActiveCount = 0
  const approachingCutoff = addDays(todayStr, 3)

  const categoryTotals = {}
  const atRiskTasks = []

  for (const task of activeTasks) {
    const taskId = String(task._id)
    const est = Number(task.estimatedMinutes) || 45
    const dueStr = taskDueDateStr(task.dueAt)
    const isHigh = PRIORITY_HIGH_SET.has(task.priority)
    const scheduledDate = scheduledDateByTaskId.get(taskId) || null

    if (isHigh) highPriorityActiveCount += 1

    const cat = task.category || 'Other'
    if (!categoryTotals[cat]) {
      categoryTotals[cat] = {
        category: cat,
        taskCount: 0,
        estimatedMinutes: 0,
      }
    }
    categoryTotals[cat].taskCount += 1
    categoryTotals[cat].estimatedMinutes += est

    const riskReasons = []
    if (dueStr && dueStr < todayStr) {
      overdueTasksCount += 1
      riskReasons.push(`Overdue (was due ${dueStr}).`)
    } else if (dueStr && dueStr <= approachingCutoff) {
      approachingDeadlineCount += 1
      if (isHigh) {
        riskReasons.push(
          `${task.priority} priority due ${dueStr === todayStr ? 'today' : dueStr}.`
        )
      } else if (est >= 120) {
        riskReasons.push(`Large effort (${est}m) due soon (${dueStr}).`)
      }
    }

    if (dueStr && scheduledDate && scheduledDate > dueStr) {
      riskReasons.push(`Scheduled (${scheduledDate}) after due date (${dueStr}).`)
    }

    if (riskReasons.length > 0) {
      atRiskTasks.push({
        id: taskId,
        title: task.title,
        category: cat,
        priority: task.priority,
        status: task.status,
        dueDate: dueStr,
        estimatedMinutes: est,
        scheduledDate,
        riskLevel:
          dueStr && dueStr < todayStr
            ? 'Critical'
            : scheduledDate && dueStr && scheduledDate > dueStr
              ? 'Critical'
              : 'Warning',
        reasons: riskReasons,
      })
    }

    if (!scheduledDate) {
      if (dueStr) {
        if (!unscheduledDueByDate.has(dueStr)) {
          unscheduledDueByDate.set(dueStr, [])
        }
        unscheduledDueByDate.get(dueStr).push(task)
      } else {
        unscheduledNoDueCount += 1
        unscheduledNoDueMinutes += est
      }
    }
  }

  // Build daily workload records across current week + 7-day forecast
  function buildDayRecord(dateStr) {
    const dow = getDayOfWeek(dateStr)
    const isWorkingDay = preferences.workingDays.includes(dow)
    const rawWorkingMinutes = isWorkingDay ? rawDailyWorkingMinutes : 0
    const dayBlocks = blocksByDate.get(dateStr) || []
    const meta = formatShortDay(dateStr)

    let committedBlockMinutes = 0
    let scheduledTaskMinutes = 0
    let scheduledTaskCount = 0
    let meetingMinutes = 0
    let scheduledFocusMinutes = 0
    let highPriorityOnDay = 0

    for (const block of dayBlocks) {
      const duration = Math.max(0, (block.endMinutes ?? 0) - (block.startMinutes ?? 0))
      if (block.itemType === 'task') {
        const linkedTask = block.taskId ? taskMap.get(String(block.taskId)) : null
        // Exclude completed tasks from remaining active workload
        if (block.status === 'Completed' || linkedTask?.status === 'Completed') {
          continue
        }
        scheduledTaskMinutes += duration
        scheduledFocusMinutes += duration
        scheduledTaskCount += 1
        if (linkedTask && PRIORITY_HIGH_SET.has(linkedTask.priority)) {
          highPriorityOnDay += 1
        }
      } else {
        committedBlockMinutes += duration
        if (block.blockType === 'Meeting') meetingMinutes += duration
        else if (block.blockType === 'Focus Session') scheduledFocusMinutes += duration
      }
    }

    const dueTasks = unscheduledDueByDate.get(dateStr) || []
    let dueTaskMinutes = 0
    for (const task of dueTasks) {
      dueTaskMinutes += Number(task.estimatedMinutes) || 45
      if (PRIORITY_HIGH_SET.has(task.priority)) {
        highPriorityOnDay += 1
      }
    }

    const availableCapacityMinutes = Math.max(
      0,
      rawWorkingMinutes - committedBlockMinutes
    )
    const estimatedWorkloadMinutes = scheduledTaskMinutes + dueTaskMinutes
    const remainingCapacityMinutes =
      availableCapacityMinutes - estimatedWorkloadMinutes

    const utilizationPercent =
      availableCapacityMinutes > 0
        ? Math.round((estimatedWorkloadMinutes / availableCapacityMinutes) * 100)
        : estimatedWorkloadMinutes > 0
          ? 100
          : 0

    const riskLevel = classifyRiskLevel(
      utilizationPercent,
      estimatedWorkloadMinutes,
      availableCapacityMinutes,
      isWorkingDay
    )

    const reasons = []
    if (riskLevel === 'Overloaded') {
      if (!isWorkingDay) {
        reasons.push('Work assigned on a configured non-working day.')
      } else if (availableCapacityMinutes === 0) {
        reasons.push('Existing time blocks consume all working hours.')
      } else {
        reasons.push(
          `Exceeds available capacity by ${Math.abs(remainingCapacityMinutes)}m.`
        )
      }
    } else if (riskLevel === 'High Workload') {
      reasons.push(`Using ${utilizationPercent}% of available daily capacity.`)
    }
    if (highPriorityOnDay >= 3) {
      reasons.push(`${highPriorityOnDay} high/urgent priority tasks land on this day.`)
    }

    return {
      date: dateStr,
      weekday: meta.weekday,
      label: meta.label,
      isWorkingDay,
      isToday: dateStr === todayStr,
      rawWorkingMinutes,
      committedBlockMinutes,
      availableCapacityMinutes,
      meetingMinutes,
      scheduledFocusMinutes,
      scheduledTaskMinutes,
      dueTaskMinutes,
      estimatedWorkloadMinutes,
      remainingCapacityMinutes,
      utilizationPercent,
      riskLevel,
      taskCount: scheduledTaskCount + dueTasks.length,
      highPriorityCount: highPriorityOnDay,
      reasons,
    }
  }

  const currentWeekDays = currentWeekDates.map(buildDayRecord)
  const forecastDays = forecastDates.map(buildDayRecord)

  // Flag tasks due on overloaded days
  const overloadedDateMap = new Map(
    [...currentWeekDays, ...forecastDays]
      .filter((d) => d.riskLevel === 'Overloaded')
      .map((d) => [d.date, d])
  )
  for (const riskItem of atRiskTasks) {
    const targetDay = riskItem.scheduledDate || riskItem.dueDate
    if (targetDay && overloadedDateMap.has(targetDay)) {
      riskItem.reasons.push(`Falls on overloaded day (${targetDay}).`)
    }
  }

  function summarizeDays(days) {
    const totalEstimatedWorkloadMinutes = days.reduce(
      (sum, d) => sum + d.estimatedWorkloadMinutes,
      0
    )
    const availableCapacityMinutes = days.reduce(
      (sum, d) => sum + d.availableCapacityMinutes,
      0
    )
    const remainingCapacityMinutes =
      availableCapacityMinutes - totalEstimatedWorkloadMinutes
    const utilizationPercent =
      availableCapacityMinutes > 0
        ? Math.round((totalEstimatedWorkloadMinutes / availableCapacityMinutes) * 100)
        : totalEstimatedWorkloadMinutes > 0
          ? 100
          : 0
    const overloadedDaysCount = days.filter(
      (d) => d.riskLevel === 'Overloaded'
    ).length
    const highWorkloadDaysCount = days.filter(
      (d) => d.riskLevel === 'High Workload'
    ).length

    const riskLevel =
      overloadedDaysCount > 0 || utilizationPercent > 100
        ? 'Overloaded'
        : highWorkloadDaysCount > 0 || utilizationPercent > 80
          ? 'High Workload'
          : 'Balanced'

    return {
      totalEstimatedWorkloadMinutes,
      availableCapacityMinutes,
      remainingCapacityMinutes,
      utilizationPercent,
      riskLevel,
      overloadedDaysCount,
      highWorkloadDaysCount,
    }
  }

  const weekSummary = summarizeDays(currentWeekDays)
  const forecastSummary = summarizeDays(forecastDays)

  // Deterministic rebalance recommendations (no fake numbers)
  const recommendations = []
  const overloadedCurrent = currentWeekDays.filter(
    (d) => d.riskLevel === 'Overloaded'
  )
  const lightDays = [...currentWeekDays, ...forecastDays].filter(
    (d) => d.isWorkingDay && d.remainingCapacityMinutes >= 60 && d.date >= todayStr
  )

  if (overdueTasksCount > 0) {
    recommendations.push({
      id: 'rec-overdue',
      severity: 'critical',
      title: `Address ${overdueTasksCount} overdue ${overdueTasksCount === 1 ? 'task' : 'tasks'}`,
      description:
        'Reschedule or complete overdue items first so they stop compounding upcoming workload.',
      actionLabel: 'Review tasks',
      actionPath: '/tasks',
    })
  }

  if (overloadedCurrent.length > 0) {
    const firstOverloaded = overloadedCurrent[0]
    const targetDay = lightDays[0]
    recommendations.push({
      id: 'rec-rebalance',
      severity: 'warning',
      title: `${firstOverloaded.label} is overloaded (${firstOverloaded.utilizationPercent}%)`,
      description: targetDay
        ? `Consider shifting non-urgent work toward ${targetDay.label}, which has ${targetDay.remainingCapacityMinutes}m free.`
        : 'Consider deferring lower-priority tasks or adjusting working hours in Smart Planner.',
      actionLabel: 'Open planner',
      actionPath: '/planner',
    })
  }

  if (unscheduledNoDueCount > 0) {
    recommendations.push({
      id: 'rec-unscheduled',
      severity: 'info',
      title: `${unscheduledNoDueCount} active ${unscheduledNoDueCount === 1 ? 'task has' : 'tasks have'} no deadline`,
      description: `These represent ${unscheduledNoDueMinutes}m of estimated effort not yet placed on a day.`,
      actionLabel: 'Schedule tasks',
      actionPath: '/planner',
    })
  }

  return {
    todayStr,
    preferences,
    range: {
      startDate: currentWeekDates[0],
      endDate: currentWeekDates[6],
      forecastEndDate: forecastDates[6],
    },
    summary: {
      ...weekSummary,
      activeTasksCount: activeTasks.length,
      overdueTasksCount,
      approachingDeadlineCount,
      highPriorityActiveCount,
      unscheduledNoDueCount,
      unscheduledNoDueMinutes,
      tasksRequiringAttention: atRiskTasks.length,
    },
    daily: currentWeekDays,
    forecast: {
      ...forecastSummary,
      days: forecastDays,
    },
    byCategory: Object.values(categoryTotals).sort(
      (a, b) => b.estimatedMinutes - a.estimatedMinutes
    ),
    atRiskTasks: atRiskTasks
      .sort((a, b) => {
        if (a.riskLevel !== b.riskLevel) {
          return a.riskLevel === 'Critical' ? -1 : 1
        }
        if (!a.dueDate && !b.dueDate) return 0
        if (!a.dueDate) return 1
        if (!b.dueDate) return -1
        return a.dueDate.localeCompare(b.dueDate)
      })
      .slice(0, 12),
    recommendations,
    hasData: activeTasks.length > 0 || blocks.length > 0,
  }
}
