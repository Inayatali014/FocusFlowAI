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
      className="ff-card fixed right-5 bottom-5 z-50 flex items-center gap-2.5 rounded-xl border border-[#303750] px-4 py-3 text-xs font-medium text-[#F5F6FC] shadow-2xl"
    >
      {isSuccess ? (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#27C990]" />
      ) : (
        <Info className="h-4 w-4 shrink-0 text-[#37B9E9]" />
      )}
      <span>{toast.message}</span>
    </div>
  )
}
