import { getUserProfile, updateUserProfile } from '../services/userService.js'

export async function getProfile(req, res, next) {
  try {
    const user = await getUserProfile(req.userId)
    return res.status(200).json({ user })
  } catch (error) {
    return next(error)
  }
}

export async function updateProfile(req, res, next) {
  try {
    const user = await updateUserProfile(req.userId, req.body || {})
    return res.status(200).json({ user })
  } catch (error) {
    return next(error)
  }
}
