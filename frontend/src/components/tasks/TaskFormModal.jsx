import {
  AlertCircle,
  Check,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { useFocusFlow } from '../../context/focusFlowStore'
import {
  DURATION_PRESETS,
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from '../../data/taskConfig'
import { formatDuration } from '../../utils/dateUtils'
import { Modal } from '../ui/Modal'

function TaskFormBody({
  mode,
  initialTask,
  defaultStatus = 'To Do',
  onClose,
  onSubmit,
}) {
  const { aiStatus, requestAiSuggestions } = useFocusFlow()

  const [title, setTitle] = useState(initialTask?.title || '')
  const [description, setDescription] = useState(initialTask?.description || '')
  const [category, setCategory] = useState(initialTask?.category || 'Work')
  const [priority, setPriority] = useState(initialTask?.priority || 'Medium')
  const [status, setStatus] = useState(initialTask?.status || defaultStatus)
  const [dueDate, setDueDate] = useState(initialTask?.dueDate || '')
  const [estimatedMinutes, setEstimatedMinutes] = useState(
    String(initialTask?.estimatedMinutes ?? 45)
  )
  const [subtaskDraft, setSubtaskDraft] = useState('')
  const [subtasks, setSubtasks] = useState([])

  const [aiLoading, setAiLoading] = useState(false)
  const [aiFeedback, setAiFeedback] = useState(null)
  const [aiSuggestions, setAiSuggestions] = useState(null)

  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function handleAddDraftSubtask() {
    const clean = subtaskDraft.trim()
    if (!clean) return
    if (subtasks.length >= 20) return
    setSubtasks((prev) => [
      ...prev,
      { tempId: `${Date.now()}-${Math.random()}`, title: clean, completed: false },
    ])
    setSubtaskDraft('')
  }

  async function handleAskAi() {
    if (!title.trim()) {
      setAiFeedback({
        tone: 'warning',
        text: 'Enter a task title first so AI can analyze it.',
      })
      return
    }
    setAiLoading(true)
    setAiFeedback(null)
    setAiSuggestions(null)
    try {
      const result = await requestAiSuggestions({
        title: title.trim(),
        description: description.trim(),
        dueDate: dueDate || '',
      })
      if (!result?.available || !result?.suggestions) {
        setAiFeedback({
          tone: 'muted',
          text:
            result?.message ||
            'AI suggestions are unavailable because no AI provider is configured.',
        })
        return
      }
      setAiSuggestions(result.suggestions)
    } catch (err) {
      setAiFeedback({
        tone: 'warning',
        text: err?.message || 'Unable to fetch AI suggestions right now.',
      })
    } finally {
      setAiLoading(false)
    }
  }

  function applySuggestedField(field, value) {
    if (field === 'category' && value) setCategory(value)
    if (field === 'priority' && value) setPriority(value)
    if (field === 'estimatedMinutes' && value) {
      setEstimatedMinutes(String(value))
    }
    setAiSuggestions((prev) => {
      if (!prev) return null
      const next = { ...prev, [field]: null }
      if (
        !next.category &&
        !next.priority &&
        !next.estimatedMinutes &&
        (!next.suggestedSubtasks || next.suggestedSubtasks.length === 0)
      ) {
        return null
      }
      return next
    })
  }

  function applySuggestedSubtask(subtaskTitle) {
    if (!subtaskTitle) return
    setSubtasks((prev) => {
      if (prev.length >= 20) return prev
      if (prev.some((s) => s.title.toLowerCase() === subtaskTitle.toLowerCase())) {
        return prev
      }
      return [
        ...prev,
        {
          tempId: `${Date.now()}-${Math.random()}`,
          title: subtaskTitle,
          completed: false,
        },
      ]
    })
    setAiSuggestions((prev) => {
      if (!prev) return null
      const remaining = (prev.suggestedSubtasks || []).filter(
        (s) => s !== subtaskTitle
      )
      const next = { ...prev, suggestedSubtasks: remaining }
      if (
        !next.category &&
        !next.priority &&
        !next.estimatedMinutes &&
        remaining.length === 0
      ) {
        return null
      }
      return next
    })
  }

  function applyAllSuggestions() {
    if (!aiSuggestions) return
    if (aiSuggestions.category) setCategory(aiSuggestions.category)
    if (aiSuggestions.priority) setPriority(aiSuggestions.priority)
    if (aiSuggestions.estimatedMinutes) {
      setEstimatedMinutes(String(aiSuggestions.estimatedMinutes))
    }
    if (
      mode === 'create' &&
      Array.isArray(aiSuggestions.suggestedSubtasks) &&
      aiSuggestions.suggestedSubtasks.length > 0
    ) {
      setSubtasks((prev) => {
        const existing = new Set(prev.map((s) => s.title.toLowerCase()))
        const additions = aiSuggestions.suggestedSubtasks
          .filter((titleText) => !existing.has(titleText.toLowerCase()))
          .map((titleText) => ({
            tempId: `${Date.now()}-${Math.random()}`,
            title: titleText,
            completed: false,
          }))
        return [...prev, ...additions].slice(0, 20)
      })
    }
    setAiSuggestions(null)
    setAiFeedback({ tone: 'success', text: 'Applied AI suggestions to form.' })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return
    setError('')

    const cleanTitle = title.trim()
    if (!cleanTitle) {
      setError('Task title is required.')
      return
    }

    const minutes = Number(estimatedMinutes)
    if (!Number.isFinite(minutes) || minutes < 5 || minutes > 480) {
      setError('Estimated duration must be between 5 and 480 minutes.')
      return
    }

    setSubmitting(true)
    try {
      const payload = {
        title: cleanTitle,
        description: description.trim(),
        category,
        priority,
        status,
        dueDate: dueDate || '',
        estimatedMinutes: Math.round(minutes),
        ...(mode === 'create'
          ? {
              subtasks: subtasks.map((item) => ({
                title: item.title,
                completed: false,
              })),
            }
          : {}),
      }
      await onSubmit(payload)
      onClose()
    } catch (err) {
      setError(err?.message || 'Unable to save task. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-[var(--ff-danger-border)] bg-[var(--ff-danger-soft)] px-3.5 py-2.5 text-xs text-[var(--ff-danger)]"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Title & Description */}
      <div className="space-y-3">
        <div>
          <label
            htmlFor="task-form-title"
            className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
          >
            Title <span className="text-[var(--ff-danger)]">*</span>
          </label>
          <input
            id="task-form-title"
            type="text"
            autoFocus
            maxLength={160}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value)
              if (error) setError('')
            }}
            placeholder="e.g., Prepare sprint review notes"
            className="ff-input px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="task-form-description"
            className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
          >
            Description <span className="text-[var(--ff-text-muted)]">(optional)</span>
          </label>
          <textarea
            id="task-form-description"
            rows={2}
            maxLength={2000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add brief context or acceptance notes..."
            className="ff-input resize-none px-3.5 py-2 text-sm"
          />
        </div>
      </div>

      {/* Category, Priority, Status */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label
            htmlFor="task-form-category"
            className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
          >
            Category
          </label>
          <select
            id="task-form-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="ff-input px-3 py-2 text-xs"
          >
            {TASK_CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="task-form-priority"
            className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
          >
            Priority
          </label>
          <select
            id="task-form-priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="ff-input px-3 py-2 text-xs"
          >
            {TASK_PRIORITIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="task-form-status"
            className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
          >
            Status
          </label>
          <select
            id="task-form-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="ff-input px-3 py-2 text-xs"
          >
            {TASK_STATUSES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Due date & Duration */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="task-form-due"
            className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
          >
            Due date
          </label>
          <input
            id="task-form-due"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="ff-input px-3 py-2 text-xs"
          />
        </div>

        <div>
          <label
            htmlFor="task-form-duration"
            className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
          >
            Estimated duration
          </label>
          <select
            id="task-form-duration"
            value={estimatedMinutes}
            onChange={(e) => setEstimatedMinutes(e.target.value)}
            className="ff-input px-3 py-2 text-xs"
          >
            {DURATION_PRESETS.map((preset) => (
              <option key={preset.value} value={String(preset.value)}>
                {preset.label}
              </option>
            ))}
            {!DURATION_PRESETS.some(
              (p) => String(p.value) === String(estimatedMinutes)
            ) && (
              <option value={String(estimatedMinutes)}>
                {formatDuration(Number(estimatedMinutes))} (custom)
              </option>
            )}
          </select>
        </div>
      </div>

      {/* Optional AI Suggestions (Never overwrites silently) */}
      <div className="ff-subsurface rounded-xl p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs">
            <Sparkles className="h-3.5 w-3.5 text-[var(--ff-accent-secondary-text)]" />
            <span className="font-semibold text-[var(--ff-text-primary)]">
              AI Suggestions
            </span>
            <span className="text-[11px] text-[var(--ff-text-muted)]">
              (optional)
            </span>
          </div>

          <button
            type="button"
            onClick={handleAskAi}
            disabled={aiLoading || (aiStatus.loaded && !aiStatus.available)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--ff-accent-secondary-border)] bg-[var(--ff-accent-secondary-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ff-accent-secondary-text)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-55"
          >
            {aiLoading ? (
              <>
                <Loader2 className="h-3 w-3 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="h-3 w-3" />
                Suggest details
              </>
            )}
          </button>
        </div>

        {aiStatus.loaded && !aiStatus.available && !aiFeedback && (
          <p className="mt-2 text-[11px] leading-relaxed text-[var(--ff-text-muted)]">
            AI suggestions are currently unavailable because no AI provider API
            key is configured on the server. You can still create and manage
            tasks normally.
          </p>
        )}

        {aiFeedback && (
          <p
            className={`mt-2 text-[11px] leading-relaxed ${
              aiFeedback.tone === 'success'
                ? 'text-[var(--ff-success)]'
                : aiFeedback.tone === 'warning'
                  ? 'text-[var(--ff-warning)]'
                  : 'text-[var(--ff-text-muted)]'
            }`}
          >
            {aiFeedback.text}
          </p>
        )}

        {aiSuggestions && (
          <div className="mt-3 space-y-2 border-t border-[var(--ff-border-soft)] pt-2.5">
            {aiSuggestions.rationale && (
              <p className="text-[11px] text-[var(--ff-text-secondary)]">
                {aiSuggestions.rationale}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2">
              {aiSuggestions.category && (
                <button
                  type="button"
                  onClick={() =>
                    applySuggestedField('category', aiSuggestions.category)
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--ff-border)] bg-[var(--ff-bg-card)] px-2.5 py-1 text-[11px] font-medium text-[var(--ff-text-primary)] hover:border-[var(--ff-accent-primary-border)]"
                >
                  <Check className="h-3 w-3 text-[var(--ff-success)]" />
                  Category: {aiSuggestions.category}
                </button>
              )}
              {aiSuggestions.priority && (
                <button
                  type="button"
                  onClick={() =>
                    applySuggestedField('priority', aiSuggestions.priority)
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--ff-border)] bg-[var(--ff-bg-card)] px-2.5 py-1 text-[11px] font-medium text-[var(--ff-text-primary)] hover:border-[var(--ff-accent-primary-border)]"
                >
                  <Check className="h-3 w-3 text-[var(--ff-success)]" />
                  Priority: {aiSuggestions.priority}
                </button>
              )}
              {aiSuggestions.estimatedMinutes && (
                <button
                  type="button"
                  onClick={() =>
                    applySuggestedField(
                      'estimatedMinutes',
                      aiSuggestions.estimatedMinutes
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--ff-border)] bg-[var(--ff-bg-card)] px-2.5 py-1 text-[11px] font-medium text-[var(--ff-text-primary)] hover:border-[var(--ff-accent-primary-border)]"
                >
                  <Check className="h-3 w-3 text-[var(--ff-success)]" />
                  Duration: {formatDuration(aiSuggestions.estimatedMinutes)}
                </button>
              )}
            </div>
            {mode === 'create' &&
              Array.isArray(aiSuggestions.suggestedSubtasks) &&
              aiSuggestions.suggestedSubtasks.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--ff-text-muted)]">
                    Suggested subtasks
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {aiSuggestions.suggestedSubtasks.map((subTitle) => (
                      <button
                        key={subTitle}
                        type="button"
                        onClick={() => applySuggestedSubtask(subTitle)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--ff-border)] bg-[var(--ff-bg-card)] px-2.5 py-1 text-[11px] font-medium text-[var(--ff-text-primary)] hover:border-[var(--ff-accent-primary-border)]"
                      >
                        <Plus className="h-3 w-3 text-[var(--ff-accent-secondary-text)]" />
                        {subTitle}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={applyAllSuggestions}
                className="text-[11px] font-semibold text-[var(--ff-accent-secondary-text)] hover:underline"
              >
                Accept all
              </button>
              <button
                type="button"
                onClick={() => setAiSuggestions(null)}
                className="inline-flex items-center gap-0.5 text-[11px] text-[var(--ff-text-muted)] hover:text-[var(--ff-text-primary)]"
              >
                <X className="h-3 w-3" />
                Ignore
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Optional subtasks on creation */}
      {mode === 'create' && (
        <div className="space-y-2">
          <label
            htmlFor="task-form-subtask"
            className="block text-xs font-medium text-[var(--ff-text-secondary)]"
          >
            Subtasks <span className="text-[var(--ff-text-muted)]">(optional)</span>
          </label>
          <div className="flex gap-2">
            <input
              id="task-form-subtask"
              type="text"
              maxLength={160}
              value={subtaskDraft}
              onChange={(e) => setSubtaskDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleAddDraftSubtask()
                }
              }}
              placeholder="Add a subtask and press Enter"
              className="ff-input flex-1 px-3 py-2 text-xs"
            />
            <button
              type="button"
              onClick={handleAddDraftSubtask}
              className="ff-btn-secondary px-3 py-2 text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </div>
          {subtasks.length > 0 && (
            <ul className="space-y-1.5 pt-1">
              {subtasks.map((item) => (
                <li
                  key={item.tempId}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[var(--ff-border-soft)] bg-[var(--ff-bg-secondary)]/60 px-3 py-1.5 text-xs text-[var(--ff-text-primary)]"
                >
                  <span className="truncate">{item.title}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setSubtasks((prev) =>
                        prev.filter((s) => s.tempId !== item.tempId)
                      )
                    }
                    aria-label={`Remove subtask "${item.title}"`}
                    className="text-[var(--ff-text-muted)] hover:text-[var(--ff-danger)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-end gap-2.5 border-t border-[var(--ff-border-soft)] pt-4">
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
          className="ff-btn-primary px-5 py-2 text-xs"
        >
          {submitting ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Saving...</span>
            </>
          ) : (
            <span>{mode === 'edit' ? 'Save Changes' : 'Create Task'}</span>
          )}
        </button>
      </div>
    </form>
  )
}

export function TaskFormModal({
  isOpen,
  mode = 'create',
  initialTask = null,
  defaultStatus = 'To Do',
  onClose,
  onSubmit,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'edit' ? 'Edit Task' : 'New Task'}
      subtitle={
        mode === 'edit'
          ? 'Update task details, deadline, priority, or status.'
          : 'Add a clear task with optional subtasks and AI suggestions.'
      }
    >
      {isOpen && (
        <TaskFormBody
          key={`${mode}-${initialTask?.id || defaultStatus}`}
          mode={mode}
          initialTask={initialTask}
          defaultStatus={defaultStatus}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      )}
    </Modal>
  )
}
