import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/authStore'
import { AuthLoadingScreen } from './AuthLoadingScreen'

export function ProtectedRoute() {
  const { isAuthenticated, isAuthLoading } = useAuth()
  const location = useLocation()

  if (isAuthLoading) {
    return <AuthLoadingScreen message="Restoring your FocusFlow session..." />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}
