import { createApp } from './app.js'
import { connectDB, disconnectDB } from './config/db.js'
import { env } from './config/env.js'

async function startServer() {
  try {
    await connectDB()

    const app = createApp()
    const server = app.listen(env.port, () => {
      console.info(
        `[Server] FocusFlow API listening on http://localhost:${env.port} (${env.nodeEnv})`
      )
    })

    const shutdown = async (signal) => {
      console.info(`[Server] Received ${signal}. Shutting down gracefully...`)
      server.close(async () => {
        await disconnectDB()
        process.exit(0)
      })
    }

    process.on('SIGINT', () => shutdown('SIGINT'))
    process.on('SIGTERM', () => shutdown('SIGTERM'))
  } catch {
    console.error(
      '[Server] Startup aborted because the MongoDB connection failed.'
    )
    process.exit(1)
  }
}

startServer()
