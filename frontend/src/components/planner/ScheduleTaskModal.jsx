import { AlertCircle, CalendarX, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { formatDuration } from '../../utils/dateUtils'
import { addMinutesToTimeStr } from '../../utils/plannerDateUtils'
import { PriorityBadge } from '../common/PriorityBadge'
import { Modal } from '../ui/Modal'

function ScheduleTaskFormBody({
  task,
  scheduledItem,
  defaultDate,
  defaultStartTime = '09:00',
  onClose,
  onSave,
  onUnschedule,
}) {
  const isEditing = Boolean(scheduledItem)
  const durationMinutes =
    task?.estimatedMinutes || scheduledItem?.durationMinutes || 45

  const [date, setDate] = useState(scheduledItem?.date || defaultDate)
  const [startTime, setStartTime] = useState(
    scheduledItem?.startTime || defaultStartTime
  )
  const [endTime, setEndTime] = useState(
    scheduledItem?.endTime ||
      addMinutesToTimeStr(defaultStartTime, durationMinutes)
  )
  const [fixed, setFixed] = useState(Boolean(scheduledItem?.fixed))
  const [allowConflicts, setAllowConflicts] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function handleStartTimeChange(nextStart) {
    setStartTime(nextStart)
    if (!isEditing) {
      setEndTime(addMinutesToTimeStr(nextStart, durationMinutes))
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return
    setError('')
    if (endTime <= startTime) {
      setError('End time must be after start time.')
      return
    }
    setSubmitting(true)
    try {
      await onSave({
        date,
        startTime,
        endTime,
        fixed,
        allowConflicts,
      })
      onClose()
    } catch (err) {
      setError(err?.message || 'Unable to save scheduled slot.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleRemove() {
    if (!onUnschedule || submitting) return
    setSubmitting(true)
    try {
      await onUnschedule(scheduledItem.id)
      onClose()
    } catch (err) {
      setError(err?.message || 'Unable to remove task from schedule.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="ff-subsurface rounded-xl p-3">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-semibold text-[var(--ff-text-primary)]">
            {task?.title || scheduledItem?.title}
          </p>
          {(task?.priority || scheduledItem?.task?.priority) && (
            <PriorityBadge
              priority={task?.priority || scheduledItem?.task?.priority}
            />
          )}
        </div>
        <p className="mt-1 text-xs text-[var(--ff-text-secondary)]">
          Estimated effort: {formatDuration(durationMinutes)}
          {task?.dueDate ? ` · Due ${task.dueDate}` : ''}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="space-y-2 rounded-xl border border-[var(--ff-danger-border)] bg-[var(--ff-danger-soft)] px-3 py-2.5 text-xs text-[var(--ff-danger)]"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </div>
          {error.toLowerCase().includes('overlap') && (
            <label className="flex cursor-pointer items-center gap-2 pt-1 text-[11px] text-[var(--ff-text-primary)]">
              <input
                type="checkbox"
                checked={allowConflicts}
                onChange={(e) => setAllowConflicts(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#795BFF]"
              />
              <span>Save anyway and flag as a conflict</span>
            </label>
          )}
        </div>
      )}

      <div>
        <label
          htmlFor="st-date"
          className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
        >
          Date
        </label>
        <input
          id="st-date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="ff-input px-3 py-2 text-xs"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="st-start"
            className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
          >
            Start time
          </label>
          <input
            id="st-start"
            type="time"
            value={startTime}
            onChange={(e) => handleStartTimeChange(e.target.value)}
            className="ff-input px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label
            htmlFor="st-end"
            className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
          >
            End time
          </label>
          <input
            id="st-end"
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="ff-input px-3 py-2 text-xs"
          />
        </div>
      </div>

      <label className="ff-subsurface flex cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs text-[var(--ff-text-primary)]">
        <input
          type="checkbox"
          checked={fixed}
          onChange={(e) => setFixed(e.target.checked)}
          className="h-4 w-4 accent-[#795BFF]"
        />
        <span>Lock time slot (AI rescheduling will not move it)</span>
      </label>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--ff-border-soft)] pt-4">
        {isEditing ? (
          <button
            type="button"
            disabled={submitting}
            onClick={handleRemove}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--ff-danger-border)] bg-[var(--ff-danger-soft)] px-3.5 py-2 text-xs font-semibold text-[var(--ff-danger)] transition hover:brightness-105"
          >
            <CalendarX className="h-3.5 w-3.5" />
            Unschedule
          </button>
        ) : (
          <span />
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="ff-btn-secondary px-4 py-2 text-xs"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="ff-btn-primary px-4 py-2 text-xs"
          >
            {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{isEditing ? 'Update Slot' : 'Schedule Task'}</span>
          </button>
        </div>
      </div>
    </form>
  )
}

export function ScheduleTaskModal({
  isOpen,
  task = null,
  scheduledItem = null,
  defaultDate,
  defaultStartTime = '09:00',
  onClose,
  onSave,
  onUnschedule,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={scheduledItem ? 'Edit Scheduled Task' : 'Schedule Task'}
      subtitle="Assign a realistic focus slot without duplicating the task."
    >
      {isOpen && (task || scheduledItem) && (
        <ScheduleTaskFormBody
          key={scheduledItem?.id || task?.id}
          task={task}
          scheduledItem={scheduledItem}
          defaultDate={defaultDate}
          defaultStartTime={defaultStartTime}
          onClose={onClose}
          onSave={onSave}
          onUnschedule={onUnschedule}
        />
      )}
    </Modal>
  )
}
