import { Menu, Plus, Search, Sparkles, X } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useFocusFlow } from '../../context/focusFlowStore'
import {
  getModuleByPathname,
  NAVIGATION_MODULES,
} from '../../data/navigationConfig'
import { useClickOutside } from '../../hooks/useClickOutside'
import { useKeyboardShortcut } from '../../hooks/useKeyboardShortcut'
import { NotificationsDropdown } from './NotificationsDropdown'
import { ProfileDropdown } from './ProfileDropdown'

export function Topbar({ onOpenMobileNav }) {
  const {
    searchQuery,
    setSearchQuery,
    setIsQuickAddOpen,
    tasks,
    focusModeActive,
    toggleFocusMode,
  } = useFocusFlow()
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
    <header className="sticky top-0 z-30 border-b border-[#303750]/65 bg-[#101322]/90 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#303750] bg-[#191E32] text-[#9BA4BE] transition hover:text-[#F5F6FC] lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>
          <h1 className="truncate text-lg font-semibold tracking-tight text-[#F5F6FC] sm:text-xl">
            {currentModule.pageTitle}
          </h1>
        </div>

        {/* Search input */}
        <div
          ref={searchBoxRef}
          className="relative hidden max-w-md flex-1 md:block"
        >
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#9BA4BE]" />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks, insights, or ask AI..."
              aria-label="Search tasks and modules"
              className="w-full rounded-xl border border-[#303750] bg-[#191E32]/85 py-2 pr-14 pl-10 text-xs text-[#F5F6FC] placeholder-[#9BA4BE]/80 transition focus:border-[#795BFF] focus:bg-[#191E32] focus:outline-none"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 rounded-md p-1 text-[#9BA4BE] hover:text-[#F5F6FC]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-2.5 rounded-md border border-[#303750] bg-[#101322] px-1.5 py-0.5 text-[10px] font-medium text-[#9BA4BE]">
                ⌘K
              </kbd>
            )}
          </div>

          {showSearchPopover && (
            <div className="ff-card absolute top-full left-0 z-40 mt-2 w-full rounded-2xl border border-[#303750] p-2.5 shadow-2xl">
              {searchResults.tasks.length === 0 &&
              searchResults.modules.length === 0 ? (
                <p className="px-3 py-4 text-center text-xs text-[#9BA4BE]">
                  No tasks or modules matching &ldquo;{searchQuery}&rdquo;
                </p>
              ) : (
                <div className="space-y-2.5">
                  {searchResults.tasks.length > 0 && (
                    <div>
                      <p className="px-2 pb-1 text-[10px] font-semibold tracking-wider text-[#9BA4BE] uppercase">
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
                            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition hover:bg-[#1D233A]"
                          >
                            <span className="truncate font-medium text-[#F5F6FC]">
                              {task.title}
                            </span>
                            <span className="ml-2 shrink-0 text-[10px] text-[#37B9E9]">
                              {task.priority}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.modules.length > 0 && (
                    <div>
                      <p className="px-2 pb-1 text-[10px] font-semibold tracking-wider text-[#9BA4BE] uppercase">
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
                            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition hover:bg-[#1D233A]"
                          >
                            <span className="font-medium text-[#F5F6FC]">
                              {mod.title}
                            </span>
                            <span className="text-[10px] text-[#9BA4BE]">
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
          <button
            type="button"
            onClick={toggleFocusMode}
            title={
              focusModeActive ? 'Focus Mode Active' : 'Enable Focus Mode'
            }
            aria-label="Toggle Focus Mode"
            className={`hidden h-9 w-9 items-center justify-center rounded-xl border transition sm:inline-flex ${
              focusModeActive
                ? 'border-[#37B9E9]/40 bg-[#37B9E9]/12 text-[#37B9E9]'
                : 'border-[#303750] bg-[#191E32] text-[#9BA4BE] hover:text-[#F5F6FC]'
            }`}
          >
            <Sparkles className="h-4 w-4" />
          </button>

          <NotificationsDropdown />

          <button
            type="button"
            onClick={() => setIsQuickAddOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#795BFF] to-[#6847F5] px-3 text-xs font-semibold text-[#F5F6FC] shadow-md shadow-[#795BFF]/25 transition hover:brightness-110 sm:px-3.5"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Quick add</span>
          </button>

          <ProfileDropdown />
        </div>
      </div>

      {/* Compact mobile search bar */}
      <div className="border-t border-[#303750]/50 px-4 py-2 md:hidden">
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#9BA4BE]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks, insights, or ask AI..."
            aria-label="Search tasks"
            className="w-full rounded-xl border border-[#303750] bg-[#191E32] py-1.5 pr-8 pl-8 text-xs text-[#F5F6FC] placeholder-[#9BA4BE]/80 focus:border-[#795BFF] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear mobile search"
              className="absolute right-2.5 text-[#9BA4BE]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
