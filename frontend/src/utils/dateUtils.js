export function getTimeOfDayGreeting(date = new Date()) {
  const hour = date.getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export function formatHeaderDate(date = new Date()) {
  return date
    .toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    })
    .toUpperCase()
}

export function formatDuration(minutes) {
  if (!minutes || minutes <= 0) return '0m'
  const hrs = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (hrs === 0) return `${mins}m`
  if (mins === 0) return `${hrs}h`
  return `${hrs}h ${mins}m`
}

export function formatTimerSeconds(totalSeconds) {
  const safe = Math.max(0, totalSeconds)
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export function getTodayDateInputValue() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getLocalDayDiff(dueDateStr) {
  if (!dueDateStr) return null
  const normalized = String(dueDateStr).slice(0, 10)
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(normalized)
  if (!match) return null

  const [, y, m, d] = match
  const target = new Date(Number(y), Number(m) - 1, Number(d))
  if (Number.isNaN(target.getTime())) return null

  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

export function getDueMeta(dueDateStr, completed = false) {
  if (completed) {
    return {
      key: 'completed',
      label: dueDateStr ? formatShortDate(dueDateStr) : 'Completed',
      badge: 'Completed',
      deadlineStatus: 'Completed',
    }
  }

  const diffDays = getLocalDayDiff(dueDateStr)
  if (diffDays === null) {
    return {
      key: 'none',
      label: 'No due date',
      badge: 'No Date',
      deadlineStatus: 'Upcoming',
    }
  }

  if (diffDays < 0) {
    const daysLate = Math.abs(diffDays)
    return {
      key: 'overdue',
      label:
        daysLate === 1
          ? 'Yesterday'
          : `${daysLate}d overdue (${formatShortDate(dueDateStr)})`,
      badge: 'Overdue',
      deadlineStatus: 'Overdue',
    }
  }

  if (diffDays === 0) {
    return {
      key: 'today',
      label: 'Today',
      badge: 'Due Today',
      deadlineStatus: 'Due Today',
    }
  }

  if (diffDays === 1) {
    return {
      key: 'upcoming',
      label: 'Tomorrow',
      badge: 'Due Soon',
      deadlineStatus: 'Due Soon',
    }
  }

  return {
    key: 'upcoming',
    label: formatShortDate(dueDateStr),
    badge: 'Upcoming',
    deadlineStatus: 'On Track',
  }
}

export function formatShortDate(dueDateStr) {
  if (!dueDateStr) return 'No due date'
  const normalized = String(dueDateStr).slice(0, 10)
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(normalized)
  if (!match) return normalized
  const [, y, m, d] = match
  const target = new Date(Number(y), Number(m) - 1, Number(d))
  if (Number.isNaN(target.getTime())) return normalized
  const sameYear = target.getFullYear() === new Date().getFullYear()
  return target.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  })
}

export function formatDueLabelFromInput(dueDateStr) {
  return getDueMeta(dueDateStr, false).label
}

export function deriveDeadlineStatus(dueDateStr, completed) {
  return getDueMeta(dueDateStr, completed).deadlineStatus
}
