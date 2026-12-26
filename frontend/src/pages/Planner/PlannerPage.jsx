import { AlertCircle, Loader2, RefreshCw } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { AiPlannerPanel } from '../../components/planner/AiPlannerPanel'
import { AiProposalModal } from '../../components/planner/AiProposalModal'
import { ConflictsBanner } from '../../components/planner/ConflictsBanner'
import { PlannerCalendar } from '../../components/planner/PlannerCalendar'
import { PlannerToolbar } from '../../components/planner/PlannerToolbar'
import { PreferencesModal } from '../../components/planner/PreferencesModal'
import { ScheduleTaskModal } from '../../components/planner/ScheduleTaskModal'
import { TimeBlockModal } from '../../components/planner/TimeBlockModal'
import { UnscheduledTasksPanel } from '../../components/planner/UnscheduledTasksPanel'
import { useFocusFlow } from '../../context/focusFlowStore'
import { plannerApi } from '../../services/apiClient'
import {
  addDaysStr,
  getTodayDateStr,
  getWeekDatesStr,
} from '../../utils/plannerDateUtils'

export function PlannerPage() {
  const { showToast, refreshTasks, refreshDashboard } = useFocusFlow()

  const [viewMode, setViewMode] = useState('day')
  const [activeDate, setActiveDate] = useState(() => getTodayDateStr())

  const [items, setItems] = useState([])
  const [unscheduledTasks, setUnscheduledTasks] = useState([])
  const [conflicts, setConflicts] = useState([])
  const [preferences, setPreferences] = useState({
    workingDays: [1, 2, 3, 4, 5],
    workStartTime: '09:00',
    workEndTime: '17:30',
    breakDurationMinutes: 15,
    focusSessionMinutes: 60,
    timezone: 'UTC',
  })

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [aiStatus, setAiStatus] = useState({
    available: false,
    provider: null,
    model: null,
    message: '',
  })
  const [aiBusyAction, setAiBusyAction] = useState('')
  const [suggestingTaskId, setSuggestingTaskId] = useState(null)
  const [proposal, setProposal] = useState(null)

  const [timeBlockModal, setTimeBlockModal] = useState({
    isOpen: false,
    block: null,
  })
  const [scheduleTaskModal, setScheduleTaskModal] = useState({
    isOpen: false,
    task: null,
    scheduledItem: null,
  })
  const [prefsOpen, setPrefsOpen] = useState(false)

  const weekDates = getWeekDatesStr(activeDate)

  const loadSchedule = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const data =
        viewMode === 'day'
          ? await plannerApi.getDay(activeDate)
          : await plannerApi.getWeek(activeDate)

      setItems(Array.isArray(data.items) ? data.items : [])
      setUnscheduledTasks(
        Array.isArray(data.unscheduledTasks) ? data.unscheduledTasks : []
      )
      setConflicts(Array.isArray(data.conflicts) ? data.conflicts : [])
      if (data.preferences) {
        setPreferences(data.preferences)
      }
    } catch (err) {
      setLoadError(err?.message || 'Unable to load your schedule.')
    } finally {
      setLoading(false)
    }
  }, [viewMode, activeDate])

  useEffect(() => {
    loadSchedule()
  }, [loadSchedule])

  useEffect(() => {
    let active = true
    plannerApi
      .getAiStatus()
      .then((status) => {
        if (active) setAiStatus(status)
      })
      .catch(() => {
        if (active) {
          setAiStatus({
            available: false,
            provider: null,
            model: null,
            message: 'Gemini AI status unavailable.',
          })
        }
      })
    return () => {
      active = false
    }
  }, [])

  function handlePrev() {
    setActiveDate((prev) => addDaysStr(prev, viewMode === 'day' ? -1 : -7))
  }

  function handleNext() {
    setActiveDate((prev) => addDaysStr(prev, viewMode === 'day' ? 1 : 7))
  }

  function handleToday() {
    setActiveDate(getTodayDateStr())
  }

  function handleSelectItem(item) {
    if (item.itemType === 'task') {
      setScheduleTaskModal({
        isOpen: true,
        task: item.task || null,
        scheduledItem: item,
      })
    } else {
      setTimeBlockModal({ isOpen: true, block: item })
    }
  }

  async function handleSaveTimeBlock(payload) {
    if (timeBlockModal.block) {
      await plannerApi.updateTimeBlock(timeBlockModal.block.id, payload)
      showToast('Time block updated', 'success')
    } else {
      await plannerApi.createTimeBlock(payload)
      showToast('Time block added', 'success')
    }
    await loadSchedule()
    refreshDashboard()
  }

  async function handleDeleteTimeBlock(blockId) {
    await plannerApi.deleteTimeBlock(blockId)
    showToast('Time block deleted', 'info')
    await loadSchedule()
    refreshDashboard()
  }

  async function handleSaveScheduledTask(payload) {
    if (scheduleTaskModal.scheduledItem) {
      await plannerApi.updateScheduledTask(
        scheduleTaskModal.scheduledItem.id,
        payload
      )
      showToast('Scheduled slot updated', 'success')
    } else if (scheduleTaskModal.task) {
      await plannerApi.scheduleTask({
        taskId: scheduleTaskModal.task.id,
        ...payload,
      })
      showToast('Task scheduled', 'success')
    }
    await Promise.all([loadSchedule(), refreshTasks(), refreshDashboard()])
  }

  async function handleUnscheduleTask(blockId) {
    await plannerApi.removeScheduledTask(blockId)
    showToast('Task removed from schedule', 'info')
    await loadSchedule()
    refreshDashboard()
  }

  async function handleSavePreferences(payload) {
    const data = await plannerApi.updatePreferences(payload)
    setPreferences(data.preferences)
    showToast('Scheduling preferences saved', 'success')
    await loadSchedule()
    refreshDashboard()
  }

  async function runAiAction(actionKey, fn) {
    setAiBusyAction(actionKey)
    try {
      const data = await fn()
      if (data?.proposal) {
        setProposal(data.proposal)
      }
    } catch (err) {
      showToast(err?.message || 'Gemini AI request failed.', 'info')
    } finally {
      setAiBusyAction('')
    }
  }

  async function handleSuggestTaskSlot(task) {
    setSuggestingTaskId(task.id)
    try {
      const data = await plannerApi.suggestTaskSlot({
        taskId: task.id,
        date: activeDate,
      })
      if (data?.proposal) {
        setProposal(data.proposal)
      }
    } catch (err) {
      showToast(err?.message || 'Could not suggest a slot.', 'info')
    } finally {
      setSuggestingTaskId(null)
    }
  }

  async function handleApproveProposal(chosenActions) {
    try {
      const result = await plannerApi.applyProposal(chosenActions)
      const appliedCount = result?.applied?.length || 0
      const skippedCount = result?.skipped?.length || 0
      showToast(
        skippedCount > 0
          ? `Applied ${appliedCount} changes (${skippedCount} skipped due to conflicts)`
          : `Applied ${appliedCount} scheduled ${
              appliedCount === 1 ? 'change' : 'changes'
            }`,
        appliedCount > 0 ? 'success' : 'info'
      )
      await Promise.all([loadSchedule(), refreshTasks(), refreshDashboard()])
    } catch (err) {
      showToast(err?.message || 'Failed to apply AI proposal.', 'info')
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-[var(--ff-text-primary)]">
          Smart Planner
        </h2>
        <p className="mt-1 text-xs text-[var(--ff-text-secondary)]">
          Organize focus blocks, schedule tasks around commitments, and adapt
          your day with Gemini AI.
        </p>
      </div>

      <PlannerToolbar
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        activeDate={activeDate}
        weekDates={weekDates}
        onPrev={handlePrev}
        onNext={handleNext}
        onToday={handleToday}
        onAddTimeBlock={() => setTimeBlockModal({ isOpen: true, block: null })}
        onOpenPreferences={() => setPrefsOpen(true)}
      />

      <ConflictsBanner
        conflicts={conflicts}
        aiAvailable={aiStatus.available}
        aiBusy={aiBusyAction === 'conflicts'}
        onResolveWithAi={() =>
          runAiAction('conflicts', () =>
            plannerApi.resolveConflicts({ date: activeDate, view: viewMode })
          )
        }
      />

      {loadError ? (
        <div
          role="alert"
          className="ff-card flex flex-col items-center justify-center gap-3 rounded-2xl p-8 text-center"
        >
          <AlertCircle className="h-6 w-6 text-[var(--ff-danger)]" />
          <p className="text-sm font-semibold text-[var(--ff-text-primary)]">
            Could not load planner
          </p>
          <p className="text-xs text-[var(--ff-text-secondary)]">{loadError}</p>
          <button
            type="button"
            onClick={loadSchedule}
            className="ff-btn-secondary px-4 py-2 text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Try again
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Calendar Area */}
          <div className="lg:col-span-8">
            {loading ? (
              <div className="ff-card flex items-center justify-center gap-2.5 rounded-2xl py-20 text-xs text-[var(--ff-text-secondary)]">
                <Loader2 className="h-4 w-4 animate-spin text-[var(--ff-accent-primary)]" />
                <span>Loading schedule...</span>
              </div>
            ) : (
              <PlannerCalendar
                viewMode={viewMode}
                activeDate={activeDate}
                weekDates={weekDates}
                items={items}
                conflicts={conflicts}
                preferences={preferences}
                onSelectItem={handleSelectItem}
                onSelectDay={(dateStr) => {
                  setActiveDate(dateStr)
                  setViewMode('day')
                }}
              />
            )}
          </div>

          {/* Side Rail: AI Assistant + Unscheduled Tasks */}
          <div className="space-y-5 lg:col-span-4">
            <AiPlannerPanel
              aiStatus={aiStatus}
              busyAction={aiBusyAction}
              onGenerateDaily={() =>
                runAiAction('daily', () =>
                  plannerApi.generateDailyPlan({ date: activeDate })
                )
              }
              onGenerateWeekly={() =>
                runAiAction('weekly', () =>
                  plannerApi.generateWeeklyPlan({ date: activeDate })
                )
              }
              onReschedule={() =>
                runAiAction('reschedule', () =>
                  plannerApi.reschedule({
                    date: activeDate,
                    reason: 'Reorganize remaining tasks around my schedule.',
                  })
                )
              }
              onAskAssistant={(message) =>
                runAiAction('assistant', () =>
                  plannerApi.assistant({ message, date: activeDate })
                )
              }
            />

            <UnscheduledTasksPanel
              tasks={unscheduledTasks}
              aiAvailable={aiStatus.available}
              suggestingTaskId={suggestingTaskId}
              onScheduleManual={(task) =>
                setScheduleTaskModal({
                  isOpen: true,
                  task,
                  scheduledItem: null,
                })
              }
              onSuggestSlot={handleSuggestTaskSlot}
            />
          </div>
        </div>
      )}

      {/* Modals */}
      <TimeBlockModal
        isOpen={timeBlockModal.isOpen}
        initialBlock={timeBlockModal.block}
        defaultDate={activeDate}
        onClose={() => setTimeBlockModal({ isOpen: false, block: null })}
        onSave={handleSaveTimeBlock}
        onDelete={handleDeleteTimeBlock}
      />

      <ScheduleTaskModal
        isOpen={scheduleTaskModal.isOpen}
        task={scheduleTaskModal.task}
        scheduledItem={scheduleTaskModal.scheduledItem}
        defaultDate={activeDate}
        defaultStartTime={preferences.workStartTime || '09:00'}
        onClose={() =>
          setScheduleTaskModal({
            isOpen: false,
            task: null,
            scheduledItem: null,
          })
        }
        onSave={handleSaveScheduledTask}
        onUnschedule={handleUnscheduleTask}
      />

      <PreferencesModal
        isOpen={prefsOpen}
        preferences={preferences}
        onClose={() => setPrefsOpen(false)}
        onSave={handleSavePreferences}
      />

      <AiProposalModal
        isOpen={Boolean(proposal)}
        proposal={proposal}
        onClose={() => setProposal(null)}
        onApprove={handleApproveProposal}
      />
    </div>
  )
}
