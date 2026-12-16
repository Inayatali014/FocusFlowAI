import { Bell, Check, CheckCircle2, Info, Sparkles } from 'lucide-react'
import { useRef, useState } from 'react'
import { useFocusFlow } from '../../context/focusFlowStore'
import { useClickOutside } from '../../hooks/useClickOutside'
import { useKeyboardShortcut } from '../../hooks/useKeyboardShortcut'

const TYPE_STYLES = {
  warning: 'bg-[#F5A442]/15 text-[#F5A442]',
  ai: 'bg-[#795BFF]/20 text-[#A794FF]',
  success: 'bg-[#27C990]/15 text-[#27C990]',
}

export function NotificationsDropdown() {
  const { notifications, markNotificationRead, markAllNotificationsRead } =
    useFocusFlow()
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  useClickOutside(containerRef, () => setOpen(false), open)
  useKeyboardShortcut('Escape', () => setOpen(false), { enabled: open })

  const unreadCount = notifications.filter((item) => item.unread).length

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Notifications (${unreadCount} unread)`}
        aria-expanded={open}
        className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#303750] bg-[#191E32] text-[#9BA4BE] transition hover:border-[#795BFF]/50 hover:text-[#F5F6FC]"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#37B9E9] ring-2 ring-[#191E32]" />
        )}
      </button>

      {open && (
        <div className="ff-card absolute right-0 z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-[#303750] p-3 shadow-2xl">
          <div className="mb-2.5 flex items-center justify-between px-1">
            <div>
              <h3 className="text-xs font-semibold text-[#F5F6FC]">
                Notifications
              </h3>
              <p className="text-[11px] text-[#9BA4BE]">
                {unreadCount > 0
                  ? `${unreadCount} unread updates`
                  : 'All caught up'}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-[#37B9E9] transition hover:bg-[#37B9E9]/10"
              >
                <Check className="h-3 w-3" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-72 space-y-1.5 overflow-y-auto pr-0.5">
            {notifications.map((item) => {
              const iconBg = TYPE_STYLES[item.type] || TYPE_STYLES.ai
              const Icon =
                item.type === 'success'
                  ? CheckCircle2
                  : item.type === 'warning'
                    ? Info
                    : Sparkles
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => markNotificationRead(item.id)}
                  className={`flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left transition ${
                    item.unread
                      ? 'border-[#795BFF]/30 bg-[#1D233A]'
                      : 'border-transparent bg-[#191E32]/60 opacity-80 hover:opacity-100'
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${iconBg}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-semibold text-[#F5F6FC]">
                        {item.title}
                      </p>
                      <span className="shrink-0 text-[10px] text-[#9BA4BE]">
                        {item.time}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#9BA4BE]">
                      {item.message}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
