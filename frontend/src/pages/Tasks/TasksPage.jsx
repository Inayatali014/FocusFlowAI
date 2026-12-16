import { CheckSquare } from 'lucide-react'
import { ComingSoonPage } from '../../components/common/ComingSoonPage'
import { NAVIGATION_MODULES } from '../../data/navigationConfig'

export function TasksPage() {
  const mod = NAVIGATION_MODULES.find((m) => m.id === 'tasks')
  return (
    <ComingSoonPage
      moduleNumber={2}
      title={mod.title}
      purpose={mod.purpose}
      icon={CheckSquare}
      plannedFeatures={mod.plannedFeatures}
    />
  )
}
