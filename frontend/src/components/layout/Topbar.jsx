import { Menu, Plus, Search, X } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useFocusFlow } from '../../context/focusFlowStore'
import {
  getModuleByPathname,
  NAVIGATION_MODULES,
} from '../../data/navigationConfig'
import { useClickOutside } from '../../hooks/useClickOutside'
import { useKeyboardShortcut } from '../../hooks/useKeyboardShortcut'
import { ThemeToggle } from '../common/ThemeToggle'
import { NotificationsDropdown } from './NotificationsDropdown'
import { ProfileDropdown } from './ProfileDropdown'

export function Topbar({ onOpenMobileNav }) {
  const { searchQuery, setSearchQuery, setIsQuickAddOpen, tasks } =
    useFocusFlow()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const searchInputRef = useRef(null)
  const searchBoxRef = useRef(null)
  const [searchFocused, setSearchFocused] = useState(false)

  const currentModule = getModuleByPathname(pathname)

  useKeyboardShortcut(
    'k',
    (e) => {
      e.preventDefault()
      searchInputRef.current?.focus()
    },
    { metaOrCtrl: true }
  )

  useClickOutside(searchBoxRef, () => setSearchFocused(false), searchFocused)

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return { tasks: [], modules: [] }
    return {
      tasks: tasks
        .filter(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            t.category.toLowerCase().includes(q)
        )
        .slice(0, 4),
      modules: NAVIGATION_MODULES.filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.navLabel.toLowerCase().includes(q)
      ).slice(0, 3),
    }
  }, [searchQuery, tasks])

  const showSearchPopover = searchFocused && searchQuery.trim().length > 0

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--ff-border-soft)] bg-[var(--ff-bg-topbar)] backdrop-blur-md transition-colors">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--ff-border)] bg-[var(--ff-bg-secondary)] text-[var(--ff-text-secondary)] transition hover:text-[var(--ff-text-primary)] lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>
          <h1 className="truncate text-lg font-semibold tracking-tight text-[var(--ff-text-primary)] sm:text-xl">
            {currentModule.pageTitle}
          </h1>
        </div>

        {/* Search input */}
        <div
          ref={searchBoxRef}
          className="relative hidden max-w-md flex-1 md:block"
        >
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--ff-text-secondary)]" />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks or jump to a module..."
              aria-label="Search tasks and modules"
              className="w-full rounded-xl border border-[var(--ff-border)] bg-[var(--ff-bg-secondary)] py-2 pr-14 pl-10 text-xs text-[var(--ff-text-primary)] placeholder-[var(--ff-text-muted)] transition focus:border-[var(--ff-accent-primary)] focus:bg-[var(--ff-bg-card)] focus:outline-none"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 rounded-md p-1 text-[var(--ff-text-secondary)] hover:text-[var(--ff-text-primary)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-2.5 rounded-md border border-[var(--ff-border)] bg-[var(--ff-bg-card)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--ff-text-secondary)]">
                ⌘K
              </kbd>
            )}
          </div>

          {showSearchPopover && (
            <div className="ff-popover absolute top-full left-0 z-40 mt-2 w-full rounded-2xl p-2.5">
              {searchResults.tasks.length === 0 &&
              searchResults.modules.length === 0 ? (
                <p className="px-3 py-4 text-center text-xs text-[var(--ff-text-secondary)]">
                  No tasks or modules matching &ldquo;{searchQuery}&rdquo;
                </p>
              ) : (
                <div className="space-y-2.5">
                  {searchResults.tasks.length > 0 && (
                    <div>
                      <p className="px-2 pb-1 text-[10px] font-semibold tracking-wider text-[var(--ff-text-secondary)] uppercase">
                        Matching Tasks
                      </p>
                      <div className="space-y-1">
                        {searchResults.tasks.map((task) => (
                          <button
                            key={task.id}
                            type="button"
                            onClick={() => {
                              setSearchFocused(false)
                              if (pathname !== '/') navigate('/')
                            }}
                            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition hover:bg-[var(--ff-bg-secondary)]"
                          >
                            <span className="truncate font-medium text-[var(--ff-text-primary)]">
                              {task.title}
                            </span>
                            <span className="ml-2 shrink-0 text-[10px] font-semibold text-[var(--ff-accent-secondary-text)]">
                              {task.priority}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.modules.length > 0 && (
                    <div>
                      <p className="px-2 pb-1 text-[10px] font-semibold tracking-wider text-[var(--ff-text-secondary)] uppercase">
                        Modules
                      </p>
                      <div className="space-y-1">
                        {searchResults.modules.map((mod) => (
                          <button
                            key={mod.id}
                            type="button"
                            onClick={() => {
                              setSearchFocused(false)
                              setSearchQuery('')
                              navigate(mod.path)
                            }}
                            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition hover:bg-[var(--ff-bg-secondary)]"
                          >
                            <span className="font-medium text-[var(--ff-text-primary)]">
                              {mod.title}
                            </span>
                            <span className="text-[10px] text-[var(--ff-text-secondary)]">
                              Jump →
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <ThemeToggle />

          <NotificationsDropdown />

          <button
            type="button"
            onClick={() => setIsQuickAddOpen(true)}
            className="ff-btn-primary h-9 px-3 text-xs sm:px-3.5"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Quick add</span>
          </button>

          <ProfileDropdown />
        </div>
      </div>

      {/* Compact mobile search bar */}
      <div className="border-t border-[var(--ff-border-soft)] px-4 py-2 md:hidden">
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[var(--ff-text-secondary)]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks or jump to a module..."
            aria-label="Search tasks"
            className="w-full rounded-xl border border-[var(--ff-border)] bg-[var(--ff-bg-secondary)] py-1.5 pr-8 pl-8 text-xs text-[var(--ff-text-primary)] placeholder-[var(--ff-text-muted)] focus:border-[var(--ff-accent-primary)] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear mobile search"
              className="absolute right-2.5 text-[var(--ff-text-secondary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
