const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export class ApiError extends Error {
  constructor(message, status = 500, data = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

async function apiRequest(endpoint, options = {}) {
  const { body, headers = {}, ...rest } = options
  const url = `${API_BASE_URL}${endpoint}`

  let response
  try {
    response = await fetch(url, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      ...rest,
    })
  } catch {
    throw new ApiError(
      'Unable to reach the FocusFlow server. Please check that the backend is running.',
      0
    )
  }

  let data = null
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    data = await response.json().catch(() => null)
  }

  if (!response.ok) {
    throw new ApiError(
      data?.message || `Request failed with status ${response.status}`,
      response.status,
      data
    )
  }

  return data
}

function buildQueryString(params = {}) {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'all') {
      search.set(key, String(value))
    }
  })
  const str = search.toString()
  return str ? `?${str}` : ''
}

export const authApi = {
  register(payload) {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: payload,
    })
  },
  login(payload) {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: payload,
    })
  },
  logout() {
    return apiRequest('/auth/logout', {
      method: 'POST',
    })
  },
  getMe() {
    return apiRequest('/auth/me', {
      method: 'GET',
    })
  },
}

export const userApi = {
  getProfile() {
    return apiRequest('/users/profile', {
      method: 'GET',
    })
  },
  updateProfile(payload) {
    return apiRequest('/users/profile', {
      method: 'PATCH',
      body: payload,
    })
  },
}

export const taskApi = {
  list(params = {}) {
    return apiRequest(`/tasks${buildQueryString(params)}`, {
      method: 'GET',
    })
  },
  getSummary() {
    return apiRequest('/tasks/summary', {
      method: 'GET',
    })
  },
  getById(taskId) {
    return apiRequest(`/tasks/${encodeURIComponent(taskId)}`, {
      method: 'GET',
    })
  },
  create(payload) {
    return apiRequest('/tasks', {
      method: 'POST',
      body: payload,
    })
  },
  update(taskId, payload) {
    return apiRequest(`/tasks/${encodeURIComponent(taskId)}`, {
      method: 'PATCH',
      body: payload,
    })
  },
  updateStatus(taskId, status) {
    return apiRequest(`/tasks/${encodeURIComponent(taskId)}/status`, {
      method: 'PATCH',
      body: { status },
    })
  },
  remove(taskId) {
    return apiRequest(`/tasks/${encodeURIComponent(taskId)}`, {
      method: 'DELETE',
    })
  },
  addSubtask(taskId, payload) {
    return apiRequest(`/tasks/${encodeURIComponent(taskId)}/subtasks`, {
      method: 'POST',
      body: payload,
    })
  },
  updateSubtask(taskId, subtaskId, payload) {
    return apiRequest(
      `/tasks/${encodeURIComponent(taskId)}/subtasks/${encodeURIComponent(subtaskId)}`,
      {
        method: 'PATCH',
        body: payload,
      }
    )
  },
  deleteSubtask(taskId, subtaskId) {
    return apiRequest(
      `/tasks/${encodeURIComponent(taskId)}/subtasks/${encodeURIComponent(subtaskId)}`,
      {
        method: 'DELETE',
      }
    )
  },
  getAiStatus() {
    return apiRequest('/tasks/ai/status', {
      method: 'GET',
    })
  },
  suggestAttributes(payload) {
    return apiRequest('/tasks/ai/suggest', {
      method: 'POST',
      body: payload,
    })
  },
}

