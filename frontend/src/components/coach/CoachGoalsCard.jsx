import { useState } from 'react'
import { AlertTriangle, Check, CheckCircle2, Edit3, Target, X } from 'lucide-react'
import { Card } from '../ui/Card'
import { ProgressBar } from '../ui/ProgressBar'

function formatHours(minutes) {
  const hours = Number((Number(minutes || 0) / 60).toFixed(1))
  return `${hours}h`
}

export function CoachGoalsCard({ goals, onSaveGoals, saving = false }) {
  const [editing, setEditing] = useState(false)
  const [dailyTaskGoal, setDailyTaskGoal] = useState(goals?.dailyTaskGoal ?? 3)
  const [weeklyTaskGoal, setWeeklyTaskGoal] = useState(goals?.weeklyTaskGoal ?? 10)
  const [dailyFocusHours, setDailyFocusHours] = useState(
    Number(((goals?.dailyFocusGoalMinutes ?? 300) / 60).toFixed(1))
  )
  const [formError, setFormError] = useState('')

  const handleToggleEdit = () => {
    setFormError('')
    if (!editing && goals) {
      setDailyTaskGoal(goals.dailyTaskGoal ?? 3)
      setWeeklyTaskGoal(goals.weeklyTaskGoal ?? 10)
      setDailyFocusHours(
        Number(((goals.dailyFocusGoalMinutes ?? 300) / 60).toFixed(1))
      )
    }
    setEditing((prev) => !prev)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    const dt = Number(dailyTaskGoal)
    const wt = Number(weeklyTaskGoal)
    const fh = Number(dailyFocusHours)

    if (!Number.isInteger(dt) || dt < 1 || dt > 30) {
      setFormError('Daily task goal must be a whole number (1–30).')
      return
    }
    if (!Number.isInteger(wt) || wt < 1 || wt > 150) {
      setFormError('Weekly task goal must be a whole number (1–150).')
      return
    }
    if (!Number.isFinite(fh) || fh < 0.5 || fh > 16) {
      setFormError('Daily focus goal must be between 0.5h and 16h.')
      return
    }

    try {
      await onSaveGoals({
        dailyTaskGoal: dt,
        weeklyTaskGoal: wt,
        dailyFocusGoalHours: fh,
      })
      setEditing(false)
    } catch (err) {
      setFormError(err?.message || 'Unable to save goals.')
    }
  }

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--ff-accent-primary-soft)] text-[var(--ff-accent-primary-text)]">
            <Target className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-[var(--ff-text-primary)]">
              Productivity Goals
            </h2>
            <p className="text-xs text-[var(--ff-text-muted)]">
              Tracked from your live tasks &amp; schedule
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleToggleEdit}
          className="ff-btn-ghost px-2 py-1 text-xs"
          aria-label={editing ? 'Cancel editing goals' : 'Edit goals'}
        >
          {editing ? (
            <>
              <X className="h-3.5 w-3.5" />
              Cancel
            </>
          ) : (
            <>
              <Edit3 className="h-3.5 w-3.5" />
              Edit
            </>
          )}
        </button>
      </div>

      {!goals ? (
        <div className="mt-4 space-y-3">
          <div className="h-10 animate-pulse rounded-xl bg-[var(--ff-bg-secondary)]" />
          <div className="h-10 animate-pulse rounded-xl bg-[var(--ff-bg-secondary)]" />
        </div>
      ) : editing ? (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="coach-daily-task-goal"
                className="mb-1 block text-xs font-medium text-[var(--ff-text-secondary)]"
              >
                Daily tasks
              </label>
              <input
                id="coach-daily-task-goal"
                type="number"
                min={1}
                max={30}
                step={1}
                value={dailyTaskGoal}
                onChange={(e) => setDailyTaskGoal(e.target.value)}
                className="ff-input px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label
                htmlFor="coach-weekly-task-goal"
                className="mb-1 block text-xs font-medium text-[var(--ff-text-secondary)]"
              >
                Weekly tasks
              </label>
              <input
                id="coach-weekly-task-goal"
                type="number"
                min={1}
                max={150}
                step={1}
                value={weeklyTaskGoal}
                onChange={(e) => setWeeklyTaskGoal(e.target.value)}
                className="ff-input px-3 py-2 text-sm"
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="coach-daily-focus-goal"
              className="mb-1 block text-xs font-medium text-[var(--ff-text-secondary)]"
            >
              Daily scheduled focus goal (hours)
            </label>
            <input
              id="coach-daily-focus-goal"
              type="number"
              min={0.5}
              max={16}
              step={0.5}
              value={dailyFocusHours}
              onChange={(e) => setDailyFocusHours(e.target.value)}
              className="ff-input px-3 py-2 text-sm"
              required
            />
          </div>

          {formError && (
            <p className="text-xs text-[var(--ff-danger)]" role="alert">
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="ff-btn-primary w-full px-3 py-2 text-xs"
          >
            <Check className="h-3.5 w-3.5" />
            {saving ? 'Saving...' : 'Save goals'}
          </button>
        </form>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--ff-text-secondary)]">
                Completed today
              </span>
              <span className="font-semibold text-[var(--ff-text-primary)]">
                {goals.completedToday} / {goals.dailyTaskGoal} tasks
              </span>
            </div>
            <ProgressBar
              value={goals.dailyTaskPercent}
              colorClass={
                goals.dailyTaskPercent >= 100
                  ? 'bg-[var(--ff-success)]'
                  : 'bg-[var(--ff-accent-primary)]'
              }
              label="Daily task goal progress"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--ff-text-secondary)]">
                Completed this week
              </span>
              <span className="font-semibold text-[var(--ff-text-primary)]">
                {goals.completedThisWeek} / {goals.weeklyTaskGoal} tasks
              </span>
            </div>
            <ProgressBar
              value={goals.weeklyTaskPercent}
              colorClass={
                goals.weeklyTaskPercent >= 100
                  ? 'bg-[var(--ff-success)]'
                  : 'bg-[var(--ff-accent-secondary)]'
              }
              label="Weekly task goal progress"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--ff-text-secondary)]">
                Focus scheduled today
              </span>
              <span className="font-semibold text-[var(--ff-text-primary)]">
                {formatHours(goals.todayScheduledFocusMinutes)} /{' '}
                {formatHours(goals.dailyFocusGoalMinutes)}
              </span>
            </div>
            <ProgressBar
              value={goals.todayFocusPercent}
              colorClass="bg-[var(--ff-accent-secondary)]"
              label="Daily scheduled focus goal progress"
            />
            <p className="text-[11px] text-[var(--ff-text-muted)]">
              {goals.focusNote}
            </p>
          </div>

          {goals.isRealistic ? (
            <div className="flex items-start gap-2 rounded-xl border border-[var(--ff-success-border)] bg-[var(--ff-success-soft)] px-3 py-2 text-xs text-[var(--ff-text-primary)]">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--ff-success)]" />
              <span>Goals align well with your current available capacity.</span>
            </div>
          ) : (
            <div className="space-y-1 rounded-xl border border-[var(--ff-warning-border)] bg-[var(--ff-warning-soft)] px-3 py-2.5 text-xs text-[var(--ff-text-primary)]">
              <div className="flex items-center gap-1.5 font-semibold text-[var(--ff-warning)]">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                Goal realism check
              </div>
              <ul className="space-y-1 pl-5 text-[11px] text-[var(--ff-text-secondary)] list-disc">
                {goals.realismWarnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </Card>
  )
}
