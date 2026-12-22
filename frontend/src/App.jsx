import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import { PublicOnlyRoute } from './components/auth/PublicOnlyRoute'
import { RootRoute } from './components/auth/RootRoute'
import { AuthProvider } from './context/AuthContext'
import { FocusFlowProvider } from './context/FocusFlowContext'
import { ThemeProvider } from './context/ThemeContext'
import { AppLayout } from './layouts/AppLayout'
import { LoginPage } from './pages/Auth/LoginPage'
import { RegisterPage } from './pages/Auth/RegisterPage'
import { CoachPage } from './pages/Coach/CoachPage'
import { InsightsPage } from './pages/Insights/InsightsPage'
import { OverviewPage } from './pages/Overview/OverviewPage'
import { PlannerPage } from './pages/Planner/PlannerPage'
import { ProfilePage } from './pages/Profile/ProfilePage'
import { TasksPage } from './pages/Tasks/TasksPage'
import { WorkloadPage } from './pages/Workload/WorkloadPage'

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <FocusFlowProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<RootRoute />}>
                <Route index element={<OverviewPage />} />
              </Route>

              <Route element={<PublicOnlyRoute />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
              </Route>

              <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                  <Route path="/tasks" element={<TasksPage />} />
                  <Route path="/planner" element={<PlannerPage />} />
                  <Route path="/insights" element={<InsightsPage />} />
                  <Route path="/coach" element={<CoachPage />} />
                  <Route path="/workload" element={<WorkloadPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </FocusFlowProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
