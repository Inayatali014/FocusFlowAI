import {
  CheckCircle2,
  Clock,
  Pause,
  Play,
  SkipForward,
  Sparkles,
  Square,
} from 'lucide-react'
import { useFocusFlow } from '../../context/focusFlowStore'
import { formatTimerSeconds } from '../../utils/dateUtils'
import { PriorityBadge } from '../common/PriorityBadge'
import { StatusBadge } from '../common/StatusBadge'
import { Card } from '../ui/Card'
import { ProgressBar } from '../ui/ProgressBar'

export function NextTaskCard({ isHighlighted = false }) {
  const {
    nextTaskRecommendation,
    skipNextTaskRecommendation,
    activeFocusSession,
    startFocusOnTask,
    toggleFocusSessionPause,
    completeActiveFocusSession,
    cancelFocusSession,
    setIsQuickAddOpen,
  } = useFocusFlow()

  const activeProgress = activeFocusSession
    ? Math.round(
        ((activeFocusSession.totalSeconds -
          activeFocusSession.remainingSeconds) /
          activeFocusSession.totalSeconds) *
          100
      )
    : 0

  return (
    <Card
      id="what-should-i-do-now"
      className={`relative overflow-hidden p-5 transition-all sm:p-6 ${
        isHighlighted
          ? 'ring-2 ring-[var(--ff-accent-secondary)] ring-offset-2 ring-offset-[var(--ff-bg-main)]'
          : ''
      }`}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--ff-accent-primary-soft)] text-[var(--ff-accent-primary-text)]">
            <Sparkles className="h-4 w-4" />
          </div>
          <h3 className="text-base font-semibold text-[var(--ff-text-primary)]">
            What Should I Do Now?
          </h3>
        </div>

        {activeFocusSession ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ff-success-border)] bg-[var(--ff-success-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ff-success)]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--ff-success)]" />
            Focus Session Active
          </span>
        ) : nextTaskRecommendation ? (
          <span className="rounded-full border border-[var(--ff-accent-secondary-border)] bg-[var(--ff-accent-secondary-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ff-accent-secondary-text)]">
            {nextTaskRecommendation.confidenceScore}% AI Match
          </span>
        ) : null}
      </div>

      {activeFocusSession ? (
        <div className="space-y-4 rounded-xl border border-[var(--ff-accent-primary-border)] bg-[var(--ff-bg-secondary)] p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <PriorityBadge priority={activeFocusSession.priority} />
                <span className="text-[11px] text-[var(--ff-text-secondary)]">
                  Active deep-focus sprint
                </span>
              </div>
              <p className="mt-1.5 truncate text-base font-semibold text-[var(--ff-text-primary)]">
                {activeFocusSession.title}
              </p>
            </div>
            <div className="font-mono text-2xl font-bold tracking-tight text-[var(--ff-accent-secondary-text)]">
              {formatTimerSeconds(activeFocusSession.remainingSeconds)}
            </div>
          </div>

          <ProgressBar
            value={activeProgress}
            colorClass="bg-gradient-to-r from-[#795BFF] to-[#37B9E9]"
            label="Focus session progress"
          />

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={toggleFocusSessionPause}
              className="ff-btn-secondary px-3.5 py-2 text-xs"
            >
              {activeFocusSession.isRunning ? (
                <>
                  <Pause className="h-3.5 w-3.5" /> Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" /> Resume
                </>
              )}
            </button>

            <button
              type="button"
              onClick={completeActiveFocusSession}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--ff-success-border)] bg-[var(--ff-success-soft)] px-3.5 py-2 text-xs font-semibold text-[var(--ff-success)] transition hover:brightness-105"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Complete Task
            </button>

            <button
              type="button"
              onClick={cancelFocusSession}
              className="ff-btn-ghost px-3 py-2 text-xs"
            >
              <Square className="h-3 w-3" />
              Stop
            </button>
          </div>
        </div>
      ) : nextTaskRecommendation ? (
        <div className="ff-subsurface rounded-xl p-4">
          <div className="flex flex-wrap items-center gap-2">
            <PriorityBadge priority={nextTaskRecommendation.priority} />
            <StatusBadge
              status={nextTaskRecommendation.task.deadlineStatus}
            />
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--ff-text-secondary)]">
              <Clock className="h-3 w-3 text-[var(--ff-accent-secondary-text)]" />
              Est. {nextTaskRecommendation.estimatedDuration}
            </span>
          </div>

          <h4 className="mt-2.5 text-base font-semibold text-[var(--ff-text-primary)]">
            {nextTaskRecommendation.task.title}
          </h4>

          <p className="mt-1.5 text-xs leading-relaxed text-[var(--ff-text-secondary)]">
            {nextTaskRecommendation.reason}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => startFocusOnTask(nextTaskRecommendation.task)}
                className="ff-btn-primary px-4 py-2 text-xs"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                Start task
              </button>

              {nextTaskRecommendation.alternativesCount > 1 && (
                <button
                  type="button"
                  onClick={skipNextTaskRecommendation}
                  className="ff-btn-secondary px-3 py-2 text-xs font-medium text-[var(--ff-text-secondary)]"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                  Next option
                </button>
              )}
            </div>

            <span className="text-[11px] text-[var(--ff-text-secondary)]">
              Due {nextTaskRecommendation.task.dueLabel}
            </span>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--ff-success-border)] bg-[var(--ff-success-soft)] p-5 text-center">
          <p className="text-sm font-semibold text-[var(--ff-text-primary)]">
            All queued tasks are completed
          </p>
          <p className="mt-1 text-xs text-[var(--ff-text-secondary)]">
            Add a new priority task or take a restorative break.
          </p>
          <button
            type="button"
            onClick={() => setIsQuickAddOpen(true)}
            className="ff-btn-secondary mt-3 px-3.5 py-1.5 text-xs"
          >
            + Add next task
          </button>
        </div>
      )}
    </Card>
  )
}
