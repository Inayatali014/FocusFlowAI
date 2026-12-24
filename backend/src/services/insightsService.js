import {
  FocusSession,
  ScheduleBlock,
  SchedulingPreference,
  Task,
} from '../models/index.js'
import { AppError } from '../utils/AppError.js'
import {
  addDays,
  getTodayDateStr,
  getWeekDates,
  isValidDateStr,
  localDateTimeToUtc,
} from './schedulingEngine.js'

const ALLOWED_PERIODS = new Set(['today', 'week', 'month', 'custom'])
const MAX_CUSTOM_DAYS = 366

function dateInTimezone(dateValue, timezone) {
  if (!dateValue) return null
  const date = new Date(dateValue)
  if (Number.isNaN(date.getTime())) return null
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone || 'UTC',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date)
  } catch {
    return date.toISOString().slice(0, 10)
  }
}

function taskDueDateStr(dueAt) {
  if (!dueAt) return null
  const dt = new Date(dueAt)
  if (Number.isNaN(dt.getTime())) return null
  // Date-only task deadlines are stored at 12:00:00Z
  return dt.toISOString().slice(0, 10)
}

function diffDaysInclusive(startDate, endDate) {
  const [sy, sm, sd] = startDate.split('-').map(Number)
  const [ey, em, ed] = endDate.split('-').map(Number)
  const s = Date.UTC(sy, sm - 1, sd)
  const e = Date.UTC(ey, em - 1, ed)
  return Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1
}

