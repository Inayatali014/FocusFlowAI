import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  Loader2,
} from 'lucide-react'
import { coachApi } from '../../services/apiClient'
import { Card } from '../ui/Card'

const SCENARIO_OPTIONS = [
  { value: 'add_task', label: 'Add a new task' },
  { value: 'move_task', label: 'Move a task to another day' },
  { value: 'postpone_task', label: 'Postpone a task' },
  { value: 'high_priority_feasibility', label: 'Can I finish High/Urgent work?' },
]

function getTodayIso() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function getRiskTone(riskLevel) {
  if (riskLevel === 'Overloaded') return 'text-[var(--ff-danger)]'
  if (riskLevel === 'High Workload') return 'text-[var(--ff-warning)]'
  return 'text-[var(--ff-success)]'
}

export function WhatIfPanel({ tasks = [], defaultDate }) {
  const activeTasks = useMemo(
    () => tasks.filter((t) => !t.completed && t.status !== 'Completed'),
    [tasks]
  )

  const [scenarioType, setScenarioType] = useState('add_task')
  const [date, setDate] = useState(defaultDate || getTodayIso())
  const [estimatedMinutes, setEstimatedMinutes] = useState(120)
  const [taskId, setTaskId] = useState('')
  const [days, setDays] = useState(2)

  const [running, setRunning] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const selectedTaskId = taskId || activeTasks[0]?.id || ''

  const handleRun = async (e) => {
    e.preventDefault()
    setError('')
    setResult(null)

    const payload = { type: scenarioType }
    if (scenarioType === 'add_task') {
      payload.date = date
      payload.estimatedMinutes = Number(estimatedMinutes) || 120
    } else if (scenarioType === 'move_task') {
      if (!selectedTaskId) {
        setError('Add an active task first to simulate moving it.')
        return
      }
      payload.taskId = selectedTaskId
      payload.targetDate = date
    } else if (scenarioType === 'postpone_task') {
      if (!selectedTaskId) {
        setError('Add an active task first to simulate postponing it.')
        return
      }
      payload.taskId = selectedTaskId
      payload.days = Number(days) || 2
    }

    setRunning(true)
    try {
      const res = await coachApi.evaluateWhatIf(payload)
      setResult(res.scenario || null)
    } catch (err) {
      setError(err?.message || 'Unable to run scenario.')
    } finally {
      setRunning(false)
    }
  }

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--ff-accent-secondary-soft)] text-[var(--ff-accent-secondary-text)]">
            <FlaskConical className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-[var(--ff-text-primary)]">
              What-If Scenarios
            </h2>
            <p className="text-xs text-[var(--ff-text-muted)]">
              Simulate changes without modifying data
            </p>
          </div>
        </div>
        <span className="shrink-0 rounded-full border border-[var(--ff-accent-secondary-border)] bg-[var(--ff-accent-secondary-soft)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--ff-accent-secondary-text)]">
          Hypothetical
        </span>
      </div>

      <form onSubmit={handleRun} className="mt-4 space-y-3">
        <div>
          <label
            htmlFor="whatif-scenario-type"
            className="mb-1 block text-xs font-medium text-[var(--ff-text-secondary)]"
          >
            Scenario
          </label>
          <select
            id="whatif-scenario-type"
            value={scenarioType}
            onChange={(e) => {
              setScenarioType(e.target.value)
              setResult(null)
              setError('')
            }}
            className="ff-input px-3 py-2 text-xs"
          >
            {SCENARIO_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {(scenarioType === 'move_task' || scenarioType === 'postpone_task') && (
          <div>
            <label
              htmlFor="whatif-task"
              className="mb-1 block text-xs font-medium text-[var(--ff-text-secondary)]"
            >
              Task
            </label>
            {activeTasks.length === 0 ? (
              <p className="rounded-xl border border-[var(--ff-border-soft)] bg-[var(--ff-bg-secondary)] px-3 py-2 text-xs text-[var(--ff-text-muted)]">
                No active tasks available to simulate.
              </p>
            ) : (
              <select
                id="whatif-task"
                value={selectedTaskId}
                onChange={(e) => setTaskId(e.target.value)}
                className="ff-input px-3 py-2 text-xs"
              >
                {activeTasks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} ({t.estimatedMinutes || 45}m)
                  </option>
                ))}
              </select>
            )}
          </div>
        )}

        {(scenarioType === 'add_task' || scenarioType === 'move_task') && (
          <div className={scenarioType === 'add_task' ? 'grid grid-cols-2 gap-2.5' : ''}>
            <div>
              <label
                htmlFor="whatif-date"
                className="mb-1 block text-xs font-medium text-[var(--ff-text-secondary)]"
              >
                Target date
              </label>
              <input
                id="whatif-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="ff-input px-3 py-2 text-xs"
                required
              />
            </div>

            {scenarioType === 'add_task' && (
              <div>
                <label
                  htmlFor="whatif-duration"
                  className="mb-1 block text-xs font-medium text-[var(--ff-text-secondary)]"
                >
                  Duration (min)
                </label>
                <input
                  id="whatif-duration"
                  type="number"
                  min={5}
                  max={720}
                  step={15}
                  value={estimatedMinutes}
                  onChange={(e) => setEstimatedMinutes(e.target.value)}
                  className="ff-input px-3 py-2 text-xs"
                  required
                />
              </div>
            )}
          </div>
        )}

        {scenarioType === 'postpone_task' && (
          <div>
            <label
              htmlFor="whatif-days"
              className="mb-1 block text-xs font-medium text-[var(--ff-text-secondary)]"
            >
              Postpone by (days)
            </label>
            <input
              id="whatif-days"
              type="number"
              min={1}
              max={14}
              step={1}
              value={days}
              onChange={(e) => setDays(e.target.value)}
              className="ff-input px-3 py-2 text-xs"
              required
            />
          </div>
        )}

        {error && (
          <p className="text-xs text-[var(--ff-danger)]" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={running}
          className="ff-btn-secondary w-full px-3 py-2 text-xs"
        >
          {running ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Calculating...
            </>
          ) : (
            'Run simulation'
          )}
        </button>
      </form>

      {result && (
        <div className="ff-msg-enter mt-4 space-y-2.5 rounded-xl border border-[var(--ff-border)] bg-[var(--ff-bg-secondary)] p-3">
          <div className="flex items-start gap-2">
            {result.feasible ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ff-success)]" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ff-warning)]" />
            )}
            <p className="text-xs leading-relaxed text-[var(--ff-text-primary)]">
              {result.summary}
            </p>
          </div>

          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-lg border border-[var(--ff-border-soft)] bg-[var(--ff-bg-card)] px-2.5 py-2 text-center">
            <div>
              <p className="text-[10px] uppercase tracking-wide text-[var(--ff-text-muted)]">
                Before
              </p>
              <p className={`text-sm font-bold ${getRiskTone(result.before?.riskLevel)}`}>
                {result.before?.utilizationPercent ?? 0}%
              </p>
              <p className="truncate text-[10px] text-[var(--ff-text-secondary)]">
                {result.before?.riskLevel}
              </p>
            </div>
            <ArrowRight className="h-3.5 w-3.5 text-[var(--ff-text-muted)]" />
            <div>
              <p className="text-[10px] uppercase tracking-wide text-[var(--ff-text-muted)]">
                After
              </p>
              <p className={`text-sm font-bold ${getRiskTone(result.after?.riskLevel)}`}>
                {result.after?.utilizationPercent ?? 0}%
              </p>
              <p className="truncate text-[10px] text-[var(--ff-text-secondary)]">
                {result.after?.riskLevel}
              </p>
            </div>
          </div>

          {result.deadlineImpact && (
            <p className="text-[11px] text-[var(--ff-text-secondary)]">
              <span className="font-semibold text-[var(--ff-text-primary)]">
                Deadlines:
              </span>{' '}
              {result.deadlineImpact}
            </p>
          )}

          {Array.isArray(result.warnings) && result.warnings.length > 0 && (
            <ul className="space-y-1 pl-4 text-[11px] text-[var(--ff-warning)] list-disc">
              {result.warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          )}

          <p className="text-[10px] text-[var(--ff-text-muted)]">
            Hypothetical result only · No tasks or schedules were changed.
          </p>
        </div>
      )}
    </Card>
  )
}
