import { env } from '../config/env.js'

export function notFoundHandler(_req, res) {
  res.status(404).json({ message: 'API route not found.' })
}

export function errorHandler(err, _req, res, _next) {
  if (err?.name === 'ValidationError') {
    const firstIssue = Object.values(err.errors || {})[0]?.message
    return res.status(400).json({
      message: firstIssue || 'Validation failed.',
    })
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid resource identifier.' })
  }

  if (err?.code === 11000) {
    return res.status(409).json({
      message: 'A record with that unique value already exists.',
    })
  }

  const statusCode = err?.statusCode || 500
  const message =
    statusCode >= 500 && env.isProduction
      ? 'An unexpected server error occurred.'
      : err?.message || 'An unexpected server error occurred.'

  return res.status(statusCode).json({ message })
}
