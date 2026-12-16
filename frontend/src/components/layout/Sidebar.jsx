import {
  BarChart3,
  Calendar,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useFocusFlow } from '../../context/focusFlowStore'
import { NAVIGATION_MODULES } from '../../data/navigationConfig'
import { formatTimerSeconds } from '../../utils/dateUtils'
import { BrandLogo } from '../common/BrandLogo'

const ICON_MAP = {
  LayoutGrid,
  CheckSquare,
  Calendar,
  TrendingUp,
  Sparkles,
  BarChart3,
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const { focusModeActive, toggleFocusMode, activeFocusSession } =
    useFocusFlow()

  const navContent = (isMobile = false) => {
    const isCollapsed = isMobile ? false : collapsed
    return (
      <div className="flex h-full flex-col justify-between bg-[#14182B] px-3 py-5">
        <div>
          <div
            className={`mb-7 flex items-center ${isCollapsed ? 'justify-center' : 'justify-between px-1.5'}`}
          >
            <NavLink
              to="/"
              onClick={isMobile ? onCloseMobile : undefined}
              className="focus:outline-none"
              aria-label="FocusFlow AI Home"
            >
              <BrandLogo collapsed={isCollapsed} />
            </NavLink>

            {isMobile ? (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-[#9BA4BE] transition hover:bg-[#1D233A] hover:text-[#F5F6FC]"
              >
                <X className="h-5 w-5" />
              </button>
            ) : (
              !isCollapsed && (
                <button
                  type="button"
                  onClick={onToggleCollapse}
                  aria-label="Collapse sidebar"
                  title="Collapse sidebar"
                  className="hidden rounded-lg p-1.5 text-[#9BA4BE] transition hover:bg-[#1D233A] hover:text-[#F5F6FC] lg:inline-flex"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              )
            )}
          </div>

          {!isMobile && isCollapsed && (
            <div className="mb-4 flex justify-center">
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Expand sidebar"
                title="Expand sidebar"
                className="rounded-lg border border-[#303750] bg-[#191E32] p-1.5 text-[#9BA4BE] transition hover:border-[#795BFF]/50 hover:text-[#F5F6FC]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          <nav aria-label="Main modules" className="space-y-1.5">
            {NAVIGATION_MODULES.map((item) => {
              const Icon = ICON_MAP[item.iconName] || LayoutGrid
              return (
                <NavLink
                  key={item.id}
                  to={item.path}
                  end={item.path === '/'}
                  onClick={isMobile ? onCloseMobile : undefined}
                  title={isCollapsed ? item.title : undefined}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-all ${
                      isCollapsed ? 'justify-center px-2' : ''
                    } ${
                      isActive
                        ? 'border border-[#795BFF]/30 bg-gradient-to-r from-[#795BFF]/20 via-[#795BFF]/12 to-transparent text-[#F5F6FC] shadow-sm shadow-[#795BFF]/10'
                        : 'border border-transparent text-[#9BA4BE] hover:bg-[#1D233A]/70 hover:text-[#F5F6FC]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                          isActive
                            ? 'text-[#9A85FF]'
                            : 'text-[#848EA9] group-hover:text-[#F5F6FC]'
                        }`}
                      />
                      {!isCollapsed && (
                        <span className="truncate">{item.navLabel}</span>
                      )}
                    </>
                  )}
                </NavLink>
              )
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-[#303750]/60 pt-4">
          <button
            type="button"
            onClick={toggleFocusMode}
            title="Toggle Focus Mode indicator"
            className={`flex w-full items-center rounded-xl border border-[#303750]/70 bg-[#191E32]/75 px-3 py-2.5 text-left transition hover:border-[#795BFF]/40 ${
              isCollapsed ? 'justify-center px-2' : 'justify-between'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  focusModeActive
                    ? 'bg-[#27C990] shadow-[0_0_8px_#27C990]'
                    : 'bg-[#9BA4BE]/40'
                }`}
              />
              {!isCollapsed && (
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-[#F5F6FC]">
                    {activeFocusSession ? 'Focus Active' : 'Focus Mode'}
                  </div>
                  <div className="truncate text-[11px] text-[#9BA4BE]">
                    {activeFocusSession
                      ? formatTimerSeconds(activeFocusSession.remainingSeconds)
                      : focusModeActive
                        ? 'Notifications shielded'
                        : 'Paused'}
                  </div>
                </div>
              )}
            </div>
            {!isCollapsed && (
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                  focusModeActive
                    ? 'bg-[#27C990]/15 text-[#27C990]'
                    : 'bg-[#303750]/60 text-[#9BA4BE]'
                }`}
              >
                {focusModeActive ? 'ON' : 'OFF'}
              </span>
            )}
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-[#303750]/70 bg-[#14182B] transition-all duration-200 lg:block ${
          collapsed ? 'w-[76px]' : 'w-[244px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{navContent(false)}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#090B15]/75 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-[260px] border-r border-[#303750] bg-[#14182B] shadow-2xl">
            {navContent(true)}
          </aside>
        </div>
      )}
    </>
  )
}
