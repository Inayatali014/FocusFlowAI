const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/
const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/

export function isValidDateStr(value) {
  if (!DATE_REGEX.test(String(value || ''))) return false
  const [y, m, d] = String(value).split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  )
}

export function isValidTimeStr(value) {
  return TIME_REGEX.test(String(value || ''))
}

export function timeToMinutes(timeStr) {
  const match = TIME_REGEX.exec(String(timeStr || ''))
  if (!match) return null
  return Number(match[1]) * 60 + Number(match[2])
}

export function minutesToTime(totalMinutes) {
  const clamped = Math.max(0, Math.min(1440, Math.round(totalMinutes)))
  const hh = Math.floor(clamped / 60) % 24
  const mm = clamped % 60
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`
}

export function getDayOfWeek(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0)).getUTCDay()
}

export function addDays(dateStr, offset) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + offset, 12, 0, 0))
  return dt.toISOString().slice(0, 10)
}

export function getWeekDates(anchorDateStr) {
  const dow = getDayOfWeek(anchorDateStr)
  // Week starts on Monday (ISO)
  const diffToMonday = dow === 0 ? -6 : 1 - dow
  const monday = addDays(anchorDateStr, diffToMonday)
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i))
}

export function getTodayDateStr(timezone = 'UTC') {
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone || 'UTC',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
    return formatter.format(new Date())
  } catch {
    return new Date().toISOString().slice(0, 10)
  }
}

export function isValidTimezone(tz) {
  if (!tz || typeof tz !== 'string') return false
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz })
    return true
  } catch {
    return false
  }
}

/**
 * Converts a local date + HH:MM in the user's IANA timezone into a UTC Date.
 */
export function localDateTimeToUtc(dateStr, timeStr, timezone = 'UTC') {
  const [year, month, day] = dateStr.split('-').map(Number)
  const [hour, minute] = timeStr.split(':').map(Number)
  const naiveUtc = new Date(Date.UTC(year, month - 1, day, hour, minute, 0, 0))

  if (!timezone || timezone === 'UTC') return naiveUtc

  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    })
    const parts = formatter.formatToParts(naiveUtc)
    const map = {}
    for (const part of parts) {
      map[part.type] = part.value
    }
    const tzYear = Number(map.year)
    const tzMonth = Number(map.month)
    const tzDay = Number(map.day)
    const tzHour = Number(map.hour) === 24 ? 0 : Number(map.hour)
    const tzMinute = Number(map.minute)
    const asUtcMs = Date.UTC(tzYear, tzMonth - 1, tzDay, tzHour, tzMinute, 0, 0)
    const offsetMs = asUtcMs - naiveUtc.getTime()
    return new Date(naiveUtc.getTime() - offsetMs)
  } catch {
    return naiveUtc
  }
}

export function intervalsOverlap(startA, endA, startB, endB) {
  return startA < endB && startB < endA
}

/**
 * Deterministically detects overlaps, working-hour violations,
 * non-working-day scheduling, and deadline risks.
 */
export function detectConflicts(items = [], taskMap = new Map(), preferences = {}) {
  const conflicts = []
  const workStart = timeToMinutes(preferences.workStartTime || '09:00') ?? 540
  const workEnd = timeToMinutes(preferences.workEndTime || '17:30') ?? 1050
  const workingDays = Array.isArray(preferences.workingDays)
    ? preferences.workingDays
    : [1, 2, 3, 4, 5]

  const byDate = new Map()
  for (const item of items) {
    if (!item?.date) continue
    if (!byDate.has(item.date)) byDate.set(item.date, [])
    byDate.get(item.date).push(item)
  }

  for (const [dateStr, dayItems] of byDate.entries()) {
    const sorted = [...dayItems].sort(
      (a, b) => a.startMinutes - b.startMinutes
    )
    const dow = getDayOfWeek(dateStr)

    // 1. Pairwise overlaps
    for (let i = 0; i < sorted.length; i += 1) {
      const a = sorted[i]
      for (let j = i + 1; j < sorted.length; j += 1) {
        const b = sorted[j]
        if (b.startMinutes >= a.endMinutes) break
        if (intervalsOverlap(a.startMinutes, a.endMinutes, b.startMinutes, b.endMinutes)) {
          const bothTasks = a.itemType === 'task' && b.itemType === 'task'
          conflicts.push({
            id: `overlap-${a.id}-${b.id}`,
            type: 'overlap',
            severity: 'error',
            date: dateStr,
            itemIds: [String(a.id), String(b.id)],
            message: bothTasks
              ? `Overlapping tasks: "${a.title}" (${a.startTime}–${a.endTime}) and "${b.title}" (${b.startTime}–${b.endTime}).`
              : `Schedule overlap: "${a.title}" (${a.startTime}–${a.endTime}) overlaps with "${b.title}" (${b.startTime}–${b.endTime}).`,
          })
        }
      }
    }

    // 2. Working hours, working days, and deadline feasibility
    for (const item of sorted) {
      if (item.status === 'Completed') continue

      if (!workingDays.includes(dow)) {
        conflicts.push({
          id: `nonworkday-${item.id}`,
          type: 'non_working_day',
          severity: 'warning',
          date: dateStr,
          itemIds: [String(item.id)],
          message: `"${item.title}" is scheduled on a non-working day (${dateStr}).`,
        })
      } else if (item.startMinutes < workStart || item.endMinutes > workEnd) {
        conflicts.push({
          id: `hours-${item.id}`,
          type: 'outside_working_hours',
          severity: 'warning',
          date: dateStr,
          itemIds: [String(item.id)],
          message: `"${item.title}" (${item.startTime}–${item.endTime}) falls outside working hours (${preferences.workStartTime}–${preferences.workEndTime}).`,
        })
      }

      if (item.itemType === 'task' && item.taskId) {
        const linkedTask = taskMap.get(String(item.taskId))
        if (linkedTask?.dueAt) {
          const dueDateStr = new Date(linkedTask.dueAt).toISOString().slice(0, 10)
          if (dateStr > dueDateStr) {
            conflicts.push({
              id: `deadline-${item.id}`,
              type: 'after_deadline',
              severity: 'error',
              date: dateStr,
              itemIds: [String(item.id)],
              message: `"${item.title}" is scheduled after its due date (${dueDateStr}).`,
            })
          }
        }
      }
    }
  }

  return conflicts
}

/**
 * Computes free intervals within working hours for a given day,
 * optionally applying a break buffer around existing items.
 */
export function computeFreeSlots(
  dateStr,
  existingItems = [],
  preferences = {},
  { minMinutes = 15, includeBuffer = false } = {}
) {
  const workStart = timeToMinutes(preferences.workStartTime || '09:00') ?? 540
  const workEnd = timeToMinutes(preferences.workEndTime || '17:30') ?? 1050
  const buffer = includeBuffer ? Number(preferences.breakDurationMinutes || 0) : 0

  if (workEnd <= workStart) return []

  const busy = existingItems
    .filter((item) => item.date === dateStr)
    .map((item) => ({
      start: Math.max(workStart, item.startMinutes - (buffer > 0 ? Math.min(buffer, 10) : 0)),
      end: Math.min(workEnd, item.endMinutes),
    }))
    .filter((slot) => slot.end > slot.start)
    .sort((a, b) => a.start - b.start)

  // Merge overlapping busy windows
  const merged = []
  for (const slot of busy) {
    const prev = merged[merged.length - 1]
    if (!prev || slot.start > prev.end) {
      merged.push({ ...slot })
    } else {
      prev.end = Math.max(prev.end, slot.end)
    }
  }

  const freeSlots = []
  let cursor = workStart
  for (const busySlot of merged) {
    if (busySlot.start - cursor >= minMinutes) {
      freeSlots.push({
        date: dateStr,
        startTime: minutesToTime(cursor),
        endTime: minutesToTime(busySlot.start),
        startMinutes: cursor,
        endMinutes: busySlot.start,
        durationMinutes: busySlot.start - cursor,
      })
    }
    cursor = Math.max(cursor, busySlot.end)
  }

  if (workEnd - cursor >= minMinutes) {
    freeSlots.push({
      date: dateStr,
      startTime: minutesToTime(cursor),
      endTime: minutesToTime(workEnd),
      startMinutes: cursor,
      endMinutes: workEnd,
      durationMinutes: workEnd - cursor,
    })
  }

  return freeSlots
}

export function findTaskOverlaps(candidate, existingItems = [], ignoreIds = new Set()) {
  return existingItems.filter((item) => {
    if (ignoreIds.has(String(item.id))) return false
    if (item.date !== candidate.date) return false
    return intervalsOverlap(
      candidate.startMinutes,
      candidate.endMinutes,
      item.startMinutes,
      item.endMinutes
    )
  })
}
