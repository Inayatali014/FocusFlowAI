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
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#37B9E9]/30 bg-[#37B9E9]/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-[#37B9E9] uppercase">
              <Clock className="h-3.5 w-3.5" />
              Module {moduleNumber} · Coming Soon
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#795BFF]/30 bg-[#795BFF]/15 text-[#A794FF]">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-[#F5F6FC]">
                {title}
              </h2>
            </div>
            <p className="max-w-2xl text-sm leading-relaxed text-[#9BA4BE]">
              {purpose}
            </p>
          </div>

          <Link
            to="/"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl border border-[#303750] bg-[#191E32] px-4 py-2.5 text-xs font-semibold text-[#F5F6FC] transition hover:border-[#795BFF]/50 hover:bg-[#795BFF]/15"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Overview
          </Link>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card className="p-6">
          <h3 className="text-sm font-semibold text-[#F5F6FC]">
            Planned Capabilities
          </h3>
          <p className="mt-1 text-xs text-[#9BA4BE]">
            Scheduled for upcoming FocusFlow AI development milestones.
          </p>
          <ul className="mt-4 space-y-3">
            {plannedFeatures.map((feature) => (
              <li
                key={feature}
                className="flex items-start gap-2.5 text-sm text-[#F5F6FC]/90"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#27C990]" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="flex flex-col justify-between p-6">
          <div>
            <h3 className="text-sm font-semibold text-[#F5F6FC]">
              Architecture Ready
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#9BA4BE]">
              This module already shares the FocusFlow AI navigation shell,
              global task state, search command bar, and quick-add workflow.
              Full interactive views and backend API bindings will plug directly
              into this route.
            </p>
          </div>
          <div className="mt-6 rounded-xl border border-[#303750] bg-[#191E32]/80 p-3.5 text-xs text-[#9BA4BE]">
            <span className="font-semibold text-[#37B9E9]">Tip:</span> Use{' '}
            <span className="font-semibold text-[#F5F6FC]">+ Quick add</span> in
            the topbar from any page to capture tasks into your Overview
            command center.
          </div>
        </Card>
      </div>
    </div>
  )
}
