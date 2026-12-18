import { User } from '../models/index.js'
import { AppError } from '../utils/AppError.js'
import { toSafeUser } from '../utils/userSerializer.js'

const CLOCK_REGEX = /^\d{2}:\d{2}$/

function isValidClockTime(value) {
  if (!CLOCK_REGEX.test(value)) return false
  const [hh, mm] = value.split(':').map(Number)
  return hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59
}

export async function getUserProfile(userId) {
  const user = await User.findById(userId)
  if (!user) {
    throw new AppError('User account not found.', 404)
  }
  return toSafeUser(user)
}

export async function updateUserProfile(authenticatedUserId, payload = {}) {
  // Reject explicit attempts to impersonate/target a different user ID
  const suppliedTargetId = payload.userId ?? payload._id ?? payload.id
  if (
    suppliedTargetId !== undefined &&
    String(suppliedTargetId) !== String(authenticatedUserId)
  ) {
    throw new AppError(
      'Forbidden: you can only modify your own profile.',
      403
    )
  }

  const updates = {}

  const nextName = payload.fullName ?? payload.name
  if (nextName !== undefined) {
    const cleanName = String(nextName).trim()
    if (cleanName.length < 2 || cleanName.length > 80) {
      throw new AppError(
        'Full name must be between 2 and 80 characters.',
        400
      )
    }
    updates.fullName = cleanName
  }

  if (payload.roleTitle !== undefined || payload.role !== undefined) {
    const cleanRole = String(payload.roleTitle ?? payload.role).trim()
    if (cleanRole.length < 2 || cleanRole.length > 60) {
      throw new AppError(
        'Role title must be between 2 and 60 characters.',
        400
      )
    }
    updates.roleTitle = cleanRole
  }

  if (
    payload.dailyFocusGoalMinutes !== undefined ||
    payload.dailyFocusGoalHours !== undefined
  ) {
    const minutes =
      payload.dailyFocusGoalMinutes !== undefined
        ? Number(payload.dailyFocusGoalMinutes)
        : Math.round(Number(payload.dailyFocusGoalHours) * 60)

    if (!Number.isFinite(minutes) || minutes < 60 || minutes > 720) {
      throw new AppError(
        'Daily focus goal must be between 1 and 12 hours (60–720 minutes).',
        400
      )
    }
    updates.dailyFocusGoalMinutes = minutes
  }

  if (payload.peakWindowStart !== undefined) {
    const start = String(payload.peakWindowStart).trim()
    if (!isValidClockTime(start)) {
      throw new AppError('Peak window start must use valid HH:MM format.', 400)
    }
    updates.peakWindowStart = start
  }

  if (payload.peakWindowEnd !== undefined) {
    const end = String(payload.peakWindowEnd).trim()
    if (!isValidClockTime(end)) {
      throw new AppError('Peak window end must use valid HH:MM format.', 400)
    }
    updates.peakWindowEnd = end
  }

  if (Object.keys(updates).length === 0) {
    throw new AppError('No valid profile fields provided for update.', 400)
  }

  const updated = await User.findOneAndUpdate(
    { _id: authenticatedUserId },
    { $set: updates },
    { new: true, runValidators: true }
  )

  if (!updated) {
    throw new AppError('User account not found.', 404)
  }

  return toSafeUser(updated)
}
