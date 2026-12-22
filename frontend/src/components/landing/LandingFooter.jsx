import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LANDING_NAV_LINKS } from '../../data/landingData'
import { BrandLogo } from '../common/BrandLogo'

export function LandingFooter() {
  const [year] = useState(() => new Date().getFullYear())

  return (
    <footer className="border-t border-[var(--ff-border-soft)] bg-[var(--ff-bg-sidebar)] py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2.5">
            <a href="#overview" className="inline-block rounded-lg">
              <BrandLogo />
            </a>
            <p className="max-w-xs text-xs leading-relaxed text-[var(--ff-text-secondary)]">
              Work smarter. Focus deeper. Achieve more. Tasks, scheduling,
              insights, and workload clarity in one workspace.
            </p>
          </div>

          <div className="flex flex-wrap gap-10 text-xs">
            <div className="space-y-2.5">
              <p className="font-semibold text-[var(--ff-text-primary)]">
                Explore
              </p>
              <ul className="space-y-2">
                {LANDING_NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="text-[var(--ff-text-secondary)] transition hover:text-[var(--ff-text-primary)]"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="font-semibold text-[var(--ff-text-primary)]">
                Account
              </p>
              <ul className="space-y-2">
                <li>
                  <Link
                    to="/login"
                    className="text-[var(--ff-text-secondary)] transition hover:text-[var(--ff-text-primary)]"
                  >
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link
                    to="/register"
                    className="text-[var(--ff-text-secondary)] transition hover:text-[var(--ff-text-primary)]"
                  >
                    Get Started
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-[var(--ff-border-soft)] pt-6 text-center text-xs text-[var(--ff-text-muted)] sm:text-left">
          © {year} FocusFlow AI. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
