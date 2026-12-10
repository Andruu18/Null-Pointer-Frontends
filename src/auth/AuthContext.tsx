import { useCallback, useState, type ReactNode } from 'react'
import { AuthContext, type AuthSession } from './auth-state'
import type { User } from './api'

const STORAGE_KEY = 'cerca.auth'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function readStoredSession(): AuthSession | null {
  const storedValue = sessionStorage.getItem(STORAGE_KEY)
  if (!storedValue) return null

  try {
    const value: unknown = JSON.parse(storedValue)
    if (
      !isRecord(value) ||
      typeof value.token !== 'string' ||
      !isRecord(value.user) ||
      typeof value.user.id !== 'string' ||
      typeof value.user.firstName !== 'string' ||
      typeof value.user.lastName !== 'string' ||
      typeof value.user.email !== 'string' ||
      typeof value.user.phone !== 'string'
    ) {
      sessionStorage.removeItem(STORAGE_KEY)
      return null
    }

    return {
      token: value.token,
      user: {
        id: value.user.id,
        firstName: value.user.firstName,
        lastName: value.user.lastName,
        email: value.user.email,
        phone: value.user.phone,
      },
    }
  } catch {
    sessionStorage.removeItem(STORAGE_KEY)
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(readStoredSession)

  const login = useCallback((token: string, user: User) => {
    const nextSession = { token, user }
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession))
    setSession(nextSession)
  }, [])

  const logout = useCallback(() => {
    sessionStorage.removeItem(STORAGE_KEY)
    setSession(null)
  }, [])

  return (
    <AuthContext.Provider value={{ session, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

