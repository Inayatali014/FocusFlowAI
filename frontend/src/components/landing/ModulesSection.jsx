import {
  BarChart3,
  Calendar,
  Check,
  CheckSquare,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import { CORE_MODULES } from '../../data/landingData'
import { Card } from '../ui/Card'

const ICON_MAP = {
  CheckSquare,
  Calendar,
  TrendingUp,
  Sparkles,
  BarChart3,
}

const ACCENT_STYLES = {
  violet:
    'border-[var(--ff-accent-primary-border)] bg-[var(--ff-accent-primary-soft)] text-[var(--ff-accent-primary-text)]',
  sky: 'border-[var(--ff-accent-secondary-border)] bg-[var(--ff-accent-secondary-soft)] text-[var(--ff-accent-secondary-text)]',
  success:
    'border-[var(--ff-success-border)] bg-[var(--ff-success-soft)] text-[var(--ff-success)]',
  warning:
    'border-[var(--ff-warning-border)] bg-[var(--ff-warning-soft)] text-[var(--ff-warning)]',
}

export function ModulesSection() {
  return (
    <section
      id="modules"
      className="border-t border-[var(--ff-border-soft)] bg-[var(--ff-bg-secondary)]/45 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold tracking-wider text-[var(--ff-accent-secondary-text)] uppercase">
            Core Modules
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--ff-text-primary)] sm:text-3xl">
            Five focused modules working as one system.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ff-text-secondary)] sm:text-base">
            Every module shares your tasks, calendar blocks, and focus
            preferences—eliminating duplicate entry and guesswork.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-6">
          {CORE_MODULES.map((mod, idx) => {
            const Icon = ICON_MAP[mod.iconName] || Sparkles
            const accentClass = ACCENT_STYLES[mod.accent] || ACCENT_STYLES.violet
            // Top row: 3 equal cards; bottom row: 2 wider balanced cards on lg screens
            const spanClass =
              idx < 3 ? 'lg:col-span-2' : 'lg:col-span-3'

            return (
              <Card
                key={mod.id}
                hover
                className={`flex flex-col justify-between p-6 ${spanClass}`}
              >
                <div>
                  <div
                    className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl border ${accentClass}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-semibold text-[var(--ff-text-primary)]">
                    {mod.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ff-text-secondary)]">
                    {mod.description}
                  </p>
                </div>

                <ul className="mt-5 space-y-2 border-t border-[var(--ff-border-soft)] pt-4">
                  {mod.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs text-[var(--ff-text-secondary)]"
                    >
                      <Check
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--ff-success)]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
