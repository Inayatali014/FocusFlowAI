import { AlertTriangle, Loader2 } from 'lucide-react'
import { Modal } from '../ui/Modal'

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm action',
  message = 'Are you sure you want to continue?',
  confirmLabel = 'Delete',
  isDestructive = true,
  isBusy = false,
}) {
  return (
    <Modal isOpen={isOpen} onClose={isBusy ? () => {} : onClose} title={title}>
      <div className="space-y-5">
        <div className="flex items-start gap-3">
          {isDestructive && (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--ff-danger-border)] bg-[var(--ff-danger-soft)] text-[var(--ff-danger)]">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            </div>
          )}
          <p className="text-sm leading-relaxed text-[var(--ff-text-secondary)]">
            {message}
          </p>
        </div>

        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={isBusy}
            onClick={onClose}
            className="ff-btn-secondary px-4 py-2 text-xs"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={onConfirm}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
              isDestructive
                ? 'border border-[var(--ff-danger-border)] bg-[var(--ff-danger)] text-white hover:brightness-105'
                : 'ff-btn-primary'
            }`}
          >
            {isBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </Modal>
  )
}
