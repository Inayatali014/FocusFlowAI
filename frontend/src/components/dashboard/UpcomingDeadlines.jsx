import { Check, CheckCircle2, Loader2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useFocusFlow } from '../../context/focusFlowStore'
import { formatDuration, getDueMeta } from '../../utils/dateUtils'
import { EmptyState } from '../common/EmptyState'
import { PriorityBadge } from '../common/PriorityBadge'
import { StatusBadge } from '../common/StatusBadge'
import { Card } from '../ui/Card'

export function UpcomingDeadlines() {
  const {
    dashboardData,
    dashboardLoading,
    searchQuery,
    toggleTaskCompletion,
    setIsQuickAddOpen,
  } = useFocusFlow()
  const [tab, setTab] = useState('upcoming')

  const displayedTasks = useMemo(() => {
    const source =
      tab === 'recent'
        ? dashboardData?.recentlyCompleted || []
        : dashboardData?.upcomingDeadlines || []
    const q = searchQuery.trim().toLowerCase()
    const filtered = q
      ? source.filter(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            (t.category || '').toLowerCase().includes(q) ||
            (t.priority || '').toLowerCase().includes(q)
        )
      : source
    return filtered.slice(0, 5)
  }, [dashboardData, tab, searchQuery])

  return (
    <Card className="flex h-full flex-col p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="text-base font-semibold text-[var(--ff-text-primary)]">
            {tab === 'recent' ? 'Recently Completed' : 'Upcoming Deadlines'}
          </h3>
          <div
            className="inline-flex rounded-lg border border-[var(--ff-border)] bg-[var(--ff-bg-input)] p-0.5 text-[11px]"
            role="group"
            aria-label="Filter task list"
          >
            <button
              type="button"
              onClick={() => setTab('upcoming')}
              className={`rounded-md px-2 py-0.5 font-semibold transition ${
                tab === 'upcoming'
                  ? 'bg-[var(--ff-bg-card)] text-[var(--ff-text-primary)] shadow-sm'
                  : 'text-[var(--ff-text-secondary)] hover:text-[var(--ff-text-primary)]'
              }`}
            >
              Active
            </button>
            <button
              type="button"
              onClick={() => setTab('recent')}
              className={`rounded-md px-2 py-0.5 font-semibold transition ${
                tab === 'recent'
                  ? 'bg-[var(--ff-bg-card)] text-[var(--ff-text-primary)] shadow-sm'
                  : 'text-[var(--ff-text-secondary)] hover:text-[var(--ff-text-primary)]'
              }`}
            >
              Completed
            </button>
          </div>
        </div>

        <Link
          to="/tasks"
          className="text-xs font-semibold text-[var(--ff-accent-secondary-text)] transition hover:underline"
        >
          View all tasks
        </Link>
      </div>

      {dashboardLoading && !dashboardData ? (
        <div className="flex flex-1 items-center justify-center gap-2 py-10 text-xs text-[var(--ff-text-secondary)]">
          <Loader2 className="h-4 w-4 animate-spin text-[var(--ff-accent-primary)]" />
          <span>Loading tasks...</span>
        </div>
      ) : displayedTasks.length === 0 ? (
        <div className="flex flex-1 items-center justify-center">
          <EmptyState
            icon={CheckCircle2}
            title={
              searchQuery
                ? 'No matching tasks'
                : tab === 'recent'
                  ? 'No completed tasks yet'
                  : 'No active tasks yet'
            }
            description={
              searchQuery
                ? `No tasks match "${searchQuery}".`
                : tab === 'recent'
                  ? 'Completed tasks will appear here automatically.'
                  : 'Create your first task to start tracking deadlines.'
            }
            actionLabel={!searchQuery && tab === 'upcoming' ? '+ Quick add task' : undefined}
            onAction={
              !searchQuery && tab === 'upcoming'
                ? () => setIsQuickAddOpen(true)
                : undefined
            }
          />
        </div>
      ) : (
        <div className="space-y-2.5">
          {displayedTasks.map((task) => {
            const isCompleted = task.completed || task.status === 'Completed'
            const dueMeta = getDueMeta(task.dueDate, isCompleted)
            return (
              <div
                key={task.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-[var(--ff-border-soft)] bg-[var(--ff-bg-secondary)]/70 p-3.5 transition hover:border-[var(--ff-accent-primary-border)]"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <button
                    type="button"
                    onClick={() => toggleTaskCompletion(task.id)}
                    aria-label={`Mark "${task.title}" as ${
                      isCompleted ? 'incomplete' : 'complete'
                    }`}
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                      isCompleted
                        ? 'border-[var(--ff-success)] bg-[var(--ff-success-soft)] text-[var(--ff-success)]'
                        : 'border-[var(--ff-border)] bg-[var(--ff-bg-card)] text-transparent hover:border-[var(--ff-accent-primary)]'
                    }`}
                  >
                    <Check className="h-3 w-3" />
                  </button>

                  <div className="min-w-0">
                    <p
                      className={`truncate text-sm font-semibold ${
                        isCompleted
                          ? 'text-[var(--ff-text-secondary)] line-through'
                          : 'text-[var(--ff-text-primary)]'
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[var(--ff-text-secondary)]">
                      <span>{dueMeta.label}</span>
                      <span aria-hidden="true">·</span>
                      <span>Est. {formatDuration(task.estimatedMinutes)}</span>
                      <PriorityBadge priority={task.priority} />
                    </div>
                  </div>
                </div>

                <StatusBadge status={dueMeta.badge} />
              </div>
            )
          })}
        </div>
      )}
    </Card>
  )
}
