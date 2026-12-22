import { Calendar, Clock, Plus } from 'lucide-react'
import { useState } from 'react'
import { useFocusFlow } from '../../context/focusFlowStore'
import { Modal } from '../ui/Modal'

const INITIAL_FORM = {
  title: '',
  priority: 'High',
  dueDate: '2026-12-16',
  estimatedMinutes: '45',
  category: 'Strategy',
  addToSchedule: true,
}

export function QuickAddTaskModal() {
  const { isQuickAddOpen, setIsQuickAddOpen, addTask } = useFocusFlow()
  const [form, setForm] = useState(INITIAL_FORM)
  const [error, setError] = useState('')

  function handleClose() {
    setError('')
    setIsQuickAddOpen(false)
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.title.trim()) {
      setError('Please enter a task title.')
      return
    }

    addTask({
      title: form.title,
      priority: form.priority,
      dueDate: form.dueDate,
      estimatedMinutes: Number(form.estimatedMinutes),
      category: form.category,
      addToSchedule: form.addToSchedule,
    })

    setForm(INITIAL_FORM)
    setError('')
    setIsQuickAddOpen(false)
  }

  return (
    <Modal
      isOpen={isQuickAddOpen}
      onClose={handleClose}
      title="Quick Add Task"
      subtitle="Capture a task and optionally slot it into today's AI schedule."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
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
            value={form.title}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, title: e.target.value }))
              if (error) setError('')
            }}
            placeholder="e.g., Draft Q1 Architecture RFC"
            className="ff-input px-3.5 py-2.5 text-sm"
          />
          {error && (
            <p className="mt-1 text-xs text-[var(--ff-danger)]" role="alert">
              {error}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <span className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]">
              Priority
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {['High', 'Medium', 'Low'].map((level) => {
                const selected = form.priority === level
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, priority: level }))
                    }
                    className={`rounded-xl border py-2 text-xs font-semibold transition ${
                      selected
                        ? 'border-[var(--ff-accent-primary)] bg-[var(--ff-accent-primary-soft)] text-[var(--ff-accent-primary-text)]'
                        : 'border-[var(--ff-border)] bg-[var(--ff-bg-secondary)] text-[var(--ff-text-secondary)] hover:text-[var(--ff-text-primary)]'
                    }`}
                  >
                    {level}
                  </button>
                )
              })}
            </div>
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
                <option value="25">25 minutes</option>
                <option value="45">45 minutes</option>
                <option value="60">1 hour</option>
                <option value="90">1h 30m</option>
                <option value="120">2 hours</option>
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
              <option value="Strategy">Strategy</option>
              <option value="Engineering">Engineering</option>
              <option value="Design">Design</option>
              <option value="Operations">Operations</option>
              <option value="Focus">Deep Focus</option>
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
          <span>Auto-schedule into Today&apos;s Schedule as an AI Block</span>
        </label>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={handleClose}
            className="ff-btn-secondary px-4 py-2 text-xs"
          >
            Cancel
          </button>
          <button type="submit" className="ff-btn-primary px-4 py-2 text-xs">
            <Plus className="h-3.5 w-3.5" />
            Create Task
          </button>
        </div>
      </form>
    </Modal>
  )
}
