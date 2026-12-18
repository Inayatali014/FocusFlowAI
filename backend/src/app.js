import cors from 'cors'
import express from 'express'
import mongoose from 'mongoose'
import { env } from './config/env.js'

export function createApp() {
  const app = express()

  app.use(
    cors({
      origin: env.clientUrl,
      credentials: true,
    })
  )
  app.use(express.json())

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

  return app
}
