import { ArrowLeft, CheckCircle2, Clock, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from '../ui/Card'

export function ComingSoonPage({
  title,
  purpose,
  icon: Icon = Sparkles,
  plannedFeatures = [],
  moduleNumber,
}) {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Card className="ff-welcome-gradient p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--ff-accent-secondary-border)] bg-[var(--ff-accent-secondary-soft)] px-3 py-1 text-[11px] font-semibold tracking-wider text-[var(--ff-accent-secondary-text)] uppercase">
              <Clock className="h-3.5 w-3.5" />
              Module {moduleNumber} · Coming Soon
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--ff-accent-primary-border)] bg-[var(--ff-accent-primary-soft)] text-[var(--ff-accent-primary-text)]">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-[var(--ff-text-primary)]">
                {title}
              </h2>
            </div>
            <p className="max-w-2xl text-sm leading-relaxed text-[var(--ff-text-secondary)]">
              {purpose}
            </p>
          </div>

          <Link
            to="/"
            className="ff-btn-secondary shrink-0 self-start px-4 py-2.5 text-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Overview
          </Link>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Card className="p-6">
          <h3 className="text-sm font-semibold text-[var(--ff-text-primary)]">
            Planned Capabilities
          </h3>
          <p className="mt-1 text-xs text-[var(--ff-text-secondary)]">
            Scheduled for upcoming FocusFlow AI releases.
          </p>
          <ul className="mt-4 space-y-3">
            {plannedFeatures.map((feature) => (
              <li
                key={feature}
                className="flex items-start gap-2.5 text-sm text-[var(--ff-text-primary)]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ff-success)]" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="flex flex-col justify-between p-6">
          <div>
            <h3 className="text-sm font-semibold text-[var(--ff-text-primary)]">
              Ready in Workspace
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[var(--ff-text-secondary)]">
              This route is connected to the FocusFlow AI navigation shell,
              search command bar, and quick-add task workflow so your daily
              capture flows seamlessly into Overview.
            </p>
          </div>
          <div className="ff-subsurface mt-6 rounded-xl p-3.5 text-xs text-[var(--ff-text-secondary)]">
            <span className="font-semibold text-[var(--ff-accent-secondary-text)]">
              Tip:
            </span>{' '}
            Use{' '}
            <span className="font-semibold text-[var(--ff-text-primary)]">
              + Quick add
            </span>{' '}
            in the header from any page to capture tasks immediately.
          </div>
        </Card>
      </div>
    </div>
  )
}
