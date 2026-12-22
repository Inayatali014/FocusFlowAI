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
      <div className="flex h-full flex-col justify-between bg-[var(--ff-bg-sidebar)] px-3 py-5 transition-colors">
        <div>
          <div
            className={`mb-7 flex items-center ${isCollapsed ? 'justify-center' : 'justify-between px-1.5'}`}
          >
            <NavLink
              to="/"
              onClick={isMobile ? onCloseMobile : undefined}
              className="rounded-lg focus:outline-none"
              aria-label="FocusFlow AI Home"
            >
              <BrandLogo collapsed={isCollapsed} />
            </NavLink>

            {isMobile ? (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="ff-btn-ghost p-1.5"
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
                  className="ff-btn-ghost hidden p-1.5 lg:inline-flex"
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
                className="rounded-lg border border-[var(--ff-border)] bg-[var(--ff-bg-secondary)] p-1.5 text-[var(--ff-text-secondary)] transition hover:border-[var(--ff-accent-primary-border)] hover:text-[var(--ff-text-primary)]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          <nav aria-label="Main modules" className="space-y-1">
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
                        ? 'border border-[var(--ff-accent-primary-border)] bg-[var(--ff-accent-primary-soft)] text-[var(--ff-text-primary)]'
                        : 'border border-transparent text-[var(--ff-text-secondary)] hover:bg-[var(--ff-bg-secondary)] hover:text-[var(--ff-text-primary)]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                          isActive
                            ? 'text-[var(--ff-accent-primary-text)]'
                            : 'text-[var(--ff-text-muted)] group-hover:text-[var(--ff-text-primary)]'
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

        <div className="space-y-2 border-t border-[var(--ff-border-soft)] pt-4">
          <button
            type="button"
            onClick={toggleFocusMode}
            title="Toggle Focus Mode indicator"
            className={`flex w-full items-center rounded-xl border border-[var(--ff-border-soft)] bg-[var(--ff-bg-secondary)] px-3 py-2.5 text-left transition hover:border-[var(--ff-accent-primary-border)] ${
              isCollapsed ? 'justify-center px-2' : 'justify-between'
            }`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  focusModeActive
                    ? 'bg-[var(--ff-success)] shadow-[0_0_8px_var(--ff-success)]'
                    : 'bg-[var(--ff-text-muted)]/45'
                }`}
              />
              {!isCollapsed && (
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-[var(--ff-text-primary)]">
                    {activeFocusSession ? 'Focus Active' : 'Focus Mode'}
                  </div>
                  <div className="truncate text-[11px] text-[var(--ff-text-secondary)]">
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
                    ? 'bg-[var(--ff-success-soft)] text-[var(--ff-success)]'
                    : 'bg-[var(--ff-bg-muted)] text-[var(--ff-text-secondary)]'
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
        className={`hidden shrink-0 border-r border-[var(--ff-border)] bg-[var(--ff-bg-sidebar)] transition-all duration-200 lg:block ${
          collapsed ? 'w-[76px]' : 'w-[244px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{navContent(false)}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[var(--ff-bg-overlay)] backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-[260px] border-r border-[var(--ff-border)] bg-[var(--ff-bg-sidebar)] shadow-2xl">
            {navContent(true)}
          </aside>
        </div>
      )}
    </>
  )
}
