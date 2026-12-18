import bcrypt from 'bcryptjs'
import { User } from '../models/index.js'
import { AppError } from '../utils/AppError.js'
import { toSafeUser } from '../utils/userSerializer.js'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const BCRYPT_SALT_ROUNDS = 12
// Pre-computed dummy hash to keep timing uniform when email is not found
const DUMMY_BCRYPT_HASH =
  '$2a$12$CwTycUXWue0Thq9StjUM0uJ8dP4f7n6H8z1x8pP7c3z0n0q5n9R8y'

export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase()
}

export async function registerUser({ name, fullName, email, password }) {
  const cleanName = String(fullName || name || '').trim()
  const normalizedEmail = normalizeEmail(email)
  const rawPassword = String(password || '')

  if (cleanName.length < 2 || cleanName.length > 80) {
    throw new AppError(
      'Full name must be between 2 and 80 characters.',
      400
    )
  }

  if (!EMAIL_REGEX.test(normalizedEmail)) {
    throw new AppError('Please provide a valid email address.', 400)
  }

  if (rawPassword.length < 8 || rawPassword.length > 128) {
    throw new AppError(
      'Password must be between 8 and 128 characters.',
      400
    )
  }

  const existing = await User.findOne({ email: normalizedEmail })
    .select('_id')
    .lean()
  if (existing) {
    throw new AppError(
      'An account with this email address already exists.',
      409
    )
  }

  const passwordHash = await bcrypt.hash(rawPassword, BCRYPT_SALT_ROUNDS)

  try {
    const user = await User.create({
      fullName: cleanName,
      email: normalizedEmail,
      passwordHash,
    })

    return toSafeUser(user)
  } catch (error) {
    if (error?.code === 11000) {
      throw new AppError(
        'An account with this email address already exists.',
        409
      )
    }
    throw error
  }
}

export async function loginUser({ email, password }) {
  const normalizedEmail = normalizeEmail(email)
  const rawPassword = String(password || '')

  if (!EMAIL_REGEX.test(normalizedEmail) || !rawPassword) {
    throw new AppError('Email and password are required.', 400)
  }

  const user = await User.findOne({ email: normalizedEmail }).select(
    '+passwordHash'
  )

  if (!user) {
    await bcrypt.compare(rawPassword, DUMMY_BCRYPT_HASH)
    throw new AppError('Invalid email or password.', 401)
  }

  const isPasswordValid = await bcrypt.compare(rawPassword, user.passwordHash)
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password.', 401)
  }

  return toSafeUser(user)
}
