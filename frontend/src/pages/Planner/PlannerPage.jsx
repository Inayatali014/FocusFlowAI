import { Calendar } from 'lucide-react'
import { ComingSoonPage } from '../../components/common/ComingSoonPage'
import { NAVIGATION_MODULES } from '../../data/navigationConfig'

export function PlannerPage() {
  const mod = NAVIGATION_MODULES.find((m) => m.id === 'planner')
  return (
    <ComingSoonPage
      moduleNumber={3}
      title={mod.title}
      purpose={mod.purpose}
      icon={Calendar}
      plannedFeatures={mod.plannedFeatures}
    />
  )
}
