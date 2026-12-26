import { useCallback, useEffect, useMemo, useState } from 'react'
import { USER_PROFILE } from '../data/mockDashboardData'
import { dashboardApi, taskApi } from '../services/apiClient'
import { getDueMeta } from '../utils/dateUtils'
import { getNextTaskRecommendation } from '../utils/recommendationEngine'
import { useAuth } from './authStore'
import { FocusFlowContext } from './focusFlowStore'

function enrichTask(task) {
  if (!task) return null
  const completed = Boolean(task.completed || task.status === 'Completed')
  const dueMeta = getDueMeta(task.dueDate, completed)
  return {
    ...task,
    completed,
    status: task.status || (completed ? 'Completed' : 'To Do'),
    dueLabel: dueMeta.label,
    dueKey: dueMeta.key,
    dueBadge: dueMeta.badge,
    deadlineStatus: dueMeta.deadlineStatus,
    subtasks: Array.isArray(task.subtasks) ? task.subtasks : [],
    subtaskStats: task.subtaskStats || {
      total: Array.isArray(task.subtasks) ? task.subtasks.length : 0,
      completed: Array.isArray(task.subtasks)
        ? task.subtasks.filter((s) => s.completed).length
        : 0,
    },
  }
}

export function FocusFlowProvider({ children }) {
  const {
    user: authUser,
    isAuthenticated,
    updateProfile: updateAuthProfile,
    restoreSession,
  } = useAuth()
  const [localUser, setLocalUser] = useState(USER_PROFILE)
  const user = useMemo(
    () =>
      authUser
        ? {
            name: authUser.fullName,
            role: authUser.roleTitle || 'Product Lead',
            email: authUser.email,
            initials: authUser.initials,
            dailyFocusGoalHours: authUser.dailyFocusGoalHours ?? 5,
            peakWindow: authUser.peakWindow || '9:00 AM – 11:30 AM',
          }
        : localUser,
    [authUser, localUser]
  )

  const [tasks, setTasks] = useState([])
  const [tasksLoading, setTasksLoading] = useState(false)
  const [tasksError, setTasksError] = useState('')

  const [dashboardData, setDashboardData] = useState(null)
  const [dashboardLoading, setDashboardLoading] = useState(false)
  const [dashboardError, setDashboardError] = useState('')

  const [aiStatus, setAiStatus] = useState({
    loaded: false,
    available: false,
    provider: null,
    message: '',
  })

  const [readNotificationIds, setReadNotificationIds] = useState(() => new Set())
  const [dismissedAlertIds, setDismissedAlertIds] = useState(() => new Set())
  const [searchQuery, setSearchQuery] = useState('')
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false)
  const [focusModeActive, setFocusModeActive] = useState(true)
  const [skippedRecommendationIds, setSkippedRecommendationIds] = useState([])
  const [toast, setToast] = useState(null)
  const [activeFocusSession, setActiveFocusSession] = useState(null)

  const showToast = useCallback((message, tone = 'info') => {
    setToast({ id: Date.now(), message, tone })
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(timer)
  }, [toast])

  const handleApiAuthError = useCallback(
    (err) => {
      if (err?.status === 401) {
        setTasks([])
        setDashboardData(null)
        restoreSession()
        return true
      }
      return false
    },
    [restoreSession]
  )

  const refreshDashboard = useCallback(async () => {
    if (!isAuthenticated) {
      setDashboardData(null)
      setDashboardError('')
      setDashboardLoading(false)
      return
    }
    setDashboardLoading(true)
    setDashboardError('')
    try {
      const data = await dashboardApi.getOverview()
      setDashboardData(data)
    } catch (err) {
      if (!handleApiAuthError(err)) {
        setDashboardError(err?.message || 'Unable to load dashboard data.')
      }
    } finally {
      setDashboardLoading(false)
    }
  }, [isAuthenticated, handleApiAuthError])

  const refreshTasks = useCallback(async () => {
    if (!isAuthenticated) {
      setTasks([])
      setTasksError('')
      setTasksLoading(false)
      return
    }
    setTasksLoading(true)
    setTasksError('')
    try {
      const data = await taskApi.list({ sortBy: 'createdAt', sortOrder: 'desc' })
      setTasks(Array.isArray(data?.tasks) ? data.tasks.map(enrichTask) : [])
    } catch (err) {
      if (!handleApiAuthError(err)) {
        setTasksError(err?.message || 'Unable to load your tasks.')
      }
    } finally {
      setTasksLoading(false)
    }
  }, [isAuthenticated, handleApiAuthError])

  useEffect(() => {
    if (!isAuthenticated) return undefined

    let active = true

    taskApi
      .list({ sortBy: 'createdAt', sortOrder: 'desc' })
      .then((data) => {
        if (!active) return
        setTasks(Array.isArray(data?.tasks) ? data.tasks.map(enrichTask) : [])
        setTasksError('')
      })
      .catch((err) => {
        if (!active) return
        if (!handleApiAuthError(err)) {
          setTasksError(err?.message || 'Unable to load your tasks.')
        }
      })
      .finally(() => {
        if (active) setTasksLoading(false)
      })

    dashboardApi
      .getOverview()
      .then((data) => {
        if (!active) return
        setDashboardData(data)
        setDashboardError('')
      })
      .catch((err) => {
        if (!active) return
        if (!handleApiAuthError(err)) {
          setDashboardError(err?.message || 'Unable to load dashboard data.')
        }
      })
      .finally(() => {
        if (active) setDashboardLoading(false)
      })

    taskApi
      .getAiStatus()
      .then((status) => {
        if (!active) return
        setAiStatus({
          loaded: true,
          available: Boolean(status?.available),
          provider: status?.provider || null,
          message: status?.message || '',
        })
      })
      .catch(() => {
        if (!active) return
        setAiStatus({
          loaded: true,
          available: false,
          provider: null,
          message: 'AI suggestions are currently unavailable.',
        })
      })

    return () => {
      active = false
    }
  }, [isAuthenticated, handleApiAuthError])

  const isFocusRunning = Boolean(activeFocusSession?.isRunning)

  useEffect(() => {
    if (!isFocusRunning) return undefined
    const interval = setInterval(() => {
      setActiveFocusSession((prev) => {
        if (!prev || !prev.isRunning) return prev
        if (prev.remainingSeconds <= 1) {
          return { ...prev, remainingSeconds: 0, isRunning: false }
        }
        return { ...prev, remainingSeconds: prev.remainingSeconds - 1 }
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [isFocusRunning])

  const visibleTasks = useMemo(
    () => (isAuthenticated ? tasks : []),
    [isAuthenticated, tasks]
  )

  const visibleDashboard = isAuthenticated ? dashboardData : null

  const alerts = useMemo(() => {
    const raw = visibleDashboard?.alerts || []
    return raw.filter((item) => !dismissedAlertIds.has(item.id))
  }, [visibleDashboard, dismissedAlertIds])

  const notifications = useMemo(() => {
    return (visibleDashboard?.alerts || []).map((alert) => ({
      id: alert.id,
      title: alert.title,
      message: alert.description,
      time: 'Live',
      type:
        alert.type === 'danger' || alert.type === 'warning' ? 'warning' : 'ai',
      unread: !readNotificationIds.has(alert.id),
    }))
  }, [visibleDashboard, readNotificationIds])

  const schedule = useMemo(
    () => visibleDashboard?.todaysSchedule || [],
    [visibleDashboard]
  )

  const weeklyData = useMemo(
    () => visibleDashboard?.weeklyActivity || [],
    [visibleDashboard]
  )

  const nextTaskRecommendation = useMemo(
    () => getNextTaskRecommendation(visibleTasks, skippedRecommendationIds),
    [visibleTasks, skippedRecommendationIds]
  )

  const addTask = useCallback(
    async ({
      title,
      description = '',
      priority = 'Medium',
      status = 'To Do',
      dueDate = '',
      estimatedMinutes = 45,
      category = 'Work',
      subtasks = [],
    }) => {
      const trimmed = String(title || '').trim()
      if (!trimmed) {
        throw new Error('Task title is required.')
      }

      try {
        const data = await taskApi.create({
          title: trimmed,
          description,
          category,
          priority,
          status,
          dueDate: dueDate || null,
          estimatedMinutes: Number(estimatedMinutes) || 45,
          subtasks,
        })

        const created = enrichTask(data.task)
        setTasks((prev) => [created, ...prev])
        showToast(`Created "${created.title}"`, 'success')
        refreshDashboard()
        return created
      } catch (err) {
        handleApiAuthError(err)
        throw err
      }
    },
    [showToast, handleApiAuthError, refreshDashboard]
  )

  const updateTask = useCallback(
    async (taskId, updates) => {
      try {
        const data = await taskApi.update(taskId, updates)
        const updated = enrichTask(data.task)
        setTasks((prev) =>
          prev.map((task) => (task.id === taskId ? updated : task))
        )
        showToast(`Updated "${updated.title}"`, 'success')
        refreshDashboard()
        return updated
      } catch (err) {
        handleApiAuthError(err)
        throw err
      }
    },
    [showToast, handleApiAuthError, refreshDashboard]
  )

  const changeTaskStatus = useCallback(
    async (taskId, nextStatus) => {
      try {
        const data = await taskApi.updateStatus(taskId, nextStatus)
        const updated = enrichTask(data.task)
        setTasks((prev) =>
          prev.map((task) => (task.id === taskId ? updated : task))
        )
        showToast(
          updated.status === 'Completed'
            ? `Completed "${updated.title}"`
            : `Moved "${updated.title}" to ${updated.status}`,
          updated.status === 'Completed' ? 'success' : 'info'
        )
        refreshDashboard()
        return updated
      } catch (err) {
        handleApiAuthError(err)
        showToast(err?.message || 'Unable to update task status.', 'info')
        throw err
      }
    },
    [showToast, handleApiAuthError, refreshDashboard]
  )

  const toggleTaskCompletion = useCallback(
    async (taskId) => {
      const target = tasks.find((t) => t.id === taskId)
      if (!target) return null
      const nextStatus = target.completed ? 'To Do' : 'Completed'
      return changeTaskStatus(taskId, nextStatus)
    },
    [tasks, changeTaskStatus]
  )

  const deleteTask = useCallback(
    async (taskId) => {
      const target = tasks.find((t) => t.id === taskId)
      try {
        await taskApi.remove(taskId)
        setTasks((prev) => prev.filter((task) => task.id !== taskId))
        if (activeFocusSession?.taskId === taskId) {
          setActiveFocusSession(null)
        }
        showToast(
          target ? `Deleted "${target.title}"` : 'Task deleted',
          'info'
        )
        refreshDashboard()
      } catch (err) {
        handleApiAuthError(err)
        throw err
      }
    },
    [tasks, activeFocusSession, showToast, handleApiAuthError, refreshDashboard]
  )

  const addSubtask = useCallback(
    async (taskId, title) => {
      try {
        const data = await taskApi.addSubtask(taskId, { title })
        const updated = enrichTask(data.task)
        setTasks((prev) =>
          prev.map((task) => (task.id === taskId ? updated : task))
        )
        return updated
      } catch (err) {
        handleApiAuthError(err)
        throw err
      }
    },
    [handleApiAuthError]
  )

  const updateSubtask = useCallback(
    async (taskId, subtaskId, payload) => {
      try {
        const data = await taskApi.updateSubtask(taskId, subtaskId, payload)
        const updated = enrichTask(data.task)
        setTasks((prev) =>
          prev.map((task) => (task.id === taskId ? updated : task))
        )
        return updated
      } catch (err) {
        handleApiAuthError(err)
        throw err
      }
    },
    [handleApiAuthError]
  )

  const deleteSubtask = useCallback(
    async (taskId, subtaskId) => {
      try {
        const data = await taskApi.deleteSubtask(taskId, subtaskId)
        const updated = enrichTask(data.task)
        setTasks((prev) =>
          prev.map((task) => (task.id === taskId ? updated : task))
        )
        return updated
      } catch (err) {
        handleApiAuthError(err)
        throw err
      }
    },
    [handleApiAuthError]
  )

  const requestAiSuggestions = useCallback(
    async (payload) => {
      try {
        const result = await taskApi.suggestAttributes(payload)
        setAiStatus((prev) => ({
          loaded: true,
          available: Boolean(result?.available),
          provider: result?.provider || prev.provider,
          message: result?.message || prev.message,
        }))
        return result
      } catch (err) {
        handleApiAuthError(err)
        throw err
      }
    },
    [handleApiAuthError]
  )

  const startFocusOnTask = useCallback(
    (task) => {
      if (!task) return
      const durationSeconds = (task.estimatedMinutes || 45) * 60
      setActiveFocusSession({
        taskId: task.id,
        title: task.title,
        priority: task.priority,
        totalSeconds: durationSeconds,
        remainingSeconds: durationSeconds,
        isRunning: true,
      })
      setFocusModeActive(true)
      showToast(`Focus session started: ${task.title}`, 'success')
    },
    [showToast]
  )

  const toggleFocusSessionPause = useCallback(() => {
    setActiveFocusSession((prev) =>
      prev ? { ...prev, isRunning: !prev.isRunning } : null
    )
  }, [])

  const completeActiveFocusSession = useCallback(async () => {
    if (!activeFocusSession) return
    const { taskId, title } = activeFocusSession
    try {
      await changeTaskStatus(taskId, 'Completed')
    } catch {
      // Handled via toast
    }
    setActiveFocusSession(null)
    showToast(`Completed focus sprint for "${title}"`, 'success')
  }, [activeFocusSession, changeTaskStatus, showToast])

  const skipNextTaskRecommendation = useCallback(() => {
    if (!nextTaskRecommendation?.task) return
    const skippedId = nextTaskRecommendation.task.id
    setSkippedRecommendationIds((prev) => [...prev, skippedId])
  }, [nextTaskRecommendation])

  const dismissAlert = useCallback((id) => {
    setDismissedAlertIds((prev) => new Set([...prev, id]))
  }, [])

  const restoreAlerts = useCallback(() => {
    setDismissedAlertIds(new Set())
  }, [])

  const markNotificationRead = useCallback((id) => {
    setReadNotificationIds((prev) => new Set([...prev, id]))
  }, [])

  const markAllNotificationsRead = useCallback(() => {
    setReadNotificationIds(
      new Set((visibleDashboard?.alerts || []).map((a) => a.id))
    )
  }, [visibleDashboard])

  const updateDailyFocusGoal = useCallback(
    async (hours) => {
      if (authUser) {
        try {
          await updateAuthProfile({ dailyFocusGoalHours: hours })
          showToast(`Daily focus goal updated to ${hours}h`, 'info')
        } catch (err) {
          showToast(err?.message || 'Unable to update focus goal', 'info')
        }
        return
      }
      setLocalUser((prev) => ({ ...prev, dailyFocusGoalHours: hours }))
      showToast(`Daily focus goal updated to ${hours}h`, 'info')
    },
    [authUser, updateAuthProfile, showToast]
  )

  const value = {
    user,
    tasks: visibleTasks,
    tasksLoading: isAuthenticated ? tasksLoading : false,
    tasksError: isAuthenticated ? tasksError : '',
    refreshTasks,
    dashboardData: visibleDashboard,
    dashboardLoading: isAuthenticated ? dashboardLoading : false,
    dashboardError: isAuthenticated ? dashboardError : '',
    refreshDashboard,
    aiStatus: isAuthenticated
      ? aiStatus
      : { loaded: false, available: false, provider: null, message: '' },
    requestAiSuggestions,
    schedule,
    weeklyData,
    alerts,
    dismissAlert,
    restoreAlerts,
    notifications,
    searchQuery,
    setSearchQuery,
    isQuickAddOpen,
    setIsQuickAddOpen,
    focusModeActive,
    toggleFocusMode: () => setFocusModeActive((v) => !v),
    activeFocusSession,
    startFocusOnTask,
    toggleFocusSessionPause,
    completeActiveFocusSession,
    cancelFocusSession: () => setActiveFocusSession(null),
    nextTaskRecommendation,
    skipNextTaskRecommendation,
    addTask,
    updateTask,
    changeTaskStatus,
    deleteTask,
    toggleTaskCompletion,
    addSubtask,
    updateSubtask,
    deleteSubtask,
    markNotificationRead,
    markAllNotificationsRead,
    updateDailyFocusGoal,
    toast,
    showToast,
  }

  return (
    <FocusFlowContext.Provider value={value}>
      {children}
    </FocusFlowContext.Provider>
  )
}