function getMonthBounds(todayStr) {
  const [year, month] = todayStr.split('-').map(Number)
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const endDate = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`
  return { startDate, endDate }
}

function enumerateDates(startDate, endDate) {
  const dates = []
  let cursor = startDate
  while (cursor <= endDate && dates.length <= MAX_CUSTOM_DAYS) {
    dates.push(cursor)
    cursor = addDays(cursor, 1)
  }
  return dates
}

function formatShortLabel(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0))
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

function formatWeekdayLabel(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0))
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    timeZone: 'UTC',
  })
}

export function resolveDateRange({
  period = 'week',
  startDate,
  endDate,
  timezone = 'UTC',
}) {
  const normalizedPeriod = ALLOWED_PERIODS.has(period) ? period : 'week'
  const todayStr = getTodayDateStr(timezone)

  let resolvedStart = todayStr
  let resolvedEnd = todayStr
  let label = 'Today'

  if (normalizedPeriod === 'today') {
    resolvedStart = todayStr
    resolvedEnd = todayStr
    label = `Today (${formatShortLabel(todayStr)})`
  } else if (normalizedPeriod === 'week') {
    const weekDates = getWeekDates(todayStr)
    resolvedStart = weekDates[0]
    resolvedEnd = weekDates[6]
    label = `This Week (${formatShortLabel(resolvedStart)} – ${formatShortLabel(resolvedEnd)})`
  } else if (normalizedPeriod === 'month') {
    const bounds = getMonthBounds(todayStr)
    resolvedStart = bounds.startDate
    resolvedEnd = bounds.endDate
    const [y, m] = todayStr.split('-').map(Number)
    const monthName = new Date(Date.UTC(y, m - 1, 15)).toLocaleDateString(
      'en-US',
      { month: 'long', year: 'numeric', timeZone: 'UTC' }
    )
    label = monthName
  } else if (normalizedPeriod === 'custom') {
    if (!startDate || !endDate) {
      throw new AppError(
        'Both startDate and endDate (YYYY-MM-DD) are required for a custom range.',
        400
      )
    }
    if (!isValidDateStr(startDate) || !isValidDateStr(endDate)) {
      throw new AppError(
        'Invalid date format. Please use YYYY-MM-DD for startDate and endDate.',
        400
      )
    }
    if (startDate > endDate) {
      throw new AppError('Start date cannot be after end date.', 400)
    }
    const daySpan = diffDaysInclusive(startDate, endDate)
    if (daySpan > MAX_CUSTOM_DAYS) {
      throw new AppError(
        `Custom date range cannot exceed ${MAX_CUSTOM_DAYS} days.`,
        400
      )
    }
    resolvedStart = startDate
    resolvedEnd = endDate
    label = `${formatShortLabel(resolvedStart)} – ${formatShortLabel(resolvedEnd)}`
  }

  const dayCount = diffDaysInclusive(resolvedStart, resolvedEnd)
  const prevEnd = addDays(resolvedStart, -1)
  const prevStart = addDays(prevEnd, -(dayCount - 1))

  return {
    period: normalizedPeriod,
    startDate: resolvedStart,
    endDate: resolvedEnd,
    dayCount,
    label,
    todayStr,
    timezone,
    previousRange: {
      startDate: prevStart,
      endDate: prevEnd,
    },
  }
}

function roundPct(numerator, denominator) {
  if (!denominator || denominator <= 0) return null
  return Math.round((numerator / denominator) * 100)
}

function classifyTaskPeriodMembership(task, startDate, endDate, timezone) {
  const dueStr = taskDueDateStr(task.dueAt)
  const completedStr = task.completedAt
    ? dateInTimezone(task.completedAt, timezone)
    : null
  const createdStr = dateInTimezone(task.createdAt, timezone)

  const inRange = (d) => Boolean(d && d >= startDate && d <= endDate)

  if (task.status === 'Completed') {
    if (completedStr) return inRange(completedStr)
    if (dueStr) return inRange(dueStr)
    return inRange(createdStr)
  }

  // Active (To Do / In Progress): include if due in range, or created in range when undated
  if (dueStr) return inRange(dueStr)
  return inRange(createdStr)
}

function computeOverviewForSet(tasks, todayStr, timezone) {
  let totalTasks = 0
  let completedTasks = 0
  let pendingTasks = 0
  let overdueTasks = 0

  let completedEarly = 0
  let completedOnTime = 0
  let completedLate = 0
  let completedNoDeadline = 0
  let completedMissingTimestamp = 0
  let upcomingDeadlines = 0
  let noDeadlinePending = 0

  const categoryMap = {}

  for (const task of tasks) {
    totalTasks += 1
    const cat = task.category || 'Other'
    if (!categoryMap[cat]) {
      categoryMap[cat] = {
        category: cat,
        total: 0,
        completed: 0,
        pending: 0,
        overdue: 0,
      }
    }
    categoryMap[cat].total += 1

    const dueStr = taskDueDateStr(task.dueAt)
    const isCompleted = task.status === 'Completed'

    if (isCompleted) {
      completedTasks += 1
      categoryMap[cat].completed += 1

      if (!dueStr) {
        completedNoDeadline += 1
      } else if (!task.completedAt) {
        completedMissingTimestamp += 1
      } else {
        const completedStr = dateInTimezone(task.completedAt, timezone)
        if (completedStr < dueStr) completedEarly += 1
        else if (completedStr === dueStr) completedOnTime += 1
        else completedLate += 1
      }
    } else {
      pendingTasks += 1
      categoryMap[cat].pending += 1

      if (!dueStr) {
        noDeadlinePending += 1
      } else if (dueStr < todayStr) {
        overdueTasks += 1
        categoryMap[cat].overdue += 1
      } else {
        upcomingDeadlines += 1
      }
    }
  }

  const onTimeEligible = completedEarly + completedOnTime + completedLate
  const onTimeCount = completedEarly + completedOnTime

  return {
    overview: {
      totalTasks,
      completedTasks,
      pendingTasks,
      overdueTasks,
      completionRate: roundPct(completedTasks, totalTasks),
      onTimeCompletionRate: roundPct(onTimeCount, onTimeEligible),
      onTimeEligibleCount: onTimeEligible,
    },
    deadlinePerformance: {
      completedEarly,
      completedOnTime,
      completedLate,
      completedNoDeadline,
      completedMissingTimestamp,
      currentlyOverdue: overdueTasks,
      upcomingDeadlines,
      noDeadlinePending,
    },
    categoryBreakdown: Object.values(categoryMap).sort(
      (a, b) => b.total - a.total
    ),
  }
}

function buildTrendBuckets(dates, periodTasks, scheduleTaskBlocks, timezone) {
  const useWeekly = dates.length > 31
  const buckets = []
  const bucketIndexByDate = new Map()

  if (useWeekly) {
    for (let i = 0; i < dates.length; i += 7) {
      const slice = dates.slice(i, i + 7)
      const start = slice[0]
      const end = slice[slice.length - 1]
      const idx = buckets.length
      buckets.push({
        key: start,
        label: formatShortLabel(start),
        rangeLabel: `${formatShortLabel(start)} – ${formatShortLabel(end)}`,
        completed: 0,
        pending: 0,
        planned: 0,
        completedPlanned: 0,
      })
      for (const d of slice) bucketIndexByDate.set(d, idx)
    }
  } else {
    const isWeek = dates.length === 7
    for (const d of dates) {
      bucketIndexByDate.set(d, buckets.length)
      buckets.push({
        key: d,
        label: isWeek ? formatWeekdayLabel(d) : formatShortLabel(d),
        rangeLabel: formatShortLabel(d),
        completed: 0,
        pending: 0,
        planned: 0,
        completedPlanned: 0,
      })
    }
  }

  for (const task of periodTasks) {
    if (task.status === 'Completed') {
      const completedDate =
        (task.completedAt && dateInTimezone(task.completedAt, timezone)) ||
        taskDueDateStr(task.dueAt) ||
        dateInTimezone(task.createdAt, timezone)
      const idx = bucketIndexByDate.get(completedDate)
      if (idx !== undefined) buckets[idx].completed += 1
    } else {
      const pendingDate =
        taskDueDateStr(task.dueAt) || dateInTimezone(task.createdAt, timezone)
      const idx = bucketIndexByDate.get(pendingDate)
      if (idx !== undefined) buckets[idx].pending += 1
    }
  }

  for (const block of scheduleTaskBlocks) {
    const idx = bucketIndexByDate.get(block.date)
    if (idx === undefined) continue
    buckets[idx].planned += 1
    if (block.effectiveCompleted) {
      buckets[idx].completedPlanned += 1
    }
  }

  return {
    granularity: useWeekly ? 'weekly' : 'daily',
    buckets,
  }
}

export async function getProductivityInsights(userId, query = {}) {
  const pref = await SchedulingPreference.findOne({ userId })
    .select('timezone')
    .lean()
  const timezone = pref?.timezone || 'UTC'

  const range = resolveDateRange({
    period: query.period || 'week',
    startDate: query.startDate,
    endDate: query.endDate,
    timezone,
  })

  const rangeStartUtc = localDateTimeToUtc(range.startDate, '00:00', timezone)
  const rangeEndUtc = localDateTimeToUtc(range.endDate, '23:59', timezone)
  rangeEndUtc.setUTCSeconds(59, 999)

  const [allTasks, scheduleBlocks, focusSessions] = await Promise.all([
    Task.find({ userId })
      .select('title category priority status dueAt completedAt createdAt')
      .lean(),
    ScheduleBlock.find({
      userId,
      date: { $gte: range.startDate, $lte: range.endDate },
    })
      .select('itemType taskId date startMinutes endMinutes status')
      .lean(),
    FocusSession.find({
      userId,
      startedAt: { $gte: rangeStartUtc, $lte: rangeEndUtc },
    })
      .select('taskId elapsedSeconds startedAt endedAt')
      .lean(),
  ])

  const taskMap = new Map(allTasks.map((t) => [String(t._id), t]))

  const periodTasks = allTasks.filter((task) =>
    classifyTaskPeriodMembership(task, range.startDate, range.endDate, timezone)
  )

  const previousPeriodTasks = allTasks.filter((task) =>
    classifyTaskPeriodMembership(
      task,
      range.previousRange.startDate,
      range.previousRange.endDate,
      timezone
    )
  )

  const { overview, deadlinePerformance, categoryBreakdown } =
    computeOverviewForSet(periodTasks, range.todayStr, timezone)

  const prevComputed = computeOverviewForSet(
    previousPeriodTasks,
    range.todayStr,
    timezone
  )

  // Always surface true current overdue count across all active user tasks too
  const totalOverdueAllTime = allTasks.filter((task) => {
    if (task.status === 'Completed') return false
    const dueStr = taskDueDateStr(task.dueAt)
    return Boolean(dueStr && dueStr < range.todayStr)
  }).length

  // Schedule Adherence (strictly from real ScheduleBlock rows)
  const scheduledTaskBlocks = []
  let standaloneTimeBlockCount = 0
  let scheduledTimeBlockMinutes = 0

  for (const block of scheduleBlocks) {
    if (block.itemType === 'task') {
      const linkedTask = block.taskId ? taskMap.get(String(block.taskId)) : null
      const effectiveCompleted = Boolean(
        block.status === 'Completed' || linkedTask?.status === 'Completed'
      )
      scheduledTaskBlocks.push({
        ...block,
        effectiveCompleted,
      })
    } else {
      standaloneTimeBlockCount += 1
      scheduledTimeBlockMinutes += Math.max(
        0,
        (block.endMinutes ?? 0) - (block.startMinutes ?? 0)
      )
    }
  }

  const plannedTasksCount = scheduledTaskBlocks.length
  const completedPlannedCount = scheduledTaskBlocks.filter(
    (b) => b.effectiveCompleted
  ).length
  const missedMarkedCount = scheduledTaskBlocks.filter(
    (b) => !b.effectiveCompleted && b.status === 'Missed'
  ).length
  const incompletePlannedCount = plannedTasksCount - completedPlannedCount

  const scheduledTaskIdSet = new Set(
    scheduledTaskBlocks.filter((b) => b.taskId).map((b) => String(b.taskId))
  )
  const completedUnplannedCount = periodTasks.filter(
    (t) => t.status === 'Completed' && !scheduledTaskIdSet.has(String(t._id))
  ).length

  const scheduleAdherence = {
    hasData: plannedTasksCount > 0,
    plannedTasks: plannedTasksCount,
    completedPlannedTasks: completedPlannedCount,
    incompletePlannedTasks: incompletePlannedCount,
    missedMarkedTasks: missedMarkedCount,
    completedUnplannedTasks: completedUnplannedCount,
    adherenceRate: roundPct(completedPlannedCount, plannedTasksCount),
    standaloneTimeBlocks: standaloneTimeBlockCount,
    scheduledTimeBlockMinutes,
    reschedulingHistoryAvailable: false,
    note:
      plannedTasksCount > 0
        ? 'Calculated from scheduled tasks inside Smart Planner. Historical reschedule counts are not yet tracked.'
        : 'No tasks were scheduled in Smart Planner for this period. Schedule tasks to measure adherence.',
  }

  // Focus & Time Analysis (strictly from real FocusSession docs — never fabricated from estimates)
  let focusAnalysis = {
    hasData: false,
    sessionCount: 0,
    totalTrackedMinutes: null,
    avgSessionMinutes: null,
    completedTasksTimeMinutes: null,
    note: 'No tracked focus sessions are recorded for this period. Focus durations are never estimated from task time estimates.',
  }

  if (focusSessions.length > 0) {
    let totalSeconds = 0
    let completedTaskSeconds = 0
    for (const session of focusSessions) {
      const secs = Math.max(0, Number(session.elapsedSeconds) || 0)
      totalSeconds += secs
      if (session.taskId) {
        const linked = taskMap.get(String(session.taskId))
        if (linked?.status === 'Completed') {
          completedTaskSeconds += secs
        }
      }
    }
    const totalMinutes = Math.round(totalSeconds / 60)
    focusAnalysis = {
      hasData: true,
      sessionCount: focusSessions.length,
      totalTrackedMinutes: totalMinutes,
      avgSessionMinutes: Math.round(totalMinutes / focusSessions.length),
      completedTasksTimeMinutes: Math.round(completedTaskSeconds / 60),
      note: 'Calculated from recorded FocusSession entries.',
    }
  }

  const dates = enumerateDates(range.startDate, range.endDate)
  const trends = buildTrendBuckets(
    dates,
    periodTasks,
    scheduledTaskBlocks,
    timezone
  )

  const comparison = {
    previousPeriodLabel: `${formatShortLabel(range.previousRange.startDate)} – ${formatShortLabel(range.previousRange.endDate)}`,
    previousTotalTasks: prevComputed.overview.totalTasks,
    previousCompletedTasks: prevComputed.overview.completedTasks,
    previousCompletionRate: prevComputed.overview.completionRate,
    completedDelta:
      prevComputed.overview.totalTasks > 0
        ? overview.completedTasks - prevComputed.overview.completedTasks
        : null,
    completionRateDelta:
      overview.completionRate !== null &&
      prevComputed.overview.completionRate !== null
        ? overview.completionRate - prevComputed.overview.completionRate
        : null,
  }

  return {
    range: {
      period: range.period,
      startDate: range.startDate,
      endDate: range.endDate,
      dayCount: range.dayCount,
      label: range.label,
      timezone: range.timezone,
      todayStr: range.todayStr,
    },
    overview: {
      ...overview,
      totalOverdueAllTime,
    },
    comparison,
    deadlinePerformance,
    scheduleAdherence,
    focusAnalysis,
    trends,
    categoryBreakdown,
    dataQuality: {
      totalTasksAllTime: allTasks.length,
      tasksInPeriod: periodTasks.length,
      hasEnoughHistoryForAi:
        periodTasks.length >= 2 || scheduledTaskBlocks.length >= 2,
      missingCompletionTimestamps: deadlinePerformance.completedMissingTimestamp,
    },
  }
}
