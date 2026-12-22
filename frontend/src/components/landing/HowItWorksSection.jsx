import { HOW_IT_WORKS_STEPS } from '../../data/landingData'
import { Card } from '../ui/Card'

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-t border-[var(--ff-border-soft)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold tracking-wider text-[var(--ff-accent-secondary-text)] uppercase">
            How It Works
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--ff-text-primary)] sm:text-3xl">
            From scattered list to focused execution.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ff-text-secondary)] sm:text-base">
            Each step feeds directly into the next, creating a calm daily loop
            that helps you plan with clarity and adjust quickly.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS_STEPS.map((item) => (
            <Card key={item.step} className="relative flex flex-col p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-lg font-bold text-[var(--ff-accent-primary-text)]">
                  {item.step}
                </span>
                <span className="rounded-md bg-[var(--ff-bg-secondary)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ff-text-secondary)]">
                  Step
                </span>
              </div>

              <h3 className="mt-4 text-base font-semibold text-[var(--ff-text-primary)]">
                {item.title}
              </h3>

              <p className="mt-1 text-[11px] font-semibold text-[var(--ff-accent-secondary-text)]">
                {item.moduleLabel}
              </p>

              <p className="mt-2.5 text-sm leading-relaxed text-[var(--ff-text-secondary)]">
                {item.description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
