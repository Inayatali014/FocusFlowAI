export const TASK_CATEGORIES = ['Work', 'Personal', 'Study', 'Health', 'Other']
export const TASK_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent']
export const TASK_STATUSES = ['To Do', 'In Progress', 'Completed']

export const DUE_FILTER_OPTIONS = [
  { value: 'all', label: 'All Deadlines' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'today', label: 'Due Today' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'none', label: 'No Due Date' },
]

export const SORT_OPTIONS = [
  { value: 'createdAt:desc', label: 'Newest First' },
  { value: 'createdAt:asc', label: 'Oldest First' },
  { value: 'dueDate:asc', label: 'Due Date (Soonest)' },
  { value: 'dueDate:desc', label: 'Due Date (Latest)' },
  { value: 'priority:desc', label: 'Priority (Highest)' },
  { value: 'priority:asc', label: 'Priority (Lowest)' },
  { value: 'estimatedMinutes:asc', label: 'Duration (Shortest)' },
  { value: 'estimatedMinutes:desc', label: 'Duration (Longest)' },
]

export const DURATION_PRESETS = [
  { value: 15, label: '15 min' },
  { value: 25, label: '25 min' },
  { value: 30, label: '30 min' },
  { value: 45, label: '45 min' },
  { value: 60, label: '1 hour' },
  { value: 90, label: '1h 30m' },
  { value: 120, label: '2 hours' },
  { value: 180, label: '3 hours' },
]
