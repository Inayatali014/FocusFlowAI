import { useCallback, useEffect, useState } from 'react'
import { authApi, userApi } from '../services/apiClient'
import { AuthContext } from './authStore'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isAuthLoading, setIsAuthLoading] = useState(true)
  const [authError, setAuthError] = useState(null)
  const [justLoggedOut, setJustLoggedOut] = useState(false)

  const restoreSession = useCallback(async () => {
    setIsAuthLoading(true)
    try {
      const data = await authApi.getMe()
      setUser(data?.user || null)
      setAuthError(null)
    } catch {
      setUser(null)
    } finally {
      setIsAuthLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    authApi
      .getMe()
      .then((data) => {
        if (!active) return
        setUser(data?.user || null)
        setAuthError(null)
      })
      .catch(() => {
        if (!active) return
        setUser(null)
      })
      .finally(() => {
        if (active) setIsAuthLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const register = useCallback(async ({ name, email, password }) => {
    setAuthError(null)
    setJustLoggedOut(false)
    const data = await authApi.register({ name, email, password })
    setUser(data.user)
    return data.user
  }, [])

  const login = useCallback(async ({ email, password }) => {
    setAuthError(null)
    setJustLoggedOut(false)
    const data = await authApi.login({ email, password })
    setUser(data.user)
    return data.user
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } finally {
      setJustLoggedOut(true)
      setUser(null)
      setAuthError(null)
    }
  }, [])

  const updateProfile = useCallback(async (updates) => {
    const data = await userApi.updateProfile(updates)
    setUser(data.user)
    return data.user
  }, [])

  const value = {
    user,
    isAuthenticated: Boolean(user),
    isAuthLoading,
    authError,
    justLoggedOut,
    clearJustLoggedOut: useCallback(() => setJustLoggedOut(false), []),
    setAuthError,
    register,
    login,
    logout,
    updateProfile,
    restoreSession,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
