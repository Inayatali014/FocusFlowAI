import { ArrowDownRight, ArrowRight, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DashboardPreview } from './DashboardPreview'

export function HeroSection() {
  return (
    <section
      id="overview"
      className="relative overflow-hidden border-b border-[var(--ff-border-soft)] py-14 sm:py-20 lg:py-24"
    >
      {/* Subtle ambient accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/4 h-80 w-[520px] -translate-x-1/2 rounded-full bg-[#795BFF]/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 h-72 w-72 rounded-full bg-[#37B9E9]/10 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Copy */}
          <div className="space-y-6 text-center lg:col-span-5 lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--ff-accent-primary-border)] bg-[var(--ff-accent-primary-soft)] px-3 py-1 text-[11px] font-semibold tracking-wide text-[var(--ff-accent-primary-text)]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Work smarter. Focus deeper. Achieve more.</span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[var(--ff-text-primary)] sm:text-4xl lg:text-[42px] lg:leading-[1.15]">
              One calm workspace for tasks, schedules, and deep focus.
            </h1>

            <p className="mx-auto max-w-xl text-sm leading-relaxed text-[var(--ff-text-secondary)] sm:text-base lg:mx-0">
              FocusFlow AI brings together task prioritization, intelligent
              time-blocking, productivity insights, guided coaching, and
              workload balance—so you always know what matters next.
            </p>

            <div className="flex flex-col items-center justify-center gap-3 pt-1 sm:flex-row lg:justify-start">
              <Link
                to="/register"
                className="ff-btn-primary w-full px-6 py-3 text-sm sm:w-auto"
              >
                <span>Get Started</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#modules"
                className="ff-btn-secondary w-full px-6 py-3 text-sm sm:w-auto"
              >
                <span>Explore Features</span>
                <ArrowDownRight className="h-4 w-4 text-[var(--ff-text-secondary)]" />
              </a>
            </div>
          </div>

          {/* Product Preview */}
          <div className="lg:col-span-7">
            <DashboardPreview />
          </div>
        </div>
      </div>
    </section>
  )
}