export const plannerApi = {
  getPreferences() {
    return apiRequest('/planner/preferences', { method: 'GET' })
  },
  updatePreferences(payload) {
    return apiRequest('/planner/preferences', {
      method: 'PATCH',
      body: payload,
    })
  },
  getDay(date) {
    return apiRequest(`/planner/day${buildQueryString({ date })}`, {
      method: 'GET',
    })
  },
  getWeek(date) {
    return apiRequest(`/planner/week${buildQueryString({ date })}`, {
      method: 'GET',
    })
  },
  getConflicts(params = {}) {
    return apiRequest(`/planner/conflicts${buildQueryString(params)}`, {
      method: 'GET',
    })
  },
  scheduleTask(payload) {
    return apiRequest('/planner/scheduled-tasks', {
      method: 'POST',
      body: payload,
    })
  },
  updateScheduledTask(blockId, payload) {
    return apiRequest(
      `/planner/scheduled-tasks/${encodeURIComponent(blockId)}`,
      {
        method: 'PATCH',
        body: payload,
      }
    )
  },
  removeScheduledTask(blockId) {
    return apiRequest(
      `/planner/scheduled-tasks/${encodeURIComponent(blockId)}`,
      {
        method: 'DELETE',
      }
    )
  },
  createTimeBlock(payload) {
    return apiRequest('/planner/time-blocks', {
      method: 'POST',
      body: payload,
    })
  },
  updateTimeBlock(blockId, payload) {
    return apiRequest(`/planner/time-blocks/${encodeURIComponent(blockId)}`, {
      method: 'PATCH',
      body: payload,
    })
  },
  deleteTimeBlock(blockId) {
    return apiRequest(`/planner/time-blocks/${encodeURIComponent(blockId)}`, {
      method: 'DELETE',
    })
  },
  getAiStatus() {
    return apiRequest('/planner/ai/status', { method: 'GET' })
  },
  generateDailyPlan(payload) {
    return apiRequest('/planner/ai/daily-plan', {
      method: 'POST',
      body: payload,
    })
  },
  generateWeeklyPlan(payload) {
    return apiRequest('/planner/ai/weekly-plan', {
      method: 'POST',
      body: payload,
    })
  },
  suggestTaskSlot(payload) {
    return apiRequest('/planner/ai/suggest-slot', {
      method: 'POST',
      body: payload,
    })
  },
  reschedule(payload) {
    return apiRequest('/planner/ai/reschedule', {
      method: 'POST',
      body: payload,
    })
  },
  resolveConflicts(payload) {
    return apiRequest('/planner/ai/resolve-conflicts', {
      method: 'POST',
      body: payload,
    })
  },
  assistant(payload) {
    return apiRequest('/planner/ai/assistant', {
      method: 'POST',
      body: payload,
    })
  },
  applyProposal(actions) {
    return apiRequest('/planner/proposals/apply', {
      method: 'POST',
      body: { actions },
    })
  },
}

export const insightsApi = {
  getOverview(params = {}) {
    return apiRequest(`/insights${buildQueryString(params)}`, {
      method: 'GET',
    })
  },
  getAiStatus() {
    return apiRequest('/insights/ai/status', { method: 'GET' })
  },
  generateAiInsights(payload = {}) {
    return apiRequest('/insights/ai/generate', {
      method: 'POST',
      body: payload,
    })
  },
}

export const workloadApi = {
  getOverview(params = {}) {
    return apiRequest(`/workload${buildQueryString(params)}`, {
      method: 'GET',
    })
  },
  getAiStatus() {
    return apiRequest('/workload/ai/status', { method: 'GET' })
  },
  generateAiInsights(payload = {}) {
    return apiRequest('/workload/ai/insights', {
      method: 'POST',
      body: payload,
    })
  },
}

export const dashboardApi = {
  getOverview() {
    return apiRequest('/dashboard', { method: 'GET' })
  },
}

export const coachApi = {
  getOverview() {
    return apiRequest('/coach/overview', { method: 'GET' })
  },
  updateGoals(payload) {
    return apiRequest('/coach/goals', {
      method: 'PATCH',
      body: payload,
    })
  },
  listConversations() {
    return apiRequest('/coach/conversations', { method: 'GET' })
  },
  createConversation(title) {
    return apiRequest('/coach/conversations', {
      method: 'POST',
      body: title ? { title } : {},
    })
  },
  getConversation(conversationId) {
    return apiRequest(
      `/coach/conversations/${encodeURIComponent(conversationId)}`,
      { method: 'GET' }
    )
  },
  deleteConversation(conversationId) {
    return apiRequest(
      `/coach/conversations/${encodeURIComponent(conversationId)}`,
      { method: 'DELETE' }
    )
  },
  sendMessage(payload) {
    return apiRequest('/coach/chat', {
      method: 'POST',
      body: payload,
    })
  },
  evaluateWhatIf(payload) {
    return apiRequest('/coach/what-if', {
      method: 'POST',
      body: payload,
    })
  },
  applyAction(payload) {
    return apiRequest('/coach/actions/apply', {
      method: 'POST',
      body: payload,
    })
  },
}
