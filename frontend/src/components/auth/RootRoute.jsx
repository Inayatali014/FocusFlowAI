import { useAuth } from '../../context/authStore'
import { AppLayout } from '../../layouts/AppLayout'
import { LandingPage } from '../../pages/Landing/LandingPage'
import { AuthLoadingScreen } from './AuthLoadingScreen'

/**
 * Renders the public LandingPage for unauthenticated visitors and preserves
 * the existing AppLayout (Overview Dashboard) at "/" for authenticated users.
 */
export function RootRoute() {
  const { isAuthenticated, isAuthLoading } = useAuth()

  if (isAuthLoading) {
    return <AuthLoadingScreen message="Loading FocusFlow AI..." />
  }

  return isAuthenticated ? <AppLayout /> : <LandingPage />
}
