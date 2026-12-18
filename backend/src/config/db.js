import dns from 'node:dns'
import mongoose from 'mongoose'
import { env } from './env.js'

function configureDnsForSrv() {
  if (process.env.DNS_SERVERS) {
    const customServers = process.env.DNS_SERVERS.split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    if (customServers.length > 0) {
      dns.setServers(customServers)
      return
    }
  }

  // On Windows with local DNS proxies (e.g., WARP), Node c-ares can default
  // to 127.0.0.1 where no DNS server listens, causing mongodb+srv ECONNREFUSED.
  const currentServers = dns.getServers()
  const onlyLoopback =
    currentServers.length > 0 &&
    currentServers.every((s) => s === '127.0.0.1' || s === '::1')
  if (onlyLoopback) {
    dns.setServers(['1.1.1.1', '8.8.8.8'])
  }
}

function sanitizeErrorMessage(error) {
  const raw = error?.message || 'Unknown database connection error'
  // Strip any embedded URI credentials before logging
  return raw.replace(/mongodb(\+srv)?:\/\/[^@\s]+@/gi, 'mongodb$1://<redacted>@')
}

let listenersAttached = false

function attachConnectionListeners() {
  if (listenersAttached) return
  listenersAttached = true

  mongoose.connection.on('error', (err) => {
    console.error(`[DB] MongoDB runtime error: ${sanitizeErrorMessage(err)}`)
  })

  mongoose.connection.on('disconnected', () => {
    console.warn('[DB] MongoDB disconnected.')
  })
}

export async function connectDB() {
  const mongoUri = process.env.MONGODB_URI
  if (!mongoUri) {
    throw new Error('MONGODB_URI is not configured in environment variables.')
  }

  attachConnectionListeners()
  configureDnsForSrv()
  mongoose.set('strictQuery', true)

  try {
    const conn = await mongoose.connect(mongoUri, {
      dbName: env.mongoDbName,
      serverSelectionTimeoutMS: 10000,
    })

    console.info(
      `[DB] Connected to MongoDB (host=${conn.connection.host}, db=${conn.connection.name}, env=${env.envSource})`
    )

    return conn
  } catch (error) {
    console.error(
      `[DB] Failed to connect to MongoDB (${error?.name || 'Error'}): ${sanitizeErrorMessage(error)}`
    )
    throw error
  }
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close()
  }
}
