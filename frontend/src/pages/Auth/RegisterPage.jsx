import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BrandLogo } from '../../components/common/BrandLogo'
import { ThemeToggle } from '../../components/common/ThemeToggle'
import { Card } from '../../components/ui/Card'
import { useAuth } from '../../context/authStore'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    const cleanName = name.trim()
    const cleanEmail = email.trim().toLowerCase()

    if (cleanName.length < 2) {
      setError('Full name must be at least 2 characters.')
      return
    }
    if (!EMAIL_REGEX.test(cleanEmail)) {
      setError('Please enter a valid email address.')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      await register({ name: cleanName, email: cleanEmail, password })
      navigate('/', { replace: true })
    } catch (err) {
      setError(err?.message || 'Unable to create account. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--ff-bg-main)] px-4 py-10 text-[var(--ff-text-primary)]">
      <div className="absolute top-4 right-4 z-20 sm:top-6 sm:right-6">
        <ThemeToggle />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-96 w-[620px] -translate-x-1/2 rounded-full bg-[#795BFF]/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 h-80 w-80 rounded-full bg-[#37B9E9]/10 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <BrandLogo />
          <p className="mt-3 text-xs font-medium tracking-wide text-[var(--ff-text-secondary)]">
            Work smarter. Focus deeper. Achieve more.
          </p>
        </div>

        <Card className="ff-welcome-gradient p-6 sm:p-8">
          <div className="mb-6">
            <h1 className="text-xl font-bold tracking-tight text-[var(--ff-text-primary)]">
              Create your account
            </h1>
            <p className="mt-1 text-xs text-[var(--ff-text-secondary)]">
              Start organizing your focus capacity with FocusFlow AI.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-xl border border-[var(--ff-danger-border)] bg-[var(--ff-danger-soft)] px-3.5 py-2.5 text-xs text-[var(--ff-danger)]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="register-name"
                className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
              >
                Full name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ff-text-secondary)]" />
                <input
                  id="register-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Elena Rostova"
                  className="ff-input py-2.5 pr-3.5 pl-10 text-sm"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
              >
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ff-text-secondary)]" />
                <input
                  id="register-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="elena@focusflow.ai"
                  className="ff-input py-2.5 pr-3.5 pl-10 text-sm"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ff-text-secondary)]" />
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="ff-input py-2.5 pr-10 pl-10 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-[var(--ff-text-secondary)] transition hover:text-[var(--ff-text-primary)]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="register-confirm-password"
                className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
              >
                Confirm password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ff-text-secondary)]" />
                <input
                  id="register-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="ff-input py-2.5 pr-3.5 pl-10 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="ff-btn-primary mt-2 w-full px-4 py-2.5 text-sm"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Creating account...</span>
                </>
              ) : (
                <>
                  <span>Create account</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[var(--ff-text-secondary)]">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-[var(--ff-accent-secondary-text)] transition hover:underline"
            >
              Sign in
            </Link>
          </p>
        </Card>
      </div>
    </div>
  )
}
