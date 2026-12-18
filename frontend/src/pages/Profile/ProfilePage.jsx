import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  Loader2,
  LogOut,
  Mail,
  Save,
  ShieldCheck,
  Target,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { useAuth } from '../../context/authStore'
import { useFocusFlow } from '../../context/focusFlowStore'

function formatMemberSince(dateValue) {
  if (!dateValue) return 'Active member'
  const date = new Date(dateValue)
  if (Number.isNaN(date.getTime())) return 'Active member'
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

function ProfileEditForm({ user, updateProfile, showToast }) {
  const [fullName, setFullName] = useState(user.fullName || '')
  const [roleTitle, setRoleTitle] = useState(user.roleTitle || 'Product Lead')
  const [dailyFocusGoalHours, setDailyFocusGoalHours] = useState(
    String(user.dailyFocusGoalHours ?? 5)
  )
  const [peakWindowStart, setPeakWindowStart] = useState(
    user.peakWindowStart || '09:00'
  )
  const [peakWindowEnd, setPeakWindowEnd] = useState(
    user.peakWindowEnd || '11:30'
  )

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  async function handleSaveProfile(e) {
    e.preventDefault()
    setError('')
    setSuccessMessage('')

    const cleanName = fullName.trim()
    const cleanRole = roleTitle.trim()
    const parsedHours = Number(dailyFocusGoalHours)

    if (cleanName.length < 2 || cleanName.length > 80) {
      setError('Full name must be between 2 and 80 characters.')
      return
    }
    if (cleanRole.length < 2 || cleanRole.length > 60) {
      setError('Role title must be between 2 and 60 characters.')
      return
    }
    if (!Number.isFinite(parsedHours) || parsedHours < 1 || parsedHours > 12) {
      setError('Daily focus goal must be between 1 and 12 hours.')
      return
    }

    setSaving(true)
    try {
      await updateProfile({
        fullName: cleanName,
        roleTitle: cleanRole,
        dailyFocusGoalHours: parsedHours,
        peakWindowStart,
        peakWindowEnd,
      })
      setSuccessMessage('Profile changes saved to your account.')
      showToast('Profile updated successfully', 'success')
    } catch (err) {
      setError(err?.message || 'Unable to update profile. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="p-6 lg:col-span-8">
      <div className="mb-5">
        <h3 className="text-base font-semibold text-[#F5F6FC]">
          Edit Profile Information
        </h3>
        <p className="mt-1 text-xs text-[#9BA4BE]">
          Updates apply immediately across your FocusFlow workspace.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-[#F16B78]/40 bg-[#F16B78]/12 px-3.5 py-2.5 text-xs text-[#F16B78]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-[#27C990]/40 bg-[#27C990]/12 px-3.5 py-2.5 text-xs text-[#27C990]"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      <form onSubmit={handleSaveProfile} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-full-name"
              className="mb-1.5 block text-xs font-medium text-[#9BA4BE]"
            >
              Full name
            </label>
            <input
              id="profile-full-name"
              type="text"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value)
                setSuccessMessage('')
              }}
              className="w-full rounded-xl border border-[#303750] bg-[#101322] px-3.5 py-2.5 text-sm text-[#F5F6FC] focus:border-[#795BFF] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="profile-role-title"
              className="mb-1.5 block text-xs font-medium text-[#9BA4BE]"
            >
              Role / Title
            </label>
            <input
              id="profile-role-title"
              type="text"
              value={roleTitle}
              onChange={(e) => {
                setRoleTitle(e.target.value)
                setSuccessMessage('')
              }}
              className="w-full rounded-xl border border-[#303750] bg-[#101322] px-3.5 py-2.5 text-sm text-[#F5F6FC] focus:border-[#795BFF] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="profile-focus-goal"
              className="mb-1.5 block text-xs font-medium text-[#9BA4BE]"
            >
              Daily focus goal (hours)
            </label>
            <select
              id="profile-focus-goal"
              value={dailyFocusGoalHours}
              onChange={(e) => {
                setDailyFocusGoalHours(e.target.value)
                setSuccessMessage('')
              }}
              className="w-full rounded-xl border border-[#303750] bg-[#101322] px-3 py-2.5 text-sm text-[#F5F6FC] focus:border-[#795BFF] focus:outline-none"
            >
              {[2, 3, 4, 5, 6, 7, 8].map((hrs) => (
                <option key={hrs} value={String(hrs)}>
                  {hrs} hours / day
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="profile-peak-start"
              className="mb-1.5 block text-xs font-medium text-[#9BA4BE]"
            >
              Peak focus start
            </label>
            <input
              id="profile-peak-start"
              type="time"
              value={peakWindowStart}
              onChange={(e) => {
                setPeakWindowStart(e.target.value)
                setSuccessMessage('')
              }}
              className="w-full rounded-xl border border-[#303750] bg-[#101322] px-3 py-2.5 text-sm text-[#F5F6FC] focus:border-[#795BFF] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="profile-peak-end"
              className="mb-1.5 block text-xs font-medium text-[#9BA4BE]"
            >
              Peak focus end
            </label>
            <input
              id="profile-peak-end"
              type="time"
              value={peakWindowEnd}
              onChange={(e) => {
                setPeakWindowEnd(e.target.value)
                setSuccessMessage('')
              }}
              className="w-full rounded-xl border border-[#303750] bg-[#101322] px-3 py-2.5 text-sm text-[#F5F6FC] focus:border-[#795BFF] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="profile-email-readonly"
            className="mb-1.5 block text-xs font-medium text-[#9BA4BE]"
          >
            Email address (account identifier)
          </label>
          <input
            id="profile-email-readonly"
            type="email"
            value={user.email}
            disabled
            className="w-full cursor-not-allowed rounded-xl border border-[#303750]/60 bg-[#191E32]/60 px-3.5 py-2.5 text-sm text-[#9BA4BE]"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#795BFF] to-[#6847F5] px-5 py-2.5 text-xs font-semibold text-[#F5F6FC] shadow-lg shadow-[#795BFF]/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Saving changes...</span>
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>
      </form>
    </Card>
  )
}

export function ProfilePage() {
  const { user, updateProfile, logout } = useAuth()
  const { showToast } = useFocusFlow()
  const navigate = useNavigate()
  const [loggingOut, setLoggingOut] = useState(false)

  async function handleLogout() {
    setLoggingOut(true)
    try {
      await logout()
      navigate('/login', { replace: true, state: { loggedOut: true } })
    } finally {
      setLoggingOut(false)
    }
  }

  if (!user) return null

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[#F5F6FC]">
            Account &amp; Profile
          </h2>
          <p className="mt-1 text-xs text-[#9BA4BE]">
            Manage your personal details, focus preferences, and active session.
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl border border-[#303750] bg-[#191E32] px-4 py-2 text-xs font-semibold text-[#F5F6FC] transition hover:border-[#795BFF]/60 hover:bg-[#795BFF]/15"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>
      </div>

      {/* A. Profile Overview */}
      <Card className="ff-welcome-gradient p-6 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#795BFF]/45 bg-gradient-to-br from-[#795BFF]/35 to-[#37B9E9]/25 text-xl font-bold text-[#F5F6FC] shadow-lg shadow-[#795BFF]/15">
              {user.initials}
            </div>

            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="truncate text-lg font-bold text-[#F5F6FC]">
                  {user.fullName}
                </h3>
                <span className="rounded-md border border-[#795BFF]/35 bg-[#795BFF]/15 px-2 py-0.5 text-[11px] font-semibold text-[#B8A8FF]">
                  {user.roleTitle}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#9BA4BE]">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-[#37B9E9]" />
                  {user.email}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5 text-[#27C990]" />
                  Member since {formatMemberSince(user.createdAt)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 sm:flex-col sm:items-end">
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#303750] bg-[#191E32]/85 px-3 py-1.5 text-xs text-[#F5F6FC]">
              <Target className="h-3.5 w-3.5 text-[#37B9E9]" />
              <span>Goal: {user.dailyFocusGoalHours}h/day</span>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#303750] bg-[#191E32]/85 px-3 py-1.5 text-xs text-[#9BA4BE]">
              <Clock className="h-3.5 w-3.5 text-[#795BFF]" />
              <span>Peak: {user.peakWindow}</span>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* B. Profile Editing */}
        <ProfileEditForm
          key={`${user.id}-${user.updatedAt || user.fullName}`}
          user={user}
          updateProfile={updateProfile}
          showToast={showToast}
        />

        {/* C. Account Actions */}
        <Card className="flex flex-col justify-between p-6 lg:col-span-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#27C990]/30 bg-[#27C990]/12 text-[#27C990]">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#F5F6FC]">
                  Session Security
                </h3>
                <p className="text-[11px] text-[#9BA4BE]">
                  HTTP-only JWT session active
                </p>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-[#9BA4BE]">
              Your session is protected with an HTTP-only signed authentication
              cookie. Sign out below when using a shared workstation.
            </p>
          </div>

          <div className="mt-6 border-t border-[#303750]/80 pt-5">
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#F16B78]/40 bg-[#F16B78]/12 px-4 py-2.5 text-xs font-semibold text-[#F16B78] transition hover:bg-[#F16B78]/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loggingOut ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Signing out...</span>
                </>
              ) : (
                <>
                  <LogOut className="h-4 w-4" />
                  <span>Log out</span>
                </>
              )}
            </button>
          </div>
        </Card>
      </div>
    </div>
  )
}
