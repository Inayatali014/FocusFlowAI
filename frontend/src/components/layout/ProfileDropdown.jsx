import { ChevronDown, Gauge, LogOut, Target, User } from 'lucide-react'
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/authStore'
import { useFocusFlow } from '../../context/focusFlowStore'
import { useClickOutside } from '../../hooks/useClickOutside'
import { useKeyboardShortcut } from '../../hooks/useKeyboardShortcut'

export function ProfileDropdown() {
  const { user, updateDailyFocusGoal } = useFocusFlow()
  const { logout } = useAuth()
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
        className="flex items-center gap-2.5 rounded-xl border border-transparent px-1.5 py-1 transition hover:border-[#303750] hover:bg-[#191E32]"
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#795BFF]/40 bg-gradient-to-br from-[#795BFF]/30 to-[#37B9E9]/20 text-xs font-bold text-[#F5F6FC]">
          {user.initials}
        </div>
        <div className="hidden text-left sm:block">
          <div className="text-xs font-semibold leading-tight text-[#F5F6FC]">
            {user.name}
          </div>
          <div className="text-[11px] leading-tight text-[#9BA4BE]">
            {user.role}
          </div>
        </div>
        <ChevronDown className="hidden h-3.5 w-3.5 text-[#9BA4BE] sm:block" />
      </button>

      {open && (
        <div className="ff-card absolute right-0 z-40 mt-2 w-64 rounded-2xl border border-[#303750] p-3 shadow-2xl">
          <div className="border-b border-[#303750]/80 pb-3">
            <p className="text-xs font-semibold text-[#F5F6FC]">{user.name}</p>
            <p className="text-[11px] text-[#9BA4BE]">{user.email}</p>
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-[#795BFF]/15 px-2 py-0.5 text-[10px] font-medium text-[#B8A8FF]">
              <Target className="h-3 w-3" />
              Peak: {user.peakWindow}
            </div>
          </div>

          <div className="my-2.5 space-y-1.5">
            <div className="flex items-center justify-between px-1 text-[11px] text-[#9BA4BE]">
              <span className="inline-flex items-center gap-1.5">
                <Gauge className="h-3.5 w-3.5 text-[#37B9E9]" />
                Daily Focus Goal
              </span>
              <span className="font-semibold text-[#F5F6FC]">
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
                      ? 'border-[#37B9E9]/50 bg-[#37B9E9]/15 text-[#37B9E9]'
                      : 'border-[#303750] bg-[#191E32] text-[#9BA4BE] hover:text-[#F5F6FC]'
                  }`}
                >
                  {hrs}h
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1 border-t border-[#303750]/80 pt-2">
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                navigate('/profile')
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-[#9BA4BE] transition hover:bg-[#191E32] hover:text-[#F5F6FC]"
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
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-[#F16B78] transition hover:bg-[#F16B78]/10"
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
