import { GoogleGenAI } from '@google/genai'
import { getAiCredentials } from '../config/env.js'
import { AppError } from '../utils/AppError.js'

const DEFAULT_TIMEOUT_MS = 30000

let cachedKey = null
let cachedClient = null

function getGeminiClient(apiKey) {
  if (!cachedClient || cachedKey !== apiKey) {
    cachedClient = new GoogleGenAI({ apiKey })
    cachedKey = apiKey
  }
  return cachedClient
}

export function getGeminiStatus() {
  const creds = getAiCredentials()
  const isGemini = creds?.provider === 'gemini'

  return {
    available: Boolean(isGemini),
    provider: isGemini ? 'gemini' : null,
    model: isGemini ? creds.model : null,
    message: isGemini
      ? `Gemini AI connected (${creds.model}).`
      : 'Gemini AI is not configured. Add GEMINI_API_KEY to your backend .env (or workspace root .env) file and restart the server.',
  }
}

function mapGeminiError(error) {
  if (error instanceof AppError) return error

  const status = error?.status || error?.statusCode || error?.code
  const rawMessage = String(error?.message || '').toLowerCase()

  if (
    rawMessage.includes('timeout') ||
    rawMessage.includes('aborted') ||
    error?.name === 'AbortError'
  ) {
    return new AppError('Gemini AI request timed out. Please try again.', 504)
  }

  if (
    status === 401 ||
    status === 403 ||
    rawMessage.includes('api_key_invalid') ||
    rawMessage.includes('api key not valid') ||
    rawMessage.includes('invalid api key')
  ) {
    return new AppError(
      'Gemini API key is invalid or lacks permission. Please verify GEMINI_API_KEY on the server.',
      502
    )
  }

  if (
    status === 429 ||
    rawMessage.includes('resource_exhausted') ||
    rawMessage.includes('rate limit') ||
    rawMessage.includes('quota')
  ) {
    return new AppError(
      'Gemini API rate limit or quota reached. Please wait a moment and try again.',
      429
    )
  }

  if (status === 404 || rawMessage.includes('model not found')) {
    return new AppError(
      'Configured Gemini model is unavailable. Check GEMINI_MODEL in your server environment.',
      502
    )
  }

  return new AppError(
    'Gemini AI is temporarily unavailable. Please try again shortly.',
    502
  )
}

function parseJsonResponse(text) {
  if (!text || typeof text !== 'string') {
    throw new AppError('Gemini AI returned an empty response.', 502)
  }

  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')

  try {
    return JSON.parse(cleaned)
  } catch {
    throw new AppError(
      'Gemini AI returned a malformed response. Please try again.',
      502
    )
  }
}

function withTimeout(promise, timeoutMs) {
  let timer
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      reject(new AppError('Gemini AI request timed out. Please try again.', 504))
    }, timeoutMs)
  })
  return Promise.race([promise, timeoutPromise]).finally(() => {
    clearTimeout(timer)
  })
}

/**
 * Generates validated structured JSON via the official @google/genai SDK.
 * Keeps GEMINI_API_KEY exclusively server-side and never leaks provider internals.
 */
export async function generateGeminiJson({
  systemInstruction,
  prompt,
  temperature = 0.2,
  timeoutMs = DEFAULT_TIMEOUT_MS,
}) {
  const creds = getAiCredentials()
  if (!creds || creds.provider !== 'gemini') {
    throw new AppError(
      'Gemini AI is not configured. Add GEMINI_API_KEY to your .env file and restart the backend.',
      503
    )
  }

  const ai = getGeminiClient(creds.apiKey)

  try {
    const response = await withTimeout(
      ai.models.generateContent({
        model: creds.model,
        contents: prompt,
        config: {
          systemInstruction,
          temperature,
          responseMimeType: 'application/json',
        },
      }),
      timeoutMs
    )

    const rawText =
      typeof response?.text === 'string'
        ? response.text
        : response?.candidates?.[0]?.content?.parts?.[0]?.text

    return {
      data: parseJsonResponse(rawText),
      model: creds.model,
      provider: 'gemini',
    }
  } catch (error) {
    throw mapGeminiError(error)
  }
}
