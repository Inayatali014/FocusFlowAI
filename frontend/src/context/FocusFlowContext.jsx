import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  INITIAL_AI_RECOMMENDATIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SCHEDULE,
  INITIAL_TASKS,
  INITIAL_WEEKLY_ACTIVITY,
  USER_PROFILE,
} from '../data/mockDashboardData'
import { deriveDeadlineStatus, formatDueLabelFromInput } from '../utils/dateUtils'
import { getNextTaskRecommendation } from '../utils/recommendationEngine'
import { computeDashboardMetrics } from '../utils/taskMetrics'
import { useAuth } from './authStore'
import { FocusFlowContext } from './focusFlowStore'

export function FocusFlowProvider({ children }) {
  const { user: authUser, updateProfile: updateAuthProfile } = useAuth()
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
  const [tasks, setTasks] = useState(INITIAL_TASKS)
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

  // Live focus timer state for "What Should I Do Now?" -> Start task
  const [activeFocusSession, setActiveFocusSession] = useState(null)

  const showToast = useCallback((message, tone = 'info') => {
    setToast({ id: Date.now(), message, tone })
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(timer)
  }, [toast])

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

  const metrics = useMemo(
    () =>
      computeDashboardMetrics(
        tasks,
        schedule,
        user.dailyFocusGoalHours,
        extraFocusMinutes
      ),
    [tasks, schedule, user.dailyFocusGoalHours, extraFocusMinutes]
  )

  const nextTaskRecommendation = useMemo(
    () => getNextTaskRecommendation(tasks, skippedRecommendationIds),
    [tasks, skippedRecommendationIds]
  )

  const addTask = useCallback(
    ({
      title,
      priority = 'Medium',
      dueDate = '2026-12-16',
      estimatedMinutes = 45,
      category = 'Focus',
      addToSchedule = true,
    }) => {
      const trimmed = title.trim()
      if (!trimmed) return

      const newTaskId = `task-${Date.now()}`
      const deadlineStatus = deriveDeadlineStatus(dueDate, false)
      const dueLabel = formatDueLabelFromInput(dueDate)

      const newTask = {
        id: newTaskId,
        title: trimmed,
        priority,
        dueDate,
        dueLabel,
        estimatedMinutes: Number(estimatedMinutes) || 45,
        deadlineStatus,
        category,
        completed: false,
        deepWork: Number(estimatedMinutes) >= 45,
      }

      setTasks((prev) => [newTask, ...prev])

      if (addToSchedule) {
        const startHour = 16
        const startMin = 30
        const duration = Number(estimatedMinutes) || 45
        const totalEnd = startHour * 60 + startMin + duration
        const endHour = Math.floor(totalEnd / 60) % 24
        const endMin = totalEnd % 60
        const endTime = `${String(endHour).padStart(2, '0')}:${String(endMin).padStart(2, '0')}`

        setSchedule((prev) => [
          ...prev,
          {
            id: `sched-${Date.now()}`,
            taskId: newTaskId,
            startTime: '16:30',
            endTime,
            durationLabel: `${duration}m`,
            title: trimmed,
            subtitle: 'Quick Added · AI Slot',
            priority,
            status: 'AI Block',
            progress: 0,
          },
        ])
      }

      setWeeklyData((prev) =>
        prev.map((day) =>
          day.isToday
            ? { ...day, tasksPlanned: day.tasksPlanned + 1 }
            : day
        )
      )

      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title: 'Task created',
          message: `"${trimmed}" (${priority}) added to your workspace.`,
          time: 'Just now',
          type: 'ai',
          unread: true,
        },
        ...prev,
      ])

      showToast(`Added "${trimmed}"`, 'success')
    },
    [showToast]
  )

  const toggleTaskCompletion = useCallback(
    (taskId) => {
      let toggledTaskTitle = ''
      let nextCompletedState = false

      setTasks((prev) =>
        prev.map((task) => {
          if (task.id !== taskId) return task
          toggledTaskTitle = task.title
          nextCompletedState = !task.completed
          return {
            ...task,
            completed: nextCompletedState,
            deadlineStatus: nextCompletedState
              ? 'On Track'
              : deriveDeadlineStatus(task.dueDate, false),
          }
        })
      )

      setSchedule((prev) =>
        prev.map((block) => {
          if (block.taskId !== taskId) return block
          return {
            ...block,
            status: nextCompletedState ? 'Completed' : 'Upcoming',
            progress: nextCompletedState ? 100 : 25,
          }
        })
      )

      setWeeklyData((prev) =>
        prev.map((day) =>
          day.isToday
            ? {
                ...day,
                tasksCompleted: Math.max(
                  0,
                  day.tasksCompleted + (nextCompletedState ? 1 : -1)
                ),
              }
            : day
        )
      )

      if (toggledTaskTitle) {
        showToast(
          nextCompletedState
            ? `Completed "${toggledTaskTitle}"`
            : `Reopened "${toggledTaskTitle}"`,
          nextCompletedState ? 'success' : 'info'
        )
      }
    },
    [showToast]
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
        setTasks((prev) =>
          prev.map((task) =>
            task.id === linkedTaskId
              ? { ...task, completed: becomingCompleted }
              : task
          )
        )
      }

      if (blockTitle) {
        showToast(
          becomingCompleted
            ? `Finished block "${blockTitle}"`
            : `Resumed "${blockTitle}"`,
          becomingCompleted ? 'success' : 'info'
        )
      }
    },
    [showToast]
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

  const completeActiveFocusSession = useCallback(() => {
    if (!activeFocusSession) return
    const { taskId, title } = activeFocusSession
    setExtraFocusMinutes((prev) => prev + 25)
    toggleTaskCompletion(taskId)
    setActiveFocusSession(null)
    showToast(`Completed focus sprint for "${title}" (+25m logged)`, 'success')
  }, [activeFocusSession, toggleTaskCompletion, showToast])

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
    tasks,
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
    toggleTaskCompletion,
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
