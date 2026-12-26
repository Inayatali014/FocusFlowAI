import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const backendEnvPath = path.resolve(__dirname, '../../.env')
const rootEnvPath = path.resolve(__dirname, '../../../.env')

let envSource = 'process environment'

if (fs.existsSync(backendEnvPath)) {
  dotenv.config({ path: backendEnvPath })
  envSource = 'backend/.env'
} else if (fs.existsSync(rootEnvPath)) {
  dotenv.config({ path: rootEnvPath })
  envSource = '.env (workspace root)'
} else {
  dotenv.config()
}

const requiredVars = ['MONGODB_URI', 'JWT_SECRET']
const missingVars = requiredVars.filter(
  (key) => !process.env[key] || String(process.env[key]).trim() === ''
)

if (missingVars.length > 0) {
  throw new Error(
    `Missing required environment variable(s): ${missingVars.join(', ')}`
  )
}

function detectAiProvider() {
  if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()) {
    return {
      provider: 'gemini',
      apiKey: process.env.GEMINI_API_KEY.trim(),
      model: (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim(),
    }
  }
  if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim()) {
    return {
      provider: 'openai',
      apiKey: process.env.OPENAI_API_KEY.trim(),
      model: (process.env.OPENAI_MODEL || 'gpt-4o-mini').trim(),
      baseUrl: (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').trim(),
    }
  }
  return null
}

const aiConfig = detectAiProvider()

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: (process.env.NODE_ENV || 'development') === 'production',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongoDbName: 'focusflow',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  authCookieName: 'focusflow_token',
  ai: {
    configured: Boolean(aiConfig),
    provider: aiConfig?.provider || null,
    model: aiConfig?.model || null,
  },
  envSource,
  hasMongoUri: Boolean(process.env.MONGODB_URI),
  hasJwtSecret: Boolean(process.env.JWT_SECRET),
}

export function getAiCredentials() {
  return detectAiProvider()
}
