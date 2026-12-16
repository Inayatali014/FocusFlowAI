import { TrendingUp } from 'lucide-react'
import { ComingSoonPage } from '../../components/common/ComingSoonPage'
import { NAVIGATION_MODULES } from '../../data/navigationConfig'

export function InsightsPage() {
  const mod = NAVIGATION_MODULES.find((m) => m.id === 'insights')
  return (
    <ComingSoonPage
      moduleNumber={4}
      title={mod.title}
      purpose={mod.purpose}
      icon={TrendingUp}
      plannedFeatures={mod.plannedFeatures}
    />
  )
}
