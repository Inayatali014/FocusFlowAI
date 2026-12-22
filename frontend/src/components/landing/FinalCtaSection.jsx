import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from '../ui/Card'

export function FinalCtaSection() {
  return (
    <section className="border-t border-[var(--ff-border-soft)] py-16 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Card className="ff-welcome-gradient p-8 text-center sm:p-12">
          <p className="text-[11px] font-semibold tracking-wider text-[var(--ff-accent-secondary-text)] uppercase">
            Get Started
          </p>
          <h2 className="mx-auto mt-2 max-w-xl text-2xl font-bold tracking-tight text-[var(--ff-text-primary)] sm:text-3xl">
            Work smarter. Focus deeper. Achieve more.
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[var(--ff-text-secondary)] sm:text-base">
            Create your FocusFlow AI account to bring tasks, schedules, and
            focus awareness into one clean workspace.
          </p>

          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/register"
              className="ff-btn-primary w-full px-6 py-3 text-sm sm:w-auto"
            >
              <span>Create Your Account</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/login"
              className="ff-btn-secondary w-full px-6 py-3 text-sm sm:w-auto"
            >
              Sign In
            </Link>
          </div>
        </Card>
      </div>
    </section>
  )
}
