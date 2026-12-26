import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import mongoose from 'mongoose'
import { env } from './config/env.js'
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js'
import authRoutes from './routes/authRoutes.js'
import coachRoutes from './routes/coachRoutes.js'
import dashboardRoutes from './routes/dashboardRoutes.js'
import insightsRoutes from './routes/insightsRoutes.js'
import plannerRoutes from './routes/plannerRoutes.js'
import taskRoutes from './routes/taskRoutes.js'
import userRoutes from './routes/userRoutes.js'
import workloadRoutes from './routes/workloadRoutes.js'

export function createApp() {
  const app = express()

  const allowedOrigins = new Set([env.clientUrl])
  if (!env.isProduction) {
    allowedOrigins.add('http://localhost:5173')
    allowedOrigins.add('http://127.0.0.1:5173')
  }

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.has(origin)) {
          return callback(null, true)
        }
        return callback(new Error('CORS origin not allowed'))
      },
      credentials: true,
    })
  )
  app.use(express.json({ limit: '100kb' }))
  app.use(cookieParser())

  app.get('/api/health', (_req, res) => {
    const isConnected = mongoose.connection.readyState === 1
    res.status(isConnected ? 200 : 503).json({
      status: isConnected ? 'ok' : 'degraded',
      service: 'focusflow-backend',
      environment: env.nodeEnv,
      database: {
        connected: isConnected,
        name: mongoose.connection.name || env.mongoDbName,
      },
    })
  })

  app.use('/api/auth', authRoutes)
  app.use('/api/users', userRoutes)
  app.use('/api/tasks', taskRoutes)
  app.use('/api/planner', plannerRoutes)
  app.use('/api/insights', insightsRoutes)
  app.use('/api/workload', workloadRoutes)
  app.use('/api/coach', coachRoutes)
  app.use('/api/dashboard', dashboardRoutes)

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
