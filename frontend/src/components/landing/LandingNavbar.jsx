import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LANDING_NAV_LINKS } from '../../data/landingData'
import { BrandLogo } from '../common/BrandLogo'
import { ThemeToggle } from '../common/ThemeToggle'

export function LandingNavbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--ff-border-soft)] bg-[var(--ff-bg-topbar)] backdrop-blur-md transition-colors">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a
          href="#overview"
          className="rounded-lg focus:outline-none"
          aria-label="FocusFlow AI Home"
        >
          <BrandLogo />
        </a>

        {/* Desktop navigation */}
        <nav
          aria-label="Primary landing navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {LANDING_NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-xs font-medium text-[var(--ff-text-secondary)] transition hover:bg-[var(--ff-bg-secondary)] hover:text-[var(--ff-text-primary)]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          <ThemeToggle />
          <Link to="/login" className="ff-btn-ghost px-3.5 py-2 text-xs">
            Sign In
          </Link>
          <Link to="/register" className="ff-btn-primary px-4 py-2 text-xs">
            Get Started
          </Link>
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="landing-mobile-menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--ff-border)] bg-[var(--ff-bg-secondary)] text-[var(--ff-text-secondary)] transition hover:text-[var(--ff-text-primary)]"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div
          id="landing-mobile-menu"
          className="border-t border-[var(--ff-border-soft)] bg-[var(--ff-bg-card)] px-4 pt-3 pb-4 shadow-lg md:hidden"
        >
          <nav
            aria-label="Mobile landing navigation"
            className="flex flex-col space-y-1"
          >
            {LANDING_NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--ff-text-secondary)] transition hover:bg-[var(--ff-bg-secondary)] hover:text-[var(--ff-text-primary)]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-[var(--ff-border-soft)] pt-4 sm:flex-row">
            <Link
              to="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="ff-btn-secondary w-full px-4 py-2.5 text-xs"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              onClick={() => setMobileMenuOpen(false)}
              className="ff-btn-primary w-full px-4 py-2.5 text-xs"
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
