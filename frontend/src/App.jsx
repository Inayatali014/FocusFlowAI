import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { FocusFlowProvider } from './context/FocusFlowContext'
import { AppLayout } from './layouts/AppLayout'
import { CoachPage } from './pages/Coach/CoachPage'
import { InsightsPage } from './pages/Insights/InsightsPage'
import { OverviewPage } from './pages/Overview/OverviewPage'
import { PlannerPage } from './pages/Planner/PlannerPage'
import { TasksPage } from './pages/Tasks/TasksPage'
import { WorkloadPage } from './pages/Workload/WorkloadPage'

export function App() {
  return (
    <FocusFlowProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<OverviewPage />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/planner" element={<PlannerPage />} />
            <Route path="/insights" element={<InsightsPage />} />
            <Route path="/coach" element={<CoachPage />} />
            <Route path="/workload" element={<WorkloadPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </FocusFlowProvider>
  )
}

export default App
