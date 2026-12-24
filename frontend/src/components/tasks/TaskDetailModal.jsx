import {
  AlertCircle,
  Calendar,
  Check,
  Clock,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { TASK_PRIORITIES, TASK_STATUSES } from '../../data/taskConfig'
import { formatDuration, getDueMeta } from '../../utils/dateUtils'
import { CategoryBadge } from '../common/CategoryBadge'
import { StatusBadge } from '../common/StatusBadge'
import { Modal } from '../ui/Modal'
import { SubtaskProgress } from './SubtaskProgress'

export function TaskDetailModal({
  task,
  isOpen,
  onClose,
  onEdit,
  onDeleteRequest,
  onStatusChange,
  onPriorityChange,
  onAddSubtask,
  onUpdateSubtask,
  onDeleteSubtask,
}) {
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('')
  const [editingSubtaskId, setEditingSubtaskId] = useState(null)
  const [editingSubtaskTitle, setEditingSubtaskTitle] = useState('')
  const [subtaskBusy, setSubtaskBusy] = useState(false)
  const [subtaskError, setSubtaskError] = useState('')

  if (!task) return null

  const isCompleted = task.status === 'Completed'
  const dueMeta = getDueMeta(task.dueDate, isCompleted)

  async function handleAddSubtask(e) {
    e.preventDefault()
    const clean = newSubtaskTitle.trim()
    if (!clean || subtaskBusy) return
    setSubtaskBusy(true)
    setSubtaskError('')
    try {
      await onAddSubtask(task.id, clean)
      setNewSubtaskTitle('')
    } catch (err) {
      setSubtaskError(err?.message || 'Unable to add subtask.')
    } finally {
      setSubtaskBusy(false)
    }
  }

  async function handleToggleSubtask(subtask) {
    if (subtaskBusy) return
    setSubtaskBusy(true)
    setSubtaskError('')
    try {
      await onUpdateSubtask(task.id, subtask.id, {
        completed: !subtask.completed,
      })
    } catch (err) {
      setSubtaskError(err?.message || 'Unable to update subtask.')
    } finally {
      setSubtaskBusy(false)
    }
  }

  async function handleSaveSubtaskEdit(subtaskId) {
    const clean = editingSubtaskTitle.trim()
    if (!clean || subtaskBusy) return
    setSubtaskBusy(true)
    setSubtaskError('')
    try {
      await onUpdateSubtask(task.id, subtaskId, { title: clean })
      setEditingSubtaskId(null)
      setEditingSubtaskTitle('')
    } catch (err) {
      setSubtaskError(err?.message || 'Unable to rename subtask.')
    } finally {
      setSubtaskBusy(false)
    }
  }

  async function handleDeleteSubtask(subtaskId) {
    if (subtaskBusy) return
    setSubtaskBusy(true)
    setSubtaskError('')
    try {
      await onDeleteSubtask(task.id, subtaskId)
    } catch (err) {
      setSubtaskError(err?.message || 'Unable to delete subtask.')
    } finally {
      setSubtaskBusy(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={task.title}>
      <div className="space-y-5">
        {/* Metadata badges */}
        <div className="flex flex-wrap items-center gap-2">
          <CategoryBadge category={task.category} />
          <StatusBadge status={dueMeta.badge} />
          <span className="inline-flex items-center gap-1 text-xs text-[var(--ff-text-secondary)]">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            {dueMeta.label}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-[var(--ff-text-secondary)]">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {formatDuration(task.estimatedMinutes)}
          </span>
        </div>

        {/* Description */}
        {task.description ? (
          <p className="rounded-xl border border-[var(--ff-border-soft)] bg-[var(--ff-bg-secondary)]/60 px-3.5 py-3 text-sm leading-relaxed text-[var(--ff-text-secondary)]">
            {task.description}
          </p>
        ) : (
          <p className="text-xs text-[var(--ff-text-muted)] italic">
            No description added.
          </p>
        )}

        {/* Quick Status & Priority Controls */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="detail-status"
              className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
            >
              Status
            </label>
            <select
              id="detail-status"
              value={task.status}
              onChange={(e) => onStatusChange(task.id, e.target.value)}
              className="ff-input px-3 py-2 text-xs"
            >
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="detail-priority"
              className="mb-1.5 block text-xs font-medium text-[var(--ff-text-secondary)]"
            >
              Priority
            </label>
            <select
              id="detail-priority"
              value={task.priority}
              onChange={(e) => onPriorityChange(task.id, e.target.value)}
              className="ff-input px-3 py-2 text-xs"
            >
              {TASK_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Subtasks Section */}
        <div className="space-y-3 border-t border-[var(--ff-border-soft)] pt-4">
          {task.subtasks.length > 0 ? (
            <SubtaskProgress subtasks={task.subtasks} />
          ) : (
            <p className="text-xs font-semibold text-[var(--ff-text-primary)]">
              Subtasks
            </p>
          )}

          {subtaskError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-[var(--ff-danger-border)] bg-[var(--ff-danger-soft)] px-3 py-2 text-xs text-[var(--ff-danger)]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{subtaskError}</span>
            </div>
          )}

          {task.subtasks.length > 0 && (
            <ul className="max-h-48 space-y-1.5 overflow-y-auto pr-0.5">
              {task.subtasks.map((sub) => {
                const isEditing = editingSubtaskId === sub.id
                return (
                  <li
                    key={sub.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[var(--ff-border-soft)] bg-[var(--ff-bg-secondary)]/60 px-3 py-2"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                      <button
                        type="button"
                        disabled={subtaskBusy}
                        onClick={() => handleToggleSubtask(sub)}
                        aria-label={
                          sub.completed
                            ? `Mark subtask "${sub.title}" incomplete`
                            : `Complete subtask "${sub.title}"`
                        }
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                          sub.completed
                            ? 'border-[var(--ff-success)] bg-[var(--ff-success-soft)] text-[var(--ff-success)]'
                            : 'border-[var(--ff-border)] bg-[var(--ff-bg-input)] text-transparent hover:border-[var(--ff-accent-primary)]'
                        }`}
                      >
                        <Check className="h-2.5 w-2.5" />
                      </button>

                      {isEditing ? (
                        <input
                          type="text"
                          autoFocus
                          maxLength={160}
                          value={editingSubtaskTitle}
                          onChange={(e) => setEditingSubtaskTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault()
                              handleSaveSubtaskEdit(sub.id)
                            } else if (e.key === 'Escape') {
                              setEditingSubtaskId(null)
                            }
                          }}
                          className="ff-input px-2 py-1 text-xs"
                        />
                      ) : (
                        <span
                          className={`truncate text-xs ${
                            sub.completed
                              ? 'text-[var(--ff-text-secondary)] line-through'
                              : 'text-[var(--ff-text-primary)]'
                          }`}
                        >
                          {sub.title}
                        </span>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      {isEditing ? (
                        <>
                          <button
                            type="button"
                            disabled={subtaskBusy}
                            onClick={() => handleSaveSubtaskEdit(sub.id)}
                            aria-label="Save subtask"
                            className="rounded p-1 text-[var(--ff-success)] hover:bg-[var(--ff-success-soft)]"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingSubtaskId(null)}
                            aria-label="Cancel rename"
                            className="rounded p-1 text-[var(--ff-text-muted)] hover:text-[var(--ff-text-primary)]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            disabled={subtaskBusy}
                            onClick={() => {
                              setEditingSubtaskId(sub.id)
                              setEditingSubtaskTitle(sub.title)
                            }}
                            aria-label={`Edit subtask "${sub.title}"`}
                            className="rounded p-1 text-[var(--ff-text-muted)] hover:text-[var(--ff-text-primary)]"
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            disabled={subtaskBusy}
                            onClick={() => handleDeleteSubtask(sub.id)}
                            aria-label={`Delete subtask "${sub.title}"`}
                            className="rounded p-1 text-[var(--ff-text-muted)] hover:text-[var(--ff-danger)]"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}

          <form onSubmit={handleAddSubtask} className="flex gap-2">
            <input
              type="text"
              maxLength={160}
              value={newSubtaskTitle}
              onChange={(e) => setNewSubtaskTitle(e.target.value)}
              placeholder="Add a subtask..."
              aria-label="New subtask title"
              className="ff-input flex-1 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={subtaskBusy || !newSubtaskTitle.trim()}
              className="ff-btn-secondary px-3 py-2 text-xs disabled:opacity-50"
            >
              {subtaskBusy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              <span>Add</span>
            </button>
          </form>
        </div>

        {/* Footer actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--ff-border-soft)] pt-4">
          <button
            type="button"
            onClick={() => onDeleteRequest(task)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--ff-danger-border)] bg-[var(--ff-danger-soft)] px-3.5 py-2 text-xs font-semibold text-[var(--ff-danger)] transition hover:brightness-105"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onEdit(task)}
              className="ff-btn-secondary px-4 py-2 text-xs"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="ff-btn-primary px-4 py-2 text-xs"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </Modal>
  )
}
