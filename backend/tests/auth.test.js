import assert from 'node:assert/strict'
import { after, before, describe, it } from 'node:test'
import jwt from 'jsonwebtoken'
import { createApp } from '../src/app.js'
import { connectDB, disconnectDB } from '../src/config/db.js'
import { env } from '../src/config/env.js'
import { User } from '../src/models/index.js'

function extractCookieValue(setCookieHeader) {
  if (!setCookieHeader) return null
  const firstCookie = Array.isArray(setCookieHeader)
    ? setCookieHeader[0]
    : setCookieHeader
  if (!firstCookie) return null
  return firstCookie.split(';')[0]
}

describe('FocusFlow Authentication, Authorization & Profile API', () => {
  let server
  let baseUrl
  const suffix = Date.now()
  const emailA = `qa.alice.${suffix}@focusflow.test`
  const emailB = `qa.bob.${suffix}@focusflow.test`
  let cookieA = ''
  let cookieB = ''
  let userAId = ''
  let userBId = ''

  before(async () => {
    await connectDB()
    const app = createApp()
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const address = server.address()
        baseUrl = `http://127.0.0.1:${address.port}`
        resolve()
      })
    })
  })

  after(async () => {
    await User.deleteMany({ email: { $in: [emailA, emailB] } })
    if (server) {
      await new Promise((resolve) => server.close(resolve))
    }
    await disconnectDB()
  })

  it('registers a new user, hashes password, sets HttpOnly cookie, and omits passwordHash', async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Alice Mercer',
        email: `  ${emailA.toUpperCase()}  `,
        password: 'StrongPassword123!',
      }),
    })

    assert.equal(res.status, 201)
    const setCookie = res.headers.get('set-cookie')
    assert.ok(setCookie, 'Expected Set-Cookie header')
    assert.match(setCookie, /HttpOnly/i)
    cookieA = extractCookieValue(setCookie)

    const body = await res.json()
    assert.equal(body.user.email, emailA)
    assert.equal(body.user.fullName, 'Alice Mercer')
    assert.equal(body.user.passwordHash, undefined)
    assert.equal(body.user.password, undefined)
    userAId = body.user.id

    const dbUser = await User.findById(userAId).select('+passwordHash')
    assert.ok(dbUser)
    assert.notEqual(dbUser.passwordHash, 'StrongPassword123!')
    assert.ok(dbUser.passwordHash.startsWith('$2'))
  })

  it('rejects duplicate email registration with 409', async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Alice Duplicate',
        email: emailA.toUpperCase(),
        password: 'StrongPassword123!',
      }),
    })

    assert.equal(res.status, 409)
  })

  it('rejects incorrect password on login with 401', async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: emailA,
        password: 'WrongPassword999!',
      }),
    })

    assert.equal(res.status, 401)
  })

  it('logs in with valid credentials and sets HttpOnly auth cookie', async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: emailA,
        password: 'StrongPassword123!',
      }),
    })

    assert.equal(res.status, 200)
    const setCookie = res.headers.get('set-cookie')
    assert.ok(setCookie)
    assert.match(setCookie, /HttpOnly/i)
    cookieA = extractCookieValue(setCookie)

    const body = await res.json()
    assert.equal(body.user.email, emailA)
    assert.equal(body.user.passwordHash, undefined)
  })

  it('returns current user on GET /api/auth/me when authenticated', async () => {
    const res = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: cookieA },
    })

    assert.equal(res.status, 200)
    const body = await res.json()
    assert.equal(body.user.id, userAId)
    assert.equal(body.user.email, emailA)
    assert.equal(body.user.passwordHash, undefined)
  })

  it('rejects unauthenticated requests to protected endpoints with 401', async () => {
    const meRes = await fetch(`${baseUrl}/api/auth/me`)
    assert.equal(meRes.status, 401)

    const patchRes = await fetch(`${baseUrl}/api/users/profile`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName: 'Unauthorized Update' }),
    })
    assert.equal(patchRes.status, 401)
  })

  it('rejects invalid and expired JWT tokens with 401', async () => {
    const invalidRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: `${env.authCookieName}=not.a.valid.jwt` },
    })
    assert.equal(invalidRes.status, 401)

    const expiredToken = jwt.sign({ sub: userAId }, process.env.JWT_SECRET, {
      expiresIn: -10,
    })
    const expiredRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: `${env.authCookieName}=${expiredToken}` },
    })
    assert.equal(expiredRes.status, 401)
  })

  it('prevents User A from accessing or modifying User B profile (403)', async () => {
    const regB = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Bob Vance',
        email: emailB,
        password: 'AnotherPassword123!',
      }),
    })
    assert.equal(regB.status, 201)
    cookieB = extractCookieValue(regB.headers.get('set-cookie'))
    const bodyB = await regB.json()
    userBId = bodyB.user.id
    assert.ok(cookieB)

    // Attempt to read User B's profile as User A
    const readOther = await fetch(`${baseUrl}/api/users/${userBId}`, {
      headers: { Cookie: cookieA },
    })
    assert.equal(readOther.status, 403)

    // Attempt to modify User B's profile by :id param as User A
    const modifyOtherById = await fetch(`${baseUrl}/api/users/${userBId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookieA,
      },
      body: JSON.stringify({ fullName: 'Hacked Bob' }),
    })
    assert.equal(modifyOtherById.status, 403)

    // Attempt to supply userId in PATCH /api/users/profile body
    const modifyOtherByBody = await fetch(`${baseUrl}/api/users/profile`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookieA,
      },
      body: JSON.stringify({ userId: userBId, fullName: 'Hacked Bob' }),
    })
    assert.equal(modifyOtherByBody.status, 403)

    const bobInDb = await User.findById(userBId).lean()
    assert.equal(bobInDb.fullName, 'Bob Vance')
  })

  it('updates authenticated user profile and persists changes in MongoDB', async () => {
    const updateRes = await fetch(`${baseUrl}/api/users/profile`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookieA,
      },
      body: JSON.stringify({
        fullName: 'Alice Mercer-Updated',
        roleTitle: 'Staff Engineer',
        dailyFocusGoalHours: 6,
      }),
    })

    assert.equal(updateRes.status, 200)
    const updatedBody = await updateRes.json()
    assert.equal(updatedBody.user.fullName, 'Alice Mercer-Updated')
    assert.equal(updatedBody.user.roleTitle, 'Staff Engineer')
    assert.equal(updatedBody.user.dailyFocusGoalMinutes, 360)

    const verifyMe = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: cookieA },
    })
    assert.equal(verifyMe.status, 200)
    const meBody = await verifyMe.json()
    assert.equal(meBody.user.fullName, 'Alice Mercer-Updated')
    assert.equal(meBody.user.roleTitle, 'Staff Engineer')
  })

  it('clears authentication cookie on POST /api/auth/logout', async () => {
    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Cookie: cookieA },
    })
    assert.equal(logoutRes.status, 200)
    const setCookie = logoutRes.headers.get('set-cookie')
    assert.ok(setCookie)
    assert.match(setCookie, /focusflow_token=;/i)
  })
})
