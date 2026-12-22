import { BenefitsSection } from '../../components/landing/BenefitsSection'
import { FinalCtaSection } from '../../components/landing/FinalCtaSection'
import { HeroSection } from '../../components/landing/HeroSection'
import { HowItWorksSection } from '../../components/landing/HowItWorksSection'
import { LandingFooter } from '../../components/landing/LandingFooter'
import { LandingNavbar } from '../../components/landing/LandingNavbar'
import { ModulesSection } from '../../components/landing/ModulesSection'
import { ProductIntroSection } from '../../components/landing/ProductIntroSection'

export function LandingPage() {
  return (
    <div className="min-h-screen w-full bg-[var(--ff-bg-main)] text-[var(--ff-text-primary)]">
      <LandingNavbar />
      <main>
        <HeroSection />
        <ProductIntroSection />
        <ModulesSection />
        <HowItWorksSection />
        <BenefitsSection />
        <FinalCtaSection />
      </main>
      <LandingFooter />
    </div>
  )
}
