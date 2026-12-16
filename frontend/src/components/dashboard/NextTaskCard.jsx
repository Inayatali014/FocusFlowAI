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
          ? 'ring-2 ring-[#37B9E9] ring-offset-2 ring-offset-[#101322]'
          : ''
      }`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#795BFF]/20 text-[#A794FF]">
            <Sparkles className="h-4 w-4" />
          </div>
          <h3 className="text-base font-semibold text-[#F5F6FC]">
            What Should I Do Now?
          </h3>
        </div>

        {activeFocusSession ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#27C990]/35 bg-[#27C990]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#27C990]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#27C990]" />
            Focus Session Active
          </span>
        ) : nextTaskRecommendation ? (
          <span className="rounded-full border border-[#37B9E9]/30 bg-[#37B9E9]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#37B9E9]">
            {nextTaskRecommendation.confidenceScore}% AI Match
          </span>
        ) : null}
      </div>

      {activeFocusSession ? (
        <div className="space-y-4 rounded-xl border border-[#795BFF]/35 bg-[#191E32]/85 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <PriorityBadge priority={activeFocusSession.priority} />
                <span className="text-[11px] text-[#9BA4BE]">
                  Active deep-focus sprint
                </span>
              </div>
              <p className="mt-1.5 truncate text-base font-semibold text-[#F5F6FC]">
                {activeFocusSession.title}
              </p>
            </div>
            <div className="font-mono text-2xl font-bold tracking-tight text-[#37B9E9]">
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#303750] bg-[#1D233A] px-3.5 py-2 text-xs font-semibold text-[#F5F6FC] transition hover:border-[#795BFF]/50"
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#27C990]/20 border border-[#27C990]/40 px-3.5 py-2 text-xs font-semibold text-[#27C990] transition hover:bg-[#27C990]/30"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Complete Task
            </button>

            <button
              type="button"
              onClick={cancelFocusSession}
              className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-medium text-[#9BA4BE] transition hover:text-[#F5F6FC]"
            >
              <Square className="h-3 w-3" />
              Stop
            </button>
          </div>
        </div>
      ) : nextTaskRecommendation ? (
        <div className="rounded-xl border border-[#303750]/90 bg-[#191E32]/75 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <PriorityBadge priority={nextTaskRecommendation.priority} />
            <StatusBadge
              status={nextTaskRecommendation.task.deadlineStatus}
            />
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#9BA4BE]">
              <Clock className="h-3 w-3 text-[#37B9E9]" />
              Est. {nextTaskRecommendation.estimatedDuration}
            </span>
          </div>

          <h4 className="mt-2.5 text-base font-semibold text-[#F5F6FC]">
            {nextTaskRecommendation.task.title}
          </h4>

          <p className="mt-1.5 text-xs leading-relaxed text-[#9BA4BE]">
            {nextTaskRecommendation.reason}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => startFocusOnTask(nextTaskRecommendation.task)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#795BFF] to-[#6847F5] px-4 py-2 text-xs font-semibold text-[#F5F6FC] shadow-md shadow-[#795BFF]/25 transition hover:brightness-110"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                Start task
              </button>

              {nextTaskRecommendation.alternativesCount > 1 && (
                <button
                  type="button"
                  onClick={skipNextTaskRecommendation}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#303750] bg-[#1D233A] px-3 py-2 text-xs font-medium text-[#9BA4BE] transition hover:text-[#F5F6FC]"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                  Next option
                </button>
              )}
            </div>

            <span className="text-[11px] text-[#9BA4BE]">
              Due {nextTaskRecommendation.task.dueLabel}
            </span>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-[#27C990]/30 bg-[#27C990]/10 p-4 text-center">
          <p className="text-sm font-semibold text-[#F5F6FC]">
            All queued tasks are completed!
          </p>
          <p className="mt-1 text-xs text-[#9BA4BE]">
            Add a new priority task or take a restorative break.
          </p>
          <button
            type="button"
            onClick={() => setIsQuickAddOpen(true)}
            className="mt-3 rounded-xl border border-[#303750] bg-[#1D233A] px-3.5 py-1.5 text-xs font-semibold text-[#F5F6FC] transition hover:border-[#795BFF]/50"
          >
            + Add next task
          </button>
        </div>
      )}
    </Card>
  )
}
