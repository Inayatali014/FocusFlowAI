import { Check, CheckCircle2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useFocusFlow } from '../../context/focusFlowStore'
import { formatDuration } from '../../utils/dateUtils'
import { EmptyState } from '../common/EmptyState'
import { PriorityBadge } from '../common/PriorityBadge'
import { StatusBadge } from '../common/StatusBadge'
import { Card } from '../ui/Card'

export function UpcomingDeadlines() {
  const { tasks, searchQuery, toggleTaskCompletion, setIsQuickAddOpen } =
    useFocusFlow()
  const [filter, setFilter] = useState('pending')

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return tasks.filter((task) => {
      if (filter === 'pending' && task.completed) return false
      if (filter === 'completed' && !task.completed) return false
      if (!q) return true
      return (
        task.title.toLowerCase().includes(q) ||
        task.category.toLowerCase().includes(q) ||
        task.priority.toLowerCase().includes(q)
      )
    })
  }, [tasks, searchQuery, filter])

  const displayedTasks = filteredTasks.slice(0, 5)

  return (
    <Card className="flex h-full flex-col p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <h3 className="text-base font-semibold text-[#F5F6FC]">
            Upcoming Deadlines
          </h3>
          <div
            className="inline-flex rounded-lg border border-[#303750] bg-[#101322] p-0.5 text-[11px]"
            role="group"
            aria-label="Filter deadlines"
          >
            {[
              { id: 'pending', label: 'Pending' },
              { id: 'all', label: 'All' },
              { id: 'completed', label: 'Done' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-md px-2 py-0.5 font-medium transition ${
                  filter === tab.id
                    ? 'bg-[#1D233A] text-[#F5F6FC]'
                    : 'text-[#9BA4BE] hover:text-[#F5F6FC]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <Link
          to="/tasks"
          className="text-xs font-medium text-[#37B9E9] transition hover:text-[#66CCF2]"
        >
          View all tasks
        </Link>
      </div>

      {displayedTasks.length === 0 ? (
        <div className="flex flex-1 items-center justify-center">
          <EmptyState
            icon={CheckCircle2}
            title={
              searchQuery
                ? 'No matching deadlines'
                : filter === 'pending'
                  ? 'No pending deadlines'
                  : 'No tasks in this view'
            }
            description={
              searchQuery
                ? `No tasks match "${searchQuery}".`
                : 'Add a new task or switch filter tabs to view completed items.'
            }
            actionLabel={!searchQuery ? '+ Quick add task' : undefined}
            onAction={!searchQuery ? () => setIsQuickAddOpen(true) : undefined}
          />
        </div>
      ) : (
        <div className="space-y-2.5">
          {displayedTasks.map((task) => (
            <div
              key={task.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-[#303750]/80 bg-[#191E32]/70 p-3.5 transition hover:border-[#795BFF]/40"
            >
              <div className="flex min-w-0 items-start gap-3">
                <button
                  type="button"
                  onClick={() => toggleTaskCompletion(task.id)}
                  aria-label={`Mark "${task.title}" as ${
                    task.completed ? 'incomplete' : 'complete'
                  }`}
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                    task.completed
                      ? 'border-[#27C990] bg-[#27C990]/20 text-[#27C990]'
                      : 'border-[#303750] bg-[#101322] text-transparent hover:border-[#795BFF]'
                  }`}
                >
                  <Check className="h-3 w-3" />
                </button>

                <div className="min-w-0">
                  <p
                    className={`truncate text-sm font-semibold ${
                      task.completed
                        ? 'text-[#9BA4BE] line-through'
                        : 'text-[#F5F6FC]'
                    }`}
                  >
                    {task.title}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#9BA4BE]">
                    <span>Due {task.dueLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>Est. {formatDuration(task.estimatedMinutes)}</span>
                    <PriorityBadge priority={task.priority} />
                  </div>
                </div>
              </div>

              <StatusBadge
                status={task.completed ? 'Completed' : task.deadlineStatus}
              />
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
