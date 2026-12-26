function computeInitials(fullName = '') {
  const parts = fullName.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'FF'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function formatClock24To12(clockStr = '09:00') {
  const [rawH, rawM] = clockStr.split(':')
  const h = Number(rawH)
  const m = Number(rawM)
  if (Number.isNaN(h) || Number.isNaN(m)) return clockStr
  const suffix = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 === 0 ? 12 : h % 12
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`
}

export function toSafeUser(userDoc) {
  if (!userDoc) return null
  const doc = typeof userDoc.toObject === 'function' ? userDoc.toObject() : userDoc
  const goalMinutes = doc.dailyFocusGoalMinutes ?? 300
  const dailyTaskGoal = doc.dailyTaskGoal ?? 3
  const weeklyTaskGoal = doc.weeklyTaskGoal ?? 10
  const start = doc.peakWindowStart || '09:00'
  const end = doc.peakWindowEnd || '11:30'

  return {
    id: String(doc._id),
    fullName: doc.fullName,
    name: doc.fullName,
    email: doc.email,
    roleTitle: doc.roleTitle || 'Product Lead',
    role: doc.roleTitle || 'Product Lead',
    initials: computeInitials(doc.fullName),
    dailyFocusGoalMinutes: goalMinutes,
    dailyFocusGoalHours: Number((goalMinutes / 60).toFixed(1)),
    dailyTaskGoal,
    weeklyTaskGoal,
    peakWindowStart: start,
    peakWindowEnd: end,
    peakWindow: `${formatClock24To12(start)} – ${formatClock24To12(end)}`,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  }
}
