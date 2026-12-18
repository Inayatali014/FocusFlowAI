import { env } from '../config/env.js'
import { User } from '../models/index.js'
import { clearAuthCookie, verifyAuthToken } from '../utils/jwt.js'

export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.[env.authCookieName]
    if (!token) {
      return res.status(401).json({ message: 'Authentication required.' })
    }

    const decoded = verifyAuthToken(token)
    if (!decoded?.sub) {
      clearAuthCookie(res)
      return res.status(401).json({ message: 'Invalid authentication token.' })
    }

    const user = await User.findById(decoded.sub)
    if (!user) {
      clearAuthCookie(res)
      return res
        .status(401)
        .json({ message: 'Account not found or session expired.' })
    }

    req.user = user
    req.userId = String(user._id)
    return next()
  } catch (error) {
    clearAuthCookie(res)
    if (error?.name === 'TokenExpiredError') {
      return res
        .status(401)
        .json({ message: 'Session expired. Please log in again.' })
    }
    return res.status(401).json({ message: 'Invalid authentication token.' })
  }
}

export function requireOwnership(paramName = 'id') {
  return (req, res, next) => {
    const targetId = req.params?.[paramName]
    if (!req.userId || !targetId || String(targetId) !== String(req.userId)) {
      return res.status(403).json({
        message: 'Forbidden: you can only access or modify your own profile.',
      })
    }
    return next()
  }
}
