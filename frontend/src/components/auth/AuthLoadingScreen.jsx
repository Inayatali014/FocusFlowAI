import { Loader2 } from 'lucide-react'
import { BrandLogo } from '../common/BrandLogo'

export function AuthLoadingScreen({ message = 'Checking your session...' }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#101322] px-4 text-[#F5F6FC]">
      <div className="ff-card flex flex-col items-center gap-4 rounded-2xl border border-[#303750] px-8 py-7 text-center">
        <BrandLogo />
        <div className="flex items-center gap-2.5 text-xs font-medium text-[#9BA4BE]">
          <Loader2 className="h-4 w-4 animate-spin text-[#795BFF]" />
          <span>{message}</span>
        </div>
      </div>
    </div>
  )
}
