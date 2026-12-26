import { useCallback, useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  MessageSquarePlus,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { CoachGoalsCard } from '../../components/coach/CoachGoalsCard'
import { CoachMessageBubble } from '../../components/coach/CoachMessageBubble'
import { WhatIfPanel } from '../../components/coach/WhatIfPanel'
import { Card } from '../../components/ui/Card'
import { useFocusFlow } from '../../context/focusFlowStore'
import { coachApi } from '../../services/apiClient'

export function CoachPage() {
  const { tasks, refreshTasks, refreshDashboard, showToast } = useFocusFlow()

  const [overview, setOverview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [conversations, setConversations] = useState([])
  const [activeConversation, setActiveConversation] = useState(null)
  const [conversationLoading, setConversationLoading] = useState(false)

  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [chatError, setChatError] = useState('')
  const [lastFailedMessage, setLastFailedMessage] = useState('')

  const [savingGoals, setSavingGoals] = useState(false)
  const [applyingActionId, setApplyingActionId] = useState(null)

  const scrollEndRef = useRef(null)

  const loadOverview = useCallback(async ({ selectLatest = false } = {}) => {
    setLoadError('')
    try {
      const data = await coachApi.getOverview()
      setOverview(data)
      const list = Array.isArray(data?.conversations) ? data.conversations : []
      setConversations(list)

      if (selectLatest && list.length > 0) {
        const latest = await coachApi.getConversation(list[0].id)
        setActiveConversation(latest.conversation)
      }
    } catch (err) {
      setLoadError(err?.message || 'Unable to load AI Productivity Coach.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    coachApi
      .getOverview()
      .then(async (data) => {
        if (!active) return
        setOverview(data)
        const list = Array.isArray(data?.conversations) ? data.conversations : []
        setConversations(list)
        if (list.length > 0) {
          const latest = await coachApi.getConversation(list[0].id)
          if (active) setActiveConversation(latest.conversation)
        }
        if (active) setLoadError('')
      })
      .catch((err) => {
        if (!active) return
        setLoadError(err?.message || 'Unable to load AI Productivity Coach.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [activeConversation?.messages?.length, sending])

  const handleSelectConversation = async (conversationId) => {
    if (!conversationId) {
      setActiveConversation(null)
      setChatError('')
      return
    }
    setConversationLoading(true)
    setChatError('')
    try {
      const data = await coachApi.getConversation(conversationId)
      setActiveConversation(data.conversation)
    } catch (err) {
      setChatError(err?.message || 'Unable to load conversation.')
    } finally {
      setConversationLoading(false)
    }
  }

  const handleNewChat = () => {
    setActiveConversation(null)
    setChatError('')
    setLastFailedMessage('')
    setDraft('')
  }

  const handleDeleteConversation = async (conversationId) => {
    try {
      await coachApi.deleteConversation(conversationId)
      const remaining = conversations.filter((c) => c.id !== conversationId)
      setConversations(remaining)
      if (activeConversation?.id === conversationId) {
        if (remaining.length > 0) {
          await handleSelectConversation(remaining[0].id)
        } else {
          setActiveConversation(null)
        }
      }
      showToast('Conversation deleted', 'info')
    } catch (err) {
      showToast(err?.message || 'Unable to delete conversation.', 'info')
    }
  }

  const sendMessage = async (text) => {
    const clean = String(text || '').trim()
    if (!clean || sending) return

    setSending(true)
    setChatError('')
    setLastFailedMessage('')
    setDraft('')

    try {
      const res = await coachApi.sendMessage({
        conversationId: activeConversation?.id || undefined,
        message: clean,
      })
      const updated = res.conversation
      setActiveConversation(updated)
      setConversations((prev) => {
        const summary = {
          id: updated.id,
          title: updated.title,
          messageCount: updated.messages.length,
          lastMessagePreview:
            updated.messages[updated.messages.length - 1]?.content?.slice(0, 90) ||
            '',
          updatedAt: updated.updatedAt,
          createdAt: updated.createdAt,
        }
        return [summary, ...prev.filter((c) => c.id !== updated.id)]
      })
    } catch (err) {
      setChatError(err?.message || 'Failed to generate coaching response.')
      setLastFailedMessage(clean)
      setDraft(clean)
    } finally {
      setSending(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    sendMessage(draft)
  }

  const handleSaveGoals = async (payload) => {
    setSavingGoals(true)
    try {
      const res = await coachApi.updateGoals(payload)
      setOverview((prev) => (prev ? { ...prev, goals: res.goals } : prev))
      showToast('Productivity goals updated', 'success')
    } finally {
      setSavingGoals(false)
    }
  }

  const handleApplyAction = async (messageId, action) => {
    if (!activeConversation?.id || applyingActionId) return
    setApplyingActionId(action.id)
    try {
      const res = await coachApi.applyAction({
        conversationId: activeConversation.id,
        messageId,
        actionId: action.id,
      })
      setActiveConversation(res.conversation)
      await Promise.all([refreshTasks(), refreshDashboard(), loadOverview()])
      showToast(`Applied: ${action.label || 'Suggested action'}`, 'success')
    } catch (err) {
      showToast(err?.message || 'Unable to apply suggested action.', 'info')
    } finally {
      setApplyingActionId(null)
    }
  }

  const aiAvailable = overview?.aiStatus?.available !== false
  const messages = activeConversation?.messages || []

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-16 animate-pulse rounded-2xl bg-[var(--ff-bg-card)]" />
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="h-[520px] animate-pulse rounded-2xl bg-[var(--ff-bg-card)] xl:col-span-8" />
          <div className="space-y-6 xl:col-span-4">
            <div className="h-60 animate-pulse rounded-2xl bg-[var(--ff-bg-card)]" />
            <div className="h-64 animate-pulse rounded-2xl bg-[var(--ff-bg-card)]" />
          </div>
        </div>
      </div>
    )
  }

  if (loadError) {
    return (
      <Card className="mx-auto max-w-lg p-8 text-center">
        <AlertCircle className="mx-auto h-8 w-8 text-[var(--ff-danger)]" />
        <h2 className="mt-3 text-base font-semibold text-[var(--ff-text-primary)]">
          Could not load AI Productivity Coach
        </h2>
        <p className="mt-1 text-sm text-[var(--ff-text-secondary)]">
          {loadError}
        </p>
        <button
          type="button"
          onClick={() => {
            setLoading(true)
            loadOverview({ selectLatest: true })
          }}
          className="ff-btn-primary mt-5 px-4 py-2 text-sm"
        >
          <RefreshCw className="h-4 w-4" />
          Try again
        </button>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ff-accent-secondary-text)]">
            Context-aware guidance
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--ff-text-primary)]">
            AI Productivity Coach
          </h1>
          <p className="mt-1 text-sm text-[var(--ff-text-secondary)]">
            Grounded in your live tasks, schedule, insights, and workload capacity.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => loadOverview()}
            className="ff-btn-secondary px-3 py-2 text-xs"
            title="Refresh coach context"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh context
          </button>
          <button
            type="button"
            onClick={handleNewChat}
            className="ff-btn-primary px-3.5 py-2 text-xs"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            New chat
          </button>
        </div>
      </div>

      {!aiAvailable && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--ff-warning-border)] bg-[var(--ff-warning-soft)] px-4 py-3 text-xs text-[var(--ff-text-primary)]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ff-warning)]" />
          <div>
            <p className="font-semibold">Gemini AI is not configured</p>
            <p className="mt-0.5 text-[var(--ff-text-secondary)]">
              {overview?.aiStatus?.message ||
                'Add GEMINI_API_KEY to your server .env and restart the backend to enable live coaching responses. Goals and What-If scenarios remain fully functional.'}
            </p>
          </div>
        </div>
      )}

      {Array.isArray(overview?.quickInsights) &&
        overview.quickInsights.length > 0 && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {overview.quickInsights.map((item) => {
              const accentClass =
                item.severity === 'critical'
                  ? 'border-l-[var(--ff-danger)]'
                  : item.severity === 'warning'
                    ? 'border-l-[var(--ff-warning)]'
                    : 'border-l-[var(--ff-success)]'
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => sendMessage(item.prompt)}
                  disabled={!aiAvailable || sending}
                  className={`ff-card ff-card-hover flex flex-col justify-between rounded-2xl border-l-4 p-4 text-left disabled:opacity-70 ${accentClass}`}
                >
                  <div>
                    <p className="text-xs font-semibold text-[var(--ff-text-primary)]">
                      {item.title}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-[var(--ff-text-secondary)]">
                      {item.why}
                    </p>
                  </div>
                  <p className="mt-2.5 text-[11px] font-medium text-[var(--ff-accent-primary-text)]">
                    Ask coach about this →
                  </p>
                </button>
              )
            })}
          </div>
        )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Conversation column */}
        <Card className="flex min-h-[540px] flex-col overflow-hidden xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--ff-border-soft)] px-4 py-3 sm:px-5">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="h-4 w-4 shrink-0 text-[var(--ff-accent-primary-text)]" />
              <span className="truncate text-sm font-semibold text-[var(--ff-text-primary)]">
                {activeConversation?.title || 'New coaching chat'}
              </span>
            </div>

            {conversations.length > 0 && (
              <div className="flex items-center gap-1.5">
                <select
                  aria-label="Conversation history"
                  value={activeConversation?.id || ''}
                  onChange={(e) => handleSelectConversation(e.target.value)}
                  className="ff-input max-w-[200px] px-2.5 py-1.5 text-xs"
                >
                  <option value="">New chat</option>
                  {conversations.map((conv) => (
                    <option key={conv.id} value={conv.id}>
                      {conv.title}
                    </option>
                  ))}
                </select>
                {activeConversation?.id && (
                  <button
                    type="button"
                    onClick={() =>
                      handleDeleteConversation(activeConversation.id)
                    }
                    className="ff-btn-ghost p-1.5 text-[var(--ff-text-muted)] hover:text-[var(--ff-danger)]"
                    aria-label="Delete current conversation"
                    title="Delete conversation"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-5">
            {conversationLoading ? (
              <div className="space-y-3">
                <div className="h-14 w-2/3 animate-pulse rounded-2xl bg-[var(--ff-bg-secondary)]" />
                <div className="ml-auto h-12 w-1/2 animate-pulse rounded-2xl bg-[var(--ff-bg-secondary)]" />
              </div>
            ) : messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center py-10 text-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--ff-accent-primary-soft)] text-[var(--ff-accent-primary-text)]">
                  <Sparkles className="h-5 w-5" />
                </span>
                <h2 className="mt-4 text-base font-semibold text-[var(--ff-text-primary)]">
                  What would you like to work through?
                </h2>
                <p className="mt-1 max-w-md text-xs leading-relaxed text-[var(--ff-text-secondary)]">
                  Ask about priorities, deadlines, scheduling conflicts, or workload balance.
                  Any suggested changes require your explicit approval.
                </p>

                {Array.isArray(overview?.suggestedQuestions) && (
                  <div className="mt-5 flex flex-wrap justify-center gap-2 max-w-xl">
                    {overview.suggestedQuestions.map((question) => (
                      <button
                        key={question}
                        type="button"
                        disabled={!aiAvailable || sending}
                        onClick={() => sendMessage(question)}
                        className="rounded-full border border-[var(--ff-border)] bg-[var(--ff-bg-secondary)] px-3 py-1.5 text-xs text-[var(--ff-text-secondary)] transition-colors hover:border-[var(--ff-accent-primary-border)] hover:text-[var(--ff-text-primary)] disabled:opacity-50"
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <>
                {messages.map((msg) => (
                  <CoachMessageBubble
                    key={msg.id}
                    message={msg}
                    applyingActionId={applyingActionId}
                    onApplyAction={handleApplyAction}
                  />
                ))}

                {sending && (
                  <div className="ff-msg-enter flex items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--ff-accent-primary-soft)] text-[var(--ff-accent-primary-text)]">
                      <Sparkles className="h-3.5 w-3.5" />
                    </span>
                    <div className="flex items-center gap-1.5 rounded-2xl border border-[var(--ff-border)] bg-[var(--ff-bg-secondary)] px-4 py-3">
                      <span className="ff-typing-dot h-1.5 w-1.5 rounded-full bg-[var(--ff-accent-primary)]" />
                      <span className="ff-typing-dot h-1.5 w-1.5 rounded-full bg-[var(--ff-accent-primary)]" />
                      <span className="ff-typing-dot h-1.5 w-1.5 rounded-full bg-[var(--ff-accent-primary)]" />
                    </div>
                  </div>
                )}
              </>
            )}
            <div ref={scrollEndRef} />
          </div>

          {chatError && (
            <div
              role="alert"
              className="mx-4 mb-2 flex items-center justify-between gap-3 rounded-xl border border-[var(--ff-danger-border)] bg-[var(--ff-danger-soft)] px-3 py-2 text-xs text-[var(--ff-danger)] sm:mx-5"
            >
              <span>{chatError}</span>
              {lastFailedMessage && (
                <button
                  type="button"
                  onClick={() => sendMessage(lastFailedMessage)}
                  className="shrink-0 font-semibold underline"
                >
                  Retry
                </button>
              )}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="border-t border-[var(--ff-border-soft)] p-3 sm:p-4"
          >
            <div className="flex items-end gap-2">
              <textarea
                rows={1}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    sendMessage(draft)
                  }
                }}
                placeholder={
                  aiAvailable
                    ? 'Ask about today’s priorities, workload, or planning...'
                    : 'Configure GEMINI_API_KEY on the backend to chat...'
                }
                disabled={!aiAvailable || sending}
                className="ff-input max-h-32 min-h-[42px] resize-y px-3.5 py-2.5 text-sm"
                aria-label="Message AI Productivity Coach"
              />
              <button
                type="submit"
                disabled={!aiAvailable || sending || !draft.trim()}
                className="ff-btn-primary h-[42px] shrink-0 px-4 text-sm"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </div>
            <p className="mt-1.5 text-[11px] text-[var(--ff-text-muted)]">
              Context: {overview?.contextSummary?.activeTasksCount ?? 0} active tasks ·{' '}
              {overview?.contextSummary?.overdueTasksCount ?? 0} overdue · Week:{' '}
              {overview?.contextSummary?.workloadRiskLevel || 'Balanced'} (
              {overview?.contextSummary?.utilizationPercent ?? 0}%)
            </p>
          </form>
        </Card>

        {/* Right rail: Goals & What-If */}
        <div className="space-y-6 xl:col-span-4">
          <CoachGoalsCard
            goals={overview?.goals}
            onSaveGoals={handleSaveGoals}
            saving={savingGoals}
          />
          <WhatIfPanel
            tasks={tasks}
            defaultDate={overview?.contextSummary?.todayStr}
          />
        </div>
      </div>
    </div>
  )
}
