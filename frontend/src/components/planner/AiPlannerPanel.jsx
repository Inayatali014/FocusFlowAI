import {
  CalendarDays,
  CalendarRange,
  Loader2,
  RefreshCw,
  Send,
  Sparkles,
} from 'lucide-react'
import { useState } from 'react'
import { Card } from '../ui/Card'

export function AiPlannerPanel({
  aiStatus,
  busyAction,
  onGenerateDaily,
  onGenerateWeekly,
  onReschedule,
  onAskAssistant,
}) {
  const [prompt, setPrompt] = useState('')
  const isAvailable = Boolean(aiStatus?.available)
  const isBusy = Boolean(busyAction)

  function handleAssistantSubmit(e) {
    e.preventDefault()
    const clean = prompt.trim()
    if (!clean || !isAvailable || isBusy) return
    onAskAssistant(clean)
    setPrompt('')
  }

  return (
    <Card className="p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[var(--ff-accent-secondary-text)]" />
          <h3 className="text-sm font-semibold text-[var(--ff-text-primary)]">
            AI Planning Assistant
          </h3>
        </div>
        <span
          className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
            isAvailable
              ? 'bg-[var(--ff-success-soft)] text-[var(--ff-success)]'
              : 'bg-[var(--ff-bg-secondary)] text-[var(--ff-text-muted)]'
          }`}
        >
          {isAvailable ? 'Gemini Ready' : 'Not Configured'}
        </span>
      </div>

      {!isAvailable && (
        <p className="mb-3 rounded-xl border border-[var(--ff-border-soft)] bg-[var(--ff-bg-secondary)]/70 p-2.5 text-[11px] leading-relaxed text-[var(--ff-text-secondary)]">
          Add <code className="font-mono text-[var(--ff-text-primary)]">GEMINI_API_KEY</code>{' '}
          to your server <code className="font-mono text-[var(--ff-text-primary)]">.env</code>{' '}
          file and restart the backend to enable Gemini-powered planning. Manual
          scheduling works normally.
        </p>
      )}

      <div className="grid grid-cols-1 gap-2">
        <button
          type="button"
          onClick={onGenerateDaily}
          disabled={!isAvailable || isBusy}
          className="ff-btn-primary w-full px-3 py-2 text-xs disabled:opacity-50"
        >
          {busyAction === 'daily' ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <CalendarDays className="h-3.5 w-3.5" />
          )}
          <span>Generate My Daily Plan</span>
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onGenerateWeekly}
            disabled={!isAvailable || isBusy}
            className="ff-btn-secondary px-2.5 py-2 text-[11px] disabled:opacity-50"
          >
            {busyAction === 'weekly' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <CalendarRange className="h-3.5 w-3.5" />
            )}
            <span>Weekly Plan</span>
          </button>

          <button
            type="button"
            onClick={onReschedule}
            disabled={!isAvailable || isBusy}
            className="ff-btn-secondary px-2.5 py-2 text-[11px] disabled:opacity-50"
          >
            {busyAction === 'reschedule' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            <span>Reschedule</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleAssistantSubmit} className="mt-3 flex gap-2">
        <input
          type="text"
          maxLength={600}
          value={prompt}
          disabled={!isAvailable || isBusy}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ask Gemini to organize your schedule..."
          aria-label="Natural language planning request"
          className="ff-input flex-1 px-3 py-2 text-xs disabled:opacity-55"
        />
        <button
          type="submit"
          disabled={!isAvailable || isBusy || !prompt.trim()}
          aria-label="Send planning request"
          className="ff-btn-secondary px-3 py-2 disabled:opacity-50"
        >
          {busyAction === 'assistant' ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Send className="h-3.5 w-3.5" />
          )}
        </button>
      </form>
    </Card>
  )
}
