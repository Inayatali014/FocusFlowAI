import { AlertCircle, Loader2, Save } from 'lucide-react'
import { useState } from 'react'
import { COMMON_TIMEZONES, WEEKDAY_OPTIONS } from '../../data/plannerConfig'
import { Modal } from '../ui/Modal'

function PreferencesFormBody({ preferences, onClose, onSave }) {
  const [workingDays, setWorkingDays] = useState(
    preferences?.workingDays || [1, 2, 3, 4, 5]
  )
  const [workStartTime, setWorkStartTime] = useState(
    preferences?.workStartTime || '09:00'
  )
  const [workEndTime, setWorkEndTime] = useState(
    preferences?.workEndTime || '17:30'
  )
  const [breakDurationMinutes, setBreakDurationMinutes] = useState(
    String(preferences?.breakDurationMinutes ?? 15)
  )
  const [focusSessionMinutes, setFocusSessionMinutes] = useState(
    String(preferences?.focusSessionMinutes ?? 60)
  )
  const [timezone, setTimezone] = useState(preferences?.timezone || 'UTC')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function toggleDay(dayVal) {
    setWorkingDays((prev) =>
      prev.includes(dayVal)
        ? prev.filter((d) => d !== dayVal)
        : [...prev, dayVal].sort((a, b) => a - b)
    )
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (saving) return
    setError('')

    if (workingDays.length === 0) {
      setError('Select at least one working day.')
      return
    }
    if (workEndTime <= workStartTime) {
      setError('Work end time must be after start time.')
      return
    }

    setSaving(true)
    try {
      await onSave({
        workingDays,
        workStartTime,
        workEndTime,
        breakDurationMinutes: Number(breakDurationMinutes),
        focusSessionMinutes: Number(focusSessionMinutes),
        timezone,
      })
      onClose()
    } catch (err) {
      setError(err?.message || 'Unable to save scheduling preferences.')
    } finally {
      setSaving(false)
    }
  }

  const timezoneOptions = COMMON_TIMEZONES.includes(timezone)
    ? COMMON_TIMEZONES
    : [timezone, ...COMMON_TIMEZONES]

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-[var(--ff-danger-border)] bg-[var(--ff-danger-soft)] px-3 py-2 text-xs text-[var(--ff-danger)]"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <span className="mb-2 block text-xs font-medium text-[var(--ff-text-secondary)]">
          Working days
        </span>
        <div className="flex flex-wrap gap-1.5">
          {WEEKDAY_OPTIONS.map((day) => {
            const active = workingDays.includes(day.value)
            return (
              <button
                key={day.value}
                type="button"
                aria-pressed={active}
                onClick={() => toggleDay(day.value)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-[var(--ff-accent-primary)] bg-[var(--ff-accent-primary-soft)] text-[var(--ff-accent-primary-text)]'
                    : 'border-[var(--ff-border)] bg-[var(--ff-bg-secondary)] text-[var(--ff-text-secondary)]'
                }`}
              >
                {day.short}
              </button>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="pref-start"
            className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
          >
            Day start
          </label>
          <input
            id="pref-start"
            type="time"
            value={workStartTime}
            onChange={(e) => setWorkStartTime(e.target.value)}
            className="ff-input px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label
            htmlFor="pref-end"
            className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
          >
            Day end
          </label>
          <input
            id="pref-end"
            type="time"
            value={workEndTime}
            onChange={(e) => setWorkEndTime(e.target.value)}
            className="ff-input px-3 py-2 text-xs"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="pref-break"
            className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
          >
            Break duration (min)
          </label>
          <select
            id="pref-break"
            value={breakDurationMinutes}
            onChange={(e) => setBreakDurationMinutes(e.target.value)}
            className="ff-input px-3 py-2 text-xs"
          >
            {[0, 5, 10, 15, 20, 30, 45].map((m) => (
              <option key={m} value={String(m)}>
                {m} min
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="pref-focus"
            className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
          >
            Focus session (min)
          </label>
          <select
            id="pref-focus"
            value={focusSessionMinutes}
            onChange={(e) => setFocusSessionMinutes(e.target.value)}
            className="ff-input px-3 py-2 text-xs"
          >
            {[25, 45, 60, 90, 120].map((m) => (
              <option key={m} value={String(m)}>
                {m} min
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="pref-tz"
          className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
        >
          Time zone
        </label>
        <select
          id="pref-tz"
          value={timezone}
          onChange={(e) => setTimezone(e.target.value)}
          className="ff-input px-3 py-2 text-xs"
        >
          {timezoneOptions.map((tz) => (
            <option key={tz} value={tz}>
              {tz}
            </option>
          ))}
        </select>
      </div>

      <div className="flex justify-end gap-2 border-t border-[var(--ff-border-soft)] pt-4">
        <button
          type="button"
          disabled={saving}
          onClick={onClose}
          className="ff-btn-secondary px-4 py-2 text-xs"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="ff-btn-primary px-4 py-2 text-xs"
        >
          {saving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}
          <span>Save Preferences</span>
        </button>
      </div>
    </form>
  )
}

export function PreferencesModal({ isOpen, preferences, onClose, onSave }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Scheduling Preferences"
      subtitle="Used by conflict detection and Gemini AI planning."
    >
      {isOpen && (
        <PreferencesFormBody
          key={preferences?.updatedAt || 'prefs'}
          preferences={preferences}
          onClose={onClose}
          onSave={onSave}
        />
      )}
    </Modal>
  )
}
