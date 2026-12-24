import { KanbanSquare, List, Search, X } from 'lucide-react'
import {
  DUE_FILTER_OPTIONS,
  SORT_OPTIONS,
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from '../../data/taskConfig'

export function TaskToolbar({
  search,
  onSearchChange,
  filters,
  onFilterChange,
  sortValue,
  onSortChange,
  viewMode,
  onViewModeChange,
  hasActiveFilters,
  onClearFilters,
}) {
  return (
    <div className="ff-card space-y-3 rounded-2xl p-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        {/* Search */}
        <div className="relative flex-1 md:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ff-text-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by title or description..."
            aria-label="Search tasks"
            className="ff-input py-2 pr-9 pl-10 text-xs"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear task search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-[var(--ff-text-muted)] hover:text-[var(--ff-text-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* View Toggle */}
        <div className="flex items-center justify-between gap-2 md:justify-end">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="ff-btn-ghost px-2.5 py-1.5 text-xs"
            >
              Clear filters
            </button>
          )}

          <div
            role="group"
            aria-label="Task view mode"
            className="inline-flex rounded-xl border border-[var(--ff-border)] bg-[var(--ff-bg-input)] p-0.5"
          >
            <button
              type="button"
              onClick={() => onViewModeChange('list')}
              aria-pressed={viewMode === 'list'}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'list'
                  ? 'bg-[var(--ff-bg-card)] text-[var(--ff-text-primary)] shadow-sm'
                  : 'text-[var(--ff-text-secondary)] hover:text-[var(--ff-text-primary)]'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>List</span>
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('kanban')}
              aria-pressed={viewMode === 'kanban'}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'kanban'
                  ? 'bg-[var(--ff-bg-card)] text-[var(--ff-text-primary)] shadow-sm'
                  : 'text-[var(--ff-text-secondary)] hover:text-[var(--ff-text-primary)]'
              }`}
            >
              <KanbanSquare className="h-3.5 w-3.5" />
              <span>Kanban</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter & Sort Row */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
        <select
          aria-label="Filter by status"
          value={filters.status}
          onChange={(e) => onFilterChange('status', e.target.value)}
          className="ff-input px-3 py-2 text-xs"
        >
          <option value="all">All Statuses</option>
          {TASK_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by priority"
          value={filters.priority}
          onChange={(e) => onFilterChange('priority', e.target.value)}
          className="ff-input px-3 py-2 text-xs"
        >
          <option value="all">All Priorities</option>
          {TASK_PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {priority}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by category"
          value={filters.category}
          onChange={(e) => onFilterChange('category', e.target.value)}
          className="ff-input px-3 py-2 text-xs"
        >
          <option value="all">All Categories</option>
          {TASK_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by due date"
          value={filters.due}
          onChange={(e) => onFilterChange('due', e.target.value)}
          className="ff-input px-3 py-2 text-xs"
        >
          {DUE_FILTER_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Sort tasks"
          value={sortValue}
          onChange={(e) => onSortChange(e.target.value)}
          className="ff-input col-span-2 px-3 py-2 text-xs sm:col-span-1"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              Sort: {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
