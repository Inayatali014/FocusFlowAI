import { Sparkles } from 'lucide-react'
import { ComingSoonPage } from '../../components/common/ComingSoonPage'
import { NAVIGATION_MODULES } from '../../data/navigationConfig'

export function CoachPage() {
  const mod = NAVIGATION_MODULES.find((m) => m.id === 'coach')
  return (
    <ComingSoonPage
      moduleNumber={5}
      title={mod.title}
      purpose={mod.purpose}
      icon={Sparkles}
      plannedFeatures={mod.plannedFeatures}
    />
  )
}
