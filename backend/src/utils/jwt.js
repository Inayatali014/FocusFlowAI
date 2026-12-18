import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000

export function signAuthToken(userId) {
  return jwt.sign({ sub: String(userId) }, process.env.JWT_SECRET, {
    expiresIn: env.jwtExpiresIn,
  })
}

export function verifyAuthToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET)
}

export function getAuthCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: SEVEN_DAYS_MS,
  }
}

export function setAuthCookie(res, token) {
  res.cookie(env.authCookieName, token, getAuthCookieOptions())
}

export function clearAuthCookie(res) {
  const { maxAge: _maxAge, ...clearOptions } = getAuthCookieOptions()
  res.clearCookie(env.authCookieName, clearOptions)
}
