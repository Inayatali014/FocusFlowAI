import { CheckCircle2, Lightbulb, Loader2, Sparkles, User } from 'lucide-react'

const ACTION_TYPE_LABEL = {
  create_task: 'New task',
  update_priority: 'Update priority',
  update_deadline: 'Update deadline',
  schedule_task: 'Schedule task',
  add_subtasks: 'Add subtasks',
}

export function CoachMessageBubble({
  message,
  applyingActionId,
  onApplyAction,
}) {
  const isUser = message.role === 'user'

  return (
    <div
      className={`ff-msg-enter flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      {!isUser && (
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--ff-accent-primary-soft)] text-[var(--ff-accent-primary-text)]">
          <Sparkles className="h-3.5 w-3.5" />
        </span>
      )}

      <div
        className={`max-w-[88%] space-y-3 sm:max-w-[82%] ${isUser ? 'items-end' : 'items-start'}`}
      >
        <div
          className={
            isUser
              ? 'rounded-2xl rounded-tr-sm bg-[var(--ff-accent-primary)] px-4 py-2.5 text-sm leading-relaxed text-white'
              : 'rounded-2xl rounded-tl-sm border border-[var(--ff-border)] bg-[var(--ff-bg-secondary)] px-4 py-3 text-sm leading-relaxed text-[var(--ff-text-primary)]'
          }
        >
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>

        {!isUser &&
          Array.isArray(message.recommendations) &&
          message.recommendations.length > 0 && (
            <div className="space-y-2">
              {message.recommendations.map((rec, idx) => (
                <div
                  key={`${message.id}-rec-${idx}`}
                  className="rounded-xl border border-[var(--ff-border)] bg-[var(--ff-bg-card)] p-3"
                >
                  <div className="flex items-start gap-2">
                    <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--ff-accent-secondary-text)]" />
                    <div className="min-w-0 space-y-1 text-xs">
                      <p className="font-semibold text-[var(--ff-text-primary)]">
                        {rec.title}
                      </p>
                      {rec.why && (
                        <p className="text-[var(--ff-text-secondary)]">
                          <span className="font-medium text-[var(--ff-text-primary)]">
                            Why:
                          </span>{' '}
                          {rec.why}
                        </p>
                      )}
                      {rec.benefit && (
                        <p className="text-[var(--ff-text-secondary)]">
                          <span className="font-medium text-[var(--ff-success)]">
                            Benefit:
                          </span>{' '}
                          {rec.benefit}
                        </p>
                      )}
                      {rec.actionHint && (
                        <p className="text-[var(--ff-text-muted)]">
                          Next step: {rec.actionHint}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

        {!isUser &&
          Array.isArray(message.proposedActions) &&
          message.proposedActions.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--ff-text-muted)]">
                Suggested actions (review before applying)
              </p>
              {message.proposedActions.map((action) => {
                const isApplying = applyingActionId === action.id
                return (
                  <div
                    key={action.id}
                    className="flex flex-col gap-2.5 rounded-xl border border-[var(--ff-accent-primary-border)] bg-[var(--ff-bg-card)] p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-[var(--ff-accent-primary-soft)] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--ff-accent-primary-text)]">
                          {ACTION_TYPE_LABEL[action.type] || 'Suggestion'}
                        </span>
                        {action.applied && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--ff-success)]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Applied
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-medium text-[var(--ff-text-primary)]">
                        {action.summary || action.label}
                      </p>
                    </div>

                    {!action.applied && (
                      <button
                        type="button"
                        disabled={Boolean(applyingActionId)}
                        onClick={() => onApplyAction(message.id, action)}
                        className="ff-btn-primary shrink-0 px-3 py-1.5 text-xs"
                      >
                        {isApplying ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            Applying...
                          </>
                        ) : (
                          action.label || 'Approve & Apply'
                        )}
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          )}
      </div>

      {isUser && (
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--ff-bg-secondary)] text-[var(--ff-text-secondary)]">
          <User className="h-3.5 w-3.5" />
        </span>
      )}
    </div>
  )
}
