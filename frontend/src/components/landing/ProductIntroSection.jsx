import { Layers, Scale, Target } from 'lucide-react'
import { INTRO_HIGHLIGHTS } from '../../data/landingData'
import { Card } from '../ui/Card'

const ICON_MAP = {
  Layers,
  Target,
  Scale,
}

export function ProductIntroSection() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold tracking-wider text-[var(--ff-accent-secondary-text)] uppercase">
            Why FocusFlow AI
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--ff-text-primary)] sm:text-3xl">
            Stop juggling disconnected productivity tools.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ff-text-secondary)] sm:text-base">
            When tasks live in one app, meetings in another, and workload limits
            nowhere at all, planning your day feels like extra work. FocusFlow
            AI connects them into a single, clear view.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {INTRO_HIGHLIGHTS.map((item) => {
            const Icon = ICON_MAP[item.iconName] || Layers
            return (
              <Card key={item.id} className="p-6">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--ff-accent-primary-border)] bg-[var(--ff-accent-primary-soft)] text-[var(--ff-accent-primary-text)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-base font-semibold text-[var(--ff-text-primary)]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ff-text-secondary)]">
                  {item.description}
                </p>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
