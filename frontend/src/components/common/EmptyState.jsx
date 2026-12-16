import { Inbox } from 'lucide-react'

export function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  description = 'No matching items were found.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#303750] bg-[#191E32]/50 px-5 py-8 text-center">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#1D233A] text-[#9BA4BE]">
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-sm font-semibold text-[#F5F6FC]">{title}</p>
      <p className="mt-1 max-w-xs text-xs text-[#9BA4BE]">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 rounded-lg border border-[#303750] bg-[#1D233A] px-3 py-1.5 text-xs font-medium text-[#F5F6FC] transition hover:border-[#795BFF]/60 hover:bg-[#795BFF]/15"
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}
