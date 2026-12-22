import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../../context/themeStore'

export function ThemeToggle({ variant = 'icon', className = '' }) {
  const { theme, toggleTheme, setTheme } = useTheme()
  const isDark = theme === 'dark'

  if (variant === 'segmented') {
    return (
      <div
        role="group"
        aria-label="Theme mode"
        className={`inline-flex rounded-xl border border-[var(--ff-border)] bg-[var(--ff-bg-input)] p-1 ${className}`}
      >
        <button
          type="button"
          onClick={() => setTheme('dark')}
          aria-pressed={isDark}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            isDark
              ? 'bg-[var(--ff-bg-card)] text-[var(--ff-text-primary)] shadow-sm'
              : 'text-[var(--ff-text-secondary)] hover:text-[var(--ff-text-primary)]'
          }`}
        >
          <Moon className="h-3.5 w-3.5" />
          <span>Dark</span>
        </button>
        <button
          type="button"
          onClick={() => setTheme('light')}
          aria-pressed={!isDark}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            !isDark
              ? 'bg-[var(--ff-bg-card)] text-[var(--ff-text-primary)] shadow-sm'
              : 'text-[var(--ff-text-secondary)] hover:text-[var(--ff-text-primary)]'
          }`}
        >
          <Sun className="h-3.5 w-3.5 text-[var(--ff-warning)]" />
          <span>Light</span>
        </button>
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--ff-border)] bg-[var(--ff-bg-secondary)] text-[var(--ff-text-secondary)] transition hover:border-[var(--ff-accent-primary-border)] hover:text-[var(--ff-text-primary)] ${className}`}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-[var(--ff-warning)]" />
      ) : (
        <Moon className="h-4 w-4 text-[var(--ff-accent-primary-text)]" />
      )}
    </button>
  )
}
