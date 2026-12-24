import { AlertTriangle, Check, Loader2, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { formatDuration } from '../../utils/dateUtils'
import { PriorityBadge } from '../common/PriorityBadge'
import { Modal } from '../ui/Modal'

function ProposalReviewBody({ proposal, onClose, onApprove }) {
  const isSlotOptions = proposal.proposalType === 'task_slot'
  const [selectedIndexes, setSelectedIndexes] = useState(() =>
    isSlotOptions
      ? proposal.actions.length > 0
        ? [0]
        : []
      : proposal.actions.map((_, idx) => idx)
  )
  const [applying, setApplying] = useState(false)

  function toggleSelection(index) {
    if (isSlotOptions) {
      setSelectedIndexes([index])
      return
    }
    setSelectedIndexes((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    )
  }

  async function handleApply() {
    if (applying || selectedIndexes.length === 0) return
    setApplying(true)
    try {
      const chosenActions = selectedIndexes
        .map((idx) => proposal.actions[idx])
        .filter(Boolean)
      await onApprove(chosenActions)
      onClose()
    } finally {
      setApplying(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="ff-subsurface rounded-xl p-3.5 text-xs leading-relaxed text-[var(--ff-text-secondary)]">
        <div className="mb-1 flex items-center gap-1.5 font-semibold text-[var(--ff-text-primary)]">
          <Sparkles className="h-3.5 w-3.5 text-[var(--ff-accent-secondary-text)]" />
          Gemini Proposal
        </div>
        <p>{proposal.summary}</p>
      </div>

      {proposal.needsClarification && proposal.clarificationQuestion && (
        <div className="rounded-xl border border-[var(--ff-accent-secondary-border)] bg-[var(--ff-accent-secondary-soft)] p-3 text-xs text-[var(--ff-text-primary)]">
          <strong className="font-semibold">Clarification needed:</strong>{' '}
          {proposal.clarificationQuestion}
        </div>
      )}

      {proposal.warnings?.length > 0 && (
        <div className="space-y-1 rounded-xl border border-[var(--ff-warning-border)] bg-[var(--ff-warning-soft)] p-3 text-[11px] text-[var(--ff-warning)]">
          {proposal.warnings.map((w, idx) => (
            <p key={`${w}-${idx}`} className="flex items-start gap-1.5">
              <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
              <span>{w}</span>
            </p>
          ))}
        </div>
      )}

      {proposal.actions?.length > 0 ? (
        <div className="max-h-64 space-y-2 overflow-y-auto pr-0.5">
          {proposal.actions.map((action, idx) => {
            const checked = selectedIndexes.includes(idx)
            return (
              <label
                key={`${action.taskId}-${action.date}-${action.startTime}-${idx}`}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                  checked
                    ? 'border-[var(--ff-accent-primary-border)] bg-[var(--ff-accent-primary-soft)]'
                    : 'border-[var(--ff-border-soft)] bg-[var(--ff-bg-secondary)]/60'
                }`}
              >
                <input
                  type={isSlotOptions ? 'radio' : 'checkbox'}
                  checked={checked}
                  onChange={() => toggleSelection(idx)}
                  className="mt-0.5 h-4 w-4 accent-[#795BFF]"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--ff-text-primary)]">
                      {action.taskTitle}
                    </span>
                    <PriorityBadge priority={action.priority} />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[var(--ff-text-secondary)]">
                    <span className="rounded bg-[var(--ff-bg-card)] px-1.5 py-0.5 font-sans text-[10px] font-semibold uppercase text-[var(--ff-accent-secondary-text)]">
                      {action.action}
                    </span>
                    <span>
                      {action.date} · {action.startTime}–{action.endTime}
                    </span>
                    <span className="font-sans text-[var(--ff-text-muted)]">
                      ({formatDuration(action.durationMinutes)})
                    </span>
                  </div>
                  {action.reason && (
                    <p className="text-[11px] text-[var(--ff-text-secondary)]">
                      {action.reason}
                    </p>
                  )}
                  {action.warnings?.length > 0 && (
                    <p className="text-[10px] font-medium text-[var(--ff-warning)]">
                      {action.warnings.join(' ')}
                    </p>
                  )}
                </div>
              </label>
            )
          })}
        </div>
      ) : (
        !proposal.needsClarification && (
          <p className="rounded-xl border border-dashed border-[var(--ff-border)] py-5 text-center text-xs text-[var(--ff-text-muted)]">
            No schedule changes were proposed.
          </p>
        )
      )}

      {proposal.unscheduledTasks?.length > 0 && (
        <div className="border-t border-[var(--ff-border-soft)] pt-3">
          <p className="mb-1.5 text-[11px] font-semibold text-[var(--ff-text-secondary)]">
            Could not fit ({proposal.unscheduledTasks.length})
          </p>
          <ul className="space-y-1 text-[11px] text-[var(--ff-text-muted)]">
            {proposal.unscheduledTasks.map((item) => (
              <li key={item.taskId}>
                • <span className="font-medium text-[var(--ff-text-secondary)]">{item.title}:</span>{' '}
                {item.reason}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex items-center justify-end gap-2.5 border-t border-[var(--ff-border-soft)] pt-4">
        <button
          type="button"
          disabled={applying}
          onClick={onClose}
          className="ff-btn-secondary px-4 py-2 text-xs"
        >
          Reject
        </button>
        {proposal.actions?.length > 0 && (
          <button
            type="button"
            disabled={applying || selectedIndexes.length === 0}
            onClick={handleApply}
            className="ff-btn-primary px-4 py-2 text-xs"
          >
            {applying ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Check className="h-3.5 w-3.5" />
            )}
            <span>
              Approve &amp; Apply ({selectedIndexes.length})
            </span>
          </button>
        )}
      </div>
    </div>
  )
}

export function AiProposalModal({ proposal, isOpen, onClose, onApprove }) {
  return (
    <Modal
      isOpen={isOpen && Boolean(proposal)}
      onClose={onClose}
      title="Review AI Schedule Proposal"
      subtitle="Nothing is saved until you approve the proposed changes."
    >
      {isOpen && proposal && (
        <ProposalReviewBody
          key={`${proposal.proposalType}-${proposal.summary}`}
          proposal={proposal}
          onClose={onClose}
          onApprove={onApprove}
        />
      )}
    </Modal>
  )
}
