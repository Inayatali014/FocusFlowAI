import { AlertCircle, Loader2, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { TIME_BLOCK_TYPES } from '../../data/plannerConfig'
import { Modal } from '../ui/Modal'

function TimeBlockFormBody({
  initialBlock,
  defaultDate,
  onClose,
  onSave,
  onDelete,
}) {
  const isEditing = Boolean(initialBlock)
  const [title, setTitle] = useState(initialBlock?.title || '')
  const [blockType, setBlockType] = useState(
    initialBlock?.blockType || 'Focus Session'
  )
  const [date, setDate] = useState(initialBlock?.date || defaultDate)
  const [startTime, setStartTime] = useState(initialBlock?.startTime || '10:00')
  const [endTime, setEndTime] = useState(initialBlock?.endTime || '11:00')
  const [description, setDescription] = useState(
    initialBlock?.description || ''
  )
  const [fixed, setFixed] = useState(Boolean(initialBlock?.fixed))
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return
    setError('')

    if (!title.trim()) {
      setError('Block title is required.')
      return
    }
    if (endTime <= startTime) {
      setError('End time must be after start time.')
      return
    }

    setSubmitting(true)
    try {
      await onSave({
        title: title.trim(),
        blockType,
        date,
        startTime,
        endTime,
        description: description.trim(),
        fixed,
      })
      onClose()
    } catch (err) {
      setError(err?.message || 'Unable to save time block.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete() {
    if (!onDelete || submitting) return
    setSubmitting(true)
    try {
      await onDelete(initialBlock.id)
      onClose()
    } catch (err) {
      setError(err?.message || 'Unable to delete time block.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-[var(--ff-danger-border)] bg-[var(--ff-danger-soft)] px-3 py-2.5 text-xs text-[var(--ff-danger)]"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label
          htmlFor="tb-title"
          className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
        >
          Title <span className="text-[var(--ff-danger)]">*</span>
        </label>
        <input
          id="tb-title"
          type="text"
          autoFocus
          maxLength={160}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Weekly Team Sync"
          className="ff-input px-3.5 py-2.5 text-sm"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="tb-type"
            className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
          >
            Block type
          </label>
          <select
            id="tb-type"
            value={blockType}
            onChange={(e) => setBlockType(e.target.value)}
            className="ff-input px-3 py-2 text-xs"
          >
            {TIME_BLOCK_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="tb-date"
            className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
          >
            Date
          </label>
          <input
            id="tb-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="ff-input px-3 py-2 text-xs"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="tb-start"
            className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
          >
            Start time
          </label>
          <input
            id="tb-start"
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="ff-input px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label
            htmlFor="tb-end"
            className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
          >
            End time
          </label>
          <input
            id="tb-end"
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="ff-input px-3 py-2 text-xs"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="tb-desc"
          className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
        >
          Description <span className="text-[var(--ff-text-muted)]">(optional)</span>
        </label>
        <textarea
          id="tb-desc"
          rows={2}
          maxLength={1000}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Notes or meeting context..."
          className="ff-input resize-none px-3.5 py-2 text-xs"
        />
      </div>

      <label className="ff-subsurface flex cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs text-[var(--ff-text-primary)]">
        <input
          type="checkbox"
          checked={fixed}
          onChange={(e) => setFixed(e.target.checked)}
          className="h-4 w-4 accent-[#795BFF]"
        />
        <span>Mark as fixed commitment (AI will not move it)</span>
      </label>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--ff-border-soft)] pt-4">
        {isEditing ? (
          <button
            type="button"
            disabled={submitting}
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--ff-danger-border)] bg-[var(--ff-danger-soft)] px-3.5 py-2 text-xs font-semibold text-[var(--ff-danger)] transition hover:brightness-105"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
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
            <span>{isEditing ? 'Save Block' : 'Create Block'}</span>
          </button>
        </div>
      </div>
    </form>
  )
}

export function TimeBlockModal({
  isOpen,
  initialBlock = null,
  defaultDate,
  onClose,
  onSave,
  onDelete,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialBlock ? 'Edit Time Block' : 'New Time Block'}
      subtitle="Reserve focus sessions, breaks, meetings, or personal time."
    >
      {isOpen && (
        <TimeBlockFormBody
          key={initialBlock?.id || `new-${defaultDate}`}
          initialBlock={initialBlock}
          defaultDate={defaultDate}
          onClose={onClose}
          onSave={onSave}
          onDelete={onDelete}
        />
      )}
    </Modal>
  )
}
