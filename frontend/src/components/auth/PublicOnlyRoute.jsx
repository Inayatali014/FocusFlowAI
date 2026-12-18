import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/authStore'
import { AuthLoadingScreen } from './AuthLoadingScreen'

export function PublicOnlyRoute() {
  const { isAuthenticated, isAuthLoading } = useAuth()
  const location = useLocation()

  if (isAuthLoading) {
    return <AuthLoadingScreen message="Checking your FocusFlow session..." />
  }

  if (isAuthenticated) {
    const redirectTo = location.state?.from?.pathname || '/'
    return <Navigate to={redirectTo} replace />
  }

  return <Outlet />
}
