import { Compass, Focus, FolderKanban, ShieldCheck } from 'lucide-react'
import { BENEFITS_LIST } from '../../data/landingData'
import { Card } from '../ui/Card'

const ICON_MAP = {
  FolderKanban,
  Focus,
  Compass,
  ShieldCheck,
}

export function BenefitsSection() {
  return (
    <section
      id="benefits"
      className="border-t border-[var(--ff-border-soft)] bg-[var(--ff-bg-secondary)]/45 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-4">
            <p className="text-[11px] font-semibold tracking-wider text-[var(--ff-accent-secondary-text)] uppercase">
              Practical Benefits
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-[var(--ff-text-primary)] sm:text-3xl">
              Designed for calm, deliberate workdays.
            </h2>
            <p className="text-sm leading-relaxed text-[var(--ff-text-secondary)]">
              FocusFlow AI focuses on clarity over noise—giving you the context
              to organize thoughtfully, protect deep work, and avoid avoidable
              overload.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-8">
            {BENEFITS_LIST.map((benefit) => {
              const Icon = ICON_MAP[benefit.iconName] || Focus
              return (
                <Card key={benefit.id} className="p-6">
                  <div className="mb-3.5 flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--ff-border)] bg-[var(--ff-bg-secondary)] text-[var(--ff-accent-secondary-text)]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-semibold text-[var(--ff-text-primary)]">
                    {benefit.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ff-text-secondary)]">
                    {benefit.description}
                  </p>
                </Card>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
