import { loginUser, registerUser } from '../services/authService.js'
import {
  clearAuthCookie,
  setAuthCookie,
  signAuthToken,
} from '../utils/jwt.js'
import { toSafeUser } from '../utils/userSerializer.js'

export async function register(req, res, next) {
  try {
    const user = await registerUser(req.body || {})
    const token = signAuthToken(user.id)
    setAuthCookie(res, token)
    return res.status(201).json({ user })
  } catch (error) {
    return next(error)
  }
}

export async function login(req, res, next) {
  try {
    const user = await loginUser(req.body || {})
    const token = signAuthToken(user.id)
    setAuthCookie(res, token)
    return res.status(200).json({ user })
  } catch (error) {
    return next(error)
  }
}

export function logout(_req, res) {
  clearAuthCookie(res)
  return res.status(200).json({ message: 'Logged out successfully.' })
}

export function getMe(req, res) {
  return res.status(200).json({ user: toSafeUser(req.user) })
}
