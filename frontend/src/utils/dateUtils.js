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
  if (mins === 0) return `${hrs}h 00m`
  return `${hrs}h ${mins}m`
}

export function formatTimerSeconds(totalSeconds) {
  const safe = Math.max(0, totalSeconds)
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export function formatDueLabelFromInput(dueDateStr) {
  if (!dueDateStr) return 'No due date'
  const today = new Date()
  const target = new Date(`${dueDateStr}T12:00:00`)

  const todayMidnight = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  )
  const targetMidnight = new Date(
    target.getFullYear(),
    target.getMonth(),
    target.getDate()
  )
  const diffDays = Math.round(
    (targetMidnight.getTime() - todayMidnight.getTime()) / (1000 * 60 * 60 * 24)
  )

  if (diffDays === 0) return 'Today, 5:00 PM'
  if (diffDays === 1) return 'Tomorrow, 12:00 PM'
  return target.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function deriveDeadlineStatus(dueDateStr, completed) {
  if (completed) return 'On Track'
  if (!dueDateStr) return 'On Track'
  const today = new Date()
  const target = new Date(`${dueDateStr}T12:00:00`)
  const todayMidnight = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  )
  const targetMidnight = new Date(
    target.getFullYear(),
    target.getMonth(),
    target.getDate()
  )
  const diffDays = Math.round(
    (targetMidnight.getTime() - todayMidnight.getTime()) / (1000 * 60 * 60 * 24)
  )

  if (diffDays <= 0) return 'High Risk'
  if (diffDays <= 1) return 'Due Soon'
  return 'On Track'
}
