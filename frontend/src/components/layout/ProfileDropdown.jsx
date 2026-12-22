import {
  ChevronDown,
  Gauge,
  LogOut,
  Moon,
  Sun,
  Target,
  User,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/authStore'
import { useFocusFlow } from '../../context/focusFlowStore'
import { useTheme } from '../../context/themeStore'
import { useClickOutside } from '../../hooks/useClickOutside'
import { useKeyboardShortcut } from '../../hooks/useKeyboardShortcut'

export function ProfileDropdown() {
  const { user, updateDailyFocusGoal } = useFocusFlow()
  const { logout } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)
  const navigate = useNavigate()

  useClickOutside(containerRef, () => setOpen(false), open)
  useKeyboardShortcut('Escape', () => setOpen(false), { enabled: open })

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open profile menu"
        aria-expanded={open}
        className="flex items-center gap-2.5 rounded-xl border border-transparent px-1.5 py-1 transition hover:border-[var(--ff-border)] hover:bg-[var(--ff-bg-secondary)]"
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--ff-accent-primary-border)] bg-gradient-to-br from-[#795BFF]/25 to-[#37B9E9]/20 text-xs font-bold text-[var(--ff-text-primary)]">
          {user.initials}
        </div>
        <div className="hidden text-left sm:block">
          <div className="text-xs font-semibold leading-tight text-[var(--ff-text-primary)]">
            {user.name}
          </div>
          <div className="text-[11px] leading-tight text-[var(--ff-text-secondary)]">
            {user.role}
          </div>
        </div>
        <ChevronDown className="hidden h-3.5 w-3.5 text-[var(--ff-text-secondary)] sm:block" />
      </button>

      {open && (
        <div className="ff-popover absolute right-0 z-40 mt-2 w-64 rounded-2xl p-3">
          <div className="border-b border-[var(--ff-border-soft)] pb-3">
            <p className="text-xs font-semibold text-[var(--ff-text-primary)]">
              {user.name}
            </p>
            <p className="truncate text-[11px] text-[var(--ff-text-secondary)]">
              {user.email}
            </p>
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-[var(--ff-accent-primary-soft)] px-2 py-0.5 text-[10px] font-medium text-[var(--ff-accent-primary-text)]">
              <Target className="h-3 w-3" />
              Peak: {user.peakWindow}
            </div>
          </div>

          <div className="my-2.5 space-y-2">
            <div className="flex items-center justify-between px-1 text-[11px] text-[var(--ff-text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <Gauge className="h-3.5 w-3.5 text-[var(--ff-accent-secondary-text)]" />
                Daily Focus Goal
              </span>
              <span className="font-semibold text-[var(--ff-text-primary)]">
                {user.dailyFocusGoalHours}h
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {[4, 5, 6].map((hrs) => (
                <button
                  key={hrs}
                  type="button"
                  onClick={() => updateDailyFocusGoal(hrs)}
                  className={`rounded-lg border py-1 text-xs font-medium transition ${
                    user.dailyFocusGoalHours === hrs
                      ? 'border-[var(--ff-accent-secondary-border)] bg-[var(--ff-accent-secondary-soft)] text-[var(--ff-accent-secondary-text)]'
                      : 'border-[var(--ff-border)] bg-[var(--ff-bg-secondary)] text-[var(--ff-text-secondary)] hover:text-[var(--ff-text-primary)]'
                  }`}
                >
                  {hrs}h
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1 border-t border-[var(--ff-border-soft)] pt-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-[var(--ff-text-secondary)] transition hover:bg-[var(--ff-bg-secondary)] hover:text-[var(--ff-text-primary)]"
            >
              <span className="inline-flex items-center gap-2">
                {isDark ? (
                  <Sun className="h-3.5 w-3.5 text-[var(--ff-warning)]" />
                ) : (
                  <Moon className="h-3.5 w-3.5 text-[var(--ff-accent-primary-text)]" />
                )}
                <span>Appearance</span>
              </span>
              <span className="rounded-md border border-[var(--ff-border)] bg-[var(--ff-bg-secondary)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--ff-text-primary)]">
                {isDark ? 'Dark' : 'Light'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setOpen(false)
                navigate('/profile')
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-[var(--ff-text-secondary)] transition hover:bg-[var(--ff-bg-secondary)] hover:text-[var(--ff-text-primary)]"
            >
              <User className="h-3.5 w-3.5" />
              View Profile
            </button>
            <button
              type="button"
              onClick={async () => {
                setOpen(false)
                await logout()
                navigate('/login', { replace: true, state: { loggedOut: true } })
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-[var(--ff-danger)] transition hover:bg-[var(--ff-danger-soft)]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
