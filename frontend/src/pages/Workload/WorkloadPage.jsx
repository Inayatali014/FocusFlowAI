import { BarChart3 } from 'lucide-react'
import { ComingSoonPage } from '../../components/common/ComingSoonPage'
import { NAVIGATION_MODULES } from '../../data/navigationConfig'

export function WorkloadPage() {
  const mod = NAVIGATION_MODULES.find((m) => m.id === 'workload')
  return (
    <ComingSoonPage
      moduleNumber={6}
      title={mod.title}
      purpose={mod.purpose}
      icon={BarChart3}
      plannedFeatures={mod.plannedFeatures}
    />
  )
}
