export function getTodayDateStr() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function addDaysStr(dateStr, offset) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + offset, 12, 0, 0))
  return dt.toISOString().slice(0, 10)
}

export function getWeekDatesStr(anchorDateStr) {
  const [y, m, d] = anchorDateStr.split('-').map(Number)
  const dow = new Date(Date.UTC(y, m - 1, d, 12, 0, 0)).getUTCDay()
  const diffToMonday = dow === 0 ? -6 : 1 - dow
  const monday = addDaysStr(anchorDateStr, diffToMonday)
  return Array.from({ length: 7 }, (_, i) => addDaysStr(monday, i))
}

export function formatDayHeading(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  return dt.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

export function formatShortWeekday(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  return {
    weekday: dt.toLocaleDateString('en-US', { weekday: 'short' }),
    dayNum: dt.getDate(),
    month: dt.toLocaleDateString('en-US', { month: 'short' }),
  }
}

export function formatWeekRange(dates = []) {
  if (dates.length === 0) return ''
  const start = formatShortWeekday(dates[0])
  const end = formatShortWeekday(dates[dates.length - 1])
  if (start.month === end.month) {
    return `${start.month} ${start.dayNum} – ${end.dayNum}`
  }
  return `${start.month} ${start.dayNum} – ${end.month} ${end.dayNum}`
}

export function timeStrToMinutes(timeStr) {
  if (!timeStr) return 0
  const [hh, mm] = String(timeStr).split(':').map(Number)
  if (Number.isNaN(hh) || Number.isNaN(mm)) return 0
  return hh * 60 + mm
}

export function minutesToTimeStr(totalMinutes) {
  const clamped = Math.max(0, Math.min(1439, Math.round(totalMinutes)))
  const hh = Math.floor(clamped / 60)
  const mm = clamped % 60
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`
}

export function addMinutesToTimeStr(startTime, durationMinutes) {
  const startMin = timeStrToMinutes(startTime)
  return minutesToTimeStr(Math.min(1435, startMin + Number(durationMinutes || 45)))
}

export function formatHourTick(hour) {
  const suffix = hour >= 12 ? 'PM' : 'AM'
  const h12 = hour % 12 === 0 ? 12 : hour % 12
  return `${h12} ${suffix}`
}

export function getCurrentLocalMinutes() {
  const now = new Date()
  return now.getHours() * 60 + now.getMinutes()
}
