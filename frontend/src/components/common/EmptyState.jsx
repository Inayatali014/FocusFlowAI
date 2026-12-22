import { Inbox } from 'lucide-react'

export function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  description = 'No matching items were found.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-[var(--ff-border)] bg-[var(--ff-bg-secondary)]/60 px-5 py-8 text-center">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--ff-border-soft)] bg-[var(--ff-bg-card)] text-[var(--ff-text-secondary)]">
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-sm font-semibold text-[var(--ff-text-primary)]">
        {title}
      </p>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-[var(--ff-text-secondary)]">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="ff-btn-secondary mt-4 px-3.5 py-1.5 text-xs"
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}
