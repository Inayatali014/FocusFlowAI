import { AlertCircle, Calendar, Clock, Loader2, Plus } from 'lucide-react'
import { useState } from 'react'
import { useFocusFlow } from '../../context/focusFlowStore'
import {
  DURATION_PRESETS,
  TASK_CATEGORIES,
  TASK_PRIORITIES,
} from '../../data/taskConfig'
import { Modal } from '../ui/Modal'

const INITIAL_FORM = {
  title: '',
  priority: 'Medium',
  dueDate: '',
  estimatedMinutes: '45',
  category: 'Work',
  addToSchedule: false,
}

export function QuickAddTaskModal() {
  const { isQuickAddOpen, setIsQuickAddOpen, addTask } = useFocusFlow()
  const [form, setForm] = useState(INITIAL_FORM)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function handleClose() {
    if (submitting) return
    setError('')
    setIsQuickAddOpen(false)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return
    if (!form.title.trim()) {
      setError('Please enter a task title.')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      await addTask({
        title: form.title,
        priority: form.priority,
        dueDate: form.dueDate,
        estimatedMinutes: Number(form.estimatedMinutes),
        category: form.category,
        addToSchedule: form.addToSchedule,
      })

      setForm(INITIAL_FORM)
      setIsQuickAddOpen(false)
    } catch (err) {
      setError(err?.message || 'Unable to save task. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      isOpen={isQuickAddOpen}
      onClose={handleClose}
      title="Quick Add Task"
      subtitle="Save a new task directly to your workspace."
    >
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
          <label
            htmlFor="quick-task-title"
            className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
          >
            Task title <span className="text-[var(--ff-danger)]">*</span>
          </label>
          <input
            id="quick-task-title"
            type="text"
            autoFocus
            maxLength={160}
            value={form.title}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, title: e.target.value }))
              if (error) setError('')
            }}
            placeholder="e.g., Draft Q1 Architecture RFC"
            className="ff-input px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="quick-task-priority"
              className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
            >
              Priority
            </label>
            <select
              id="quick-task-priority"
              value={form.priority}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, priority: e.target.value }))
              }
              className="ff-input px-3 py-2 text-sm"
            >
              {TASK_PRIORITIES.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="quick-task-due"
              className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
            >
              Due date
            </label>
            <div className="relative">
              <Calendar className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--ff-text-secondary)]" />
              <input
                id="quick-task-due"
                type="date"
                value={form.dueDate}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, dueDate: e.target.value }))
                }
                className="ff-input py-2 pr-3 pl-9 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="quick-task-duration"
              className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
            >
              Estimated duration
            </label>
            <div className="relative">
              <Clock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--ff-text-secondary)]" />
              <select
                id="quick-task-duration"
                value={form.estimatedMinutes}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    estimatedMinutes: e.target.value,
                  }))
                }
                className="ff-input py-2 pr-3 pl-9 text-sm"
              >
                {DURATION_PRESETS.map((preset) => (
                  <option key={preset.value} value={String(preset.value)}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="quick-task-category"
              className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
            >
              Category
            </label>
            <select
              id="quick-task-category"
              value={form.category}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, category: e.target.value }))
              }
              className="ff-input px-3 py-2 text-sm"
            >
              {TASK_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <label className="ff-subsurface flex cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs text-[var(--ff-text-primary)]">
          <input
            type="checkbox"
            checked={form.addToSchedule}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, addToSchedule: e.target.checked }))
            }
            className="h-4 w-4 rounded border-[var(--ff-border)] bg-[var(--ff-bg-input)] accent-[#795BFF]"
          />
          <span>Also add a slot to Today&apos;s Schedule</span>
        </label>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            disabled={submitting}
            onClick={handleClose}
            className="ff-btn-secondary px-4 py-2 text-xs"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="ff-btn-primary px-4 py-2 text-xs"
          >
            {submitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            <span>{submitting ? 'Saving...' : 'Create Task'}</span>
          </button>
        </div>
      </form>
    </Modal>
  )
}
