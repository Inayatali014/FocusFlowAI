import { Loader2 } from 'lucide-react'
import { BrandLogo } from '../common/BrandLogo'

export function AuthLoadingScreen({ message = 'Checking your session...' }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--ff-bg-main)] px-4 text-[var(--ff-text-primary)]">
      <div className="ff-card flex flex-col items-center gap-4 rounded-2xl px-8 py-7 text-center">
        <BrandLogo />
        <div className="flex items-center gap-2.5 text-xs font-medium text-[var(--ff-text-secondary)]">
          <Loader2 className="h-4 w-4 animate-spin text-[var(--ff-accent-primary)]" />
          <span>{message}</span>
        </div>
      </div>
    </div>
  )
}
