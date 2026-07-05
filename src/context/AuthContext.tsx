import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { api, getApiErrorMessage } from '../api'
import type { CurrentUser } from '../types'
import { AuthContext } from './authContextObject'
import {
  getStoredToken,
  getStoredUser,
  removeStoredToken,
  removeStoredUser,
  setStoredToken,
  setStoredUser,
} from '../utils/storage'

export type AuthContextValue = {
  token: string | null
  user: CurrentUser | null
  isAuthenticated: boolean
  isLoadingUser: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  refreshUser: () => Promise<void>
}

type AuthProviderProps = {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [token, setToken] = useState<string | null>(() => getStoredToken())
  const [user, setUser] = useState<CurrentUser | null>(() => getStoredUser())
  const [isLoadingUser, setIsLoadingUser] = useState(false)

  async function refreshUser() {
    if (!getStoredToken()) return

    setIsLoadingUser(true)

    try {
      const response = await api.get<CurrentUser>('/users/current')
      setUser(response.data)
      setStoredUser(response.data)
    } catch {
      removeStoredToken()
      removeStoredUser()
      setToken(null)
      setUser(null)
    } finally {
      setIsLoadingUser(false)
    }
  }

  async function login(email: string, password: string) {
    try {
      const response = await api.post<{ token: string }>('/auth/login', { email, password })
      setStoredToken(response.data.token)
      setToken(response.data.token)
      await refreshUser()
    } catch (error) {
      throw new Error(getApiErrorMessage(error))
    }
  }

  function logout() {
    removeStoredToken()
    removeStoredUser()
    setToken(null)
    setUser(null)
  }

  useEffect(() => {
    if (token && !user) {
      void refreshUser()
    }
  }, [token, user])

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      isLoadingUser,
      login,
      logout,
      refreshUser,
    }),
    [token, user, isLoadingUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
