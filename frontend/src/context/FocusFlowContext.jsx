import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  INITIAL_AI_RECOMMENDATIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SCHEDULE,
  INITIAL_WEEKLY_ACTIVITY,
  USER_PROFILE,
} from '../data/mockDashboardData'
import { taskApi } from '../services/apiClient'
import { getDueMeta } from '../utils/dateUtils'
import { getNextTaskRecommendation } from '../utils/recommendationEngine'
import { computeDashboardMetrics } from '../utils/taskMetrics'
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
  const [aiStatus, setAiStatus] = useState({
    loaded: false,
    available: false,
    provider: null,
    message: '',
  })

  const [schedule, setSchedule] = useState(INITIAL_SCHEDULE)
  const [weeklyData, setWeeklyData] = useState(INITIAL_WEEKLY_ACTIVITY)
  const [recommendations, setRecommendations] = useState(
    INITIAL_AI_RECOMMENDATIONS
  )
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS)
  const [searchQuery, setSearchQuery] = useState('')
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false)
  const [focusModeActive, setFocusModeActive] = useState(true)
  const [skippedRecommendationIds, setSkippedRecommendationIds] = useState([])
  const [extraFocusMinutes, setExtraFocusMinutes] = useState(0)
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
        restoreSession()
        return true
      }
      return false
    },
    [restoreSession]
  )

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
      const loaded = Array.isArray(data?.tasks) ? data.tasks.map(enrichTask) : []
      setTasks(loaded)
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

  const metrics = useMemo(
    () =>
      computeDashboardMetrics(
        visibleTasks,
        schedule,
        user.dailyFocusGoalHours,
        extraFocusMinutes
      ),
    [visibleTasks, schedule, user.dailyFocusGoalHours, extraFocusMinutes]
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
      addToSchedule = false,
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

        if (addToSchedule) {
          const duration = created.estimatedMinutes || 45
          const startHour = 16
          const startMin = 30
          const totalEnd = startHour * 60 + startMin + duration
          const endHour = Math.floor(totalEnd / 60) % 24
          const endMin = totalEnd % 60
          const endTime = `${String(endHour).padStart(2, '0')}:${String(endMin).padStart(2, '0')}`

          setSchedule((prev) => [
            ...prev,
            {
              id: `sched-${Date.now()}`,
              taskId: created.id,
              startTime: '16:30',
              endTime,
              durationLabel: `${duration}m`,
              title: created.title,
              subtitle: 'Quick Added · Focus Block',
              priority: created.priority,
              status: 'AI Block',
              progress: 0,
            },
          ])
        }

        setWeeklyData((prev) =>
          prev.map((day) =>
            day.isToday ? { ...day, tasksPlanned: day.tasksPlanned + 1 } : day
          )
        )

        setNotifications((prev) => [
          {
            id: `notif-${Date.now()}`,
            title: 'Task created',
            message: `"${created.title}" (${created.priority}) saved to your tasks.`,
            time: 'Just now',
            type: 'ai',
            unread: true,
          },
          ...prev,
        ])

        showToast(`Created "${created.title}"`, 'success')
        return created
      } catch (err) {
        handleApiAuthError(err)
        throw err
      }
    },
    [showToast, handleApiAuthError]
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
        return updated
      } catch (err) {
        handleApiAuthError(err)
        throw err
      }
    },
    [showToast, handleApiAuthError]
  )

  const changeTaskStatus = useCallback(
    async (taskId, nextStatus) => {
      try {
        const data = await taskApi.updateStatus(taskId, nextStatus)
        const updated = enrichTask(data.task)
        setTasks((prev) =>
          prev.map((task) => (task.id === taskId ? updated : task))
        )

        setSchedule((prev) =>
          prev.map((block) =>
            block.taskId === taskId
              ? {
                  ...block,
                  status:
                    updated.status === 'Completed'
                      ? 'Completed'
                      : updated.status === 'In Progress'
                        ? 'Active'
                        : 'Upcoming',
                  progress:
                    updated.status === 'Completed'
                      ? 100
                      : updated.status === 'In Progress'
                        ? Math.max(block.progress, 40)
                        : 0,
                }
              : block
          )
        )

        showToast(
          updated.status === 'Completed'
            ? `Completed "${updated.title}"`
            : `Moved "${updated.title}" to ${updated.status}`,
          updated.status === 'Completed' ? 'success' : 'info'
        )
        return updated
      } catch (err) {
        handleApiAuthError(err)
        showToast(err?.message || 'Unable to update task status.', 'info')
        throw err
      }
    },
    [showToast, handleApiAuthError]
  )

  const toggleTaskCompletion = useCallback(
    async (taskId) => {
      const target = tasks.find((t) => t.id === taskId)
      if (!target) return null
      const nextStatus = target.completed ? 'To Do' : 'Completed'
      const updated = await changeTaskStatus(taskId, nextStatus)
      setWeeklyData((prev) =>
        prev.map((day) =>
          day.isToday
            ? {
                ...day,
                tasksCompleted: Math.max(
                  0,
                  day.tasksCompleted + (nextStatus === 'Completed' ? 1 : -1)
                ),
              }
            : day
        )
      )
      return updated
    },
    [tasks, changeTaskStatus]
  )

  const deleteTask = useCallback(
    async (taskId) => {
      const target = tasks.find((t) => t.id === taskId)
      try {
        await taskApi.remove(taskId)
        setTasks((prev) => prev.filter((task) => task.id !== taskId))
        setSchedule((prev) => prev.filter((block) => block.taskId !== taskId))
        if (activeFocusSession?.taskId === taskId) {
          setActiveFocusSession(null)
        }
        showToast(
          target ? `Deleted "${target.title}"` : 'Task deleted',
          'info'
        )
      } catch (err) {
        handleApiAuthError(err)
        throw err
      }
    },
    [tasks, activeFocusSession, showToast, handleApiAuthError]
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

  const toggleScheduleBlock = useCallback(
    (blockId) => {
      let linkedTaskId = null
      let becomingCompleted = false
      let blockTitle = ''

      setSchedule((prev) =>
        prev.map((block) => {
          if (block.id !== blockId) return block
          linkedTaskId = block.taskId
          blockTitle = block.title
          becomingCompleted = block.status !== 'Completed'
          return {
            ...block,
            status: becomingCompleted ? 'Completed' : 'Active',
            progress: becomingCompleted ? 100 : 50,
          }
        })
      )

      if (linkedTaskId) {
        changeTaskStatus(
          linkedTaskId,
          becomingCompleted ? 'Completed' : 'In Progress'
        ).catch(() => {})
      } else if (blockTitle) {
        showToast(
          becomingCompleted
            ? `Finished block "${blockTitle}"`
            : `Resumed "${blockTitle}"`,
          becomingCompleted ? 'success' : 'info'
        )
      }
    },
    [changeTaskStatus, showToast]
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

      setSchedule((prev) => {
        const hasBlock = prev.some((item) => item.taskId === task.id)
        if (hasBlock) {
          return prev.map((item) =>
            item.taskId === task.id
              ? { ...item, status: 'Active', progress: Math.max(item.progress, 20) }
              : item.status === 'Active'
                ? { ...item, status: 'Upcoming' }
                : item
          )
        }
        return [
          {
            id: `sched-active-${Date.now()}`,
            taskId: task.id,
            startTime: 'Now',
            endTime: `+${task.estimatedMinutes}m`,
            durationLabel: `${task.estimatedMinutes}m`,
            title: task.title,
            subtitle: 'Active Focus Session',
            priority: task.priority,
            status: 'Active',
            progress: 15,
          },
          ...prev.map((item) =>
            item.status === 'Active' ? { ...item, status: 'Upcoming' } : item
          ),
        ]
      })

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
    setExtraFocusMinutes((prev) => prev + 25)
    try {
      await changeTaskStatus(taskId, 'Completed')
    } catch {
      // Error already surfaced via toast
    }
    setActiveFocusSession(null)
    showToast(`Completed focus sprint for "${title}" (+25m logged)`, 'success')
  }, [activeFocusSession, changeTaskStatus, showToast])

  const skipNextTaskRecommendation = useCallback(() => {
    if (!nextTaskRecommendation?.task) return
    const skippedId = nextTaskRecommendation.task.id
    setSkippedRecommendationIds((prev) => [...prev, skippedId])
  }, [nextTaskRecommendation])

  const applyRecommendation = useCallback(
    (recId) => {
      const target = recommendations.find((r) => r.id === recId)
      if (!target || target.applied) return

      setRecommendations((prev) =>
        prev.map((rec) => (rec.id === recId ? { ...rec, applied: true } : rec))
      )

      if (target.suggestedBlock) {
        setSchedule((prev) => [
          {
            id: `sched-rec-${Date.now()}`,
            taskId: null,
            ...target.suggestedBlock,
          },
          ...prev,
        ])
      }

      setExtraFocusMinutes((prev) => prev + 15)
      showToast(`Applied AI recommendation: ${target.impactLabel}`, 'success')
    },
    [recommendations, showToast]
  )

  const dismissRecommendation = useCallback((recId) => {
    setRecommendations((prev) =>
      prev.map((rec) => (rec.id === recId ? { ...rec, dismissed: true } : rec))
    )
  }, [])

  const restoreRecommendations = useCallback(() => {
    setRecommendations((prev) =>
      prev.map((rec) => ({ ...rec, dismissed: false }))
    )
  }, [])

  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    )
  }, [])

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
  }, [])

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
    aiStatus: isAuthenticated
      ? aiStatus
      : { loaded: false, available: false, provider: null, message: '' },
    requestAiSuggestions,
    schedule,
    weeklyData,
    recommendations,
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
    metrics,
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
    toggleScheduleBlock,
    applyRecommendation,
    dismissRecommendation,
    restoreRecommendations,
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
