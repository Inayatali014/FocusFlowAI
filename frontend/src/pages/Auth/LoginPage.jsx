import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { BrandLogo } from '../../components/common/BrandLogo'
import { Card } from '../../components/ui/Card'
import { useAuth } from '../../context/authStore'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const logoutNotice = location.state?.loggedOut
    ? 'You have been signed out safely.'
    : ''

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    const cleanEmail = email.trim().toLowerCase()
    if (!EMAIL_REGEX.test(cleanEmail)) {
      setError('Please enter a valid email address.')
      return
    }
    if (!password) {
      setError('Please enter your password.')
      return
    }

    setSubmitting(true)
    try {
      await login({ email: cleanEmail, password })
      const destination = location.state?.from?.pathname || '/'
      navigate(destination, { replace: true })
    } catch (err) {
      setError(err?.message || 'Unable to sign in. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#101322] px-4 py-10 text-[#F5F6FC]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-96 w-[620px] -translate-x-1/2 rounded-full bg-[#795BFF]/14 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 h-80 w-80 rounded-full bg-[#37B9E9]/10 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <BrandLogo />
          <p className="mt-3 text-xs font-medium tracking-wide text-[#9BA4BE]">
            Work smarter. Focus deeper. Achieve more.
          </p>
        </div>

        <Card className="ff-welcome-gradient p-6 sm:p-8">
          <div className="mb-6">
            <h1 className="text-xl font-bold tracking-tight text-[#F5F6FC]">
              Welcome back
            </h1>
            <p className="mt-1 text-xs text-[#9BA4BE]">
              Sign in to access your FocusFlow AI workspace.
            </p>
          </div>

          {logoutNotice && !error && (
            <div
              role="status"
              className="mb-4 rounded-xl border border-[#27C990]/35 bg-[#27C990]/12 px-3.5 py-2.5 text-xs font-medium text-[#27C990]"
            >
              {logoutNotice}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-xl border border-[#F16B78]/40 bg-[#F16B78]/12 px-3.5 py-2.5 text-xs text-[#F16B78]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-medium text-[#9BA4BE]"
              >
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9BA4BE]" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="elena@focusflow.ai"
                  className="w-full rounded-xl border border-[#303750] bg-[#101322]/90 py-2.5 pr-3.5 pl-10 text-sm text-[#F5F6FC] placeholder-[#9BA4BE]/55 transition focus:border-[#795BFF] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-medium text-[#9BA4BE]"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9BA4BE]" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-[#303750] bg-[#101322]/90 py-2.5 pr-10 pl-10 text-sm text-[#F5F6FC] placeholder-[#9BA4BE]/55 transition focus:border-[#795BFF] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-[#9BA4BE] transition hover:text-[#F5F6FC]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#795BFF] to-[#6847F5] px-4 py-2.5 text-sm font-semibold text-[#F5F6FC] shadow-lg shadow-[#795BFF]/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign in</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[#9BA4BE]">
            New to FocusFlow AI?{' '}
            <Link
              to="/register"
              className="font-semibold text-[#37B9E9] transition hover:text-[#6AD0F5]"
            >
              Create an account
            </Link>
          </p>
        </Card>
      </div>
    </div>
  )
}
