import { AlertCircle, CheckSquare, Loader2, Plus, RefreshCw } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { EmptyState } from '../../components/common/EmptyState'
import { TaskDetailModal } from '../../components/tasks/TaskDetailModal'
import { TaskFormModal } from '../../components/tasks/TaskFormModal'
import { TaskKanbanView } from '../../components/tasks/TaskKanbanView'
import { TaskListView } from '../../components/tasks/TaskListView'
import { TaskToolbar } from '../../components/tasks/TaskToolbar'
import { useFocusFlow } from '../../context/focusFlowStore'
import { getDueMeta } from '../../utils/dateUtils'

const DEFAULT_FILTERS = {
  status: 'all',
  priority: 'all',
  category: 'all',
  due: 'all',
}

const PRIORITY_RANK = {
  Urgent: 4,
  High: 3,
  Medium: 2,
  Low: 1,
}

export function TasksPage() {
  const {
    tasks,
    tasksLoading,
    tasksError,
    refreshTasks,
    addTask,
    updateTask,
    changeTaskStatus,
    toggleTaskCompletion,
    deleteTask,
    addSubtask,
    updateSubtask,
    deleteSubtask,
    showToast,
  } = useFocusFlow()

  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [sortValue, setSortValue] = useState('createdAt:desc')
  const [viewMode, setViewMode] = useState('list')

  const [formModalState, setFormModalState] = useState({
    isOpen: false,
    mode: 'create',
    task: null,
    defaultStatus: 'To Do',
  })
  const [detailTaskId, setDetailTaskId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [busyTaskId, setBusyTaskId] = useState(null)

  const activeDetailTask = useMemo(
    () => tasks.find((t) => t.id === detailTaskId) || null,
    [tasks, detailTaskId]
  )

  const counts = useMemo(() => {
    let active = 0
    let completed = 0
    let overdue = 0
    for (const task of tasks) {
      if (task.status === 'Completed') {
        completed += 1
      } else {
        active += 1
        if (getDueMeta(task.dueDate, false).key === 'overdue') {
          overdue += 1
        }
      }
    }
    return { active, completed, overdue }
  }, [tasks])

  const filteredAndSortedTasks = useMemo(() => {
    const q = search.trim().toLowerCase()
    const [sortBy, sortOrder] = sortValue.split(':')
    const dir = sortOrder === 'asc' ? 1 : -1

    const matched = tasks.filter((task) => {
      if (filters.status !== 'all' && task.status !== filters.status) {
        return false
      }
      if (filters.priority !== 'all' && task.priority !== filters.priority) {
        return false
      }
      if (filters.category !== 'all' && task.category !== filters.category) {
        return false
      }
      if (filters.due !== 'all') {
        const dueKey = getDueMeta(
          task.dueDate,
          task.status === 'Completed'
        ).key
        if (filters.due === 'overdue' && dueKey !== 'overdue') return false
        if (filters.due === 'today' && dueKey !== 'today') return false
        if (filters.due === 'upcoming' && dueKey !== 'upcoming') return false
        if (filters.due === 'none' && dueKey !== 'none') return false
      }
      if (q) {
        const inTitle = task.title.toLowerCase().includes(q)
        const inDesc = (task.description || '').toLowerCase().includes(q)
        if (!inTitle && !inDesc) return false
      }
      return true
    })

    return [...matched].sort((a, b) => {
      if (sortBy === 'priority') {
        const diff =
          (PRIORITY_RANK[a.priority] || 0) - (PRIORITY_RANK[b.priority] || 0)
        if (diff !== 0) return diff * dir
      } else if (sortBy === 'dueDate') {
        if (!a.dueDate && !b.dueDate) return 0
        if (!a.dueDate) return 1
        if (!b.dueDate) return -1
        return a.dueDate.localeCompare(b.dueDate) * dir
      } else if (sortBy === 'estimatedMinutes') {
        return ((a.estimatedMinutes || 0) - (b.estimatedMinutes || 0)) * dir
      }
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0
      return (timeA - timeB) * dir
    })
  }, [tasks, search, filters, sortValue])

  const hasActiveFilters =
    search.trim() !== '' ||
    Object.values(filters).some((value) => value !== 'all')

  function handleFilterChange(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  function handleClearFilters() {
    setSearch('')
    setFilters(DEFAULT_FILTERS)
  }

  function openCreateModal(defaultStatus = 'To Do') {
    setFormModalState({
      isOpen: true,
      mode: 'create',
      task: null,
      defaultStatus,
    })
  }

  function openEditModal(task) {
    setDetailTaskId(null)
    setFormModalState({
      isOpen: true,
      mode: 'edit',
      task,
      defaultStatus: task.status,
    })
  }

  async function handleFormSubmit(payload) {
    if (formModalState.mode === 'edit' && formModalState.task) {
      await updateTask(formModalState.task.id, payload)
    } else {
      await addTask({ ...payload, addToSchedule: false })
    }
  }

  async function handleToggleComplete(taskId) {
    setBusyTaskId(taskId)
    try {
      await toggleTaskCompletion(taskId)
    } finally {
      setBusyTaskId(null)
    }
  }

  async function handleStatusChange(taskId, nextStatus) {
    setBusyTaskId(taskId)
    try {
      await changeTaskStatus(taskId, nextStatus)
    } finally {
      setBusyTaskId(null)
    }
  }

  async function handlePriorityChange(taskId, nextPriority) {
    setBusyTaskId(taskId)
    try {
      await updateTask(taskId, { priority: nextPriority })
    } catch (err) {
      showToast(err?.message || 'Unable to update priority.', 'info')
    } finally {
      setBusyTaskId(null)
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget || deleting) return
    setDeleting(true)
    try {
      await deleteTask(deleteTarget.id)
      if (detailTaskId === deleteTarget.id) {
        setDetailTaskId(null)
      }
      setDeleteTarget(null)
    } catch (err) {
      showToast(err?.message || 'Unable to delete task.', 'info')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-5">
      {/* Minimal Header with Subtle Inline Summary */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[var(--ff-text-primary)]">
            Tasks
          </h2>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--ff-text-secondary)]">
            <span className="tabular-nums">{counts.active} active</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums text-[var(--ff-success)]">
              {counts.completed} completed
            </span>
            {counts.overdue > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold tabular-nums text-[var(--ff-danger)]">
                  {counts.overdue} overdue
                </span>
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => openCreateModal('To Do')}
          className="ff-btn-primary self-start px-4 py-2.5 text-xs sm:self-center"
        >
          <Plus className="h-4 w-4" />
          <span>New Task</span>
        </button>
      </div>

      {/* Search, Filters, Sorting & View Switch */}
      <TaskToolbar
        search={search}
        onSearchChange={setSearch}
        filters={filters}
        onFilterChange={handleFilterChange}
        sortValue={sortValue}
        onSortChange={setSortValue}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={handleClearFilters}
      />

      {/* Content states */}
      {tasksError ? (
        <div
          role="alert"
          className="ff-card flex flex-col items-center justify-center gap-3 rounded-2xl p-8 text-center"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--ff-danger-border)] bg-[var(--ff-danger-soft)] text-[var(--ff-danger)]">
            <AlertCircle className="h-5 w-5" />
          </div>
          <p className="text-sm font-semibold text-[var(--ff-text-primary)]">
            Could not load tasks
          </p>
          <p className="max-w-sm text-xs text-[var(--ff-text-secondary)]">
            {tasksError}
          </p>
          <button
            type="button"
            onClick={refreshTasks}
            className="ff-btn-secondary mt-1 px-4 py-2 text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Try again
          </button>
        </div>
      ) : tasksLoading && tasks.length === 0 ? (
        <div className="ff-card flex items-center justify-center gap-2.5 rounded-2xl py-16 text-xs text-[var(--ff-text-secondary)]">
          <Loader2 className="h-4 w-4 animate-spin text-[var(--ff-accent-primary)]" />
          <span>Loading your tasks...</span>
        </div>
      ) : filteredAndSortedTasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title={hasActiveFilters ? 'No matching tasks' : 'No tasks yet'}
          description={
            hasActiveFilters
              ? 'Try clearing or adjusting your search and filter selections.'
              : 'Create your first task to start organizing priorities and deadlines.'
          }
          actionLabel={hasActiveFilters ? 'Clear filters' : '+ Create first task'}
          onAction={
            hasActiveFilters
              ? handleClearFilters
              : () => openCreateModal('To Do')
          }
        />
      ) : viewMode === 'list' ? (
        <TaskListView
          tasks={filteredAndSortedTasks}
          onToggleComplete={handleToggleComplete}
          onStatusChange={handleStatusChange}
          onOpenDetail={(task) => setDetailTaskId(task.id)}
          onEditTask={openEditModal}
          onDeleteRequest={(task) => setDeleteTarget(task)}
          busyTaskId={busyTaskId}
        />
      ) : (
        <TaskKanbanView
          tasks={filteredAndSortedTasks}
          onToggleComplete={handleToggleComplete}
          onStatusChange={handleStatusChange}
          onOpenDetail={(task) => setDetailTaskId(task.id)}
          onQuickCreateInStatus={openCreateModal}
          busyTaskId={busyTaskId}
        />
      )}

      {/* Modals */}
      <TaskFormModal
        isOpen={formModalState.isOpen}
        mode={formModalState.mode}
        initialTask={formModalState.task}
        defaultStatus={formModalState.defaultStatus}
        onClose={() =>
          setFormModalState((prev) => ({ ...prev, isOpen: false }))
        }
        onSubmit={handleFormSubmit}
      />

      <TaskDetailModal
        task={activeDetailTask}
        isOpen={Boolean(activeDetailTask)}
        onClose={() => setDetailTaskId(null)}
        onEdit={openEditModal}
        onDeleteRequest={(task) => setDeleteTarget(task)}
        onStatusChange={handleStatusChange}
        onPriorityChange={handlePriorityChange}
        onAddSubtask={addSubtask}
        onUpdateSubtask={updateSubtask}
        onDeleteSubtask={deleteSubtask}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete task?"
        message={
          deleteTarget
            ? `Permanently delete "${deleteTarget.title}" and all of its subtasks? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete task"
        isDestructive
        isBusy={deleting}
      />
    </div>
  )
}
