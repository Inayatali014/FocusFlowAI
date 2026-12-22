import { CheckCircle2, Info } from 'lucide-react'
import { useFocusFlow } from '../../context/focusFlowStore'

export function ToastBanner() {
  const { toast } = useFocusFlow()

  if (!toast) return null

  const isSuccess = toast.tone === 'success'

  return (
    <div
      role="status"
      aria-live="polite"
      className="ff-popover fixed right-5 bottom-5 z-50 flex items-center gap-2.5 rounded-xl px-4 py-3 text-xs font-medium text-[var(--ff-text-primary)]"
    >
      {isSuccess ? (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--ff-success)]" />
      ) : (
        <Info className="h-4 w-4 shrink-0 text-[var(--ff-accent-secondary-text)]" />
      )}
      <span>{toast.message}</span>
    </div>
  )
}
